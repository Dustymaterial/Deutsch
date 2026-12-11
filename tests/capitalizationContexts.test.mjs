import test from 'node:test'
import assert from 'node:assert/strict'
import {capitalizationChoices,capitalizationExample,capitalizationScenarios} from '../src/capitalizationContexts.ts'
import {gradeContextPhrase} from '../src/contextPhrases.ts'
import {dialogueScenario,validDialogueScenario} from '../src/dialogueScenarios.ts'
test('capitalization spans and sentence-initial ambiguity preserve reference rather than guessing from case',()=>{
 for(const {value} of capitalizationChoices()){const e=capitalizationExample(value);assert.equal(e.de.slice(e.start,e.start+e.word.length),e.word)}
 const unknown=capitalizationExample('initial-sie');assert.match(unknown.en,/They.*You/)
 assert.equal(capitalizationExample('initial-sie','address').de,unknown.de)
 assert.equal(capitalizationExample('initial-sie','group').de,unknown.de)
 assert.notEqual(capitalizationExample('initial-sie','address').en,capitalizationExample('initial-sie','group').en)
 assert.match(capitalizationExample('initial-morgen').note,/still means tomorrow/)
 assert.equal(capitalizationExample('missing'),null)
 unknown.sources.length=0;assert.ok(capitalizationExample('initial-sie').sources.length)
})
test('context determines checked time/reference completion while case, unfamiliar wording and old task identities survive',()=>{
 for(const s of capitalizationScenarios())assert.ok(validDialogueScenario(dialogueScenario(s.id)))
 const key=id=>'context-phrase:v1:dialogue:v1:capitalization:'+id
 assert.equal(gradeContextPhrase(key('address'),'Sie').status,'correct')
 assert.equal(gradeContextPhrase(key('address'),'sie').status,'not-target')
 assert.equal(gradeContextPhrase(key('group'),'sie').status,'correct')
 assert.equal(gradeContextPhrase(key('group'),'Sie').status,'not-target')
 assert.equal(gradeContextPhrase(key('tomorrow'),'morgens').status,'not-target')
 assert.equal(gradeContextPhrase(key('mornings'),'morgen').status,'not-target')
 assert.equal(gradeContextPhrase(key('tomorrow'),'am nächsten Tag').status,'unreviewed')
 assert.equal(gradeContextPhrase('context-phrase:v1:dialogue:v1:first-meeting','heiße').status,'correct')
})
