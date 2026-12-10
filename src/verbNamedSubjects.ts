import {verbForPronoun, type PronounId} from './verbSubjects.ts'
export type NamedVerbSubject = {
  id:string; text:string; meaning:string; pronounId:PronounId
  reference:'stated' | 'grammatical' | 'coordination'; context:string
}
// These are authored references, not rules for inferring someone's pronouns from their name.
export const namedVerbSubjects:readonly NamedVerbSubject[] = [
  {id:'jamal',text:'Jamal',meaning:'Jamal',pronounId:'er',reference:'stated',context:'Jamal uses er in this example.'},
  {id:'mira',text:'Mira',meaning:'Mira',pronounId:'sie-singular',reference:'stated',context:'Mira uses sie in this example.'},
  {id:'mutter',text:'meine Mutter',meaning:'my mother',pronounId:'sie-singular',reference:'grammatical',context:'Refer back to the noun Mutter.'},
  {id:'lehrer',text:'der Lehrer',meaning:'the male teacher',pronounId:'er',reference:'grammatical',context:'Refer back to the noun Lehrer.'},
  {id:'kind',text:'das Kind',meaning:'the child',pronounId:'es',reference:'grammatical',context:'Use the grammatical reference to the noun Kind.'},
  {id:'kinder',text:'die Kinder',meaning:'the children',pronounId:'sie-plural',reference:'grammatical',context:'Refer to the children as a group.'},
  {id:'freunde',text:'meine Freunde',meaning:'my friends',pronounId:'sie-plural',reference:'grammatical',context:'Refer to the friends as a group.'},
  {id:'jamal-und-ich',text:'Jamal und ich',meaning:'Jamal and I',pronounId:'wir',reference:'coordination',context:'The group includes the speaker.'},
  {id:'du-und-mira',text:'du und Mira',meaning:'you and Mira',pronounId:'ihr',reference:'coordination',context:'The group includes the informal addressee but not the speaker.'},
  {id:'jamal-und-mira',text:'Jamal und Mira',meaning:'Jamal and Mira',pronounId:'sie-plural',reference:'coordination',context:'The speaker is talking about two other people.'},
]
const subjects=new Map(namedVerbSubjects.map(subject=>[subject.id,subject]))
export function verbForNamedSubject(verbId:string, subjectId:string):string | null {
  const subject=subjects.get(subjectId)
  return subject ? verbForPronoun(verbId,subject.pronounId) : null
}
