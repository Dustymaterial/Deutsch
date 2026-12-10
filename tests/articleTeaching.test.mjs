import test from 'node:test'
import assert from 'node:assert/strict'
import { webcrypto } from 'node:crypto'
import { articleNouns } from '../src/articleExamples.ts'
import { articlePool, formTasks, caseTasks, referenceTasks, genderTasks, correctArticleAnswer } from '../src/articleCurriculum.ts'
import { articleHints, articleRepairSteps } from '../src/articleTeaching.ts'
import { articleReviewState, emptyArticleProgress, isArticleProgress, mergeArticleProgress, stampArticleAttempt } from '../src/articleProgress.mjs'
import { makeCard } from '../src/starterDeck.ts'
import { parseDeckImport } from '../src/deckImport.ts'
import { mergeAccountProgress } from '../src/accountSync.ts'

const at = '2026-11-30T12:00:00.000Z'
const source = () => stampArticleAttempt(emptyArticleProgress(), {id:webcrypto.randomUUID(),key:'form:v1:hund:Akkusativ:definite',nounId:'article-hund',skill:'form',at,correct:false,assisted:false,response:'der'})
const repair = original => ({id:webcrypto.randomUUID(),key:original.key,nounId:original.nounId,skill:original.skill,at:'2026-11-30T12:01:00.000Z',correct:true,assisted:true,response:'den',kind:'repair',sourceAttemptId:original.id,help:['choices'],checks:[{skill:'gender',response:'der',correct:true},{skill:'case',response:'Nominativ',correct:false},{skill:'reference',response:'definite',correct:true},{skill:'form',response:'den',correct:true}]})

test('authored content balances 18 nouns and preserves the six optional beginner nouns',()=>{
 assert.equal(articleNouns.length,18)
 for(const gender of ['der','die','das'])assert.equal(articleNouns.filter(noun=>noun.article===gender).length,6)
 assert.equal(genderTasks([],true).length,6)
 assert.equal(formTasks.length,168);assert.equal(caseTasks.length,42);assert.equal(referenceTasks.length,9)
 for(const noun of articleNouns)for(const example of [...noun.nominative,...noun.accusative]){
  assert.equal(example.de.split('___').length,2);assert.ok(example.de.includes(`___ ${noun.word}`))
  assert.equal(example.en.split('___').length,2);assert.ok(example.roleHint)
 }
 assert.equal(new Set([...formTasks,...caseTasks,...referenceTasks].map(task=>task.key)).size,219)
 for(const task of formTasks){assert.ok(task.roleHint);assert.ok(task.translation);assert.ok(!task.sentence.includes('___'));assert.ok(task.contrast);assert.ok(!task.translation.includes('A apple'))}
 assert.ok(formTasks.some(task=>task.translation==='An apple is red.'))
})

test('legacy exercise identities still resolve without resetting their schedules',()=>{
 for(const noun of articleNouns.slice(0,6))for(const grammaticalCase of ['Nominativ','Akkusativ'])for(const family of ['definite','indefinite']){
  const key=`form:v1:${noun.id}:${grammaticalCase}:${family}`
  assert.equal(formTasks.filter(task=>task.key===key).length,1)
 }
 for(let i=0;i<6;i++)assert.equal(caseTasks[i].key,`case:v1:${i}`)
 for(let i=0;i<3;i++)assert.equal(referenceTasks[i].key,`reference:v1:${i}`)
 const original=source(),progress={version:1,attempts:[original]}
 assert.ok(articlePool([],false,'mixed').some(task=>task.key===original.key))
 assert.deepEqual(articleReviewState(progress,original.key),{due:Date.parse(at)+600000,streak:0,attempts:1})
})

test('form hints start with sentence role, then gender and case, before reference and choices',()=>{
 const task=formTasks.find(task=>task.key==='form:v1:hund:Akkusativ:definite')
 const hints=articleHints(task)
 assert.deepEqual(hints.map(hint=>hint.id),['role','gender','case','reference','choices'])
 assert.doesNotMatch(hints[0].text,/\bden\b|masculine|Akkusativ/)
 assert.match(hints[1].text,/masculine/);assert.match(hints[2].text,/Akkusativ/)
 const checks=articleRepairSteps(task)
 assert.deepEqual(checks.map(check=>check.skill),['gender','case','reference','form'])
 assert.deepEqual(checks.map(check=>check.expected),['der','Akkusativ','definite','den'])
 assert.ok(formTasks.filter(task=>task.expected==='—').every(task=>task.number==='plural'))
 const plural=articleRepairSteps(formTasks.find(task=>task.expected==='—'))
 assert.deepEqual(plural.map(check=>check.skill),['case','reference','form'])
 assert.ok(articleHints(caseTasks[4])[0].text.includes('sein'))
})

