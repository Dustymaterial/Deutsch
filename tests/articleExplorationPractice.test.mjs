import test from 'node:test'
import assert from 'node:assert/strict'
import {articleExplorationNouns,articleScenario} from '../src/articleExploration.ts'
import {explorationPractice} from '../src/articleExplorationPractice.ts'
import {articlePool,correctArticleAnswer} from '../src/articleCurriculum.ts'
import {stampArticleAttempt,articleReviewState} from '../src/articleProgress.mjs'
test('every exploration selection transfers to a fresh supported variant with explicit assistance',()=>{
 const pool=articlePool([],false,'form')
 for(const noun of articleExplorationNouns())for(const number of ['singular','plural'])for(const grammaticalCase of ['Nominativ','Akkusativ'])for(const family of ['definite','indefinite']){
  const shown=articleScenario(noun.id,grammaticalCase,family,0,number),result=explorationPractice(noun.id,grammaticalCase,family,number)
  assert.ok(result);assert.deepEqual(result.help,['contrast']);assert.notEqual(result.task.sentence,shown.de)
  assert.ok(pool.some(task=>task.key===result.task.key));assert.equal(result.task.number,number)
  assert.equal(result.task.family,family);assert.equal(result.task.grammaticalCase,grammaticalCase)
  assert.ok(correctArticleAnswer(result.task,result.task.expected))
  if(number==='plural'&&family==='definite')assert.equal(correctArticleAnswer(result.task,'die'),false)
 }
 assert.equal(explorationPractice('unknown','Nominativ','definite'),null)
})
test('transferred success schedules as assisted; old keys and future review path are preserved',()=>{
 const result=explorationPractice('kind','Akkusativ','indefinite','plural'),empty={version:1,attempts:[]}
 const attempt=stampArticleAttempt(empty,{id:'transfer',key:result.task.key,nounId:result.task.nounId,skill:'form',at:'2026-12-10T12:00:00Z',response:result.task.expected,correct:true,assisted:true,help:result.help})
 assert.equal(Date.parse(attempt.nextDueAt)-Date.parse(attempt.at),600000)
 assert.equal(articleReviewState({version:1,attempts:[attempt]},result.task.key).streak,0)
 const pool=articlePool([],false,'form')
 assert.ok(pool.some(task=>task.key==='form:v1:hund:Nominativ:definite'))
 assert.ok(pool.some(task=>task.key==='form:v1:plural:Akkusativ:indefinite'))
 assert.equal(new Set(pool.map(task=>task.key)).size,pool.length)
 result.task.expected='changed';assert.notEqual(explorationPractice('kind','Akkusativ','indefinite','plural').task.expected,'changed')
})
