import {Fragment} from 'react'
import {MenuSelect} from './MenuSelect'
import {CopyText} from './CopyText'
import {separableFrameOptions,separableArrangement,type SeparableOrder} from './separableSentences'
export type SeparableSelection={frameId:string;order:SeparableOrder;fields:boolean}
const orders:{value:SeparableOrder;label:string;detail:string}[]=[
  {value:'subject-first',label:'Subject first',detail:'Begin with who or what the sentence is about.'},
  {value:'time-first',label:'Time first',detail:'Begin with when it happens.'},
  {value:'yes-no',label:'Yes/no question',detail:'Begin with the finite verb.'},
]
export function SeparableExplorer({selection,onChange,onCopy}:{selection:SeparableSelection;onChange:(value:SeparableSelection)=>void;onCopy:(text:string)=>void}) {
  const view=separableArrangement(selection.frameId,selection.order)!
  return <div className="separable-explorer">
    <div className="sentences-select"><MenuSelect ariaLabel="Separable example" value={selection.frameId} options={separableFrameOptions()} onChange={frameId=>onChange({...selection,frameId})}/></div>
    <div className="sentences-options" role="group" aria-label="Separable sentence type">{orders.map(order=><button type="button" key={order.value} aria-pressed={selection.order===order.value} onClick={()=>onChange({...selection,order:order.value})}><strong>{order.label}</strong><span>{order.detail}</span></button>)}</div>
    <p role="status" className="sentences-visually-hidden">{view.de} {view.verb.prefix} closes the verb bracket.</p>
    <div className="deck-shell deck-shell-expanded sentences-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
      <article className="flashcard sentences-card">
        <div className="card-header"><span className="tag">{view.verb.id}</span></div>
        <CopyText as="h2" text={view.de} label="Copy German sentence" onCopy={onCopy}>{view.parts.map((part,index)=><Fragment key={part.id}>{index>0?' ':''}{part.role==='finite-verb'||part.role==='verb-prefix'?<mark data-part={part.id}>{part.text}</mark>:<span>{part.text}</span>}{index===view.parts.length-1?(selection.order==='yes-no'?'?':'.'):''}</Fragment>)}</CopyText>
        <p className="sentences-translation" lang="en">{view.en}</p>
        {view.context && <p className="sentences-context">{view.context}</p>}
        <p className="sentences-rule">{selection.order==='yes-no'?'The finite verb comes first;':'The finite verb follows the first unit;'} “<span lang="de">{view.verb.prefix}</span>” closes the bracket.</p>
        <div className="sentences-toggle"><span id="separable-fields-label">Show sentence fields</span><button type="button" className="app-toggle" role="switch" aria-labelledby="separable-fields-label" aria-checked={selection.fields} onClick={()=>onChange({...selection,fields:!selection.fields})}><span aria-hidden="true"/></button></div>
        {selection.fields && <dl className="sentences-fields">
          {view.fields.front.length>0 && <div><dt>First unit · Vorfeld</dt><dd lang="de">{view.fields.front.map(part=>part.text).join(' ')}</dd></div>}
          <div><dt>Finite verb · left bracket</dt><dd lang="de">{view.fields.leftBracket.map(part=>part.text).join(' ')}</dd></div>
          <div><dt>Remaining units · Mittelfeld</dt><dd lang="de">{view.fields.middle.map(part=>part.text).join(' · ')}</dd></div>
          <div><dt>Prefix · right bracket</dt><dd lang="de">{view.fields.rightBracket.map(part=>part.text).join(' ')}</dd></div>
        </dl>}
        <p className="sentences-sources"><a href={view.source} target="_blank" rel="noreferrer">Grammar source</a><a href={view.verb.sources[0]} target="_blank" rel="noreferrer">Verb forms</a></p>
      </article>
    </div>
  </div>
}
