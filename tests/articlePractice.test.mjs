import test from 'node:test'
import assert from 'node:assert/strict'
import {webcrypto} from 'node:crypto'
import {execFileSync} from 'node:child_process'
import {emptyArticleProgress,isArticleProgress,mergeArticleProgress,articleReviewState,stampArticleAttempt} from '../src/articleProgress.mjs'
import {genderTasks,formTasks,caseTasks,referenceTasks,articleForm,correctArticleAnswer,makeArticleSession} from '../src/articleCurriculum.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountProgress} from '../src/accountSync.ts'
const at='2026-11-30T12:00:00.000Z'
const card={id:'noun',prompt:'der Schlüssel',article:'der',meaning:'key',example:'Ich brauche einen Schlüssel.',translation:'I need a key.',category:'noun',tags:[],status:'active',dueAt:at,intervalDays:0,repetitions:0,easeFactor:2.5,lapses:0,lastReviewedAt:null,lastRating:null,correctCount:0,incorrectCount:0,reviewHistory:[],createdAt:at,updatedAt:at}
const attempt=(extra={})=>({id:webcrypto.randomUUID(),key:'gender:test',nounId:'noun',skill:'gender',at,correct:true,assisted:false,response:'der',...extra})
test('gender prompts conceal recorded articles and preserve lexical identity without mutating cards',()=>{
 const before=JSON.stringify(card),tasks=genderTasks([card],false)
 assert.equal(tasks[0].prompt,'___ Schlüssel');assert.equal(tasks[0].expected,'der');assert.equal(JSON.stringify(card),before)
 assert.notEqual(genderTasks([{...card,article:'die',prompt:'die Schlüssel'}],false)[0].key,tasks[0].key)
 assert.equal(genderTasks([{...card,status:'archived'},{...card,article:undefined},{...card,article:'das'}],false).length,0)
 assert.equal(genderTasks([],true).length,6);assert.equal(genderTasks([],false).length,0)
})
test('article table includes all singular gender/case/family combinations and plural zero article',()=>{
 const expected={der:['der','den','ein','einen'],die:['die','die','eine','eine'],das:['das','das','ein','ein']}
 for(const gender of ['der','die','das'])assert.deepEqual([articleForm(gender,'Nominativ','definite'),articleForm(gender,'Akkusativ','definite'),articleForm(gender,'Nominativ','indefinite'),articleForm(gender,'Akkusativ','indefinite')],expected[gender])
 assert.equal(articleForm('das','Akkusativ','indefinite',true),'—');assert.equal(articleForm('das','Nominativ','definite',true),'die')
})
test('every sentence task has an explicit family and target, with reviewed role exceptions',()=>{
 for(const task of formTasks){assert.ok(task.family);assert.ok(task.grammaticalCase);assert.ok(task.prompt.includes('___'));assert.ok(task.sentence);assert.ok(correctArticleAnswer(task,task.expected));assert.equal(correctArticleAnswer(task,'wrong'),false)}
 assert.ok(caseTasks.some(t=>t.prompt==='Das ist eine Tasche.'&&t.expected==='Nominativ'))
 assert.ok(caseTasks.some(t=>t.prompt.startsWith('Den Hund')&&t.expected==='Akkusativ'))
 assert.ok(referenceTasks.every(t=>['definite','indefinite'].includes(t.expected)))
 assert.equal(new Set([...formTasks,...caseTasks,...referenceTasks].map(t=>t.key)).size,formTasks.length+caseTasks.length+referenceTasks.length)
})
test('grading normalizes capitalization/spacing without accepting another grammatical family',()=>{
 const task=formTasks.find(t=>t.expected==='einen')
 assert.equal(correctArticleAnswer(task,' EINEN '),true);assert.equal(correctArticleAnswer(task,'den'),false)
 const plural=formTasks.find(t=>t.expected==='—');assert.equal(correctArticleAnswer(plural,'No article'),true);assert.equal(correctArticleAnswer(plural,'ein'),false)
})
test('independent successes space reviews; misses and assisted responses return in ten minutes',()=>{
 const a=attempt(),progress=mergeArticleProgress(emptyArticleProgress(),{version:1,attempts:[a]})
 assert.equal(articleReviewState(progress,a.key).due,Date.parse(at)+86400000)
 for(const extra of [{correct:false},{assisted:true}])assert.equal(articleReviewState({version:1,attempts:[attempt(extra)]},a.key).due,Date.parse(at)+600000)
 const second=attempt({at:'2026-12-01T12:00:00.000Z'})
 assert.equal(articleReviewState(mergeArticleProgress(progress,{version:1,attempts:[second]}),a.key).due,Date.parse(second.at)+3*86400000)
})
test('sessions exclude future-due targets unless explicitly practising ahead, and never duplicate keys',()=>{
 const pool=genderTasks([],true),progress={version:1,attempts:pool.map(task=>attempt({key:task.key}))}
 assert.equal(makeArticleSession(pool,progress,Date.parse(at),false).length,0)
 const ahead=makeArticleSession(pool,progress,Date.parse(at),true,()=>.5)
 assert.equal(ahead.length,pool.length);assert.equal(new Set(ahead.map(t=>t.key)).size,ahead.length)
})
test('attempt merging is idempotent, order-independent and rejects collisions or malformed history',()=>{
 const a=attempt(),b=attempt({skill:'form'}),left={version:1,attempts:[a]},right={version:1,attempts:[b]}
 assert.deepEqual(mergeArticleProgress(left,right),mergeArticleProgress(right,left))
 assert.deepEqual(mergeArticleProgress(left,left),left)
 assert.throws(()=>mergeArticleProgress(left,{version:1,attempts:[{...a,response:'die'}]}),/Conflicting/)
 for(const invalid of [null,{version:2,attempts:[]},{version:1,attempts:[a,a]},{version:1,attempts:[{...a,assisted:'no'}]},{version:1,attempts:[{...a,at:'invalid'}]}])assert.equal(isArticleProgress(invalid),false)
})
test('backup imports retain independent article history; invalid history is rejected',()=>{
 const articlePractice={version:1,attempts:[attempt()]},backup={format:'deutsch-daily-deck',version:1,cards:[card],articlePractice}
 const parsed=parseDeckImport(backup);assert.deepEqual(parsed.articlePractice,articlePractice);assert.deepEqual(parsed.cards[0].reviewHistory,[])
 assert.throws(()=>parseDeckImport({...backup,articlePractice:{version:5,attempts:[]}}),/article progress/)
 assert.equal(parseDeckImport([card]).articlePractice,undefined)
})
test('cloud merging keeps article attempts from both devices without affecting vocabulary schedules',()=>{
 const plan={currentLevel:'unknown',targetLevel:'B1',targetDate:'2027-01-01',intensity:'steady'}
 const left={cards:[card],studyPlan:plan,articlePractice:{version:1,attempts:[attempt()]}},right={cards:[card],studyPlan:plan,articlePractice:{version:1,attempts:[attempt({skill:'form'})]}}
 const merged=mergeAccountProgress(left,right,true);assert.equal(merged.articlePractice.attempts.length,2);assert.equal(merged.cards[0].dueAt,card.dueAt);assert.equal(merged.cards[0].reviewHistory.length,0)
 assert.equal(mergeAccountProgress(left,{cards:[card],studyPlan:plan},false).articlePractice.attempts.length,1)
})

