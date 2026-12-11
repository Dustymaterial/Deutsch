import test from 'node:test'
import assert from 'node:assert/strict'
import {wQuestions,wQuestionDraft,wQuestionAnswer,assessWQuestionOrder} from '../src/wQuestions.ts'
import {sentenceFrame} from '../src/sentenceConstituents.ts'
test('eighteen W-questions name the missing information and replace exactly its complete unit',()=>{
 const questions=wQuestions();assert.equal(questions.length,18);assert.equal(new Set(questions.map(q=>q.key)).size,18)
 for(const question of questions){
  const answer=wQuestionAnswer(question.key),draft=wQuestionDraft(question.key,answer.order),frame=sentenceFrame(question.frameId)
  assert.ok(question.source.includes(question.missing.text) || question.source.toLowerCase().includes(question.missing.text.toLowerCase()))
  assert.ok(!question.units.some(unit=>unit.id===question.missing.id));assert.equal(question.units.filter(unit=>unit.id==='question-word').length,1)
  assert.equal(draft.de,answer.de);assert.equal(draft.parts[0].role,'question-word');assert.equal(draft.parts[1].role,'finite-verb')
  assert.equal(draft.parts[1].text,frame.parts.find(part=>part.id==='verb').text)
  assert.deepEqual(assessWQuestionOrder(question.key,answer.order),{status:'correct',de:answer.de,variant:false})
  assert.equal(question.answer,undefined);assert.equal(question.order,undefined)
 }
 assert.equal(questions.filter(q=>q.information==='time').length,8)
 assert.equal(wQuestionAnswer('w-transform:v1:wen-treffen').de,'Wen triffst du heute?')
 assert.equal(wQuestionAnswer('w-transform:v1:womit-fahren').de,'Womit fährt mein Bruder morgen?')
 for(const q of questions.filter(q=>q.missing.id==='subject'))assert.equal(sentenceFrame(q.frameId).agreement,'3sg')
})
test('multiword question phrases stay one unit; invalid and unreviewed orders never become misses',()=>{
 const key='w-transform:v1:sprache-lernen',answer=wQuestionAnswer(key)
 assert.equal(wQuestionDraft(key,answer.order).parts[0].text,'Welche Sprache')
 assert.equal(wQuestionDraft(key,['Welche','Sprache','verb','subject','time']),null)
 assert.equal(assessWQuestionOrder(key,['subject','verb','question-word','time']).reason,'first-unit')
 assert.equal(assessWQuestionOrder(key,['question-word','subject','verb','time']).reason,'verb-position')
 const unknown=assessWQuestionOrder(key,['question-word','verb','time','subject'])
 assert.equal(unknown.status,'unreviewed');assert.equal(unknown.correct,undefined)
 assert.equal(assessWQuestionOrder(key,['question-word','verb','subject','time','complement']).status,'invalid')
 assert.equal(wQuestionAnswer('unknown'),null);assert.equal(wQuestionDraft('unknown',[]),null);assert.equal(assessWQuestionOrder('unknown',[]),null)
})
test('question/answer consumers cannot change the missing unit or authored target',()=>{
 const first=wQuestions()[0],key=first.key;first.missing.text='changed';first.units[0].text='changed'
 const answer=wQuestionAnswer(key);answer.order.reverse()
 assert.equal(wQuestions()[0].missing.text,'heute');assert.equal(wQuestions()[0].units[0].text,'ich')
 assert.equal(wQuestionDraft(key,wQuestionAnswer(key).order).de,'Wann lerne ich Deutsch?')
})
