import test from 'node:test'
import assert from 'node:assert/strict'
import { articleForm, possessiveVariants, possessiveOwners } from '../src/articleForms.ts'
import { dativeNouns, dativeCaseTasks, extendedArticleTasks } from '../src/articleExtensions.ts'
import { articleAnswerUsesVariant, articlePool, correctArticleAnswer } from '../src/articleCurriculum.ts'
import { articleAnswerLabel, articleChoices, articleChoiceLabel, articleHints, articleInstruction, articleRepairSteps } from '../src/articleTeaching.ts'
import { articleReviewState, emptyArticleProgress, mergeArticleProgress, stampArticleAttempt } from '../src/articleProgress.mjs'
import { parseDeckImport } from '../src/deckImport.ts'
import { makeCard } from '../src/starterDeck.ts'
import { mergeAccountProgress } from '../src/accountSync.ts'
const cases=['Nominativ','Akkusativ','Dativ']
const genders=['der','die','das','plural']

test('three-case tables distinguish definite, indefinite, negative and possessive forms',()=>{
 const expected={
  definite:[['der','die','das','die'],['den','die','das','die'],['dem','der','dem','den']],
  indefinite:[['ein','eine','ein','—'],['einen','eine','ein','—'],['einem','einer','einem','—']],
  negative:[['kein','keine','kein','keine'],['keinen','keine','kein','keine'],['keinem','keiner','keinem','keinen']],
  possessive:[['mein','meine','mein','meine'],['meinen','meine','mein','meine'],['meinem','meiner','meinem','meinen']],
 }
 for(const [family,rows] of Object.entries(expected))for(const [row,grammaticalCase] of cases.entries())assert.deepEqual(genders.map(gender=>articleForm(gender==='plural'?'das':gender,grammaticalCase,family,gender==='plural')),rows[row])
})

test('possessive endings follow the noun rather than the owner',()=>{
 assert.equal(articleForm('die','Dativ','possessive',false,'sein'),'seiner')
 assert.equal(articleForm('der','Dativ','possessive',false,'ihr'),'ihrem')
 assert.equal(articleForm('das','Dativ','possessive',true,'Ihr'),'Ihren')
 assert.equal(articleForm('der','Akkusativ','possessive',false,'dein'),'deinen')
 assert.equal(articleForm('die','Nominativ','possessive',false,'euer'),'eure')
 assert.equal(possessiveOwners.length,7)
 for(const owner of possessiveOwners)for(const task of extendedArticleTasks('possessive',owner.value)){
  assert.equal(task.stem,owner.value);assert.ok(correctArticleAnswer(task,task.expected));assert.ok(articleInstruction(task).includes(owner.label))
 }
})

test('Dativ uses authored verb contexts and contrasts with Akkusativ rather than a recipient shortcut',()=>{
 assert.equal(dativeNouns.length,6)
 const pool=articlePool([],false,'dative')
 assert.ok(pool.some(task=>task.grammaticalCase==='Akkusativ'&&task.skill==='case'))
 assert.ok(pool.some(task=>task.prompt.includes('ähnelt')&&task.grammaticalCase==='Dativ'))
 assert.ok(pool.some(task=>task.prompt.includes('gehört')&&task.grammaticalCase==='Dativ'))
 assert.ok(pool.some(task=>task.prompt.includes('nähert')&&task.roleHint.includes('Movement alone')))
 assert.ok(dativeCaseTasks.every(task=>task.caseOptions.includes(task.expected)))
 for(const task of pool){assert.ok(task.roleHint);assert.ok(task.translation);assert.equal(task.sentence?.includes('___')??false,false);assert.ok(task.contrast.dative);assert.ok(task.contrast.dative.toLocaleLowerCase('de-DE').includes(task.contrast.dativeTarget.toLocaleLowerCase('de-DE')))}
 assert.equal(new Set(pool.map(task=>task.key)).size,pool.length)
})

test('Dativ plural checks the complete noun phrase with explicit unchanged and changed forms',()=>{
 const tasks=extendedArticleTasks('definite','mein',['Dativ']).filter(task=>task.answerKind==='phrase')
 for(const [base,expected,wrong] of [['die Kinder','den Kindern','den Kinder'],['die Frauen','den Frauen','den Frauenn'],['die Bücher','den Büchern','den Bücher'],['die Autos','den Autos','den Autosn']]){
  const task=tasks.find(task=>task.basePhrase===base)
  assert.equal(task.expected,expected);assert.ok(correctArticleAnswer(task,expected));assert.equal(correctArticleAnswer(task,wrong),false)
  assert.equal(articleAnswerLabel(task),'Noun phrase');assert.ok(task.prompt.includes('___'));assert.ok(!task.prompt.includes(expected))
 }
 const bare=extendedArticleTasks('indefinite','mein',['Dativ']).find(task=>task.basePhrase==='die Kinder')
 assert.equal(bare.expected,'Kindern');assert.ok(correctArticleAnswer(bare,'Kindern'));assert.equal(correctArticleAnswer(bare,'—'),false)
 assert.match(articleInstruction(bare),/indefinite plural form/)
})

