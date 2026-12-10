import {pluralPhraseTasks} from './articlePluralTasks.ts'
import {meaningKeys} from './quizMeaning.ts'
import { fixedPrepositionTasks, spatialPrepositionTasks, contractionTasks } from './articlePrepositions.ts'
import { articleForm, type ArticleCase, type ArticleFamily, type NounArticle, type PossessiveStem } from './articleForms.ts'
export { articleForm } from './articleForms.ts'
export type { NounArticle } from './articleForms.ts'
import { dativeCaseTasks, dativeNouns, extendedArticleTasks } from './articleExtensions.ts'
import type { Card } from './deckImport'
import { getNounFormInfo } from './nounForms.ts'
import { articleNouns, type ArticleNoun } from './articleExamples.ts'
import { articleReviewState, type ArticleProgress, type ArticleSkill } from './articleProgress.mjs'
export type ArticleTrack = ArticleSkill | 'reverse' | 'mixed' | 'contrast' | 'dative' | 'negative' | 'possessive' | 'prepositions' | 'spatial' | 'contractions'
export type ArticleTask = {
  key: string; nounId: string; skill: ArticleSkill; word: string; prompt: string; expected: string
  explanation: string; sentence?: string; translation?: string; gender?: NounArticle; meaning?: string
  family?: ArticleFamily; grammaticalCase?: ArticleCase; stem?: PossessiveStem; accepted?: string[]; caseSensitive?: boolean; answerKind?: 'article' | 'phrase' | 'contraction'; answerOptions?: string[]; basePhrase?: string; caseOptions?: ArticleCase[]; plural?: string; card?: Card
  preposition?:string; context?:string; roleHint?: string; variant?: number; number?: 'singular' | 'plural'; contrast?: ArticleContrast
  reverse?:boolean
}
export type ArticleContrast = {
  nominative: string; accusative: string; nominativeTarget: string; accusativeTarget: string; explanation: string; dative?: string; dativeTarget?: string
}
const nouns = articleNouns
// Only the original six nouns are optional additions to personal gender recall.
const beginnerNouns = articleNouns.slice(0, 6)
const fill = (template: string, article: string) => {
  const sentence = template.replace('___', article === '—' ? '' : article).replace(/\s{2,}/g, ' ').trim()
  return sentence.charAt(0).toLocaleUpperCase('de-DE') + sentence.slice(1)
}
const contrastFor = (noun: ArticleNoun, family: 'definite' | 'indefinite'): ArticleContrast => {
  const nom = articleForm(noun.article, 'Nominativ', family)
  const acc = articleForm(noun.article, 'Akkusativ', family)
  return {
    nominative: fill(noun.nominative[0].de, nom), accusative: fill(noun.accusative[0].de, acc),
    nominativeTarget: `${nom} ${noun.word}`, accusativeTarget: `${acc} ${noun.word}`,
    explanation: nom === acc ? `The role changes, but ${nom} stays the same for this noun.` : `The subject uses ${nom}; the accusative object uses ${acc}.`,
  }
}
export const genderName = (article: NounArticle) => ({ der:'masculine', die:'feminine', das:'neuter' })[article]
export function genderTasks(cards: Card[], beginner: boolean): ArticleTask[] {
  const tasks: ArticleTask[] = []
  const known = new Set<string>()
  for (const card of cards) {
    if (card.status !== 'active' || card.category !== 'noun' || !['der','die','das'].includes(card.article ?? '') || getNounFormInfo(card)?.status === 'usually-plural') continue
    const prefix = /^(der|die|das)\s+/i.exec(card.prompt.trim())
    if (prefix && prefix[1].toLowerCase() !== card.article) continue
    const word = card.prompt.trim().replace(/^(der|die|das)\s+/i,'')
    if (!word || word.length > 500 || card.id.length > 200) continue
    const article = card.article as NounArticle
    known.add(JSON.stringify([word.toLocaleLowerCase('de-DE'),article]))
    tasks.push({key:`gender:v1:${JSON.stringify([card.id,word,article])}`,nounId:card.id,skill:'gender',word,prompt:`___ ${word}`,expected:article,gender:article,meaning:card.meaning,plural:card.plural,card,
      explanation:`${article} ${word} is ${genderName(article)}. Learn the article with the noun.`})
  }
  if (beginner) for (const noun of beginnerNouns) {
    if (known.has(JSON.stringify([noun.word.toLocaleLowerCase('de-DE'),noun.article]))) continue
    tasks.push({key:`gender:beginner:v1:${noun.id}`,nounId:`article-${noun.id}`,skill:'gender',word:noun.word,prompt:`___ ${noun.word}`,expected:noun.article,gender:noun.article,meaning:noun.meaning,plural:noun.plural,
      sentence:fill(noun.nominative[0].de,noun.article),translation:fill(noun.nominative[0].en,'the'),explanation:`${noun.article} ${noun.word} is ${genderName(noun.article)}. Learn the article with the noun.`})
  }
  return tasks
}
export function reverseGenderTasks(cards:Card[]):ArticleTask[] {
  const personal=genderTasks(cards,false)
  const owners=new Map<string,Set<string>>()
  const lexical=(task:ArticleTask)=>JSON.stringify([task.word.normalize('NFC').toLocaleLowerCase('de-DE'),task.gender])
  for(const task of personal)for(const key of meaningKeys(task.meaning ?? '')){
    const entries=owners.get(key) ?? new Set<string>();entries.add(lexical(task));owners.set(key,entries)
  }
  return personal.filter(task=>{
    const keys=meaningKeys(task.meaning ?? '')
    return keys.size>0 && (task.meaning?.length ?? 0)<=1000 && `${task.gender} ${task.word}`.length<=60
      && [...keys].every(key=>owners.get(key)?.size===1)
  }).map((task):ArticleTask=>({...task,key:`gender:reverse:v1:${JSON.stringify([task.nounId,task.word,task.gender,task.meaning])}`,
    reverse:true,prompt:task.meaning!,expected:`${task.gender} ${task.word}`,answerKind:'phrase',
    answerOptions:['der','die','das'].map(article=>`${article} ${task.word}`),
    explanation:`Your saved noun is ${task.gender} ${task.word}.`,
  })).filter(task=>task.key.length<=2000)
}
export const caseTasks: ArticleTask[] = [
  { word:'Frau', prompt:'Die Frau liest.', translation:'The woman is reading.', expected:'Nominativ', explanation:'Die Frau is the subject: the person who is reading.' },
  { word:'Frau', prompt:'Ich sehe die Frau.', translation:'I see the woman.', expected:'Akkusativ', explanation:'Die Frau is the direct object of sehen here. Ich is the subject.' },
  { word:'Buch', prompt:'Das Buch liegt hier.', translation:'The book is lying here.', expected:'Nominativ', explanation:'Das Buch is the subject. A sentence does not need an action for its subject to be nominative.' },
  { word:'Buch', prompt:'Ich lese das Buch.', translation:'I am reading the book.', expected:'Akkusativ', explanation:'Das Buch is the direct object of lesen here.' },
  { word:'Tasche', prompt:'Das ist eine Tasche.', translation:'That is a bag.', expected:'Nominativ', explanation:'Eine Tasche identifies the subject after sein. It is a nominative predicate, not an accusative object.' },
  { word:'Hund', prompt:'Den Hund sieht der Mann.', translation:'The man sees the dog.', expected:'Akkusativ', explanation:'Den Hund is the accusative object even at the beginning. Der Mann is the subject. Word order alone does not determine case.' },
].map((task,i) => ({...task, key:`case:v1:${i}`,nounId:`article-${nouns.find(noun => noun.word === task.word)?.id ?? task.word}`,skill:'case',grammaticalCase:task.expected as 'Nominativ'|'Akkusativ',gender:nouns.find(noun=>noun.word===task.word)?.article,roleHint:[
  'Frau names who is reading.', 'Ich is doing the seeing. Frau is the person seen.',
  'Buch is the thing whose location the sentence describes.', 'Ich is doing the reading. Buch is what is read.',
  'Eine Tasche identifies the subject after sein; it is not an object.',
  'Der Mann is doing the seeing. Hund is what he sees, even at the beginning.',
][i]}))
// The first variant keeps the original keys; new sentences get new identities.
export const formTasks: ArticleTask[] = nouns.flatMap(noun => (['Nominativ','Akkusativ'] as const).flatMap(grammaticalCase =>
  (['definite','indefinite'] as const).flatMap(family => {
    const expected = articleForm(noun.article, grammaticalCase, family)
    const examples = grammaticalCase === 'Nominativ' ? noun.nominative : noun.accusative
    return examples.map((example, variant) => ({
      key: variant === 0 ? `form:v1:${noun.id}:${grammaticalCase}:${family}` : `form:v2:${noun.id}:${grammaticalCase}:${family}:${variant}`,
      nounId: `article-${noun.id}`, skill: 'form' as const, word: noun.word, prompt: example.de, expected,
      gender: noun.article, meaning: noun.meaning, family, grammaticalCase, variant, number: 'singular' as const, roleHint: example.roleHint,
      sentence: fill(example.de, expected), translation: fill(example.en, family === 'definite' ? 'the' : noun.englishIndefinite ?? 'a'),
      contrast: contrastFor(noun, family),
      explanation: `${noun.word} is ${genderName(noun.article)}. The ${family} article is ${expected} in ${grammaticalCase}.${noun.article !== 'der' ? ' This form is the same in both cases.' : ''}`,
    }))
  })
))
const pluralExamples = [
  { accHint:'Bücher names what is being read.', id:'plural', nounId:'buch', word:'Bücher', nom:['___ Bücher liegen hier.','Dort liegen ___ Bücher.'], acc:['Ich lese ___ Bücher.','Heute lese ich ___ Bücher.'], nomEn:['___ books are lying here.','___ books are lying there.'], accEn:['I am reading ___ books.','Today, I am reading ___ books.'] },
  { accHint:'Hunde names what is seen.', id:'plural-hunde', nounId:'hund', word:'Hunde', nom:['___ Hunde schlafen.','Hier schlafen ___ Hunde.'], acc:['Ich sehe ___ Hunde.','Die Frau sieht ___ Hunde.'], nomEn:['___ dogs are sleeping.','___ dogs are sleeping here.'], accEn:['I see ___ dogs.','The woman sees ___ dogs.'] },
  { accHint:'Taschen names what is carried.', id:'plural-taschen', nounId:'tasche', word:'Taschen', nom:['___ Taschen sind schwer.','Hier stehen ___ Taschen.'], acc:['Ich trage ___ Taschen.','Die Frau trägt ___ Taschen.'], nomEn:['___ bags are heavy.','___ bags are standing here.'], accEn:['I am carrying ___ bags.','The woman is carrying ___ bags.'] },
]
for (const noun of pluralExamples) for (const grammaticalCase of ['Nominativ','Akkusativ'] as const) for (const family of ['definite','indefinite'] as const) {
  const expected = articleForm('das',grammaticalCase,family,true)
  for (let variant=0; variant<2; variant++) {
    const prompt = (grammaticalCase==='Nominativ'?noun.nom:noun.acc)[variant]
    const english = (grammaticalCase==='Nominativ'?noun.nomEn:noun.accEn)[variant]
    formTasks.push({
      key: variant===0&&noun.id==='plural'?`form:v1:plural:${grammaticalCase}:${family}`:`form:v2:${noun.id}:${grammaticalCase}:${family}:${variant}`,
      nounId:`article-${noun.nounId}`,skill:'form',word:noun.word,prompt,expected,family,grammaticalCase,variant,number:'plural',
      sentence:fill(prompt,expected),translation:fill(english,family==='definite'?'the':'—'),
      roleHint:grammaticalCase==='Nominativ'?`${noun.word} is the subject of this sentence.`:noun.accHint,
      contrast:{nominative:fill(noun.nom[0],expected),accusative:fill(noun.acc[0],expected),nominativeTarget:`${expected==='—'?'':expected+' '}${noun.word}`,accusativeTarget:`${expected==='—'?'':expected+' '}${noun.word}`,explanation:family==='indefinite'?'Ein has no ordinary plural article. Both sentences use no article.':'The role changes; the definite plural article stays die.'},
      explanation:family==='indefinite'?'Ein has no ordinary plural article. Use no article here.':'The definite plural article is die in both Nominativ and Akkusativ.',
    })
  }
}
for (const noun of nouns) for (const grammaticalCase of ['Nominativ','Akkusativ'] as const) {
  const example = (grammaticalCase==='Nominativ'?noun.nominative:noun.accusative)[1]
  caseTasks.push({key:`case:v2:${noun.id}:${grammaticalCase}`,nounId:`article-${noun.id}`,skill:'case',word:noun.word,
    prompt:fill(example.de,articleForm(noun.article,grammaticalCase,'definite')),expected:grammaticalCase,grammaticalCase,
    gender:noun.article,roleHint:example.roleHint,translation:fill(example.en,'the'),explanation:`${example.roleHint} ${noun.word} takes ${grammaticalCase} here.`})
}
export const referenceTasks: ArticleTask[] = [
  {word:'Hund',prompt:'I see a dog. It has not been identified before. Which article family introduces it?',expected:'indefinite',sentence:'Ich sehe einen Hund.',explanation:'Einen introduces an unidentified dog. The noun is masculine and the object is accusative.'},
  {word:'Hund',prompt:'A dog has just been introduced. Now say that the same dog is sleeping. Which article family refers back to it?',expected:'definite',sentence:'Der Hund schläft.',explanation:'Der refers to the dog already introduced. Here it is the nominative subject.'},
  {word:'Buch',prompt:'Both people know which book is meant. Say that you are reading that book. Which article family identifies it?',expected:'definite',sentence:'Ich lese das Buch.',explanation:'Das identifies the known book. Definite does not mean the noun must have been mentioned in the previous sentence.'},
  {word:'Tasche',prompt:'You are introducing a bag for the first time. Which article family fits?',expected:'indefinite',sentence:'Ich trage eine Tasche.',explanation:'Eine introduces a bag that has not been identified.'},
  {word:'Schlüssel',prompt:'Both people know which key is needed. Which article family fits?',expected:'definite',sentence:'Ich brauche den Schlüssel.',explanation:'Den identifies the key already known in context.'},
  {word:'Auto',prompt:'You are introducing a car that the listener has not identified. Which article family fits?',expected:'indefinite',sentence:'Hier steht ein Auto.',explanation:'Ein introduces an unidentified car.'},
  {word:'Tür',prompt:'Both people are looking at the same door. Which article family identifies it?',expected:'definite',sentence:'Die Tür ist offen.',explanation:'Die identifies the door both people can see.'},
  {word:'Apfel',prompt:'You mention an apple for the first time, without identifying a particular one. Which article family fits?',expected:'indefinite',sentence:'Ich esse einen Apfel.',explanation:'Einen introduces an unidentified apple.'},
  {word:'Zeitung',prompt:'A newspaper was just introduced. Now refer to that same newspaper. Which article family fits?',expected:'definite',sentence:'Ich lese die Zeitung.',explanation:'Die refers back to the newspaper already introduced.'},
].map((task,i)=>({...task,key:`reference:v1:${i}`,nounId:`article-${nouns.find(noun => noun.word === task.word)?.id ?? task.word}`,skill:'reference'}))
export function articlePool(cards:Card[], beginner:boolean, track:ArticleTrack, stem:PossessiveStem='mein') {
  if(track==='reverse')return reverseGenderTasks(cards)
  const personal = genderTasks(cards,beginner)
  const prepositions = track === 'prepositions' ? fixedPrepositionTasks : track === 'spatial' ? spatialPrepositionTasks : track === 'contractions' ? contractionTasks : null
  if (prepositions) return prepositions.map(task => ({...task,nounId:personal.find(noun => noun.word === task.word && noun.gender === task.gender)?.nounId ?? task.nounId}))
  const nounIds = new Map([...nouns,...dativeNouns].map(noun => [
    `article-${noun.id}`,
    personal.find(task => task.word === noun.word && task.gender === noun.article)?.nounId ?? `article-${noun.id}`,
  ]))
  const extended = track==='dative' ? [...extendedArticleTasks('definite',stem,['Dativ']),...extendedArticleTasks('indefinite',stem,['Dativ']),...dativeCaseTasks]
    : track==='negative'||track==='possessive' ? extendedArticleTasks(track,stem) : []
  const selectedForms = track==='form'||track==='contrast' ? [...formTasks,...pluralPhraseTasks] : formTasks
  const sentenceTasks = (extended.length?extended:[...caseTasks,...selectedForms,...referenceTasks]).map(task => ({...task,nounId:nounIds.get(task.nounId) ?? task.nounId}))
  const pool=[...personal,...sentenceTasks]
  if (track==='dative'||track==='negative'||track==='possessive') return sentenceTasks
  if (track==='contrast') return pool.filter(task=>task.skill==='form'&&task.variant===1)
  return track==='mixed'?pool:pool.filter(task=>task.skill===track)
}
export function makeArticleSession(pool:ArticleTask[], progress:ArticleProgress, now:number, ahead=false, random= Math.random):ArticleTask[] {
  // Group once: a large personal deck must not scan the entire history per noun.
  const byKey = new Map<string, ArticleProgress['attempts']>()
  for (const attempt of progress.attempts) {
    const events = byKey.get(attempt.key) ?? []
    events.push(attempt)
    byKey.set(attempt.key, events)
  }
  const ranked=pool.map(task=>({task,state:articleReviewState({version:1,attempts:byKey.get(task.key) ?? []},task.key),random:random()}))
    .filter(item=>ahead||item.state.due<=now)
    .sort((a,b)=>Number(a.state.attempts===0)-Number(b.state.attempts===0)||a.state.due-b.state.due||a.random-b.random)
  const session:ArticleTask[]=[]
  const cycle = new Set<ArticleSkill>()
  while (ranked.length && session.length < 8) {
    if (ranked.every(item => cycle.has(item.task.skill))) cycle.clear()
    let next = ranked.findIndex(item => !cycle.has(item.task.skill) && item.task.nounId !== session.at(-1)?.nounId)
    if (next < 0) next = ranked.findIndex(item => !cycle.has(item.task.skill))
    const task = ranked.splice(next, 1)[0].task
    cycle.add(task.skill)
    session.push(task)
  }
  return session
}
const normalizeArticleResponse = (task:ArticleTask,value:string) => {
  const text=value.normalize('NFC').trim().replace(/\s+/g,' ').replace(/[.!?]$/,'')
  return task.caseSensitive?text:text.toLocaleLowerCase('de-DE')
}
export function correctArticleAnswer(task:ArticleTask, response:string) {
  const normalize=(value:string)=>normalizeArticleResponse(task,value)
  return task.expected==='—' ? ['—','–','-','none','no article'].includes(normalize(response)) : [task.expected,...(task.accepted ?? [])].some(expected=>normalize(response)===normalize(expected))
}
export function articleAnswerUsesVariant(task:ArticleTask,response:string) {
  return Boolean(task.accepted?.some(variant=>normalizeArticleResponse(task,variant)===normalizeArticleResponse(task,response)))
}
