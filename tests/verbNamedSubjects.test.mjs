import test from 'node:test'
import assert from 'node:assert/strict'
import {namedVerbSubjects,verbForNamedSubject} from '../src/verbNamedSubjects.ts'
import {verbPronouns} from '../src/verbSubjects.ts'
test('authored references identify valid pronouns without deriving identity from names',()=>{
 assert.equal(new Set(namedVerbSubjects.map(s=>s.id)).size,namedVerbSubjects.length)
 for(const s of namedVerbSubjects){assert.ok(s.context);assert.ok(s.meaning);assert.ok(verbPronouns.some(p=>p.id===s.pronounId))}
 for(const id of ['jamal','mira'])assert.equal(namedVerbSubjects.find(s=>s.id===id).reference,'stated')
 assert.equal(verbForNamedSubject('schlafen','jamal'),'schläft')
 assert.equal(verbForNamedSubject('essen','mira'),'isst')
 assert.equal(verbForNamedSubject('lesen','Mira'),null)
})
test('singular feminine and neuter noun references remain distinct from plural die',()=>{
 assert.equal(verbForNamedSubject('lesen','mutter'),'liest')
 assert.equal(verbForNamedSubject('lesen','kind'),'liest')
 assert.equal(verbForNamedSubject('lesen','kinder'),'lesen')
 assert.equal(verbForNamedSubject('lesen','freunde'),'lesen')
 assert.equal(namedVerbSubjects.find(s=>s.id==='kind').pronounId,'es')
})
test('coordinated speaker and addressee subjects use the appropriate plural agreement',()=>{
 assert.equal(verbForNamedSubject('schlafen','jamal-und-ich'),'schlafen')
 assert.equal(verbForNamedSubject('schlafen','du-und-mira'),'schlaft')
 assert.equal(verbForNamedSubject('schlafen','jamal-und-mira'),'schlafen')
 for(const [verb,subject] of [['unsupported','kind'],['lesen','__proto__'],['lesen','other-name']])assert.equal(verbForNamedSubject(verb,subject),null)
})
