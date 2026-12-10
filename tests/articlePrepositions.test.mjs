import test from 'node:test'
import assert from 'node:assert/strict'
import {fixedPrepositionTasks,spatialPrepositionTasks,contractionTasks,contractionForms} from '../src/articlePrepositions.ts'
import {articlePool,correctArticleAnswer,makeArticleSession} from '../src/articleCurriculum.ts'
import {articleHints,articleChoices,articleRepairSteps,articleInstruction,articleAnswerLabel} from '../src/articleTeaching.ts'
import {makeCard} from '../src/starterDeck.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {emptyArticleProgress,stampArticleAttempt,mergeArticleProgress,articleReviewState,isArticleProgress} from '../src/articleProgress.mjs'
const all=[...fixedPrepositionTasks,...spatialPrepositionTasks,...contractionTasks]
test('authored preposition collection has unique persistent keys, complete feedback and valid guided answers',()=>{
 assert.deepEqual([fixedPrepositionTasks.length,spatialPrepositionTasks.length,contractionTasks.length],[26,36,16])
 assert.equal(new Set(all.map(task=>task.key)).size,78)
 for(const task of all){
  assert.ok(task.translation);assert.ok(task.roleHint);assert.ok(task.preposition);assert.ok(task.explanation)
  assert.ok(correctArticleAnswer(task,task.expected),task.key)
  assert.equal(correctArticleAnswer(task,'wrong'),false)
  assert.ok(articleChoices(task).includes(task.expected),task.key)
  assert.ok(articleHints(task).every(hint=>hint.id==='reference'||hint.id==='choices'||hint.text))
  const steps=articleRepairSteps(task)
  assert.ok(steps.length>0&&steps.length<=4)
  assert.equal(steps.at(-1).expected,task.expected)
  assert.equal(new Set(steps.map(step=>step.skill)).size,steps.length)
  assert.deepEqual(task.caseOptions,['Akkusativ','Dativ'])
  if(task.skill==='form')assert.equal(task.prompt.replace('___',task.expected),task.sentence)
  else {assert.ok(!task.prompt.includes('___'));assert.equal(task.expected,task.grammaticalCase)}
 }
})
test('fixed prepositions retain their case during movement and use explicit definite articles',()=>{
 for(const prep of ['für','ohne','durch','gegen','um'])assert.ok(fixedPrepositionTasks.filter(t=>t.preposition===prep).every(t=>t.grammaticalCase==='Akkusativ'))
 for(const prep of ['mit','bei','aus','von','zu','seit','nach'])assert.ok(fixedPrepositionTasks.filter(t=>t.preposition===prep).every(t=>t.grammaticalCase==='Dativ'))
 assert.ok(fixedPrepositionTasks.find(t=>t.preposition==='zu').roleHint.includes('destination'))
 const plural=fixedPrepositionTasks.find(t=>t.answerKind==='phrase')
 assert.ok(correctArticleAnswer(plural,'den Kindern'));assert.equal(correctArticleAnswer(plural,'den Kinder'),false)
})
test('all nine spatial prepositions include location and destination without a movement shortcut',()=>{
 for(const prep of ['an','auf','hinter','in','neben','über','unter','vor','zwischen']){
  const tasks=spatialPrepositionTasks.filter(t=>t.preposition===prep)
  assert.equal(tasks.length,4)
  for(const grammaticalCase of ['Dativ','Akkusativ'])assert.equal(tasks.filter(t=>t.grammaticalCase===grammaticalCase).length,2)
 }
 const moving=spatialPrepositionTasks.find(t=>t.key.includes('in:location:form'))
 assert.equal(moving.expected,'dem');assert.ok(moving.context.includes('remain'))
 assert.equal(spatialPrepositionTasks.find(t=>t.key.includes('in:destination:form')).expected,'den')
 assert.equal(spatialPrepositionTasks.find(t=>t.key.includes('zwischen:location:form')).expected,'den Häusern')
 assert.equal(spatialPrepositionTasks.find(t=>t.key.includes('zwischen:destination:form')).expected,'die Häuser')
 for(const task of spatialPrepositionTasks.filter(t=>t.skill==='case')){
  assert.equal(articleHints(task).find(h=>h.id==='role').text,task.roleHint)
  assert.equal(articleHints(task).filter(h=>h.text===task.roleHint).length,1)
  assert.equal(articleAnswerLabel(task),'Akkusativ or Dativ')
 }
})
test('contractions explicitly request a single word and reject a wrong case or an expanded answer',()=>{
 assert.deepEqual(contractionForms.map(t=>t.form),['im','ins','am','ans','beim','vom','zum','zur'])
 for(const task of contractionTasks){
  const expanded=contractionForms.find(t=>t.form===task.expected).expanded
  assert.ok(articleInstruction(task).includes('one word'));assert.equal(articleAnswerLabel(task),'Contracted form')
  assert.equal(correctArticleAnswer(task,expanded),false)
  assert.ok(correctArticleAnswer(task,task.expected.toUpperCase()+'.'))
 }
 const im=contractionTasks.find(t=>t.expected==='im')
 assert.equal(correctArticleAnswer(im,'ins'),false)
 assert.ok(contractionTasks.filter(t=>t.expected==='zum'||t.expected==='zur').every(t=>t.grammaticalCase==='Dativ'))
 assert.equal(contractionTasks.find(t=>t.word==='Park').grammaticalCase,'Dativ')
})
test('new tracks are explicit, keep old pools and identities intact, and retain ordinary eight-question scheduling',()=>{
 assert.equal(articlePool([],false,'mixed').length,219)
 assert.ok(articlePool([],false,'mixed').every(t=>!t.preposition))
 assert.equal(articlePool([],false,'prepositions').length,26)
 assert.equal(articlePool([],false,'spatial').length,36)
 assert.equal(articlePool([],false,'contractions').length,16)
 for(const track of ['prepositions','spatial','contractions'])assert.equal(makeArticleSession(articlePool([],false,track),emptyArticleProgress(),Date.now()).length,8)
 const task=contractionTasks[0],at='2026-12-10T12:00:00Z'
 const miss=stampArticleAttempt(emptyArticleProgress(),{id:'miss',key:task.key,nounId:task.nounId,skill:task.skill,at,correct:false,assisted:false,response:'ins'})
 assert.equal(Date.parse(miss.nextDueAt)-Date.parse(at),600000)
 const repair={id:'repair',key:task.key,nounId:task.nounId,skill:task.skill,at,correct:true,assisted:true,response:task.expected,kind:'repair',sourceAttemptId:miss.id,help:['choices'],checks:articleRepairSteps(task).map(step=>({skill:step.skill,response:step.expected,correct:true}))}
 const progress=mergeArticleProgress({version:1,attempts:[miss]},{version:1,attempts:[repair]})
 assert.ok(isArticleProgress(progress));assert.equal(articleReviewState(progress,task.key).attempts,1)
 assert.equal(makeArticleSession([task],progress,Date.parse(at)).length,0)
 assert.equal(makeArticleSession([task],progress,Date.parse(at),true).length,1)
 assert.deepEqual(parseDeckImport({format:'deutsch-daily-deck',version:1,cards:[makeCard('word','der Park','park','Wir spielen im Park.','We play in the park.','noun',[],{article:'der'})],articlePractice:progress}).articlePractice,progress)
})
