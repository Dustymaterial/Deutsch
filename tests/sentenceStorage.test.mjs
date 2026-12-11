import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {initialSentenceDraft,sentenceDraftResponse} from '../src/sentenceAnswerDraft.ts'
import {sentenceTasks,sentenceTaskAnswer,sentenceTaskIdentity,encodeSentenceConstruction,gradeSentenceTask} from '../src/sentenceTasks.ts'
import {sentenceFollowUp,sentenceFollowUpPrompt,gradeSentenceFollowUp,answerSentenceFollowUp} from '../src/sentenceFollowUp.ts'
import {commitSentenceAnswer,sentenceRepairAttempt,storeSentenceRepair} from '../src/sentenceStorage.ts'
import {readGrammarProgress,readGrammarRecoveryData} from '../src/grammarJournalStorage.ts'
import {GRAMMAR_STORAGE_KEY,isGrammarAttempt,mergeGrammarProgress,parseGrammarProgress} from '../src/grammarProgress.mjs'
import {grammarReviewState,grammarAvailability} from '../src/grammarScheduling.mjs'
import {grammarOverview} from '../src/grammarOverview.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountProgress} from '../src/accountSync.ts'
import {grammarBackupFields} from '../src/grammarBackup.ts'
import {recordPauseWord,defaultPauseState,isPauseState,restorePause} from '../src/studyPause.ts'
globalThis.indexedDB=indexedDB
const data=new Map();let full=false,writes=0
globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{if(full)throw new Error('Quota');writes++;data.set(key,value)}}
const reset=()=>{data.clear();full=false;writes=0}
const responseFor=task=>{const a=sentenceTaskAnswer(task.key);return task.format==='production'?a.de:encodeSentenceConstruction({order:a.order,...(a.form?{form:a.form}:{})})}
const submission=(task,id,extra={})=>({id,key:task.key,at:'2026-12-11T12:00:00Z',response:responseFor(task),assisted:false,...extra})
test('every sentence task saves with its own skill, format and deterministic review date',async()=>{
 reset();let index=0
 for(const task of sentenceTasks()){
  const result=await commitSentenceAnswer(submission(task,`answer-${index++}`)),identity=sentenceTaskIdentity(task)
  assert.equal(result.attempt.skill,identity.skill);assert.equal(result.attempt.format,identity.format)
  assert.equal(result.attempt.correct,true);assert.equal(grammarReviewState(result.progress,task.key).stage,1)
 }
 assert.equal(readGrammarProgress().attempts.length,156)
 const roundTrip=parseGrammarProgress(JSON.stringify(readGrammarProgress()));assert.deepEqual(roundTrip,readGrammarProgress())
 const pool=sentenceTasks().map(task=>({...task,...sentenceTaskIdentity(task)})),overview=grammarOverview(pool,roundTrip,Date.parse('2026-12-11T12:01:00Z'))
 assert.equal(overview.unseen,0);assert.equal(overview.due,0);assert.equal(overview.groups.length,4)
 assert.equal(overview.groups.reduce((sum,g)=>sum+g.independentCorrect,0),156)
})
test('neutral answers never write; helped attempts, unchanged-source misses and exact retries remain distinct',async()=>{
 reset();const task=sentenceTasks().find(q=>q.format==='production')
 await assert.rejects(commitSentenceAnswer(submission(task,'unknown',{response:'Vielleicht geht das auch.'})),/no checked result/);assert.equal(writes,0)
 const miss=await commitSentenceAnswer(submission(task,'miss',{response:task.source}))
 assert.equal(miss.attempt.correct,false);assert.equal(miss.attempt.nextDueAt,'2026-12-11T12:10:00.000Z')
 const helped=await commitSentenceAnswer(submission(task,'helped',{assisted:true}));assert.equal(helped.attempt.nextDueAt,'2026-12-11T12:10:00.000Z');assert.deepEqual(helped.attempt.help,['sentence-example'])
 const before=writes;await commitSentenceAnswer(submission(task,'helped',{assisted:true}));assert.equal(writes,before)
 await assert.rejects(commitSentenceAnswer(submission(task,'helped')),/conflicting/)
 const independent=await commitSentenceAnswer(submission(task,'later',{at:'2026-12-11T12:11:00Z'})),due=independent.attempt.nextDueAt
 const ahead=await commitSentenceAnswer(submission(task,'ahead',{at:'2026-12-11T12:12:00Z'}));assert.equal(ahead.attempt.nextDueAt,due)
 const group=grammarOverview([{...task,...sentenceTaskIdentity(task)}],ahead.progress,Date.now()).groups[0]
 assert.equal(group.assistedCorrect,1);assert.equal(group.independentMissed,1)
})
test('failed and stale-account saves preserve raw bytes, concurrent saves merge and retries retain identities',async()=>{
 reset();const [a,b]=sentenceTasks(),first=submission(a,'a'),second=submission(b,'b')
 await Promise.all([commitSentenceAnswer(first),commitSentenceAnswer(second)]);assert.equal(readGrammarProgress().attempts.length,2)
 const raw=readGrammarRecoveryData(),retry=submission(a,'retry');full=true
 await assert.rejects(commitSentenceAnswer(retry),/Quota/);assert.equal(readGrammarRecoveryData(),raw)
 full=false;await commitSentenceAnswer(retry);assert.equal(readGrammarProgress().attempts.length,3)
 await assert.rejects(commitSentenceAnswer(submission(a,'account'),()=>false),/Account changed/)
 data.set(GRAMMAR_STORAGE_KEY,'broken raw bytes');await assert.rejects(commitSentenceAnswer(submission(a,'corrupt')));assert.equal(readGrammarRecoveryData(),'broken raw bytes')
})
test('guided sentence repairs keep first observations without changing original results, stages or dates',async()=>{
 reset();const task=sentenceTasks().find(q=>q.format==='production'&&q.family==='subject-change'),result=await commitSentenceAnswer(submission(task,'original',{response:task.source}))
 let state=sentenceFollowUp(result.attempt),p=sentenceFollowUpPrompt(state)
 const wrong=p.choices.find(c=>!gradeSentenceFollowUp(result.attempt,p.skill,c.value).correct).value
 state=answerSentenceFollowUp(state,wrong).state
 while(!state.completed){p=sentenceFollowUpPrompt(state);const response=p.choices?p.choices.find(c=>gradeSentenceFollowUp(result.attempt,p.skill,c.value).correct).value:p.skill==='finite-form'?sentenceTaskAnswer(task.key).form:responseFor(task);state=answerSentenceFollowUp(state,response).state}
 const repair=sentenceRepairAttempt(state,'repair','2026-12-11T12:02:00Z');assert.ok(isGrammarAttempt(repair));assert.equal(repair.checks[0].correct,false)
 full=true;await assert.rejects(storeSentenceRepair(repair),/Quota/);full=false
 const saved=await storeSentenceRepair(repair);assert.deepEqual(grammarReviewState(saved,task.key),grammarReviewState(result.progress,task.key));assert.deepEqual(saved.attempts[0],result.attempt)
 assert.equal((await storeSentenceRepair(repair)).attempts.length,2)
 await assert.rejects(storeSentenceRepair({...repair,id:'forged',checks:repair.checks.map((c,i)=>i===0?{...c,correct:true}:c)}),/does not match/)
 await assert.rejects(storeSentenceRepair({...repair,id:'unreviewed-check',checks:repair.checks.map(c=>c.skill==='sentence-answer'?{...c,response:'Vielleicht geht dieser Satz auch.',correct:false}:c)}),/does not match/)
 assert.throws(()=>mergeGrammarProgress({version:1,attempts:[]},{version:1,attempts:[repair]}),/original incorrect/)
 const group=grammarOverview([{...task,...sentenceTaskIdentity(task)}],saved,Date.now()).groups[0];assert.equal(group.repairs,1);assert.equal(group.independentMissed,1)
 assert.equal(grammarAvailability([{...task,...sentenceTaskIdentity(task)}],saved,Date.parse('2026-12-11T12:03:00Z')).due,0)
})
test('sentence bounds do not widen verb responses, malformed metadata stays invalid and pauses resume Sentences',()=>{
 const sentence={...submission(sentenceTasks()[0],'shape'),...sentenceTaskIdentity(sentenceTasks()[0]),correct:true};delete sentence.subjectId
 assert.ok(isGrammarAttempt(sentence));assert.equal(isGrammarAttempt({...sentence,response:'x'.repeat(201)}),false)
 assert.equal(isGrammarAttempt({...sentence,skill:'verb-conjugation',format:'production',response:'x'.repeat(61)}),false)
 assert.equal(isGrammarAttempt({...sentence,help:['subject-step'],assisted:true}),false)
 assert.equal(isGrammarAttempt({...sentence,format:'recognition'}),false)
 let pause=defaultPauseState();for(const id of ['a','b','c'])pause=recordPauseWord(pause,id,1000,true,'sentences')
 assert.ok(isPauseState(pause));assert.equal(pause.pending,true);assert.equal(restorePause(pause,1000).activity,'sentences')
})

