import {isGrammarAttempt,mergeGrammarProgress,type GrammarAttempt} from './grammarProgress.mjs'
import {stampGrammarAttempt} from './grammarScheduling.mjs'
import {updateGrammar} from './grammarJournalStorage.ts'
import {contextPhraseQuestion,gradeContextPhrase} from './contextPhrases.ts'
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

export async function commitContextPhrase(submission:ContextSubmission,shouldCommit=()=>true){
 const question=contextPhraseQuestion(submission.key),feedback=gradeContextPhrase(submission.key,submission.response)
 if(!question||!feedback||feedback.status==='invalid'||feedback.status==='unreviewed')throw new Error('This wording has no checked result. Compare an example or try another wording.')
 const attempt:GrammarAttempt={...submission,skill:question.skill,format:question.format,correct:feedback.status==='correct',...(submission.assisted?{help:['context-example']}:{})}
 if(!isGrammarAttempt(attempt))throw new Error('This reply completion is invalid. Your answer was not saved.')
 const snapshot=structuredClone(attempt)
 const progress=await updateGrammar(current=>mergeGrammarProgress(current,{version:1,attempts:[stampGrammarAttempt(current,snapshot)]}),shouldCommit)
 return {progress,attempt:progress.attempts.find(item=>item.id===snapshot.id)!,feedback}
}
