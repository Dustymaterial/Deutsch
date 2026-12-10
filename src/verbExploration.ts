import {namedVerbSubjects} from './verbNamedSubjects.ts'
import {verbReference} from './verbReference.ts'
import {verbPronouns} from './verbSubjects.ts'
import {verbSentence,verbContexts} from './verbSentences.ts'
import {verbFormAnnotation} from './verbFormAnnotations.ts'
const contexts=['schlafen-bis-sechs-v1','essen-reis-v1','lesen-buch-v1','treffen-freunde-v1']
export function verbExploration(subjectId:string, comparison=false, usePronoun=false) {
 const named=namedVerbSubjects.find(item=>item.id===subjectId)
 const subject=verbPronouns.find(item=>item.id===(named?.pronounId ?? subjectId))
 if(!subject)return null
 const selectedContexts=comparison?['lernen-deutsch-v1','machen-hausaufgaben-v1','schlafen-bis-sechs-v1','lesen-buch-v1']:contexts
 const rows=selectedContexts.map(id=>{
  const context=verbContexts.find(item=>item.id===id)!,sentence=verbSentence(id,named&&usePronoun?subject.id:subjectId)
  const annotation=verbFormAnnotation(context.verbId,subject.agreement)
  return sentence&&annotation?{verbId:context.verbId,pattern:verbReference.find(verb=>verb.id===context.verbId)!.pattern,sentence,annotation}:null
 })
 if(rows.some(row=>!row))return null
 return {subject,named,rows:rows.filter(row=>row!==null)}
}
