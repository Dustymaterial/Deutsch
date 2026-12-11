import type {GrammarAttempt,GrammarProgress,GrammarSkill} from './grammarProgress.mjs'
export type GrammarReviewState={due:number;stage:number;attempts:number}
export type GrammarPromptIdentity={key:string;skill:GrammarSkill;subjectId?:string;format?:GrammarAttempt['format']}
export function grammarReviewStates(progress:GrammarProgress):Map<string,GrammarReviewState>
export function grammarReviewState(progress:GrammarProgress,key:string):GrammarReviewState
export function stampGrammarAttempt(progress:GrammarProgress,attempt:GrammarAttempt):GrammarAttempt
export function grammarAvailability(pool:readonly GrammarPromptIdentity[],progress:GrammarProgress,now:number):{due:number;unseen:number;nextDue:number|null;total:number}
export function makeGrammarSession<T extends GrammarPromptIdentity>(pool:readonly T[],progress:GrammarProgress,now:number,ahead?:boolean,random?:()=>number):T[]
