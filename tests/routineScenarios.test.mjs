import test from 'node:test'
import assert from 'node:assert/strict'
import {routineScenarios,routineFrames} from '../src/routineScenarios.ts'
import {dialogueScenario,validDialogueScenario} from '../src/dialogueScenarios.ts'
import {gradeContextChoice,makeContextChoiceSession} from '../src/contextQuestions.ts'
import {gradeContextPhrase} from '../src/contextPhrases.ts'
test('family and routine goals retain explicit referents, alternative replies and bounded gap meanings',()=>{
 assert.equal(routineScenarios().length,6)
 for(const scenario of routineScenarios()){
  assert.ok(validDialogueScenario(dialogueScenario(scenario.id)))
  for(const reply of scenario.replies)assert.equal(gradeContextChoice('context-choice:v1:'+scenario.id,reply.id).correct,reply.intent===scenario.target.intent)
 }
 for(const frame of routineFrames()){
  for(const reply of frame.fit)for(const word of [reply.word,...reply.variants??[]])assert.equal(gradeContextPhrase('context-phrase:v1:'+frame.scenarioId,word).status,'correct')
  for(const reply of frame.other)assert.equal(gradeContextPhrase('context-phrase:v1:'+frame.scenarioId,reply.word).status,'not-target')
 }
 const prefix='context-phrase:v1:dialogue:v1:routine:'
 assert.equal(gradeContextPhrase(prefix+'sister','lebt').status,'correct')
 assert.equal(gradeContextPhrase(prefix+'parents','arbeitet').status,'unreviewed')
 assert.equal(gradeContextPhrase(prefix+'shared-origin','nach').status,'not-target')
 assert.equal(gradeContextPhrase(prefix+'get-up','7').status,'correct')
 const session=makeContextChoiceSession({version:1,attempts:[]},Date.now(),'routine')
 assert.ok(session.length>=4);assert.ok(session.every(q=>q.topic==='routine'))
})
