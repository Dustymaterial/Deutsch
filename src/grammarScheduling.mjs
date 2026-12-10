import {isGrammarAttempt,isGrammarProgress,mergeGrammarProgress} from './grammarProgress.mjs'
const intervals=[1,3,7,14,30]
const emptyState=()=>({due:0,stage:0,attempts:0})
function advance(state,event){
 const at=Date.parse(event.at),attempts=state.attempts+1
 if(event.correct&&!event.assisted&&at<state.due)return {...state,attempts}
 const stage=event.correct&&!event.assisted?Math.min(5,state.stage+1):0
 const next=new Date(at)
 if(stage)next.setDate(next.getDate()+intervals[stage-1])
 else next.setTime(at+600000)
 return {due:event.nextDueAt?Date.parse(event.nextDueAt):next.getTime(),stage,attempts}
}
export function grammarReviewStates(progress){
 const states=new Map()
 for(const event of progress.attempts.filter(event=>event.kind!=='repair').sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||a.id.localeCompare(b.id)))states.set(event.key,advance(states.get(event.key)??emptyState(),event))
 return states
}
export function grammarReviewState(progress,key){return grammarReviewStates(progress).get(key)??emptyState()}
export function stampGrammarAttempt(progress,attempt){
 if(!isGrammarProgress(progress)||!isGrammarAttempt(attempt))throw new Error('Grammar review data could not be validated.')
 const previous=progress.attempts.find(event=>event.id===attempt.id)
 if(previous){
  const retry={...attempt,...(attempt.nextDueAt===undefined&&previous.nextDueAt?{nextDueAt:previous.nextDueAt}:{})}
  mergeGrammarProgress(progress,{version:1,attempts:[retry]})
  return structuredClone(previous)
 }
 if(attempt.nextDueAt!==undefined)throw new Error('New grammar answers cannot choose a review date.')
 if(attempt.kind==='repair')return structuredClone(attempt)
 const state=grammarReviewState(progress,attempt.key)
 const next=advance(state,attempt)
 return {...attempt,nextDueAt:new Date(next.due).toISOString()}
}
export function grammarAvailability(pool,progress,now){
 const states=grammarReviewStates(progress),unique=new Map(pool.map(task=>[task.key,task]))
 let due=0,unseen=0,nextDue=null
 for(const key of unique.keys()){
  const state=states.get(key)
  if(!state)unseen++
  else if(state.due<=now)due++
  else nextDue=Math.min(nextDue??Infinity,state.due)
 }
 return {due,unseen,nextDue,total:unique.size}
}
export function makeGrammarSession(pool,progress,now,ahead=false,random=Math.random){
 const states=grammarReviewStates(progress)
 const ranked=[...new Map(pool.map(task=>[task.key,task])).values()].map(task=>({task,state:states.get(task.key)??emptyState(),random:random()}))
  .filter(item=>ahead||item.state.due<=now).sort((a,b)=>Number(a.state.attempts===0)-Number(b.state.attempts===0)||a.state.due-b.state.due||a.random-b.random||a.task.key.localeCompare(b.task.key))
 const session=[],cycle=new Set()
 while(ranked.length&&session.length<8){
  if(ranked.every(item=>cycle.has(item.task.skill)))cycle.clear()
  let index=ranked.findIndex(item=>!cycle.has(item.task.skill)&&item.task.subjectId!==session.at(-1)?.subjectId)
  if(index<0)index=ranked.findIndex(item=>!cycle.has(item.task.skill))
  const task=ranked.splice(index,1)[0].task;cycle.add(task.skill);session.push(task)
 }
 return session
}
