import { contractionForms } from './articlePrepositions'
export function PrepositionReference({open=false}:{open?:boolean}) {
  return <details className="articles-reference" open={open || undefined}><summary>Preposition reference</summary>
    <p>Für, ohne, durch, gegen and um take Akkusativ. Mit, bei, aus, von, zu, seit and nach take Dativ.</p>
    <p>Spatial an, auf, hinter, in, neben, über, unter, vor and zwischen use Dativ for location and Akkusativ for a destination. Movement within a place still uses Dativ.</p>
    <p>Zu takes Dativ for destinations too. This location/destination distinction does not describe every non-spatial use of two-way prepositions.</p>
    <div className="articles-table-wrap"><table><caption>Common contractions</caption>
      <thead><tr><th scope="col">Expanded form</th><th scope="col">Contraction</th></tr></thead>
      <tbody>{contractionForms.map(item=><tr key={item.form}><td>{item.expanded}</td><td>{item.form}</td></tr>)}</tbody>
    </table></div>
    <p>These contractions combine a preposition with an unaccented definite article. An emphasized article or a following relative clause can require the expanded form.</p>
  </details>
}
