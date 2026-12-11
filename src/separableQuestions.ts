import {separableFrameOptions,separableFrame,separableArrangement,type SeparableOrder} from './separableSentences.ts'
import type {StatementAssessment} from './statementQuestions.ts'
const entries=separableFrameOptions().flatMap(({value})=>(['subject-first','time-first','yes-no'] as const).map(order=>({key:`separable-transform:v1:${value}:${order}`,frameId:value,order})))
const find=(key:string)=>entries.find(entry=>entry.key===key)
export function separableQuestions(){return entries.map(entry=>{
  const source=separableArrangement(entry.frameId,entry.order==='subject-first'?'time-first':'subject-first')!
  return {key:entry.key,frameId:entry.frameId,instruction:entry.order==='yes-no'?'Make a yes/no question.':`Begin with ${entry.order==='subject-first'?'the subject':'the time unit'}.`,source:source.de,meaning:source.en,units:separableFrame(entry.frameId)!.parts,context:source.context}
})}
export function separableAnswer(key:string){const entry=find(key);return entry?separableArrangement(entry.frameId,entry.order):null}
export type SeparableAssessment=StatementAssessment|{status:'not-target';reason:'verb-prefix';message:string}
export function assessSeparableOrder(key:string,order:readonly string[]):SeparableAssessment|null {
  const entry=find(key),answer=separableAnswer(key)
  if(!entry||!answer)return null
  const frame=separableFrame(entry.frameId)!,ids=frame.parts.map(part=>part.id)
  if(order.length!==ids.length||new Set(order).size!==ids.length||!order.every(id=>ids.includes(id)))return {status:'invalid',message:'Use each complete unit, including the prefix, once.'}
  const finite=entry.order==='yes-no'?0:1
  if(entry.order!=='yes-no'&&order[0]!==answer.parts[0].id)return {status:'not-target',reason:'first-unit',message:`Begin with ${entry.order==='subject-first'?'the subject':'the time unit'}.`}
  if(order[finite]!=='verb')return {status:'not-target',reason:'verb-position',message:entry.order==='yes-no'?'Begin with the finite verb.':'Put the finite verb after the first unit.'}
  if(order.at(-1)!=='prefix')return {status:'not-target',reason:'verb-prefix',message:'Put the separable prefix at the end of this main-clause example.'}
  if(!answer.parts.every((part,index)=>part.id===order[index]))return {status:'unreviewed',message:'This arrangement has not been checked. Compare with an example.'}
  return {status:'correct',de:answer.de,variant:false}
}
export type {SeparableOrder}
