import {useEffect,useRef,useState} from 'react'
import {MenuSelect} from './MenuSelect'
import {grammarRevisionSuggestions,type GrammarRevisionRequest} from './grammarRevision'
import type {GrammarProgress} from './grammarProgress.mjs'
import './SentencesWorkspace.css'
export default function GrammarRevisionWorkspace({progress,onClose,onChoose}:{progress:GrammarProgress;onClose:()=>void;onChoose:(workspace:'verbs'|'sentences'|'expressions',request:GrammarRevisionRequest)=>void}){
 const [limit,setLimit]=useState<'3'|'5'|'8'>('3'),[now,setNow]=useState(Date.now),heading=useRef<HTMLHeadingElement>(null)
 useEffect(()=>{heading.current?.focus({preventScroll:true});const timer=setInterval(()=>setNow(Date.now()),30000);return()=>clearInterval(timer)},[])
 const suggestions=grammarRevisionSuggestions(progress,now)
 return <section className="sentences-workspace" aria-label="Grammar revision"><div className="sentences-heading"><h1 ref={heading} tabIndex={-1}>Grammar revision</h1><button type="button" className="quiet-button" onClick={onClose}>Back to study</button></div><div className="sentences-select"><p>Session limit</p><MenuSelect ariaLabel="Revision session length" value={limit} options={[{value:'3',label:'Up to 3 questions'},{value:'5',label:'Up to 5 questions'},{value:'8',label:'Up to 8 questions'}]} onChange={setLimit}/></div>{!suggestions.length&&<p role="status">No suggestions yet.</p>}{suggestions.map(suggestion=><div className="deck-shell deck-shell-expanded sentences-deck" key={suggestion.skill}><article className="flashcard sentences-card"><div className="card-header"><span className="tag">Revision</span></div><h2>{suggestion.label}</h2><p>{suggestion.misses} of {suggestion.recentCount} recent unaided answers to revisit across {suggestion.contexts} contexts.</p><p>{suggestion.due} due · {suggestion.unseen} new</p><button type="button" className="primary-button" onClick={()=>onChoose(suggestion.workspace,{skill:suggestion.skill,limit:Number(limit) as 3|5|8})}>Choose this focus</button></article></div>)}</section>
}
