import {limitRevisionSession,type GrammarRevisionRequest} from './grammarRevisionSettings'
import type {FeedbackRenderer} from './peerFeedback'
import {useEffect,useMemo,useRef,useState} from 'react'
import type {GrammarAttempt,GrammarProgress,GrammarSkill} from './grammarProgress.mjs'
import {readGrammarProgress} from './grammarJournalStorage'
import {grammarAvailability,grammarReviewState,makeGrammarSession} from './grammarScheduling.mjs'
import {grammarOverview} from './grammarOverview'
import {sentenceTasks,sentenceTaskIdentity,sentenceTaskAnswer,gradeSentenceTask,decodeSentenceConstruction,type SentenceTask,type SentenceFamily} from './sentenceTasks'
import {SentenceAnswer} from './SentenceAnswer'
import {initialSentenceDraft,sentenceDraftResponse,sentenceConstructionText,type SentenceDraft} from './sentenceAnswerDraft'
import {SentenceRepair} from './SentenceRepair'
import type {SentenceSubmission,commitSentenceAnswer} from './sentenceStorage'
import {CopyText} from './CopyText'
export type SentencePracticeProps={progress:GrammarProgress;onSubmit:(submission:SentenceSubmission)=>ReturnType<typeof commitSentenceAnswer>;onRepair:(attempt:GrammarAttempt)=>Promise<void>;onAnswered:(id:string)=>void;onContinue:()=>void;onCopy:(text:string)=>void;revision?:GrammarRevisionRequest;onBusyChange?:(busy:boolean)=>void;renderFeedbackShare?:FeedbackRenderer}
const families:{value:SentenceFamily|null;label:string;detail:string}[]=[{value:null,label:'Mixed practice',detail:'Combine statements, questions and verb changes.'},{value:'statement',label:'Statements',detail:'Keep the finite verb after one complete unit.'},{value:'yes-no',label:'Yes/no questions',detail:'Begin with the finite verb.'},{value:'w-question',label:'Information questions',detail:'Ask about a specified part of the sentence.'},{value:'subject-change',label:'Change the subject',detail:'Match the finite verb to a new subject.'},{value:'separable',label:'Verb brackets',detail:'Place the finite verb and separated prefix.'}]
export function SentencePractice({progress,onSubmit,onRepair,onAnswered,onContinue,onCopy,onBusyChange,renderFeedbackShare,revision}:SentencePracticeProps){
 const [transfer,setTransfer]=useState(false)
 const [format,setFormat]=useState<'construction'|'production'>(revision?.skill==='sentence-production'?'production':'construction'),[family,setFamily]=useState<SentenceFamily|null>(null),[focus,setFocus]=useState<GrammarSkill|null>(revision?.skill??null)
 const [queue,setQueue]=useState<SentenceTask[]|null>(null),[index,setIndex]=useState(0),[draft,setDraft]=useState<SentenceDraft>({order:[],form:'',text:''})
 const [feedback,setFeedback]=useState<Awaited<ReturnType<typeof commitSentenceAnswer>>|null>(null),[assisted,setAssisted]=useState(false),[example,setExample]=useState(false),[message,setMessage]=useState(''),[error,setError]=useState(''),[busy,setBusy]=useState(false),[repair,setRepair]=useState(false),[repaired,setRepaired]=useState(false),[results,setResults]=useState<GrammarAttempt[]>([]),[now,setNow]=useState(Date.now)
 const pending=useRef<SentenceSubmission|null>(null),operation=useRef(false),heading=useRef<HTMLHeadingElement>(null)
 const pool=useMemo(()=>sentenceTasks().filter(task=>task.format===format&&!!task.transfer===transfer&&(!family||task.family===family)).map(task=>({...task,...sentenceTaskIdentity(task)})),[format,family,transfer])
 const scoped=pool.filter(task=>!focus||task.skill===focus),overview=useMemo(()=>grammarOverview(pool,progress,now),[pool,progress,now]),availability=grammarAvailability(scoped,progress,now)
 useEffect(()=>{onBusyChange?.(busy);return()=>onBusyChange?.(false)},[busy,onBusyChange])
 const task=queue?.[index]
 useEffect(()=>{const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer)},[])
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[task?.key,feedback?.attempt.id])
 const reset=(nextTask?:SentenceTask)=>{setDraft(nextTask?initialSentenceDraft(nextTask):{order:[],form:'',text:''});setFeedback(null);setAssisted(false);setExample(false);setMessage('');setError('');setRepair(false);setRepaired(false);pending.current=null}
 const start=(ahead=false)=>{try{const session=limitRevisionSession(makeGrammarSession(scoped,readGrammarProgress(),Date.now(),ahead),revision);if(!session.length){setNow(Date.now());return}setQueue(session);setIndex(0);setResults([]);reset(session[0])}catch(failure){setError(failure instanceof Error?failure.message:'Saved grammar history could not be read.')}}
 const end=()=>{setQueue(null);reset();onContinue()}
 const next=()=>{reset(queue?.[index+1]);setIndex(value=>value+1);onContinue()}
 const submit=async()=>{
  if(!task||feedback||operation.current)return
  const response=sentenceDraftResponse(task,draft),grade=gradeSentenceTask(task.key,response)
  if(!grade||grade.status==='invalid'||grade.status==='unreviewed'){setMessage(grade&&'message'in grade?grade.message:'Complete your answer.');return}
  operation.current=true;setBusy(true);setError('');setMessage('')
  try{
   if(!pending.current||pending.current.key!==task.key||pending.current.response!==response||pending.current.assisted!==assisted)pending.current={id:crypto.randomUUID(),key:task.key,at:new Date().toISOString(),response,assisted}
   const result=await onSubmit(pending.current);setFeedback(result);setResults(previous=>[...previous,result.attempt]);onAnswered(task.key)
  }catch(failure){setError(failure instanceof Error?failure.message:'Your answer could not be saved. Try again.')}
  finally{operation.current=false;setBusy(false)}
 }
 if(!queue)return <div className="sentence-practice-setup">
 <div className="sentences-options" role="group" aria-label="Practice examples"><button type="button" aria-pressed={!transfer} onClick={()=>{setTransfer(false);setFocus(null)}}><strong>Core examples</strong><span>Practise the patterns from exploration.</span></button><button type="button" aria-pressed={transfer} onClick={()=>{setTransfer(true);setFocus(null)}}><strong>More contexts</strong><span>Use the patterns with different sentences.</span></button></div>
 <div className="sentences-options" role="group" aria-label="Answer format">{(['construction','production'] as const).map(value=><button type="button" key={value} aria-pressed={format===value} onClick={()=>{setFormat(value);setFocus(null)}}><strong>{value==='construction'?'Move units':'Write sentences'}</strong><span>{value==='construction'?'Arrange complete phrases.':'Type the complete transformed sentence.'}</span></button>)}</div>
 <div className="sentences-options" role="group" aria-label="Sentence practice mode">{families.map(choice=><button type="button" key={choice.value??'mixed'} aria-pressed={family===choice.value} onClick={()=>{setFamily(choice.value);setFocus(null)}}><strong>{choice.label}</strong><span>{choice.detail}</span></button>)}</div>
 <p>{availability.due} due · {availability.unseen} new</p>{availability.nextDue!==null&&<p>Next review: {new Date(availability.nextDue).toLocaleString()}</p>}
 {focus&&<button type="button" className="quiet-button" onClick={()=>setFocus(null)}>Clear focus</button>}
 {error&&<p role="alert">{error}</p>}<button type="button" className="primary-button" disabled={!availability.due&&!availability.unseen} onClick={()=>start()}>Start practice</button>
 {!availability.due&&!availability.unseen&&availability.total>0&&<button type="button" className="quiet-button" onClick={()=>start(true)}>Practise ahead</button>}
 {overview.groups.some(group=>group.independentCorrect+group.independentMissed+group.assistedCorrect+group.assistedMissed>0)&&<details className="sentence-results"><summary>Practice results</summary>{overview.groups.map(group=><section key={group.skill}><h3>{group.label}</h3><p>{group.independentCorrect} correct without help · {group.independentMissed} to revisit · {group.assistedCorrect} correct with help · {group.assistedMissed} to revisit with help · {group.repairs} guided corrections</p>{group.suggested&&<><p>{group.recentMisses} misses in your last {group.recentCount} answers without help.</p><button type="button" className="quiet-button" onClick={()=>setFocus(group.skill)}>Focus on {group.label.toLowerCase()}</button></>}</section>)}</details>}
 </div>
 if(!task)return <div className="sentence-results"><h2 ref={heading} tabIndex={-1}>Session complete</h2><p>{results.filter(a=>a.correct&&!a.assisted).length} correct without help · {results.filter(a=>a.correct&&a.assisted).length} correct with help · {results.filter(a=>!a.correct).length} to revisit</p><button type="button" className="primary-button" onClick={end}>Choose practice</button></div>
 const answer=sentenceTaskAnswer(task.key)!,submitted=feedback&&decodeSentenceConstruction(task.key,feedback.attempt.response)
 return <><div className="deck-shell deck-shell-expanded sentences-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/><article className="flashcard sentences-card sentence-practice-card">
 <div className="card-header"><span className="tag">Sentence</span><span className="progress">{index+1}/{queue.length}</span></div>
 <p className="sentences-rule">{task.instruction}</p><h2 ref={heading} tabIndex={-1} lang="de">{task.source}</h2><p className="sentences-translation">{task.meaning}</p>{task.context&&<p className="sentences-context">{task.context}</p>}
 {feedback?<div className="sentence-feedback"><strong role="status">{feedback.attempt.correct?'Correct.':'Not quite yet.'}</strong><p className="sentence-submitted">Your answer: <span lang="de">{submitted?sentenceConstructionText(task,submitted,answer.de.endsWith('?')?'?':'.'):feedback.attempt.response}</span></p><CopyText as="strong" text={answer.de} label="Copy checked sentence" onCopy={onCopy}>{answer.de}</CopyText><p>{answer.en}</p>
 {renderFeedbackShare?.({context:task.instruction+' Source: '+task.source,answer:(submitted?sentenceConstructionText(task,submitted,answer.de.endsWith('?')?'?':'.'):feedback.attempt.response)??feedback.attempt.response})}{!feedback.attempt.correct&&!repair&&!repaired&&<button type="button" className="quiet-button" onClick={()=>setRepair(true)}>Work through it</button>}{repair&&!repaired&&<SentenceRepair source={feedback.attempt} onSave={async attempt=>{setBusy(true);try{await onRepair(attempt)}finally{setBusy(false)}}} onDone={()=>{setRepaired(true);setRepair(false)}}/>}{repaired&&<p role="status">Correction saved.</p>}
 <p className="sentences-context">Next review: {new Date(grammarReviewState(progress,task.key).due).toLocaleString()}</p><button type="button" className="primary-button" disabled={busy} onClick={next}>{index+1===queue.length?'Finish session':'Next question'}</button></div>:<form onSubmit={event=>{event.preventDefault();void submit()}}><SentenceAnswer task={task} value={draft} onChange={setDraft} disabled={busy}/>{message&&<><p role="status">{message}</p>{task.format==='production'&&renderFeedbackShare?.({context:task.instruction+' Source: '+task.source,answer:draft.text})}</>}{error&&<p role="alert">{error}</p>}<button type="submit" className="primary-button" disabled={busy}>{busy?'Saving…':'Check answer'}</button><button type="button" className="quiet-button" disabled={busy} onClick={()=>{setAssisted(true);setExample(true)}}>Show example</button>{example&&<section aria-label="Sentence help"><p lang="de">{answer.de}</p><p>{answer.en}</p></section>}</form>}
 </article></div><button type="button" className="quiet-button" disabled={busy} onClick={end}>End practice</button></>
}
