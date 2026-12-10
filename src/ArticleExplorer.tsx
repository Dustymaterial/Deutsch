import {explorationPractice} from './articleExplorationPractice'
import type {ArticleTask} from './articleCurriculum'
import {ArticleContrast} from './ArticleContrast'
import {articleRelationships,type SentenceRole} from './articleRelationships'
import {useState} from 'react'
import {MenuSelect} from './MenuSelect'
import {articleExplorationNouns,articleScenario,articleExplorationContrast,type ExplorationCase,type ExplorationFamily,type ExplorationNumber} from './articleExploration'
const nouns=articleExplorationNouns()
const nounOptions=nouns.map(noun=>({value:noun.id,label:`${noun.word} · ${noun.meaning}`}))
export type ArticleExploreSelection={nounId:string;grammaticalCase:ExplorationCase;family:ExplorationFamily;number:ExplorationNumber}
export function ArticleExplorer({onPractice,initial}:{onPractice:(task:ArticleTask,selection:ArticleExploreSelection)=>void;initial?:ArticleExploreSelection}){
 const [nounId,setNounId]=useState(initial?.nounId??'hund'),[grammaticalCase,setCase]=useState<ExplorationCase>(initial?.grammaticalCase??'Nominativ')
 const [family,setFamily]=useState<ExplorationFamily>(initial?.family??'definite')
 const [number,setNumber]=useState<ExplorationNumber>(initial?.number??'singular'),[comparing,setComparing]=useState(false)
 const scenario=articleScenario(nounId,grammaticalCase,family,0,number)
 const dativeAvailable=!!articleScenario(nounId,'Dativ',family,0,number)
 const contrast=articleExplorationContrast(nounId,family,number,grammaticalCase==='Dativ')
 const practice=explorationPractice(nounId,grammaticalCase,family,number)
 const relationships=articleRelationships(nounId,grammaticalCase,family,0,number)
 const [selectedRole,setSelectedRole]=useState<SentenceRole|'target'>('target')
 const activeRole=relationships?.roles.some(role=>role.role===selectedRole)?selectedRole:relationships?.targetRole
 const active=relationships?.roles.find(role=>role.role===activeRole)
 return <section className="article-explorer" aria-label="Explore cases">
  <div className="articles-select article-explorer-select"><span>Noun</span><MenuSelect ariaLabel="Exploration noun" value={nounId} options={nounOptions} onChange={setNounId}/></div>
  <div className="articles-select article-explorer-select"><span>Number</span><MenuSelect ariaLabel="Exploration number" value={number} options={[{value:'singular',label:'Singular'},{value:'plural',label:'Plural'}]} onChange={value=>setNumber(value as ExplorationNumber)}/></div>
  <div className="articles-topics" role="group" aria-label="Choose reference">
   <button type="button" aria-pressed={family==='definite'} onClick={()=>setFamily('definite')}><strong>Definite</strong><span>{number==='plural'?'The identified ones.':'The identified one.'}</span></button>
   <button type="button" aria-pressed={family==='indefinite'} onClick={()=>setFamily('indefinite')}><strong>Indefinite</strong><span>{number==='plural'?'Ones being introduced.':'One being introduced.'}</span></button>
  </div>
  <div className="articles-topics" role="group" aria-label="Choose a case">
   <button type="button" aria-pressed={grammaticalCase==='Nominativ'} onClick={()=>setCase('Nominativ')}><strong>Nominativ</strong><span>The noun phrase is the subject.</span></button>
   <button type="button" aria-pressed={grammaticalCase==='Akkusativ'} onClick={()=>setCase('Akkusativ')}><strong>Akkusativ</strong><span>The noun phrase is an object.</span></button>
   <button type="button" disabled={!dativeAvailable} aria-pressed={grammaticalCase==='Dativ'} onClick={()=>setCase('Dativ')}><strong>Dativ</strong><span>{dativeAvailable?'Explore verbs that take Dativ.':'No Dativ example for this selection.'}</span></button>
  </div>
  {!scenario?<p role="status">No Dativ example for this noun and number. Choose another noun or case.</p>:<>
  <p className="article-explorer-status" role="status">{grammaticalCase}, {number}, {family}: {scenario.de}{active ? ` Highlighted ${active.label.toLowerCase()}: ${active.text}.` : ''}</p>
  <div className="deck-shell deck-shell-expanded articles-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard articles-card article-explorer-card">
    <div className="card-header"><span className="tag">Explore</span></div>
    <p className="article-explorer-reference">{scenario.reference}</p>
    <h2 lang="de" className="articles-prompt articles-sentence">{relationships?relationships.parts.map((part,index)=>part.role===activeRole?<mark key={index}>{part.text}</mark>:<span key={index}>{part.text}</span>):<>{scenario.before}<mark>{scenario.phrase}</mark>{scenario.after}</>}</h2>
    <p className="articles-meaning">{scenario.en}</p>
    {relationships&&<div className="article-role-choices" role="group" aria-label="Highlight a sentence role">{(['subject','verb','object'] as const).map(role=>relationships.roles.find(item=>item.role===role)).filter(role=>role!==undefined).map(role=><button type="button" key={role.role} aria-pressed={activeRole===role.role} onClick={()=>setSelectedRole(role.role)}><strong>{role.label}</strong><span lang="de">{role.text}</span></button>)}</div>}
    <p className="article-explorer-role"><strong>{scenario.grammaticalCase}</strong>: {scenario.roleHint}</p>
    <div className="articles-beginner-toggle"><span id="article-explorer-compare-label">Compare cases</span><button className="app-toggle" type="button" role="switch" aria-labelledby="article-explorer-compare-label" aria-checked={comparing} onClick={()=>setComparing(value=>!value)}><span aria-hidden="true"/></button></div>
    {comparing&&contrast&&<ArticleContrast contrast={contrast}/>}
    {practice&&<button type="button" className="primary-button" onClick={()=>onPractice(practice.task,{nounId,grammaticalCase,family,number})}>Practise an example</button>}
   </article>
  </div>
  </>}
 </section>
}
