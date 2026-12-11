import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {verbMeaningScenarios,verbContrastFrames} from '../src/verbMeaningContrasts.ts'
import {dialogueScenario,validDialogueScenario} from '../src/dialogueScenarios.ts'
import {contextChoiceQuestions,gradeContextChoice} from '../src/contextQuestions.ts'
import {contextPhraseQuestions,gradeContextPhrase,contextPhraseExamples} from '../src/contextPhrases.ts'
import {commitContextChoice,commitContextPhrase} from '../src/contextStorage.ts'
import {verbReference} from '../src/verbReference.ts'
import {grammarOverview} from '../src/grammarOverview.ts'
import {grammarReviewState} from '../src/grammarScheduling.mjs'
import {parseGrammarProgress} from '../src/grammarProgress.mjs'
test('state/activity contexts preserve subject reference and multiple meaning-appropriate replies',()=>{
 assert.equal(verbMeaningScenarios().length,4)
 for(const scenario of verbMeaningScenarios()){
  assert.ok(validDialogueScenario(scenario));assert.deepEqual(dialogueScenario(scenario.id),scenario)
  const q=contextChoiceQuestions().find(q=>q.scenarioId===scenario.id)
  assert.equal(q.skill,'context-intent')
  assert.equal(q.choices.filter(c=>gradeContextChoice(q.key,c.value).correct).length,2)
  assert.equal(gradeContextChoice(q.key,'different').correct,false)
 }
 const friend=verbMeaningScenarios().find(s=>s.id.endsWith('friend-eating'))
 assert.match(friend.situation,/du/);assert.equal(friend.replies[0].de,'Du isst Reis.')
 const plural=verbMeaningScenarios().find(s=>s.id.endsWith('children-eating'))
 assert.equal(plural.replies[1].de,'Sie essen Reis.');assert.equal(plural.replies[1].en,'They are eating rice.')
})
test('verb-form frames match the checked references and return canonical examples for form errors',()=>{
 for(const frame of verbContrastFrames()){
  const q=contextPhraseQuestions().find(q=>q.scenarioId===frame.scenarioId),fit=contextPhraseExamples(q.key)[0]
  assert.equal(q.skill,'context-verb-form');assert.equal(q.format,'completion')
  const expected=q.infinitive==='sein'?'ist':verbReference.find(v=>v.id==='essen').present[q.agreement]
  assert.equal(fit.word,expected);assert.match(q.instruction,new RegExp(q.infinitive))
  assert.equal(gradeContextPhrase(q.key,expected).status,'correct')
  for(const wrong of frame.other){const grade=gradeContextPhrase(q.key,wrong.word);assert.equal(grade.status,'not-target');assert.equal(grade.reason,'form');assert.equal(grade.de,fit.de);assert.ok(!grade.de.includes(' bist '));assert.ok(grade.note)}
  assert.equal(gradeContextPhrase(q.key,'unknownword').status,'unreviewed')
 }
})
test('meaning and form outcomes persist separately without altering earlier keys, dates or result counts',async()=>{
 globalThis.indexedDB=indexedDB;const data=new Map();globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
 const old=contextChoiceQuestions().find(q=>q.scenarioId.endsWith('coffee-request'))
 const base=await commitContextChoice({id:'old',key:old.key,at:'2026-12-11T12:00:00Z',response:'coffee-moechte',assisted:false})
 const meaning=contextChoiceQuestions().find(q=>q.scenarioId.endsWith('friend-eating')),form=contextPhraseQuestions().find(q=>q.scenarioId===meaning.scenarioId)
 await commitContextChoice({id:'meaning',key:meaning.key,at:'2026-12-11T12:00:00Z',response:'direct',assisted:false})
 const result=await commitContextPhrase({id:'form',key:form.key,at:'2026-12-11T12:01:00Z',response:'esse',assisted:false})
 assert.equal(result.attempt.correct,false);assert.equal(result.attempt.skill,'context-verb-form')
 assert.deepEqual(grammarReviewState(result.progress,old.key),grammarReviewState(base.progress,old.key))
 const overview=grammarOverview([meaning,form],result.progress,Date.now())
 assert.equal(overview.groups.length,2);assert.equal(overview.groups.find(g=>g.skill==='context-intent').independentCorrect,1)
 assert.equal(overview.groups.find(g=>g.skill==='context-verb-form').independentMissed,1)
 assert.deepEqual(parseGrammarProgress(JSON.stringify(result.progress)),result.progress)
})
