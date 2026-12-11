import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {contextPhraseQuestions,contextPhraseExamples,gradeContextPhrase,makeContextPhraseSession} from '../src/contextPhrases.ts'
import {contextChoiceQuestions} from '../src/contextQuestions.ts'
import {contextTopicChoices} from '../src/contextPracticeOptions.ts'
import {commitContextPhrase,commitContextChoice} from '../src/contextStorage.ts'
import {readGrammarProgress,readGrammarRecoveryData} from '../src/grammarJournalStorage.ts'
import {grammarReviewState} from '../src/grammarScheduling.mjs'
import {grammarOverview} from '../src/grammarOverview.ts'
import {isGrammarAttempt,parseGrammarProgress,GRAMMAR_STORAGE_KEY} from '../src/grammarProgress.mjs'
import {grammarBackupFields} from '../src/grammarBackup.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountProgress} from '../src/accountSync.ts'
globalThis.indexedDB=indexedDB
const data=new Map();let full=false,writes=0
globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{if(full)throw new Error('Quota');writes++;data.set(key,value)}}
const reset=()=>{data.clear();full=false;writes=0}
const qFor=id=>contextPhraseQuestions().find(q=>q.scenarioId.endsWith(id))
const submission=(q,id,response,extra={})=>({id,key:q.key,at:'2026-12-11T12:00:00Z',response,assisted:false,...extra})
test('thirty-three authored completion frames preserve goals, fitting variants and the distinction from reply recognition',()=>{
 assert.equal(contextPhraseQuestions().length,33)
 for(const q of contextPhraseQuestions()){
  assert.equal(q.skill,q.infinitive?'context-verb-form':'context-phrase');assert.equal(q.format,'completion')
  assert.ok(!contextChoiceQuestions().some(other=>other.key===q.key))
  assert.ok(!Object.hasOwn(q,'fit'));assert.ok(!Object.hasOwn(q,'other'))
  for(const example of contextPhraseExamples(q.key)){
   const grade=gradeContextPhrase(q.key,example.word)
   assert.equal(grade.status,'correct');assert.equal(grade.de,example.de);assert.equal(q.before+example.word+q.after,example.de)
  }
  assert.equal(gradeContextPhrase(q.key,'an unfamiliar wording').status,'unreviewed')
 }
 const coffee=qFor('coffee-request')
 assert.equal(gradeContextPhrase(coffee.key,'hätte gerne').status,'correct')
 assert.equal(gradeContextPhrase(coffee.key,'ha\u0308tte   gern').status,'correct')
 assert.equal(gradeContextPhrase(coffee.key,'hatte gern').status,'unreviewed')
 assert.equal(gradeContextPhrase(coffee.key,'habe').status,'not-target')
 assert.equal(gradeContextPhrase(qFor('decline-coffee').key,'einen').status,'not-target')
 assert.equal(gradeContextPhrase(qFor('confirm-quantity').key,'2').status,'correct')
 assert.equal(gradeContextPhrase(qFor('confirm-quantity').key,'3').status,'not-target')
 assert.equal(gradeContextPhrase(qFor('availability').key,'haben').status,'correct')
 assert.equal(gradeContextPhrase('unknown','habe'),null)
 for(const input of ['',null,'x'.repeat(61)])assert.equal(gradeContextPhrase(coffee.key,input).status,'invalid')
 const copy=contextPhraseExamples(coffee.key);copy[0].de='changed';assert.notEqual(contextPhraseExamples(coffee.key)[0].de,'changed')
})
test('completion sessions stay bounded/scoped and only available topics are shown',()=>{
 const progress={version:1,attempts:[]},now=Date.parse('2026-12-11T12:00:00Z')
 assert.equal(makeContextPhraseSession(progress,now).length,8)
 assert.equal(new Set(makeContextPhraseSession(progress,now).map(q=>q.key)).size,8)
 assert.equal(makeContextPhraseSession(progress,now,'shopping').length,8)
 assert.equal(makeContextPhraseSession(progress,now,'clarification').length,1)
 assert.deepEqual(contextTopicChoices(['shopping']).map(choice=>choice.value),[null,'shopping'])
 assert.deepEqual(contextTopicChoices(['contrast','routine']).map(choice=>choice.value),[null,'routine','contrast'])
})
test('completion outcomes, optional examples and exact retries persist without changing recognition history',async()=>{
 reset();const q=qFor('coffee-request'),choice=contextChoiceQuestions().find(task=>task.scenarioId===q.scenarioId)
 const recognition=await commitContextChoice(submission(choice,'recognition','coffee-haette'))
 const miss=await commitContextPhrase(submission(q,'miss','habe'));assert.equal(miss.attempt.correct,false);assert.equal(miss.attempt.nextDueAt,'2026-12-11T12:10:00.000Z')
 const helped=await commitContextPhrase(submission(q,'helped','möchte',{assisted:true}));assert.deepEqual(helped.attempt.help,['context-example']);assert.equal(helped.attempt.format,'completion')
 const priorWrites=writes;await commitContextPhrase(submission(q,'helped','möchte',{assisted:true}));assert.equal(writes,priorWrites)
 await assert.rejects(commitContextPhrase(submission(q,'helped','habe',{assisted:true})),/conflicting/)
 const fit=await commitContextPhrase(submission(q,'fit','hätte gerne',{at:'2026-12-11T12:11:00Z'}));assert.equal(grammarReviewState(fit.progress,q.key).stage,1)
 assert.deepEqual(fit.progress.attempts.find(a=>a.id==='recognition'),recognition.attempt)
 const group=grammarOverview([q],fit.progress,Date.now()).groups[0];assert.equal(group.format,'completion');assert.equal(group.assistedCorrect,1);assert.equal(group.independentCorrect,1);assert.equal(group.independentMissed,1)
 assert.deepEqual(parseGrammarProgress(JSON.stringify(fit.progress)),fit.progress)
})
test('unknown wording never scores and failed/stale/corrupt writes preserve exact retry data',async()=>{
 reset();const q=qFor('coffee-request'),pending=submission(q,'retry','hätte gern')
 await assert.rejects(commitContextPhrase(submission(q,'unknown','hatte gern')),/no checked result/);assert.equal(writes,0)
 full=true;await assert.rejects(commitContextPhrase(pending),/Quota/);assert.equal(readGrammarRecoveryData(),null);full=false
 const saved=await commitContextPhrase(pending);assert.equal(saved.attempt.response,pending.response)
 await assert.rejects(commitContextPhrase(submission(q,'account','möchte'),()=>false),/Account changed/)
 data.set(GRAMMAR_STORAGE_KEY,'broken raw');await assert.rejects(commitContextPhrase(submission(q,'corrupt','möchte')));assert.equal(readGrammarRecoveryData(),'broken raw')
})
test('backups and account merges preserve completion format, assistance and prior journal bounds',async()=>{
 reset();const q=qFor('coffee-request'),saved=await commitContextPhrase(submission(q,'backup','möchte',{assisted:true}))
 const card=parseDeckImport([{word:'lernen',category:'verb',meaning:'learn',example:'Ich lerne.'}]).cards[0],payload={format:'deutsch-daily-deck',version:1,cards:[card],...grammarBackupFields(localStorage)}
 assert.deepEqual(parseDeckImport(JSON.parse(JSON.stringify(payload))).grammarPractice,saved.progress)
 const local={cards:[card],studyPlan:{},grammarPractice:saved.progress},remote={cards:[card],studyPlan:{},grammarPractice:{version:1,attempts:[{...saved.attempt,id:'remote'}]}}
 assert.equal(mergeAccountProgress(local,remote,true).grammarPractice.attempts.length,2)
 assert.deepEqual(mergeAccountProgress(local,{cards:[],studyPlan:{}},true).grammarPractice,saved.progress)
 assert.equal(isGrammarAttempt({...saved.attempt,format:'production'}),false)
 assert.equal(isGrammarAttempt({...saved.attempt,response:'x'.repeat(61)}),false)
 assert.equal(isGrammarAttempt({...saved.attempt,help:['subject-step']}),false)
 assert.equal(readGrammarProgress().attempts.length,1)
})
