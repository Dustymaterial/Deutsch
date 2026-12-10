import test from 'node:test'
import assert from 'node:assert/strict'
import {makeCard} from '../src/starterDeck.ts'
import {withArticleMnemonic,articleMnemonicText,restoreArticleMnemonics} from '../src/articleMnemonic.mjs'
import {parseDeckImport} from '../src/deckImport.ts'
import {mergeAccountCards} from '../src/accountSync.ts'
import {articlePool,genderTasks,reverseGenderTasks} from '../src/articleCurriculum.ts'
import {emptyArticleProgress,stampArticleAttempt,mergeArticleProgress,articleReviewState} from '../src/articleProgress.mjs'
import {scheduleReview} from '../src/scheduler.ts'
const first='2026-12-10T12:00:00.000Z',later='2026-12-11T12:00:00.000Z'
const noun=()=>makeCard('integration-noun','die Wohnung','apartment','Die Wohnung ist klein.','The apartment is small.','noun',[],{article:'die'})
test('backup merge restores compatible personal cues on existing cards without restoring older reviews',()=>{
 const base=noun(),note=withArticleMnemonic(base,'My cue',first),review=scheduleReview(base,'good',new Date(later))
 const backup=parseDeckImport({format:'deutsch-daily-deck',version:1,cards:[note]})
 const restored=restoreArticleMnemonics([review],backup.cards)[0]
 assert.equal(articleMnemonicText(restored),'My cue')
 assert.deepEqual(restored.reviewHistory,review.reviewHistory);assert.equal(restored.dueAt,review.dueAt);assert.equal(restored.updatedAt,review.updatedAt)
 assert.deepEqual(restoreArticleMnemonics([restored],backup.cards),[restored])
 const clear=withArticleMnemonic(note,'',later)
 assert.equal(articleMnemonicText(restoreArticleMnemonics([restored],[clear])[0]),'')
 assert.equal(articleMnemonicText(restoreArticleMnemonics([clear],[note])[0]),'')
 assert.equal(articleMnemonicText(restoreArticleMnemonics([base],[{...note,id:'different-import-id'}])[0]),'My cue')
 for(const different of [{meaning:'lodging'},{prompt:'die Zeitung'},{article:'das'}])assert.equal(restoreArticleMnemonics([{...base,...different}],[note])[0].articleMnemonic,undefined)
 assert.equal(restoreArticleMnemonics([base],[{...note,meaning:'lodging'}])[0].articleMnemonic,undefined)
})
test('combined backups and stale sync preserve both Articles identities and exact due stamps',()=>{
 const base=noun(),noted=withArticleMnemonic(base,'My cue',first),old=genderTasks([base],false)[0],reverse=reverseGenderTasks([base])[0]
 const original=stampArticleAttempt(emptyArticleProgress(),{id:'original-gender',key:old.key,nounId:base.id,skill:'gender',at:first,correct:true,assisted:false,response:'die'})
 const next=stampArticleAttempt({version:1,attempts:[original]},{id:'reverse-gender',key:reverse.key,nounId:base.id,skill:'gender',at:later,correct:true,assisted:true,response:'die Wohnung',help:['gender']})
 const history={version:1,attempts:[original,next]}
 const restored=parseDeckImport(JSON.parse(JSON.stringify({format:'deutsch-daily-deck',version:1,cards:[noted],articlePractice:history})))
 assert.deepEqual(restored.articlePractice,history)
 assert.deepEqual(mergeArticleProgress(history,undefined),history)
 const merged=mergeAccountCards([scheduleReview(base,'hard',new Date(later))],restored.cards)
 assert.equal(articleMnemonicText(merged[0]),'My cue')
 assert.deepEqual(genderTasks(merged,false).map(t=>t.key),[old.key]);assert.deepEqual(reverseGenderTasks(merged).map(t=>t.key),[reverse.key])
 assert.equal(articlePool(merged,false,'mixed').length,220)
 assert.deepEqual(articleReviewState(restored.articlePractice,old.key),articleReviewState({version:1,attempts:[original]},old.key))
 assert.equal(articleReviewState(restored.articlePractice,reverse.key).due,Date.parse(later)+600000)
})
