import test from 'node:test'
import assert from 'node:assert/strict'
import {statementQuestions,statementAnswer,assessStatementOrder} from '../src/statementQuestions.ts'
import {sentenceDraft} from '../src/sentenceUnitMoves.ts'
test('sixteen explicit statement transformations preserve meaning and keep answer keys separate',()=>{
 const questions=statementQuestions();assert.equal(questions.length,16);assert.equal(new Set(questions.map(q=>q.key)).size,16)
 for(const question of questions){
  const answer=statementAnswer(question.key)
  assert.notEqual(question.source,answer.de)
  assert.equal(sentenceDraft(question.frameId,question.sourceOrder).de,question.source)
  assert.equal(question.answer,undefined);assert.equal(question.accepted,undefined);assert.equal(question.order,undefined)
  assert.deepEqual(new Set(question.units.map(u=>u.id)),new Set(answer.order))
  const result=assessStatementOrder(question.key,answer.order)
  assert.deepEqual(result,{status:'correct',de:answer.de,variant:false})
  assert.equal(assessStatementOrder(question.key,question.sourceOrder).reason,'first-unit')
 }
 assert.equal(questions.filter(q=>q.target==='time-first').length,8)
})
test('authored alternatives are accepted while unreviewed arrangements are held neutrally',()=>{
 const key='statement-transform:v1:lesen-abend-v1:subject-first'
 assert.deepEqual(assessStatementOrder(key,['subject','verb','complement','time']),{status:'correct',de:'Die Frau liest ein Buch am Abend.',variant:true})
 assert.equal(assessStatementOrder('statement-transform:v1:treffen-heute-v1:subject-first',['subject','verb','complement','time']).de,'Du triffst deine Freunde heute.')
 const unknown=assessStatementOrder('statement-transform:v1:fahren-morgen-v1:subject-first',['subject','verb','complement','time'])
 assert.equal(unknown.status,'unreviewed');assert.equal(unknown.correct,undefined)
 assert.equal(assessStatementOrder(key,['subject','time','verb','complement']).reason,'verb-position')
 assert.equal(assessStatementOrder(key,['verb','subject','time','complement']).reason,'first-unit')
 for(const order of [[],['subject','verb','subject','time'],['subject','verb','am','Abend','complement']])assert.equal(assessStatementOrder(key,order).status,'invalid')
 assert.equal(statementAnswer('unknown'),null);assert.equal(assessStatementOrder('unknown',[]),null)
})
test('mutable question or answer consumers cannot rewrite checked transformations',()=>{
 const question=statementQuestions()[0],key=question.key
 question.units[0].text='changed';question.sourceOrder.reverse()
 const answer=statementAnswer(key);answer.order.reverse();answer.accepted.push(['changed'])
 assert.notEqual(statementQuestions()[0].units[0].text,'changed')
 assert.equal(assessStatementOrder(key,statementAnswer(key).order).status,'correct')
})
