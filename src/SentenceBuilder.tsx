import {useEffect,useLayoutEffect,useRef,useState} from 'react'
import {ArrowUp,ArrowDown} from 'lucide-react'
import {CopyText} from './CopyText'
import {sentenceArrangement,type SentenceOrder} from './sentenceConstituents'
import {moveSentenceUnit,sentenceDraft} from './sentenceUnitMoves'

export function SentenceBuilder({frameId,orderId,onCopy}:{frameId:string;orderId:SentenceOrder['id'];onCopy:(text:string)=>void}) {
  const example=sentenceArrangement(frameId,orderId)!
  const [order,setOrder]=useState(()=>example.parts.map(part=>part.id))
  const [shown,setShown]=useState(false)
  const [announcement,setAnnouncement]=useState('')
  const rows=useRef(new Map<string,HTMLLIElement>()),moved=useRef<string|null>(null)
  useLayoutEffect(()=>{if(moved.current){rows.current.get(moved.current)?.focus({preventScroll:true});moved.current=null}},[order])
  const exampleHeading=useRef<HTMLHeadingElement>(null)
  const draft=sentenceDraft(frameId,order)!
  useEffect(()=>{if(shown)exampleHeading.current?.focus({preventScroll:true})},[shown])
  const move=(partId:string,direction:-1|1)=>{
    const next=moveSentenceUnit(frameId,order,partId,direction)
    if(!next)return
    moved.current=partId;setOrder(next);setShown(false)
    setAnnouncement(`Moved ${draft.parts.find(part=>part.id===partId)!.text} to position ${next.indexOf(partId)+1}.`)
  }
  return <div className="deck-shell deck-shell-expanded sentences-deck sentence-builder"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
    <article className="flashcard sentences-card">
      <div className="card-header"><span className="tag">Build</span></div>
      <p className="sentences-draft-label">Your arrangement</p>
      <CopyText as="h2" text={draft.de} label="Copy arrangement" onCopy={onCopy}/>
      <ol className="sentence-builder-units" aria-label="Move sentence units">{draft.parts.map((part,index)=><li key={part.id} tabIndex={-1} data-unit={part.id} ref={node=>{if(node)rows.current.set(part.id,node);else rows.current.delete(part.id)}}>
        <span className="sentence-unit-position" aria-hidden="true">{index+1}</span><span lang="de" className="sentence-unit-text">{part.text}</span>
        <button type="button" disabled={index===0} aria-label={`Move ${part.text} earlier`} onClick={()=>move(part.id,-1)}><ArrowUp size={18} aria-hidden="true"/></button>
        <button type="button" disabled={index===order.length-1} aria-label={`Move ${part.text} later`} onClick={()=>move(part.id,1)}><ArrowDown size={18} aria-hidden="true"/></button>
      </li>)}</ol>
      <p role="status" className="sentences-visually-hidden">{announcement}</p>
      <button type="button" className="primary-button" onClick={()=>setShown(true)}>Show example</button>
      {shown && <section className="sentence-builder-example" aria-label="Checked example"><h3 ref={exampleHeading} tabIndex={-1}>Checked example</h3><p lang="de">{example.de}</p><p lang="en" className="sentences-translation">{example.en}</p>
        <button className="quiet-button" type="button" onClick={()=>{setOrder(example.parts.map(part=>part.id));setAnnouncement('Restored the example order.')}}>Use example order</button>
      </section>}
    </article>
  </div>
}
