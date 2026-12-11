import test from 'node:test'
import assert from 'node:assert/strict'
import {shoppingScenarios} from '../src/shoppingScenarios.ts'
import {dialogueScenario,dialoguePrompt,validDialogueScenario} from '../src/dialogueScenarios.ts'
test('eight shopping situations distinguish availability, possession, need, requests and selection explicitly',()=>{
 const scenarios=shoppingScenarios();assert.equal(scenarios.length,8)
 assert.equal(new Set(scenarios.map(s=>s.target.intent)).size,8)
 for(const scenario of scenarios){
  assert.ok(validDialogueScenario(scenario));assert.deepEqual(dialogueScenario(scenario.id),scenario)
  assert.ok(scenario.replies.filter(reply=>reply.intent===scenario.target.intent).length>=2)
  assert.ok(scenario.replies.some(reply=>reply.intent!==scenario.target.intent))
  assert.ok(!JSON.stringify(dialoguePrompt(scenario.id)).includes('"note"'))
 }
 const coffee=scenarios.find(s=>s.id.endsWith('coffee-request'))
 assert.deepEqual(coffee.replies.filter(r=>r.intent===coffee.target.intent).map(r=>r.id),['coffee-moechte','coffee-haette','coffee-short'])
 const choice=scenarios.find(s=>s.id.endsWith('choose-water'))
 assert.deepEqual(choice.replies.filter(r=>r.intent===choice.target.intent).map(r=>r.id),['water-nehme','water-moechte','water-haette'])
 assert.equal(scenarios.find(s=>s.id.endsWith('ask-need')).register,'informal')
 assert.ok(coffee.replies.some(r=>r.de.includes('hätte')))
 assert.ok(!coffee.replies.some(r=>r.de.includes('hatte')))
})
test('shopping replies preserve finite forms, case, quantity and independent original scenarios',()=>{
 const scenarios=shoppingScenarios(),byId=id=>scenarios.find(s=>s.id.endsWith(id))
 assert.equal(byId('availability').replies[0].de,'Haben Sie Batterien?')
 assert.equal(byId('possession').replies[0].de,'Ja, ich habe Wasser.')
 assert.equal(byId('need-batteries').replies[0].de,'Ich brauche zwei Batterien.')
 assert.equal(byId('ask-need').replies[0].de,'Brauchst du eine Tasche?')
 assert.match(byId('coffee-request').replies[0].de,/einen Kaffee/)
 assert.match(byId('choose-water').replies.at(-1).de,/den Saft/)
 assert.notEqual(byId('confirm-quantity').replies.at(-1).intent,byId('confirm-quantity').target.intent)
 const copy=shoppingScenarios();copy[0].replies[0].de='changed';copy[0].sources.length=0
 assert.notEqual(shoppingScenarios()[0].replies[0].de,'changed');assert.ok(shoppingScenarios()[0].sources.length>0)
 assert.equal(dialogueScenario('dialogue:v1:first-meeting').replies[0].id,'name-heissen')
})
