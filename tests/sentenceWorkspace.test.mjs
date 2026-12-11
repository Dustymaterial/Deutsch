import test from 'node:test'
import assert from 'node:assert/strict'
import {sentenceTasks,sentenceTaskAnswer,gradeSentenceTask,encodeSentenceConstruction} from '../src/sentenceTasks.ts'
import {sentenceConstructionText} from '../src/sentenceAnswerDraft.ts'
import {mergeGrammarProgress,isGrammarProgress} from '../src/grammarProgress.mjs'
import {stampGrammarAttempt} from '../src/grammarScheduling.mjs'
import {verbProductionPrompts,gradeVerbProduction} from '../src/verbProductionQuestions.ts'
import {subjectQuestionPrompts,gradeSubjectQuestion} from '../src/subjectQuestions.ts'
import {grammarOverview} from '../src/grammarOverview.ts'
test('submitted construction is legible without changing saved units, meaningful capitalization or assessment',()=>{
 for(const task of sentenceTasks().filter(t=>t.format==='construction')){
  const answer=sentenceTaskAnswer(task.key),value={order:answer.order,...(answer.form?{form:answer.form}:{})},before=JSON.stringify(value)
  assert.equal(sentenceConstructionText(task,value,answer.de.endsWith('?')?'?':'.'),answer.de)
  assert.equal(JSON.stringify(value),before)
  assert.equal(gradeSentenceTask(task.key,encodeSentenceConstruction(value)).status,'correct')
 }
 const task=sentenceTasks().find(t=>t.format==='construction')
 assert.equal(sentenceConstructionText(task,{order:[]},'.'),null)
 assert.equal(sentenceConstructionText(task,{order:['subject','subject','time','complement']},'.'),null)
 const custom={...task,units:task.units.map(u=>({...u,text:u.id==='subject'?'Sie':u.text}))}
 assert.match(sentenceConstructionText(custom,{order:['time','verb','subject','complement']},'.'),/ Sie /)
})
test('sentence attempts merge beside existing verb results without changing their dates, keys or overview',()=>{
 const verb=verbProductionPrompts()[0],grade=gradeVerbProduction(verb.key,'wrong'),recognition=subjectQuestionPrompts()[0]
 const prior=stampGrammarAttempt({version:1,attempts:[]},{id:'legacy-verb',key:verb.key,skill:verb.skill,format:verb.format,at:'2026-12-10T12:00:00Z',response:grade.expected,correct:true,assisted:false})
 const old={version:1,attempts:[prior]},overview=grammarOverview([...verbProductionPrompts(),...subjectQuestionPrompts()],old,0)
 const task=sentenceTasks().find(t=>t.format==='production'),sentence={id:'sentence',key:task.key,skill:'sentence-production',format:'production',at:'2026-12-11T12:00:00Z',response:sentenceTaskAnswer(task.key).de,correct:true,assisted:false}
 const merged=mergeGrammarProgress(old,{version:1,attempts:[stampGrammarAttempt(old,sentence)]})
 assert.ok(isGrammarProgress(merged));assert.deepEqual(merged.attempts.find(a=>a.id===prior.id),prior)
 assert.deepEqual(grammarOverview([...verbProductionPrompts(),...subjectQuestionPrompts()],merged,0),overview)
 assert.ok(gradeSubjectQuestion(recognition.key,recognition.choices[0].value))
})
