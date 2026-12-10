import {verbPronouns} from './verbSubjects.ts'
import {verbSentence,verbContexts} from './verbSentences.ts'
import {verbFormAnnotation} from './verbFormAnnotations.ts'
const contexts=['schlafen-bis-sechs-v1','essen-reis-v1','lesen-buch-v1','treffen-freunde-v1']
export function verbExploration(subjectId:string) {
 const subject=verbPronouns.find(item=>item.id===subjectId)
 if(!subject)return null
 const rows=contexts.map(id=>{
  const context=verbContexts.find(item=>item.id===id)!,sentence=verbSentence(id,subjectId)
  const annotation=verbFormAnnotation(context.verbId,subject.agreement)
  return sentence&&annotation?{verbId:context.verbId,sentence,annotation}:null
 })
 if(rows.some(row=>!row))return null
 return {subject,rows:rows.filter(row=>row!==null)}
}
