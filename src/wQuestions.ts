import {sentenceFrame,sentenceArrangement,type SentencePart} from './sentenceConstituents.ts'
import type {StatementAssessment} from './statementQuestions.ts'
type WExample={id:string;frameId:string;target:'time'|'subject'|'complement';word:string;de:string;en:string;information:string}
type WPart=Omit<SentencePart,'role'>&{role:SentencePart['role']|'question-word'}
const examples:WExample[]=[
  {id:'wann-lernen',frameId:'lernen-heute-v1',target:'time',word:'Wann',de:'Wann lerne ich Deutsch?',en:'When am I learning German?',information:'time'},
  {id:'wann-lesen',frameId:'lesen-abend-v1',target:'time',word:'Wann',de:'Wann liest die Frau ein Buch?',en:'When is the woman reading a book?',information:'time'},
  {id:'wann-fahren',frameId:'fahren-morgen-v1',target:'time',word:'Wann',de:'Wann fährt mein Bruder mit dem Bus?',en:'When is my brother travelling by bus?',information:'time'},
  {id:'wann-essen',frameId:'essen-heute-v1',target:'time',word:'Wann',de:'Wann essen Jamal und ich Reis?',en:'When are Jamal and I eating rice?',information:'time'},
  {id:'wann-schlafen',frameId:'schlafen-nachmittag-v1',target:'time',word:'Wann',de:'Wann schläft das Kind?',en:'When does the child sleep?',information:'time'},
  {id:'wann-treffen',frameId:'treffen-heute-v1',target:'time',word:'Wann',de:'Wann triffst du deine Freunde?',en:'When are you meeting your friends?',information:'time'},
  {id:'wann-nehmen',frameId:'nehmen-heute-v1',target:'time',word:'Wann',de:'Wann nehmt ihr den Bus?',en:'When are you taking the bus?',information:'time'},
  {id:'wann-sprechen',frameId:'sprechen-montag-v1',target:'time',word:'Wann',de:'Wann sprechen wir Deutsch?',en:'When are we speaking German?',information:'time'},
  {id:'wer-lesen',frameId:'lesen-abend-v1',target:'subject',word:'Wer',de:'Wer liest am Abend ein Buch?',en:'Who is reading a book in the evening?',information:'the person reading'},
  {id:'wer-fahren',frameId:'fahren-morgen-v1',target:'subject',word:'Wer',de:'Wer fährt morgen mit dem Bus?',en:'Who is travelling by bus tomorrow?',information:'the person travelling'},
  {id:'wer-schlafen',frameId:'schlafen-nachmittag-v1',target:'subject',word:'Wer',de:'Wer schläft am Nachmittag?',en:'Who sleeps in the afternoon?',information:'the person sleeping'},
  {id:'was-lesen',frameId:'lesen-abend-v1',target:'complement',word:'Was',de:'Was liest die Frau am Abend?',en:'What is the woman reading in the evening?',information:'the thing being read'},
  {id:'was-essen',frameId:'essen-heute-v1',target:'complement',word:'Was',de:'Was essen Jamal und ich heute?',en:'What are Jamal and I eating today?',information:'the food'},
  {id:'was-nehmen',frameId:'nehmen-heute-v1',target:'complement',word:'Was',de:'Was nehmt ihr heute?',en:'What are you taking today?',information:'the thing being taken'},
  {id:'wen-treffen',frameId:'treffen-heute-v1',target:'complement',word:'Wen',de:'Wen triffst du heute?',en:'Whom are you meeting today?',information:'the people being met'},
  {id:'sprache-lernen',frameId:'lernen-heute-v1',target:'complement',word:'Welche Sprache',de:'Welche Sprache lerne ich heute?',en:'Which language am I learning today?',information:'the language'},
  {id:'sprache-sprechen',frameId:'sprechen-montag-v1',target:'complement',word:'Welche Sprache',de:'Welche Sprache sprechen wir am Montag?',en:'Which language are we speaking on Monday?',information:'the language'},
  {id:'womit-fahren',frameId:'fahren-morgen-v1',target:'complement',word:'Womit',de:'Womit fährt mein Bruder morgen?',en:'How is my brother travelling tomorrow?',information:'the means of travel'},
]
const find=(key:string)=>examples.find(example=>`w-transform:v1:${example.id}`===key)
const unitsFor=(example:WExample):WPart[]=>[...sentenceFrame(example.frameId)!.parts.filter(part=>part.id!==example.target),{id:'question-word',role:'question-word',text:example.word}]
export function wQuestions() {
  return examples.map(example=>{
    const source=sentenceArrangement(example.frameId,'subject-first')!,missing=sentenceFrame(example.frameId)!.parts.find(part=>part.id===example.target)!
    return {key:`w-transform:v1:${example.id}`,frameId:example.frameId,instruction:`Ask about “${missing.text}”.`,information:example.information,source:source.de,meaning:source.en,missing,units:unitsFor(example),context:source.context}
  })
}
export function wQuestionDraft(key:string,order:readonly string[]) {
  const example=find(key)
  if(!example)return null
  const units=unitsFor(example)
  if(order.length!==units.length || new Set(order).size!==order.length || !order.every(id=>units.some(part=>part.id===id)))return null
  const parts=order.map(id=>units.find(part=>part.id===id)!),text=parts.map(part=>part.text).join(' ')
  return {parts,de:`${text.charAt(0).toLocaleUpperCase('de-DE')}${text.slice(1)}?`}
}
export function wQuestionAnswer(key:string) {
  const example=find(key)
  if(!example)return null
  const units=unitsFor(example),order=['question-word','verb','subject','time','complement'].filter(id=>units.some(part=>part.id===id))
  return {key,de:example.de,en:example.en,order}
}
export function assessWQuestionOrder(key:string,order:readonly string[]):StatementAssessment|null {
  const answer=wQuestionAnswer(key)
  if(!answer)return null
  const draft=wQuestionDraft(key,order)
  if(!draft)return {status:'invalid',message:'Replace the requested unit and use every remaining unit once.'}
  if(answer.order.every((id,index)=>id===order[index]))return {status:'correct',de:draft.de,variant:false}
  if(draft.parts[0].role!=='question-word')return {status:'not-target',reason:'first-unit',message:'Begin with the complete question phrase.'}
  if(draft.parts[1].role!=='finite-verb')return {status:'not-target',reason:'verb-position',message:'Put the finite verb after the question phrase.'}
  return {status:'unreviewed',message:'This arrangement has not been checked. Compare with an example.'}
}
