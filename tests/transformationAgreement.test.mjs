import test from 'node:test'
import assert from 'node:assert/strict'
import {transformationAgreementQuestions,transformationAgreementAnswer,assessTransformationAgreement} from '../src/transformationAgreement.ts'
import {sentenceFrame} from '../src/sentenceConstituents.ts'
import {verbReference} from '../src/verbReference.ts'
test('sixteen transformations require an actual checked finite-form change for their new subject',()=>{
 const questions=transformationAgreementQuestions();assert.equal(questions.length,16);assert.equal(new Set(questions.map(q=>q.key)).size,16)
 for(const q of questions){
  const answer=transformationAgreementAnswer(q.key),frame=sentenceFrame(q.frameId),verb=verbReference.find(v=>v.id===frame.verbId)
  assert.equal(answer.form,verb.present[answer.agreement]);assert.notEqual(answer.form,frame.parts.find(p=>p.id==='verb').text)
  assert.equal(q.units.find(p=>p.id==='verb').text,'___');assert.equal(q.units.find(p=>p.id==='subject').text,q.subject)
  assert.equal(q.expected,undefined);assert.equal(q.form,undefined);assert.equal(q.answer,undefined)
  const text=answer.order.map(id=>q.units.find(p=>p.id===id).text).join(' ').replace('___',answer.form)
  assert.equal(text.charAt(0).toUpperCase()+text.slice(1)+'.',answer.de)
  assert.deepEqual(assessTransformationAgreement(q.key,answer.order,answer.form),{status:'correct',de:answer.de,variant:false})
  assert.equal(assessTransformationAgreement(q.key,answer.order,frame.parts.find(p=>p.id==='verb').text).reason,'subject-form')
 }
 assert.equal(transformationAgreementAnswer('sentence-agreement:v1:nehmen-du:time-first').de,'Heute nimmst du den Bus.')
 assert.equal(transformationAgreementAnswer('sentence-agreement:v1:schlafen-kinder:time-first').de,'Am Nachmittag schlafen die Kinder.')
})
test('form normalization retains umlauts and distinguishes invalid, task-constraint and unreviewed responses',()=>{
 const key='sentence-agreement:v1:fahren-du:subject-first',answer=transformationAgreementAnswer(key)
 assert.equal(assessTransformationAgreement(key,answer.order,'  FA\u0308HRST! ').status,'correct')
 assert.equal(assessTransformationAgreement(key,answer.order,'fahrst').reason,'subject-form')
 for(const form of ['',null,'we drive','x'.repeat(61)])assert.equal(assessTransformationAgreement(key,answer.order,form).status,'invalid')
 assert.equal(assessTransformationAgreement(key,['subject','verb','subject','time'],'fährst').status,'invalid')
 assert.equal(assessTransformationAgreement(key,['time','verb','subject','complement'],'fährst').reason,'first-unit')
 assert.equal(assessTransformationAgreement(key,['subject','time','verb','complement'],'fährst').reason,'verb-position')
 const unknown=assessTransformationAgreement(key,['subject','verb','complement','time'],'incorrect')
 assert.equal(unknown.status,'unreviewed');assert.equal(unknown.correct,undefined)
 assert.equal(transformationAgreementAnswer('unknown'),null);assert.equal(assessTransformationAgreement('unknown',[],'form'),null)
})
test('target contexts and copies preserve perspective and immutable authored answers',()=>{
 const questions=transformationAgreementQuestions(),q=questions.find(q=>q.key==='sentence-agreement:v1:treffen-ich:subject-first')
 assert.match(q.targetContext,/original listener/);assert.equal(q.units.find(u=>u.id==='complement').text,'deine Freunde')
 assert.ok(questions.filter(q=>q.subject==='du').every(q=>q.targetContext.includes('one person')))
 q.units[0].text='changed';const answer=transformationAgreementAnswer(q.key);answer.order.reverse()
 assert.equal(transformationAgreementQuestions().find(item=>item.key===q.key).units[0].text,'ich')
 assert.equal(transformationAgreementAnswer(q.key).order[0],'subject')
})
