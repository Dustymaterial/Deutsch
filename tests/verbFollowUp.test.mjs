import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {verbProductionPrompts,gradeVerbProduction} from '../src/verbProductionQuestions.ts'
import {verbFollowUp,verbFollowUpPrompt,answerVerbFollowUp,verbRepairAttempt,gradeVerbFollowUp} from '../src/verbFollowUp.ts'
import {isGrammarAttempt,isGrammarProgress,mergeGrammarProgress,parseGrammarProgress} from '../src/grammarProgress.mjs'
import {grammarReviewState,stampGrammarAttempt} from '../src/grammarScheduling.mjs'
import {commitGrammarAnswer,storeVerbRepair,readGrammarProgress} from '../src/grammarStorage.ts'
const source=(key,id='miss')=>({id,key,skill:'verb-conjugation',format:'production',at:'2026-12-10T12:00:00Z',correct:false,assisted:false,response:'wrong',nextDueAt:'2026-12-10T12:10:00Z'})
function complete(miss){
 let state=verbFollowUp(miss)
 while(!state.completed){
  const prompt=verbFollowUpPrompt(state)
  const response=prompt.choices?prompt.choices.find(c=>gradeVerbFollowUp(miss,prompt.skill,c.value).correct).value:gradeVerbProduction(miss.key,'wrong').expected
  state=answerVerbFollowUp(state,response).state
 }
 return state
}
test('all authored production questions have explicit agreement, pattern and form follow-ups',()=>{
 for(const prompt of verbProductionPrompts()){
  const state=complete(source(prompt.key))
  assert.deepEqual(state.checks.map(c=>c.skill),['subject-agreement','verb-pattern','verb-form'])
  assert.ok(state.checks.every(c=>c.correct))
  assert.equal(verbFollowUpPrompt(state),null)
  assert.equal(answerVerbFollowUp(state,'other'),null)
 }
 const essen=source(verbProductionPrompts().find(p=>p.verbId==='essen'&&p.subjectId==='du').key)
 assert.equal(gradeVerbFollowUp(essen,'verb-pattern','whole-form').correct,true)
 assert.equal(verbFollowUp({...essen,correct:true}),null)
 for(const help of [{},'guided-follow-up',42])assert.equal(isGrammarAttempt({...essen,help}),false)
})
test('follow-ups retain the first miss after correction, reject invalid states and do not infer a diagnosis',()=>{
 const miss=source(verbProductionPrompts()[0].key),start=verbFollowUp(miss),prompt=verbFollowUpPrompt(start)
 const bad=prompt.choices.find(c=>!gradeVerbFollowUp(miss,prompt.skill,c.value).correct).value
 const wrong=answerVerbFollowUp(start,bad)
 assert.equal(wrong.state.step,0);assert.equal(wrong.state.checks[0].correct,false)
 const good=prompt.choices.find(c=>gradeVerbFollowUp(miss,prompt.skill,c.value).correct).value
 const corrected=answerVerbFollowUp(wrong.state,good)
 assert.equal(corrected.state.step,1);assert.equal(corrected.state.checks[0].response,bad)
 assert.equal(answerVerbFollowUp({...start,step:2},good),null)
 assert.equal(answerVerbFollowUp({...wrong.state,checks:[{...wrong.state.checks[0],correct:true}]},good),null)
 assert.equal(verbRepairAttempt(start,'repair','2026-12-10T12:01:00Z'),null)
})
test('repairs preserve the original result, review state and fixed dates through backups and additive merges',()=>{
 const miss=source(verbProductionPrompts()[0].key),repair=verbRepairAttempt(complete(miss),'repair','2026-12-10T12:01:00Z')
 const before={version:1,attempts:[miss]},after=mergeGrammarProgress(before,{version:1,attempts:[repair]})
 assert.ok(isGrammarProgress(after));assert.equal(isGrammarProgress({version:1,attempts:[repair]}),false)
 assert.deepEqual(grammarReviewState(after,miss.key),grammarReviewState(before,miss.key))
 assert.deepEqual(parseGrammarProgress(JSON.stringify(after)),after)
 assert.deepEqual(stampGrammarAttempt(after,repair),repair)
 assert.equal(after.attempts[0].correct,false);assert.equal(after.attempts[1].nextDueAt,undefined)
 assert.throws(()=>mergeGrammarProgress(before,{version:1,attempts:[{...repair,sourceAttemptId:'missing'}]}),/original incorrect/)
 assert.throws(()=>mergeGrammarProgress(before,{version:1,attempts:[{...repair,at:'2026-12-09T12:00:00Z'}]}),/original incorrect/)
})
test('repair storage validates observed checks, preserves source dates and retries after quota failure',async()=>{
 globalThis.indexedDB=indexedDB
 const data=new Map();let full=false
 globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{if(full)throw new Error('Quota');data.set(key,value)}}
 const key=verbProductionPrompts()[0].key
 const result=await commitGrammarAnswer({id:'original',key,at:'2026-12-10T12:00:00Z',response:'wrong'})
 const repair=verbRepairAttempt(complete(result.attempt),'repair','2026-12-10T12:01:00Z')
 full=true;await assert.rejects(storeVerbRepair(repair),/Quota/);assert.equal(readGrammarProgress().attempts.length,1)
 full=false;const saved=await storeVerbRepair(repair)
 assert.deepEqual(grammarReviewState(saved,key),grammarReviewState(result.progress,key))
 assert.equal((await storeVerbRepair(repair)).attempts.length,2)
 await assert.rejects(storeVerbRepair({...repair,id:'forged',checks:repair.checks.map((c,i)=>i===1?{...c,correct:!c.correct}:c)}),/does not match/)
 await assert.rejects(storeVerbRepair({...repair,id:'late'},()=>false),/Account changed/)
})
