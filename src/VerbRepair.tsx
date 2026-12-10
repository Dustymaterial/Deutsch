import {useEffect,useRef,useState} from 'react'
import type {GrammarAttempt} from './grammarProgress.mjs'
import {verbFollowUp,verbFollowUpPrompt,answerVerbFollowUp,verbRepairAttempt} from './verbFollowUp'
export function VerbRepair({source,onSave,onDone}:{source:GrammarAttempt;onSave:(attempt:GrammarAttempt)=>Promise<void>;onDone:()=>void}){
 const [state,setState]=useState(()=>verbFollowUp(source)!)
 const [answer,setAnswer]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const pending=useRef<GrammarAttempt|null>(null),operation=useRef(false)
 const heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[state.step])
 const prompt=verbFollowUpPrompt(state)
 const check=(response:string)=>{
  const result=answerVerbFollowUp(state,response)
  if(!result)return
  setState(result.state);setMessage(result.feedback.correct?'Correct.':`Try again. ${result.feedback.explanation}`);setAnswer('')
 }
 const save=async()=>{
  if(operation.current)return
  operation.current=true;setBusy(true);setError('')
  try{
   pending.current??=verbRepairAttempt(state,crypto.randomUUID(),new Date().toISOString())
   if(!pending.current)throw new Error('This correction could not be validated.')
   await onSave(pending.current);onDone()
  }catch(failure){setError(failure instanceof Error?failure.message:'The correction could not be saved. Try again.')}
  finally{operation.current=false;setBusy(false)}
 }
 return <section className="verbs-repair" aria-label="Guided correction">
  <h3 ref={heading} tabIndex={-1}>Work through it</h3>
  {prompt?<><p className="verbs-meaning">Step {state.step+1} of 3</p><p>{prompt.instruction}</p><p lang="de" className="verbs-repair-context">{prompt.context}</p>
   {prompt.choices?<div className="verbs-answer-choices" role="group" aria-label={prompt.instruction}>{prompt.choices.map(choice=><button type="button" key={choice.value} onClick={()=>check(choice.value)}>{choice.label}</button>)}</div>:<form onSubmit={event=>{event.preventDefault();check(answer)}}><label htmlFor="verb-repair-answer">Verb form</label><input id="verb-repair-answer" value={answer} onChange={event=>setAnswer(event.target.value)} maxLength={60} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}/><button type="submit" className="primary-button" disabled={!answer.trim()}>Check form</button></form>}
  </>:<button type="button" className="primary-button" disabled={busy} onClick={()=>void save()}>{busy?'Saving…':'Save correction'}</button>}
  {message&&<p role="status">{message}</p>}{error&&<p role="alert">{error}</p>}
 </section>
}
