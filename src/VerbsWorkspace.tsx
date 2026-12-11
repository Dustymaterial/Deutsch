import {VerbPractice,type VerbPracticeProps} from './VerbPractice'
import {useEffect,useRef,useState} from 'react'
import {verbReference} from './verbReference'
import {verbPronouns} from './verbSubjects'
import {VerbExplorer} from './VerbExplorer'
import './VerbsWorkspace.css'
export default function VerbsWorkspace({onClose,...practice}:VerbPracticeProps&{onClose:()=>void}) {
 const [view,setView]=useState<'explore'|'compare'|'named'|'reference'|'practice'>(practice.revision?'practice':'explore')
 const [verbId,setVerbId]=useState('schlafen')
 const heading=useRef<HTMLHeadingElement>(null)
 const verb=verbReference.find(item=>item.id===verbId)!
 useEffect(()=>{heading.current?.focus({preventScroll:true})},[])
 return <section className="verbs-workspace" aria-label="Verbs">
  <div className="verbs-heading"><h1 ref={heading} tabIndex={-1}>Verbs</h1><button type="button" className="quiet-button" onClick={onClose}>Back to study</button></div>
  <div className="verbs-options" role="group" aria-label="Verb workspace view">
   <button type="button" aria-pressed={view==='explore'} onClick={()=>setView('explore')}><strong>Explore subjects</strong><span>Change the subject and compare sentences.</span></button>
   <button type="button" aria-pressed={view==='compare'} onClick={()=>setView('compare')}><strong>Compare patterns</strong><span>Compare regular endings with stem changes.</span></button>
   <button type="button" aria-pressed={view==='named'} onClick={()=>setView('named')}><strong>Names and groups</strong><span>Connect a subject with its pronoun and verb.</span></button>
   <button type="button" aria-pressed={view==='reference'} onClick={()=>setView('reference')}><strong>Verb reference</strong><span>Check the forms of one verb.</span></button>
   <button type="button" aria-pressed={view==='practice'} onClick={()=>setView('practice')}><strong>Practice</strong><span>Recall subjects and write verb forms.</span></button>
  </div>
  {view==='practice'?<VerbPractice {...practice}/>:view!=='reference'?<VerbExplorer comparison={view==='compare'} named={view==='named'}/>:<>
  <div className="verbs-options" role="group" aria-label="Choose a verb">{verbReference.map(item=><button type="button" key={item.id} aria-pressed={verbId===item.id} onClick={()=>setVerbId(item.id)}><strong lang="de">{item.infinitive}</strong><span>{item.meaning}</span></button>)}</div>
  <p role="status" className="verbs-visually-hidden">Showing {verb.infinitive}</p>
  <div className="deck-shell deck-shell-expanded verbs-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard verbs-card">
    <div className="card-header"><span className="tag">Present</span></div>
    <h2 lang="de">{verb.infinitive}</h2><p className="verbs-meaning">{verb.meaning}</p>
    <table className="verbs-reference"><caption className="verbs-visually-hidden">Present indicative of {verb.infinitive}</caption><thead><tr><th scope="col">Subject</th><th scope="col">Form</th></tr></thead>
     <tbody>{verbPronouns.map(subject=><tr key={subject.id}><th scope="row" lang="de">{subject.label}</th><td lang="de">{verb.present[subject.agreement]}</td></tr>)}</tbody>
    </table>
    <a className="verbs-source" href={verb.sources[0]} target="_blank" rel="noreferrer">Duden reference</a>
   </article>
  </div>
  </>}
 </section>
}
