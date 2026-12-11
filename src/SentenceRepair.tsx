import {useEffect,useRef,useState} from 'react'
import type {GrammarAttempt} from './grammarProgress.mjs'
import {sentenceFollowUp,sentenceFollowUpPrompt,answerSentenceFollowUp,type SentenceRepairSource} from './sentenceFollowUp'
import {sentenceTask} from './sentenceTasks'
import {sentenceRepairAttempt} from './sentenceStorage'
import {SentenceAnswer} from './SentenceAnswer'
import {initialSentenceDraft,sentenceDraftResponse} from './sentenceAnswerDraft'
export function SentenceRepair({source,onSave,onDone}:{source:GrammarAttempt;onSave:(attempt:GrammarAttempt)=>Promise<void>;onDone:()=>void}){
 const [state,setState]=useState(()=>sentenceFollowUp(source as SentenceRepairSource)!),[answer,setAnswer]=useState(''),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false)
 const task=sentenceTask(source.key)!,[draft,setDraft]=useState(()=>initialSentenceDraft(task))
 const pending=useRef<GrammarAttempt|null>(null),operation=useRef(false),heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[state.step])
 const prompt=sentenceFollowUpPrompt(state)
 const check=(response:string)=>{const result=answerSentenceFollowUp(state,response);if(!result){setMessage('Complete this step first.');return}setState(result.state);setMessage(result.feedback.correct?'Correct.':result.feedback.message);if(result.feedback.correct)setAnswer('')}
 const save=async()=>{
  if(operation.current)return
  operation.current=true;setBusy(true);setError('')
  try{pending.current??=sentenceRepairAttempt(state,crypto.randomUUID(),new Date().toISOString());if(!pending.current)throw new Error('This correction could not be validated.');await onSave(pending.current);onDone()}
  catch(failure){setError(failure instanceof Error?failure.message:'The correction could not be saved. Try again.')}
  finally{operation.current=false;setBusy(false)}
 }
 return <section className="sentence-repair" aria-label="Guided sentence correction"><h3 ref={heading} tabIndex={-1}>Work through it</h3>
 {prompt?<><p>{prompt.instruction}</p>{prompt.choices?<div className="sentence-answer-choices" role="group" aria-label={prompt.instruction}>{prompt.choices.map(choice=><button type="button" key={choice.value} onClick={()=>check(choice.value)}>{choice.label}</button>)}</div>:<form onSubmit={event=>{event.preventDefault();check(prompt.skill==='sentence-answer'?sentenceDraftResponse(task,draft):answer)}}>{prompt.skill==='sentence-answer'?<SentenceAnswer task={task} value={draft} onChange={setDraft} id="sentence-repair-answer"/>:<><label htmlFor="sentence-repair-form">Finite verb · {task.infinitive}</label><input id="sentence-repair-form" value={answer} maxLength={60} onChange={event=>setAnswer(event.target.value)} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}/></>}<button type="submit" className="primary-button">Check step</button></form>}</>:<button type="button" className="primary-button" disabled={busy} onClick={()=>void save()}>{busy?'Saving…':'Save correction'}</button>}
 {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}</section>
}
