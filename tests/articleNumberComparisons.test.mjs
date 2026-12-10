import test from 'node:test'
import assert from 'node:assert/strict'
import {articleNouns} from '../src/articleExamples.ts'
import {articleScenario,articleExplorationContrast} from '../src/articleExploration.ts'
import {articleRelationships} from '../src/articleRelationships.ts'
test('authored plural forms and agreement cover all corpus nouns without changing singular identities',()=>{
 for(const noun of articleNouns){
  const singular=articleScenario(noun.id,'Nominativ','definite')
  assert.match(singular.key,/explore:articles:v1:/)
  for(const family of ['definite','indefinite'])for(const grammaticalCase of ['Nominativ','Akkusativ'])for(const variant of [0,1]){
   const plural=articleScenario(noun.id,grammaticalCase,family,variant,'plural')
   assert.ok(plural);assert.equal(plural.word,noun.plural.slice(4));assert.equal(plural.number,'plural')
   assert.equal(plural.article,family==='definite'?'die':'');assert.ok(!plural.de.includes('___'))
   if(family==='indefinite'){assert.ok(!/\bein(?:e|en)?\b/i.test(plural.de));assert.ok(!/—|–/.test(plural.de));assert.match(plural.en,/some/i)}
  }
 }
 assert.equal(articleScenario('kind','Nominativ','definite',0,'plural').de,'Die Kinder spielen.')
 assert.equal(articleScenario('buch','Nominativ','definite',1,'plural').de,'Hier liegen die Bücher.')
 const object=articleRelationships('buch','Akkusativ','definite',1,'plural')
 assert.equal(object.roles.find(r=>r.role==='verb').text,'liest','object plurality must not change the child subject agreement')
 assert.equal(object.roles.find(r=>r.role==='subject').text,'das Kind')
})
test('comparisons explain unchanged feminine, neuter and plural articles without hiding role differences',()=>{
 for(const number of ['singular','plural'])for(const noun of ['tasche','buch'])for(const family of ['definite','indefinite']){
  const contrast=articleExplorationContrast(noun,family,number)
  assert.ok(contrast);assert.notEqual(contrast.nominative,contrast.accusative)
  assert.match(contrast.explanation,number==='plural'&&family==='indefinite'?/no article/:/stays the same/)
  const subject=articleScenario(noun,'Nominativ',family,0,number),object=articleScenario(noun,'Akkusativ',family,0,number)
  assert.equal(subject.article,object.article);assert.notEqual(subject.role,object.role)
 }
 assert.match(articleExplorationContrast('hund','definite').explanation,/der to den/)
 assert.equal(articleExplorationContrast('unknown','definite'),null)
 assert.equal(articleScenario('hund','Nominativ','definite',0,'unknown'),null)
})
