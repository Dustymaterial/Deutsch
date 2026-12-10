import test from 'node:test'
import assert from 'node:assert/strict'
import {articleNouns} from '../src/articleExamples.ts'
import {articlePool} from '../src/articleCurriculum.ts'
import {articleExplorationNouns,articleScenario,articleScenarios} from '../src/articleExploration.ts'
import {articlePluralExamples} from '../src/articlePluralExamples.ts'
import {articleForm} from '../src/articleForms.ts'
test('every scenario uses the authored noun/case context and reconstructs its highlighted phrase exactly',()=>{
 const all=articleScenarios().filter(s=>s.grammaticalCase!=='Dativ'),expected=articleNouns.reduce((count,noun)=>count+(noun.nominative.length+noun.accusative.length)*2,0)
 assert.equal(all.length,expected*2);assert.equal(new Set(all.map(s=>s.key)).size,all.length)
 assert.equal(articleExplorationNouns().length,18)
 for(const scenario of all){
  const noun=articleNouns.find(n=>n.id===scenario.nounId)
  const example=scenario.number==='plural'?(()=>{const row=(scenario.grammaticalCase==='Nominativ'?articlePluralExamples[noun.id].nominative:articlePluralExamples[noun.id].accusative)[scenario.variant];return {de:row[0],en:row[1]}})():(scenario.grammaticalCase==='Nominativ'?noun.nominative:noun.accusative)[scenario.variant]
  assert.equal(scenario.article,scenario.number==='plural'?(scenario.family==='definite'?'die':''):articleForm(noun.article,scenario.grammaticalCase,scenario.family))
  assert.equal(scenario.before+scenario.phrase+scenario.after,scenario.de)
  assert.equal(scenario.de.toLocaleLowerCase('de-DE'),(scenario.article?example.de.replace('___',scenario.article):example.de.replace('___ ','')).toLocaleLowerCase('de-DE'))
  if(scenario.number==='singular')assert.equal(scenario.roleHint,example.roleHint);assert.ok(scenario.reference);assert.ok(!scenario.en.includes('___'))
 }
})
test('case contrasts retain lexical identity and show unchanged feminine/neuter surface forms without conflating roles',()=>{
 for(const nounId of ['hund','tasche','buch'])for(const family of ['definite','indefinite']){
  const subject=articleScenario(nounId,'Nominativ',family),object=articleScenario(nounId,'Akkusativ',family)
  assert.equal(subject.nounId,object.nounId);assert.notEqual(subject.role,object.role)
  assert.notEqual(subject.roleHint,object.roleHint)
  if(nounId==='hund')assert.notEqual(subject.article,object.article)
  else assert.equal(subject.article,object.article)
 }
 const fronted=articleScenario('hund','Akkusativ','definite',1)
 assert.equal(fronted.phrase,'Den Hund');assert.equal(fronted.before,'');assert.equal(fronted.role,'accusative object')
})
test('reference context and English article are explicit; unknown combinations never generate new sentences',()=>{
 const definite=articleScenario('hund','Nominativ','definite'),indefinite=articleScenario('hund','Nominativ','indefinite')
 assert.notEqual(definite.reference,indefinite.reference);assert.match(definite.en,/^The dog/);assert.match(indefinite.en,/^A dog/)
 for(const args of [['invented','Nominativ','definite'],['hund','Genitiv','definite'],['hund','Nominativ','negative'],['hund','Nominativ','definite',99],['hund','Nominativ','definite',.5]])assert.equal(articleScenario(...args),null)
})
test('exploration returns independent copies and leaves original examples and scheduled task identities untouched',()=>{
 const source=JSON.stringify(articleNouns),practice=JSON.stringify(articlePool([],true,'mixed'))
 const list=articleExplorationNouns();list[0].word='changed'
 const scenarios=articleScenarios();scenarios[0].de='changed'
 const chosen=articleScenario('hund','Nominativ','definite');chosen.phrase='changed'
 assert.notEqual(articleScenario('hund','Nominativ','definite').phrase,'changed')
 assert.equal(JSON.stringify(articleNouns),source);assert.equal(JSON.stringify(articlePool([],true,'mixed')),practice)
 assert.ok(scenarios.every(s=>s.key.startsWith('explore:articles:')))
})
