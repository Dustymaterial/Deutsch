import {limitRevisionSession,type GrammarRevisionRequest} from './grammarRevisionSettings'
import {contextTopicMatches} from './contextPracticeOptions'
import {useEffect,useMemo,useRef,useState} from 'react'
import {contextTopicChoices} from './contextPracticeOptions'
import {contextChoiceQuestions,makeContextChoiceSession} from './contextQuestions'
import {dialogueScenario,type DialogueTopic} from './dialogueScenarios'
import {grammarAvailability,grammarReviewState} from './grammarScheduling.mjs'
import {readGrammarProgress} from './grammarJournalStorage'
import {grammarOverview} from './grammarOverview'
import type {GrammarAttempt,GrammarProgress} from './grammarProgress.mjs'
import {commitContextChoice,type ContextSubmission} from './contextStorage'
import {TimingTimeline} from './TimingTimeline'
import {CopyText} from './CopyText'
export type ContextPracticeProps={progress:GrammarProgress;onSubmit:(submission:ContextSubmission,write:typeof commitContextChoice)=>ReturnType<typeof commitContextChoice>;onAnswered:(key:string)=>void;onContinue:()=>void;onCopy:(text:string)=>void;revision?:GrammarRevisionRequest;onBusyChange?:(busy:boolean)=>void}

