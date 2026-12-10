import test from 'node:test'
import assert from 'node:assert/strict'
import {grammarBackupFields} from '../src/grammarBackup.ts'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeGrammarProgress} from '../src/grammarProgress.mjs'
const card=parseDeckImport([{word:'lernen',category:'verb',meaning:'learn',example:'Ich lerne.'}]).cards[0]
const attempt={id:'backup',key:'verb-production:v1:schlafen-bis-sechs-v1:jamal',skill:'verb-conjugation',format:'production',at:'2026-12-10T12:00:00Z',correct:false,assisted:true,response:'schlaft',help:['subject-step'],checks:[{skill:'subject-agreement',response:'3pl',correct:false}],nextDueAt:'2026-12-10T12:10:00Z'}
const journal={version:1,attempts:[attempt]}
const payload=extra=>({format:'deutsch-daily-deck',version:1,cards:[card],...extra})
test('grammar backup round trip preserves exact dates, assistance and immutable IDs',()=>{
 const fields=grammarBackupFields({getItem:()=>JSON.stringify(journal)})
 const restored=parseDeckImport(JSON.parse(JSON.stringify(payload(fields))))
 assert.deepEqual(restored.grammarPractice,journal)
 const local={version:1,attempts:[{...attempt,id:'local'}]}
 assert.equal(mergeGrammarProgress(local,restored.grammarPractice).attempts.length,2)
 assert.equal(mergeGrammarProgress(local,restored.grammarPractice).attempts[0].nextDueAt,attempt.nextDueAt)
 assert.throws(()=>mergeGrammarProgress(journal,{version:1,attempts:[{...attempt,response:'other'}]}),/conflicting/)
})
test('legacy omission retains grammar history and invalid journals reject the backup',()=>{
 const legacy=parseDeckImport(payload({}))
 assert.equal(legacy.grammarPractice,undefined)
 assert.deepEqual(mergeGrammarProgress(journal,legacy.grammarPractice),journal)
 for(const bad of [{version:2,attempts:[]},{version:1,attempts:[{...attempt,nextDueAt:'bad'}]},null])assert.throws(()=>parseDeckImport(payload({grammarPractice:bad})),/invalid grammar/)
})
test('damaged storage exports exact recovery bytes, never valid empty history; read failures propagate',()=>{
 const raw='{broken history'
 assert.deepEqual(grammarBackupFields({getItem:()=>raw}),{grammarPracticeRecovery:raw})
 assert.equal(parseDeckImport(payload({grammarPracticeRecovery:raw})).grammarPractice,undefined)
 assert.deepEqual(grammarBackupFields({getItem:()=>null}),{grammarPractice:{version:1,attempts:[]}})
 assert.throws(()=>grammarBackupFields({getItem:()=>{throw new Error('Storage unavailable')}}),/Storage unavailable/)
})
