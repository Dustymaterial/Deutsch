import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {contextChoiceQuestions,gradeContextChoice,makeContextChoiceSession} from '../src/contextQuestions.ts'
import {dialogueScenario} from '../src/dialogueScenarios.ts'
import {commitContextChoice} from '../src/contextStorage.ts'
import {readGrammarProgress,readGrammarRecoveryData} from '../src/grammarJournalStorage.ts'
import {isGrammarAttempt,parseGrammarProgress,GRAMMAR_STORAGE_KEY} from '../src/grammarProgress.mjs'
import {grammarOverview} from '../src/grammarOverview.ts'
import {grammarReviewState} from '../src/grammarScheduling.mjs'
import {grammarBackupFields} from '../src/grammarBackup.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountProgress} from '../src/accountSync.ts'
import {defaultPauseState,recordPauseWord,restorePause,isPauseState} from '../src/studyPause.ts'
globalThis.indexedDB=indexedDB
const data=new Map();let full=false,writes=0
globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{if(full)throw new Error('Quota');writes++;data.set(key,value)}}
const reset=()=>{data.clear();full=false;writes=0}
const submission=(q,id,response,extra={})=>({id,key:q.key,at:'2026-12-11T12:00:00Z',response,assisted:false,...extra})
const fitting=q=>q.choices.find(choice=>gradeContextChoice(q.key,choice.value).correct).value
const other=q=>q.choices.find(choice=>!gradeContextChoice(q.key,choice.value).correct).value
test('all dialogue choices assess the explicit goal and accept multiple authored replies without exposing intent keys',()=>{
 const questions=contextChoiceQuestions();assert.equal(questions.length,21)
 for(const q of questions){
  const scenario=dialogueScenario(q.scenarioId)
  assert.equal(q.skill,'context-intent');assert.equal(q.format,'recognition')
  assert.ok(q.choices.filter(c=>gradeContextChoice(q.key,c.value).correct).length>=2)
  for(const c of q.choices){const grade=gradeContextChoice(q.key,c.value);assert.equal(grade.correct,scenario.replies.find(r=>r.id===c.value).intent===scenario.target.intent);assert.ok(grade.explanation)}
  assert.equal(gradeContextChoice(q.key,'unknown'),null)
  assert.ok(q.choices.every(c=>!Object.hasOwn(c,'intent')&&!Object.hasOwn(c,'en')&&!Object.hasOwn(c,'note')))
 }
 assert.equal(gradeContextChoice('unknown','name-heissen'),null)
 const copy=contextChoiceQuestions();copy[0].choices[0].label='changed';assert.notEqual(contextChoiceQuestions()[0].choices[0].label,'changed')
})
test('sessions freeze at eight unique situations, scope topics and shuffle without changing accepted choice identities',()=>{
 const progress={version:1,attempts:[]},now=Date.parse('2026-12-11T12:00:00Z'),session=makeContextChoiceSession(progress,now,null,false,()=>0)
 assert.equal(session.length,8);assert.equal(new Set(session.map(q=>q.key)).size,8)
 for(const q of session){const original=contextChoiceQuestions().find(item=>item.key===q.key);assert.deepEqual([...q.choices.map(c=>c.value)].sort(),original.choices.map(c=>c.value).sort());assert.notDeepEqual(q.choices,original.choices)}
 assert.equal(makeContextChoiceSession(progress,now,'shopping').length,8)
 assert.equal(makeContextChoiceSession(progress,now,'clarification').length,1)
 assert.equal(makeContextChoiceSession(progress,now,'introduction').length,1)
})
test('durable choice results distinguish fitting, different-goal and helped outcomes with exact retries',async()=>{
 reset();const q=contextChoiceQuestions()[0]
 const miss=await commitContextChoice(submission(q,'miss',other(q)))
 assert.equal(miss.attempt.correct,false);assert.equal(miss.attempt.nextDueAt,'2026-12-11T12:10:00.000Z')
 const helped=await commitContextChoice(submission(q,'helped',fitting(q),{assisted:true}));assert.equal(helped.attempt.nextDueAt,miss.attempt.nextDueAt);assert.deepEqual(helped.attempt.help,['context-example'])
 const before=writes;await commitContextChoice(submission(q,'helped',fitting(q),{assisted:true}));assert.equal(writes,before)
 await assert.rejects(commitContextChoice(submission(q,'helped',other(q),{assisted:true})),/conflicting/)
 const correct=await commitContextChoice(submission(q,'fit',fitting(q),{at:'2026-12-11T12:11:00Z'}));assert.equal(grammarReviewState(correct.progress,q.key).stage,1)
 const ahead=await commitContextChoice(submission(q,'ahead',fitting(q),{at:'2026-12-11T12:12:00Z'}));assert.equal(ahead.attempt.nextDueAt,correct.attempt.nextDueAt)
 const overview=grammarOverview([q],ahead.progress,Date.now()).groups[0];assert.equal(overview.independentCorrect,2);assert.equal(overview.assistedCorrect,1);assert.equal(overview.independentMissed,1)
 assert.equal(overview.format,'recognition');assert.deepEqual(parseGrammarProgress(JSON.stringify(ahead.progress)),ahead.progress)
})
test('quota errors, stale accounts, corrupt bytes and unknown choices preserve retry state and earlier answers',async()=>{
 reset();const [a,b]=contextChoiceQuestions();await Promise.all([commitContextChoice(submission(a,'a',fitting(a))),commitContextChoice(submission(b,'b',fitting(b)))])
 assert.equal(readGrammarProgress().attempts.length,2)
 const raw=readGrammarRecoveryData(),pending=submission(a,'retry',other(a));full=true
 await assert.rejects(commitContextChoice(pending),/Quota/);assert.equal(readGrammarRecoveryData(),raw);full=false
 await commitContextChoice(pending);assert.equal(readGrammarProgress().attempts.length,3)
 await assert.rejects(commitContextChoice(submission(a,'unknown','unknown')),/unavailable/)
 await assert.rejects(commitContextChoice(submission(a,'account',fitting(a)),()=>false),/Account changed/)
 data.set(GRAMMAR_STORAGE_KEY,'broken raw');await assert.rejects(commitContextChoice(submission(a,'corrupt',fitting(a))));assert.equal(readGrammarRecoveryData(),'broken raw')
})
test('backups and account merges retain context assistance and fixed dates without widening older metadata',async()=>{
 reset();const q=contextChoiceQuestions()[0],saved=await commitContextChoice(submission(q,'backup',fitting(q),{assisted:true}))
 const card=parseDeckImport([{word:'lernen',category:'verb',meaning:'learn',example:'Ich lerne.'}]).cards[0]
 const payload={format:'deutsch-daily-deck',version:1,cards:[card],...grammarBackupFields(localStorage)},imported=parseDeckImport(JSON.parse(JSON.stringify(payload)))
 assert.deepEqual(imported.grammarPractice,saved.progress)
 const local={cards:[card],studyPlan:{},grammarPractice:saved.progress},remote={cards:[card],studyPlan:{},grammarPractice:{version:1,attempts:[{...saved.attempt,id:'remote'}]}}
 assert.equal(mergeAccountProgress(local,remote,true).grammarPractice.attempts.length,2)
 assert.deepEqual(mergeAccountProgress(local,{cards:[],studyPlan:{}},true).grammarPractice,saved.progress)
 assert.equal(isGrammarAttempt({...saved.attempt,help:['subject-step']}),false)
 assert.equal(isGrammarAttempt({...saved.attempt,skill:'verb-conjugation',format:'production'}),false)
 assert.equal(isGrammarAttempt({...saved.attempt,checks:[]}),false)
 assert.equal(isGrammarAttempt({...saved.attempt,response:'x'.repeat(61)}),false)
 let pause=defaultPauseState();for(const key of ['a','b','c'])pause=recordPauseWord(pause,key,1000,true,'expressions')
 assert.ok(isPauseState(pause));assert.equal(restorePause(pause,1000).activity,'expressions')
})
