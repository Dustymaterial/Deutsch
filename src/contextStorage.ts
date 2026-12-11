import {isGrammarAttempt,mergeGrammarProgress,type GrammarAttempt} from './grammarProgress.mjs'
import {stampGrammarAttempt} from './grammarScheduling.mjs'
import {updateGrammar} from './grammarJournalStorage.ts'
import {contextChoiceQuestion,gradeContextChoice} from './contextQuestions.ts'
export type ContextSubmission={id:string;key:string;at:string;response:string;assisted:boolean}
export async function commitContextChoice(submission:ContextSubmission,shouldCommit=()=>true){
 const question=contextChoiceQuestion(submission.key),feedback=gradeContextChoice(submission.key,submission.response)
 if(!question||!feedback)throw new Error('This reply or situation is unavailable. Your answer was not saved.')
 const attempt:GrammarAttempt={...submission,skill:question.skill,format:question.format,correct:feedback.correct,...(submission.assisted?{help:['context-example']}:{})}
 if(!isGrammarAttempt(attempt))throw new Error('This expression answer is invalid. Your answer was not saved.')
 const snapshot=structuredClone(attempt)
 const progress=await updateGrammar(current=>mergeGrammarProgress(current,{version:1,attempts:[stampGrammarAttempt(current,snapshot)]}),shouldCommit)
 return {progress,attempt:progress.attempts.find(item=>item.id===snapshot.id)!,feedback}
}
