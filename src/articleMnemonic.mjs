const keys = ['text','word','article','meaning','updatedAt']
export function isArticleMnemonic(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value)
    && Object.keys(value).length === keys.length && keys.every(key => Object.hasOwn(value,key))
    && typeof value.text === 'string' && value.text.length <= 240
    && typeof value.word === 'string' && value.word.length > 0 && value.word.length <= 500
    && ['der','die','das'].includes(value.article)
    && typeof value.meaning === 'string' && value.meaning.length > 0 && value.meaning.length <= 1000
    && typeof value.updatedAt === 'string' && Number.isFinite(Date.parse(value.updatedAt)) && new Date(value.updatedAt).toISOString() === value.updatedAt
}
export const mnemonicWord = card => card.prompt.normalize('NFC').trim().replace(/^(der|die|das)\s+/i,'')
export function articleMnemonicText(card) {
  const note = card.articleMnemonic
  return isArticleMnemonicSafe(note) && card.category === 'noun' && note.word === mnemonicWord(card)
    && note.article === card.article && note.meaning === card.meaning ? note.text : ''
}
// Invalid date strings must be rejected without throwing during deck validation.
export function isArticleMnemonicSafe(value) {
  try { return isArticleMnemonic(value) } catch { return false }
}
export function withArticleMnemonic(card, text, at) {
  if (typeof text !== 'string') throw new Error('Enter a memory note of up to 240 characters.')
  const note = {text:text.trim(),word:mnemonicWord(card),article:card.article,meaning:card.meaning,updatedAt:at}
  if (card.category !== 'noun' || !isArticleMnemonicSafe(note)) throw new Error('Enter a memory note of up to 240 characters for a noun with an article.')
  return {...card,articleMnemonic:note,updatedAt:at}
}
export function mergeArticleMnemonic(left, right) {
  return [left,right].filter(isArticleMnemonicSafe).sort((a,b) => Date.parse(b.updatedAt)-Date.parse(a.updatedAt)
    || JSON.stringify(a).localeCompare(JSON.stringify(b),'de'))[0]
}
export function restoreArticleMnemonics(current, incoming) {
  const identity = card => JSON.stringify([mnemonicWord(card),card.article,card.meaning])
  const notes = new Map()
  for (const card of incoming) {
    const note = card.articleMnemonic
    if (!isArticleMnemonicSafe(note) || card.category !== 'noun' || note.word !== mnemonicWord(card) || note.article !== card.article || note.meaning !== card.meaning) continue
    const key=identity(card)
    notes.set(key,mergeArticleMnemonic(notes.get(key),note))
  }
  return current.map(card=>{
    const restored=card.category === 'noun' ? notes.get(identity(card)) : undefined
    if (!restored) return card
    const note=mergeArticleMnemonic(card.articleMnemonic,restored)
    return JSON.stringify(note)===JSON.stringify(card.articleMnemonic) ? card : {...card,articleMnemonic:note}
  })
}
