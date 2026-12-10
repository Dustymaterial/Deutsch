import test from 'node:test'
import assert from 'node:assert/strict'
import {verbProductionPrompts,verbProductionQuestion,gradeVerbProduction} from '../src/verbProductionQuestions.ts'
import {verbContexts,verbSentence} from '../src/verbSentences.ts'
const key=(context,subject)=>`verb-production:v1:${context}:${subject}`
test('190 bounded production prompts conceal finite forms while retaining lexical/context identity',()=>{
 const prompts=verbProductionPrompts();assert.equal(prompts.length,190);assert.equal(new Set(prompts.map(p=>p.key)).size,190)
 for(const context of verbContexts)for(const subject of context.subjects){
  const prompt=verbProductionQuestion(key(context.id,subject)),sentence=verbSentence(context.id,subject)
  assert.equal(prompt.format,'production');assert.equal(prompt.skill,'verb-conjugation');assert.ok(prompt.prompt.includes('___'))
  assert.equal('expected' in prompt,false);assert.equal('sentence' in prompt,false)
  assert.ok(gradeVerbProduction(prompt.key,sentence.verb).correct)
  assert.equal(gradeVerbProduction(prompt.key,sentence.verb).sentence,sentence.de)
 }
})
test('umlauts and person-dependent endings remain meaningful in typed answers',()=>{
 const du=key('schlafen-bis-sechs-v1','du'),ihr=key('schlafen-bis-sechs-v1','ihr')
 assert.ok(gradeVerbProduction(du,' SCHLÄFST. ').correct)
 assert.ok(gradeVerbProduction(du,'schla\u0308fst').correct)
 assert.ok(!gradeVerbProduction(du,'schlafst').correct);assert.ok(!gradeVerbProduction(du,'schlaefst').correct)
 assert.ok(gradeVerbProduction(ihr,'schlaft').correct);assert.ok(!gradeVerbProduction(ihr,'schläft').correct)
 assert.ok(!gradeVerbProduction(key('lesen-buch-v1','du'),'lest').correct)
 assert.ok(!gradeVerbProduction(key('nehmen-buch-v1','er'),'nehmt').correct)
})
test('only the finite form is requested; full sentences and a wrong lexical form are not silently accepted',()=>{
 const task=key('essen-reis-v1','jamal')
 assert.equal(verbProductionQuestion(task).prompt,'Jamal ___ Reis.')
 assert.ok(gradeVerbProduction(task,'isst').correct)
 assert.ok(!gradeVerbProduction(task,'Jamal isst Reis.').correct)
 assert.ok(!gradeVerbProduction(task,'ist').correct)
 assert.equal(gradeVerbProduction(task,'isst').explanation,'This subject uses isst here.')
})
test('invalid attempts produce no grade and returned prompts cannot alter the corpus',()=>{
 const task=key('lesen-buch-v1','ich')
 for(const value of ['', '   ','.', 'a'.repeat(61),null,undefined])assert.equal(gradeVerbProduction(task,value),null)
 assert.equal(gradeVerbProduction('unknown','lese'),null);assert.equal(verbProductionQuestion('__proto__'),null)
 const prompt=verbProductionQuestion(task);prompt.prompt='changed';assert.equal(verbProductionQuestion(task).prompt,'Ich ___ ein Buch.')
})
