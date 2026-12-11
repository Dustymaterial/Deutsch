import test from 'node:test'
import assert from 'node:assert/strict'
import {sentenceTasks,sentenceTaskAnswer,gradeSentenceTask,encodeSentenceConstruction,decodeSentenceConstruction} from '../src/sentenceTasks.ts'
import {sentenceFollowUp,sentenceFollowUpPrompt,gradeSentenceFollowUp,answerSentenceFollowUp,sentenceRepairCompletion} from '../src/sentenceFollowUp.ts'
const responseFor=task=>{const a=sentenceTaskAnswer(task.key);return task.format==='production'?a.de:encodeSentenceConstruction({order:a.order,...(a.form?{form:a.form}:{})})}
const missFor=task=>({id:`miss:${task.key}`,key:task.key,correct:false,response:task.format==='production'?task.source:encodeSentenceConstruction({order:[...sentenceTaskAnswer(task.key).order].reverse(),...(sentenceTaskAnswer(task.key).form?{form:'wrong'}:{})})})
function complete(source,state=sentenceFollowUp(source)){
 while(!state.completed){
  const p=sentenceFollowUpPrompt(state),task=sentenceTasks().find(q=>q.key===source.key),a=sentenceTaskAnswer(source.key)
  const response=p.choices?p.choices.find(c=>gradeSentenceFollowUp(source,p.skill,c.value).correct).value:p.skill==='finite-form'?a.form:responseFor(task)
  state=answerSentenceFollowUp(state,response).state
 }
 return state
}
test('all 140 construction and typed tasks share checked answers and explicit repair steps',()=>{
 assert.equal(sentenceTasks().length,140)
 for(const task of sentenceTasks()){
  assert.equal(gradeSentenceTask(task.key,responseFor(task)).status,'correct')
  const miss=missFor(task),saved=structuredClone(miss),state=complete(miss),result=sentenceRepairCompletion(state)
  assert.equal(result.sourceAttemptId,miss.id);assert.equal(result.assisted,true)
  assert.deepEqual(result.checks.map(c=>c.skill),['first-unit','finite-position',...(task.family==='separable'?['prefix-position']:[]),...(task.family==='subject-change'?['finite-form']:[]),'sentence-answer'])
  assert.deepEqual(miss,saved);assert.equal(result.nextDueAt,undefined)
  assert.equal(sentenceFollowUpPrompt(state),null);assert.equal(answerSentenceFollowUp(state,'other'),null)
  result.checks.length=0;assert.ok(state.checks.length>0)
 }
})
test('repair retains first observations after correction and refuses unknown sentences and forged checks',()=>{
 const task=sentenceTasks().find(q=>q.format==='production'&&q.family==='separable'),source=missFor(task),start=sentenceFollowUp(source)
 const p=sentenceFollowUpPrompt(start),wrong=p.choices.find(c=>!gradeSentenceFollowUp(source,p.skill,c.value).correct).value
 const failed=answerSentenceFollowUp(start,wrong)
 assert.equal(failed.state.step,0);assert.equal(failed.state.checks[0].correct,false)
 const done=complete(source,failed.state)
 assert.equal(done.checks[0].response,wrong);assert.equal(done.checks[0].correct,false)
 assert.equal(sentenceRepairCompletion(start),null)
 assert.equal(sentenceFollowUpPrompt({...start,step:2}),null)
 assert.equal(sentenceFollowUpPrompt({...failed.state,checks:[{...failed.state.checks[0],correct:true}]}),null)
 let beforeFinal=start
 while(sentenceFollowUpPrompt(beforeFinal).skill!=='sentence-answer'){
  const prompt=sentenceFollowUpPrompt(beforeFinal),good=prompt.choices.find(c=>gradeSentenceFollowUp(source,prompt.skill,c.value).correct).value
  beforeFinal=answerSentenceFollowUp(beforeFinal,good).state
 }
 const unknown=answerSentenceFollowUp(beforeFinal,'Vielleicht ist dieser Satz auch möglich.')
 assert.equal(unknown.feedback.status,'unreviewed');assert.deepEqual(unknown.state,beforeFinal)
 assert.equal(sentenceFollowUp({...source,response:'Vielleicht ist dieser Satz auch möglich.'}),null)
 assert.equal(sentenceFollowUp({...source,correct:true}),null)
 assert.equal(sentenceFollowUp({...source,kind:'repair'}),null)
 assert.equal(answerSentenceFollowUp(start,'x'.repeat(201)),null)
})
test('construction decoding preserves complete units, bounds payloads and keeps form edits scoped',()=>{
 const task=sentenceTasks().find(q=>q.format==='construction'&&q.family==='statement'),a=sentenceTaskAnswer(task.key)
 for(const value of [{order:[...a.order,a.order[0]]},{order:a.order.slice(1)},{order:a.order,form:'lerne'},{order:a.order,extra:true},null,[]])assert.equal(decodeSentenceConstruction(task.key,JSON.stringify(value)),null)
 assert.equal(decodeSentenceConstruction(task.key,'x'.repeat(201)),null)
 assert.equal(gradeSentenceTask('unknown','anything'),null)
 const agreement=sentenceTasks().find(q=>q.format==='construction'&&q.family==='subject-change'&&sentenceTaskAnswer(q.key).form==='fährst'),answer=sentenceTaskAnswer(agreement.key)
 assert.equal(gradeSentenceTask(agreement.key,encodeSentenceConstruction({order:answer.order,form:'fahrst'})).status,'not-target')
 const copy=sentenceTasks();copy[0].units[0].text='changed';assert.notEqual(sentenceTasks()[0].units[0].text,'changed')
})
