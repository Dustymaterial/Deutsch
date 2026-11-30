import type { ArticleContrast as Contrast } from './articleCurriculum'
function Highlight({ sentence, target }: { sentence: string; target: string }) {
  const start = sentence.toLocaleLowerCase('de-DE').indexOf(target.toLocaleLowerCase('de-DE'))
  if (start < 0) return <>{sentence}</>
  return <>{sentence.slice(0, start)}<mark>{sentence.slice(start, start + target.length)}</mark>{sentence.slice(start + target.length)}</>
}
export function ArticleContrast({ contrast }: { contrast: Contrast }) {
  return <div className="articles-contrast">
    <div><span>Nominativ</span><p lang="de"><Highlight sentence={contrast.nominative} target={contrast.nominativeTarget}/></p></div>
    <div><span>Akkusativ</span><p lang="de"><Highlight sentence={contrast.accusative} target={contrast.accusativeTarget}/></p></div>
    {contrast.dative && contrast.dativeTarget && <div><span>Dativ</span><p lang="de"><Highlight sentence={contrast.dative} target={contrast.dativeTarget}/></p></div>}
    <p>{contrast.explanation}</p>
  </div>
}
