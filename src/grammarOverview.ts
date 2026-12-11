import type {GrammarProgress,GrammarSkill} from './grammarProgress.mjs'
import {grammarAvailability,makeGrammarSession,type GrammarPromptIdentity} from './grammarScheduling.mjs'
export const grammarSkillLabels:Readonly<Record<GrammarSkill,string>>={'subject-agreement':'Person and number','subject-reference':'Subject reference','verb-conjugation':'Verb forms','sentence-order':'Sentence order','sentence-agreement':'Subject changes','sentence-brackets':'Verb brackets','sentence-production':'Typed sentences','context-intent':'Replies in context','context-phrase':'Reply completion','context-verb-form':'Verb forms in context'}
// Scoped observations, not proficiency scores or inferred reasons for an error.
export function grammarOverview(pool:readonly GrammarPromptIdentity[],progress:GrammarProgress,now:number){
 const tasks=new Map(pool.map(task=>[task.key,task]))
 const skills=[...new Set([...tasks.values()].map(task=>task.skill))]
 const groups=skills.map(skill=>{
  const events=progress.attempts.filter(a=>tasks.get(a.key)?.skill===skill)
  const attempts=events.filter(a=>a.kind!=='repair')
  const recent=attempts.filter(a=>!a.assisted).sort((a,b)=>Date.parse(b.at)-Date.parse(a.at)||b.id.localeCompare(a.id)).slice(0,5)
  const recentMisses=recent.filter(a=>!a.correct).length
  return {skill,label:grammarSkillLabels[skill],format:[...tasks.values()].find(task=>task.skill===skill)?.format??(skill==='verb-conjugation'?'production' as const:'recognition' as const),
   ...grammarAvailability([...tasks.values()].filter(task=>task.skill===skill),progress,now),
   independentCorrect:attempts.filter(a=>a.correct&&!a.assisted).length,independentMissed:attempts.filter(a=>!a.correct&&!a.assisted).length,
   assistedCorrect:attempts.filter(a=>a.correct&&a.assisted).length,assistedMissed:attempts.filter(a=>!a.correct&&a.assisted).length,
   repairs:events.filter(a=>a.kind==='repair').length,recentCount:recent.length,recentMisses,
   suggested:recent.length>=3&&recentMisses>=2&&recent[0].correct===false}
 })
 return {...grammarAvailability([...tasks.values()],progress,now),groups}
}
export function focusedGrammarSession<T extends GrammarPromptIdentity>(pool:readonly T[],progress:GrammarProgress,now:number,skill:GrammarSkill|null=null,ahead=false,random=Math.random):T[]{
 if(skill!==null&&!Object.hasOwn(grammarSkillLabels,skill))return []
 return makeGrammarSession(skill?pool.filter(task=>task.skill===skill):pool,progress,now,ahead,random)
}
