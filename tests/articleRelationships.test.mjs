import test from 'node:test'
import assert from 'node:assert/strict'
import {articleScenarios} from '../src/articleExploration.ts'
import {articleRelationships} from '../src/articleRelationships.ts'
test('all checked scenarios reconstruct labelled, unique non-overlapping subject and finite-verb spans',()=>{
 for(const scenario of articleScenarios().filter(s=>s.grammaticalCase!=='Dativ')){
  const result=articleRelationships(scenario.nounId,scenario.grammaticalCase,scenario.family,scenario.variant,scenario.number)
  assert.ok(result,scenario.key)
  assert.equal(result.parts.map(part=>part.text).join(''),scenario.de)
  assert.equal(result.roles.filter(role=>role.role==='subject').length,1)
  assert.equal(result.roles.filter(role=>role.role==='verb').length,1)
  assert.equal(result.roles.filter(role=>role.role==='object').length,Number(scenario.grammaticalCase==='Akkusativ'))
  assert.equal(result.roles.find(role=>role.role===result.targetRole).text,scenario.phrase)
  for(const role of result.roles)assert.equal(scenario.de.slice(role.start,role.end),role.text)
 }
})
test('authored roles survive temporal-first subjects, object-first clauses and nominative predicates',()=>{
 const temporal=articleRelationships('hund','Nominativ','definite',1)
 assert.equal(temporal.roles[0].role,'verb');assert.equal(temporal.roles[1].role,'subject')
 const fronted=articleRelationships('buch','Akkusativ','definite',1)
 assert.deepEqual(fronted.roles.map(role=>role.role),['object','verb','subject'])
 assert.equal(fronted.roles.find(r=>r.role==='subject').text,'das Kind')
 const predicate=articleRelationships('tasche','Nominativ','definite')
 assert.equal(predicate.roles.some(role=>role.role==='object'),false)
 assert.ok(predicate.parts.some(part=>part.text.includes('schwer')&&!part.role))
})
test('unsupported mappings fail closed and callers cannot mutate later role views',()=>{
 for(const args of [['unknown','Nominativ','definite'],['hund','Dativ','definite'],['hund','Nominativ','definite',99]])assert.equal(articleRelationships(...args),null)
 const first=articleRelationships('hund','Akkusativ','indefinite');first.roles[0].text='changed';first.parts[0].text='changed'
 assert.equal(articleRelationships('hund','Akkusativ','indefinite').parts.map(p=>p.text).join(''),'Ich sehe einen Hund.')
})