test('sentence journals survive actual backup and account merges without replacing legacy history',async()=>{
 reset();const task=sentenceTasks().find(q=>q.format==='production'),saved=await commitSentenceAnswer(submission(task,'backup',{assisted:true}))
 const fields=grammarBackupFields(localStorage),card=parseDeckImport([{word:'lernen',category:'verb',meaning:'learn',example:'Ich lerne.'}]).cards[0]
 const imported=parseDeckImport(JSON.parse(JSON.stringify({format:'deutsch-daily-deck',version:1,cards:[card],...fields})))
 assert.deepEqual(imported.grammarPractice,saved.progress)
 const local={cards:[card],studyPlan:{},grammarPractice:saved.progress},remote={cards:[card],studyPlan:{},grammarPractice:{version:1,attempts:[{...saved.attempt,id:'remote'}]}}
 const merged=mergeAccountProgress(local,remote,true);assert.equal(merged.grammarPractice.attempts.length,2)
 assert.equal(merged.grammarPractice.attempts[0].nextDueAt,saved.attempt.nextDueAt)
 assert.deepEqual(mergeAccountProgress(local,{cards:[],studyPlan:{}},true).grammarPractice,saved.progress)
 assert.throws(()=>parseDeckImport({format:'deutsch-daily-deck',version:1,cards:[card],grammarPractice:{version:1,attempts:[{...saved.attempt,response:'x'.repeat(201)}]}}),/invalid grammar/)
})

test('construction starts from source units rather than pre-arranged target answers',()=>{
 for(const task of sentenceTasks().filter(q=>q.format==='construction')){
  const draft=initialSentenceDraft(task),response=sentenceDraftResponse(task,draft)
  assert.notEqual(gradeSentenceTask(task.key,response)?.status,'correct',task.key)
  assert.equal(new Set(draft.order).size,task.units.length)
 }
})
