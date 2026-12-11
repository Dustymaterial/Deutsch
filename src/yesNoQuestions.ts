import {sentenceFrame,sentenceArrangement,type SentencePart} from './sentenceConstituents.ts'
import {sentenceDraft} from './sentenceUnitMoves.ts'
import type {StatementAssessment} from './statementQuestions.ts'
type QuestionExample={frameId:string;de:string;en:string;alternative?:string[]}
// Question wording and English auxiliaries are authored, not generated from arbitrary prose.
const examples:QuestionExample[]=[
  {frameId:'lernen-heute-v1',de:'Lerne ich heute Deutsch?',en:'Am I learning German today?'},
  {frameId:'lesen-abend-v1',de:'Liest die Frau am Abend ein Buch?',en:'Is the woman reading a book in the evening?',alternative:['verb','subject','complement','time']},
  {frameId:'fahren-morgen-v1',de:'Fährt mein Bruder morgen mit dem Bus?',en:'Is my brother travelling by bus tomorrow?'},
  {frameId:'essen-heute-v1',de:'Essen Jamal und ich heute Reis?',en:'Are Jamal and I eating rice today?'},
  {frameId:'schlafen-nachmittag-v1',de:'Schläft das Kind am Nachmittag?',en:'Does the child sleep in the afternoon?'},
  {frameId:'treffen-heute-v1',de:'Triffst du heute deine Freunde?',en:'Are you meeting your friends today?',alternative:['verb','subject','complement','time']},
  {frameId:'nehmen-heute-v1',de:'Nehmt ihr heute den Bus?',en:'Are you taking the bus today?'},
  {frameId:'sprechen-montag-v1',de:'Sprechen wir am Montag Deutsch?',en:'Are we speaking German on Monday?'},
]
export type YesNoQuestion={key:string;frameId:string;instruction:string;source:string;meaning:string;units:SentencePart[];sourceOrder:string[];context?:string}
export function yesNoQuestions():YesNoQuestion[] {
  return examples.map(example=>{
    const source=sentenceArrangement(example.frameId,'subject-first')!
    return {key:`yes-no-transform:v1:${example.frameId}`,frameId:example.frameId,instruction:'Turn the statement into a yes/no question.',source:source.de,meaning:source.en,units:source.parts,sourceOrder:source.parts.map(part=>part.id),context:source.context}
  })
}
export function yesNoAnswer(key:string) {
  const example=examples.find(item=>`yes-no-transform:v1:${item.frameId}`===key)
  if(!example)return null
  const frame=sentenceFrame(example.frameId)!
  const order=['verb','subject','time',...(frame.parts.some(part=>part.id==='complement')?['complement']:[])]
  return {key,frameId:example.frameId,de:example.de,en:example.en,order,accepted:example.alternative?[[...example.alternative]]:[]}
}
export function assessYesNoOrder(key:string,order:readonly string[]):StatementAssessment|null {
  const answer=yesNoAnswer(key)
  if(!answer)return null
  const draft=sentenceDraft(answer.frameId,order)
  if(!draft)return {status:'invalid',message:'Use each complete unit once.'}
  const same=(candidate:readonly string[])=>candidate.length===order.length && candidate.every((id,index)=>id===order[index])
  if([answer.order,...answer.accepted].some(same))return {status:'correct',de:draft.de.replace(/\.$/,'?'),variant:!same(answer.order)}
  if(draft.parts[0].role!=='finite-verb')return {status:'not-target',reason:'verb-position',message:'Begin the yes/no question with the finite verb.'}
  return {status:'unreviewed',message:'This arrangement has not been checked. Compare with an example.'}
}
