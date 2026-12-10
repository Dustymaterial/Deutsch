import test from 'node:test'
import assert from 'node:assert/strict'
import {verbExploration} from '../src/verbExploration.ts'
import {verbPronouns} from '../src/verbSubjects.ts'
test('every supported subject updates all four checked sentences and annotations together',()=>{
 for(const subject of verbPronouns){const result=verbExploration(subject.id);assert.ok(result);assert.equal(result.rows.length,4);for(const row of result.rows){assert.equal(row.sentence.agreement,subject.agreement);assert.equal(row.annotation.form,row.sentence.verb);assert.equal(row.sentence.subjectId,subject.id)}}
 assert.deepEqual(verbExploration('du').rows.map(r=>r.sentence.verb),['schläfst','isst','liest','triffst'])
 assert.deepEqual(verbExploration('ihr').rows.map(r=>r.sentence.verb),['schlaft','esst','lest','trefft'])
 assert.ok(verbExploration('Sie-formal').rows.every(r=>r.sentence.en.startsWith('You ')))
})
test('ambiguous and unsupported subjects cannot manufacture exploration rows',()=>{
 for(const id of ['sie','Sie','unknown','constructor'])assert.equal(verbExploration(id),null)
})
test('regular comparison keeps one agreement slot across regular and stem-changing rows',()=>{
 const du=verbExploration('du',true),ihr=verbExploration('ihr',true)
 assert.deepEqual(du.rows.map(row=>row.sentence.verb),['lernst','machst','schläfst','liest'])
 assert.deepEqual(ihr.rows.map(row=>row.sentence.verb),['lernt','macht','schlaft','lest'])
 assert.deepEqual(du.rows.map(row=>row.pattern),['regular','regular','stem-changing','stem-changing'])
 assert.ok(!du.rows.slice(0,2).some(row=>row.annotation.parts.some(part=>part.kind==='change')))
 assert.equal(du.rows.filter(row=>row.annotation.note).length,1)
 assert.equal(verbExploration('sie',true),null)
})

test('named subject and pronoun exploration preserve agreement while changing the reference text',()=>{
 for(const [id,pronoun,form] of [['jamal','er','schläft'],['kind','es','schläft'],['kinder','sie-plural','schlafen'],['jamal-und-ich','wir','schlafen'],['du-und-mira','ihr','schlaft']]){
  const named=verbExploration(id),replaced=verbExploration(id,false,true)
  assert.equal(named.subject.id,pronoun);assert.ok(named.named.context)
  assert.equal(named.rows[0].sentence.verb,form);assert.equal(replaced.rows[0].sentence.verb,form)
  assert.equal(named.rows[0].sentence.subjectId,id);assert.equal(replaced.rows[0].sentence.subjectId,pronoun)
  assert.equal(named.rows[0].annotation.form,replaced.rows[0].annotation.form)
 }
 assert.equal(verbExploration('jamal',false,true).rows[0].sentence.en,'He sleeps until six.')
})
