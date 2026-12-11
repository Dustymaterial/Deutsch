import test from 'node:test'
import assert from 'node:assert/strict'
import {dialogueScenarioOptions,dialogueScenario,dialoguePrompt,validDialogueScenario} from '../src/dialogueScenarios.ts'
test('authored dialogue scenarios retain explicit roles, situation, intended meaning and appropriate alternatives',()=>{
 assert.equal(dialogueScenarioOptions().length,14)
 for(const {value} of dialogueScenarioOptions()){
  const scenario=dialogueScenario(value);assert.ok(validDialogueScenario(scenario));assert.ok(scenario.roles.some(role=>role.id===scenario.target.speaker))
  assert.ok(scenario.replies.filter(reply=>reply.intent===scenario.target.intent).length>=2)
  assert.ok(scenario.replies.some(reply=>reply.intent!==scenario.target.intent))
  assert.ok(scenario.turns.every(turn=>scenario.roles.some(role=>role.id===turn.speaker)))
  const prompt=dialoguePrompt(value)
  assert.equal(prompt.instruction,scenario.target.instruction);assert.equal(prompt.situation,scenario.situation)
  for(const reply of scenario.replies)assert.ok(!JSON.stringify(prompt).includes(reply.de))
  assert.ok(!Object.hasOwn(prompt,'replies'));assert.ok(!Object.hasOwn(prompt,'intent'));assert.ok(prompt.turns.every(turn=>!Object.hasOwn(turn,'en')))
 }
 assert.equal(dialogueScenario('unknown'),null);assert.equal(dialoguePrompt('unknown'),null)
})
test('scenario validation rejects missing roles, ambiguous identity, missing targets and unbounded or unknown fields',()=>{
 const source=dialogueScenario(dialogueScenarioOptions()[0].value)
 const changes=[s=>s.roles.push(s.roles[0]),s=>s.turns[0].speaker='unknown',s=>s.target.speaker='unknown',s=>s.target.intent='unrepresented',s=>s.replies.push(s.replies[0]),s=>s.replies[0].de='x'.repeat(201),s=>s.replies[0].extra=true,s=>s.target.extra=true,s=>s.extra=true,s=>s.sources=['http://insecure.example'],s=>s.register='guessed',s=>s.topic='unknown',s=>s.turns=[],s=>s.replies.forEach(reply=>reply.intent=s.target.intent)]
 for(const change of changes){const copy=structuredClone(source);change(copy);assert.equal(validDialogueScenario(copy),false)}
 for(const value of [null,[],{},'text'])assert.equal(validDialogueScenario(value),false)
})
test('consumers cannot mutate scenario data, independent prompts or the option list',()=>{
 const option=dialogueScenarioOptions()[0],copy=dialogueScenario(option.value),prompt=dialoguePrompt(option.value)
 copy.replies[0].de='changed';copy.target.intent='changed';copy.roles[0].label='changed';prompt.turns[0].de='changed';option.label='changed'
 assert.notEqual(dialogueScenarioOptions()[0].label,'changed');assert.notEqual(dialogueScenario(option.value).replies[0].de,'changed');assert.notEqual(dialoguePrompt(option.value).turns[0].de,'changed')
})
