import type {GrammarProgress} from './grammarProgress.mjs'
import {grammarAvailability} from './grammarScheduling.mjs'
import {grammarSkillLabels} from './grammarOverview.ts'
import {subjectQuestionPrompts} from './subjectQuestions.ts'
import {verbProductionPrompts} from './verbProductionQuestions.ts'
import {sentenceTasks,sentenceTaskIdentity} from './sentenceTasks.ts'
import {contextChoiceQuestions} from './contextQuestions.ts'
import {contextPhraseQuestions} from './contextPhrases.ts'
export type {GrammarRevisionRequest} from './grammarRevisionSettings.ts'
export function grammarRevisionPool(){return [
 ...subjectQuestionPrompts().map(task=>({...task,exampleId:task.subjectId,workspace:'verbs' as const})),
 ...verbProductionPrompts().map(task=>({...task,exampleId:task.key.split(':').slice(0,-1).join(':'),workspace:'verbs' as const})),
 ...sentenceTasks().filter(task=>!task.transfer).map(task=>({...sentenceTaskIdentity(task),exampleId:task.source,workspace:'sentences' as const})),
 ...contextChoiceQuestions().filter(task=>task.topic!=='later').map(task=>({...task,exampleId:task.scenarioId,workspace:'expressions' as const})),
 ...contextPhraseQuestions().filter(task=>task.topic!=='later').map(task=>({...task,exampleId:task.scenarioId,workspace:'expressions' as const})),
 ]}
export function grammarRevisionSuggestions(progress:GrammarProgress,now:number){
 const pool=grammarRevisionPool(),tasks=new Map(pool.map(task=>[task.key,task]))
 return [...new Set(pool.map(task=>task.skill))].flatMap(skill=>{
  const recent=progress.attempts.filter(event=>event.kind!=='repair'&&!event.assisted&&tasks.get(event.key)?.skill===skill).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.id.localeCompare(a.id)).slice(0,5)
  const misses=recent.filter(event=>!event.correct).length,contexts=new Set(recent.map(event=>tasks.get(event.key)!.exampleId)).size
  if(recent.length<3||misses<2||recent[0].correct||contexts<2)return []
  const scoped=pool.filter(task=>task.skill===skill)
  return [{skill,label:grammarSkillLabels[skill],workspace:scoped[0].workspace,recentCount:recent.length,misses,contexts,lastAt:recent[0].at,...grammarAvailability(scoped,progress,now)}]
 }).sort((a,b)=>b.lastAt.localeCompare(a.lastAt)).slice(0,3)
}
