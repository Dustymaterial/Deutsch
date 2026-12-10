import test from 'node:test'
import assert from 'node:assert/strict'
import {verbProductionPrompts} from '../src/verbProductionQuestions.ts'
import {verbScaffold,answerVerbScaffold} from '../src/verbScaffolding.ts'
const key='verb-production:v1:schlafen-bis-sechs-v1:jamal'
test('every typed question can open a bounded assisted subject step without revealing the finite target',()=>{
 for(const question of verbProductionPrompts()){
  const scaffold=verbScaffold(question.key);assert.ok(scaffold);assert.equal(scaffold.state.assisted,true)
  assert.equal(scaffold.prompt.skill,'subject-agreement');assert.equal('expected' in scaffold.prompt,false)
  assert.equal(scaffold.state.firstResponse,null);assert.equal(scaffold.state.completed,false)
 }
 assert.equal(verbScaffold('unknown'),null)
})
test('a corrected scaffold retains the first miss as an observation instead of rewriting it',()=>{
 const {state}=verbScaffold(key),before=JSON.stringify(state)
 const missed=answerVerbScaffold(state,'3pl');assert.ok(!missed.feedback.correct);assert.equal(missed.state.completed,false)
 const corrected=answerVerbScaffold(missed.state,'3sg');assert.ok(corrected.feedback.correct);assert.equal(corrected.state.completed,true)
 assert.deepEqual(corrected.state.firstResponse,{skill:'subject-agreement',response:'3pl',correct:false})
 assert.equal(corrected.state.assisted,true);assert.equal(JSON.stringify(state),before)
 assert.equal(answerVerbScaffold(corrected.state,'3pl'),null)
})
test('formal address and coordination use the correct intermediate agreement, with no finite answer in feedback',()=>{
 for(const [subject,answer] of [['Sie-formal','3pl'],['jamal-und-ich','1pl'],['du-und-mira','2pl']]){
  const task=verbScaffold(`verb-production:v1:schlafen-bis-sechs-v1:${subject}`)
  const result=answerVerbScaffold(task.state,answer);assert.ok(result.feedback.correct)
  assert.equal('sentence' in result.feedback,false);assert.equal(result.state.firstResponse.correct,true)
 }
})
test('mismatched or corrupt scaffold state and unsupported responses produce no update',()=>{
 const {state}=verbScaffold(key)
 assert.equal(answerVerbScaffold(state,'unknown'),null)
 assert.equal(answerVerbScaffold({...state,stepKey:'subject:v1:kinder:agreement'},'3pl'),null)
 assert.equal(answerVerbScaffold({...state,assisted:false},'3sg'),null)
 assert.equal(answerVerbScaffold({...state,firstResponse:{skill:'subject-agreement',response:'3pl',correct:true}},'3sg'),null)
})
