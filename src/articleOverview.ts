import type { ArticleTask } from './articleCurriculum.ts'
import { articleReviewState, type ArticleAttempt, type ArticleProgress } from './articleProgress.mjs'

const skillLabels = { gender:'Noun gender', case:'Sentence roles', reference:'Definite or indefinite', form:'Article forms' }
const familyLabels = { definite:'definite', indefinite:'indefinite', negative:'kein', possessive:'possessive' }
export function articleResultGroup(task: ArticleTask) {
  if(task.reverse)return 'gender:production'
  return task.skill === 'form' && task.family ? `form:${task.family}` : task.skill
}

// Scope observations to currently available exercise identities. Repairs are separate events.
export function articleOverview(pool: ArticleTask[], progress: ArticleProgress, now: number) {
  const tasks = new Map(pool.map(task => [task.key, task]))
  const byKey = new Map<string, ArticleAttempt[]>()
  const groups = new Map<string, { id:string; label:string; unaided:number; helped:number; missed:number; recent:ArticleAttempt[] }>()
  for (const task of tasks.values()) {
    const id = articleResultGroup(task)
    if (!groups.has(id)) groups.set(id, { id, label:task.reverse ? 'Noun and article production' : task.skill === 'form' && task.family ? `Article forms: ${familyLabels[task.family]}` : skillLabels[task.skill], unaided:0, helped:0, missed:0, recent:[] })
  }
  for (const attempt of progress.attempts) {
    const task = tasks.get(attempt.key)
    if (!task || attempt.kind === 'repair') continue
    const events = byKey.get(attempt.key) ?? []
    events.push(attempt); byKey.set(attempt.key, events)
    const group = groups.get(articleResultGroup(task))!
    if (!attempt.correct) group.missed++
    else if (attempt.assisted) group.helped++
    else group.unaided++
    group.recent.push(attempt)
  }
  let due = 0, unseen = 0, nextDue: number | null = null
  for (const task of tasks.values()) {
    const state = articleReviewState({ version:1, attempts:byKey.get(task.key) ?? [] }, task.key)
    if (!state.attempts) unseen++
    else if (state.due <= now) due++
    else nextDue = Math.min(nextDue ?? Infinity, state.due)
  }
  return { due, unseen, nextDue, total:tasks.size, groups:[...groups.values()].map(group => {
    const recent = group.recent.sort((a,b) => Date.parse(b.at)-Date.parse(a.at) || b.id.localeCompare(a.id)).slice(0,5)
    const misses = recent.filter(attempt => !attempt.correct).length
    // A conservative, inspectable suggestion, never an inferred diagnosis or schedule change.
    const suggested = recent.length >= 3 && misses >= 2 && recent[0].correct === false
    return { ...group, recent:undefined, recentCount:recent.length, recentMisses:misses, suggested }
  }) }
}
