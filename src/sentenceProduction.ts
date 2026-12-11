import {statementQuestions,statementAnswer} from './statementQuestions.ts'
import {yesNoQuestions,yesNoAnswer} from './yesNoQuestions.ts'
import {wQuestions,wQuestionAnswer} from './wQuestions.ts'
import {transformationAgreementQuestions,transformationAgreementAnswer} from './transformationAgreement.ts'
import {separableQuestions,separableAnswer} from './separableQuestions.ts'
import {sentenceDraft} from './sentenceUnitMoves.ts'
export const MAX_SENTENCE_RESPONSE=200
export type SentenceFamily='statement'|'yes-no'|'w-question'|'subject-change'|'separable'
export type SentenceProductionQuestion={key:string;baseKey:string;family:SentenceFamily;skill:'sentence-production';format:'production';instruction:string;source:string;meaning:string;context:string|null;infinitive?:string}
type Base={key:string;instruction:string;source:string;meaning:string;context?:string;sourceContext?:string;targetContext?:string;infinitive?:string}
type Entry={prompt:SentenceProductionQuestion;de:string;en:string;variants:string[]}
const entries=new Map<string,Entry>()
function add(base:Base,family:SentenceFamily,de:string,en:string,variants:string[]=[]) {
  const key=`sentence-typed:v1:${base.key}`
  if(entries.has(key))throw new Error('Duplicate typed sentence identity.')
  entries.set(key,{prompt:{key,baseKey:base.key,family,skill:'sentence-production',format:'production',instruction:base.instruction,source:base.source,meaning:base.meaning,
    context:[...new Set([base.context,base.sourceContext,base.targetContext].filter(Boolean))].join(' ')||null,...(base.infinitive?{infinitive:base.infinitive}:{})},de,en,variants:[...variants]})
}
for(const q of statementQuestions()){const a=statementAnswer(q.key)!;add(q,'statement',a.de,a.en,a.accepted.map(order=>sentenceDraft(q.frameId,order)!.de))}
for(const q of yesNoQuestions()){const a=yesNoAnswer(q.key)!;add(q,'yes-no',a.de,a.en,a.accepted.map(order=>sentenceDraft(q.frameId,order)!.de.replace(/\.$/,'?')))}
for(const q of wQuestions()){const a=wQuestionAnswer(q.key)!;add(q,'w-question',a.de,a.en)}
for(const q of transformationAgreementQuestions()){const a=transformationAgreementAnswer(q.key)!;add(q,'subject-change',a.de,a.en)}
for(const q of separableQuestions()){const a=separableAnswer(q.key)!;add(q,'separable',a.de,a.en)}
// Case, umlauts and internal punctuation carry information and are never folded away.
export function normalizeSentenceResponse(text:string,terminal:'.'|'?') {
  const value=text.normalize('NFC').trim().replace(/\s+/gu,' ')
  return value.endsWith(terminal)?value.slice(0,-1).trimEnd():value
}
export function sentenceProductionQuestions(){return [...entries.values()].map(entry=>({...entry.prompt}))}
export function sentenceProductionQuestion(key:string){const entry=entries.get(key);return entry?{...entry.prompt}:null}
export function sentenceProductionAnswer(key:string){const entry=entries.get(key);return entry?{de:entry.de,en:entry.en,variants:[...entry.variants]}:null}
export type SentenceProductionAssessment={status:'correct';de:string;variant:boolean}
  | {status:'not-target'|'unreviewed'|'invalid';message:string}
export function gradeSentenceProduction(key:string,response:string):SentenceProductionAssessment|null {
  const entry=entries.get(key)
  if(!entry)return null
  if(typeof response!=='string'||response.length>MAX_SENTENCE_RESPONSE||!response.trim())return {status:'invalid',message:`Enter a sentence of up to ${MAX_SENTENCE_RESPONSE} characters.`}
  const terminal=entry.de.endsWith('?')?'?':'.',value=normalizeSentenceResponse(response,terminal)
  if(!value)return {status:'invalid',message:'Enter a sentence.'}
  const index=[entry.de,...entry.variants].findIndex(answer=>normalizeSentenceResponse(answer,terminal)===value)
  if(index>=0)return {status:'correct',de:entry.de,variant:index>0}
  const sourceTerminal=entry.prompt.source.endsWith('?')?'?':'.'
  if(normalizeSentenceResponse(response,sourceTerminal)===normalizeSentenceResponse(entry.prompt.source,sourceTerminal))return {status:'not-target',message:entry.prompt.instruction}
  return {status:'unreviewed',message:'This sentence is outside the checked answers. Compare with an example.'}
}
