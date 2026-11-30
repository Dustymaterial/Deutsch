export type NounArticle = 'der' | 'die' | 'das'
export type ArticleCase = 'Nominativ' | 'Akkusativ' | 'Dativ'
export type ArticleFamily = 'definite' | 'indefinite' | 'negative' | 'possessive'
export type PossessiveStem = 'mein' | 'dein' | 'sein' | 'ihr' | 'unser' | 'euer' | 'Ihr'
export const possessiveOwners: { value: PossessiveStem; label: string }[] = [
  { value:'mein', label:'My · mein' }, { value:'dein', label:'Your (one person) · dein' },
  { value:'sein', label:'His · sein' }, { value:'ihr', label:'Her / their · ihr' },
  { value:'unser', label:'Our · unser' }, { value:'euer', label:'Your (several people) · euer' },
  { value:'Ihr', label:'Your (formal) · Ihr' },
]
export function articleForm(article: NounArticle, grammaticalCase: ArticleCase, family: ArticleFamily, plural = false, stem: PossessiveStem = 'mein') {
  if (family === 'definite') {
    if (plural) return grammaticalCase === 'Dativ' ? 'den' : 'die'
    if (grammaticalCase === 'Dativ') return article === 'die' ? 'der' : 'dem'
    return grammaticalCase === 'Akkusativ' && article === 'der' ? 'den' : article
  }
  if (family === 'indefinite' && plural) return '—'
  const ending = plural ? grammaticalCase === 'Dativ' ? 'en' : 'e'
    : grammaticalCase === 'Dativ' ? article === 'die' ? 'er' : 'em'
    : article === 'die' ? 'e' : article === 'der' && grammaticalCase === 'Akkusativ' ? 'en' : ''
  const base = family === 'indefinite' ? 'ein' : family === 'negative' ? 'kein' : stem
  return (base === 'euer' && ending ? 'eur' : base) + ending
}

// IDS grammis documents retention or elision of the stem/ending schwa in these forms.
export function possessiveVariants(stem: PossessiveStem, preferred: string): string[] {
  if (stem === 'euer') {
    const ending = preferred === 'euer' ? '' : preferred.slice(3)
    if (!ending) return []
    return [...new Set([`euer${ending}`, ...(ending === 'en' ? ['euern'] : ending === 'em' ? ['euerm'] : [])])]
  }
  if (stem === 'unser') {
    const ending = preferred.slice(5)
    if (!ending) return []
    return [...new Set([`unsr${ending}`, ...(ending === 'en' ? ['unsern'] : ending === 'em' ? ['unserm'] : [])])]
  }
  return []
}
