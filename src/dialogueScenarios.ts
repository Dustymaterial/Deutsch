import {planningScenarios} from './planningScenarios.ts'
import {routineScenarios} from './routineScenarios.ts'
import {laterScenarios} from './laterExpressions.ts'
import {capitalizationScenarios} from './capitalizationContexts.ts'
import {timingScenarios} from './timingContrasts.ts'
import {verbMeaningScenarios} from './verbMeaningContrasts.ts'
import {shoppingScenarios} from './shoppingScenarios.ts'
export type DialogueTopic='introduction'|'clarification'|'shopping'|'routine'|'planning'|'contrast'|'timing'|'reference'|'later'
export type DialogueRole={id:string;label:string}
export type DialogueTurn={speaker:string;de:string;en:string}
export type DialogueReply={id:string;de:string;en:string;intent:string;note:string}
export type DialogueScenario={id:string;title:string;topic:DialogueTopic;register:'informal'|'formal'|'neutral';situation:string;roles:DialogueRole[];turns:DialogueTurn[];target:{speaker:string;intent:string;instruction:string};replies:DialogueReply[];sources:string[]}
const object=(value:unknown):value is Record<string,unknown>=>!!value&&typeof value==='object'&&!Array.isArray(value)
const text=(value:unknown,max:number):value is string=>typeof value==='string'&&value.trim()===value&&value.length>0&&value.length<=max
const id=(value:unknown):value is string=>text(value,100)&&/^[a-z0-9:-]+$/.test(value)
const fields=(value:Record<string,unknown>,keys:string[])=>Object.keys(value).length===keys.length&&keys.every(key=>Object.hasOwn(value,key))
export function validDialogueScenario(value:unknown):value is DialogueScenario {
 if(!object(value)||!fields(value,['id','title','topic','register','situation','roles','turns','target','replies','sources'])||!id(value.id)||!text(value.title,80)||!text(value.situation,500)||(typeof value.topic!=='string'||!['introduction','clarification','shopping','routine','planning','contrast','timing','reference','later'].includes(value.topic))||(typeof value.register!=='string'||!['informal','formal','neutral'].includes(value.register)))return false
 if(!Array.isArray(value.roles)||value.roles.length<2||value.roles.length>4||!value.roles.every(role=>object(role)&&fields(role,['id','label'])&&id(role.id)&&text(role.label,80))||new Set(value.roles.map(role=>role.id)).size!==value.roles.length)return false
 const roles=value.roles.map(role=>role.id)
 if(!Array.isArray(value.turns)||!value.turns.length||value.turns.length>6||!value.turns.every(turn=>object(turn)&&fields(turn,['speaker','de','en'])&&roles.includes(turn.speaker)&&text(turn.de,300)&&text(turn.en,300)))return false
 if(!object(value.target)||!fields(value.target,['speaker','intent','instruction'])||!roles.includes(value.target.speaker)||!id(value.target.intent)||!text(value.target.instruction,300))return false
 if(!Array.isArray(value.replies)||value.replies.length<2||value.replies.length>8||!value.replies.every(reply=>object(reply)&&fields(reply,['id','de','en','intent','note'])&&id(reply.id)&&text(reply.de,200)&&text(reply.en,300)&&id(reply.intent)&&text(reply.note,400)))return false
 if(new Set(value.replies.map(reply=>reply.id)).size!==value.replies.length||new Set(value.replies.map(reply=>reply.de.normalize('NFC').replace(/\s+/gu,' '))).size!==value.replies.length)return false
 const intent=value.target.intent
 if(!value.replies.some(reply=>reply.intent===intent)||!value.replies.some(reply=>reply.intent!==intent))return false
 return Array.isArray(value.sources)&&value.sources.length<=5&&value.sources.every(source=>text(source,300)&&/^https:\/\//.test(source))
}
const core:DialogueScenario[]=[
 {id:'dialogue:v1:first-meeting',title:'A first meeting',topic:'introduction',register:'informal',situation:'You meet Sam in a language class. Your name is Alex.',roles:[{id:'sam',label:'Sam'},{id:'learner',label:'You'}],turns:[{speaker:'sam',de:'Hallo, ich heiße Sam. Wie heißt du?',en:'Hello, my name is Sam. What is your name?'}],target:{speaker:'learner',intent:'give-name',instruction:'Introduce yourself as Alex.'},replies:[
  {id:'name-heissen',de:'Hallo, ich heiße Alex.',en:'Hello, my name is Alex.',intent:'give-name',note:'Heißen introduces the name.'},
  {id:'name-sein',de:'Hallo, ich bin Alex.',en:'Hello, I am Alex.',intent:'give-name',note:'Ich bin can also introduce a person by name.'},
  {id:'origin',de:'Ich komme aus Bonn.',en:'I come from Bonn.',intent:'give-origin',note:'This gives a place of origin, not the requested name.'},
 ],sources:[]},
 {id:'dialogue:v1:ask-repeat',title:'Ask for repetition',topic:'clarification',register:'formal',situation:'You did not catch what a course administrator said. You address the administrator with Sie.',roles:[{id:'administrator',label:'Administrator'},{id:'learner',label:'You'}],turns:[{speaker:'administrator',de:'Der Kurs beginnt um acht Uhr.',en:'The course starts at eight o’clock.'}],target:{speaker:'learner',intent:'ask-repeat',instruction:'Ask the administrator to repeat that.'},replies:[
  {id:'repeat-request',de:'Können Sie das bitte wiederholen?',en:'Can you please repeat that?',intent:'ask-repeat',note:'This asks the other person to repeat the information.'},
  {id:'repeat-short',de:'Wie bitte?',en:'Pardon?',intent:'ask-repeat',note:'This short question also asks for repetition.'},
  {id:'understood',de:'Danke, ich habe verstanden.',en:'Thank you, I understood.',intent:'acknowledge',note:'This signals understanding rather than requesting repetition.'},
 ],sources:['https://www.duden.de/sprachwissen/sprachratgeber/Hofliche-Aufforderungen','https://www.duden.de/rechtschreibung/wiederholen_wiederholt']},
]
core.push(...shoppingScenarios(),...verbMeaningScenarios(),...timingScenarios(),...capitalizationScenarios(),...laterScenarios(),...routineScenarios(),...planningScenarios())
if(new Set(core.map(scenario=>scenario.id)).size!==core.length||!core.every(validDialogueScenario))throw new Error('An authored dialogue scenario is invalid.')
export function dialogueScenarioOptions(){return core.map(scenario=>({value:scenario.id,label:scenario.title}))}
export function dialogueScenario(id:string){const scenario=core.find(item=>item.id===id);return scenario?structuredClone(scenario):null}
// Prompt objects omit replies, translations and intent keys. Revealed exploration uses the full scenario.
export function dialoguePrompt(id:string){const scenario=dialogueScenario(id);return scenario?{key:scenario.id,title:scenario.title,topic:scenario.topic,register:scenario.register,situation:scenario.situation,roles:scenario.roles,turns:scenario.turns.map(({speaker,de})=>({speaker,de})),speaker:scenario.target.speaker,instruction:scenario.target.instruction}:null}