export function ContextPractice({progress,onSubmit,onAnswered,onContinue,onCopy,onBusyChange,revision}:ContextPracticeProps){
 const [topic,setTopic]=useState<DialogueTopic|null>(null),[queue,setQueue]=useState<ReturnType<typeof makeContextChoiceSession>|null>(null),[index,setIndex]=useState(0),[answer,setAnswer]=useState('')
 const [assisted,setAssisted]=useState(false),[english,setEnglish]=useState(false),[feedback,setFeedback]=useState<Awaited<ReturnType<typeof commitContextChoice>>|null>(null),[error,setError]=useState(''),[busy,setBusy]=useState(false),[results,setResults]=useState<GrammarAttempt[]>([]),[now,setNow]=useState(Date.now)
 const pending=useRef<ContextSubmission|null>(null),operation=useRef(false),heading=useRef<HTMLHeadingElement>(null),task=queue?.[index]
 const allQuestions=useMemo(()=>contextChoiceQuestions(),[])
 const pool=useMemo(()=>allQuestions.filter(question=>contextTopicMatches(question.topic,topic)),[allQuestions,topic])
 const topics=contextTopicChoices(allQuestions.map(question=>question.topic))
 const availability=useMemo(()=>grammarAvailability(pool,progress,now),[pool,progress,now])
 const overview=useMemo(()=>grammarOverview(pool,progress,now),[pool,progress,now])
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer)},[])
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[task?.key,feedback?.attempt.id])
 useEffect(()=>{onBusyChange?.(busy);return()=>onBusyChange?.(false)},[busy,onBusyChange])
 const clear=()=>{setAnswer('');setAssisted(false);setEnglish(false);setFeedback(null);setError('');pending.current=null}
 const start=(ahead=false)=>{try{const session=limitRevisionSession(makeContextChoiceSession(readGrammarProgress(),Date.now(),topic,ahead),revision);if(!session.length){setNow(Date.now());return}setQueue(session);setIndex(0);setResults([]);clear()}catch(failure){setError(failure instanceof Error?failure.message:'Saved expression practice could not be read.')}}
 const next=()=>{clear();setIndex(value=>value+1);onContinue()},end=()=>{setQueue(null);clear();onContinue()}
 const submit=async()=>{
  if(!task||!answer||feedback||operation.current)return
  operation.current=true;setBusy(true);setError('')
  try{if(!pending.current||pending.current.key!==task.key||pending.current.response!==answer||pending.current.assisted!==assisted)pending.current={id:crypto.randomUUID(),key:task.key,at:new Date().toISOString(),response:answer,assisted};const result=await onSubmit(pending.current,commitContextChoice);setFeedback(result);setResults(previous=>[...previous,result.attempt]);onAnswered(task.key)}
  catch(failure){setError(failure instanceof Error?failure.message:'Your answer could not be saved. Try again.')}
  finally{operation.current=false;setBusy(false)}
 }
 if(!queue)return <div className="context-practice-setup"><div className="sentences-options" role="group" aria-label="Expression practice topic">{topics.map(choice=><button type="button" key={choice.value??'mixed'} aria-pressed={topic===choice.value} onClick={()=>setTopic(choice.value)}><strong>{choice.label}</strong><span>{choice.detail}</span></button>)}</div><p>{availability.due} due · {availability.unseen} new</p>{availability.nextDue!==null&&<p>Next review: {new Date(availability.nextDue).toLocaleString()}</p>}{error&&<p role="alert">{error}</p>}<button type="button" className="primary-button" disabled={!availability.due&&!availability.unseen} onClick={()=>start()}>Start practice</button>{!availability.due&&!availability.unseen&&availability.total>0&&<button type="button" className="quiet-button" onClick={()=>start(true)}>Practise ahead</button>}{overview.groups.map(group=>group.independentCorrect+group.independentMissed+group.assistedCorrect+group.assistedMissed>0&&<details className="sentence-results" key={group.skill}><summary>Practice results</summary><p>{group.independentCorrect} fit without help · {group.independentMissed} to revisit · {group.assistedCorrect} fit with help · {group.assistedMissed} to revisit with help</p></details>)}</div>
 if(!task)return <section className="sentence-results"><h2 ref={heading} tabIndex={-1}>Session complete</h2><p>{results.filter(item=>item.correct&&!item.assisted).length} fit without help · {results.filter(item=>item.correct&&item.assisted).length} fit with help · {results.filter(item=>!item.correct).length} to revisit</p><button type="button" className="primary-button" onClick={end}>Choose practice</button></section>
 const scenario=dialogueScenario(task.scenarioId)!
 return <><div className="deck-shell deck-shell-expanded sentences-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/><article className="flashcard sentences-card expressions-card sentence-practice-card context-practice-card"><div className="card-header"><span className="tag">Expression</span><span className="progress">{index+1}/{queue.length}</span></div><p className="sentences-context">{task.situation}</p>{task.turns.map((turn,i)=><section className="expressions-turn" key={i}><p className="expressions-speaker">{task.roles.find(role=>role.id===turn.speaker)!.label}</p><h2 ref={i===0?heading:undefined} tabIndex={-1} lang="de">{turn.de}</h2>{english&&<p className="sentences-translation">{scenario.turns[i].en}</p>}</section>)}<TimingTimeline scenarioId={task.scenarioId}/><p className="sentences-rule">{task.instruction}</p>
 {feedback?<section className="context-feedback"><strong role="status">{feedback.attempt.correct?'Fits this goal.':'A different meaning.'}</strong><p>Your reply:</p><CopyText as="strong" text={feedback.feedback.reply.de} label="Copy submitted reply" onCopy={onCopy}/><p className="sentences-translation">{feedback.feedback.reply.en}</p><p>{feedback.feedback.explanation}</p><details><summary>{feedback.attempt.correct?'Other fitting replies':'Replies that fit'}</summary>{feedback.feedback.alternatives.filter(reply=>reply.id!==feedback.feedback.reply.id).map(reply=><section className="context-alternative" key={reply.id}><CopyText as="strong" text={reply.de} label="Copy fitting reply" onCopy={onCopy}/><p className="sentences-translation">{reply.en}</p></section>)}</details><p className="sentences-context">Next review: {new Date(grammarReviewState(progress,task.key).due).toLocaleString()}</p><button type="button" className="primary-button" onClick={next}>{index+1===queue.length?'Finish session':'Next question'}</button></section>:<form onSubmit={event=>{event.preventDefault();void submit()}}><div className="expressions-replies" role="group" aria-label="Your reply">{task.choices.map(choice=><button type="button" disabled={busy} key={choice.value} aria-pressed={answer===choice.value} onClick={()=>setAnswer(choice.value)}><span lang="de">{choice.label}</span>{english&&<span className="context-choice-translation">{scenario.replies.find(reply=>reply.id===choice.value)!.en}</span>}</button>)}</div>{error&&<p role="alert">{error}</p>}<button type="submit" className="primary-button" disabled={busy||!answer}>{busy?'Saving…':'Check reply'}</button><div className="sentences-toggle"><span id="context-english-label">Show English</span><button type="button" role="switch" className="app-toggle" aria-labelledby="context-english-label" disabled={busy} aria-checked={english} onClick={()=>{setEnglish(value=>!value);setAssisted(true)}}><span aria-hidden="true"/></button></div></form>}
 </article></div><button type="button" className="quiet-button" disabled={busy} onClick={end}>End practice</button></>
}
