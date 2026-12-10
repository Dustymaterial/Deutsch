import {isGrammarAttempt,type GrammarAttempt,type GrammarCheck} from './grammarProgress.mjs'
import {verbScaffold} from './verbScaffolding.ts'
import {gradeSubjectQuestion} from './subjectQuestions.ts'
import {verbProductionQuestion,gradeVerbProduction} from './verbProductionQuestions.ts'
import {verbFormAnnotation} from './verbFormAnnotations.ts'
import {verbPronouns} from './verbSubjects.ts'
import {namedVerbSubjects} from './verbNamedSubjects.ts'
export type VerbFollowUpState={source:GrammarAttempt;step:number;checks:GrammarCheck[];completed:boolean}
const skills=['subject-agreement','verb-pattern','verb-form'] as const
function details(source:GrammarAttempt){
 if(!isGrammarAttempt(source)||source.kind||source.correct||source.skill!=='verb-conjugation')return null
 const question=verbProductionQuestion(source.key),scaffold=verbScaffold(source.key)
 if(!question||!scaffold)return null
 const pronoun=verbPronouns.find(p=>p.id===question.subjectId)??verbPronouns.find(p=>p.id===namedVerbSubjects.find(n=>n.id===question.subjectId)?.pronounId)
 const annotation=pronoun&&verbFormAnnotation(question.verbId,pronoun.agreement)
 if(!annotation)return null
 const pattern=annotation.parts.some(p=>p.kind==='spelling')?'whole-form':annotation.parts.some(p=>p.kind==='change')?'changed':'unchanged'
 return {question,scaffold,annotation,pattern}
}
export function verbFollowUp(source:GrammarAttempt):VerbFollowUpState|null{return details(source)?{source:structuredClone(source),step:0,checks:[],completed:false}:null}
export function gradeVerbFollowUp(source:GrammarAttempt,skill:GrammarCheck['skill'],response:string){
 const data=details(source)
 if(!data)return null
 if(skill==='subject-agreement')return gradeSubjectQuestion(data.scaffold.prompt.key,response)
 if(skill==='verb-form')return gradeVerbProduction(source.key,response)
 if(skill!=='verb-pattern'||!['changed','unchanged','whole-form'].includes(response))return null
 return {correct:response===data.pattern,expected:data.pattern,explanation:data.annotation.note??(data.pattern==='changed'?'The highlighted stem span changes for this subject.':'The stem stays unchanged for this subject.')}
}
function validState(state:VerbFollowUpState){
 return !!state&&!!details(state.source)&&Number.isInteger(state.step)&&state.step>=0&&state.step<=3&&state.completed===(state.step===3)
  &&Array.isArray(state.checks)&&state.checks.length>=state.step&&state.checks.length<=Math.min(3,state.step+1)
  &&state.checks.every((check,index)=>check.skill===skills[index]&&gradeVerbFollowUp(state.source,check.skill,check.response)?.correct===check.correct)
}
export function verbFollowUpPrompt(state:VerbFollowUpState){
 if(!validState(state)||state.completed)return null
 const data=details(state.source)!
 if(state.step===0)return {skill:skills[0],instruction:data.scaffold.prompt.instruction,context:data.scaffold.prompt.subject,choices:data.scaffold.prompt.choices}
 if(state.step===1)return {skill:skills[1],instruction:'Which pattern appears in this form?',context:`${data.question.infinitive} → ${data.annotation.form}`,choices:[{value:'unchanged',label:'Unchanged stem'},{value:'changed',label:'Stem change'},{value:'whole-form',label:'Spelling overlap'}]}
 return {skill:skills[2],instruction:'Write the verb form.',context:data.question.prompt,choices:null}
}
export function answerVerbFollowUp(state:VerbFollowUpState,response:string){
 const prompt=verbFollowUpPrompt(state)
 if(!prompt)return null
 const feedback=gradeVerbFollowUp(state.source,prompt.skill,response)
 if(!feedback)return null
 const checks=state.checks.map(check=>({...check}))
 if(!checks[state.step])checks.push({skill:prompt.skill,response,correct:feedback.correct})
 const step=state.step+Number(feedback.correct)
 return {state:{source:structuredClone(state.source),step,checks,completed:step===3},feedback}
}
export function verbRepairAttempt(state:VerbFollowUpState,id:string,at:string):GrammarAttempt|null{
 if(!validState(state)||!state.completed)return null
 const expected=gradeVerbProduction(state.source.key,'placeholder')!.expected
 const attempt:GrammarAttempt={id,key:state.source.key,skill:'verb-conjugation',format:'production',at,correct:true,assisted:true,response:expected,kind:'repair',sourceAttemptId:state.source.id,help:['guided-follow-up'],checks:structuredClone(state.checks)}
 return isGrammarAttempt(attempt)?attempt:null
}
