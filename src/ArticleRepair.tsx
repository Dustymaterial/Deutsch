import { useEffect, useRef, useState } from 'react'
import { articleAnswerUsesVariant, correctArticleAnswer, type ArticleTask } from './articleCurriculum'
import { articleAnswerLabel, articleChoiceLabel, articleRepairSteps } from './articleTeaching'
import type { ArticleAttempt, ArticleCheck, ArticleHelp } from './articleProgress.mjs'

export function ArticleRepair({ task, source, onSave, onComplete, onCancel, onBusyChange }: {
  task: ArticleTask
  source: ArticleAttempt
  onSave: (attempt: ArticleAttempt) => Promise<void>
  onComplete: () => void
  onCancel: () => void
  onBusyChange: (busy: boolean) => void
}) {
  const steps = articleRepairSteps(task)
  const [position, setPosition] = useState(0)
  const [response, setResponse] = useState('')
  const [checks, setChecks] = useState<ArticleCheck[]>([])
  const [result, setResult] = useState<{ correct: boolean; text: string } | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const saving = useRef(false)
  const attemptId = useRef<string | null>(null)
  const heading = useRef<HTMLHeadingElement>(null)
  const step = steps[position]
  useEffect(() => { heading.current?.focus({ preventScroll: true }) }, [position])

  const check = (value: string) => {
    if (!step || !value.trim() || result?.correct || saving.current) return
    const correct = correctArticleAnswer({ ...task, expected: step.expected, accepted:step.skill === 'form' ? task.accepted : undefined, caseSensitive:step.skill === 'form' ? task.caseSensitive : false }, value)
    setResponse(value)
    setChecks(previous => previous.some(item => item.skill === step.skill)
      ? previous : [...previous, { skill: step.skill, response: value.trim(), correct }])
    setResult({ correct, text: correct ? `${step.explanation}${step.skill === 'form' && articleAnswerUsesVariant(task,value) ? ' Your form is also correct.' : ''}` : `Take another look. ${step.explanation}` })
  }
  const next = async () => {
    if (!result?.correct || saving.current) return
    if (position + 1 < steps.length) {
      setPosition(value => value + 1)
      setResponse('')
      setResult(null)
      return
    }
    saving.current = true
    setBusy(true)
    onBusyChange(true)
    setError(null)
    attemptId.current ??= crypto.randomUUID()
    const help: ArticleHelp[] = [...new Set<ArticleHelp>([...(source.help ?? []), 'choices'])]
    try {
      await onSave({ id: attemptId.current, key: task.key, nounId: task.nounId, skill: task.skill,
        at: new Date().toISOString(), correct: true, assisted: true, response: response.trim(),
        kind: 'repair', sourceAttemptId: source.id, help, checks })
      onComplete()
    } catch (failure) {
      setError(failure instanceof Error ? failure.message : 'The correction could not be saved. Try again.')
    } finally {
      saving.current = false
      setBusy(false)
      onBusyChange(false)
    }
  }
  if (!step) return null
  return <section className="articles-repair" aria-label="Guided correction">
    <p className="articles-repair-step">Guided correction · {position + 1}/{steps.length}</p>
    <h3 ref={heading} tabIndex={-1}>{step.question}</h3>
    {step.choices ? <div className="articles-choices" role="group" aria-label={step.question}>
      {step.choices.map(choice => <button type="button" key={choice} disabled={busy || result?.correct} onClick={() => check(choice)}>{articleChoiceLabel(choice)}</button>)}
    </div> : <form onSubmit={event => { event.preventDefault(); check(response) }}>
      <label className="articles-input-label" htmlFor="article-repair-answer">{articleAnswerLabel(task)}</label>
      <input id="article-repair-answer" value={response} onChange={event => setResponse(event.target.value)}
        maxLength={60} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" disabled={busy || result?.correct}/>
      {!result?.correct && <button className="primary-button" type="submit" disabled={!response.trim()}>Check answer</button>}
    </form>}
    {result && <p role="status" className="articles-repair-result" data-correct={result.correct}>{result.text}</p>}
    {error && <p role="alert">{error}</p>}
    {result?.correct && <button className="primary-button" type="button" disabled={busy} onClick={() => void next()}>
      {busy ? 'Saving…' : position + 1 === steps.length ? 'Finish correction' : 'Next step'}
    </button>}
    <button className="quiet-button" type="button" disabled={busy} onClick={onCancel}>Back to answer</button>
  </section>
}
