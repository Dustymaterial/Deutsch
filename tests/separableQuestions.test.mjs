import test from 'node:test'
import assert from 'node:assert/strict'
import {separableQuestions,separableAnswer,assessSeparableOrder} from '../src/separableQuestions.ts'
test('twelve bounded separable questions retain the prefix and keep answer data separate',()=>{
 const questions=separableQuestions();assert.equal(questions.length,12);assert.equal(new Set(questions.map(q=>q.key)).size,12)
 for(const q of questions){const answer=separableAnswer(q.key);assert.notEqual(q.source,answer.de);assert.equal(q.answer,undefined);assert.equal(q.order,undefined);assert.equal(q.units.filter(p=>p.id==='prefix').length,1);assert.deepEqual(assessSeparableOrder(q.key,answer.parts.map(p=>p.id)),{status:'correct',de:answer.de,variant:false})}
})
test('prefix and finite-position mismatches are explicit while unreviewed orders remain neutral',()=>{
 const key='separable-transform:v1:einkaufen-brot-v1:subject-first'
 assert.equal(assessSeparableOrder(key,['subject','verb','time','prefix','complement']).reason,'verb-prefix')
 assert.equal(assessSeparableOrder(key,['subject','time','verb','complement','prefix']).reason,'verb-position')
 assert.equal(assessSeparableOrder(key,['time','verb','subject','complement','prefix']).reason,'first-unit')
 const unknown=assessSeparableOrder(key,['subject','verb','complement','time','prefix']);assert.equal(unknown.status,'unreviewed');assert.equal(unknown.correct,undefined)
 assert.equal(assessSeparableOrder(key,['subject','verb','time','complement']).status,'invalid')
 assert.equal(separableAnswer('unknown'),null);assert.equal(assessSeparableOrder('unknown',[]),null)
 const q=separableQuestions()[0];q.units[0].text='changed';assert.equal(separableQuestions()[0].units[0].text,'wir')
})
