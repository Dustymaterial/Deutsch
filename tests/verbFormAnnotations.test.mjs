import test from 'node:test'
import assert from 'node:assert/strict'
import {verbPersons,verbReference} from '../src/verbReference.ts'
import {verbFormAnnotation} from '../src/verbFormAnnotations.ts'
test('annotations reconstruct all supported present forms without changing text',()=>{
 for(const verb of verbReference)for(const person of verbPersons){const result=verbFormAnnotation(verb.id,person);assert.ok(result);assert.equal(result.form,verb.present[person]);assert.equal(result.parts.map(p=>p.text).join(''),result.form);assert.ok(result.parts.every(p=>p.text.length>0))}
 for(const [verb,person] of [['unknown','1sg'],['__proto__','1sg'],['lesen','formal'],['lesen','constructor']])assert.equal(verbFormAnnotation(verb,person),null)
})
test('changed stems are highlighted only in the supported singular slots',()=>{
 assert.equal(verbFormAnnotation('schlafen','2sg').parts.find(p=>p.kind==='change').text,'ä')
 assert.equal(verbFormAnnotation('nehmen','3sg').parts.find(p=>p.kind==='change').text,'nimm')
 for(const verb of verbReference)for(const person of ['1sg','1pl','2pl','3pl'])assert.ok(!verbFormAnnotation(verb.id,person).parts.some(p=>p.kind==='change'))
 assert.equal(verbFormAnnotation('schlafen','2pl').parts.map(p=>p.text).join(''),'schlaft')
})
test('overlapping du spellings are presented whole instead of an invented suffix boundary',()=>{
 for(const id of ['essen','lesen']){const result=verbFormAnnotation(id,'2sg');assert.equal(result.parts.length,1);assert.equal(result.parts[0].kind,'spelling');assert.ok(result.note.includes('du'))}
 assert.ok(verbFormAnnotation('essen','3sg').parts.some(p=>p.kind==='ending'&&p.text==='t'))
 assert.equal(verbFormAnnotation('lernen','2sg').parts.find(p=>p.kind==='ending').text,'st')
})
