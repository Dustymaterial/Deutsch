import type { NounArticle } from './articleForms.ts'

const grammarSource = 'https://grammis.ids-mannheim.de/systematische-grammatik/2269'
const suffixSource = 'https://grammis.ids-mannheim.de/progr@mm/6913'
// Checked lexical senses only. A matching string ending is not a gender parser.
const entries: { word: string; article: NounArticle; meanings: string[]; suffix: string; source: string; lexicalSource: string }[] = [
  { word:'Wohnung', article:'die', meanings:['apartment','flat'], suffix:'-ung', source:grammarSource, lexicalSource:'Wohnung' },
  { word:'Erinnerung', article:'die', meanings:['memory','recollection','reminder'], suffix:'-ung', source:grammarSource, lexicalSource:'Erinnerung' },
  { word:'Gesundheit', article:'die', meanings:['health'], suffix:'-heit', source:grammarSource, lexicalSource:'Gesundheit' },
  { word:'Schönheit', article:'die', meanings:['beauty'], suffix:'-heit', source:grammarSource, lexicalSource:'Schoenheit' },
  { word:'Geschwindigkeit', article:'die', meanings:['speed','velocity'], suffix:'-keit', source:suffixSource, lexicalSource:'Geschwindigkeit' },
  { word:'Mädchen', article:'das', meanings:['girl'], suffix:'-chen', source:grammarSource, lexicalSource:'Maedchen' },
]
const normalize = (text: string) => text.normalize('NFC').trim().toLocaleLowerCase('de-DE')
export type GenderPatternHint = { text: string; source: string; lexicalSource: string }
export function articleGenderHint(word: string, article: string | undefined, meaning: string | undefined): GenderPatternHint | null {
  if (!meaning) return null
  const entry = entries.find(item => normalize(item.word) === normalize(word) && item.article === article && item.meanings.some(sense => sense === normalize(meaning)))
  if (!entry) return null
  return {
    text: entry.suffix === '-chen'
      ? 'Mädchen has the diminutive suffix -chen. Diminutives with this suffix are neuter, even when they name a girl.'
      : `${entry.word} contains the noun-forming suffix ${entry.suffix}, which makes this noun feminine.`,
    source:entry.source, lexicalSource:`https://www.duden.de/rechtschreibung/${entry.lexicalSource}`,
  }
}
