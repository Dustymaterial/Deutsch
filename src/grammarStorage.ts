import {gradeVerbFollowUp} from './verbFollowUp.ts'
import {isGrammarAttempt,mergeGrammarProgress,type GrammarAttempt,type GrammarProgress} from './grammarProgress.mjs'
import {stampGrammarAttempt} from './grammarScheduling.mjs'
import {updateGrammar} from './grammarJournalStorage.ts'
export {readGrammarProgress,readGrammarRecoveryData,storeGrammarProgress} from './grammarJournalStorage.ts'
import {subjectQuestion,gradeSubjectQuestion} from './subjectQuestions.ts'
import {verbProductionQuestion,gradeVerbProduction} from './verbProductionQuestions.ts'
import {verbScaffold,type VerbScaffoldState} from './verbScaffolding.ts'

function outcome(key:string,response:string){
 const question=subjectQuestion(key)??verbProductionQuestion(key)
 const feedback=subjectQuestion(key)?gradeSubjectQuestion(key,response):gradeVerbProduction(key,response)
 if(!question||!feedback)throw new Error('This grammar question or answer is unavailable. Restart practice without clearing your history.')
 return {question,feedback}
}
function checkAttempt(attempt:GrammarAttempt){
 if(!isGrammarAttempt(attempt))throw new Error('This grammar attempt is invalid. Your answer was not saved.')
 const {question,feedback}=outcome(attempt.key,attempt.response)
 if(attempt.skill!==question.skill||attempt.format!==question.format||attempt.correct!==feedback.correct)throw new Error('This grammar answer no longer matches its question. Restart practice.')
 if(attempt.help?.includes('subject-step')&&question.skill!=='verb-conjugation')throw new Error('This help does not belong to the grammar question.')
 if(attempt.checks){
  if(attempt.kind==='repair')return
  const scaffold=verbScaffold(attempt.key),check=attempt.checks[0]
  const grade=scaffold&&gradeSubjectQuestion(scaffold.prompt.key,check.response)
  if(!grade||grade.correct!==check.correct)throw new Error('This subject observation does not match its question.')
 }
}
export async function storeGrammarAttempt(attempt:GrammarAttempt,shouldCommit=()=>true):Promise<GrammarProgress>{
 const snapshot=structuredClone(attempt)
 if(snapshot.kind)throw new Error('Use the guided correction save for repairs.')
 checkAttempt(snapshot)
 return updateGrammar(current=>mergeGrammarProgress(current,{version:1,attempts:[stampGrammarAttempt(current,snapshot)]}),shouldCommit)
}
export type GrammarSubmission={id:string;key:string;at:string;response:string;scaffold?:VerbScaffoldState}
// Callers retain this exact submission for retries. Nothing publishes feedback before the durable write.
export async function commitGrammarAnswer(submission:GrammarSubmission,shouldCommit=()=>true){
 const {question,feedback}=outcome(submission.key,submission.response)
 const scaffold=submission.scaffold
 if(scaffold){
  const expected=verbScaffold(submission.key)
  if(!expected||scaffold.questionKey!==submission.key||scaffold.stepKey!==expected.state.stepKey||scaffold.assisted!==true||typeof scaffold.completed!=='boolean'
   ||(scaffold.completed&&!scaffold.firstResponse)||(scaffold.firstResponse?.correct&&!scaffold.completed))throw new Error('This subject step does not match the submitted question.')
 }
 const attempt:GrammarAttempt={id:submission.id,key:submission.key,at:submission.at,response:submission.response,skill:question.skill,format:question.format,correct:feedback.correct,assisted:!!scaffold,
  ...(scaffold?{help:['subject-step'],...(scaffold.firstResponse?{checks:[{...scaffold.firstResponse}]}:{})}:{})}
 const progress=await storeGrammarAttempt(attempt,shouldCommit)
 return {progress,attempt:progress.attempts.find(item=>item.id===attempt.id)!,feedback}
}

export async function storeVerbRepair(attempt:GrammarAttempt,shouldCommit=()=>true):Promise<GrammarProgress>{
 const snapshot=structuredClone(attempt)
 if(!isGrammarAttempt(snapshot)||snapshot.kind!=='repair')throw new Error('This guided correction is invalid.')
 checkAttempt(snapshot)
 return updateGrammar(current=>{
  const source=current.attempts.find(a=>a.id===snapshot.sourceAttemptId)
  if(!source||!snapshot.checks?.every(check=>gradeVerbFollowUp(source,check.skill,check.response)?.correct===check.correct))throw new Error('This correction does not match its original question.')
  return mergeGrammarProgress(current,{version:1,attempts:[snapshot]})
 },shouldCommit)
}
