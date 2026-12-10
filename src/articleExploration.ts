import {extendedArticleTasks} from './articleExtensions.ts'
import {articlePluralExamples} from './articlePluralExamples.ts'
import {articleNouns} from './articleExamples.ts'
import {articleForm,type NounArticle} from './articleForms.ts'
export type ExplorationCase='Nominativ'|'Akkusativ'|'Dativ'
export type ExplorationNumber='singular'|'plural'
export type ExplorationFamily='definite'|'indefinite'
export type ArticleScenario={key:string;nounId:string;word:string;meaning:string;gender:NounArticle;grammaticalCase:ExplorationCase;family:ExplorationFamily;variant:number;number:ExplorationNumber;article:string;phrase:string;before:string;after:string;de:string;en:string;role:'subject'|'accusative object'|'dative object';roleHint:string;reference:string}
const cases=['Nominativ','Akkusativ'] as const
const families=['definite','indefinite'] as const
const scenarios=new Map<string,ArticleScenario>()
const identity=(nounId:string,grammaticalCase:string,family:string,variant:number)=>`explore:articles:v1:${nounId}:${grammaticalCase}:${family}:${variant}`
for(const noun of articleNouns)for(const grammaticalCase of cases)for(const family of families){
 const examples=grammaticalCase==='Nominativ'?noun.nominative:noun.accusative
 examples.forEach((example,variant)=>{
  // Only the article of an already-authored noun phrase may vary.
  const marker=`___ ${noun.word}`
  if(example.de.split('___').length!==2||example.en.split('___').length!==2||!example.de.includes(marker))return
  const article=articleForm(noun.article,grammaticalCase,family)
  const [before,after]=example.de.split(marker)
  const rawPhrase=`${article} ${noun.word}`,phrase=before?rawPhrase:rawPhrase[0].toLocaleUpperCase('de-DE')+rawPhrase.slice(1)
  const englishArticle=family==='definite'?'the':noun.englishIndefinite??'a'
  const rawEnglish=example.en.replace('___',englishArticle),en=rawEnglish[0].toLocaleUpperCase('en-US')+rawEnglish.slice(1)
  const key=identity(noun.id,grammaticalCase,family,variant)
  scenarios.set(key,{key,nounId:noun.id,word:noun.word,meaning:noun.meaning,gender:noun.article,grammaticalCase,family,variant,number:'singular',article,phrase,before,after,de:before+phrase+after,en,
   role:grammaticalCase==='Nominativ'?'subject':'accusative object',roleHint:example.roleHint,
   reference:family==='definite'?`The listener knows which ${noun.meaning} is meant.`:`One ${noun.meaning} is introduced without identifying it to the listener.`})
 })
}
for(const noun of articleNouns){
 const plural=Object.hasOwn(articlePluralExamples,noun.id)?articlePluralExamples[noun.id]:null
 if(!plural||noun.plural!==`die ${plural.word}`)continue
 for(const grammaticalCase of cases)for(const family of families){
  const examples=grammaticalCase==='Nominativ'?plural.nominative:plural.accusative
  examples.forEach(([de,en],variant)=>{
   const marker=`___ ${plural.word}`
   if(de.split('___').length!==2||en.split('___').length!==2||!de.includes(marker))return
   const article=family==='definite'?'die':'',rawPhrase=article?`${article} ${plural.word}`:plural.word
   const [before,after]=de.split(marker),phrase=before?rawPhrase:rawPhrase[0].toLocaleUpperCase('de-DE')+rawPhrase.slice(1)
   const rawEnglish=en.replace('___',family==='definite'?'the':'some')
   const key=`explore:articles:v2:${noun.id}:plural:${grammaticalCase}:${family}:${variant}`
   scenarios.set(key,{key,nounId:noun.id,word:plural.word,meaning:plural.meaning,gender:noun.article,grammaticalCase,family,variant,number:'plural',article,phrase,before,after,de:before+phrase+after,en:rawEnglish[0].toLocaleUpperCase('en-US')+rawEnglish.slice(1),
    role:grammaticalCase==='Nominativ'?'subject':'accusative object',
    roleHint:`The phrase ${plural.word} is ${grammaticalCase==='Nominativ'?'the subject':'an Akkusativ object'} in this sentence.`,
    reference:family==='definite'?`The listener knows which ${plural.meaning} are meant.`:`Some ${plural.meaning} are introduced without identifying them to the listener.`})
  })
 }
}
for(const family of families)for(const task of extendedArticleTasks(family,'mein',['Dativ'])){
 if(task.answerKind==='phrase'||!task.sentence||!task.translation||!task.roleHint)continue
 const nounId=task.nounId.replace(/^article-/,''),noun=articleNouns.find(noun=>noun.id===nounId)
 const number=task.number??'singular',variant=task.variant??0,marker=`___ ${task.word}`
 if(!noun||!task.prompt.includes(marker))continue
 const [before,after]=task.prompt.split(marker),article=task.expected==='—'?'':task.expected
 const raw=article?`${article} ${task.word}`:task.word,phrase=before?raw:raw[0].toLocaleUpperCase('de-DE')+raw.slice(1)
 const key=`explore:articles:v3:${nounId}:${number}:Dativ:${family}:${variant}`
 scenarios.set(key,{key,nounId,word:task.word,meaning:task.meaning??noun.meaning,gender:noun.article,grammaticalCase:'Dativ',family,variant,number,article,phrase,before,after,de:task.sentence,en:task.translation,
  role:'dative object',roleHint:task.roleHint,reference:family==='definite'?`The listener knows which ${task.meaning??noun.meaning} ${number==='plural'?'are':'is'} meant.`:`The ${number==='plural'?'plural nouns are':'noun is'} introduced without identifying ${number==='plural'?'them':'it'} to the listener.`})
}
export function articleExplorationNouns(){return articleNouns.map(({id,word,meaning,article})=>({id,word,meaning,article}))}
export function articleScenario(nounId:string,grammaticalCase:string,family:string,variant=0,number:ExplorationNumber='singular'):ArticleScenario|null{
 if(number!=='singular'&&number!=='plural')return null
 const scenario=scenarios.get(grammaticalCase==='Dativ'?`explore:articles:v3:${nounId}:${number}:Dativ:${family}:${variant}`:number==='singular'?identity(nounId,grammaticalCase,family,variant):`explore:articles:v2:${nounId}:plural:${grammaticalCase}:${family}:${variant}`)
 return scenario?{...scenario}:null
}
export function articleScenarios():ArticleScenario[]{return [...scenarios.values()].map(scenario=>({...scenario}))}

export function articleExplorationContrast(nounId:string,family:string,number:ExplorationNumber='singular',includeDative=false){
 const subject=articleScenario(nounId,'Nominativ',family,0,number),object=articleScenario(nounId,'Akkusativ',family,0,number)
 if(!subject||!object)return null
 const explanation=number==='plural'&&family==='indefinite'?'Indefinite plural uses no article here. The noun phrase still has different roles.'
  :subject.article===object.article?'The article stays the same between Nominativ and Akkusativ. The noun phrase has different roles.'
  :`The article changes from ${subject.article} to ${object.article} as the noun phrase changes role.`
 const dative=includeDative?articleScenario(nounId,'Dativ',family,0,number):null
 return {...(dative?{dative:dative.de,dativeTarget:dative.phrase}:{}),nominative:subject.de,nominativeTarget:subject.phrase,accusative:object.de,accusativeTarget:object.phrase,explanation:explanation+(dative?` Dativ uses ${dative.phrase}.`:'')}
}
