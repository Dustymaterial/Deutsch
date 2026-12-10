import test from 'node:test'
import assert from 'node:assert/strict'
import {emptyGrammarProgress,isGrammarAttempt,isGrammarProgress,mergeGrammarProgress,parseGrammarProgress,MAX_GRAMMAR_ATTEMPTS} from '../src/grammarProgress.mjs'
const attempt=(id,extra={})=>({id,key:'verb-production:v1:schlafen-bis-sechs-v1:jamal',skill:'verb-conjugation',format:'production',at:'2026-12-10T12:00:00.000Z',correct:true,assisted:false,response:'schläft',...extra})
const progress=(...attempts)=>({version:1,attempts})
test('journal distinguishes recognition/production and validates bounded assistance observations',()=>{
 assert.ok(isGrammarProgress(emptyGrammarProgress()));assert.ok(isGrammarAttempt(attempt('a')))
 assert.ok(isGrammarAttempt(attempt('r',{skill:'subject-agreement',format:'recognition',response:'3sg'})))
 assert.equal(isGrammarAttempt(attempt('bad',{format:'recognition'})),false)
 const assisted=attempt('help',{assisted:true,help:['subject-step'],checks:[{skill:'subject-agreement',response:'3pl',correct:false}]})
 assert.ok(isGrammarAttempt(assisted));assert.equal(isGrammarAttempt({...assisted,assisted:false}),false)
 assert.equal(isGrammarAttempt({...assisted,help:[]}),false)
 assert.equal(isGrammarAttempt({...assisted,checks:[...assisted.checks,...assisted.checks]}),false)
})
test('timestamp and corrupt data checks reject invalid calendars, versions, fields and empty answers',()=>{
 for(const changes of [{at:'2026-02-30T12:00:00Z'},{at:'not-a-date'},{at:'2026-12-10T24:00:00Z'},{nextDueAt:'2026-12-09T12:00:00Z'},{response:''},{response:'a'.repeat(61)},{skill:'constructor'},{key:'   '},{id:'bad id'},{unknown:true}])assert.equal(isGrammarAttempt(attempt('a',changes)),false)
 assert.ok(isGrammarAttempt(attempt('a',{at:'2026-12-10T12:00:00Z'})))
 for(const value of [null,[],{version:2,attempts:[]},{version:1,attempts:[],extra:true},progress(attempt('a'),attempt('a'))])assert.equal(isGrammarProgress(value),false)
})
test('additive immutable merges are idempotent, order-independent and preserve original assistance metadata',()=>{
 const a=attempt('a'),b=attempt('b',{at:'2026-12-10T12:01:00Z',assisted:true,help:['subject-step'],checks:[{skill:'subject-agreement',response:'3pl',correct:false}]})
 const left=progress(a),right=progress(b),before=JSON.stringify([left,right])
 assert.deepEqual(mergeGrammarProgress(left,right),mergeGrammarProgress(right,left))
 const merged=mergeGrammarProgress(left,right);assert.deepEqual(mergeGrammarProgress(merged,left),merged)
 merged.attempts[1].checks[0].correct=true;assert.equal(JSON.stringify([left,right]),before)
 for(const change of [{response:'schlaft'},{correct:false},{at:'2026-12-10T12:02:00Z'},{assisted:true},{nextDueAt:'2026-12-11T12:00:00Z'}])assert.throws(()=>mergeGrammarProgress(left,progress({...a,...change})),/conflicting/)
 const reorderedChecks={...b,checks:b.checks.map(check=>Object.fromEntries(Object.entries(check).reverse()))};assert.deepEqual(mergeGrammarProgress(right,progress(reorderedChecks)),right)
 const reordered=Object.fromEntries(Object.entries(a).reverse());assert.deepEqual(mergeGrammarProgress(left,progress(reordered)),left)
})
test('history bounds never silently truncate and corrupt saved JSON never becomes empty history',()=>{
 const full=progress(...Array.from({length:MAX_GRAMMAR_ATTEMPTS},(_,i)=>attempt('id-'+i)))
 assert.ok(isGrammarProgress(full));assert.throws(()=>mergeGrammarProgress(full,progress(attempt('overflow'))),/10,000/)
 assert.equal(full.attempts.length,MAX_GRAMMAR_ATTEMPTS)
 assert.deepEqual(parseGrammarProgress(null),emptyGrammarProgress())
 for(const raw of ['', 'broken','null','{"version":2,"attempts":[]}'])assert.throws(()=>parseGrammarProgress(raw))
 assert.deepEqual(parseGrammarProgress(JSON.stringify(progress(attempt('roundtrip')))),progress(attempt('roundtrip')))
})
