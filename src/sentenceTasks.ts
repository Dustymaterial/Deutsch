import {sentenceTransferEntries,assessSentenceTransfer} from './sentenceTransfer.ts'
import {statementQuestions,statementAnswer,assessStatementOrder} from './statementQuestions.ts'
import {yesNoQuestions,yesNoAnswer,assessYesNoOrder} from './yesNoQuestions.ts'
import {wQuestions,wQuestionAnswer,assessWQuestionOrder} from './wQuestions.ts'
import {transformationAgreementQuestions,transformationAgreementAnswer,assessTransformationAgreement} from './transformationAgreement.ts'
import {separableQuestions,separableAnswer,assessSeparableOrder} from './separableQuestions.ts'
import {separableArrangement} from './separableSentences.ts'
import {sentenceFrame} from './sentenceConstituents.ts'
import {sentenceProductionQuestions,sentenceProductionAnswer,gradeSentenceProduction,type SentenceFamily} from './sentenceProduction.ts'
export type SentenceUnit={id:string;text:string;role:string}
export type SentenceTask={key:string;family:SentenceFamily;format:'construction'|'production';instruction:string;source:string;meaning:string;units:SentenceUnit[];sourceOrder?:string[];transfer?:boolean;context:string|null;infinitive?:string}
export type SentenceConstruction={order:string[];form?:string}
const tasks=new Map<string,SentenceTask>()
const answers=new Map<string,{de:string;en:string;order:string[];form?:string}>()
function add(task:SentenceTask,answer:{de:string;en:string;order:string[];form?:string}){tasks.set(task.key,structuredClone(task));answers.set(task.key,structuredClone(answer))}
for(const q of statementQuestions()){const a=statementAnswer(q.key)!;add({...q,family:'statement',format:'construction',units:sentenceFrame(q.frameId)!.parts,context:q.context??null},a)}
for(const q of yesNoQuestions()){const a=yesNoAnswer(q.key)!;add({...q,family:'yes-no',format:'construction',units:sentenceFrame(q.frameId)!.parts,context:q.context??null},a)}
for(const q of wQuestions())add({...q,family:'w-question',format:'construction',context:q.context??null},wQuestionAnswer(q.key)!)
for(const q of transformationAgreementQuestions())add({...q,family:'subject-change',format:'construction',context:[q.sourceContext,q.targetContext].filter(Boolean).join(' ')||null},transformationAgreementAnswer(q.key)!)
for(const q of separableQuestions()){const a=separableAnswer(q.key)!;add({...q,family:'separable',format:'construction',sourceOrder:separableArrangement(q.frameId,a.parts[0].id==='subject'?'time-first':'subject-first')!.parts.map(part=>part.id),context:q.context??null},{de:a.de,en:a.en,order:a.parts.map(part=>part.id)})}
for(const q of sentenceProductionQuestions()){const base=tasks.get(q.baseKey)!,a=sentenceProductionAnswer(q.key)!;add({...base,...q}, {...answers.get(q.baseKey)!,de:a.de,en:a.en})}
for(const {task,answer} of sentenceTransferEntries())add(task,answer)
export function sentenceTasks(){return [...tasks.values()].map(task=>structuredClone(task))}
export function sentenceTask(key:string){const task=tasks.get(key);return task?structuredClone(task):null}
export function sentenceTaskAnswer(key:string){const answer=answers.get(key);return answer?structuredClone(answer):null}
export function encodeSentenceConstruction(value:SentenceConstruction){return JSON.stringify(value)}
export function decodeSentenceConstruction(key:string,response:string):SentenceConstruction|null {
 const task=tasks.get(key)
 if(!task||task.format!=='construction'||typeof response!=='string'||response.length>200)return null
 try{
  const value=JSON.parse(response)
  if(!value||typeof value!=='object'||Array.isArray(value)||Object.keys(value).some(key=>!['order','form'].includes(key)))return null
  if(!Array.isArray(value.order)||value.order.length!==task.units.length||new Set(value.order).size!==value.order.length||!value.order.every((id:unknown)=>typeof id==='string'&&task.units.some(unit=>unit.id===id)))return null
  if(task.family==='subject-change'?(typeof value.form!=='string'||value.form.length>60||!value.form.trim()):value.form!==undefined)return null
  return structuredClone(value)
 }catch{return null}
}
export function gradeSentenceTask(key:string,response:string){
 const task=tasks.get(key)
 if(!task)return null
 if(task.transfer)return assessSentenceTransfer(key,response,task.format==='construction'?decodeSentenceConstruction(key,response):null)
 if(task.format==='production')return gradeSentenceProduction(key,response)
 const value=decodeSentenceConstruction(key,response)
 if(!value)return {status:'invalid' as const,message:'Use each complete unit once.'}
 switch(task.family){
  case 'statement':return assessStatementOrder(key,value.order)
  case 'yes-no':return assessYesNoOrder(key,value.order)
  case 'w-question':return assessWQuestionOrder(key,value.order)
  case 'subject-change':return assessTransformationAgreement(key,value.order,value.form!)
  case 'separable':return assessSeparableOrder(key,value.order)
 }
}

export function sentenceTaskIdentity(task:SentenceTask){return {key:task.key,format:task.format,skill:task.format==='production'?'sentence-production' as const:task.family==='subject-change'?'sentence-agreement' as const:task.family==='separable'?'sentence-brackets' as const:'sentence-order' as const,subjectId:task.family}}

export type {SentenceFamily}
