import {GRAMMAR_STORAGE_KEY,parseGrammarProgress,mergeGrammarProgress,type GrammarProgress} from './grammarProgress.mjs'
import {withDeckWriteLock} from './deckStorage.ts'
export const GRAMMAR_CHANGED_EVENT='deutsch-grammar-changed'
export function readGrammarProgress():GrammarProgress{return parseGrammarProgress(localStorage.getItem(GRAMMAR_STORAGE_KEY))}
export function readGrammarRecoveryData():string|null{return localStorage.getItem(GRAMMAR_STORAGE_KEY)}
export async function updateGrammar(makeNext:(current:GrammarProgress)=>GrammarProgress,shouldCommit:()=>boolean):Promise<GrammarProgress>{
 return withDeckWriteLock(()=>{
  if(!shouldCommit())throw new DOMException('Account changed.','AbortError')
  const raw=localStorage.getItem(GRAMMAR_STORAGE_KEY),next=makeNext(parseGrammarProgress(raw))
  if(!shouldCommit())throw new DOMException('Account changed.','AbortError')
  const serialized=JSON.stringify(next)
  if(serialized!==raw){
   localStorage.setItem(GRAMMAR_STORAGE_KEY,serialized)
   if(typeof window!=='undefined')window.dispatchEvent(new Event(GRAMMAR_CHANGED_EVENT))
  }
  return next
 })
}
export async function storeGrammarProgress(incoming:GrammarProgress,shouldCommit=()=>true):Promise<GrammarProgress>{
 const snapshot=structuredClone(incoming)
 return updateGrammar(current=>mergeGrammarProgress(current,snapshot),shouldCommit)
}
