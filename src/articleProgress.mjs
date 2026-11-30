// Article attempts are independent of vocabulary review events and schedules.
export const ARTICLE_STORAGE_KEY = 'deutsch-article-practice-v1'
export const MAX_ARTICLE_ATTEMPTS = 10000
export const emptyArticleProgress = () => ({ version: 1, attempts: [] })
export function isArticleProgress(value) {
  return Boolean(value && value.version === 1 && Array.isArray(value.attempts)
    && value.attempts.length <= MAX_ARTICLE_ATTEMPTS
    && value.attempts.every((a) => a && typeof a.id === 'string' && /^[a-zA-Z0-9-]{1,80}$/.test(a.id)
      && typeof a.key === 'string' && a.key.length > 0 && a.key.length <= 2000
      && typeof a.nounId === 'string' && a.nounId.length <= 300
      && ['gender', 'case', 'form', 'reference'].includes(a.skill)
      && typeof a.at === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(a.at) && Number.isFinite(Date.parse(a.at))
      && typeof a.correct === 'boolean' && typeof a.assisted === 'boolean'
      && typeof a.response === 'string' && a.response.length <= 60
      && (a.nextDueAt === undefined || (typeof a.nextDueAt === 'string' && Number.isFinite(Date.parse(a.nextDueAt)) && Date.parse(a.nextDueAt) >= Date.parse(a.at))))
    && new Set(value.attempts.map((a) => a.id)).size === value.attempts.length)
}
export function mergeArticleProgress(left, right) {
  left ??= emptyArticleProgress(); right ??= emptyArticleProgress()
  if (!isArticleProgress(left) || !isArticleProgress(right)) throw new Error('Article progress could not be validated. Existing progress was preserved.')
  const attempts = new Map()
  for (const a of [...left.attempts, ...right.attempts]) {
    const prior = attempts.get(a.id)
    if (prior && ['key','nounId','skill','at','correct','assisted','response'].some((field) => prior[field] !== a[field])) throw new Error('Conflicting article attempts could not be merged.')
    if (prior?.nextDueAt && a.nextDueAt && prior.nextDueAt !== a.nextDueAt) throw new Error('Conflicting article schedules could not be merged.')
    attempts.set(a.id, prior?.nextDueAt ? prior : a)
  }
  if (attempts.size > MAX_ARTICLE_ATTEMPTS) throw new Error('Article history is full. Export a backup; new article attempts cannot be saved.')
  return { version: 1, attempts: [...attempts.values()].sort((a,b) => Date.parse(a.at)-Date.parse(b.at) || a.id.localeCompare(b.id)) }
}
export function articleReviewState(progress, key) {
  const events = progress.attempts.filter((a) => a.key === key)
    .sort((a,b) => Date.parse(a.at)-Date.parse(b.at) || a.id.localeCompare(b.id))
  let streak = 0, due = 0
  for (const event of events) {
    if (event.correct && !event.assisted && Date.parse(event.at) < due) continue
    streak = event.correct && !event.assisted ? streak + 1 : 0
    const days = [1,3,7,14,30][Math.min(4, streak-1)]
    const next = new Date(event.at)
    if (streak) next.setDate(next.getDate() + days)
    else next.setTime(next.getTime() + 600000)
    due = event.nextDueAt ? Date.parse(event.nextDueAt) : next.getTime()
  }
  return { due, streak, attempts: events.length }
}

// Fix the calendar-day result at answer time so another device's timezone cannot move it.
export function stampArticleAttempt(progress, attempt) {
  const previous = progress.attempts.find(event => event.id === attempt.id)
  if (previous) {
    if (['key','nounId','skill','correct','assisted','response'].some(field => previous[field] !== attempt[field])) throw new Error('This article attempt was already saved with a different answer. Start a new question.')
    return previous
  }
  const state = articleReviewState(progress, attempt.key)
  if (attempt.correct && !attempt.assisted && Date.parse(attempt.at) < state.due) return { ...attempt, nextDueAt: new Date(state.due).toISOString() }
  const streak = attempt.correct && !attempt.assisted ? state.streak + 1 : 0
  const next = new Date(attempt.at)
  if (streak) next.setDate(next.getDate() + [1,3,7,14,30][Math.min(4,streak-1)])
  else next.setTime(next.getTime() + 600000)
  return { ...attempt, nextDueAt: next.toISOString() }
}
