import type {GrammarSkill} from './grammarProgress.mjs'
import type {GrammarPromptIdentity} from './grammarScheduling.mjs'
export type GrammarRevisionRequest={skill:GrammarSkill;limit:3|5|8}
export function revisionLimit(value:unknown):3|5|8{return value===3||value===5||value===8?value:8}
export function limitRevisionSession<T extends GrammarPromptIdentity>(tasks:readonly T[],request?:GrammarRevisionRequest){return tasks.slice(0,revisionLimit(request?.limit))}
