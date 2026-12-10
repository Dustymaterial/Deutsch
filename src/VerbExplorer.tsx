import {useState} from 'react'
import {verbPronouns,type PronounId} from './verbSubjects'
import {verbExploration} from './verbExploration'
export function VerbExplorer({comparison=false}:{comparison?:boolean}) {
 const [subjectId,setSubjectId]=useState<PronounId>('ich')
 const result=verbExploration(subjectId,comparison)!
 return <>
  <div className="verbs-subjects" role="group" aria-label="Choose a subject">{verbPronouns.map(subject=><button type="button" key={subject.id} aria-pressed={subject.id===subjectId} onClick={()=>setSubjectId(subject.id)}>{subject.label}</button>)}</div>
  <p className="verbs-visually-hidden" role="status">{result.subject.label}: {result.subject.meaning}</p>
  {comparison&&<p className="verbs-meaning">Lernen and machen keep their stems. Schlafen and lesen change the stem with du and er/sie/es; ihr keeps the original stem.</p>}
  {subjectId==='es'&&<p className="verbs-meaning">Here es refers to a child.</p>}
  <div className="deck-shell deck-shell-expanded verbs-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
   <article className="flashcard verbs-card verbs-explorer" aria-label="Present-tense sentences">
    <div className="card-header"><span className="tag">Present</span><span className="progress">{result.subject.label}</span></div>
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
