import {languageSourceLabel} from './languageSourceLabel'
import {useState} from 'react'
import {MenuSelect} from './MenuSelect'
import {capitalizationChoices,capitalizationExample} from './capitalizationContexts'
export function CapitalizationExplorer(){
 const [id,setId]=useState('morning'),[context,setContext]=useState<'unknown'|'address'|'group'>('unknown')
 const example=capitalizationExample(id,context)!
 return <><div className="sentences-select"><MenuSelect ariaLabel="Word or reference" value={id} options={capitalizationChoices()} onChange={setId}/></div>
 {id==='initial-sie'&&<div className="sentences-options" role="group" aria-label="Reference context">{([{value:'unknown',label:'No context',detail:'Keep both possible readings.'},{value:'address',label:'Addressing someone',detail:'Speak formally to one learner.'},{value:'group',label:'Reporting a group',detail:'Describe what they are doing.'}] as const).map(choice=><button type="button" key={choice.value} aria-pressed={context===choice.value} onClick={()=>setContext(choice.value)}><strong>{choice.label}</strong><span>{choice.detail}</span></button>)}</div>}
 <div className="deck-shell deck-shell-expanded sentences-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/><article className="flashcard sentences-card expressions-card" aria-label="Capitalization example"><div className="card-header"><span className="tag">Reference</span></div><h2 lang="de">{example.de.slice(0,example.start)}<mark>{example.word}</mark>{example.de.slice(example.start+example.word.length)}</h2><p className="sentences-translation">{example.en}</p><p className="sentences-rule" role="status">{example.note}</p><details className="expressions-sources"><summary>Language sources</summary><ul>{example.sources.map(source=><li key={source}><a href={source} target="_blank" rel="noreferrer">{languageSourceLabel(source)}</a></li>)}</ul></details></article></div></>
}