test('contrast questions use another sentence and expose checked role pairs for changed and unchanged forms',()=>{
 const contrasts=articlePool([],false,'contrast')
 assert.equal(contrasts.length,156)
 for(const task of contrasts){
  assert.equal(task.skill,'form');assert.equal(task.variant,1)
  assert.notEqual(task.sentence,task.contrast.nominative);assert.notEqual(task.sentence,task.contrast.accusative)
  assert.ok(task.contrast.nominative.toLocaleLowerCase('de-DE').includes(task.contrast.nominativeTarget.toLocaleLowerCase('de-DE')))
  assert.ok(task.contrast.accusative.toLocaleLowerCase('de-DE').includes(task.contrast.accusativeTarget.toLocaleLowerCase('de-DE')))
  assert.equal(correctArticleAnswer(task,task.expected),true)
 }
 const masculine=contrasts.find(task=>task.gender==='der'&&task.family==='definite')
 assert.match(masculine.contrast.nominativeTarget,/^der /);assert.match(masculine.contrast.accusativeTarget,/^den /)
 const feminine=contrasts.find(task=>task.gender==='die'&&task.family==='definite')
 assert.equal(feminine.contrast.nominativeTarget,feminine.contrast.accusativeTarget)
})

test('a guided correction preserves the miss and due date, with explicit first responses rather than inferred diagnoses',()=>{
 const original=source(),corrected=repair(original)
 const progress=mergeArticleProgress({version:1,attempts:[original]},{version:1,attempts:[stampArticleAttempt({version:1,attempts:[original]},corrected)]})
 assert.deepEqual(articleReviewState(progress,original.key),articleReviewState({version:1,attempts:[original]},original.key))
 assert.equal(progress.attempts[0].correct,false)
 assert.equal(progress.attempts[1].checks[1].correct,false)
 assert.equal(progress.attempts[1].nextDueAt,undefined)
 assert.deepEqual(mergeArticleProgress(progress,progress),progress)
 assert.deepEqual(stampArticleAttempt(progress,{...corrected,id:webcrypto.randomUUID()}),corrected)
 const reordered={...corrected,checks:corrected.checks.map(check=>({correct:check.correct,response:check.response,skill:check.skill}))}
 assert.deepEqual(mergeArticleProgress(progress,{version:1,attempts:[reordered]}),progress)
})

test('assistance metadata rejects invalid hints, invalid repairs and altered immutable evidence',()=>{
 const original=source(),corrected=repair(original)
 for(const bad of [{...original,help:['unknown']},{...original,help:['role']},{...corrected,assisted:false},{...corrected,sourceAttemptId:undefined},{...corrected,nextDueAt:'2026-12-01T12:00:00Z'},{...corrected,checks:[]},{...corrected,checks:[...corrected.checks,corrected.checks[0]]},{...corrected,help:['role','role']}])assert.equal(isArticleProgress({version:1,attempts:[bad]}),false)
 assert.throws(()=>mergeArticleProgress(emptyArticleProgress(),{version:1,attempts:[corrected]}),/original incorrect attempt/)
 assert.throws(()=>mergeArticleProgress({version:1,attempts:[{...original,correct:true}]},{version:1,attempts:[corrected]}),/original incorrect attempt/)
 assert.throws(()=>mergeArticleProgress({version:1,attempts:[original]},{version:1,attempts:[{...original,assisted:true,help:['role']}]}),/Conflicting/)
 const progress=mergeArticleProgress({version:1,attempts:[original]},{version:1,attempts:[corrected]})
 assert.throws(()=>mergeArticleProgress(progress,{version:1,attempts:[{...corrected,checks:corrected.checks.map(c=>({...c,correct:true}))}]}),/assistance/)
})

test('backup and account merges retain granular help and repairs without introducing vocabulary reviews',()=>{
 const original={...source(),assisted:true,help:['role','gender']},corrected=repair(original)
 const articlePractice={version:1,attempts:[original,corrected]}
 const backup=parseDeckImport({format:'deutsch-daily-deck',version:1,cards:[makeCard('backup-noun','Hund','dog','Der Hund schläft.','The dog is sleeping.','noun',[],{article:'der'})],articlePractice})
 assert.deepEqual(backup.articlePractice,articlePractice)
 const plan={currentLevel:'unknown',targetLevel:'B1',targetDate:'2027-01-01',intensity:'steady'}
 const merged=mergeAccountProgress({cards:[],studyPlan:plan,articlePractice:{version:1,attempts:[original]}},{cards:[],studyPlan:plan,articlePractice},true)
 assert.deepEqual(merged.articlePractice,articlePractice);assert.deepEqual(merged.cards,[])
})
