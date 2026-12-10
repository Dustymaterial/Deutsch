import test from 'node:test'
import assert from 'node:assert/strict'
import {verbContexts,verbSentence} from '../src/verbSentences.ts'
import {verbPronouns} from '../src/verbSubjects.ts'
import {namedVerbSubjects} from '../src/verbNamedSubjects.ts'
test('authored contexts assemble only supported subjects and retain target boundaries',()=>{
 const keys=new Set()
 for(const context of verbContexts)for(const subject of [...verbPronouns,...namedVerbSubjects]){
  const sentence=verbSentence(context.id,subject.id)
  assert.ok(sentence);assert.equal(sentence.de,`${sentence.subject} ${sentence.verb} ${sentence.remainder}`)
  assert.ok(sentence.en.endsWith('.'));assert.ok(!sentence.de.includes('undefined'));keys.add(sentence.key)
 }
 assert.equal(keys.size,190)
 for(const [context,subject] of [['unknown','ich'],['lesen-buch-v1','unknown'],['lesen-buch-v1','sie']])assert.equal(verbSentence(context,subject),null)
})
test('German and English agreement update together for named and coordinated subjects',()=>{
 assert.equal(verbSentence('schlafen-bis-sechs-v1','jamal').de,'Jamal schläft bis sechs Uhr.')
 assert.equal(verbSentence('schlafen-bis-sechs-v1','jamal').en,'Jamal sleeps until six.')
 assert.equal(verbSentence('lesen-buch-v1','kinder').en,'The children read a book.')
 assert.equal(verbSentence('schlafen-bis-sechs-v1','du-und-mira').de,'Du und Mira schlaft bis sechs Uhr.')
 assert.equal(verbSentence('machen-hausaufgaben-v1','mutter').en,'My mother does homework.')
})
test('written Sie variants retain meaning and reference context rather than inferring from case',()=>{
 assert.equal(verbSentence('essen-reis-v1','sie-singular').en,'She eats rice.')
 assert.equal(verbSentence('essen-reis-v1','sie-plural').en,'They eat rice.')
 assert.equal(verbSentence('essen-reis-v1','Sie-formal').en,'You eat rice.')
 assert.equal(verbSentence('essen-reis-v1','es').en,'The child eats rice.')
 assert.ok(verbSentence('essen-reis-v1','es').reference.includes('child'))
})
