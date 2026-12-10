import {GRAMMAR_STORAGE_KEY,parseGrammarProgress,type GrammarProgress} from './grammarProgress.mjs'

// Keep damaged bytes in the download; recovery data is never imported as study history.
export function grammarBackupFields(storage:Pick<Storage,'getItem'>=localStorage):{grammarPractice?:GrammarProgress;grammarPracticeRecovery?:string}{
 const raw=storage.getItem(GRAMMAR_STORAGE_KEY)
 try{return {grammarPractice:parseGrammarProgress(raw)}}
 catch{return {grammarPracticeRecovery:raw!}}
}
