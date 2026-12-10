import test from 'node:test'
import assert from 'node:assert/strict'
import {grammarOverview,focusedGrammarSession} from '../src/grammarOverview.ts'
import {emptyGrammarProgress} from '../src/grammarProgress.mjs'
import {subjectQuestionPrompts} from '../src/subjectQuestions.ts'
import {verbProductionPrompts} from '../src/verbProductionQuestions.ts'
const pool=[...subjectQuestionPrompts(),...verbProductionPrompts()],now=Date.parse('2026-12-10T12:00:00Z')
const prod=pool.find(p=>p.skill==='verb-conjugation')
const attempt=(id,minute=0,extra={})=>({id,key:prod.key,skill:prod.skill,format:prod.format,at:new Date(now+minute*60000).toISOString(),correct:false,assisted:false,response:'wrong',nextDueAt:new Date(now+(minute+10)*60000).toISOString(),...extra})
test('overview separates unseen, due, future and question formats without adding score or mastery',()=>{
 const empty=grammarOverview(pool,emptyGrammarProgress(),now)
 assert.equal(empty.total,219);assert.equal(empty.unseen,219);assert.equal(empty.due,0)
 const journal={version:1,attempts:[attempt('first')]},overview=grammarOverview([...pool,prod],journal,now)
 assert.equal(overview.unseen,218);assert.equal(overview.nextDue,now+600000)
 assert.equal(grammarOverview(pool,journal,now+600000).due,1)
 assert.equal(overview.groups.find(g=>g.skill===prod.skill).format,'production')
 assert.equal(overview.groups.find(g=>g.skill==='subject-reference').format,'recognition')
 assert.equal('score' in overview,false);assert.equal('mastery' in overview,false)
})
test('optional focus requires repeated independent recent misses, never assisted attempts or a lone miss',()=>{
 let journal={version:1,attempts:[attempt('a')]}
 const group=()=>grammarOverview(pool,journal,now).groups.find(g=>g.skill===prod.skill)
 assert.equal(group().suggested,false)
 journal.attempts.push(attempt('b',1,{assisted:true,help:['subject-step']}),attempt('c',2,{assisted:true,correct:true}))
 assert.equal(group().suggested,false);assert.equal(group().assistedMissed,1);assert.equal(group().assistedCorrect,1)
 journal.attempts.push(attempt('d',3,{correct:true}),attempt('e',4))
 assert.equal(group().suggested,true);assert.equal(group().recentCount,3);assert.equal(group().recentMisses,2)
 journal.attempts.push(attempt('f',5,{correct:true}));assert.equal(group().suggested,false)
})
test('overview scopes historical keys to current pool and keeps repairs separate from observations',()=>{
 const miss=attempt('miss'),repair={...attempt('repair',1),kind:'repair',sourceAttemptId:'miss',correct:true,assisted:true,help:['guided-follow-up']};delete repair.nextDueAt
 const journal={version:1,attempts:[miss,repair,attempt('retired',2,{key:'retired'})]},before=JSON.stringify(journal)
 const group=grammarOverview([prod],journal,now).groups[0]
 assert.equal(group.independentMissed,1);assert.equal(group.repairs,1);assert.equal(group.assistedCorrect,0);assert.equal(group.recentCount,1)
 assert.equal(group.due,0);assert.equal(group.nextDue,Date.parse(miss.nextDueAt))
 assert.equal(JSON.stringify(journal),before)
})
test('focused revision is explicit, skill-scoped, bounded and preserves journals and future dates',()=>{
 const journal={version:1,attempts:[attempt('future')]},before=JSON.stringify(journal)
 const normal=focusedGrammarSession(pool,journal,now,null,false,()=>0)
 assert.equal(new Set(normal.map(p=>p.skill)).size,3)
 const focused=focusedGrammarSession(pool,journal,now,'verb-conjugation',false,()=>0)
 assert.equal(focused.length,8);assert.ok(focused.every(p=>p.skill==='verb-conjugation'&&p.key!==prod.key))
 assert.equal(focusedGrammarSession([prod],journal,now,'verb-conjugation').length,0)
 assert.equal(focusedGrammarSession([prod],journal,now,'verb-conjugation',true).length,1)
 assert.deepEqual(focusedGrammarSession(pool,journal,now,'constructor'),[])
 assert.equal(JSON.stringify(journal),before)
})