test('correct practice ahead does not extend a not-yet-due schedule',()=>{
 const first=attempt(),early=attempt({at:'2026-11-30T12:05:00.000Z'})
 const progress={version:1,attempts:[first,early]}
 assert.equal(articleReviewState(progress,first.key).streak,1)
 assert.equal(articleReviewState(progress,first.key).due,Date.parse(at)+86400000)
})

test('large mixed pools rotate skills while preserving due priority within each skill',()=>{
 const genders=Array.from({length:2000},(_,i)=>({...genderTasks([],true)[0],key:`gender-${i}`,nounId:`noun-${i}`}))
 const pool=[...genders,...caseTasks,...formTasks,...referenceTasks]
 const dueTask=caseTasks[3],due=attempt({key:dueTask.key,correct:false,at:'2026-11-29T12:00:00.000Z'})
 const selected=makeArticleSession(pool,{version:1,attempts:[due]},Date.parse(at),false,()=>.5)
 assert.equal(selected.length,8)
 for(const skill of ['gender','case','form','reference'])assert.equal(selected.filter(task=>task.skill===skill).length,2)
 assert.equal(selected.find(task=>task.skill==='case').key,dueTask.key)
})

test('retry IDs cannot silently save a different answer; stamped schedules survive merging',()=>{
 const saved=stampArticleAttempt(emptyArticleProgress(),attempt())
 const progress={version:1,attempts:[saved]}
 assert.deepEqual(stampArticleAttempt(progress,{...saved,at:'2026-11-30T12:05:00Z'}),saved)
 assert.throws(()=>stampArticleAttempt(progress,{...saved,response:'die'}),/different answer/)
 const {nextDueAt,...legacy}=saved
 assert.deepEqual(mergeArticleProgress(progress,{version:1,attempts:[legacy]}),progress)
 assert.deepEqual(mergeArticleProgress({version:1,attempts:[legacy]},progress),progress)
 assert.equal(isArticleProgress({version:1,attempts:[{...saved,nextDueAt:'2026-11-29T12:00:00Z'}]}),false)
 assert.ok(nextDueAt)
})

for(const [timezone,cases] of [
 ['America/New_York',[['2026-11-01T01:55:00-04:00',25],['2026-03-08T01:55:00-05:00',23]]],
 ['Europe/Berlin',[['2026-10-25T02:55:00+02:00',25],['2026-03-29T01:55:00+01:00',23]]],
])test(`article schedules retain local days, elapsed retries and cross-device timestamps in ${timezone}`,()=>{
 const moduleUrl=new URL('../src/articleProgress.mjs',import.meta.url).href
 const script=`
 import assert from 'node:assert/strict'
 import {stampArticleAttempt,articleReviewState,emptyArticleProgress} from ${JSON.stringify(moduleUrl)}
 const schedules=[]
 for(const [at,hours] of ${JSON.stringify(cases)}){
  const a=${JSON.stringify(attempt())};a.at=new Date(at).toISOString()
  const saved=stampArticleAttempt(emptyArticleProgress(),a)
  assert.equal((Date.parse(saved.nextDueAt)-Date.parse(a.at))/3600000,hours)
  schedules.push(saved)
  for(const flags of [{correct:false},{assisted:true}]){
   const retry=stampArticleAttempt(emptyArticleProgress(),{...a,...flags})
   assert.equal(Date.parse(retry.nextDueAt)-Date.parse(a.at),600000)
  }
 }
 console.log(JSON.stringify(schedules))`
 const stamped=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',script],{env:{...process.env,TZ:timezone},encoding:'utf8'}))
 for(const saved of stamped)assert.equal(articleReviewState({version:1,attempts:[saved]},saved.key).due,Date.parse(saved.nextDueAt))
})
