import type {SentenceTask} from './sentenceTasks'
export type SentenceDraft={order:string[];form:string;text:string}
export const initialSentenceDraft=(task:SentenceTask):SentenceDraft=>({order:task.sourceOrder?[...task.sourceOrder]:task.units.map(unit=>unit.id),form:'',text:''})
export const sentenceDraftResponse=(task:SentenceTask,draft:SentenceDraft)=>task.format==='production'?draft.text:JSON.stringify({order:draft.order,...(task.family==='subject-change'?{form:draft.form}:{})})
