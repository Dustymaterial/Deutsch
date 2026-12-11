import test from 'node:test'
import assert from 'node:assert/strict'
import {yesNoQuestions,yesNoAnswer,assessYesNoOrder} from '../src/yesNoQuestions.ts'
import {sentenceFrame} from '../src/sentenceConstituents.ts'
test('eight original yes/no transformations retain agreement, intact subjects and authored questions',()=>{
 const questions=yesNoQuestions();assert.equal(questions.length,8);assert.equal(new Set(questions.map(q=>q.key)).size,8)
 for(const question of questions){
  const answer=yesNoAnswer(question.key),frame=sentenceFrame(question.frameId)
  assert.equal(answer.order[0],'verb');assert.equal(answer.order[1],'subject')
  assert.deepEqual(new Set(answer.order),new Set(frame.parts.map(part=>part.id)))
  assert.deepEqual(assessYesNoOrder(question.key,answer.order),{status:'correct',de:answer.de,variant:false})
  assert.equal(assessYesNoOrder(question.key,question.sourceOrder).reason,'verb-position')
  assert.equal(question.answer,undefined);assert.equal(question.accepted,undefined)
  assert.ok(answer.en.endsWith('?'));assert.ok(answer.de.endsWith('?'));assert.ok(question.source.endsWith('.'))
 }
 assert.equal(yesNoAnswer('yes-no-transform:v1:essen-heute-v1').de,'Essen Jamal und ich heute Reis?')
 assert.equal(yesNoAnswer('yes-no-transform:v1:fahren-morgen-v1').de,'Fährt mein Bruder morgen mit dem Bus?')
 assert.match(questions.find(q=>q.frameId==='treffen-heute-v1').context,/one person/)
 assert.match(questions.find(q=>q.frameId==='nehmen-heute-v1').context,/group/)
})
test('checked question variants succeed; unreviewed orders are not labelled incorrect',()=>{
 const key='yes-no-transform:v1:lesen-abend-v1'
 assert.deepEqual(assessYesNoOrder(key,['verb','subject','complement','time']),{status:'correct',de:'Liest die Frau ein Buch am Abend?',variant:true})
 const unknown=assessYesNoOrder(key,['verb','complement','time','subject'])
 assert.equal(unknown.status,'unreviewed');assert.equal(unknown.correct,undefined)
 for(const order of [[],['verb','subject','subject','time'],['verb','subject','am','Abend','complement']])assert.equal(assessYesNoOrder(key,order).status,'invalid')
 assert.equal(yesNoAnswer('unknown'),null);assert.equal(assessYesNoOrder('unknown',[]),null)
})
test('consumer mutations cannot change the authored question or checked unit orders',()=>{
 const question=yesNoQuestions()[0];question.units[0].text='changed';question.sourceOrder.reverse()
 const key='yes-no-transform:v1:lesen-abend-v1',answer=yesNoAnswer(key);answer.order.reverse();answer.accepted[0].reverse()
 assert.equal(yesNoQuestions()[0].units[0].text,'Ich')
 assert.equal(yesNoAnswer(key).order[0],'verb');assert.deepEqual(yesNoAnswer(key).accepted[0],['verb','subject','complement','time'])
})
