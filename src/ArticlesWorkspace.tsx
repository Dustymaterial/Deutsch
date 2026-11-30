import { useEffect, useMemo, useRef, useState } from 'react'
import type { Card } from './deckImport'
import { articlePool, correctArticleAnswer, genderName, makeArticleSession, type ArticleTask, type ArticleTrack } from './articleCurriculum'
import { articleReviewState, type ArticleAttempt, type ArticleProgress } from './articleProgress.mjs'
import { NounPlural } from './NounPlural'
import { WordAudio } from './WordAudio'
import './ArticlesWorkspace.css'
const tracks: { value: ArticleTrack; label: string; detail: string }[] = [
  {value:'gender',label:'Noun gender',detail:'Recall der, die or das for each noun.'},
  {value:'case',label:'Sentence roles',detail:'Distinguish Nominativ and Akkusativ.'},
  {value:'reference',label:'Definite or indefinite',detail:'Introduce a noun or refer to an identified one.'},
  {value:'form',label:'Articles in sentences',detail:'Use der, den, ein, einen, eine and das in context.'},
  {value:'mixed',label:'Mixed practice',detail:'Combine the skills across different questions.'},
]
function Reference({ onHelp }: {onHelp?:()=>void}) {
 return <details className="articles-reference" onToggle={event=>{if(event.currentTarget.open)onHelp?.()}}><summary>Article reference</summary>
  <div className="articles-table-wrap"><table><caption>Nominativ → Akkusativ</caption><thead><tr><th>Gender / number</th><th>Definite</th><th>Indefinite</th></tr></thead><tbody>
   <tr><th>Masculine</th><td>der → den</td><td>ein → einen</td></tr><tr><th>Feminine</th><td>die → die</td><td>eine → eine</td></tr><tr><th>Neuter</th><td>das → das</td><td>ein → ein</td></tr><tr><th>Plural</th><td>die → die</td><td>No article</td></tr>
  </tbody></table></div>
  <p>Nominativ marks the subject and can follow sein to identify it. Many verbs, including sehen and brauchen, take an Akkusativ object. Word order alone does not identify case.</p>
  <p>Definite articles identify a noun in context. Indefinite articles introduce an unidentified member of a group. Ein has no ordinary plural form.</p>
  <p>These patterns cover Nominativ and Akkusativ. Dativ and other uses need additional forms.</p>
 </details>
}
export default function ArticlesWorkspace({cards,progress,onSave,onClose,onAnswered,onContinue}:{
 cards:Card[];progress:ArticleProgress;onSave:(attempt:ArticleAttempt)=>Promise<void>;onClose:()=>void;onAnswered:(id:string)=>void;onContinue:()=>void
}) {
 const [beginner,setBeginner]=useState(false)
 const [track,setTrack]=useState<ArticleTrack>('gender')
 const [queue,setQueue]=useState<ArticleTask[]|null>(null)
 const [position,setPosition]=useState(0)
 const [answer,setAnswer]=useState('')
 const [assisted,setAssisted]=useState(false)
 const [feedback,setFeedback]=useState<ArticleAttempt|null>(null)
 const [results,setResults]=useState<ArticleAttempt[]>([])
 const [busy,setBusy]=useState(false)
 const [error,setError]=useState<string|null>(null)
 const [complete,setComplete]=useState(false)
 const input=useRef<HTMLInputElement>(null)
 const heading=useRef<HTMLHeadingElement>(null)
 const operation=useRef(false)
 const attemptId=useRef<string|null>(null)
 const feedbackNode=useRef<HTMLDivElement>(null)
 const promptHeading=useRef<HTMLHeadingElement>(null)
 const lessons:Record<ArticleTrack,string>={
  gender:'Learn the noun and article together: der Schlüssel. Gender belongs to the noun; its article form can change with case.',
  case:'Die Frau liest: die Frau is the nominative subject. Ich sehe die Frau: die Frau is an accusative object. The unchanged article does not mean the role is unchanged.',
  reference:'Da ist ein Hund. Der Hund schläft. Ein introduces a dog; der refers to that same, now identified dog.',
  form:'Der Hund schläft. Ich sehe den Hund. Masculine singular changes der to den and ein to einen. Feminine, neuter and plural forms stay the same between these two cases.',
  mixed:'Combine noun gender, number, sentence role and article family. Ask for help whenever you need a reminder.',
 }
 const pool=useMemo(()=>articlePool(cards,beginner,track),[cards,beginner,track])
 const task=queue?.[position]
 const identity=task?.key
 const progressStats=useMemo(()=>({unaided:progress.attempts.filter(a=>a.correct&&!a.assisted).length,assisted:progress.attempts.filter(a=>a.assisted).length,attempts:progress.attempts.length}),[progress])
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[])
 useEffect(()=>{if(feedback)feedbackNode.current?.focus({preventScroll:true});else if(identity)promptHeading.current?.focus({preventScroll:true})},[identity,feedback])
 const start=(ahead=false)=>{
  const next=makeArticleSession(pool,progress,Date.now(),ahead)
  if(!next.length){setError(pool.length?'No article reviews are due. You can practise ahead.':'No active nouns with a consistent recorded article are available. Enable the beginner set or add a noun.');return}
  setQueue(next);setPosition(0);setResults([]);setComplete(false);setFeedback(null);setAnswer('');setAssisted(false);setError(null);attemptId.current=null
 }
 const submit=async(value=answer,help=assisted)=>{
  if(!task||feedback||!value.trim()||operation.current)return
  if(!['case','form','reference'].includes(task.skill)&&!pool.some(entry=>entry.key===task.key)){setError('This noun changed or was archived. Return to Articles to start a new session.');return}
  operation.current=true;setBusy(true);setError(null)
  attemptId.current??=crypto.randomUUID()
  const attempt:ArticleAttempt={id:attemptId.current,key:task.key,nounId:task.nounId,skill:task.skill,at:new Date().toISOString(),correct:correctArticleAnswer(task,value),assisted:help,response:value.trim()}
  try{await onSave(attempt);setFeedback(attempt);setResults(current=>[...current,attempt]);onAnswered(task.nounId)}
  catch(failure){setError(failure instanceof Error?failure.message:'Article progress could not be saved. Try again.')}
  finally{operation.current=false;setBusy(false)}
 }
 const next=()=>{
  onContinue()
  if(position+1>=(queue?.length??0)){setComplete(true);heading.current?.focus({preventScroll:true});return}
  setPosition(value=>value+1);setAnswer('');setAssisted(false);setFeedback(null);setError(null);attemptId.current=null
 }
 const reset=()=>{onContinue();setQueue(null);setFeedback(null);setComplete(false);setError(null);setAnswer('')}
 const selections=task?.skill==='gender'?['der','die','das']:task?.skill==='case'?['Nominativ','Akkusativ']:task?.skill==='reference'?['definite','indefinite']:['der','die','das','den','ein','eine','einen','—']
 return <section className="articles-workspace" aria-label="Articles practice">
  <div className="articles-heading"><h1 ref={heading} tabIndex={-1}>Articles</h1><button type="button" className="quiet-button" disabled={busy} onClick={onClose}>Back to study</button></div>
  {!queue?<>
   <p className="articles-intro">Recall noun gender and use articles in sentences.</p>
   <nav className="articles-topics" aria-label="Article practice topic">{tracks.map(item=><button type="button" key={item.value} aria-pressed={track===item.value} onClick={()=>{setTrack(item.value);setError(null)}}><strong>{item.label}</strong><span>{item.detail}</span></button>)}</nav>
   <div className="articles-lesson"><h2>{tracks.find(item=>item.value===track)?.label}</h2><p>{lessons[track]}</p></div>
   <div className="articles-setup"><div className="articles-beginner-toggle">
    <span id="articles-beginner-label">Include six beginner nouns in gender recall</span>
    <button className="app-toggle" type="button" role="switch" aria-labelledby="articles-beginner-label" aria-checked={beginner} onClick={()=>setBeginner(value=>!value)}>
     <span aria-hidden="true" />
    </button>
   </div>
    <p>{cards.filter(card=>card.status==='active'&&card.category==='noun').length} active nouns in this study set. Sentence exercises use curated examples.</p>
    <Reference/>
    {error&&<p role="alert">{error}</p>}
    <button type="button" className="primary-button" onClick={()=>start()}>Start practice</button>
    <button type="button" className="quiet-button" onClick={()=>start(true)}>Practise ahead</button>
    {progressStats.attempts>0&&<p className="articles-statistics">{progressStats.attempts} attempts · {progressStats.unaided} correct without help · {progressStats.assisted} with help</p>}
   </div>
  </>:complete?<div className="articles-summary">
   <h2>Session complete</h2><p>{results.filter(a=>a.correct&&!a.assisted).length} correct without help · {results.filter(a=>a.correct&&a.assisted).length} correct with help · {results.filter(a=>!a.correct).length} to revisit</p>
   <button type="button" className="primary-button" onClick={reset}>Choose practice</button>
  </div>:task?<>
   <div className="deck-shell deck-shell-expanded articles-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
    <article className="flashcard articles-card" key={task.key}>
     <div className="card-header"><span className="tag">{task.skill==='gender'?'Noun':task.skill==='case'?'Case':task.skill==='reference'?'Reference':'Article'}</span><span className="progress">{position+1}/{queue.length}</span></div>
     <p className="articles-instruction">{task.skill==='gender'?'Recall the noun’s article':task.skill==='case'?`Which case does ${task.word} take?`:task.skill==='form'?`Use ${task.family==='definite'?'the definite':'an indefinite'} article`:'Choose the article family'}</p>
     <h2 ref={promptHeading} tabIndex={-1} className={`articles-prompt${task.skill==='reference'?' articles-context':''}`}>{task.prompt}</h2>
     {task.skill==='gender'&&<p className="articles-meaning">{task.meaning}</p>}
     {feedback?<div ref={feedbackNode} className="articles-feedback" data-correct={feedback.correct} role="status" tabIndex={-1}>
      <strong>{feedback.correct?'Correct':'Take another look'}</strong>
      <p className="articles-answer">{task.skill==='gender'?`${task.expected} ${task.word}`:task.sentence??task.expected}</p>
      <p>{task.explanation}</p>
      {task.translation&&<p lang="en">{task.translation}</p>}
      <p className="articles-submitted">Your answer: {feedback.response}{feedback.assisted?' · with help':''}</p>
      {task.skill==='gender'&&task.card&&<><NounPlural card={task.card}/><p lang="de">{task.card.example}</p>{task.card.translation&&<p>{task.card.translation}</p>}<WordAudio card={task.card}/></>}
      {task.skill==='gender'&&!task.card&&task.plural&&<p>Plural: {task.plural}</p>}
      <p className="articles-due">Next article review: {new Date(articleReviewState(progress,task.key).due).toLocaleString()}</p>
      <button type="button" className="primary-button" onClick={next}>{position+1===queue.length?'Finish session':'Next question'}</button>
     </div>:<form onSubmit={event=>{event.preventDefault();void submit()}}>
      <label htmlFor="article-answer" className="articles-input-label">{task.skill==='case'?'Nominativ or Akkusativ':task.skill==='reference'?'Definite or indefinite':task.skill==='form'?'Article, or - for none':'Article'}</label>
      <input id="article-answer" ref={input} value={answer} onChange={event=>setAnswer(event.target.value)} maxLength={60} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" disabled={busy}/>
      {error&&<p role="alert">{error}</p>}
      <button type="submit" className="primary-button" disabled={busy||!answer.trim()}>{busy?'Saving…':'Check answer'}</button>
      {!assisted?<button type="button" className="quiet-button" disabled={busy} onClick={()=>setAssisted(true)}>Show help</button>:<div className="articles-help">
       {task.gender&&<p>Base form: {task.gender} {task.word} · {genderName(task.gender)}</p>}
       {task.skill==='form'&&<p>Case: {task.grammaticalCase}</p>}
       <div className="articles-choices" role="group" aria-label="Guided answers">{selections?.map(value=><button type="button" key={value} disabled={busy} onClick={()=>{setAnswer(value);void submit(value,true)}}>{value==='—'?'No article':value}</button>)}</div>
       <Reference/>
      </div>}
     </form>}
    </article>
   </div>
   <button type="button" className="quiet-button" disabled={busy} onClick={reset}>End practice</button>
  </>:null}
 </section>
}
