import {useLayoutEffect,useRef} from 'react'
import {ArrowUp,ArrowDown} from 'lucide-react'
import type {SentenceTask} from './sentenceTasks'
import type {SentenceDraft} from './sentenceAnswerDraft'
export function SentenceAnswer({task,value,onChange,disabled=false,id='sentence-answer'}:{task:SentenceTask;value:SentenceDraft;onChange:(draft:SentenceDraft)=>void;disabled?:boolean;id?:string}){
 const rows=useRef(new Map<string,HTMLLIElement>()),moved=useRef<string|null>(null)
 useLayoutEffect(()=>{if(moved.current){rows.current.get(moved.current)?.focus({preventScroll:true});moved.current=null}},[value.order])
 const move=(unitId:string,direction:-1|1)=>{
  const order=[...value.order],from=order.indexOf(unitId),to=from+direction
  if(from<0||to<0||to>=order.length)return
  ;[order[from],order[to]]=[order[to],order[from]]
  moved.current=unitId;onChange({...value,order})
 }
 if(task.format==='production')return <><label htmlFor={id}>German sentence</label><textarea id={id} value={value.text} onChange={event=>onChange({...value,text:event.target.value})} disabled={disabled} maxLength={200} rows={3} autoComplete="off" autoCapitalize="sentences" autoCorrect="off" spellCheck={false}/></>
 return <><ol className="sentence-builder-units" aria-label="Your sentence units">{value.order.map((unitId,index)=>{const unit=task.units.find(item=>item.id===unitId)!;return <li key={unit.id} ref={node=>{if(node)rows.current.set(unit.id,node);else rows.current.delete(unit.id)}} tabIndex={-1} aria-label={`${unit.text}, unit ${index+1}`}><span className="sentence-unit-position" aria-hidden="true">{index+1}</span><span className="sentence-unit-text" lang="de">{unit.id==='verb'&&task.family==='subject-change'?(value.form||'___'):unit.text}</span><button type="button" disabled={disabled||index===0} aria-label={`Move ${unit.text} earlier`} onClick={()=>move(unit.id,-1)}><ArrowUp size={18}/></button><button type="button" disabled={disabled||index===value.order.length-1} aria-label={`Move ${unit.text} later`} onClick={()=>move(unit.id,1)}><ArrowDown size={18}/></button></li>})}</ol><p className="sentences-visually-hidden" role="status">{value.order.map(unitId=>task.units.find(unit=>unit.id===unitId)!.text).join(' · ')}</p>{task.family==='subject-change'&&<><label htmlFor={id}>Finite verb · {task.infinitive}</label><input id={id} value={value.form} onChange={event=>onChange({...value,form:event.target.value})} disabled={disabled} maxLength={60} autoComplete="off" autoCapitalize="none" autoCorrect="off" spellCheck={false}/></>}</>
}
