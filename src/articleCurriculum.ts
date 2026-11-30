import type { Card } from './deckImport'
import { getNounFormInfo } from './nounForms.ts'
import { articleReviewState, type ArticleProgress, type ArticleSkill } from './articleProgress.mjs'
export type ArticleTrack = ArticleSkill | 'mixed'
export type NounArticle = 'der' | 'die' | 'das'
export type ArticleTask = {
  key: string; nounId: string; skill: ArticleSkill; word: string; prompt: string; expected: string
  explanation: string; sentence?: string; translation?: string; gender?: NounArticle; meaning?: string
  family?: 'definite' | 'indefinite'; grammaticalCase?: 'Nominativ' | 'Akkusativ'; plural?: string; card?: Card
}
// Original instructional examples, with explicit target forms. No arbitrary noun substitution.
const nouns = [
  { id:'hund', word:'Hund', article:'der', meaning:'dog', plural:'die Hunde', nom:'___ Hund schläft.', acc:'Ich sehe ___ Hund.', nomEn:'The dog is sleeping.', accEn:'I see the dog.' },
  { id:'schluessel', word:'Schlüssel', article:'der', meaning:'key', plural:'die Schlüssel', nom:'___ Schlüssel liegt hier.', acc:'Ich brauche ___ Schlüssel.', nomEn:'The key is lying here.', accEn:'I need the key.' },
  { id:'tasche', word:'Tasche', article:'die', meaning:'bag', plural:'die Taschen', nom:'___ Tasche ist schwer.', acc:'Ich trage ___ Tasche.', nomEn:'The bag is heavy.', accEn:'I am carrying the bag.' },
  { id:'frau', word:'Frau', article:'die', meaning:'woman', plural:'die Frauen', nom:'___ Frau liest.', acc:'Ich sehe ___ Frau.', nomEn:'The woman is reading.', accEn:'I see the woman.' },
  { id:'buch', word:'Buch', article:'das', meaning:'book', plural:'die Bücher', nom:'___ Buch liegt hier.', acc:'Ich lese ___ Buch.', nomEn:'The book is lying here.', accEn:'I am reading the book.' },
  { id:'kind', word:'Kind', article:'das', meaning:'child', plural:'die Kinder', nom:'___ Kind spielt.', acc:'Ich sehe ___ Kind.', nomEn:'The child is playing.', accEn:'I see the child.' },
] as const
export const genderName = (article: NounArticle) => ({ der:'masculine', die:'feminine', das:'neuter' })[article]
export function articleForm(article: NounArticle, grammaticalCase: 'Nominativ'|'Akkusativ', family: 'definite'|'indefinite', plural = false) {
  if (plural) return family === 'definite' ? 'die' : '—'
  if (family === 'definite') return grammaticalCase === 'Akkusativ' && article === 'der' ? 'den' : article
  return article === 'die' ? 'eine' : article === 'der' && grammaticalCase === 'Akkusativ' ? 'einen' : 'ein'
}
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
  if (beginner) for (const noun of nouns) {
    if (known.has(JSON.stringify([noun.word.toLocaleLowerCase('de-DE'),noun.article]))) continue
    tasks.push({key:`gender:beginner:v1:${noun.id}`,nounId:`article-${noun.id}`,skill:'gender',word:noun.word,prompt:`___ ${noun.word}`,expected:noun.article,gender:noun.article,meaning:noun.meaning,plural:noun.plural,
      sentence:noun.nom.replace('___',noun.article),translation:noun.nomEn,explanation:`${noun.article} ${noun.word} is ${genderName(noun.article)}. Learn the article with the noun.`})
  }
  return tasks
}
export const caseTasks: ArticleTask[] = [
  { word:'Frau', prompt:'Die Frau liest.', translation:'The woman is reading.', expected:'Nominativ', explanation:'Die Frau is the subject: the person who is reading.' },
  { word:'Frau', prompt:'Ich sehe die Frau.', translation:'I see the woman.', expected:'Akkusativ', explanation:'Die Frau is the direct object of sehen here. Ich is the subject.' },
  { word:'Buch', prompt:'Das Buch liegt hier.', translation:'The book is lying here.', expected:'Nominativ', explanation:'Das Buch is the subject. A sentence does not need an action for its subject to be nominative.' },
  { word:'Buch', prompt:'Ich lese das Buch.', translation:'I am reading the book.', expected:'Akkusativ', explanation:'Das Buch is the direct object of lesen here.' },
  { word:'Tasche', prompt:'Das ist eine Tasche.', translation:'That is a bag.', expected:'Nominativ', explanation:'Eine Tasche identifies the subject after sein. It is a nominative predicate, not an accusative object.' },
  { word:'Hund', prompt:'Den Hund sieht der Mann.', translation:'The man sees the dog.', expected:'Akkusativ', explanation:'Den Hund is the accusative object even at the beginning. Der Mann is the subject. Word order alone does not determine case.' },
].map((task,i) => ({...task, key:`case:v1:${i}`,nounId:`article-${nouns.find(noun => noun.word === task.word)?.id ?? task.word}`,skill:'case'}))
export const formTasks: ArticleTask[] = nouns.flatMap((noun) => (['Nominativ','Akkusativ'] as const).flatMap((grammaticalCase) => (['definite','indefinite'] as const).map((family) => {
  const expected = articleForm(noun.article,grammaticalCase,family)
  const prompt = grammaticalCase === 'Nominativ' ? noun.nom : noun.acc
  const translation = (grammaticalCase === 'Nominativ' ? noun.nomEn : noun.accEn).replace(/\b[Tt]he\b/, family === 'indefinite' ? (grammaticalCase === 'Nominativ' ? 'A' : 'a') : (grammaticalCase === 'Nominativ' ? 'The' : 'the'))
  return {key:`form:v1:${noun.id}:${grammaticalCase}:${family}`,nounId:`article-${noun.id}`,skill:'form' as const,word:noun.word,prompt,expected,gender:noun.article,meaning:noun.meaning,family,grammaticalCase,sentence:prompt.replace('___',expected),translation,
    explanation:`${noun.word} is ${genderName(noun.article)}. Here it is ${grammaticalCase}: ${family} article ${expected}. ${noun.article === 'der' ? 'Masculine singular changes from der to den, or ein to einen, in Akkusativ.' : 'This form is the same in Nominativ and Akkusativ.'}`}
})))
for (const grammaticalCase of ['Nominativ','Akkusativ'] as const) for (const family of ['definite','indefinite'] as const) {
  const expected=articleForm('das',grammaticalCase,family,true)
  const prompt=grammaticalCase==='Nominativ'?'___ Bücher liegen hier.':'Ich lese ___ Bücher.'
  formTasks.push({key:`form:v1:plural:${grammaticalCase}:${family}`,nounId:'article-buch',skill:'form',word:'Bücher',prompt,expected,family,grammaticalCase,sentence:prompt.replace('___',expected==='—'?'':expected).replace(/\s{2,}/g,' ').trim(),
    translation:grammaticalCase==='Nominativ'?(family==='definite'?'The books are lying here.':'Books are lying here.'):(family==='definite'?'I am reading the books.':'I am reading books.'),
    explanation:family==='indefinite'?'Ein has no ordinary plural article. Use no article here.':'The definite plural article is die in both Nominativ and Akkusativ.'})
}
export const referenceTasks: ArticleTask[] = [
  {word:'Hund',prompt:'I see a dog. It has not been identified before. Which article family introduces it?',expected:'indefinite',sentence:'Ich sehe einen Hund.',explanation:'Einen introduces an unidentified dog. The noun is masculine and the object is accusative.'},
  {word:'Hund',prompt:'A dog has just been introduced. Now say that the same dog is sleeping. Which article family refers back to it?',expected:'definite',sentence:'Der Hund schläft.',explanation:'Der refers to the dog already introduced. Here it is the nominative subject.'},
  {word:'Buch',prompt:'Both people know which book is meant. Say that you are reading that book. Which article family identifies it?',expected:'definite',sentence:'Ich lese das Buch.',explanation:'Das identifies the known book. Definite does not mean the noun must have been mentioned in the previous sentence.'},
].map((task,i)=>({...task,key:`reference:v1:${i}`,nounId:`article-${nouns.find(noun => noun.word === task.word)?.id ?? task.word}`,skill:'reference'}))
export function articlePool(cards:Card[], beginner:boolean, track:ArticleTrack) {
  const personal = genderTasks(cards,beginner)
  const nounIds = new Map(nouns.map(noun => [
    `article-${noun.id}`,
    personal.find(task => task.word === noun.word && task.gender === noun.article)?.nounId ?? `article-${noun.id}`,
  ]))
  const sentenceTasks = [...caseTasks,...formTasks,...referenceTasks].map(task => ({...task,nounId:nounIds.get(task.nounId) ?? task.nounId}))
  const pool=[...personal,...sentenceTasks]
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
export function correctArticleAnswer(task:ArticleTask, response:string) {
  const normalize=(value:string)=>value.normalize('NFC').trim().toLocaleLowerCase('de-DE').replace(/[.!?]$/,'')
  return task.expected==='—' ? ['—','–','-','none','no article'].includes(normalize(response)) : normalize(response)===normalize(task.expected)
}
