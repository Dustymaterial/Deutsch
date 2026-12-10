import {useState} from 'react'
import {MenuSelect} from './MenuSelect'
import {articleExplorationNouns,articleScenario,type ExplorationCase,type ExplorationFamily} from './articleExploration'
const nouns=articleExplorationNouns()
const nounOptions=nouns.map(noun=>({value:noun.id,label:`${noun.word} · ${noun.meaning}`}))
export function ArticleExplorer(){
 const [nounId,setNounId]=useState('hund'),[grammaticalCase,setCase]=useState<ExplorationCase>('Nominativ')
 const [family,setFamily]=useState<ExplorationFamily>('definite')
 const scenario=articleScenario(nounId,grammaticalCase,family)!
 return <section className="article-explorer" aria-label="Explore cases">
  <div className="articles-select article-explorer-select"><span>Noun</span><MenuSelect ariaLabel="Exploration noun" value={nounId} options={nounOptions} onChange={setNounId}/></div>
  <div className="articles-topics" role="group" aria-label="Choose reference">
   <button type="button" aria-pressed={family==='definite'} onClick={()=>setFamily('definite')}><strong>Definite</strong><span>The identified one.</span></button>
   <button type="button" aria-pressed={family==='indefinite'} onClick={()=>setFamily('indefinite')}><strong>Indefinite</strong><span>One being introduced.</span></button>
  </div>
  <div className="articles-topics" role="group" aria-label="Choose a case">
   <button type="button" aria-pressed={grammaticalCase==='Nominativ'} onClick={()=>setCase('Nominativ')}><strong>Nominativ</strong><span>The noun phrase is the subject.</span></button>
   <button type="button" aria-pressed={grammaticalCase==='Akkusativ'} onClick={()=>setCase('Akkusativ')}><strong>Akkusativ</strong><span>The noun phrase is an object.</span></button>
  </div>
  <p className="article-explorer-status" role="status">{grammaticalCase}, {family}: {scenario.de}</p>
  <div className="deck-shell deck-shell-expanded articles-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard articles-card article-explorer-card">
    <div className="card-header"><span className="tag">Explore</span></div>
    <p className="article-explorer-reference">{scenario.reference}</p>
    <h2 lang="de" className="articles-prompt articles-sentence">{scenario.before}<mark>{scenario.phrase}</mark>{scenario.after}</h2>
    <p className="articles-meaning">{scenario.en}</p>
    <p className="article-explorer-role"><strong>{scenario.grammaticalCase}</strong>: {scenario.roleHint}</p>
   </article>
  </div>
 </section>
}
