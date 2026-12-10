import {verbProductionQuestion} from './verbProductionQuestions.ts'
import {subjectQuestion,gradeSubjectQuestion} from './subjectQuestions.ts'
export type SubjectObservation={skill:'subject-agreement';response:string;correct:boolean}
export type VerbScaffoldState={questionKey:string;stepKey:string;assisted:true;firstResponse:SubjectObservation|null;completed:boolean}
export function verbScaffold(questionKey:string){
 const question=verbProductionQuestion(questionKey)
 if(!question)return null
 const step=subjectQuestion(`subject:v1:${question.subjectId}:agreement`) ?? subjectQuestion(`subject:v1:pronoun-${question.subjectId}:agreement`)
 if(!step)return null
 return {prompt:step,state:{questionKey,stepKey:step.key,assisted:true,firstResponse:null,completed:false} as VerbScaffoldState}
}
export function answerVerbScaffold(state:VerbScaffoldState,response:string){
 const scaffold=state&&verbScaffold(state.questionKey)
 if(!scaffold||state.stepKey!==scaffold.state.stepKey||state.assisted!==true||state.completed!==false)return null
 if(state.firstResponse){
  const first=gradeSubjectQuestion(state.stepKey,state.firstResponse.response)
  if(state.firstResponse.skill!=='subject-agreement'||!first||first.correct!==state.firstResponse.correct)return null
 }
 const feedback=gradeSubjectQuestion(state.stepKey,response)
 if(!feedback)return null
 return {state:{...state,firstResponse:state.firstResponse??{skill:'subject-agreement' as const,response,correct:feedback.correct},completed:feedback.correct},feedback}
}
