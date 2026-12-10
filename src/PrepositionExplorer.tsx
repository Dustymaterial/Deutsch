import {useState} from 'react'
import {MenuSelect} from './MenuSelect'
import {prepositionExplorationOptions,prepositionExample,type PrepositionMode,type SpatialMeaning} from './prepositionExploration'
const fixed=prepositionExplorationOptions('fixed'),spatial=prepositionExplorationOptions('spatial')
export function PrepositionExplorer(){
 const [mode,setMode]=useState<PrepositionMode>('fixed'),[fixedId,setFixedId]=useState(fixed[0]?.value??''),[spatialId,setSpatialId]=useState(spatial[0]?.value??''),[meaning,setMeaning]=useState<SpatialMeaning>('location')
 const example=prepositionExample(mode,mode==='fixed'?fixedId:spatialId,meaning)
 return <section className="preposition-explorer" aria-label="Explore prepositions">
  <div className="articles-topics" role="group" aria-label="Preposition exploration mode">
   <button type="button" aria-pressed={mode==='fixed'} onClick={()=>setMode('fixed')}><strong>Fixed case</strong><span>The preposition determines the case.</span></button>
   <button type="button" aria-pressed={mode==='spatial'} onClick={()=>setMode('spatial')}><strong>Location or destination</strong><span>Choose where something happens or where it goes.</span></button>
  </div>
  <div className="articles-select article-explorer-select"><span>Example</span><MenuSelect ariaLabel="Preposition example" value={mode==='fixed'?fixedId:spatialId} options={mode==='fixed'?fixed:spatial} onChange={mode==='fixed'?setFixedId:setSpatialId}/></div>
  {mode==='spatial'&&<div className="articles-topics" role="group" aria-label="Spatial meaning">
   <button type="button" aria-pressed={meaning==='location'} onClick={()=>setMeaning('location')}><strong>Location</strong><span>Within a place.</span></button>
   <button type="button" aria-pressed={meaning==='destination'} onClick={()=>setMeaning('destination')}><strong>Destination</strong><span>To a new location.</span></button>
  </div>}
  {example?<><p className="article-explorer-status" role="status">{example.de} {example.grammaticalCase}</p>
   <div className="deck-shell deck-shell-expanded articles-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
    <article className="flashcard articles-card article-explorer-card">
     <div className="card-header"><span className="tag">Explore</span><span className="progress">{example.grammaticalCase}</span></div>
     {example.context&&<p className="article-explorer-reference">{example.context}</p>}
     <h2 lang="de" className="articles-prompt articles-sentence">{example.before}<mark>{example.phrase}</mark>{example.after}</h2>
     <p className="articles-meaning">{example.en}</p><p className="article-explorer-role">{example.reason}</p>
    </article>
   </div>
  </>:<p role="status">This example is unavailable. Choose another example.</p>}
 </section>
}
