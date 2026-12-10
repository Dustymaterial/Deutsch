import test from 'node:test'
import assert from 'node:assert/strict'
import {verbPronouns,verbForPronoun} from '../src/verbSubjects.ts'
import {verbReference} from '../src/verbReference.ts'
test('identical written pronouns retain distinct reference and agreement identities',()=>{
 assert.equal(new Set(verbPronouns.map(p=>p.id)).size,9)
 assert.equal(new Set(verbPronouns.map(p=>p.label)).size,9)
 assert.equal(verbForPronoun('schlafen','sie-singular'),'schläft')
 assert.equal(verbForPronoun('schlafen','sie-plural'),'schlafen')
 assert.equal(verbForPronoun('schlafen','Sie-formal'),'schlafen')
 assert.equal(verbPronouns.find(p=>p.id==='Sie-formal').referentNumber,'singular-or-plural')
 assert.equal(verbPronouns.find(p=>p.id==='Sie-formal').text,'Sie')
})
test('subject selection preserves irregular singular versus ihr and plural agreement',()=>{
 assert.equal(verbForPronoun('lesen','du'),'liest');assert.equal(verbForPronoun('lesen','ihr'),'lest')
 assert.equal(verbForPronoun('nehmen','er'),'nimmt');assert.equal(verbForPronoun('nehmen','wir'),'nehmen')
 for(const verb of verbReference)for(const subject of verbPronouns)assert.equal(verbForPronoun(verb.id,subject.id),verb.present[subject.agreement])
})
test('unknown identifiers and ambiguous raw sie are unavailable, never guessed or normalized',()=>{
 for(const subject of ['sie','Sie','unknown','__proto__','constructor'])assert.equal(verbForPronoun('schlafen',subject),null)
 for(const verb of ['sein','Schlafen','__proto__','unknown'])assert.equal(verbForPronoun(verb,'ich'),null)
})
