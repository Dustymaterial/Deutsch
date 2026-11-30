import { useState } from 'react'
import { MenuSelect } from './MenuSelect'
import { articleForm, possessiveOwners, type ArticleFamily, type PossessiveStem } from './articleForms'
const families:{value:ArticleFamily;label:string}[]=[
  {value:'definite',label:'Definite articles'}, {value:'indefinite',label:'Indefinite articles'},
  {value:'negative',label:'kein'}, {value:'possessive',label:'Possessives'},
]
export function ArticleReference({ open=false, family:initialFamily='definite', stem:initialStem='mein' }:{
  open?:boolean;family?:ArticleFamily;stem?:PossessiveStem
}) {
  const [family,setFamily]=useState(initialFamily)
  const [stem,setStem]=useState(initialStem)
  return <details className="articles-reference" open={open || undefined}><summary>Article reference</summary>
    <div className="articles-select"><span>Article family</span><MenuSelect ariaLabel="Reference article family" value={family} options={families} onChange={setFamily}/></div>
    {family==='possessive'&&<div className="articles-select"><span>Owner</span><MenuSelect ariaLabel="Reference possessive owner" value={stem} options={possessiveOwners} onChange={setStem}/></div>}
    <div className="articles-table-wrap" tabIndex={0} role="region" aria-label="Article forms"><table>
      <thead><tr><th scope="col">Gender / number</th><th scope="col"><abbr title="Nominativ">Nom.</abbr></th><th scope="col"><abbr title="Akkusativ">Akk.</abbr></th><th scope="col"><abbr title="Dativ">Dat.</abbr></th></tr></thead>
      <tbody>{([{article:'der',label:'Masculine'},{article:'die',label:'Feminine'},{article:'das',label:'Neuter'},{article:'das',label:'Plural',plural:true}] as const).map(row=><tr key={row.label}>
        <th scope="row">{row.label}</th>{(['Nominativ','Akkusativ','Dativ'] as const).map(grammaticalCase=>{
          const form=articleForm(row.article,grammaticalCase,family,'plural' in row,stem)
          return <td key={grammaticalCase}>{form==='—'?'No article':form}</td>
        })}
      </tr>)}</tbody>
    </table></div>
    {family==='definite'&&<p>Definite articles identify a noun in context.</p>}
    {family==='indefinite'&&<p>Ein introduces an unidentified member of a group and has no ordinary plural form.</p>}
    {family==='negative'&&<p>Kein negates an indefinite noun phrase: Ich habe kein Auto. To negate the description, use nicht: Das Auto ist nicht neu.</p>}
    {family==='possessive'&&<p>The stem points to the owner. The ending follows the noun: mein Hund, meine Tasche. Formal address uses Ihr with a capital I.</p>}
    <p>The subject and a phrase identifying it after sein use Nominativ. Sehen takes an Akkusativ object; helfen, danken and antworten take Dativ.</p>
    <p>Dativ plural often adds -n to the noun: Kinder → Kindern. Existing -n and -s plurals keep their form: Frauen, Autos.</p>
  </details>
}
