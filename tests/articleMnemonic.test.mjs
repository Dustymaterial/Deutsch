import test from 'node:test'
import assert from 'node:assert/strict'
import 'fake-indexeddb/auto'
import {isArticleMnemonic,articleMnemonicText,withArticleMnemonic,mergeArticleMnemonic} from '../src/articleMnemonic.mjs'
import {makeCard,deckStorageKey} from '../src/starterDeck.ts'
import {isDeckCard,parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountCards} from '../src/accountSync.ts'
import {commitDeckChanges,DeckConflictError} from '../src/deckStorage.ts'
import {scheduleReview} from '../src/scheduler.ts'
import {sharedCardSchema} from '../server/sharedCard.js'
const at='2026-12-10T12:00:00.000Z'
const base=()=>makeCard('note-noun','die Wohnung','apartment','Die Wohnung ist klein.','The apartment is small.','noun',[],{article:'die'})

test('memory notes are bounded personal data tied to the complete lexical identity',()=>{
 const card=base(),note=withArticleMnemonic(card,'  My own cue.  ',at)
 assert.equal(articleMnemonicText(note),'My own cue.');assert.equal(isDeckCard(note),true)
 for(const changed of [{prompt:'die Zeitung'},{article:'das'},{meaning:'lodging'},{category:'verb'}])assert.equal(articleMnemonicText({...note,...changed}),'')
 for(const bad of [{text:'x'.repeat(241)},{updatedAt:'invalid'},{updatedAt:'2026-02-31T12:00:00.000Z'},{extra:true},{word:''}])assert.equal(isArticleMnemonic({...note.articleMnemonic,...bad}),false)
 assert.throws(()=>withArticleMnemonic(card,'x'.repeat(241),at));assert.throws(()=>withArticleMnemonic({...card,category:'verb'},'cue',at))
 assert.equal(articleMnemonicText(card),'');assert.equal(card.articleMnemonic,undefined)
 assert.equal(articleMnemonicText(withArticleMnemonic(note,'',at)),'')
 const shared=sharedCardSchema.parse(note)
 assert.equal(shared.articleMnemonic,undefined);assert.equal(shared.reviewHistory,undefined)
})

test('backups preserve notes and later reviews cannot displace edits or explicit clears',()=>{
 const card=base(),noted=withArticleMnemonic(card,'My cue',at)
 const review=scheduleReview(card,'good',new Date('2026-12-11T12:00:00.000Z'))
 for(const pair of [[noted,review],[review,noted]]){
  const merged=mergeAccountCards([pair[0]],[pair[1]])[0]
  assert.equal(articleMnemonicText(merged),'My cue');assert.equal(merged.reviewHistory.length,1)
 }
 const cleared=withArticleMnemonic(noted,'','2026-12-12T12:00:00.000Z')
 assert.equal(articleMnemonicText(mergeAccountCards([noted],[cleared])[0]),'')
 assert.deepEqual(mergeArticleMnemonic(noted.articleMnemonic,cleared.articleMnemonic),mergeArticleMnemonic(cleared.articleMnemonic,noted.articleMnemonic))
 const restored=parseDeckImport([noted]).cards[0]
 assert.deepEqual(restored.articleMnemonic,noted.articleMnemonic)
 assert.deepEqual(noted.reviewHistory,card.reviewHistory);assert.equal(noted.dueAt,card.dueAt)
})

test('memory-note writes reject stale edits and failed storage without changing the saved word',async()=>{
 const card=base(),note=withArticleMnemonic(card,'first',at),other=withArticleMnemonic(card,'second',at)
 let raw=JSON.stringify([card]),fail=false
 const env={storage:{getItem:()=>raw,setItem:(_k,value)=>{if(fail)throw Error('quota');raw=value}},indexedDB}
 await commitDeckChanges([card],[note],env)
 await assert.rejects(commitDeckChanges([card],[other],env),DeckConflictError)
 assert.equal(articleMnemonicText(JSON.parse(raw)[0]),'first')
 fail=true
 await assert.rejects(commitDeckChanges([note],[withArticleMnemonic(note,'retry','2026-12-11T12:00:00.000Z')],env),/quota/)
 assert.equal(articleMnemonicText(JSON.parse(raw)[0]),'first')
 assert.ok(deckStorageKey)
})
