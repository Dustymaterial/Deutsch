import test from 'node:test'
import assert from 'node:assert/strict'
import { mergeAccountCards, mergeAccountProgress } from '../src/accountSync.ts'
import { resetReviewProgress, scheduleReview } from '../src/scheduler.ts'

const card = (overrides = {}) => ({
  id: 'card-1',
  prompt: 'das Haus',
  article: 'das',
  meaning: 'house',
  plural: 'die Häuser',
  example: 'Das Haus ist groß.',
  translation: 'The house is big.',
  category: 'noun',
  tags: ['A1'],
  status: 'active',
  dueAt: '2026-11-16T00:00:00.000Z',
  intervalDays: 1,
  repetitions: 1,
  easeFactor: 2.5,
  lapses: 0,
  lastReviewedAt: '2026-11-15T00:00:00.000Z',
  lastRating: 'good',
  correctCount: 1,
  incorrectCount: 0,
  reviewHistory: [{
    at: '2026-11-15T00:00:00.000Z',
    rating: 'good',
    intervalDays: 1,
    easeFactor: 2.5,
  }],
  createdAt: '2026-11-14T00:00:00.000Z',
  updatedAt: '2026-11-15T00:00:00.000Z',
  ...overrides,
})

test('accepted answers survive newer stale-device reviews, including legacy keys', () => {
  for (const timestamp of [undefined, '2026-11-16T10:00:00.000Z']) {
    const edited = card({ acceptedAnswers: ['das Gebäude'], acceptedAnswersUpdatedAt: timestamp })
    const reviewed = scheduleReview(card(), 'good', new Date('2026-11-17T10:00:00.000Z'))
    for (const [a, b] of [[edited, reviewed], [reviewed, edited]]) {
      const merged = mergeAccountCards([a], [b])[0]
      assert.deepEqual(merged.acceptedAnswers, ['das Gebäude'])
      assert.equal(merged.lastReviewedAt, reviewed.lastReviewedAt)
      assert.equal(merged.dueAt, reviewed.dueAt)
    }
  }
})

test('explicit answer-key removals survive stale keys and merge ties converge', () => {
  const old = card({ acceptedAnswers: ['das Gebäude'], acceptedAnswersUpdatedAt: '2026-11-16T10:00:00.000Z' })
  const removed = card({ acceptedAnswers: [], acceptedAnswersUpdatedAt: '2026-11-17T10:00:00.000Z' })
  assert.deepEqual(mergeAccountCards([old], [removed])[0].acceptedAnswers, [])
  const simultaneous = { ...old, acceptedAnswersUpdatedAt: removed.acceptedAnswersUpdatedAt }
  assert.deepEqual(mergeAccountCards([simultaneous], [removed])[0].acceptedAnswers,
    mergeAccountCards([removed], [simultaneous])[0].acceptedAnswers)
})

test('merges cards from both devices and keeps the newest schedule and unique history', () => {
  const local = card({
    tags: ['A1', 'Lesson 1'],
    reviewHistory: [
      card().reviewHistory[0],
      { at: '2026-11-15T12:00:00.000Z', rating: 'hard', intervalDays: 1, easeFactor: 2.4 },
    ],
    lastReviewedAt: '2026-11-15T12:00:00.000Z',
    updatedAt: '2026-11-15T12:00:00.000Z',
    intervalDays: 1,
    lastRating: 'hard',
  })
  const remote = card({
    tags: ['vhs-Lernportal'],
    reviewHistory: [card().reviewHistory[0]],
  })
  const merged = mergeAccountCards([local], [remote])[0]

  assert.equal(merged.lastRating, 'hard')
  assert.deepEqual(merged.tags, ['A1', 'Lesson 1', 'vhs-Lernportal'])
  assert.equal(merged.reviewHistory.length, 2)
  assert.equal(merged.correctCount, 2)
})

test('preserves archived cards and cards that exist on only one device', () => {
  const archived = card({ status: 'archived', lastReviewedAt: null })
  const remoteOnly = card({ id: 'remote-only', prompt: 'der Weg' })
  const merged = mergeAccountCards([archived], [card(), remoteOnly])

  assert.equal(merged.find((item) => item.id === 'card-1')?.status, 'archived')
  assert.ok(merged.some((item) => item.id === 'remote-only'))
})

test('chooses the selected source for study-plan settings while merging cards', () => {
  const local = {
    cards: [card()],
    studyPlan: { currentLevel: 'A1', targetLevel: 'B1', targetDate: '2027-01-01', intensity: 'steady' },
  }
  const remote = {
    cards: [card({ id: 'remote-only', prompt: 'der Weg' })],
    studyPlan: { currentLevel: 'A2', targetLevel: 'B2', targetDate: '2027-02-01', intensity: 'focused' },
  }

  assert.equal(mergeAccountProgress(local, remote, true).studyPlan.intensity, 'steady')
  assert.equal(mergeAccountProgress(local, remote, false).studyPlan.intensity, 'focused')
  assert.equal(mergeAccountProgress(local, remote, false).cards.length, 2)
})

test('a reset survives merging with older progress in either direction', () => {
  const original = card()
  const reset = resetReviewProgress(original, new Date('2026-11-16T12:00:00.000Z'))
  for (const [left, right] of [[reset, original], [original, reset]]) {
    const merged = mergeAccountCards([left], [right])[0]
    assert.equal(merged.lastReviewedAt, null)
    assert.equal(merged.reviewHistory.length, 0)
    assert.equal(merged.correctCount, 0)
    assert.equal(merged.reviewResetAt, '2026-11-16T12:00:00.000Z')
    assert.equal(merged.prompt, original.prompt)
  }
})

