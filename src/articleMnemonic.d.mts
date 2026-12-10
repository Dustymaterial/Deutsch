import type { Card } from './deckImport'
export type ArticleMnemonic = { text:string; word:string; article:'der'|'die'|'das'; meaning:string; updatedAt:string }
export function isArticleMnemonic(value:unknown):value is ArticleMnemonic
export function isArticleMnemonicSafe(value:unknown):value is ArticleMnemonic
export function mnemonicWord(card:Card):string
export function articleMnemonicText(card:Card):string
export function withArticleMnemonic(card:Card,text:string,at:string):Card
export function mergeArticleMnemonic(left?:ArticleMnemonic,right?:ArticleMnemonic):ArticleMnemonic|undefined
export function restoreArticleMnemonics(current:Card[],incoming:Card[]):Card[]
