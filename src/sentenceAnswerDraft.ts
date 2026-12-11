import type {SentenceTask} from './sentenceTasks'
export type SentenceDraft={order:string[];form:string;text:string}
export const initialSentenceDraft=(task:SentenceTask):SentenceDraft=>({order:task.sourceOrder?[...task.sourceOrder]:task.units.map(unit=>unit.id),form:'',text:''})
export const sentenceDraftResponse=(task:SentenceTask,draft:SentenceDraft)=>task.format==='production'?draft.text:JSON.stringify({order:draft.order,...(task.family==='subject-change'?{form:draft.form}:{})})

export function sentenceConstructionText(task:SentenceTask,value:{order:string[];form?:string},terminal:'.'|'?'){
 if(value.order.length!==task.units.length||new Set(value.order).size!==value.order.length||!value.order.every(id=>task.units.some(unit=>unit.id===id)))return null
 const text=value.order.map(id=>id==='verb'&&task.family==='subject-change'?value.form??'___':task.units.find(unit=>unit.id===id)!.text).join(' ')
 return text.charAt(0).toLocaleUpperCase('de-DE')+text.slice(1)+terminal
}
