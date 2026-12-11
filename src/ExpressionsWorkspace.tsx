import {CapitalizationExplorer} from './CapitalizationExplorer'
import {useEffect,useRef,useState} from 'react'
import {TimingChoices,TimingTimeline} from './TimingTimeline'
import {MenuSelect} from './MenuSelect'
import {CopyText} from './CopyText'
import {dialogueScenarioOptions,dialogueScenario} from './dialogueScenarios'
import {ContextPhrasePractice,type ContextPhraseProps} from './ContextPhrasePractice'
import {ContextPractice,type ContextPracticeProps} from './ContextPractice'
import './SentencesWorkspace.css'
import './ExpressionsWorkspace.css'
const sourceLabel=(source:string)=>source.includes('konjunktiv-1-oder-2')?'Duden: Konjunktiv':source.includes('/konjugation/haben')?'Duden: haben forms':source.includes('schon_bereits')?'Duden: schon':source.includes('noch_nun')?'Duden: noch':source.endsWith('/immer_noch')?'Duden: immer noch':source.includes('/konjugation/sein')?'Duden: sein':source.endsWith('/essen')?'Duden: essen':source.includes('gfds.de')?'GfdS: möchten and mögen':source.includes('haben_Vollverb')?'Duden: haben':source.includes('moegen')?'Duden: mögen':source.includes('gebrauchen')?'Duden: brauchen':source.includes('wiederholen')?'Duden: wiederholen':source.includes('Hofliche-Aufforderungen')?'Duden: requests':new URL(source).hostname
export default function ExpressionsWorkspace({onClose,onCopy,...practice}:ContextPracticeProps&Pick<ContextPhraseProps,'onPhraseSubmit'|'renderFeedbackShare'>&{onClose:()=>void}){
 const [view,setView]=useState<'explore'|'practice'|'complete'|'reference'>(practice.revision?(practice.revision.skill==='context-intent'?'practice':'complete'):'explore'),[locked,setLocked]=useState(false)
 const [scenarioId,setScenarioId]=useState('dialogue:v1:first-meeting'),[selected,setSelected]=useState<Record<string,string>>({}),[english,setEnglish]=useState(false)
 const heading=useRef<HTMLHeadingElement>(null),scenario=dialogueScenario(scenarioId)!,reply=scenario.replies.find(item=>item.id===selected[scenarioId])
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[])
 return <section className="sentences-workspace expressions-workspace" aria-label="Expressions">
  <div className="sentences-heading"><h1 ref={heading} tabIndex={-1}>Expressions</h1><button type="button" className="quiet-button" disabled={locked} onClick={onClose}>Back to study</button></div>
  <div className="sentences-options" role="group" aria-label="Expression workspace view"><button type="button" disabled={locked} aria-pressed={view==='explore'} onClick={()=>setView('explore')}><strong>Explore replies</strong><span>Compare what different replies mean.</span></button><button type="button" disabled={locked} aria-pressed={view==='practice'} onClick={()=>setView('practice')}><strong>Practice</strong><span>Choose a reply for the situation.</span></button><button type="button" disabled={locked} aria-pressed={view==='complete'} onClick={()=>setView('complete')}><strong>Complete a reply</strong><span>Write the missing words in context.</span></button><button type="button" disabled={locked} aria-pressed={view==='reference'} onClick={()=>setView('reference')}><strong>Words and reference</strong><span>Compare capitalization and pronouns.</span></button></div>
  {view==='reference'?<CapitalizationExplorer/>:view==='complete'?<ContextPhrasePractice {...practice} onCopy={onCopy} onBusyChange={setLocked}/>:view==='practice'?<ContextPractice {...practice} onCopy={onCopy} onBusyChange={setLocked}/>:<>
  <div className="sentences-select"><MenuSelect ariaLabel="Dialogue situation" value={scenarioId} options={dialogueScenarioOptions()} onChange={setScenarioId}/></div>
  <TimingChoices scenarioId={scenarioId} onChange={setScenarioId}/>
  <p className="sentences-visually-hidden" role="status">Showing {scenario.title}</p>
  <div className="deck-shell deck-shell-expanded sentences-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard sentences-card expressions-card">
    <div className="card-header"><span className="tag">Dialogue</span></div>
    <p className="sentences-context">{scenario.situation}</p>
    {scenario.turns.map((turn,index)=><section className="expressions-turn" key={index} aria-label={scenario.roles.find(role=>role.id===turn.speaker)!.label}><p className="expressions-speaker">{scenario.roles.find(role=>role.id===turn.speaker)!.label}</p><CopyText as="h2" text={turn.de} label="Copy dialogue sentence" onCopy={onCopy}/>{english&&<p className="sentences-translation">{turn.en}</p>}</section>)}
    <TimingTimeline scenarioId={scenarioId}/>
    <p className="sentences-rule">{scenario.target.instruction}</p>
    <div className="expressions-replies" role="group" aria-label="Explore a reply">{scenario.replies.map(item=><button type="button" key={item.id} aria-pressed={item.id===reply?.id} lang="de" onClick={()=>setSelected(previous=>({...previous,[scenarioId]:item.id}))}>{item.de}</button>)}</div>
    {reply&&<section className="expressions-response" aria-label="Reply meaning"><p role="status"><strong>{reply.intent===scenario.target.intent?'Fits this goal':'A different meaning'}</strong></p><CopyText as="strong" text={reply.de} label="Copy reply" onCopy={onCopy}/>{english&&<p className="sentences-translation">{reply.en}</p>}<p>{reply.note}</p></section>}
    <div className="sentences-toggle"><span id="expression-english-label">Show English</span><button type="button" role="switch" className="app-toggle" aria-labelledby="expression-english-label" aria-checked={english} onClick={()=>setEnglish(value=>!value)}><span aria-hidden="true"/></button></div>
    {scenario.sources.length>0&&<details className="expressions-sources"><summary>Language sources</summary><ul>{scenario.sources.map(source=><li key={source}><a href={source} target="_blank" rel="noreferrer">{sourceLabel(source)}</a></li>)}</ul></details>}
   </article>
  </div>
  </>}
 </section>
}
