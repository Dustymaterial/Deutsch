import {sentenceFrame} from './sentenceConstituents.ts'
export function sentenceDraft(frameId:string,order:readonly string[]) {
  const frame=sentenceFrame(frameId)
  if(!frame || order.length!==frame.parts.length || new Set(order).size!==order.length || !order.every(id=>frame.parts.some(part=>part.id===id)))return null
  const parts=order.map(id=>frame.parts.find(part=>part.id===id)!)
  const text=parts.map(part=>part.text).join(' ')
  return {parts,de:`${text.charAt(0).toLocaleUpperCase('de-DE')}${text.slice(1)}.`}
}
export function moveSentenceUnit(frameId:string,order:readonly string[],partId:string,direction:-1|1) {
  if(!sentenceDraft(frameId,order) || (direction!==-1 && direction!==1))return null
  const index=order.indexOf(partId),target=index+direction
  if(index<0 || target<0 || target>=order.length)return null
  const next=[...order];[next[index],next[target]]=[next[target],next[index]]
  return next
}
