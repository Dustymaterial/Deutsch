import type {SentenceTask} from './sentenceTasks.ts'
import {normalizeSentenceResponse} from './sentenceProduction.ts'
type Answer={de:string;en:string;order:string[];form?:string}
type Example={id:string;family:SentenceTask['family'];instruction:string;source:string;meaning:string;context?:string;infinitive?:string;units:[string,string][];order:string[];sourceOrder?:string[];de:string;en:string;form?:string}
// Original additional contexts. Every target and changed finite form is authored explicitly.
const examples:Example[]=[
 {id:'statement-spanish-tuesday',family:'statement',instruction:'Begin with “am Dienstag”. Keep the meaning.',source:'Ich lerne am Dienstag Spanisch.',meaning:'I am learning Spanish on Tuesday.',units:[['subject','ich'],['verb','lerne'],['time','am Dienstag'],['complement','Spanisch']],order:['time','verb','subject','complement'],de:'Am Dienstag lerne ich Spanisch.',en:'On Tuesday I am learning Spanish.'},
 {id:'yes-no-newspaper',family:'yes-no',instruction:'Turn the statement into a yes/no question.',source:'Die Frau liest heute eine Zeitung.',meaning:'The woman is reading a newspaper today.',units:[['subject','die Frau'],['verb','liest'],['time','heute'],['complement','eine Zeitung']],order:['verb','subject','time','complement'],de:'Liest die Frau heute eine Zeitung?',en:'Is the woman reading a newspaper today?'},
 {id:'w-train-friday',family:'w-question',instruction:'Ask about “am Freitag”.',source:'Mein Bruder fährt am Freitag mit dem Zug.',meaning:'My brother is travelling by train on Friday.',units:[['subject','mein Bruder'],['verb','fährt'],['complement','mit dem Zug'],['question-word','Wann']],order:['question-word','verb','subject','complement'],de:'Wann fährt mein Bruder mit dem Zug?',en:'When is my brother travelling by train?'},
 {id:'sentence-agreement:train-du',family:'subject-change',instruction:'Use du as the subject. Begin with the subject.',source:'Ich nehme heute den Zug.',meaning:'I am taking the train today.',context:'Du addresses one person informally.',infinitive:'nehmen',units:[['time','heute'],['verb','___'],['subject','du'],['complement','den Zug']],order:['subject','verb','time','complement'],form:'nimmst',de:'Du nimmst heute den Zug.',en:'You are taking the train today.'},
 {id:'separable-transform:shopping-saturday',family:'separable',instruction:'Begin with the time unit.',source:'Wir kaufen am Samstag Gemüse ein.',meaning:'We are buying vegetables on Saturday.',units:[['subject','wir'],['verb','kaufen'],['time','am Samstag'],['complement','Gemüse'],['prefix','ein']],order:['time','verb','subject','complement','prefix'],de:'Am Samstag kaufen wir Gemüse ein.',en:'On Saturday we are buying vegetables.'},
 {id:'w-sleeping-child',family:'w-question',instruction:'Ask about “das Kind”.',source:'Das Kind schläft am Abend.',meaning:'The child sleeps in the evening.',units:[['verb','schläft'],['time','am Abend'],['question-word','Wer']],order:['question-word','verb','time'],de:'Wer schläft am Abend?',en:'Who sleeps in the evening?'},
 {id:'separable-transform:call-father',family:'separable',instruction:'Make a yes/no question.',source:'Du rufst am Abend deinen Vater an.',meaning:'You are calling your father in the evening.',context:'Du addresses one person informally.',units:[['subject','du'],['verb','rufst'],['time','am Abend'],['complement','deinen Vater'],['prefix','an']],order:['verb','subject','time','complement','prefix'],de:'Rufst du am Abend deinen Vater an?',en:'Are you calling your father in the evening?'},
 {id:'statement-soup-sunday',family:'statement',instruction:'Begin with “am Sonntag”. Keep the meaning.',source:'Jamal und ich essen am Sonntag Suppe.',meaning:'Jamal and I are eating soup on Sunday.',units:[['subject','Jamal und ich'],['verb','essen'],['time','am Sonntag'],['complement','Suppe']],order:['time','verb','subject','complement'],de:'Am Sonntag essen Jamal und ich Suppe.',en:'On Sunday Jamal and I are eating soup.'},
]
const entries=new Map<string,{task:SentenceTask;answer:Answer}>()
for(const example of examples)for(const format of ['construction','production'] as const){
 const base=`sentence-transfer:v1:${example.id}`,key=format==='production'?`sentence-typed:v1:${base}`:base
 const task:SentenceTask={key,family:example.family,format,instruction:example.instruction,source:example.source,meaning:example.meaning,context:example.context??null,transfer:true,
  units:example.units.map(([id,text])=>({id,text,role:id==='verb'?'finite-verb':id})),...(example.infinitive?{infinitive:example.infinitive}:{})}
 entries.set(key,{task,answer:{de:example.de,en:example.en,order:example.order,...(example.form?{form:example.form}:{})}})
}
export function sentenceTransferEntries(){return structuredClone([...entries.values()])}
export function assessSentenceTransfer(key:string,response:string,construction:{order:string[];form?:string}|null){
 const entry=entries.get(key)
 if(!entry)return null
 const {task,answer}=entry
 if(task.format==='production'){
  if(typeof response!=='string'||!response.trim()||response.length>200)return {status:'invalid' as const,message:'Enter a sentence of up to 200 characters.'}
  const terminal=answer.de.endsWith('?')?'?':'.',value=normalizeSentenceResponse(response,terminal)
  if(!value)return {status:'invalid' as const,message:'Enter a sentence.'}
  if(value===normalizeSentenceResponse(answer.de,terminal))return {status:'correct' as const,de:answer.de,variant:false}
  if(normalizeSentenceResponse(response,'.')===normalizeSentenceResponse(task.source,'.'))return {status:'not-target' as const,message:task.instruction}
  return {status:'unreviewed' as const,message:'This sentence is outside the checked answers. Compare with an example.'}
 }
 if(!construction)return {status:'invalid' as const,message:'Use each complete unit once.'}
 const {order,form}=construction
 if(order.length!==task.units.length||new Set(order).size!==order.length||!order.every(id=>task.units.some(unit=>unit.id===id)))return {status:'invalid' as const,message:'Use each complete unit once.'}
 if(task.family==='subject-change'&&(typeof form!=='string'||form.length>60||!/^\p{L}+$/u.test(form.normalize('NFC').trim())))return {status:'invalid' as const,message:'Enter one finite verb form.'}
 if(order[0]!==answer.order[0])return {status:'not-target' as const,message:task.instruction}
 if(order[answer.order[0]==='verb'?0:1]!=='verb')return {status:'not-target' as const,message:'Check the finite verb position.'}
 if(task.family==='separable'&&order.at(-1)!=='prefix')return {status:'not-target' as const,message:'Put the separable prefix at the end of this main clause.'}
 if(!answer.order.every((id,index)=>id===order[index]))return {status:'unreviewed' as const,message:'This arrangement has not been checked. Compare with an example.'}
 if(answer.form&&form!.normalize('NFC').trim().toLocaleLowerCase('de-DE')!==answer.form)return {status:'not-target' as const,message:'Check the verb form for the requested subject.'}
 return {status:'correct' as const,de:answer.de,variant:false}
}
