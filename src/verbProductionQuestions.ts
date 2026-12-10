import {verbContexts,verbSentence} from './verbSentences.ts'
import {verbReference} from './verbReference.ts'
export type VerbProductionQuestion={key:string;skill:'verb-conjugation';format:'production';subjectId:string;verbId:string;infinitive:string;meaning:string;prompt:string;translation:string;context:string|null}
const questions=new Map<string,{prompt:VerbProductionQuestion;expected:string;sentence:string}>()
for(const context of verbContexts)for(const subjectId of context.subjects){
 const sentence=verbSentence(context.id,subjectId),verb=verbReference.find(item=>item.id===context.verbId)
 if(!sentence||!verb)continue
 const key=`verb-production:v1:${context.id}:${subjectId}`
 questions.set(key,{prompt:{key,skill:'verb-conjugation',format:'production',subjectId,verbId:verb.id,infinitive:verb.infinitive,meaning:verb.meaning,
  prompt:`${sentence.subject} ___ ${sentence.remainder}`,translation:sentence.en,context:sentence.reference},expected:sentence.verb,sentence:sentence.de})
}
export function verbProductionPrompts():VerbProductionQuestion[]{return [...questions.values()].map(item=>({...item.prompt}))}
export function verbProductionQuestion(key:string):VerbProductionQuestion|null{const item=questions.get(key);return item?{...item.prompt}:null}
// This isolated form answer does not assess sentence capitalization, word order or meaning recall.
const normalize=(value:string)=>value.normalize('NFC').trim().replace(/[.!?]$/,'').trim().toLocaleLowerCase('de-DE')
export function gradeVerbProduction(key:string,response:string){
 const question=questions.get(key)
 if(!question||typeof response!=='string'||response.length>60||!normalize(response))return null
 return {correct:normalize(response)===question.expected,expected:question.expected,sentence:question.sentence,
  explanation:`This subject uses ${question.expected} here.`}
}
