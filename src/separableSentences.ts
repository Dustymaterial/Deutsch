import {sentenceFieldSource,type SentencePart} from './sentenceConstituents.ts'
import type {VerbPerson} from './verbReference.ts'
export type SeparablePart=Omit<SentencePart,'role'>&{role:SentencePart['role']|'verb-prefix'}
export type SeparableOrder='subject-first'|'time-first'|'yes-no'
type SeparableVerb={id:string;meaning:string;prefix:string;present:Record<VerbPerson,string>;sources:string[]}
type SeparableFrame={id:string;verbId:string;agreement:VerbPerson;parts:SeparablePart[];orders:{id:SeparableOrder;parts:string[];de:string;en:string}[];context?:string}
const verbs:SeparableVerb[]=[
  {id:'aufstehen',meaning:'get up',prefix:'auf',present:{'1sg':'stehe','2sg':'stehst','3sg':'steht','1pl':'stehen','2pl':'steht','3pl':'stehen'},sources:['https://www.duden.de/konjugation/aufstehen']},
  {id:'einkaufen',meaning:'shop; buy groceries',prefix:'ein',present:{'1sg':'kaufe','2sg':'kaufst','3sg':'kauft','1pl':'kaufen','2pl':'kauft','3pl':'kaufen'},sources:['https://www.duden.de/konjugation/einkaufen']},
  {id:'anrufen',meaning:'phone; call',prefix:'an',present:{'1sg':'rufe','2sg':'rufst','3sg':'ruft','1pl':'rufen','2pl':'ruft','3pl':'rufen'},sources:['https://www.verbformen.de/konjugation/anrufen.htm','https://www.duden.de/rechtschreibung/anrufen']},
  {id:'mitkommen',meaning:'come along',prefix:'mit',present:{'1sg':'komme','2sg':'kommst','3sg':'kommt','1pl':'kommen','2pl':'kommt','3pl':'kommen'},sources:['https://www.duden.de/konjugation/mitkommen']},
]
const frames:SeparableFrame[]=[
  {id:'aufstehen-sieben-v1',verbId:'aufstehen',agreement:'1pl',parts:[{id:'subject',role:'subject',text:'wir'},{id:'verb',role:'finite-verb',text:'stehen'},{id:'time',role:'time',text:'um sieben Uhr'},{id:'prefix',role:'verb-prefix',text:'auf'}],orders:[
    {id:'subject-first',parts:['subject','verb','time','prefix'],de:'Wir stehen um sieben Uhr auf.',en:'We get up at seven.'},
    {id:'time-first',parts:['time','verb','subject','prefix'],de:'Um sieben Uhr stehen wir auf.',en:'At seven we get up.'},
    {id:'yes-no',parts:['verb','subject','time','prefix'],de:'Stehen wir um sieben Uhr auf?',en:'Do we get up at seven?'},
  ],context:'Here aufstehen means getting out of bed.'},
  {id:'einkaufen-brot-v1',verbId:'einkaufen',agreement:'1sg',parts:[{id:'subject',role:'subject',text:'ich'},{id:'verb',role:'finite-verb',text:'kaufe'},{id:'time',role:'time',text:'heute'},{id:'complement',role:'complement',text:'Brot'},{id:'prefix',role:'verb-prefix',text:'ein'}],orders:[
    {id:'subject-first',parts:['subject','verb','time','complement','prefix'],de:'Ich kaufe heute Brot ein.',en:'I am buying bread today.'},
    {id:'time-first',parts:['time','verb','subject','complement','prefix'],de:'Heute kaufe ich Brot ein.',en:'Today I am buying bread.'},
    {id:'yes-no',parts:['verb','subject','time','complement','prefix'],de:'Kaufe ich heute Brot ein?',en:'Am I buying bread today?'},
  ]},
  {id:'anrufen-mutter-v1',verbId:'anrufen',agreement:'2sg',parts:[{id:'subject',role:'subject',text:'du'},{id:'verb',role:'finite-verb',text:'rufst'},{id:'time',role:'time',text:'heute'},{id:'complement',role:'complement',text:'deine Mutter'},{id:'prefix',role:'verb-prefix',text:'an'}],orders:[
    {id:'subject-first',parts:['subject','verb','time','complement','prefix'],de:'Du rufst heute deine Mutter an.',en:'You are calling your mother today.'},
    {id:'time-first',parts:['time','verb','subject','complement','prefix'],de:'Heute rufst du deine Mutter an.',en:'Today you are calling your mother.'},
    {id:'yes-no',parts:['verb','subject','time','complement','prefix'],de:'Rufst du heute deine Mutter an?',en:'Are you calling your mother today?'},
  ],context:'Du addresses one person informally.'},
  {id:'mitkommen-heute-v1',verbId:'mitkommen',agreement:'3sg',parts:[{id:'subject',role:'subject',text:'Jamal'},{id:'verb',role:'finite-verb',text:'kommt'},{id:'time',role:'time',text:'heute'},{id:'prefix',role:'verb-prefix',text:'mit'}],orders:[
    {id:'subject-first',parts:['subject','verb','time','prefix'],de:'Jamal kommt heute mit.',en:'Jamal is coming along today.'},
    {id:'time-first',parts:['time','verb','subject','prefix'],de:'Heute kommt Jamal mit.',en:'Today Jamal is coming along.'},
    {id:'yes-no',parts:['verb','subject','time','prefix'],de:'Kommt Jamal heute mit?',en:'Is Jamal coming along today?'},
  ]},
]
export function separableVerbs(){return structuredClone(verbs)}
export function separableFrameOptions(){return frames.map(frame=>({value:frame.id,label:frame.verbId}))}
export function separableFrame(id:string){const frame=frames.find(item=>item.id===id);return frame?structuredClone(frame):null}
export function separableArrangement(frameId:string,orderId:string) {
  const frame=separableFrame(frameId),order=frame?.orders.find(item=>item.id===orderId)
  if(!frame||!order)return null
  const verb=structuredClone(verbs.find(item=>item.id===frame.verbId)!)
  const parts=order.parts.map((id,index)=>{const part=frame.parts.find(item=>item.id===id)!;return {...part,text:index===0?part.text.charAt(0).toLocaleUpperCase('de-DE')+part.text.slice(1):part.text}})
  const finite=orderId==='yes-no'?0:1
  return {key:`separable-order:v1:${frameId}:${order.id}`,frameId,orderId:order.id,de:order.de,en:order.en,parts,verb,context:frame.context,
    fields:{front:finite===0?[]:parts.slice(0,1),leftBracket:parts.slice(finite,finite+1),middle:parts.slice(finite+1,-1),rightBracket:parts.slice(-1)},source:sentenceFieldSource}
}
