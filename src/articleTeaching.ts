import { articleForm, possessiveOwners } from './articleForms.ts'
import { genderName, type ArticleTask } from './articleCurriculum.ts'
import type { ArticleHelp, ArticleSkill } from './articleProgress.mjs'
import { articleGenderHint } from './articleGenderHints.ts'

export type ArticleHint = { id: ArticleHelp; text?: string; source?: string; lexicalSource?: string }
export function articleHints(task: ArticleTask): ArticleHint[] {
  const hints: ArticleHint[] = []
  if (task.roleHint) hints.push({ id: 'role', text: task.roleHint })
  if (task.gender && (task.skill === 'gender' || task.skill === 'form')) {
    const pattern = task.number !== 'plural' ? articleGenderHint(task.word, task.gender, task.meaning) : null
    hints.push({ id:'gender', ...pattern, text:pattern?.text ?? `${task.word} is ${genderName(task.gender)}.` })
  }
  if (task.skill === 'form' && task.grammaticalCase && !task.preposition) hints.push({ id: 'case', text: `${task.word} takes ${task.grammaticalCase} here.` })
  if (task.skill === 'case' && !task.preposition) hints.push({ id: 'case', text: caseChoices(task).includes('Dativ') ? 'The subject uses Nominativ. Sehen takes an Akkusativ object; helfen and danken take Dativ. Word order alone does not determine case.' : 'The subject uses Nominativ. A direct object of sehen or lesen uses Akkusativ. A phrase identifying the subject after sein uses Nominativ.' })
  if (task.skill === 'reference') hints.push({ id: 'family', text: 'A definite article identifies a known noun. An indefinite article introduces an unidentified one.' })
  if (task.family === 'negative') hints.push({ id:'family', text:'Kein negates an indefinite noun phrase. Its ending follows the noun.' })
  if (task.family === 'possessive') hints.push({ id:'family', text:`The stem points to the owner. Its ending follows the gender, number and case of ${task.word}.${task.stem === 'Ihr' ? ' Formal address uses a capital I.' : ''}` })
  hints.push({ id: 'reference' }, { id: 'choices' })
  return hints
}
export type ArticleRepairStep = {
  skill: ArticleSkill
  question: string
  expected: string
  choices?: string[]
  explanation: string
}
// These are explicit guided checks, not diagnoses inferred from the original answer.
export function articleRepairSteps(task: ArticleTask): ArticleRepairStep[] {
  const steps: ArticleRepairStep[] = []
  if(task.reverse)return [{skill:'gender',question:'Recall the saved noun with its base article.',expected:task.expected,choices:task.answerOptions,explanation:task.explanation}]
  if ((task.skill === 'gender' || task.skill === 'form') && task.gender) steps.push({
    skill: 'gender', question: `What is the base article for ${task.word}?`, expected: task.gender,
    choices: ['der','die','das'], explanation: `${task.gender} ${task.word} is ${genderName(task.gender)}.`,
  })
  if (task.skill === 'case' || task.skill === 'form') steps.push({
    skill: 'case', question: `Which case does ${task.word} take here?`, expected: task.grammaticalCase ?? task.expected,
    choices: caseChoices(task), explanation: `${task.roleHint ?? task.explanation} ${task.word} takes ${task.grammaticalCase ?? task.expected}.`,
  })
  if (task.skill === 'reference' || (task.skill === 'form' && task.family)) steps.push({
    skill: 'reference', question: task.skill === 'reference' ? 'Which article family fits the context?' : 'Which article family is requested?',
    expected: task.family ?? task.expected, choices: task.family === 'negative' || task.family === 'possessive' ? ['definite','indefinite','negative','possessive'] : ['definite','indefinite'],
    explanation: task.skill === 'reference' ? task.explanation : `This question asks for ${familyLabel(task)}.`,
  })
  if (task.skill === 'form') steps.push({skill:'form',question:task.answerKind === 'contraction' ? 'Combine the preposition and article into one word.' : task.answerKind === 'phrase' ? 'Complete the noun phrase.' : 'Complete the sentence.',expected:task.expected,explanation:task.explanation})
  return steps
}
export function caseChoices(task:ArticleTask) {
  return task.caseOptions ?? (task.grammaticalCase === 'Dativ' || task.family === 'negative' || task.family === 'possessive'
    ? ['Nominativ','Akkusativ','Dativ'] : ['Nominativ','Akkusativ'])
}
export function familyLabel(task:ArticleTask) {
  return task.family === 'indefinite' && task.number === 'plural' ? 'an indefinite plural form' : task.family === 'negative' ? 'kein' : task.family === 'possessive'
    ? `the possessive ${possessiveOwners.find(owner => owner.value === task.stem)?.label ?? task.stem ?? 'mein'}`
    : task.family === 'definite' ? 'the definite article' : 'an indefinite article'
}
export function articleInstruction(task:ArticleTask) {
  if(task.reverse)return 'Recall your saved German noun with its article'
  if (task.answerKind === 'contraction') return `Combine ${task.preposition} and the definite article into one word`
  if (task.skill === 'gender') return 'Recall the noun’s article'
  if (task.skill === 'case') return `Which case does ${task.word} take?`
  if (task.skill === 'reference') return 'Choose the article family'
  if (task.answerKind === 'phrase') return `Complete the noun phrase using ${familyLabel(task)}`
  if (task.number === 'plural' && task.family === 'indefinite') return 'Use an indefinite plural form'
  return `Use ${familyLabel(task)}`
}
export function articleAnswerLabel(task:ArticleTask) {
  if (task.skill === 'case') {
    const choices = caseChoices(task)
    return `${choices.slice(0,-1).join(', ')} or ${choices.at(-1)}`
  }
  return task.answerKind === 'contraction' ? 'Contracted form' : task.answerKind === 'phrase' ? 'Noun phrase'
    : task.skill === 'gender' ? 'Article' : task.skill === 'reference' ? 'Definite or indefinite' : 'Article, or - for none'
}
export function articleChoiceLabel(choice:string) {
  return choice === '—' ? 'No article' : choice === 'negative' ? 'kein' : choice === 'possessive' ? 'Possessive' : choice
}
export function articleChoices(task: ArticleTask) {
  if (task.answerOptions) return task.answerOptions
  if (task.skill === 'gender') return ['der','die','das']
  if (task.skill === 'case') return caseChoices(task)
  if (task.skill === 'reference') return ['definite','indefinite']
  return [...new Set((['Nominativ','Akkusativ','Dativ'] as const).flatMap(grammaticalCase =>
    (['der','die','das'] as const).map(article => articleForm(article,grammaticalCase,task.family ?? 'definite',false,task.stem))
    .concat(articleForm('das',grammaticalCase,task.family ?? 'definite',true,task.stem))))]
}
