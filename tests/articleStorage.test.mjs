import test from 'node:test'
import assert from 'node:assert/strict'
import { indexedDB } from 'fake-indexeddb'
import { storeArticleProgress, storeArticleAttempt, readArticleProgress } from '../src/articleStorage.ts'
import { ARTICLE_STORAGE_KEY } from '../src/articleProgress.mjs'
globalThis.indexedDB=indexedDB
const data=new Map()
let full=false
globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>{if(full)throw new Error('Quota exceeded');data.set(key,value)}}
const item=id=>({id,key:'gender:test',nounId:'noun',skill:'gender',at:'2026-11-30T12:00:00.000Z',correct:true,assisted:false,response:'der'})
test('concurrent article saves retain both attempts and duplicate retries stay idempotent',async()=>{
 await Promise.all(['a','b'].map(id=>storeArticleProgress({version:1,attempts:[item(id)]})))
 assert.equal(readArticleProgress().attempts.length,2)
 await storeArticleProgress({version:1,attempts:[item('a')]})
 assert.equal(readArticleProgress().attempts.length,2)
})
test('quota and malformed storage fail without overwriting saved article data',async()=>{
 const before=data.get(ARTICLE_STORAGE_KEY);full=true
 await assert.rejects(storeArticleProgress({version:1,attempts:[item('c')]}),/Quota/)
 assert.equal(data.get(ARTICLE_STORAGE_KEY),before);full=false
 data.set(ARTICLE_STORAGE_KEY,'broken')
 await assert.rejects(storeArticleProgress({version:1,attempts:[item('c')]}))
 assert.equal(data.get(ARTICLE_STORAGE_KEY),'broken')
 data.set(ARTICLE_STORAGE_KEY,before)
 await assert.rejects(storeArticleProgress({version:1,attempts:[item('c')]},()=>false),/Account changed/)
 assert.equal(data.get(ARTICLE_STORAGE_KEY),before)
})

test('individual answers stamp due dates inside the lock and preserve saved IDs on retries',async()=>{
 const saved=await storeArticleAttempt(item('new-stamped'))
 const event=saved.attempts.find(a=>a.id==='new-stamped')
 assert.ok(event.nextDueAt)
 await storeArticleAttempt({...item('new-stamped'),at:'2026-11-30T12:05:00.000Z'})
 assert.deepEqual(readArticleProgress().attempts.find(a=>a.id==='new-stamped'),event)
 const before=data.get(ARTICLE_STORAGE_KEY)
 await assert.rejects(storeArticleAttempt({...item('new-stamped'),response:'die'}),/different answer/)
 assert.equal(data.get(ARTICLE_STORAGE_KEY),before)
})

test('guided corrections remain retryable after quota failure and never change the original schedule',async()=>{
 const original={...item('miss-for-repair'),skill:'form',correct:false,assisted:true,help:['role']}
 const saved=await storeArticleAttempt(original)
 const originalDue=saved.attempts.find(a=>a.id===original.id).nextDueAt
 const repair={...item('saved-repair'),skill:'form',correct:true,assisted:true,response:'den',kind:'repair',sourceAttemptId:original.id,checks:[{skill:'form',response:'den',correct:true}],help:['role','choices']}
 const before=data.get(ARTICLE_STORAGE_KEY);full=true
 await assert.rejects(storeArticleAttempt(repair),/Quota/)
 assert.equal(data.get(ARTICLE_STORAGE_KEY),before);full=false
 await storeArticleAttempt(repair)
 await storeArticleAttempt(repair)
 const progress=readArticleProgress()
 assert.equal(progress.attempts.filter(a=>a.kind==='repair'&&a.sourceAttemptId===original.id).length,1)
 assert.equal(progress.attempts.find(a=>a.id===original.id).nextDueAt,originalDue)
 assert.equal(progress.attempts.find(a=>a.id===repair.id).nextDueAt,undefined)
 await assert.rejects(storeArticleAttempt({...repair,id:'orphan-repair',sourceAttemptId:'missing'}),/original incorrect attempt/)
})
