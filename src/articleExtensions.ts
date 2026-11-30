import { articleNouns, type ArticleExample } from './articleExamples.ts'
import { articleForm, possessiveVariants, type ArticleCase, type ArticleFamily, type NounArticle, type PossessiveStem } from './articleForms.ts'
import type { ArticleContrast, ArticleTask } from './articleCurriculum'

type Example = ArticleExample & { negativeEn?: string }
type Noun = { id:string; word:string; article:NounArticle; meaning:string; plural?:string; dativePlural?:string; nominative:Example[]; accusative:Example[]; dative:Example[] }
const core = (id: string) => articleNouns.find(noun => noun.id === id)!
// Noun-specific verb contexts. Noun case forms are authored, never guessed from spelling.
export const dativeNouns: Noun[] = [
  { ...core('hund'), dative:[
    {de:'Ich helfe ___ Hund.',en:'I am helping ___ dog.',negativeEn:'I am not helping any dog.',roleHint:'Helfen takes a Dativ object. Hund names who is helped.'},
    {de:'Ich gebe ___ Hund Wasser.',en:'I am giving ___ dog water.',negativeEn:'I am not giving any dog water.',roleHint:'Hund names the recipient of the water. In this geben sentence, it takes Dativ.'},
  ]},
  { ...core('frau'), dative:[
    {de:'Ich helfe ___ Frau.',en:'I am helping ___ woman.',negativeEn:'I am not helping any woman.',roleHint:'Helfen takes a Dativ object. Frau names who is helped.'},
    {de:'Das Buch gehört ___ Frau.',en:'The book belongs to ___ woman.',negativeEn:'The book does not belong to any woman.',roleHint:'Gehören takes Dativ for the person to whom something belongs.'},
  ]},
  { ...core('kind'), dative:[
    {de:'Ich antworte ___ Kind.',en:'I am answering ___ child.',negativeEn:'I am not answering any child.',roleHint:'Antworten takes a Dativ object for the person answered.'},
    {de:'Ich gebe ___ Kind ein Buch.',en:'I am giving ___ child a book.',negativeEn:'I am not giving any child a book.',roleHint:'Kind names the recipient; ein Buch is what is given. Kind takes Dativ here.'},
  ]},
  { ...core('auto'), dative:[
    {de:'Das Fahrrad nähert sich ___ Auto.',en:'The bicycle is approaching ___ car.',negativeEn:'The bicycle is not approaching any car.',roleHint:'Sich nähern takes Dativ. Movement alone does not determine case.'},
    {de:'Das Spielzeug ähnelt ___ Auto.',en:'The toy resembles ___ car.',negativeEn:'The toy does not resemble any car.',roleHint:'Ähneln takes Dativ for what something resembles.'},
  ]},
  { id:'freund',word:'Freund',article:'der',meaning:'friend',plural:'die Freunde',
    nominative:[{de:'___ Freund wartet.',en:'___ friend is waiting.',roleHint:'Freund names who is waiting.'},{de:'Heute kommt ___ Freund.',en:'Today, ___ friend is coming.',roleHint:'Freund names who is coming.'}],
    accusative:[{de:'Ich sehe ___ Freund.',en:'I see ___ friend.',roleHint:'Ich is doing the seeing. Freund is the person seen.'},{de:'Die Frau besucht ___ Freund.',en:'The woman is visiting ___ friend.',roleHint:'Besuchen takes an Akkusativ object for the person visited.'}],
    dative:[{de:'Ich danke ___ Freund.',en:'I am thanking ___ friend.',negativeEn:'I am not thanking any friend.',roleHint:'Danken takes a Dativ object for the person thanked.'},{de:'Die Tasche gehört ___ Freund.',en:'The bag belongs to ___ friend.',negativeEn:'The bag does not belong to any friend.',roleHint:'Gehören takes Dativ for the person to whom something belongs.'}],
  },
  { id:'mutter',word:'Mutter',article:'die',meaning:'mother',plural:'die Mütter',
    nominative:[{de:'___ Mutter liest.',en:'___ mother is reading.',roleHint:'Mutter names who is reading.'},{de:'Hier wartet ___ Mutter.',en:'___ mother is waiting here.',roleHint:'Mutter names who is waiting.'}],
    accusative:[{de:'Ich sehe ___ Mutter.',en:'I see ___ mother.',roleHint:'Ich is doing the seeing. Mutter is the person seen.'},{de:'Das Kind ruft ___ Mutter.',en:'The child is calling ___ mother.',roleHint:'Das Kind is doing the calling. Mutter is the person called.'}],
    dative:[{de:'Ich danke ___ Mutter.',en:'I am thanking ___ mother.',negativeEn:'I am not thanking any mother.',roleHint:'Danken takes Dativ for the person thanked.'},{de:'Das Kind antwortet ___ Mutter.',en:'The child is answering ___ mother.',negativeEn:'The child is not answering any mother.',roleHint:'Antworten takes Dativ for the person answered.'}],
  },
]
const pluralNouns: Noun[] = [
  {id:'kind',word:'Kinder',dativePlural:'Kindern',article:'das',meaning:'children',plural:'Kinder',
    nominative:[{de:'___ Kinder spielen.',en:'___ children are playing.',roleHint:'Kinder names who is playing.'},{de:'Hier spielen ___ Kinder.',en:'___ children are playing here.',roleHint:'Kinder is the subject, even after hier.'}],
    accusative:[{de:'Ich sehe ___ Kinder.',en:'I see ___ children.',roleHint:'Sehen takes Akkusativ for who is seen.'},{de:'Die Frau sieht ___ Kinder.',en:'The woman sees ___ children.',roleHint:'Die Frau is the subject. Kinder is who she sees.'}],
    dative:[{de:'Ich helfe ___ Kindern.',en:'I am helping ___ children.',negativeEn:'I am not helping any children.',roleHint:'Helfen takes Dativ. The plural Kinder becomes Kindern.'},{de:'Die Frau hilft ___ Kindern.',en:'The woman is helping ___ children.',negativeEn:'The woman is not helping any children.',roleHint:'Die Frau is the subject; helfen takes Dativ for Kindern.'}],
  },
  {id:'frau',word:'Frauen',dativePlural:'Frauen',article:'die',meaning:'women',plural:'Frauen',
    nominative:[{de:'___ Frauen warten.',en:'___ women are waiting.',roleHint:'Frauen names who is waiting.'},{de:'Hier warten ___ Frauen.',en:'___ women are waiting here.',roleHint:'Frauen is the subject.'}],
    accusative:[{de:'Ich sehe ___ Frauen.',en:'I see ___ women.',roleHint:'Sehen takes Akkusativ for who is seen.'},{de:'Das Kind sieht ___ Frauen.',en:'The child sees ___ women.',roleHint:'Das Kind is the subject. Frauen names who is seen.'}],
    dative:[{de:'Ich helfe ___ Frauen.',en:'I am helping ___ women.',negativeEn:'I am not helping any women.',roleHint:'Helfen takes Dativ. Frauen already ends in -n and keeps its form.'},{de:'Das Buch gehört ___ Frauen.',en:'The book belongs to ___ women.',negativeEn:'The book does not belong to any women.',roleHint:'Gehören takes Dativ. Frauen keeps its existing -n ending.'}],
  },
  {id:'buch',word:'Bücher',dativePlural:'Büchern',article:'das',meaning:'books',plural:'Bücher',
    nominative:[{de:'___ Bücher liegen hier.',en:'___ books are lying here.',roleHint:'Bücher is the subject.'},{de:'Dort liegen ___ Bücher.',en:'___ books are lying there.',roleHint:'Bücher is the subject after dort.'}],
    accusative:[{de:'Ich lese ___ Bücher.',en:'I am reading ___ books.',roleHint:'Lesen takes Akkusativ for what is read.'},{de:'Die Frau liest ___ Bücher.',en:'The woman is reading ___ books.',roleHint:'Die Frau is the subject. Bücher is what is read.'}],
    dative:[{de:'Ich vertraue ___ Büchern.',en:'I trust ___ books.',negativeEn:'I do not trust any books.',roleHint:'Vertrauen takes Dativ. Bücher becomes Büchern.'},{de:'Die Frau vertraut ___ Büchern.',en:'The woman trusts ___ books.',negativeEn:'The woman does not trust any books.',roleHint:'Vertrauen takes Dativ for Büchern, not an Akkusativ object.'}],
  },
  {id:'auto',word:'Autos',dativePlural:'Autos',article:'das',meaning:'cars',plural:'Autos',
    nominative:[{de:'___ Autos stehen hier.',en:'___ cars are parked here.',roleHint:'Autos is the subject.'},{de:'Hier stehen ___ Autos.',en:'___ cars are parked here.',roleHint:'Autos is the subject after hier.'}],
    accusative:[{de:'Ich sehe ___ Autos.',en:'I see ___ cars.',roleHint:'Sehen takes Akkusativ for what is seen.'},{de:'Die Frau sieht ___ Autos.',en:'The woman sees ___ cars.',roleHint:'Die Frau is the subject. Autos is what is seen.'}],
    dative:[{de:'Ich folge ___ Autos.',en:'I am following ___ cars.',negativeEn:'I am not following any cars.',roleHint:'Folgen takes Dativ. Autos ends in -s and does not add -n.'},{de:'Das Fahrrad folgt ___ Autos.',en:'The bicycle is following ___ cars.',negativeEn:'The bicycle is not following any cars.',roleHint:'Folgen takes Dativ despite movement. Autos keeps its -s plural.'}],
  },
]
const fill = (template:string, form:string) => {
  const text=template.replace('___',form==='—'?'':form).replace(/\s+/g,' ').trim()
  return text.charAt(0).toLocaleUpperCase('de-DE')+text.slice(1)
}
const ownerEnglish:Record<PossessiveStem,string>={mein:'my',dein:'your',sein:'his',ihr:'her',unser:'our',euer:'your',Ihr:'your'}
const examplesFor = (noun:Noun, grammaticalCase:ArticleCase) => grammaticalCase==='Nominativ'?noun.nominative:grammaticalCase==='Akkusativ'?noun.accusative:noun.dative
const datWord = (noun:Noun) => noun.dativePlural ?? noun.word
function makeContrast(noun:Noun,family:ArticleFamily,stem:PossessiveStem,plural:boolean):ArticleContrast {
  const form=(grammaticalCase:ArticleCase)=>articleForm(noun.article,grammaticalCase,family,plural,stem)
  const phrase=(grammaticalCase:ArticleCase)=>`${form(grammaticalCase)==='—'?'':form(grammaticalCase)+' '}${grammaticalCase==='Dativ'&&plural?datWord(noun):noun.word}`
  return {nominative:fill(noun.nominative[0].de,form('Nominativ')),nominativeTarget:phrase('Nominativ'),
    accusative:fill(noun.accusative[0].de,form('Akkusativ')),accusativeTarget:phrase('Akkusativ'),
    dative:fill(noun.dative[0].de,form('Dativ')),dativeTarget:phrase('Dativ'),
    explanation:plural?'The case affects the article and can also change the plural noun.':'The verb and sentence role determine case here; the article follows that case.'}
}
export function extendedArticleTasks(family:ArticleFamily,stem:PossessiveStem='mein',cases:ArticleCase[]=['Nominativ','Akkusativ','Dativ']):ArticleTask[] {
  const tasks:ArticleTask[]=[]
  for(const [nouns,plural] of [[dativeNouns,false],[pluralNouns,true]] as const) for(const noun of nouns) for(const grammaticalCase of cases) {
    const expected=articleForm(noun.article,grammaticalCase,family,plural,stem)
    for(const [variant,example] of examplesFor(noun,grammaticalCase).entries()) {
      const key=`form:v3:${family}:${family==='possessive'?stem+':':''}${noun.id}:${plural?'plural':'singular'}:${grammaticalCase}:${variant}`
      const word=grammaticalCase==='Dativ'&&plural?datWord(noun):noun.word
      const translation=family==='negative'&&example.negativeEn?example.negativeEn:fill(example.en,family==='definite'?'the':family==='negative'?'no':family==='possessive'?ownerEnglish[stem]:plural?'—':'a')
      const nounNote=plural&&grammaticalCase==='Dativ'?` ${noun.word===word?`${noun.word} keeps its plural form.`:`${noun.word} becomes ${word}.`}`:''
      tasks.push({key,nounId:`article-${noun.id}`,skill:'form',word,prompt:example.de,expected,family,grammaticalCase,stem:family==='possessive'?stem:undefined,
        number:plural?'plural':'singular',gender:plural?undefined:noun.article,variant,meaning:noun.meaning,roleHint:example.roleHint,
        sentence:fill(example.de,expected),translation,contrast:makeContrast(noun,family,stem,plural),
        accepted:family==='possessive'?possessiveVariants(stem,expected):undefined,
        caseSensitive:family==='possessive'&&(stem==='Ihr'||(stem==='ihr'&&!example.de.startsWith('___'))),
        explanation:`${family==='possessive'?`The ending follows ${word}, not the owner. `:''}${grammaticalCase} uses ${expected==='—'?'no article':expected} here.${nounNote}${stem==='Ihr'&&family==='possessive'?' Formal address uses a capital I.':''}`,
      })
      if(plural&&grammaticalCase==='Dativ') {
        const phrase=`${expected==='—'?'':expected+' '}${word}`
        tasks.push({...tasks.at(-1)!,key:key+':phrase',prompt:example.de.replace(`___ ${word}`,'___'),expected:phrase,answerKind:'phrase',basePhrase:`die ${noun.word}`,
          accepted:family==='possessive'?possessiveVariants(stem,expected).map(form=>`${form} ${word}`):undefined,
          answerOptions:[phrase,`${expected==='—'?'':expected+' '}${noun.word}`,`die ${noun.word}`].filter((value,index,array)=>array.indexOf(value)===index)})
      }
    }
  }
  return tasks
}
export const dativeCaseTasks:ArticleTask[]=extendedArticleTasks('definite','mein',['Akkusativ','Dativ']).filter(task=>task.answerKind!=='phrase').map(task=>({
  ...task,key:task.key.replace('form:v3','case:v3'),skill:'case',caseOptions:['Nominativ','Akkusativ','Dativ'],prompt:task.sentence!,sentence:undefined,expected:task.grammaticalCase!,accepted:undefined,caseSensitive:false,
  explanation:`${task.roleHint} ${task.word} takes ${task.grammaticalCase}.`,
}))
