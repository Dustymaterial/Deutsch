import test from 'node:test'
import assert from 'node:assert/strict'
import {subjectQuestionPrompts,subjectQuestion,gradeSubjectQuestion} from '../src/subjectQuestions.ts'
test('prompts keep answer keys and explanations separate, with explicit bounded choices',()=>{
 const prompts=subjectQuestionPrompts();assert.equal(prompts.length,29);assert.equal(new Set(prompts.map(p=>p.key)).size,29)
 for(const prompt of prompts){assert.equal(prompt.format,'recognition');assert.equal('expected' in prompt,false);assert.equal('explanation' in prompt,false);assert.equal(new Set(prompt.choices.map(c=>c.value)).size,prompt.choices.length);assert.equal(prompt.choices.filter(c=>gradeSubjectQuestion(prompt.key,c.value)?.correct).length,1)}
 assert.ok(!/\ber\b/.test(subjectQuestion('subject:v1:jamal:reference').context))
 assert.equal(gradeSubjectQuestion('subject:v1:jamal:reference','er').correct,true)
})
test('recognition distinguishes singular/plural noun phrases and coordinated agreement',()=>{
 assert.ok(gradeSubjectQuestion('subject:v1:kind:reference','es').correct)
 assert.ok(!gradeSubjectQuestion('subject:v1:kinder:reference','sie-singular').correct)
 assert.ok(gradeSubjectQuestion('subject:v1:kinder:reference','sie-plural').correct)
 assert.ok(gradeSubjectQuestion('subject:v1:jamal-und-ich:agreement','1pl').correct)
 assert.ok(gradeSubjectQuestion('subject:v1:du-und-mira:agreement','2pl').correct)
})
test('formal address tests grammatical agreement without claiming the addressee must be plural',()=>{
 const key='subject:v1:pronoun-Sie-formal:agreement'
 assert.ok(gradeSubjectQuestion(key,'3pl').correct);assert.ok(!gradeSubjectQuestion(key,'2sg').correct)
 assert.match(gradeSubjectQuestion(key,'3pl').explanation,/one or several/)
 assert.equal(subjectQuestion(key).context,'you, formal singular or plural')
})
test('unknown tasks or choices cannot produce grades and callers cannot mutate stored answer data',()=>{
 for(const key of ['unknown','constructor','__proto__']){assert.equal(subjectQuestion(key),null);assert.equal(gradeSubjectQuestion(key,'3sg'),null)}
 assert.equal(gradeSubjectQuestion('subject:v1:kind:reference','sie'),null)
 const prompt=subjectQuestion('subject:v1:kind:reference');prompt.choices[0].value='bad';prompt.subject='changed'
 assert.equal(subjectQuestion(prompt.key).subject,'das Kind');assert.equal(gradeSubjectQuestion(prompt.key,'bad'),null)
})
