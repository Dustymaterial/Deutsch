import type {ArticleTask} from './articleCurriculum.ts'
import {articleScenarios,articleExplorationContrast} from './articleExploration.ts'
// New identities keep the existing plural article-only questions intact.
export const pluralPhraseTasks:ArticleTask[]=articleScenarios().filter(s=>s.number==='plural'&&s.grammaticalCase!=='Dativ'&&s.variant===1).map(s=>({
 key:`form:v4:plural-phrase:${s.nounId}:${s.grammaticalCase}:${s.family}:1`,nounId:`article-${s.nounId}`,skill:'form',word:s.word,
 prompt:s.before+'___'+s.after,expected:s.phrase,answerKind:'phrase',basePhrase:s.word,number:'plural',variant:1,
 family:s.family,grammaticalCase:s.grammaticalCase,meaning:s.meaning,context:s.reference,roleHint:s.roleHint,
 sentence:s.de,translation:s.en,explanation:s.family==='definite'?'The definite plural article is die in Nominativ and Akkusativ.':'Use the plural noun without an indefinite article here.',
 answerOptions:[`die ${s.word}`,s.word],contrast:articleExplorationContrast(s.nounId,s.family,'plural')??undefined,
}))
