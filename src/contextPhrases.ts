import {planningFrames} from './planningScenarios.ts'
import {routineFrames} from './routineScenarios.ts'
import {laterFrames} from './laterExpressions.ts'
import {contextTopicMatches} from './contextPracticeOptions.ts'
import {capitalizationFrames} from './capitalizationContexts.ts'
import {timingFrames} from './timingContrasts.ts'
import {verbContrastFrames} from './verbMeaningContrasts.ts'
import type {VerbPerson} from './verbReference.ts'
import {dialogueScenario,type DialogueTopic} from './dialogueScenarios.ts'
import {makeGrammarSession} from './grammarScheduling.mjs'
import type {GrammarProgress,GrammarSkill} from './grammarProgress.mjs'
type PhraseReply={word:string;variants?:string[];en:string;note:string}
export type PhraseFrame={scenarioId:string;before:string;after:string;skill?:'context-verb-form';infinitive?:string;agreement?:VerbPerson;instruction?:string;reason?:'form';fit:PhraseReply[];other:PhraseReply[]}
const frames:PhraseFrame[]=[
 {scenarioId:'dialogue:v1:first-meeting',before:'Hallo, ich ',after:' Alex.',fit:[{word:'heiße',en:'Hello, my name is Alex.',note:'Heiße introduces the name.'},{word:'bin',en:'Hello, I am Alex.',note:'Bin can also introduce a person by name.'}],other:[{word:'mag',en:'Hello, I like Alex.',note:'This describes liking Alex rather than introducing yourself.'}]},
 {scenarioId:'dialogue:v1:ask-repeat',before:'Können Sie das bitte ',after:'?',fit:[{word:'wiederholen',en:'Can you please repeat that?',note:'Wiederholen asks for the information again.'}],other:[{word:'erklären',en:'Can you please explain that?',note:'This asks for an explanation rather than a repetition.'}]},
 {scenarioId:'dialogue:v1:shopping:availability',before:'',after:' Sie Batterien?',fit:[{word:'Haben',variants:['haben'],en:'Do you have batteries?',note:'Haben asks about the shop’s stock here.'}],other:[{word:'Brauchen',variants:['brauchen'],en:'Do you need batteries?',note:'This asks about the other person’s need instead of the shop’s stock.'}]},
 {scenarioId:'dialogue:v1:shopping:possession',before:'Ja, ich ',after:' Wasser.',fit:[{word:'habe',en:'Yes, I have water.',note:'Habe confirms possession.'}],other:[{word:'brauche',en:'Yes, I need water.',note:'This states a need instead of confirming that you have water.'},{word:'möchte',en:'Yes, I would like water.',note:'This states a wish instead of confirming possession.'}]},
 {scenarioId:'dialogue:v1:shopping:need-batteries',before:'Ich ',after:' zwei Batterien.',fit:[{word:'brauche',en:'I need two batteries.',note:'Brauche states the need.'},{word:'benötige',en:'I need two batteries.',note:'Benötige also states the need.'}],other:[{word:'habe',en:'I have two batteries.',note:'Habe states possession rather than the need for replacements.'}]},
 {scenarioId:'dialogue:v1:shopping:coffee-request',before:'Ich ',after:' einen Kaffee.',fit:[{word:'möchte',en:'I would like a coffee.',note:'Möchte expresses the request here.'},{word:'hätte gern',variants:['hätte gerne'],en:'I would like a coffee.',note:'Hätte gern also fits this request.'}],other:[{word:'habe',en:'I have a coffee.',note:'Habe describes what you have rather than placing the order.'}]},
 {scenarioId:'dialogue:v1:shopping:choose-water',before:'Ich ',after:' das Wasser.',fit:[{word:'nehme',en:'I’ll take the water.',note:'Nehme selects the offered water.'},{word:'möchte',en:'I would like the water.',note:'Möchte can also select this drink.'},{word:'hätte gern',variants:['hätte gerne'],en:'I would like the water.',note:'Hätte gern also expresses this choice.'}],other:[{word:'habe',en:'I have the water.',note:'Habe describes possession rather than choosing from the offer.'}]},
 {scenarioId:'dialogue:v1:shopping:ask-need',before:'',after:' du eine Tasche?',fit:[{word:'Brauchst',variants:['brauchst'],en:'Do you need a bag?',note:'Brauchst asks about your friend’s need.'},{word:'Benötigst',variants:['benötigst'],en:'Do you need a bag?',note:'Benötigst also asks about that need.'}],other:[{word:'Hast',variants:['hast'],en:'Do you have a bag?',note:'This asks whether they have a bag, rather than explicitly asking whether they need one.'}]},
 {scenarioId:'dialogue:v1:shopping:decline-coffee',before:'Danke, ich möchte ',after:' Kaffee.',fit:[{word:'keinen',en:'Thank you, I would not like any coffee.',note:'Keinen declines the coffee.'}],other:[{word:'einen',en:'Thank you, I would like a coffee.',note:'Einen accepts a coffee instead of declining it.'}]},
 {scenarioId:'dialogue:v1:shopping:confirm-quantity',before:'Ja, ich nehme ',after:' Brötchen.',fit:[{word:'zwei',variants:['2'],en:'Yes, I’ll take two bread rolls.',note:'Zwei confirms the requested quantity.'}],other:[{word:'drei',variants:['3'],en:'Yes, I’ll take three bread rolls.',note:'Drei changes the quantity instead of confirming two.'}]},
]
frames.push(...verbContrastFrames(),...timingFrames(),...capitalizationFrames(),...laterFrames(),...routineFrames(),...planningFrames())
const prefix='context-phrase:v1:'
const find=(key:string)=>frames.find(frame=>prefix+frame.scenarioId===key)
const normalize=(value:string)=>value.normalize('NFC').trim().replace(/\s+/gu,' ')
export function contextPhraseQuestions(){return frames.map(frame=>{const scenario=dialogueScenario(frame.scenarioId)!;return {key:prefix+frame.scenarioId,scenarioId:frame.scenarioId,topic:scenario.topic,subjectId:scenario.topic,skill:frame.skill??'context-phrase' as const,format:'completion' as const,situation:scenario.situation,instruction:frame.instruction??scenario.target.instruction,...(frame.infinitive?{infinitive:frame.infinitive,agreement:frame.agreement}:{}),before:frame.before,after:frame.after,turns:scenario.turns.map(({speaker,de})=>({speaker,de})),roles:scenario.roles}})}
export function contextPhraseQuestion(key:string){return contextPhraseQuestions().find(question=>question.key===key)??null}
export function contextPhraseExamples(key:string){const frame=find(key);return frame?frame.fit.map(reply=>({de:frame.before+reply.word+frame.after,en:reply.en,word:reply.word,note:reply.note})):null}
export function gradeContextPhrase(key:string,response:string){
 const frame=find(key)
 if(!frame)return null
 if(typeof response!=='string'||!response.trim()||response.length>60)return {status:'invalid' as const,message:'Enter the missing words, up to 60 characters.'}
 const text=normalize(response)
 for(const [kind,replies] of [['correct',frame.fit],['not-target',frame.other]] as const){const reply=replies.find(item=>[item.word,...(item.variants??[])].some(word=>normalize(word)===text));if(reply)return {status:kind,reason:frame.reason??'meaning',de:frame.before+(kind==='not-target'&&frame.reason==='form'?frame.fit[0].word:reply.word)+frame.after,en:kind==='not-target'&&frame.reason==='form'?frame.fit[0].en:reply.en,word:reply.word,note:reply.note}}
 return {status:'unreviewed' as const,message:'This wording is unassessed. Compare an example.'}
}
export function makeContextPhraseSession(progress:GrammarProgress,now:number,topic:DialogueTopic|null=null,ahead=false,random=Math.random,skill:GrammarSkill|null=null){return makeGrammarSession(contextPhraseQuestions().filter(question=>contextTopicMatches(question.topic,topic)&&(!skill||question.skill===skill)),progress,now,ahead,random)}
