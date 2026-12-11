import {sentenceTask,sentenceTaskAnswer,gradeSentenceTask} from './sentenceTasks.ts'
export type SentenceRepairSource={id:string;key:string;response:string;correct:false;kind?:never}
export type SentenceRepairSkill='first-unit'|'finite-position'|'prefix-position'|'finite-form'|'sentence-answer'
export type SentenceRepairCheck={skill:SentenceRepairSkill;response:string;correct:boolean}
export type SentenceFollowUpState={source:SentenceRepairSource;step:number;checks:SentenceRepairCheck[];completed:boolean}
function details(source:SentenceRepairSource){
 if(!source||typeof source.id!=='string'||!source.id.trim()||source.id.length>200||source.correct!==false||source.kind!==undefined||gradeSentenceTask(source.key,source.response)?.status!=='not-target')return null
 const task=sentenceTask(source.key)!,answer=sentenceTaskAnswer(source.key)!
 const skills:SentenceRepairSkill[]=['first-unit','finite-position',...(task.family==='separable'?['prefix-position' as const]:[]),...(task.family==='subject-change'?['finite-form' as const]:[]),'sentence-answer']
 return {task,answer,skills}
}
export function sentenceFollowUp(source:SentenceRepairSource):SentenceFollowUpState|null{return details(source)?{source:structuredClone(source),step:0,checks:[],completed:false}:null}
export function gradeSentenceFollowUp(source:SentenceRepairSource,skill:SentenceRepairSkill,response:string){
 const data=details(source)
 if(!data||!data.skills.includes(skill)||typeof response!=='string'||!response.trim()||response.length>200)return null
 const {task,answer}=data
 if(skill==='sentence-answer'){
  const result=gradeSentenceTask(source.key,response)
  if(!result||result.status==='invalid')return null
  return {status:result.status,correct:result.status==='correct',message:result.status==='correct'?'The checked answer fits this task.':result.message}
 }
 let expected:string,allowed:string[],message:string
 if(skill==='first-unit'){expected=answer.order[0];allowed=task.units.map(unit=>unit.id);message='Use the first unit requested by this task.'}
 else if(skill==='finite-position'){expected=answer.order[0]==='verb'?'first':'second';allowed=['first','second'];message=expected==='first'?'The finite verb begins this yes/no question.':'The finite verb follows one complete unit.'}
 else if(skill==='prefix-position'){expected='last';allowed=['first','second','last'];message='The separable prefix closes this authored main clause.'}
 else {expected=answer.form!;allowed=[];message='Match the finite form to the requested subject.'}
 if(skill==='finite-form'){
  if(response.length>60||!/^\p{L}+$/u.test(response.normalize('NFC').trim()))return null
 }else if(!allowed.includes(response))return null
 const actual=skill==='finite-form'?response.normalize('NFC').trim().toLocaleLowerCase('de-DE'):response
 return {status:actual===expected?'correct' as const:'not-target' as const,correct:actual===expected,message}
}
function validState(state:SentenceFollowUpState){
 const data=state&&details(state.source)
 return !!data&&Number.isInteger(state.step)&&state.step>=0&&state.step<=data.skills.length&&state.completed===(state.step===data.skills.length)
  &&Array.isArray(state.checks)&&state.checks.length>=state.step&&state.checks.length<=Math.min(data.skills.length,state.step+1)
  &&state.checks.every((check,index)=>check.skill===data.skills[index]&&typeof check.correct==='boolean'&&(()=>{const grade=gradeSentenceFollowUp(state.source,check.skill,check.response);return !!grade&&grade.status!=='unreviewed'&&grade.correct===check.correct})())
}
export function sentenceFollowUpPrompt(state:SentenceFollowUpState){
 if(!validState(state)||state.completed)return null
 const {task,skills}=details(state.source)!,skill=skills[state.step]
 if(skill==='first-unit')return {skill,instruction:'Which complete unit comes first?',context:task.instruction,choices:task.units.map(unit=>({value:unit.id,label:unit.text}))}
 if(skill==='finite-position')return {skill,instruction:'Where does the finite verb go?',context:task.instruction,choices:[{value:'first',label:'First unit'},{value:'second',label:'Second unit'}]}
 if(skill==='prefix-position')return {skill,instruction:'Where does the separable prefix go?',context:task.source,choices:[{value:'first',label:'At the beginning'},{value:'second',label:'After the first unit'},{value:'last',label:'At the end'}]}
 return {skill,instruction:skill==='finite-form'?'Write the finite verb for the new subject.':task.instruction,context:task.source,choices:null}
}
export function answerSentenceFollowUp(state:SentenceFollowUpState,response:string){
 const prompt=sentenceFollowUpPrompt(state)
 if(!prompt)return null
 const feedback=gradeSentenceFollowUp(state.source,prompt.skill,response)
 if(!feedback)return null
 // An unfamiliar sentence is not a failed check and cannot advance or complete repair.
 if(feedback.status==='unreviewed')return {state:structuredClone(state),feedback}
 const checks=structuredClone(state.checks)
 if(!checks[state.step])checks.push({skill:prompt.skill,response,correct:feedback.correct})
 const step=state.step+Number(feedback.correct),completed=step===details(state.source)!.skills.length
 return {state:{source:structuredClone(state.source),step,checks,completed},feedback}
}
export function sentenceRepairCompletion(state:SentenceFollowUpState){
 if(!validState(state)||!state.completed)return null
 return {sourceAttemptId:state.source.id,key:state.source.key,assisted:true as const,checks:structuredClone(state.checks)}
}
