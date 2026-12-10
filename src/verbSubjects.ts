import {verbReference, type VerbPerson} from './verbReference.ts'

export const verbAgreementLabels:Readonly<Record<VerbPerson,string>>={'1sg':'First person singular','2sg':'Second person singular','3sg':'Third person singular','1pl':'First person plural','2pl':'Second person plural','3pl':'Third person plural'}
export type PronounId = 'ich' | 'du' | 'er' | 'sie-singular' | 'es' | 'wir' | 'ihr' | 'sie-plural' | 'Sie-formal'
export type VerbPronoun = {
  id:PronounId; text:string; label:string; meaning:string
  agreement:VerbPerson; referentNumber:'singular' | 'plural' | 'singular-or-plural'
}
// Identity and reference are explicit: capitalization alone cannot disambiguate sentence-initial Sie.
export const verbPronouns:readonly VerbPronoun[] = [
  {id:'ich',text:'ich',label:'ich',meaning:'I',agreement:'1sg',referentNumber:'singular'},
  {id:'du',text:'du',label:'du',meaning:'you, informal singular',agreement:'2sg',referentNumber:'singular'},
  {id:'er',text:'er',label:'er',meaning:'he; masculine reference',agreement:'3sg',referentNumber:'singular'},
  {id:'sie-singular',text:'sie',label:'sie (singular)',meaning:'she; feminine reference',agreement:'3sg',referentNumber:'singular'},
  {id:'es',text:'es',label:'es',meaning:'it; neuter reference',agreement:'3sg',referentNumber:'singular'},
  {id:'wir',text:'wir',label:'wir',meaning:'we',agreement:'1pl',referentNumber:'plural'},
  {id:'ihr',text:'ihr',label:'ihr',meaning:'you, informal plural',agreement:'2pl',referentNumber:'plural'},
  {id:'sie-plural',text:'sie',label:'sie (plural)',meaning:'they',agreement:'3pl',referentNumber:'plural'},
  {id:'Sie-formal',text:'Sie',label:'Sie (formal)',meaning:'you, formal singular or plural',agreement:'3pl',referentNumber:'singular-or-plural'},
]
const pronouns = new Map(verbPronouns.map(subject=>[subject.id,subject]))
const verbs = new Map(verbReference.map(verb=>[verb.id,verb]))
export function verbForPronoun(verbId:string, pronounId:string):string | null {
  const verb=verbs.get(verbId), subject=pronouns.get(pronounId as PronounId)
  return verb && subject ? verb.present[subject.agreement] : null
}
