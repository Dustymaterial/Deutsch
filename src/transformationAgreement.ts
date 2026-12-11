import {sentenceFrame,sentenceArrangement} from './sentenceConstituents.ts'
import {sentenceDraft} from './sentenceUnitMoves.ts'
import {verbReference,type VerbPerson} from './verbReference.ts'
import type {StatementAssessment} from './statementQuestions.ts'
type Target={id:string;frameId:string;subject:string;agreement:VerbPerson;form:string;de:[string,string];en:string;context?:string}
const targets:Target[]=[
  {id:'lernen-du',frameId:'lernen-heute-v1',subject:'du',agreement:'2sg',form:'lernst',de:['Du lernst heute Deutsch.','Heute lernst du Deutsch.'],en:'You are learning German today.',context:'Du addresses one person informally.'},
  {id:'lesen-wir',frameId:'lesen-abend-v1',subject:'wir',agreement:'1pl',form:'lesen',de:['Wir lesen am Abend ein Buch.','Am Abend lesen wir ein Buch.'],en:'We are reading a book in the evening.'},
  {id:'fahren-du',frameId:'fahren-morgen-v1',subject:'du',agreement:'2sg',form:'fährst',de:['Du fährst morgen mit dem Bus.','Morgen fährst du mit dem Bus.'],en:'You are travelling by bus tomorrow.',context:'Du addresses one person informally.'},
  {id:'essen-jamal',frameId:'essen-heute-v1',subject:'Jamal',agreement:'3sg',form:'isst',de:['Jamal isst heute Reis.','Heute isst Jamal Reis.'],en:'Jamal is eating rice today.'},
  {id:'schlafen-kinder',frameId:'schlafen-nachmittag-v1',subject:'die Kinder',agreement:'3pl',form:'schlafen',de:['Die Kinder schlafen am Nachmittag.','Am Nachmittag schlafen die Kinder.'],en:'The children sleep in the afternoon.'},
  {id:'treffen-ich',frameId:'treffen-heute-v1',subject:'ich',agreement:'1sg',form:'treffe',de:['Ich treffe heute deine Freunde.','Heute treffe ich deine Freunde.'],en:'I am meeting your friends today.',context:'Deine still addresses the original listener.'},
  {id:'nehmen-du',frameId:'nehmen-heute-v1',subject:'du',agreement:'2sg',form:'nimmst',de:['Du nimmst heute den Bus.','Heute nimmst du den Bus.'],en:'You are taking the bus today.',context:'Du addresses one person informally.'},
  {id:'sprechen-frau',frameId:'sprechen-montag-v1',subject:'die Frau',agreement:'3sg',form:'spricht',de:['Die Frau spricht am Montag Deutsch.','Am Montag spricht die Frau Deutsch.'],en:'The woman is speaking German on Monday.'},
]
const entries=targets.flatMap(target=>(['subject-first','time-first'] as const).map(orderId=>({key:`sentence-agreement:v1:${target.id}:${orderId}`,target,orderId})))
const find=(key:string)=>entries.find(entry=>entry.key===key)
const normalize=(text:string)=>text.normalize('NFC').trim().replace(/[.!?]$/,'').trim().toLocaleLowerCase('de-DE')
export function transformationAgreementQuestions() {
  return entries.map(({key,target,orderId})=>{
    const frame=sentenceFrame(target.frameId)!,source=sentenceArrangement(target.frameId,orderId==='subject-first'?'time-first':'subject-first')!
    return {key,frameId:target.frameId,source:source.de,meaning:source.en,subject:target.subject,
      infinitive:verbReference.find(verb=>verb.id===frame.verbId)!.infinitive,
      instruction:`Use ${target.subject} as the subject. Begin with ${orderId==='subject-first'?'the subject':'the time unit'}.`,
      units:frame.parts.map(part=>({...part,text:part.id==='subject'?target.subject:part.id==='verb'?'___':part.text})),sourceContext:source.context,targetContext:target.context}
  })
}
export function transformationAgreementAnswer(key:string) {
  const entry=find(key)
  if(!entry)return null
  const {target,orderId}=entry,frame=sentenceFrame(target.frameId)!
  const view=sentenceArrangement(target.frameId,orderId)!
  return {key,de:target.de[orderId==='subject-first'?0:1],en:target.en,form:target.form,agreement:target.agreement,verbId:frame.verbId,order:view.parts.map(part=>part.id)}
}
export type AgreementAssessment=StatementAssessment|{status:'not-target';reason:'subject-form';message:string}
export function assessTransformationAgreement(key:string,order:readonly string[],form:string):AgreementAssessment|null {
  const entry=find(key),answer=transformationAgreementAnswer(key)
  if(!entry||!answer)return null
  if(typeof form!=='string'||form.length>60||!/^\p{L}+$/u.test(normalize(form)))return {status:'invalid',message:'Enter one finite verb form.'}
  const draft=sentenceDraft(entry.target.frameId,order)
  if(!draft)return {status:'invalid',message:'Use each complete unit once.'}
  if(order[0]!==answer.order[0])return {status:'not-target',reason:'first-unit',message:`Begin with ${entry.orderId==='subject-first'?'the subject':'the time unit'}.`}
  if(draft.parts[1].role!=='finite-verb')return {status:'not-target',reason:'verb-position',message:'Put the finite verb after the first complete unit.'}
  if(!answer.order.every((id,index)=>id===order[index]))return {status:'unreviewed',message:'This arrangement has not been checked. Compare with an example.'}
  if(normalize(form)!==answer.form)return {status:'not-target',reason:'subject-form',message:`Check the verb form for ${entry.target.subject}.`}
  return {status:'correct',de:answer.de,variant:false}
}
