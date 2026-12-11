import test from 'node:test'
import assert from 'node:assert/strict'
import {laterScenarios} from '../src/laterExpressions.ts'
import {dialogueScenario,validDialogueScenario} from '../src/dialogueScenarios.ts'
import {contextChoiceQuestions,makeContextChoiceSession} from '../src/contextQuestions.ts'
import {contextPhraseQuestions,makeContextPhraseSession,gradeContextPhrase} from '../src/contextPhrases.ts'
import {contextTopicMatches} from '../src/contextPracticeOptions.ts'
import {grammarAvailability} from '../src/grammarScheduling.mjs'
test('later contrasts require explicit selection in recognition, completion and availability',()=>{
 const progress={version:1,attempts:[]},now=Date.now()
 for(const [all,session] of [[contextChoiceQuestions,makeContextChoiceSession],[contextPhraseQuestions,makeContextPhraseSession]]){
  const tasks=all();assert.equal(tasks.filter(t=>t.topic==='later').length,2)
  for(let i=0;i<20;i++)assert.ok(session(progress,now).every(t=>t.topic!=='later'))
  assert.equal(session(progress,now,'later').length,2)
  assert.ok(session(progress,now,'later').every(t=>t.topic==='later'))
  assert.equal(grammarAvailability(tasks.filter(t=>contextTopicMatches(t.topic,null)),progress,now).unseen,tasks.length-2)
 }
})
test('authored later forms preserve umlauts, alternative requests and existing phrase keys',()=>{
 for(const s of laterScenarios())assert.ok(validDialogueScenario(dialogueScenario(s.id)))
 const past='context-phrase:v1:dialogue:v1:later:past-appointment',request='context-phrase:v1:dialogue:v1:later:request-appointment'
 assert.equal(gradeContextPhrase(past,'hatte').status,'correct')
 const mismatch=gradeContextPhrase(past,'hätte');assert.equal(mismatch.status,'not-target');assert.equal(mismatch.de,'Ich hatte gestern einen Termin.')
 assert.equal(gradeContextPhrase(request,'hätte').status,'correct')
 assert.equal(gradeContextPhrase(request,'hatte').status,'not-target')
 assert.equal(gradeContextPhrase(request,'möchte').status,'unreviewed')
 assert.equal(gradeContextPhrase('context-phrase:v1:dialogue:v1:shopping:coffee-request','hätte gerne').status,'correct')
})
