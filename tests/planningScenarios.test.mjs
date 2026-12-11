import test from 'node:test'
import assert from 'node:assert/strict'
import {planningScenarios,planningFrames} from '../src/planningScenarios.ts'
import {validDialogueScenario,dialogueScenario} from '../src/dialogueScenarios.ts'
import {gradeContextChoice,makeContextChoiceSession} from '../src/contextQuestions.ts'
import {gradeContextPhrase} from '../src/contextPhrases.ts'
test('price and appointment replies preserve explicit prices, afternoon times and availability',()=>{
 for(const scenario of planningScenarios()){
  assert.ok(validDialogueScenario(dialogueScenario(scenario.id)))
  for(const reply of scenario.replies)assert.equal(gradeContextChoice('context-choice:v1:'+scenario.id,reply.id).correct,reply.intent===scenario.target.intent)
 }
 for(const frame of planningFrames())for(const reply of frame.fit)for(const word of [reply.word,...reply.variants??[]])assert.equal(gradeContextPhrase('context-phrase:v1:'+frame.scenarioId,word).status,'correct')
 const key=id=>'context-phrase:v1:dialogue:v1:planning:'+id
 assert.equal(gradeContextPhrase(key('bread-price'),'4').status,'not-target')
 assert.equal(gradeContextPhrase(key('appointment-time'),'halb drei').status,'correct')
 assert.equal(gradeContextPhrase(key('appointment-time'),'halb vier').status,'not-target')
 assert.equal(gradeContextPhrase(key('appointment-time'),'14.30 Uhr').status,'correct')
 assert.equal(gradeContextPhrase(key('decline-friday'),'leider keine').status,'correct')
 assert.equal(gradeContextPhrase(key('saturday-proposal'),'Freitag').status,'not-target')
 assert.equal(gradeContextPhrase(key('saturday-proposal'),'Sonnabend').status,'correct')
 const session=makeContextChoiceSession({version:1,attempts:[]},Date.now(),'planning');assert.equal(session.length,4);assert.ok(session.every(q=>q.topic==='planning'))
})
