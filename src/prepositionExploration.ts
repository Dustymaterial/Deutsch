import {fixedPrepositionTasks,spatialPrepositionTasks} from './articlePrepositions.ts'
export type PrepositionMode='fixed'|'spatial'
export type SpatialMeaning='location'|'destination'
const sources={fixed:fixedPrepositionTasks.filter(t=>t.skill==='form'),spatial:spatialPrepositionTasks.filter(t=>t.skill==='form')}
export function prepositionExplorationOptions(mode:PrepositionMode){
 const tasks=Object.hasOwn(sources,mode)?sources[mode]:[]
 const options=new Map<string,{value:string;label:string}>()
 for(const task of tasks){
  const value=mode==='fixed'?task.key:task.key.replace(/:(location|destination):form$/,'')
  if(!options.has(value))options.set(value,{value,label:`${task.preposition} · ${task.basePhrase?.replace(/^die /,'')??task.word}`})
 }
 return [...options.values()]
}
export function prepositionExample(mode:PrepositionMode,id:string,meaning:SpatialMeaning='location'){
 if(!Object.hasOwn(sources,mode)||(meaning!=='location'&&meaning!=='destination'))return null
 const key=mode==='fixed'?id:`${id}:${meaning}:form`,task=sources[mode].find(t=>t.key===key)
 if(!task?.sentence||!task.translation||!task.grammaticalCase)return null
 const phrase=task.answerKind==='phrase'?task.expected:`${task.expected} ${task.word}`
 const start=task.sentence.indexOf(phrase)
 if(start<0||task.sentence.indexOf(phrase,start+1)>=0||start>0&&!/\s/.test(task.sentence[start-1])||start+phrase.length<task.sentence.length&&!/[\s.!?,;:]/.test(task.sentence[start+phrase.length]))return null
 return {key:task.key,de:task.sentence,en:task.translation,phrase,before:task.sentence.slice(0,start),after:task.sentence.slice(start+phrase.length),
  grammaticalCase:task.grammaticalCase,preposition:task.preposition,context:task.context,reason:task.roleHint??task.explanation}
}