test('Kein has plural forms and a requested owner makes possessive targets unambiguous',()=>{
 const negative=articlePool([],false,'negative')
 assert.equal(new Set(negative.map(task=>task.key)).size,negative.length)
 assert.ok(negative.some(task=>task.expected==='keinen Kindern'))
 assert.ok(negative.some(task=>task.expected==='keiner'&&task.grammaticalCase==='Dativ'))
 assert.ok(negative.every(task=>task.family==='negative'&&articleInstruction(task).includes('kein')))
 for(const family of ['negative','possessive'])for(const task of extendedArticleTasks(family)){
  assert.ok(articleChoices(task).includes(task.expected))
  const steps=articleRepairSteps(task)
  assert.ok(steps.length<=4);assert.ok(steps.find(step=>step.skill==='reference').choices.includes(family))
  assert.equal(steps.at(-1).expected,task.expected)
  if(task.grammaticalCase==='Dativ')assert.ok(steps.find(step=>step.skill==='case').choices.includes('Dativ'))
 }
 assert.equal(articleChoiceLabel('negative'),'kein')
})

test('verified contractions are accepted without accepting another case or an invalid plural ending',()=>{
 const eurem=extendedArticleTasks('possessive','euer').find(task=>task.expected==='eurem')
 for(const value of ['eurem','euerem','euerm'])assert.ok(correctArticleAnswer(eurem,value))
 assert.equal(correctArticleAnswer(eurem,'eurerm'),false)
 assert.ok(articleAnswerUsesVariant(eurem,'euerm'));assert.equal(articleAnswerUsesVariant(eurem,'eurem'),false)
 const unseren=extendedArticleTasks('possessive','unser').find(task=>task.expected==='unseren'&&task.number==='singular')
 for(const value of ['unseren','unsern','unsren'])assert.ok(correctArticleAnswer(unseren,value))
 assert.equal(correctArticleAnswer(unseren,'unsrem'),false)
 const phrase=extendedArticleTasks('possessive','euer').find(task=>task.expected==='euren Kindern')
 for(const value of ['euren Kindern','euern Kindern','eueren Kindern'])assert.ok(correctArticleAnswer(phrase,value))
 assert.equal(correctArticleAnswer(phrase,'euerem Kindern'),false)
 assert.deepEqual(possessiveVariants('euer','euer'),[])
})

test('formal Ihr remains distinct from her/their ihr where capitalization changes the meaning',()=>{
 const formal=extendedArticleTasks('possessive','Ihr').find(task=>task.expected==='Ihrem'&&task.prompt.startsWith('Ich'))
 assert.ok(correctArticleAnswer(formal,'Ihrem'));assert.equal(correctArticleAnswer(formal,'ihrem'),false)
 const her=extendedArticleTasks('possessive','ihr').find(task=>task.expected==='ihrem'&&task.prompt.startsWith('Ich'))
 assert.ok(correctArticleAnswer(her,'ihrem'));assert.equal(correctArticleAnswer(her,'Ihrem'),false)
 const first=extendedArticleTasks('possessive','ihr').find(task=>task.prompt.startsWith('___'))
 assert.ok(correctArticleAnswer(first,first.expected.charAt(0).toUpperCase()+first.expected.slice(1)))
 assert.ok(articleHints(formal).find(hint=>hint.id==='family').text.includes('capital I'))
})

test('advanced practice stays explicit and leaves the foundational exercise pool unchanged',()=>{
 assert.equal(articlePool([],false,'mixed').length,219)
 assert.ok(articlePool([],false,'mixed').every(task=>task.grammaticalCase!=='Dativ'&&task.family!=='negative'&&task.family!=='possessive'))
 const first=articlePool([],false,'possessive','mein'),second=articlePool([],false,'possessive','dein')
 assert.ok(first.every(task=>!second.some(other=>other.key===task.key)))
 assert.equal(articleAnswerLabel(articlePool([],true,'gender')[0]),'Article')
})

test('new grammar responses preserve independent scheduling, backup/sync and repair rules',()=>{
 const task=extendedArticleTasks('possessive','euer').find(task=>task.expected==='euren Kindern')
 const original=stampArticleAttempt(emptyArticleProgress(),{id:'new-case',key:task.key,nounId:task.nounId,skill:'form',at:'2026-11-30T12:00:00Z',correct:false,assisted:false,response:'eure Kinder'})
 const repair={...original,id:'new-repair',at:'2026-11-30T12:01:00Z',correct:true,assisted:true,response:'euern Kindern',nextDueAt:undefined,kind:'repair',sourceAttemptId:original.id,help:['choices'],checks:[{skill:'case',response:'Dativ',correct:true},{skill:'reference',response:'possessive',correct:true},{skill:'form',response:'euern Kindern',correct:true}]}
 const progress=mergeArticleProgress({version:1,attempts:[original]},{version:1,attempts:[repair]})
 assert.deepEqual(articleReviewState(progress,task.key),articleReviewState({version:1,attempts:[original]},task.key))
 const card=makeCard('word','Kind','child','Das Kind spielt.','The child is playing.','noun',[],{article:'das'})
 assert.deepEqual(parseDeckImport({format:'deutsch-daily-deck',version:1,cards:[card],articlePractice:progress}).articlePractice,progress)
 const plan={currentLevel:'unknown',targetLevel:'B1',targetDate:'2027-01-01',intensity:'steady'}
 const merged=mergeAccountProgress({cards:[card],studyPlan:plan,articlePractice:{version:1,attempts:[original]}},{cards:[card],studyPlan:plan,articlePractice:progress},true)
 assert.deepEqual(merged.articlePractice,progress);assert.deepEqual(merged.cards[0].reviewHistory,[])
})
