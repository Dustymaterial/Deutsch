import {sentenceArrangement,sentenceFrame,sentenceFrameOptions,type SentenceOrder,type SentencePart} from './sentenceConstituents.ts'
import {sentenceDraft} from './sentenceUnitMoves.ts'
export type StatementQuestion = {key:string;frameId:string;target:SentenceOrder['id'];instruction:string;source:string;meaning:string;units:SentencePart[];sourceOrder:string[];context?:string}
const questions:StatementQuestion[]=sentenceFrameOptions().flatMap(({value})=>(['subject-first','time-first'] as const).map(target=>{
  const frame=sentenceFrame(value)!,source=sentenceArrangement(value,target==='subject-first'?'time-first':'subject-first')!
  const first=frame.parts.find(part=>part.role===(target==='subject-first'?'subject':'time'))!
  return {key:`statement-transform:v1:${value}:${target}`,frameId:value,target,instruction:`Begin with “${first.text}”. Keep the meaning.`,source:source.de,meaning:source.en,units:source.parts,sourceOrder:source.parts.map(part=>part.id),context:frame.context}
}))
// Independently checked alternatives, not a blanket middle-field permutation rule.
const alternatives:Record<string,string[][]>={
  'statement-transform:v1:lesen-abend-v1:subject-first':[['subject','verb','complement','time']],
  'statement-transform:v1:treffen-heute-v1:subject-first':[['subject','verb','complement','time']],
}
export function statementQuestions(){return structuredClone(questions)}
export function statementAnswer(key:string) {
  const question=questions.find(item=>item.key===key)
  if(!question)return null
  const view=sentenceArrangement(question.frameId,question.target)!
  return {key,de:view.de,en:view.en,order:view.parts.map(part=>part.id),accepted:structuredClone(alternatives[key] ?? [])}
}
export type StatementAssessment = {status:'correct';de:string;variant:boolean}
  | {status:'not-target';reason:'first-unit'|'verb-position';message:string}
  | {status:'unreviewed';message:string}
  | {status:'invalid';message:string}
export function assessStatementOrder(key:string,order:readonly string[]):StatementAssessment|null {
  const question=questions.find(item=>item.key===key),answer=statementAnswer(key)
  if(!question||!answer)return null
  const draft=sentenceDraft(question.frameId,order)
  if(!draft)return {status:'invalid',message:'Use each complete unit once.'}
  const same=(candidate:readonly string[])=>candidate.length===order.length && candidate.every((id,index)=>id===order[index])
  if([answer.order,...answer.accepted].some(same))return {status:'correct',de:draft.de,variant:!same(answer.order)}
  if(order[0]!==answer.order[0])return {status:'not-target',reason:'first-unit',message:question.instruction}
  if(draft.parts[1].role!=='finite-verb')return {status:'not-target',reason:'verb-position',message:'Put the finite verb after the first complete unit.'}
  return {status:'unreviewed',message:'This arrangement has not been checked. Compare with an example.'}
}
