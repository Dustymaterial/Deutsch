import {contextTopicMatches} from './contextPracticeOptions.ts'
import {dialogueScenarioOptions,dialogueScenario,dialoguePrompt,type DialogueTopic} from './dialogueScenarios.ts'
import {makeGrammarSession} from './grammarScheduling.mjs'
import type {GrammarProgress} from './grammarProgress.mjs'
const prefix='context-choice:v1:'
const questions=dialogueScenarioOptions().map(({value})=>{const prompt=dialoguePrompt(value)!,scenario=dialogueScenario(value)!;return {...prompt,key:prefix+value,scenarioId:value,skill:'context-intent' as const,format:'recognition' as const,subjectId:scenario.topic,choices:scenario.replies.map(({id,de})=>({value:id,label:de}))}})
export function contextChoiceQuestions(){return structuredClone(questions)}
export function contextChoiceQuestion(key:string){const question=questions.find(item=>item.key===key);return question?structuredClone(question):null}
export function gradeContextChoice(key:string,response:string){
 const question=contextChoiceQuestion(key),scenario=question&&dialogueScenario(question.scenarioId),reply=scenario?.replies.find(item=>item.id===response)
 if(!scenario||!reply)return null
 return {correct:reply.intent===scenario.target.intent,reply:structuredClone(reply),alternatives:scenario.replies.filter(item=>item.intent===scenario.target.intent).map(item=>({...item})),explanation:reply.note}
}
export function makeContextChoiceSession(progress:GrammarProgress,now:number,topic:DialogueTopic|null=null,ahead=false,random=Math.random){
 const pool=contextChoiceQuestions().filter(question=>contextTopicMatches(question.topic,topic))
 return makeGrammarSession(pool,progress,now,ahead,random).map(question=>{const choices=question.choices.map(choice=>({...choice}));for(let index=choices.length-1;index>0;index--){const other=Math.floor(random()*(index+1));[choices[index],choices[other]]=[choices[other],choices[index]]}return {...question,choices}})
}
