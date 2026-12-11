import {isGrammarAttempt,mergeGrammarProgress,type GrammarAttempt} from './grammarProgress.mjs'
import {stampGrammarAttempt} from './grammarScheduling.mjs'
import {updateGrammar} from './grammarJournalStorage.ts'
import {sentenceTask,sentenceTaskIdentity,sentenceTaskAnswer,gradeSentenceTask} from './sentenceTasks.ts'
import {sentenceRepairCompletion,gradeSentenceFollowUp,type SentenceFollowUpState,type SentenceRepairSkill,type SentenceRepairSource} from './sentenceFollowUp.ts'
export type SentenceSubmission={id:string;key:string;at:string;response:string;assisted:boolean}
export async function commitSentenceAnswer(submission:SentenceSubmission,shouldCommit=()=>true){
 const task=sentenceTask(submission.key),feedback=gradeSentenceTask(submission.key,submission.response)
 if(!task||!feedback||!['correct','not-target'].includes(feedback.status))throw new Error('This answer has no checked result. Compare an example or try another answer.')
 const {skill,format}=sentenceTaskIdentity(task)
 const attempt:GrammarAttempt={...submission,skill,format,correct:feedback.status==='correct',...(submission.assisted?{help:['sentence-example']}:{})}
 // Do not store caller-only fields or trust imported attempts as new submissions.
 if(!isGrammarAttempt(attempt))throw new Error('This sentence answer is invalid. Your answer was not saved.')
 const snapshot=structuredClone(attempt)
 const progress=await updateGrammar(current=>mergeGrammarProgress(current,{version:1,attempts:[stampGrammarAttempt(current,snapshot)]}),shouldCommit)
 return {progress,attempt:progress.attempts.find(item=>item.id===snapshot.id)!,feedback}
}
export function sentenceRepairAttempt(state:SentenceFollowUpState,id:string,at:string):GrammarAttempt|null{
 const completion=sentenceRepairCompletion(state),task=sentenceTask(state.source.key)
 if(!completion||!task)return null
 const answer=sentenceTaskAnswer(task.key)!,response=task.format==='production'?answer.de:JSON.stringify({order:answer.order,...(answer.form?{form:answer.form}:{})})
 const {skill,format}=sentenceTaskIdentity(task)
 const attempt:GrammarAttempt={id,key:task.key,at,response,skill,format,correct:true,assisted:true,kind:'repair',sourceAttemptId:completion.sourceAttemptId,help:['sentence-repair'],checks:completion.checks}
 return isGrammarAttempt(attempt)?attempt:null
}
export async function storeSentenceRepair(attempt:GrammarAttempt,shouldCommit=()=>true){
 const snapshot=structuredClone(attempt),task=sentenceTask(snapshot.key)
 if(!isGrammarAttempt(snapshot)||snapshot.kind!=='repair'||!task||snapshot.skill!==sentenceTaskIdentity(task).skill||snapshot.format!==task.format||gradeSentenceTask(snapshot.key,snapshot.response)?.status!=='correct')throw new Error('This sentence correction is invalid.')
 return updateGrammar(current=>{
  const source=current.attempts.find(a=>a.id===snapshot.sourceAttemptId)
  if(!source||source.correct||source.kind||!snapshot.checks?.every(check=>{const grade=gradeSentenceFollowUp(source as SentenceRepairSource,check.skill as SentenceRepairSkill,check.response);return !!grade&&grade.status!=='unreviewed'&&grade.correct===check.correct}))throw new Error('This correction does not match its original question.')
  return mergeGrammarProgress(current,{version:1,attempts:[snapshot]})
 },shouldCommit)
}
