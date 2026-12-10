import {articleNouns} from './articleExamples.ts'
import {articleForm,type NounArticle} from './articleForms.ts'
export type ExplorationCase='Nominativ'|'Akkusativ'
export type ExplorationFamily='definite'|'indefinite'
export type ArticleScenario={key:string;nounId:string;word:string;meaning:string;gender:NounArticle;grammaticalCase:ExplorationCase;family:ExplorationFamily;variant:number;article:string;phrase:string;before:string;after:string;de:string;en:string;role:'subject'|'accusative object';roleHint:string;reference:string}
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
  scenarios.set(key,{key,nounId:noun.id,word:noun.word,meaning:noun.meaning,gender:noun.article,grammaticalCase,family,variant,article,phrase,before,after,de:before+phrase+after,en,
   role:grammaticalCase==='Nominativ'?'subject':'accusative object',roleHint:example.roleHint,
   reference:family==='definite'?`The listener knows which ${noun.meaning} is meant.`:`One ${noun.meaning} is introduced without identifying it to the listener.`})
 })
}
export function articleExplorationNouns(){return articleNouns.map(({id,word,meaning,article})=>({id,word,meaning,article}))}
export function articleScenario(nounId:string,grammaticalCase:string,family:string,variant=0):ArticleScenario|null{
 const scenario=scenarios.get(identity(nounId,grammaticalCase,family,variant))
 return scenario?{...scenario}:null
}
export function articleScenarios():ArticleScenario[]{return [...scenarios.values()].map(scenario=>({...scenario}))}
