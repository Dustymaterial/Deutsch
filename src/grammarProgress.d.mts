export type GrammarSkill='subject-agreement'|'subject-reference'|'verb-conjugation'
export type GrammarHelp='subject-step'|'guided-follow-up'
export type GrammarCheck={skill:'subject-agreement'|'verb-pattern'|'verb-form';response:string;correct:boolean}
export type GrammarAttempt={id:string;key:string;skill:GrammarSkill;format:'recognition'|'production';at:string;correct:boolean;assisted:boolean;response:string;help?:GrammarHelp[];checks?:GrammarCheck[];nextDueAt?:string;kind?:'repair';sourceAttemptId?:string}
export type GrammarProgress={version:1;attempts:GrammarAttempt[]}
export const GRAMMAR_STORAGE_KEY:string
export const MAX_GRAMMAR_ATTEMPTS:number
export function emptyGrammarProgress():GrammarProgress
export function isGrammarAttempt(value:unknown):value is GrammarAttempt
export function isGrammarProgress(value:unknown):value is GrammarProgress
export function mergeGrammarProgress(left?:GrammarProgress,right?:GrammarProgress):GrammarProgress
export function parseGrammarProgress(raw:string|null):GrammarProgress
