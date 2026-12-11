import test from 'node:test'
import assert from 'node:assert/strict'
import {MAX_SENTENCE_RESPONSE,normalizeSentenceResponse,sentenceProductionQuestions,sentenceProductionQuestion,sentenceProductionAnswer,gradeSentenceProduction} from '../src/sentenceProduction.ts'
test('seventy bounded full-sentence prompts preserve their family and conceal answer keys',()=>{
 const questions=sentenceProductionQuestions();assert.equal(questions.length,70);assert.equal(new Set(questions.map(q=>q.key)).size,70)
 assert.deepEqual(Object.fromEntries(['statement','yes-no','w-question','subject-change','separable'].map(family=>[family,questions.filter(q=>q.family===family).length])),{'statement':16,'yes-no':8,'w-question':18,'subject-change':16,separable:12})
 for(const q of questions){
  const answer=sentenceProductionAnswer(q.key)
  assert.equal(q.skill,'sentence-production');assert.equal(q.format,'production');assert.equal(q.answer,undefined);assert.equal(q.expected,undefined);assert.equal(q.variants,undefined)
  assert.ok(answer.de.length<=MAX_SENTENCE_RESPONSE);assert.notEqual(answer.de,q.source)
  for(const [index,response] of [answer.de,...answer.variants].entries()){
   assert.deepEqual(gradeSentenceProduction(q.key,response),{status:'correct',de:answer.de,variant:index>0})
   assert.equal(gradeSentenceProduction(q.key,response.slice(0,-1)).status,'correct')
  }
  assert.equal(gradeSentenceProduction(q.key,q.source).status,'not-target')
 }
})
test('normalization preserves meaningful case, umlauts and punctuation while allowing Unicode/spacing equivalence',()=>{
 assert.equal(normalizeSentenceResponse('  Du  fa\u0308hrst\nheute. ','.'),'Du fährst heute')
 assert.notEqual(normalizeSentenceResponse('Ich sehe sie.','.'),normalizeSentenceResponse('Ich sehe Sie.','.'))
 assert.notEqual(normalizeSentenceResponse('ihr Buch','.'),normalizeSentenceResponse('Ihr Buch','.'))
 assert.notEqual(normalizeSentenceResponse('fährst','.'),normalizeSentenceResponse('fahrst','.'))
 assert.equal(normalizeSentenceResponse('Du, ich und Jamal.','.'),'Du, ich und Jamal')
 assert.equal(normalizeSentenceResponse('Kommst du.','?'),'Kommst du.')
 const q=sentenceProductionQuestions().find(q=>q.baseKey==='sentence-agreement:v1:fahren-du:subject-first')
 assert.equal(gradeSentenceProduction(q.key,'Du fa\u0308hrst   morgen mit dem Bus').status,'correct')
 for(const response of ['Du fahrst morgen mit dem Bus.','Du fährst morgen mit dem bus.','Du fährst morgen mit dem Bus?']){
  const result=gradeSentenceProduction(q.key,response);assert.equal(result.status,'unreviewed');assert.equal(result.correct,undefined)
 }
})
test('invalid/unknown inputs stay unassessed and consumers cannot mutate reviewed variants',()=>{
 const key=sentenceProductionQuestions()[0].key
 for(const value of ['',null,'x'.repeat(MAX_SENTENCE_RESPONSE+1),'.'])assert.equal(gradeSentenceProduction(key,value).status,'invalid')
 assert.equal(sentenceProductionQuestion('unknown'),null);assert.equal(sentenceProductionAnswer('unknown'),null);assert.equal(gradeSentenceProduction('unknown','text'),null)
 const q=sentenceProductionQuestions().find(q=>sentenceProductionAnswer(q.key).variants.length>0),answer=sentenceProductionAnswer(q.key)
 answer.variants[0]='changed';q.instruction='changed'
 assert.notEqual(sentenceProductionAnswer(q.key).variants[0],'changed');assert.notEqual(sentenceProductionQuestion(q.key).instruction,'changed')
})
