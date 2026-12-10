import {namedVerbSubjects} from './verbNamedSubjects'
import {useState} from 'react'
import {verbPronouns,verbAgreementLabels,type PronounId} from './verbSubjects'
import {verbExploration} from './verbExploration'
export function VerbExplorer({comparison=false,named=false}:{comparison?:boolean;named?:boolean}) {
 const [pronounId,setPronounId]=useState<PronounId>('ich')
 const [namedId,setNamedId]=useState('jamal')
 const [usePronoun,setUsePronoun]=useState(false)
 const subjectId=named?namedId:pronounId
 const result=verbExploration(subjectId,comparison,named&&usePronoun)!
 return <>
  {named?<div className="verbs-options" role="group" aria-label="Choose a named subject">{namedVerbSubjects.map(subject=><button type="button" key={subject.id} aria-pressed={subject.id===namedId} onClick={()=>setNamedId(subject.id)}><strong lang="de">{subject.text}</strong><span>{subject.meaning}</span></button>)}</div>
   :<div className="verbs-subjects" role="group" aria-label="Choose a subject">{verbPronouns.map(subject=><button type="button" key={subject.id} aria-pressed={subject.id===pronounId} onClick={()=>setPronounId(subject.id)}>{subject.label}</button>)}</div>}
  <p className="verbs-visually-hidden" role="status">{result.named?.text ?? result.subject.label}: {result.subject.meaning}</p>
  {result.named&&<>
   <p className="verbs-meaning">{result.named.context} {verbAgreementLabels[result.subject.agreement]}.</p>
   <div className="verbs-pronoun-toggle"><span id="verbs-pronoun-label">Use pronoun in sentences</span><button className="app-toggle" type="button" role="switch" aria-labelledby="verbs-pronoun-label" aria-checked={usePronoun} onClick={()=>setUsePronoun(value=>!value)}><span aria-hidden="true"/></button></div>
  </>}
  {comparison&&<p className="verbs-meaning">Lernen and machen keep their stems. Schlafen and lesen change the stem with du and er/sie/es; ihr keeps the original stem.</p>}
  {!named&&subjectId==='es'&&<p className="verbs-meaning">Here es refers to a child.</p>}
  <div className="deck-shell deck-shell-expanded verbs-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard verbs-card verbs-explorer" aria-label="Present-tense sentences">
    <div className="card-header"><span className="tag">Present</span><span className="progress">{result.named?`${result.named.text} → ${result.subject.label}`:result.subject.label}</span></div>
    {result.rows.map(row=><section className="verbs-sentence" key={row.verbId}>
     <h3 lang="de">{row.verbId}{comparison&&<span className="verbs-pattern" lang="en">{row.pattern==='regular'?'Regular':'Stem-changing'}</span>}</h3>
     <p lang="de">{row.sentence.subject} <span className="verbs-form">{row.annotation.parts.map((part,index)=><span key={index} className={`verbs-part-${part.kind}`}>{part.text}</span>)}</span> {row.sentence.remainder}</p>
     <p className="verbs-translation" lang="en">{row.sentence.en}</p>
    </section>)}
    <p className="verbs-legend">Endings are underlined. Stem changes are highlighted.</p>
    {result.rows.some(row=>row.annotation.note)&&<p className="verbs-legend">{result.rows.filter(row=>row.annotation.note).map(row=>row.annotation.form).join(' / ')} {result.rows.filter(row=>row.annotation.note).length===1?'is shown as a whole form because its stem and ending share letters.':'are shown as whole forms because their stem and ending share letters.'}</p>}
   </article>
  </div>
 </>
}