test('sync retains reviews after the latest reset and discards older history', () => {
  const reset = resetReviewProgress(card(), new Date('2026-11-16T12:00:00.000Z'))
  const reviewed = scheduleReview(reset, 'good', new Date('2026-11-17T12:00:00.000Z'))
  const oldDevice = scheduleReview(card(), 'again', new Date('2026-11-16T10:00:00.000Z'))
  const merged = mergeAccountCards([reviewed], [oldDevice])[0]
  assert.equal(merged.lastReviewedAt, reviewed.lastReviewedAt)
  assert.equal(merged.correctCount, 1)
  assert.equal(merged.incorrectCount, 0)
  assert.deepEqual(merged.reviewHistory, reviewed.reviewHistory)

  const resetAgain = resetReviewProgress(merged, new Date('2026-11-18T12:00:00.000Z'))
  const mergedAgain = mergeAccountCards([reviewed], [resetAgain])[0]
  assert.equal(mergedAgain.lastReviewedAt, null)
  assert.equal(mergedAgain.reviewHistory.length, 0)
  assert.equal(mergedAgain.reviewResetAt, resetAgain.reviewResetAt)
})

test('sync reports post-reset reviews whose history cannot be reconciled', () => {
  const reset = resetReviewProgress(card(), new Date('2026-11-16T12:00:00.000Z'))
  const incomplete = card({ lastReviewedAt: '2026-11-17T12:00:00.000Z', reviewHistory: [] })
  assert.throws(() => mergeAccountCards([reset], [incomplete]), /missing from its history/)
})

test('repeated sync does not duplicate independently recorded reviews after a reset', () => {
  const reset = resetReviewProgress(card(), new Date('2026-11-16T12:00:00.000Z'))
  const firstDevice = scheduleReview(reset, 'good', new Date('2026-11-17T12:00:00.000Z'))
  const secondDevice = scheduleReview(reset, 'good', new Date('2026-11-18T12:00:00.000Z'))
  const merged = mergeAccountCards([firstDevice], [secondDevice])[0]
  for (const [left, right] of [[merged, firstDevice], [merged, secondDevice], [secondDevice, merged]]) {
    const syncedAgain = mergeAccountCards([left], [right])[0]
    assert.deepEqual(syncedAgain.reviewHistory, merged.reviewHistory)
    assert.equal(syncedAgain.correctCount, 2)
    assert.equal(syncedAgain.dueAt, merged.dueAt)
  }
})

test('replayed legacy recall reviews without a mode do not duplicate on sync', () => {
  const reset = resetReviewProgress(card(), new Date('2026-11-16T12:00:00.000Z'))
  const reviewed = scheduleReview(reset, 'good', new Date('2026-11-17T12:00:00.000Z'))
  const { mode: _mode, ...legacyReview } = reviewed.reviewHistory[0]
  const legacy = { ...reviewed, reviewHistory: [legacyReview] }
  const merged = mergeAccountCards([reset], [legacy])[0]
  assert.equal(mergeAccountCards([merged], [legacy])[0].reviewHistory.length, 1)
})

test('sync and reset replay retain the latest explicit answer key',()=>{
 const local=card({acceptedAnswers:['das Gebäude'],updatedAt:'2026-11-16T12:00:00.000Z'})
 const remote=card()
 const merged=mergeAccountCards([local],[remote])[0]
 assert.deepEqual(merged.acceptedAnswers,['das Gebäude'])
 const reset=resetReviewProgress(merged,new Date('2026-11-17T12:00:00.000Z'))
 const reviewed=scheduleReview(reset,'hard',new Date('2026-11-18T12:00:00.000Z'),[],'production',true)
 assert.deepEqual(mergeAccountCards([reviewed],[remote])[0].acceptedAnswers,['das Gebäude'])
})

test('explicitly saved plural metadata survives a later review on an older device',()=>{
 const local=card({plural:'die Gebäude',pluralUpdatedAt:'2026-11-16T12:00:00.000Z',updatedAt:'2026-11-16T12:00:00.000Z'})
 const remote=scheduleReview(card({plural:undefined}),'good',new Date('2026-11-17T12:00:00.000Z'))
 const merged=mergeAccountCards([local],[remote])[0]
 assert.equal(merged.plural,'die Gebäude')
 assert.equal(merged.pluralUpdatedAt,local.pluralUpdatedAt)
 assert.equal(merged.lastReviewedAt,remote.lastReviewedAt)
})

test('grammar sync merges immutable journals without rewriting dates or unrelated reviews',()=>{
 const attempt={id:'device-a',key:'verb-production:v1:schlafen-bis-sechs-v1:jamal',skill:'verb-conjugation',format:'production',at:'2026-12-10T12:00:00Z',correct:false,assisted:true,response:'schlaft',help:['subject-step'],nextDueAt:'2026-12-10T12:10:00Z'}
 const local={cards:[card()],studyPlan:{},grammarPractice:{version:1,attempts:[attempt]}}
 const remote={cards:[card()],studyPlan:{},grammarPractice:{version:1,attempts:[{...attempt,id:'device-b'}]}}
 const merged=mergeAccountProgress(local,remote,true)
 assert.equal(merged.grammarPractice.attempts.length,2)
 assert.ok(merged.grammarPractice.attempts.every(a=>a.nextDueAt===attempt.nextDueAt))
 assert.deepEqual(mergeAccountProgress(local,{cards:[],studyPlan:{}},true).grammarPractice,local.grammarPractice)
 assert.deepEqual(mergeAccountProgress({cards:[],studyPlan:{}},remote,true).grammarPractice,remote.grammarPractice)
 assert.throws(()=>mergeAccountProgress(local,{...remote,grammarPractice:{version:1,attempts:[{...attempt,response:'conflicting'}]}},true),/conflicting/)
})
