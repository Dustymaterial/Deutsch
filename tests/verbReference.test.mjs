import test from 'node:test'
import assert from 'node:assert/strict'
import {verbPersons,verbReference} from '../src/verbReference.ts'
const verb=id=>verbReference.find(item=>item.id===id)

test('reference corpus has stable distinct lexical identities and six complete present-tense slots',()=>{
 assert.deepEqual(verbReference.map(v=>v.id),['lernen','machen','schlafen','essen','nehmen','lesen','treffen','sprechen','sehen','fahren'])
 assert.equal(new Set(verbReference.map(v=>v.id)).size,verbReference.length)
 for(const v of verbReference){
  assert.equal(v.infinitive,v.id);assert.ok(v.meaning.trim())
  assert.deepEqual(Object.keys(v.present),verbPersons)
  assert.ok(Object.values(v.present).every(form=>form===form.normalize('NFC')&&/^[a-zäöüß]+$/.test(form)))
  assert.ok(v.sources.length&&v.sources.every(url=>new URL(url).hostname==='www.duden.de'))
 }
})
test('singular stem changes do not leak into ihr or plural forms',()=>{
 const contrasts={schlafen:['schläfst','schläft','schlaft'],essen:['isst','isst','esst'],nehmen:['nimmst','nimmt','nehmt'],lesen:['liest','liest','lest'],treffen:['triffst','trifft','trefft'],sprechen:['sprichst','spricht','sprecht'],sehen:['siehst','sieht','seht'],fahren:['fährst','fährt','fahrt']}
 for(const [id,forms] of Object.entries(contrasts)){
  const v=verb(id)
  assert.equal(v.pattern,'stem-changing')
  assert.deepEqual([v.present['2sg'],v.present['3sg'],v.present['2pl']],forms)
  assert.equal(v.present['1pl'],id);assert.equal(v.present['3pl'],id)
 }
})
test('regular comparisons retain distinct first singular and second-person endings',()=>{
 assert.deepEqual(Object.values(verb('lernen').present),['lerne','lernst','lernt','lernen','lernt','lernen'])
 assert.deepEqual(Object.values(verb('machen').present),['mache','machst','macht','machen','macht','machen'])
 assert.equal(verb('lernen').pattern,'regular');assert.equal(verb('machen').pattern,'regular')
})
test('lexical inventory does not silently manufacture unsupported verbs or auxiliary paradigms',()=>{
 for(const id of ['sein','haben','werden','arbeiten','unknown'])assert.equal(verb(id),undefined)
 assert.equal(verb('essen').present['2sg'],'isst')
 assert.equal(verb('lesen').present['2sg'],'liest')
 assert.equal(verb('nehmen').present['2sg'],'nimmst')
})
