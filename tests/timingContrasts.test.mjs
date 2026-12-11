import test from 'node:test'
import assert from 'node:assert/strict'
import {timingDetails,timingChoices,timingScenarios,timingFrames} from '../src/timingContrasts.ts'
import {validDialogueScenario,dialogueScenario} from '../src/dialogueScenarios.ts'
import {contextChoiceQuestions,gradeContextChoice,makeContextChoiceSession} from '../src/contextQuestions.ts'
import {contextPhraseQuestions,gradeContextPhrase,makeContextPhraseSession} from '../src/contextPhrases.ts'
test('timelines distinguish observed presence, not-yet arrival and continued presence from expectations',()=>{
 assert.equal(timingChoices().length,3);assert.equal(timingScenarios().length,3)
 for(const choice of timingChoices()){
  const detail=timingDetails(choice.value),scenario=dialogueScenario(choice.value)
  assert.ok(validDialogueScenario(scenario));assert.ok(scenario.situation);assert.ok(scenario.target.instruction)
  assert.equal(detail.events.filter(e=>e.kind==='now').length,1)
  assert.deepEqual(detail.events.map(e=>e.time),detail.events.map(e=>e.time).sort())
  assert.ok(detail.events.every(e=>/^\d{2}:\d{2}$/.test(e.time)&&e.label.length>0))
  assert.ok(detail.events.some(e=>e.kind==='expected'))
 }
 const already=timingDetails(timingChoices()[0].value),pending=timingDetails(timingChoices()[1].value),still=timingDetails(timingChoices()[2].value)
 assert.ok(already.present);assert.ok(already.events[0].time<already.events[1].time&&already.events[1].time<already.events[2].time)
 assert.equal(pending.present,false);assert.ok(!pending.events.some(e=>e.kind==='observed'))
 assert.ok(still.present);assert.match(still.events[1].label,/departure/);assert.ok(still.events[1].time<still.events[2].time)
 assert.equal(timingDetails('unknown'),null)
 assert.equal(makeContextChoiceSession({version:1,attempts:[]},0,'timing').length,3)
 assert.equal(makeContextPhraseSession({version:1,attempts:[]},0,'timing').length,3)
})
test('timing recognition and phrase completion accept authored variants and distinguish known opposite states',()=>{
 for(const scenario of timingScenarios()){
  const choice=contextChoiceQuestions().find(q=>q.scenarioId===scenario.id),phrase=contextPhraseQuestions().find(q=>q.scenarioId===scenario.id)
  assert.ok(choice&&phrase);assert.equal(phrase.skill,'context-phrase')
  assert.ok(choice.choices.filter(c=>gradeContextChoice(choice.key,c.value).correct).length>=2)
  assert.equal(gradeContextChoice(choice.key,'different').correct,false)
  const frame=timingFrames().find(f=>f.scenarioId===scenario.id)
  for(const fit of frame.fit)for(const word of [fit.word,...(fit.variants??[])])assert.equal(gradeContextPhrase(phrase.key,word).status,'correct')
  assert.equal(gradeContextPhrase(phrase.key,frame.other[0].word).status,'not-target')
  assert.equal(gradeContextPhrase(phrase.key,'some new wording').status,'unreviewed')
 }
 const pending=contextPhraseQuestions().find(q=>q.scenarioId.endsWith('timing:not-yet'))
 assert.equal(gradeContextPhrase(pending.key,'noch   nicht').status,'correct')
})
test('timing data is defensive and leaves earlier scenario and question identities available',()=>{
 const choices=timingChoices(),detail=timingDetails(choices[0].value),scenario=timingScenarios()[0],frames=timingFrames()
 detail.events[0].time='23:59';scenario.replies[0].de='changed';frames[0].fit[0].word='changed';choices[0].label='changed'
 assert.notEqual(timingDetails(timingChoices()[0].value).events[0].time,'23:59')
 assert.notEqual(timingScenarios()[0].replies[0].de,'changed');assert.notEqual(timingFrames()[0].fit[0].word,'changed')
 assert.ok(dialogueScenario('dialogue:v1:first-meeting'));assert.ok(dialogueScenario('dialogue:v1:verb-contrast:child-state'))
 assert.equal(contextChoiceQuestions().filter(q=>q.scenarioId.startsWith('dialogue:v1:shopping:')).length,8)
})
