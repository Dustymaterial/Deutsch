import {verbReference,type VerbPerson} from './verbReference.ts'

export type SentenceRole = 'subject' | 'finite-verb' | 'time' | 'complement'
export type SentencePart = {id:string;role:SentenceRole;text:string}
export type SentenceOrder = {id:'subject-first'|'time-first';parts:string[];de:string;en:string}
export type SentenceFrame = {id:string;label:string;verbId:string;agreement:VerbPerson;context?:string;parts:SentencePart[];orders:SentenceOrder[]}
export const sentenceFieldSource='https://grammis.ids-mannheim.de/systematische-grammatik/1241'
// Original bounded contexts. Complement is a broad display label, not an inferred case.
const frames:SentenceFrame[] = [
  {id:'lernen-heute-v1',label:'Deutsch lernen',verbId:'lernen',agreement:'1sg',parts:[
    {id:'subject',role:'subject',text:'ich'},{id:'verb',role:'finite-verb',text:'lerne'},{id:'time',role:'time',text:'heute'},{id:'complement',role:'complement',text:'Deutsch'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Ich lerne heute Deutsch.',en:'I am learning German today.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Heute lerne ich Deutsch.',en:'Today I am learning German.'}]},
  {id:'lesen-abend-v1',label:'Ein Buch lesen',verbId:'lesen',agreement:'3sg',parts:[
    {id:'subject',role:'subject',text:'die Frau'},{id:'verb',role:'finite-verb',text:'liest'},{id:'time',role:'time',text:'am Abend'},{id:'complement',role:'complement',text:'ein Buch'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Die Frau liest am Abend ein Buch.',en:'The woman is reading a book in the evening.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Am Abend liest die Frau ein Buch.',en:'In the evening the woman is reading a book.'}]},
  {id:'fahren-morgen-v1',label:'Mit dem Bus fahren',verbId:'fahren',agreement:'3sg',parts:[
    {id:'subject',role:'subject',text:'mein Bruder'},{id:'verb',role:'finite-verb',text:'fährt'},{id:'time',role:'time',text:'morgen'},{id:'complement',role:'complement',text:'mit dem Bus'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Mein Bruder fährt morgen mit dem Bus.',en:'My brother is travelling by bus tomorrow.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Morgen fährt mein Bruder mit dem Bus.',en:'Tomorrow my brother is travelling by bus.'}]},
  {id:'essen-heute-v1',label:'Reis essen',verbId:'essen',agreement:'1pl',parts:[
    {id:'subject',role:'subject',text:'Jamal und ich'},{id:'verb',role:'finite-verb',text:'essen'},{id:'time',role:'time',text:'heute'},{id:'complement',role:'complement',text:'Reis'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Jamal und ich essen heute Reis.',en:'Jamal and I are eating rice today.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Heute essen Jamal und ich Reis.',en:'Today Jamal and I are eating rice.'}]},
  {id:'schlafen-nachmittag-v1',label:'Am Nachmittag schlafen',verbId:'schlafen',agreement:'3sg',parts:[
    {id:'subject',role:'subject',text:'das Kind'},{id:'verb',role:'finite-verb',text:'schläft'},{id:'time',role:'time',text:'am Nachmittag'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time'],de:'Das Kind schläft am Nachmittag.',en:'The child sleeps in the afternoon.'},{id:'time-first',parts:['time','verb','subject'],de:'Am Nachmittag schläft das Kind.',en:'In the afternoon the child sleeps.'}]},
  {id:'treffen-heute-v1',label:'Freunde treffen',verbId:'treffen',agreement:'2sg',context:'Du addresses one person informally.',parts:[
    {id:'subject',role:'subject',text:'du'},{id:'verb',role:'finite-verb',text:'triffst'},{id:'time',role:'time',text:'heute'},{id:'complement',role:'complement',text:'deine Freunde'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Du triffst heute deine Freunde.',en:'You are meeting your friends today.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Heute triffst du deine Freunde.',en:'Today you are meeting your friends.'}]},
  {id:'nehmen-heute-v1',label:'Den Bus nehmen',verbId:'nehmen',agreement:'2pl',context:'Ihr addresses a group informally.',parts:[
    {id:'subject',role:'subject',text:'ihr'},{id:'verb',role:'finite-verb',text:'nehmt'},{id:'time',role:'time',text:'heute'},{id:'complement',role:'complement',text:'den Bus'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Ihr nehmt heute den Bus.',en:'You are taking the bus today.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Heute nehmt ihr den Bus.',en:'Today you are taking the bus.'}]},
  {id:'sprechen-montag-v1',label:'Deutsch sprechen',verbId:'sprechen',agreement:'1pl',parts:[
    {id:'subject',role:'subject',text:'wir'},{id:'verb',role:'finite-verb',text:'sprechen'},{id:'time',role:'time',text:'am Montag'},{id:'complement',role:'complement',text:'Deutsch'},
  ],orders:[{id:'subject-first',parts:['subject','verb','time','complement'],de:'Wir sprechen am Montag Deutsch.',en:'We are speaking German on Monday.'},{id:'time-first',parts:['time','verb','subject','complement'],de:'Am Montag sprechen wir Deutsch.',en:'On Monday we are speaking German.'}]},
]
const capitalize=(text:string)=>text.charAt(0).toLocaleUpperCase('de-DE')+text.slice(1)
export function sentenceFrameOptions(){return frames.map(({id,label})=>({value:id,label}))}
export function sentenceFrame(id:string):SentenceFrame|null {
  const frame=frames.find(item=>item.id===id)
  return frame?structuredClone(frame):null
}
export function sentenceArrangement(frameId:string,orderId:string) {
  const frame=sentenceFrame(frameId),order=frame?.orders.find(item=>item.id===orderId)
  if(!frame||!order)return null
  const parts=order.parts.map((id,index)=>{const part=frame.parts.find(item=>item.id===id)!;return {...part,text:index===0?capitalize(part.text):part.text}})
  return {key:`sentence-order:v1:${frameId}:${order.id}`,frameId,orderId:order.id,de:order.de,en:order.en,parts,context:frame.context,
    fields:{front:[parts[0]],leftBracket:[parts[1]],middle:parts.slice(2),rightBracket:[] as SentencePart[]},source:sentenceFieldSource}
}
// Tests and future bounded tasks use an explicit allowlist, not a universal grammar verdict.
export function isCheckedSentenceOrder(frameId:string,parts:readonly string[]) {
  return frames.find(frame=>frame.id===frameId)?.orders.some(order=>order.parts.length===parts.length && order.parts.every((id,index)=>id===parts[index])) ?? false
}
export function validSentenceFrame(frame:SentenceFrame) {
  const ids=frame.parts.map(part=>part.id),verb=frame.parts.find(part=>part.role==='finite-verb')
  if(new Set(ids).size!==ids.length || !frame.parts.every(part=>part.text.trim()===part.text && part.text.length>0))return false
  if(['subject','time','finite-verb'].some(role=>frame.parts.filter(part=>part.role===role).length!==1))return false
  if(verbReference.find(item=>item.id===frame.verbId)?.present[frame.agreement]!==verb?.text)return false
  if(frame.orders.length!==2 || new Set(frame.orders.map(order=>order.id)).size!==2)return false
  return frame.orders.every(order=>{
    if(order.parts.length!==ids.length || new Set(order.parts).size!==ids.length || !order.parts.every(id=>ids.includes(id)) || order.parts[1]!==verb?.id)return false
    const first=frame.parts.find(part=>part.id===order.parts[0])!
    if(first.role!==(order.id==='subject-first'?'subject':'time'))return false
    const text=order.parts.map(id=>frame.parts.find(part=>part.id===id)!.text).join(' ')
    return order.de===`${capitalize(text)}.` && order.en.trim().length>0
  })
}
