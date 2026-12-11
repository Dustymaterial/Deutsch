import {Fragment,useEffect,useRef,useState} from 'react'
import {MenuSelect} from './MenuSelect'
import {CopyText} from './CopyText'
import {SentenceBuilder} from './SentenceBuilder.tsx'
import {SeparableExplorer,type SeparableSelection} from './SeparableExplorer'
import {sentenceFrameOptions,sentenceArrangement,type SentenceOrder} from './sentenceConstituents'
import {SentencePractice,type SentencePracticeProps} from './SentencePractice'
import './SentencesWorkspace.css'

export default function SentencesWorkspace({onClose,onCopy,...practice}:SentencePracticeProps&{onClose:()=>void}) {
  const [frameId,setFrameId]=useState('lernen-heute-v1')
  const [orderId,setOrderId]=useState<SentenceOrder['id']>('subject-first')
  const [fields,setFields]=useState(false)
  const [mode,setMode]=useState<'explore'|'build'|'brackets'|'practice'>(practice.revision?'practice':'explore')
  const [separable,setSeparable]=useState<SeparableSelection>({frameId:'aufstehen-sieben-v1',order:'subject-first',fields:false})
  const [locked,setLocked]=useState(false)
  const builder=mode==='build'
  const heading=useRef<HTMLHeadingElement>(null)
  const view=sentenceArrangement(frameId,orderId)!
  useEffect(()=>{heading.current?.focus({preventScroll:true})},[])
  return <section className="sentences-workspace" aria-label="Sentences">
    <div className="sentences-heading"><h1 ref={heading} tabIndex={-1}>Sentences</h1><button className="quiet-button" type="button" disabled={locked} onClick={onClose}>Back to study</button></div>
    <div className="sentences-options" role="group" aria-label="Sentence workspace view">
      <button type="button" disabled={locked} aria-pressed={mode==='explore'} onClick={()=>setMode('explore')}><strong>Explore order</strong><span>Compare sentence fields and verb position.</span></button>
      <button type="button" disabled={locked} aria-pressed={builder} onClick={()=>setMode('build')}><strong>Move units</strong><span>Rearrange whole phrases and compare an example.</span></button>
      <button type="button" disabled={locked} aria-pressed={mode==='brackets'} onClick={()=>setMode('brackets')}><strong>Verb brackets</strong><span>Explore separable verbs in statements and questions.</span></button>
      <button type="button" disabled={locked} aria-pressed={mode==='practice'} onClick={()=>setMode('practice')}><strong>Practice</strong><span>Build and write statements and questions.</span></button>
    </div>
    {mode==='practice'?<SentencePractice {...practice} onCopy={onCopy} onBusyChange={setLocked}/>:mode==='brackets'?<SeparableExplorer selection={separable} onChange={setSeparable} onCopy={onCopy}/>:<>
    <div className="sentences-select"><MenuSelect ariaLabel="Sentence example" value={frameId} options={sentenceFrameOptions()} onChange={setFrameId}/></div>
    <div className="sentences-options" role="group" aria-label="Sentence order">
      <button type="button" aria-pressed={orderId==='subject-first'} onClick={()=>setOrderId('subject-first')}><strong>Subject first</strong><span>Begin with who or what the sentence is about.</span></button>
      <button type="button" aria-pressed={orderId==='time-first'} onClick={()=>setOrderId('time-first')}><strong>Time first</strong><span>Begin with when it happens.</span></button>
    </div>
    {!builder && <p role="status" className="sentences-visually-hidden">{view.de} {orderId==='time-first'?'The time unit is first.':'The subject is first.'} The finite verb is second.</p>}
    {builder?<SentenceBuilder key={`${frameId}:${orderId}`} frameId={frameId} orderId={orderId} onCopy={onCopy}/>:<div className="deck-shell deck-shell-expanded sentences-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
      <article className="flashcard sentences-card">
        <div className="card-header"><span className="tag">Statement</span></div>
        <CopyText as="h2" text={view.de} label="Copy German sentence" onCopy={onCopy}>{view.parts.map((part,index)=><Fragment key={part.id}>{index>0?' ':''}{part.role==='finite-verb'?<mark>{part.text}</mark>:<span>{part.text}</span>}{index===view.parts.length-1?'.':''}</Fragment>)}</CopyText>
        <p className="sentences-translation" lang="en">{view.en}</p>
        {view.context && <p className="sentences-context">{view.context}</p>}
        <p className="sentences-rule">{orderId==='subject-first'?'The subject is the first unit. The finite verb follows it.':`“${view.parts[0].text}” is one time unit. The finite verb remains second.`}</p>
        <div className="sentences-toggle"><span id="sentence-fields-label">Show sentence fields</span><button type="button" className="app-toggle" role="switch" aria-labelledby="sentence-fields-label" aria-checked={fields} onClick={()=>setFields(value=>!value)}><span aria-hidden="true"/></button></div>
        {fields && <dl className="sentences-fields">
          <div><dt>First unit · Vorfeld</dt><dd lang="de">{view.fields.front.map(part=>part.text).join(' ')}</dd></div>
          <div><dt>Finite verb · left bracket</dt><dd lang="de">{view.fields.leftBracket.map(part=>part.text).join(' ')}</dd></div>
          <div><dt>Remaining units · Mittelfeld</dt><dd lang="de">{view.fields.middle.map(part=>part.text).join(' · ')}</dd></div>
        </dl>}
        <a className="sentences-source" href={view.source} target="_blank" rel="noreferrer">Grammar source</a>
      </article>
    </div>}
    </>}
  </section>
}
