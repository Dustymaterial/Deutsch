import test from 'node:test'
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {emptyGrammarProgress} from '../src/grammarProgress.mjs'
import {stampGrammarAttempt,grammarReviewState,grammarAvailability,makeGrammarSession} from '../src/grammarScheduling.mjs'
import {subjectQuestionPrompts} from '../src/subjectQuestions.ts'
import {verbProductionPrompts} from '../src/verbProductionQuestions.ts'
const event=(id,at,extra={})=>({id,key:'test-key',skill:'verb-conjugation',format:'production',at,correct:true,assisted:false,response:'schläft',...extra})
test('due success advances bounded calendar steps while early correct answers preserve due and stage',()=>{
 let progress=emptyGrammarProgress(),at='2026-12-10T12:00:00.000Z'
 for(const [i,days] of [1,3,7,14,30,30].entries()){
  const saved=stampGrammarAttempt(progress,event('step-'+i,at));progress.attempts.push(saved)
  const expected=new Date(at);expected.setDate(expected.getDate()+days);assert.equal(saved.nextDueAt,expected.toISOString())
  const before=grammarReviewState(progress,'test-key')
  const early=stampGrammarAttempt(progress,event('early-'+i,new Date(Date.parse(at)+60000).toISOString()));progress.attempts.push(early)
  assert.equal(early.nextDueAt,saved.nextDueAt);assert.equal(grammarReviewState(progress,'test-key').stage,before.stage)
  at=saved.nextDueAt
 }
 const prior=progress.attempts[0];assert.deepEqual(stampGrammarAttempt(progress,{...prior,nextDueAt:undefined}),prior)
 assert.throws(()=>stampGrammarAttempt(progress,{...prior,response:'other'}),/conflicting/)
})
test('misses and helped correct answers use elapsed minutes and never change unrelated key history',()=>{
 for(const extra of [{correct:false},{assisted:true,help:['subject-step']}]){
  const attempt=event('retry','2026-12-10T12:00:00.000Z',extra),saved=stampGrammarAttempt(emptyGrammarProgress(),attempt)
  assert.equal(Date.parse(saved.nextDueAt)-Date.parse(attempt.at),600000)
  assert.equal(grammarReviewState({version:1,attempts:[saved]},'other').attempts,0)
 }
 assert.throws(()=>stampGrammarAttempt(emptyGrammarProgress(),event('custom','2026-12-10T12:00:00Z',{nextDueAt:'2026-12-11T12:00:00Z'})),/cannot choose/)
})
test('availability separates unseen/due/future tasks and sessions retain balance and exact due boundaries',()=>{
 const pool=[...subjectQuestionPrompts(),...verbProductionPrompts()],now=Date.parse('2026-12-10T12:00:00Z')
 const selected=pool[0],attempt=stampGrammarAttempt(emptyGrammarProgress(),event('scheduled',new Date(now).toISOString(),{key:selected.key,skill:selected.skill,format:selected.format,response:'3sg'}))
 const progress={version:1,attempts:[attempt]}
 const counts=grammarAvailability([...pool,selected],progress,now)
 assert.equal(counts.total,219);assert.equal(counts.unseen,218);assert.equal(counts.due,0);assert.equal(counts.nextDue,Date.parse(attempt.nextDueAt))
 assert.equal(grammarAvailability(pool,progress,Date.parse(attempt.nextDueAt)).due,1)
 const session=makeGrammarSession(pool,progress,now,false,()=>0)
 assert.equal(session.length,8);assert.equal(new Set(session.map(task=>task.key)).size,8);assert.equal(new Set(session.map(task=>task.skill)).size,3)
 assert.ok(!session.some(task=>task.key===selected.key));assert.equal(makeGrammarSession([selected],progress,now,true).length,1)
 assert.equal(makeGrammarSession([selected],progress,now).length,0)
})
test('minute retries cross both DST changes by elapsed time; fixed day stamps survive a timezone change',()=>{
 const module=new URL('../src/grammarScheduling.mjs',import.meta.url).href
 const script=`import {stampGrammarAttempt,grammarReviewState} from ${JSON.stringify(module)};const make=(at,correct)=>({id:'dst',key:'x',skill:'verb-conjugation',format:'production',at,correct,assisted:false,response:'x'});const stamps=['2026-03-29T00:55:00Z','2026-10-25T00:55:00Z'].map(at=>{const a=make(at,false),s=stampGrammarAttempt({version:1,attempts:[]},a);return Date.parse(s.nextDueAt)-Date.parse(at)});const a=make('2026-03-28T12:00:00Z',true),saved=stampGrammarAttempt({version:1,attempts:[]},a);console.log(JSON.stringify({stamps,saved}));`
 const result=JSON.parse(execFileSync(process.execPath,['--input-type=module','-e',script],{env:{...process.env,TZ:'Europe/Berlin'},encoding:'utf8'}))
 assert.deepEqual(result.stamps,[600000,600000]);assert.equal(Date.parse(result.saved.nextDueAt)-Date.parse(result.saved.at),23*3600000)
 const reread=`import {grammarReviewState} from ${JSON.stringify(module)};console.log(grammarReviewState({version:1,attempts:[${JSON.stringify(result.saved)}]},'x').due)`
 const later=Number(execFileSync(process.execPath,['--input-type=module','-e',reread],{env:{...process.env,TZ:'America/New_York'},encoding:'utf8'}).trim())
 assert.equal(later,Date.parse(result.saved.nextDueAt))
})
