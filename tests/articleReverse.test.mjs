import test from 'node:test'
import assert from 'node:assert/strict'
import {makeCard} from '../src/starterDeck.ts'
import {reverseGenderTasks,articlePool,genderTasks,correctArticleAnswer} from '../src/articleCurriculum.ts'
import {articleHints,articleInstruction,articleRepairSteps} from '../src/articleTeaching.ts'
import {articleOverview,articleResultGroup} from '../src/articleOverview.ts'
import {emptyArticleProgress,stampArticleAttempt,isArticleProgress,mergeArticleProgress,articleReviewState} from '../src/articleProgress.mjs'
const card=(id,word,article,meaning)=>makeCard(id,`${article} ${word}`,meaning,'Das ist hier.','That is here.','noun',[],{article})
const at='2026-12-10T12:00:00.000Z'
test('reverse noun prompts require the entire saved phrase and preserve existing identities',()=>{
 const cards=[card('apartment','Wohnung','die','apartment'),card('bench','Bank','die','bench'),card('bank','Bank','die','bank')]
 const tasks=reverseGenderTasks(cards)
 assert.equal(tasks.length,3);assert.equal(new Set(tasks.map(t=>t.key)).size,3)
 assert.deepEqual(articlePool(cards,true,'reverse'),tasks)
 assert.equal(articlePool(cards,false,'mixed').length,219+cards.length)
 for(const task of tasks){
  assert.equal(task.prompt,task.meaning);assert.equal(task.answerKind,'phrase');assert.equal(task.reverse,true)
  assert.equal(correctArticleAnswer(task,task.expected),true);assert.equal(correctArticleAnswer(task,task.word),false)
  assert.equal(correctArticleAnswer(task,`der ${task.word}`),false)
  assert.equal(correctArticleAnswer(task,`  ${task.expected.toUpperCase()}!  `),true)
  assert.notEqual(task.key,genderTasks(cards,false).find(t=>t.nounId===task.nounId).key)
  assert.equal(articleResultGroup(task),'gender:production');assert.match(articleInstruction(task),/saved German noun/)
  const steps=articleRepairSteps(task);assert.equal(steps.length,1);assert.equal(steps[0].expected,task.expected);assert.equal(steps[0].skill,'gender')
 }
 assert.match(articleHints(tasks[0])[0].text,/-ung/)
})
test('known overlapping glosses, invalid lexical forms and unanswerable lengths are excluded',()=>{
 const first=card('flat','Wohnung','die','flat; apartment'),second=card('other','Appartement','das','apartment')
 assert.deepEqual(reverseGenderTasks([first,second]),[])
 assert.equal(reverseGenderTasks([first,{...second,status:'archived'}]).length,1)
 const bad=[{...first,article:undefined},{...first,meaning:''},{...first,prompt:'das Wohnung'},card('long','x'.repeat(60),'die','long')]
 for(const value of bad)assert.deepEqual(reverseGenderTasks([value]),[])
 assert.deepEqual(reverseGenderTasks([card('plural','Nachrichten','die','news')]),[])
 assert.notEqual(reverseGenderTasks([first])[0].key,reverseGenderTasks([{...first,meaning:'dwelling'}])[0].key)
 assert.equal(reverseGenderTasks([card('quotes','Haus','das','"'.repeat(1000))]).length,0)
})
test('reverse results and repairs preserve article-only history and independent review dates',()=>{
 const c=card('noun','Wohnung','die','apartment'),old=genderTasks([c],false)[0],task=reverseGenderTasks([c])[0]
 const prior=stampArticleAttempt(emptyArticleProgress(),{id:'old',key:old.key,nounId:c.id,skill:'gender',at,correct:true,assisted:false,response:'die'})
 const missed=stampArticleAttempt({version:1,attempts:[prior]},{id:'new',key:task.key,nounId:c.id,skill:'gender',at,correct:false,assisted:false,response:'Wohnung'})
 const repair={id:'repair',key:task.key,nounId:c.id,skill:'gender',at:'2026-12-10T12:01:00.000Z',correct:true,assisted:true,response:task.expected,kind:'repair',sourceAttemptId:missed.id,help:['choices'],checks:[{skill:'gender',response:task.expected,correct:true}]}
 const progress=mergeArticleProgress({version:1,attempts:[prior,missed]},{version:1,attempts:[repair]})
 assert.equal(isArticleProgress(progress),true)
 assert.deepEqual(articleReviewState(progress,old.key),articleReviewState({version:1,attempts:[prior]},old.key))
 assert.equal(articleReviewState(progress,task.key).due,Date.parse(at)+600000)
 const overview=articleOverview([task],progress,Date.parse(at));assert.equal(overview.groups[0].missed,1);assert.equal(overview.groups[0].unaided,0)
})
