import { genderName, type ArticleTask } from './articleCurriculum.ts'
import type { ArticleHelp, ArticleSkill } from './articleProgress.mjs'

export type ArticleHint = { id: ArticleHelp; text?: string }
export function articleHints(task: ArticleTask): ArticleHint[] {
  const hints: ArticleHint[] = []
  if (task.roleHint) hints.push({ id: 'role', text: task.roleHint })
  if (task.gender && (task.skill === 'gender' || task.skill === 'form')) hints.push({ id: 'gender', text: `${task.word} is ${genderName(task.gender)}.` })
  if (task.skill === 'form' && task.grammaticalCase) hints.push({ id: 'case', text: `${task.word} takes ${task.grammaticalCase} here.` })
  if (task.skill === 'case') hints.push({ id: 'case', text: 'The subject uses Nominativ. A direct object of sehen or lesen uses Akkusativ. A phrase identifying the subject after sein uses Nominativ.' })
  if (task.skill === 'reference') hints.push({ id: 'family', text: 'A definite article identifies a known noun. An indefinite article introduces an unidentified one.' })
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
  if ((task.skill === 'gender' || task.skill === 'form') && task.gender) steps.push({
    skill: 'gender', question: `What is the base article for ${task.word}?`, expected: task.gender,
    choices: ['der','die','das'], explanation: `${task.gender} ${task.word} is ${genderName(task.gender)}.`,
  })
  if (task.skill === 'case' || task.skill === 'form') steps.push({
    skill: 'case', question: `Which case does ${task.word} take here?`, expected: task.grammaticalCase ?? task.expected,
    choices: ['Nominativ','Akkusativ'], explanation: `${task.roleHint ?? task.explanation} ${task.word} takes ${task.grammaticalCase ?? task.expected}.`,
  })
  if (task.skill === 'reference' || (task.skill === 'form' && task.family)) steps.push({
    skill: 'reference', question: task.skill === 'reference' ? 'Which article family fits the context?' : 'Which article family is requested?',
    expected: task.family ?? task.expected, choices: ['definite','indefinite'],
    explanation: task.skill === 'reference' ? task.explanation : `This question asks for ${task.family === 'definite' ? 'the definite' : 'an indefinite'} article.`,
  })
  if (task.skill === 'form') steps.push({skill:'form',question:'Complete the sentence.',expected:task.expected,explanation:task.explanation})
  return steps
}
export function articleChoices(task: ArticleTask) {
  return task.skill==='gender'?['der','die','das']:task.skill==='case'?['Nominativ','Akkusativ']:task.skill==='reference'?['definite','indefinite']:['der','die','das','den','ein','eine','einen','—']
}
