import {timeAdverbSource} from './languageSourceLabel.ts'
import type {DialogueScenario} from './dialogueScenarios.ts'
import type {PhraseFrame} from './contextPhrases.ts'
const sources=[timeAdverbSource,'https://www.duden.de/rechtschreibung/Morgen_Tageszeit','https://www.duden.de/rechtschreibung/morgen','https://www.duden.de/sprachwissen/sprachratgeber/Gross-oder-Kleinschreibung-von-sieSie']
const examples=[
 {id:'morning',label:'der Morgen',de:'Der Morgen ist ruhig.',start:4,word:'Morgen',en:'The morning is quiet.',note:'Morgen names a part of the day. It is a noun with the article der.'},
 {id:'tomorrow',label:'morgen',de:'Ich lerne morgen.',start:10,word:'morgen',en:'I study tomorrow.',note:'Morgen here means the next day.'},
 {id:'mornings',label:'morgens',de:'Ich lerne morgens.',start:10,word:'morgens',en:'I study in the mornings.',note:'Morgens describes the time of day, often as a routine. It does not mean tomorrow.'},
 {id:'initial-morgen',label:'Morgen at the start',de:'Morgen lerne ich.',start:0,word:'Morgen',en:'Tomorrow I study.',note:'The first word is capitalized. This Morgen still means tomorrow, not the noun morning.'},
 {id:'she',label:'sie: one person',de:'Heute lernt sie Deutsch.',start:12,word:'sie',en:'Today she is learning German.',note:'The context refers to one woman. Lernt agrees with singular sie.'},
 {id:'they',label:'sie: a group',de:'Heute lernen sie Deutsch.',start:13,word:'sie',en:'Today they are learning German.',note:'The context reports a group. Lowercase sie refers to them.'},
 {id:'formal',label:'Sie: formal address',de:'Heute lernen Sie Deutsch.',start:13,word:'Sie',en:'Today you are learning German.',note:'You address another person formally. Sie stays capitalized inside the sentence; the form can address one or more people.'},
 {id:'initial-sie',label:'Sie at the start',de:'Sie lernen Deutsch.',start:0,word:'Sie',en:'They are learning German. / You are learning German.',note:'Without context, this can mean they or formal you. Initial capitalization does not distinguish them.'},
]
if(examples.some(example=>example.de.slice(example.start,example.start+example.word.length)!==example.word))throw Error('Invalid capitalization span')
export function capitalizationChoices(){return examples.map(example=>({value:example.id,label:example.label}))}
export function capitalizationExample(id:string,context:'unknown'|'address'|'group'='unknown'){
 const example=examples.find(item=>item.id===id)
 if(!example||!['unknown','address','group'].includes(context))return null
 const result={...example,sources:[...sources]}
 if(id==='initial-sie'&&context==='address'){result.en='You are learning German.';result.note='You are addressing one adult learner formally. The context supplies the addressee; lernen alone does not tell you how many people are addressed.'}
 if(id==='initial-sie'&&context==='group'){result.en='They are learning German.';result.note='You are reporting what a group is doing. Sentence-initial Sie is capitalized even though it refers to them.'}
 return result
}
const rows=[
 {id:'tomorrow',title:'Tomorrow or mornings',situation:'A friend asks when you will study. Your plan is for tomorrow, not a regular morning routine.',turn:'Wann lernst du Deutsch?',turnEn:'When are you studying German?',goal:'Say that you study tomorrow.',before:'Ich lerne ',after:'.',fit:'morgen',other:'morgens',fitEn:'I study tomorrow.',otherEn:'I study in the mornings.'},
 {id:'mornings',title:'A morning routine',situation:'You describe your usual study routine: in the mornings. You are not naming the next day.',turn:'Wann lernen Sie normalerweise?',turnEn:'When do you normally study?',goal:'Say that you study in the mornings.',before:'Ich lerne ',after:'.',fit:'morgens',other:'morgen',fitEn:'I study in the mornings.',otherEn:'I study tomorrow.'},
 {id:'address',title:'Address the learner',situation:'An adult learner asks about today’s plan. You address this person formally with Sie.',turn:'Was mache ich heute?',turnEn:'What am I doing today?',goal:'Tell this person they are learning German today.',before:'Heute lernen ',after:' Deutsch.',fit:'Sie',other:'sie',fitEn:'Today you are learning German.',otherEn:'Today they are learning German.'},
 {id:'group',title:'Report on a group',situation:'You report what the children are doing today. You are not addressing the children.',turn:'Was machen die Kinder heute?',turnEn:'What are the children doing today?',goal:'Say that they are learning German today.',before:'Heute lernen ',after:' Deutsch.',fit:'sie',other:'Sie',fitEn:'Today they are learning German.',otherEn:'Today you are learning German.'},
]
export function capitalizationScenarios():DialogueScenario[]{return rows.map(row=>({id:'dialogue:v1:capitalization:'+row.id,title:row.title,topic:'reference',register:'neutral',situation:row.situation,roles:[{id:'other',label:'Other speaker'},{id:'learner',label:'You'}],turns:[{speaker:'other',de:row.turn,en:row.turnEn}],target:{speaker:'learner',intent:'requested-reference',instruction:row.goal},replies:[{id:'target',de:row.before+row.fit+row.after,en:row.fitEn,intent:'requested-reference',note:'This matches the stated time or person.'},{id:'alternate',de:row.id==='tomorrow'?'Morgen lerne ich.':row.id==='mornings'?'Morgens lerne ich.':row.id==='address'?'Sie lernen heute Deutsch.':'Sie lernen heute Deutsch.',en:row.fitEn,intent:'requested-reference',note:'The changed word order retains the requested meaning in this context.'},{id:'contrast',de:row.before+row.other+row.after,en:row.otherEn,intent:'other-reference',note:'This changes the time or person referred to.'}],sources:[...sources]}))}
export function capitalizationFrames():PhraseFrame[]{return rows.map(row=>({scenarioId:'dialogue:v1:capitalization:'+row.id,before:row.before,after:row.after,fit:[{word:row.fit,en:row.fitEn,note:'This matches the stated time or person.'}],other:[{word:row.other,en:row.otherEn,note:'This changes the time or person referred to.'}]}))}
