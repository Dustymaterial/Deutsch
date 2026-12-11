import {limitRevisionSession,type GrammarRevisionRequest} from './grammarRevisionSettings'
import {useEffect,useMemo,useRef,useState} from 'react'
import type {GrammarAttempt,GrammarProgress,GrammarSkill} from './grammarProgress.mjs'
import {readGrammarProgress} from './grammarJournalStorage'
import {subjectQuestionPrompts,subjectQuestion} from './subjectQuestions'
import {verbProductionPrompts,verbProductionQuestion} from './verbProductionQuestions'
import {verbScaffold,answerVerbScaffold,type VerbScaffoldState} from './verbScaffolding'
import {grammarOverview,focusedGrammarSession} from './grammarOverview'
import {grammarReviewState} from './grammarScheduling.mjs'
import type {GrammarSubmission,commitGrammarAnswer} from './grammarStorage'
import {VerbRepair} from './VerbRepair'
import {InteractiveExample} from './InteractiveExample'
type Prompt=ReturnType<typeof subjectQuestionPrompts>[number]|ReturnType<typeof verbProductionPrompts>[number]
export type VerbPracticeProps={progress:GrammarProgress;onSubmit:(submission:GrammarSubmission)=>ReturnType<typeof commitGrammarAnswer>;onRepair:(attempt:GrammarAttempt)=>Promise<void>;onAnswered:(id:string)=>void;onContinue:()=>void;onCopy:(text:string)=>void;revision?:GrammarRevisionRequest}
const choices:{skill:GrammarSkill|null;label:string;detail:string}[]=[{skill:null,label:'Mixed practice',detail:'Combine subjects and verb forms.'},{skill:'subject-agreement',label:'Person and number',detail:'Identify the form the subject needs.'},{skill:'subject-reference',label:'Subject reference',detail:'Connect named subjects with pronouns.'},{skill:'verb-conjugation',label:'Verb forms',detail:'Write the present-tense form.'}]
export function VerbPractice({progress,onSubmit,onRepair,onAnswered,onContinue,onCopy,revision}:VerbPracticeProps){
 const pool=useMemo(()=>[...subjectQuestionPrompts(),...verbProductionPrompts()],[])
 const [skill,setSkill]=useState<GrammarSkill|null>(revision?.skill??null),[queue,setQueue]=useState<Prompt[]|null>(null),[index,setIndex]=useState(0)
 const [answer,setAnswer]=useState(''),[feedback,setFeedback]=useState<Awaited<ReturnType<typeof commitGrammarAnswer>>|null>(null),[scaffold,setScaffold]=useState<VerbScaffoldState|null>(null)
 const [helpMessage,setHelpMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[repairOpen,setRepairOpen]=useState(false),[repaired,setRepaired]=useState(false)
 const [results,setResults]=useState<GrammarAttempt[]>([]),[repairs,setRepairs]=useState(0),[now,setNow]=useState(Date.now)
 const pending=useRef<GrammarSubmission|null>(null),operation=useRef(false),heading=useRef<HTMLHeadingElement>(null)
 const task=queue?.[index],overview=useMemo(()=>grammarOverview(pool,progress,now),[pool,progress,now])
 const scoped=skill?overview.groups.find(g=>g.skill===skill)!:overview
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[task?.key,feedback?.attempt.id])
 useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),30000);return()=>window.clearInterval(timer)},[])
 const start=(ahead=false)=>{
  try{
   const latest=readGrammarProgress(),session=limitRevisionSession(focusedGrammarSession(pool,latest,Date.now(),skill,ahead),revision)
   if(!session.length){setNow(Date.now());return}
   setQueue(session);setIndex(0);setResults([]);setRepairs(0);setAnswer('');setFeedback(null);setScaffold(null);setError('');pending.current=null
  }catch(failure){setError(failure instanceof Error?failure.message:'Saved grammar history could not be read.')}
 }
 const submit=async()=>{
  if(!task||feedback||!answer.trim()||operation.current)return
  operation.current=true;setBusy(true);setError('')
  try{
   const identity=JSON.stringify([task.key,answer,scaffold])
   if(!pending.current||JSON.stringify([pending.current.key,pending.current.response,pending.current.scaffold??null])!==identity)pending.current={id:crypto.randomUUID(),key:task.key,at:new Date().toISOString(),response:answer,...(scaffold?{scaffold}:{})}
   const result=await onSubmit(pending.current)
   setFeedback(result);setResults(previous=>[...previous,result.attempt]);onAnswered(task.key)
  }catch(failure){setError(failure instanceof Error?failure.message:'Your answer could not be saved. Try again.')}
  finally{operation.current=false;setBusy(false)}
 }
 const next=()=>{setIndex(value=>value+1);setAnswer('');setFeedback(null);setScaffold(null);setHelpMessage('');setRepairOpen(false);setRepaired(false);setError('');pending.current=null;onContinue()}
 const end=()=>{setQueue(null);setFeedback(null);setError('');pending.current=null;onContinue()}
 const showHelp=()=>{if(task&&!scaffold){setScaffold(verbScaffold(task.key)?.state??null);setHelpMessage('')}}
 const helpPrompt=scaffold&&verbScaffold(scaffold.questionKey)?.prompt
 if(!queue)return <div className="verbs-practice-setup">
  <div className="verbs-options" role="group" aria-label="Practice mode">{choices.map(choice=><button type="button" key={choice.skill??'mixed'} aria-pressed={skill===choice.skill} onClick={()=>{setSkill(choice.skill);setError('')}}><strong>{choice.label}</strong><span>{choice.detail}</span></button>)}</div>
  <p className="verbs-meaning">{scoped.due} due · {scoped.unseen} new</p>
  {scoped.nextDue!==null&&<p className="verbs-meaning">Next review: {new Date(scoped.nextDue).toLocaleString()}</p>}
  {error&&<p role="alert">{error}</p>}
  <button type="button" className="primary-button" disabled={scoped.due+scoped.unseen===0} onClick={()=>start()}>Start practice</button>
  {scoped.due+scoped.unseen===0&&scoped.total>0&&<button type="button" className="quiet-button" onClick={()=>start(true)}>Practise ahead</button>}
  {overview.groups.some(g=>g.independentCorrect+g.independentMissed+g.assistedCorrect+g.assistedMissed>0)&&<details className="verbs-results"><summary>Recent practice</summary>{overview.groups.map(group=><section key={group.skill}><h3>{group.label} <small>{group.format==='production'?'Typed forms':'Recognition'}</small></h3><p>{group.independentCorrect} correct · {group.independentMissed} to revisit · {group.assistedCorrect+group.assistedMissed} with help · {group.repairs} guided corrections</p>{group.suggested&&<><p>{group.recentMisses} misses in your last {group.recentCount} answers without help.</p><button type="button" className="quiet-button" onClick={()=>setSkill(group.skill)}>Focus on {group.label.toLowerCase()}</button></>}</section>)}</details>}
 </div>
 if(!task)return <div className="verbs-session-summary"><h2 ref={heading} tabIndex={-1}>Session complete</h2><p>{results.filter(a=>a.correct&&!a.assisted).length} correct without help · {results.filter(a=>a.correct&&a.assisted).length} correct with help · {results.filter(a=>!a.correct).length} to revisit</p>{repairs>0&&<p>{repairs} guided {repairs===1?'correction':'corrections'}</p>}<button type="button" className="primary-button" onClick={end}>Choose practice</button></div>
 const recognition=subjectQuestion(task.key),production=verbProductionQuestion(task.key)
 return <>
  <div className="deck-shell deck-shell-expanded verbs-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard verbs-card verbs-practice-card">
    <div className="card-header"><span className="tag">{production?'Verb':'Subject'}</span><span className="progress">{index+1}/{queue.length}</span></div>
    <p className="verbs-instruction">{recognition?.instruction??'Write the present-tense form.'}</p>
    <h2 ref={heading} tabIndex={-1} lang="de">{recognition?.subject??production?.prompt}</h2>
    {production&&<p className="verbs-meaning"><span lang="de">{production.infinitive}</span> · {production.meaning}</p>}
    {(recognition?.context??production?.context)&&<p className="verbs-meaning">{recognition?.context??production?.context}</p>}
    {feedback?<div className="verbs-feedback">
     <strong role="status">{feedback.attempt.correct?'Correct.':'Not quite yet.'}</strong><p className="verbs-submitted">Your answer: <span lang={production?'de':undefined}>{recognition?.choices.find(c=>c.value===feedback.attempt.response)?.label??feedback.attempt.response}</span></p>
     {production&&'sentence' in feedback.feedback?<InteractiveExample example={feedback.feedback.sentence} translation={production.translation} onCopy={onCopy} variant="answer"/>:<p>{feedback.feedback.explanation}</p>}
     {!feedback.attempt.correct&&production&&!repaired&&!repairOpen&&<button type="button" className="quiet-button" onClick={()=>setRepairOpen(true)}>Work through it</button>}
     {repairOpen&&!repaired&&<VerbRepair source={feedback.attempt} onSave={onRepair} onDone={()=>{setRepaired(true);setRepairOpen(false);setRepairs(value=>value+1)}}/>}
     {repaired&&<p role="status">Correction saved.</p>}
     <p className="verbs-meaning">Next review: {new Date(grammarReviewState(progress,task.key).due).toLocaleString()}</p>
     <button type="button" className="primary-button" onClick={next}>{index+1===queue.length?'Finish session':'Next question'}</button>
    </div>:<form onSubmit={event=>{event.preventDefault();void submit()}}>
     {recognition?<div className="verbs-answer-choices" role="group" aria-label="Your answer">{recognition.choices.map(choice=><button type="button" disabled={busy} key={choice.value} aria-pressed={answer===choice.value} onClick={()=>setAnswer(choice.value)}>{choice.label}</button>)}</div>:<><label htmlFor="verb-answer">Verb form</label><input id="verb-answer" value={answer} onChange={event=>setAnswer(event.target.value)} disabled={busy} maxLength={60} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}/></>}
     {error&&<p role="alert">{error}</p>}
     <button type="submit" className="primary-button" disabled={busy||!answer.trim()}>{busy?'Saving…':'Check answer'}</button>
     {production&&!scaffold&&<button type="button" className="quiet-button" disabled={busy} onClick={showHelp}>Check the subject first</button>}
     {helpPrompt&&scaffold&&<section className="verbs-help" aria-label="Subject help"><p>{helpPrompt.instruction}</p><div className="verbs-answer-choices">{helpPrompt.choices.map(choice=><button type="button" key={choice.value} disabled={busy||scaffold.completed} onClick={()=>{const result=answerVerbScaffold(scaffold,choice.value);if(result){setScaffold(result.state);setHelpMessage(result.feedback.correct?'Correct.':result.feedback.explanation)}}}>{choice.label}</button>)}</div>{helpMessage&&<p role="status">{helpMessage}</p>}</section>}
    </form>}
   </article>
  </div>
  <button type="button" className="quiet-button" disabled={busy} onClick={end}>End practice</button>
 </>
}
