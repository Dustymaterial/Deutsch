import test from 'node:test'
import assert from 'node:assert/strict'
import {grammarRevisionPool,grammarRevisionSuggestions} from '../src/grammarRevision.ts'
import {limitRevisionSession,revisionLimit} from '../src/grammarRevisionSettings.ts'
import {makeContextPhraseSession} from '../src/contextPhrases.ts'
import {stampGrammarAttempt} from '../src/grammarScheduling.mjs'
import {isGrammarProgress} from '../src/grammarProgress.mjs'
const now=Date.parse('2026-12-11T18:00:00Z'),pool=grammarRevisionPool()
function history(tasks,correct=[false,true,false]){let p={version:1,attempts:[]};for(let i=0;i<tasks.length;i++){const task=tasks[i];const a=stampGrammarAttempt(p,{id:'revision-test-'+i,key:task.key,skill:task.skill,format:task.format,at:new Date(now-60000*(tasks.length-i)).toISOString(),correct:correct[i],assisted:false,response:'checked'});p={version:1,attempts:[...p.attempts,a]}}assert.ok(isGrammarProgress(p));return p}
const examples=()=>{const tasks=pool.filter(t=>t.skill==='context-phrase');return [tasks[0],tasks[1],tasks[0]]}
test('cross-skill suggestions require repeated unaided misses and multiple authored contexts without mutating dates',()=>{
 const p=history(examples()),before=JSON.stringify(p),suggestions=grammarRevisionSuggestions(p,now)
 assert.equal(suggestions.length,1);assert.equal(suggestions[0].skill,'context-phrase');assert.equal(suggestions[0].recentCount,3);assert.equal(suggestions[0].misses,2);assert.equal(suggestions[0].contexts,2)
 assert.equal(JSON.stringify(p),before)
 assert.equal(grammarRevisionSuggestions(history([examples()[0],examples()[0],examples()[0]]),now).length,0)
 assert.equal(grammarRevisionSuggestions(history(examples(),[false,false,true]),now).length,0)
 assert.equal(grammarRevisionSuggestions(history(examples().slice(0,2),[false,false]),now).length,0)
 const helped=structuredClone(p);helped.attempts[2].assisted=true;assert.equal(grammarRevisionSuggestions(helped,now).length,0)
 const removed=structuredClone(p);removed.attempts[1].key='removed-task';assert.equal(grammarRevisionSuggestions(removed,now).length,0)
 const repair=structuredClone(p);repair.attempts[2].kind='repair';assert.equal(grammarRevisionSuggestions(repair,now).length,0)
})
test('revision excludes explicit later/transfer material and respects quotas without making future reviews due',()=>{
 assert.ok(pool.every(t=>!t.key.includes(':later:')&&!t.key.includes('sentence-transfer:')))
 for(const limit of [3,5,8])assert.equal(limitRevisionSession(pool,{skill:'context-phrase',limit}).length,limit)
 assert.equal(revisionLimit(100),8)
 const forms=makeContextPhraseSession({version:1,attempts:[]},now,null,false,()=>.1,'context-verb-form')
 assert.ok(forms.length>0);assert.ok(forms.every(t=>t.skill==='context-verb-form'))
 const p=history(examples());const suggestion=grammarRevisionSuggestions(p,now)[0];assert.equal(suggestion.due,0);assert.ok(suggestion.nextDue>now)
})
