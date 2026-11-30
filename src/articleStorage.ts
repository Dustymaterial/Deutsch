import { ARTICLE_STORAGE_KEY, emptyArticleProgress, isArticleProgress, mergeArticleProgress, stampArticleAttempt, type ArticleAttempt, type ArticleProgress } from './articleProgress.mjs'
import { withDeckWriteLock } from './deckStorage.ts'
export function readArticleProgress(): ArticleProgress {
  const raw = localStorage.getItem(ARTICLE_STORAGE_KEY)
  if (!raw) return emptyArticleProgress()
  const value: unknown = JSON.parse(raw)
  if (!isArticleProgress(value)) throw new Error('Saved article progress is invalid. Export or restore your data before continuing.')
  return value
}
export async function storeArticleProgress(incoming: ArticleProgress, shouldCommit = () => true): Promise<ArticleProgress> {
  return withDeckWriteLock(() => {
    if (!shouldCommit()) throw new DOMException('Account changed.', 'AbortError')
    const next = mergeArticleProgress(readArticleProgress(), incoming)
    localStorage.setItem(ARTICLE_STORAGE_KEY, JSON.stringify(next))
    return next
  })
}

export async function storeArticleAttempt(attempt: ArticleAttempt, shouldCommit = () => true): Promise<ArticleProgress> {
  return withDeckWriteLock(() => {
    if (!shouldCommit()) throw new DOMException('Account changed.', 'AbortError')
    const current = readArticleProgress()
    const next = mergeArticleProgress(current, { version: 1, attempts: [stampArticleAttempt(current, attempt)] })
    localStorage.setItem(ARTICLE_STORAGE_KEY, JSON.stringify(next))
    return next
  })
}
