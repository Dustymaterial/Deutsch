import test from 'node:test'
import assert from 'node:assert/strict'
import {indexedDB} from 'fake-indexeddb'
import {contextChoiceQuestions,gradeContextChoice} from '../src/contextQuestions.ts'
import {contextPhraseQuestions,contextPhraseExamples} from '../src/contextPhrases.ts'
import {commitContextChoice,commitContextPhrase} from '../src/contextStorage.ts'
import {readGrammarProgress} from '../src/grammarJournalStorage.ts'
import {grammarBackupFields} from '../src/grammarBackup.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountProgress} from '../src/accountSync.ts'
import {dialogueScenarioOptions,dialogueScenario} from '../src/dialogueScenarios.ts'
import {languageSourceLabel,timeAdverbSource} from '../src/languageSourceLabel.ts'
import {capitalizationExample} from '../src/capitalizationContexts.ts'
globalThis.indexedDB=indexedDB
const data=new Map();globalThis.localStorage={getItem:key=>data.get(key)??null,setItem:(key,value)=>data.set(key,value)}
test('all contextual identities survive durable saves, backup import and a legacy-client merge without changing vocabulary or fixed dates',async()=>{
 data.clear();let index=0
 for(const task of contextChoiceQuestions())await commitContextChoice({id:'checkpoint-choice-'+index++,key:task.key,at:'2026-12-11T12:00:00Z',response:task.choices.find(c=>gradeContextChoice(task.key,c.value).correct).value,assisted:false})
 for(const task of contextPhraseQuestions())await commitContextPhrase({id:'checkpoint-phrase-'+index++,key:task.key,at:'2026-12-11T12:01:00Z',response:contextPhraseExamples(task.key)[0].word,assisted:false})
 const progress=readGrammarProgress();assert.equal(progress.attempts.length,66);assert.equal(new Set(progress.attempts.map(a=>a.key)).size,66)
 const card=parseDeckImport([{word:'lernen',category:'verb',meaning:'learn',example:'Ich lerne.'}]).cards[0],before=JSON.stringify(card)
 const backup={format:'deutsch-daily-deck',version:1,cards:[card],...grammarBackupFields(localStorage)}
 const restored=parseDeckImport(JSON.parse(JSON.stringify(backup)));assert.deepEqual(restored.grammarPractice,progress)
 assert.equal(JSON.stringify(restored.cards[0]),before)
 const local={cards:[card],studyPlan:{},grammarPractice:progress},legacy={cards:[card],studyPlan:{}}
 assert.deepEqual(mergeAccountProgress(local,legacy,true).grammarPractice,progress)
 assert.deepEqual(mergeAccountProgress(local,{...legacy,grammarPractice:progress},true).grammarPractice,progress)
 assert.ok(progress.attempts.every(a=>a.nextDueAt&&a.format!=='construction'))
})
test('every current language source has a descriptive label, including morning adverbs and meaningful noun case',()=>{
 for(const {value} of dialogueScenarioOptions())for(const source of dialogueScenario(value).sources){const label=languageSourceLabel(source);assert.ok(label.includes(': '),source);assert.ok(!label.includes('www.'))}
 assert.notEqual(languageSourceLabel('https://www.duden.de/rechtschreibung/Morgen_Tageszeit'),languageSourceLabel('https://www.duden.de/rechtschreibung/morgen'))
 assert.ok(capitalizationExample('mornings').sources.includes(timeAdverbSource))
 assert.equal(languageSourceLabel('https://example.org/rechtschreibung/moegen'),'example.org')
 assert.equal(languageSourceLabel('invalid'),'Language source')
})
