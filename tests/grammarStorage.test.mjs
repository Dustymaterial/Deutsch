import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {GRAMMAR_STORAGE_KEY} from '../src/grammarProgress.mjs'
import {readGrammarProgress,readGrammarRecoveryData,storeGrammarProgress,storeGrammarAttempt,commitGrammarAnswer} from '../src/grammarStorage.ts'
import {verbScaffold,answerVerbScaffold} from '../src/verbScaffolding.ts'
globalThis.indexedDB=indexedDB
const data=new Map();let full=false,writes=0
const reset=()=>{data.clear();full=false;writes=0}
globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{if(full)throw new Error('Quota exceeded');writes++;data.set(key,value)}}
const key='verb-production:v1:schlafen-bis-sechs-v1:jamal'
const submission=(id,extra={})=>({id,key,at:'2026-12-10T12:00:00.000Z',response:'schläft',...extra})
test('concurrent grammar answers merge under the shared lock and exact retries do not rewrite storage',async()=>{
 reset();await Promise.all(['a','b'].map(id=>commitGrammarAnswer(submission(id))))
 assert.equal(readGrammarProgress().attempts.length,2)
 const dates=readGrammarProgress().attempts.map(attempt=>attempt.nextDueAt)
 assert.equal(new Set(dates).size,1);assert.ok(Date.parse(dates[0])>Date.parse(submission('a').at))
 const before=writes;await commitGrammarAnswer(submission('a'));assert.equal(writes,before)
 await assert.rejects(commitGrammarAnswer(submission('a',{response:'schlaft'})),/conflicting/)
 assert.equal(readGrammarProgress().attempts.find(a=>a.id==='a').correct,true)
})
test('quota failure preserves the submission and saved history, then permits an identical retry',async()=>{
 reset();await commitGrammarAnswer(submission('saved'))
 const next=submission('retry'),input=JSON.stringify(next),raw=readGrammarRecoveryData();full=true
 await assert.rejects(commitGrammarAnswer(next),/Quota/)
 assert.equal(JSON.stringify(next),input);assert.equal(readGrammarRecoveryData(),raw)
 full=false;const result=await commitGrammarAnswer(next);assert.ok(result.feedback.correct);assert.equal(result.progress.attempts.length,2)
})
test('corrupt raw data and account changes block writes without losing recovery bytes',async()=>{
 reset();data.set(GRAMMAR_STORAGE_KEY,'broken raw data')
 await assert.rejects(commitGrammarAnswer(submission('blocked')));assert.equal(readGrammarRecoveryData(),'broken raw data')
 assert.throws(readGrammarProgress);data.clear()
 await assert.rejects(commitGrammarAnswer(submission('account'),()=>false),/Account changed/);assert.equal(readGrammarRecoveryData(),null)
 let calls=0;await assert.rejects(commitGrammarAnswer(submission('late'),()=>++calls===1),/Account changed/);assert.equal(readGrammarRecoveryData(),null)
})
test('committed answers recompute question outcomes and retain first observed scaffold misses',async()=>{
 reset();const start=verbScaffold(key),miss=answerVerbScaffold(start.state,'3pl'),fixed=answerVerbScaffold(miss.state,'3sg')
 const result=await commitGrammarAnswer(submission('helped',{scaffold:fixed.state}))
 assert.equal(result.attempt.assisted,true);assert.deepEqual(result.attempt.help,['subject-step']);assert.equal(result.attempt.checks[0].correct,false)
 await assert.rejects(storeGrammarAttempt({...result.attempt,id:'forged',correct:false}),/no longer matches/)
 await assert.rejects(commitGrammarAnswer(submission('other',{scaffold:{...fixed.state,questionKey:'other'}})),/does not match/)
 await assert.rejects(commitGrammarAnswer(submission('false-check',{scaffold:{...fixed.state,firstResponse:{skill:'subject-agreement',response:'3pl',correct:true}}})),/does not match/)
 assert.equal(readGrammarProgress().attempts.length,1)
})
test('additive imported history can retain unavailable task keys without pretending they are new current answers',async()=>{
 reset();const legacy={id:'old',key:'retired:v1:task',skill:'subject-agreement',format:'recognition',at:'2026-12-09T12:00:00Z',correct:false,assisted:false,response:'3pl'}
 await storeGrammarProgress({version:1,attempts:[legacy]});assert.equal(readGrammarProgress().attempts[0].key,legacy.key)
 await assert.rejects(storeGrammarAttempt({...legacy,id:'new-retired'}),/unavailable/)
 assert.equal(readGrammarProgress().attempts.length,1)
})

test('queued saves snapshot caller objects and semantically identical retries retain the saved representation',async()=>{
 reset();const record={id:'snapshot',key,at:'2026-12-10T12:00:00.000Z',response:'schläft',skill:'verb-conjugation',format:'production',correct:true,assisted:false}
 const pending=storeGrammarAttempt(record);record.correct=false;await pending
 assert.equal(readGrammarProgress().attempts[0].correct,true)
 const before=writes,saved=readGrammarProgress().attempts[0]
 await storeGrammarAttempt(Object.fromEntries(Object.entries(saved).reverse()))
 assert.equal(writes,before)
})
