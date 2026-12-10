import {verbPronouns, verbForPronoun, type PronounId} from './verbSubjects.ts'
import {namedVerbSubjects} from './verbNamedSubjects.ts'
export type VerbContext = { id:string; verbId:string; remainder:string; englishVerb:string; englishThirdSingular:string; englishRemainder:string; subjects:readonly string[] }
const subjects = [...verbPronouns.map(subject=>subject.id),...namedVerbSubjects.map(subject=>subject.id)]
// All listed subjects denote people in these contexts; es explicitly refers to a child.
// Complements and English verb forms are authored, never substituted from an arbitrary deck.
export const verbContexts:readonly VerbContext[] = [
  {id:'lernen-deutsch-v1',verbId:'lernen',remainder:'Deutsch.',englishVerb:'learn',englishThirdSingular:'learns',englishRemainder:'German.',subjects},
  {id:'machen-hausaufgaben-v1',verbId:'machen',remainder:'Hausaufgaben.',englishVerb:'do',englishThirdSingular:'does',englishRemainder:'homework.',subjects},
  {id:'schlafen-bis-sechs-v1',verbId:'schlafen',remainder:'bis sechs Uhr.',englishVerb:'sleep',englishThirdSingular:'sleeps',englishRemainder:'until six.',subjects},
  {id:'essen-reis-v1',verbId:'essen',remainder:'Reis.',englishVerb:'eat',englishThirdSingular:'eats',englishRemainder:'rice.',subjects},
  {id:'nehmen-buch-v1',verbId:'nehmen',remainder:'das Buch.',englishVerb:'take',englishThirdSingular:'takes',englishRemainder:'the book.',subjects},
  {id:'lesen-buch-v1',verbId:'lesen',remainder:'ein Buch.',englishVerb:'read',englishThirdSingular:'reads',englishRemainder:'a book.',subjects},
  {id:'treffen-freunde-v1',verbId:'treffen',remainder:'Freunde.',englishVerb:'meet',englishThirdSingular:'meets',englishRemainder:'friends.',subjects},
  {id:'sprechen-deutsch-v1',verbId:'sprechen',remainder:'Deutsch.',englishVerb:'speak',englishThirdSingular:'speaks',englishRemainder:'German.',subjects},
  {id:'sehen-haus-v1',verbId:'sehen',remainder:'das Haus.',englishVerb:'see',englishThirdSingular:'sees',englishRemainder:'the house.',subjects},
  {id:'fahren-bus-v1',verbId:'fahren',remainder:'mit dem Bus.',englishVerb:'travel',englishThirdSingular:'travels',englishRemainder:'by bus.',subjects},
]
const englishPronouns:Record<PronounId,string>={ich:'I',du:'You',er:'He','sie-singular':'She',es:'The child',wir:'We',ihr:'You','sie-plural':'They','Sie-formal':'You'}
export function verbSentence(contextId:string, subjectId:string) {
  const context=verbContexts.find(item=>item.id===contextId)
  const pronoun=verbPronouns.find(item=>item.id===subjectId)
  const named=namedVerbSubjects.find(item=>item.id===subjectId)
  const agreementSubject=pronoun ?? verbPronouns.find(item=>item.id===named?.pronounId)
  if(!context || !context.subjects.includes(subjectId) || !agreementSubject || (!pronoun&&!named)) return null
  const form=verbForPronoun(context.verbId,agreementSubject.id)
  if(!form) return null
  const text=pronoun?.text ?? named!.text
  const subject=text.charAt(0).toLocaleUpperCase('de-DE')+text.slice(1)
  const englishSubject=pronoun?englishPronouns[pronoun.id]:named!.meaning.charAt(0).toUpperCase()+named!.meaning.slice(1)
  const englishForm=agreementSubject.agreement==='3sg'?context.englishThirdSingular:context.englishVerb
  return {key:`verb-sentence:${context.id}:${subjectId}`,contextId,subjectId,subject,verb:form,remainder:context.remainder,
    de:`${subject} ${form} ${context.remainder}`,en:`${englishSubject} ${englishForm} ${context.englishRemainder}`,
    reference:pronoun?.id==='es'?'Here es refers to a child.':named?.context ?? null,agreement:agreementSubject.agreement}
}
