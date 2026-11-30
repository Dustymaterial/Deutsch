export type ArticleSkill = 'gender' | 'case' | 'form' | 'reference'
export type ArticleHelp = 'role' | 'gender' | 'case' | 'family' | 'reference' | 'choices' | 'contrast'
export type ArticleCheck = { skill: ArticleSkill; response: string; correct: boolean }
export type ArticleAttempt = { id: string; key: string; nounId: string; skill: ArticleSkill; at: string; correct: boolean; assisted: boolean; response: string; nextDueAt?: string; help?: ArticleHelp[]; kind?: 'repair'; sourceAttemptId?: string; checks?: ArticleCheck[] }
export type ArticleProgress = { version: 1; attempts: ArticleAttempt[] }
export const ARTICLE_STORAGE_KEY: string
export const MAX_ARTICLE_ATTEMPTS: number
export function emptyArticleProgress(): ArticleProgress
export function isArticleProgress(value: unknown): value is ArticleProgress
export function mergeArticleProgress(left?: ArticleProgress, right?: ArticleProgress): ArticleProgress
export function articleReviewState(progress: ArticleProgress, key: string): { due: number; streak: number; attempts: number }
export function stampArticleAttempt(progress: ArticleProgress, attempt: ArticleAttempt): ArticleAttempt
