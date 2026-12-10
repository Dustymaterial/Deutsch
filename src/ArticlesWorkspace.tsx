import {PrepositionExplorer} from './PrepositionExplorer'
import {ArticleMemoryNote} from './ArticleMemoryNote'
import {articleMnemonicText} from './articleMnemonic.mjs'
import {ArticleExplorer,type ArticleExploreSelection} from './ArticleExplorer'
import { useEffect, useMemo, useRef, useState } from 'react'
import type { Card } from './deckImport'
import { articleAnswerUsesVariant, articlePool, correctArticleAnswer, makeArticleSession, type ArticleTask, type ArticleTrack } from './articleCurriculum'
import { articleAnswerLabel, articleChoiceLabel, articleChoices, articleHints, articleInstruction, articleRepairSteps } from './articleTeaching'
import { articleReviewState, type ArticleAttempt, type ArticleHelp, type ArticleProgress } from './articleProgress.mjs'
import { articleOverview, articleResultGroup } from './articleOverview'
import { MenuSelect } from './MenuSelect'
import { possessiveOwners, type PossessiveStem } from './articleForms'
import { PrepositionReference } from './PrepositionReference'
import { ArticleReference } from './ArticleReference'
import { ArticleContrast } from './ArticleContrast'
import { ArticleRepair } from './ArticleRepair'
import { NounPlural } from './NounPlural'
import { WordAudio } from './WordAudio'
import './ArticlesWorkspace.css'

const tracks: { value: ArticleTrack; label: string; detail: string }[] = [
  { value:'gender', label:'Noun gender', detail:'Recall der, die or das for each noun.' },
  { value:'reverse', label:'Noun and article', detail:'Recall your saved German noun from its meaning.' },
  { value:'case', label:'Sentence roles', detail:'Distinguish Nominativ and Akkusativ.' },
  { value:'reference', label:'Definite or indefinite', detail:'Introduce a noun or refer to an identified one.' },
  { value:'form', label:'Articles in sentences', detail:'Use article forms in context.' },
  { value:'contrast', label:'Sentence contrasts', detail:'Compare two roles, then try another example.' },
  { value:'dative', label:'Dativ', detail:'Use Dativ verb contexts and plural noun forms.' },
  { value:'negative', label:'kein', detail:'Negate noun phrases across three cases.' },
  { value:'possessive', label:'Possessives', detail:'Choose an owner and practise the noun’s endings.' },
  { value:'prepositions', label:'Fixed-case prepositions', detail:'Use articles after mit, für, zu and other prepositions.' },
  { value:'spatial', label:'Location or destination', detail:'Choose Dativ or Akkusativ with two-way prepositions.' },
  { value:'contractions', label:'Preposition contractions', detail:'Practise im, ins, am, ans, beim, vom, zum and zur.' },
  { value:'mixed', label:'Mixed practice', detail:'Combine the skills across different questions.' },
]
const lessons: Record<ArticleTrack,string> = {
  reverse:'Type your saved noun with der, die or das. Nouns with known overlapping meanings are left out of this practice.',
  gender:'Learn the noun and article together: der Schlüssel. Gender belongs to the noun; its article form can change with case.',
  case:'Die Frau liest: die Frau is the nominative subject. Ich sehe die Frau: die Frau is an accusative object. The unchanged article does not mean the role is unchanged.',
  reference:'Da ist ein Hund. Der Hund schläft. Ein introduces a dog; der refers to that same, now identified dog.',
  form:'Der Hund schläft. Ich sehe den Hund. Masculine singular changes der to den and ein to einen. Feminine, neuter and plural forms stay the same between these two cases.',
  contrast:'Compare the noun as subject and object, then complete a different sentence. These examples are guided practice.',
  dative:'Ich sehe den Hund. Ich helfe dem Hund. Sehen takes Akkusativ; helfen takes Dativ. With plural nouns, remember both parts: den Kindern, den Frauen, den Autos.',
  negative:'Das ist ein Buch. Das ist kein Buch. Kein negates an indefinite noun phrase and follows its gender, number and case: kein, keine, keinen, keinem, keiner.',
  possessive:'Mein Hund, meine Tasche. The stem points to the owner; the ending follows the noun. The same dog can be sein Hund or ihr Hund. Choose an owner to practise below.',
  prepositions:'The preposition determines case: mit dem Zug, für den Hund. Zu takes Dativ even for a destination: zu der Schule.',
  spatial:'With spatial two-way prepositions, Dativ describes where something is or moves. Akkusativ describes a destination: in dem Park laufen, in den Park hineinlaufen.',
  contractions:'Combine a preposition and an unaccented definite article: in dem → im, in das → ins, zu der → zur. Expanded forms can have other uses; these questions ask for the contraction.',
  mixed:'Combine noun gender, number, sentence role and article family. Ask for help whenever you need a reminder.',
}
export default function ArticlesWorkspace({ cards, progress, onSave, onSaveMnemonic, onClose, onAnswered, onContinue }: {
  cards: Card[]; progress: ArticleProgress; onSave: (attempt: ArticleAttempt) => Promise<void>
  onSaveMnemonic:(card:Card,text:string)=>Promise<void>
  onClose: () => void; onAnswered: (id: string) => void; onContinue: () => void
}) {
  const [now, setNow] = useState(Date.now)
  const [focus, setFocus] = useState<string | null>(null)
  const [beginner, setBeginner] = useState(false)
  const [stem, setStem] = useState<PossessiveStem>('mein')
  const [exploring, setExploring] = useState(false)
  const [prepositionExploring,setPrepositionExploring] = useState(false)
  const [exploreSelection,setExploreSelection] = useState<ArticleExploreSelection|undefined>(undefined)
  const [track, setTrack] = useState<ArticleTrack>('gender')
  const [queue, setQueue] = useState<ArticleTask[] | null>(null)
  const [position, setPosition] = useState(0)
  const [answer, setAnswer] = useState('')
  const [help, setHelp] = useState<ArticleHelp[]>([])
  const [contrastVisible, setContrastVisible] = useState(false)
  const [feedback, setFeedback] = useState<ArticleAttempt | null>(null)
  const [revealed, setRevealed] = useState(false)
  const [repairOpen, setRepairOpen] = useState(false)
  const [repaired, setRepaired] = useState(false)
  const [corrections, setCorrections] = useState(0)
  const [results, setResults] = useState<ArticleAttempt[]>([])
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [complete, setComplete] = useState(false)
  const heading = useRef<HTMLHeadingElement>(null)
  const operation = useRef(false)
  const attemptId = useRef<string | null>(null)
  const feedbackNode = useRef<HTMLDivElement>(null)
  const promptHeading = useRef<HTMLHeadingElement>(null)
  const pool = useMemo(() => articlePool(cards, beginner, track, stem), [cards, beginner, track, stem])
  const task = queue?.[position]
  const personalCard = task?.skill === 'gender' ? cards.find(card=>card.id===task.card?.id && card.prompt===task.card.prompt && card.article===task.gender && card.meaning===task.meaning) : undefined
  const identity = task?.key
  const hints = task ? articleHints(task) : []
  const nextHint = hints.find(hint => !help.includes(hint.id))
  const focusedPool = useMemo(() => focus ? pool.filter(task => articleResultGroup(task) === focus) : pool, [pool, focus])
  const overview = useMemo(() => articleOverview(pool, progress, now), [pool, progress, now])
  const availability = useMemo(() => focus ? articleOverview(focusedPool, progress, now) : overview, [focus, focusedPool, progress, now, overview])
  const focusLabel = overview.groups.find(group => group.id === focus)?.label
  useEffect(() => {
    const update = () => setNow(Date.now())
    const timer = window.setInterval(update, 15000)
    window.addEventListener('focus', update)
    document.addEventListener('visibilitychange', update)
    return () => { window.clearInterval(timer); window.removeEventListener('focus', update); document.removeEventListener('visibilitychange', update) }
  }, [])
  useEffect(() => { heading.current?.focus({ preventScroll:true }) }, [])
  useEffect(() => {
    if (repairOpen) return
    if (feedback) feedbackNode.current?.focus({ preventScroll:true })
    else if (identity) promptHeading.current?.focus({ preventScroll:true })
  }, [identity, feedback, contrastVisible, repairOpen])
  const prepareQuestion = () => {
    setAnswer(''); setHelp(track === 'contrast' ? ['contrast'] : []); setContrastVisible(track === 'contrast')
    setFeedback(null); setError(null); setRevealed(false); setRepairOpen(false); setRepaired(false); attemptId.current = null
  }
  const start = (ahead = false) => {
    const next = makeArticleSession(focusedPool, progress, Date.now(), ahead)
    if (!next.length) {
      setError(pool.length ? 'No article reviews are due. You can practise ahead.' : 'No active nouns with a consistent recorded article are available. Enable the beginner set or add a noun.')
      return
    }
    setQueue(next); setPosition(0); setResults([]); setCorrections(0); setComplete(false); prepareQuestion()
  }
  const submit = async (value = answer, assistance = help) => {
    if (!task || feedback || !value.trim() || operation.current) return
    if (task.skill === 'gender' && !pool.some(entry => entry.key === task.key)) {
      setError('This noun changed or was archived. Return to Articles to start a new session.'); return
    }
    operation.current = true; setBusy(true); setError(null)
    attemptId.current ??= crypto.randomUUID()
    const attempt: ArticleAttempt = { id:attemptId.current, key:task.key, nounId:task.nounId, skill:task.skill,
      at:new Date().toISOString(), correct:correctArticleAnswer(task, value), assisted:assistance.length > 0,
      response:value.trim(), ...(assistance.length ? { help:assistance } : {}) }
    try {
      await onSave(attempt)
      setFeedback(attempt); setResults(current => [...current, attempt]); onAnswered(task.nounId)
    } catch (failure) { setError(failure instanceof Error ? failure.message : 'Article progress could not be saved. Try again.') }
    finally { operation.current = false; setBusy(false) }
  }
  const next = () => {
    onContinue()
    if (position + 1 >= (queue?.length ?? 0)) { setComplete(true); heading.current?.focus({ preventScroll:true }); return }
    setPosition(value => value + 1); prepareQuestion()
  }
  const reset = () => { onContinue(); setQueue(null); setComplete(false); prepareQuestion() }
  const solutionVisible = feedback?.correct || revealed || repaired
  return <section className="articles-workspace" aria-label="Articles practice">
    <div className="articles-heading"><h1 ref={heading} tabIndex={-1}>Articles</h1><button type="button" className="quiet-button" disabled={busy} onClick={onClose}>Back to study</button></div>
    {exploring&&error&&<p role="alert">{error}</p>}
    {!queue ? <>
      <p className="articles-intro">Recall noun gender and use articles in sentences.</p>
      <div className="articles-topics" role="group" aria-label="Article practice">
        <button type="button" aria-pressed={exploring} onClick={() => {setExploring(true);setPrepositionExploring(false)}}><strong>Explore cases</strong><span>Compare case and reference in context.</span></button>
        <button type="button" aria-pressed={prepositionExploring} onClick={()=>{setPrepositionExploring(true);setExploring(false)}}><strong>Explore prepositions</strong><span>See how context and prepositions determine case.</span></button>
        {tracks.map(item => <button type="button" key={item.value} aria-pressed={!exploring && !prepositionExploring && track === item.value}
          onClick={() => { setExploring(false); setPrepositionExploring(false); setTrack(item.value); setFocus(null); setError(null) }}>
          <strong>{item.label}</strong><span>{item.detail}</span>
        </button>)}
      </div>
      {exploring ? <ArticleExplorer initial={exploreSelection} onPractice={(task,selection) => {
        const practiceTrack = task.grammaticalCase==='Dativ'?'dative':'form'
        const scopedTask = articlePool(cards,beginner,practiceTrack,stem).find(candidate=>candidate.key===task.key)
        if(!scopedTask){setError('This example is unavailable. Choose another context.');return}
        setExploreSelection(selection)
        setQueue([scopedTask]); setPosition(0); setResults([]); setCorrections(0); setComplete(false); setTrack(task.grammaticalCase==='Dativ'?'dative':'form'); setFocus(null)
        prepareQuestion(); setHelp(['contrast']); setContrastVisible(false)
      }}/> : prepositionExploring ? <PrepositionExplorer/> : <>
      <div className="articles-lesson"><p>{lessons[track]}</p></div>
      {track === 'possessive' && <div className="articles-select"><span>Owner</span>
        <MenuSelect ariaLabel="Possessive owner" value={stem} options={possessiveOwners} onChange={value => { setStem(value); setFocus(null) }}/>
      </div>}
      <div className="articles-setup">{(track === 'gender' || track === 'mixed') && <>
        <div className="articles-beginner-toggle">
          <span id="articles-beginner-label">Include six beginner nouns in gender recall</span>
          <button className="app-toggle" type="button" role="switch" aria-labelledby="articles-beginner-label" aria-checked={beginner} onClick={() => setBeginner(value => !value)}><span aria-hidden="true" /></button>
        </div>
        <p>{cards.filter(card => card.status === 'active' && card.category === 'noun').length} active nouns in this study set.</p>
      </>}
        {['prepositions','spatial','contractions'].includes(track) && <PrepositionReference/>}
        <ArticleReference key={`${track}:${stem}`} family={track === 'negative' ? 'negative' : track === 'possessive' ? 'possessive' : 'definite'} stem={stem}/>
        <div className="articles-availability">
          {focusLabel && <p>Focus: {focusLabel} <button type="button" className="quiet-button" onClick={() => setFocus(null)}>All questions</button></p>}
          <p><strong>{availability.due} due</strong> · {availability.unseen} new questions</p>
          {availability.nextDue !== null && <p>Next review: <time dateTime={new Date(availability.nextDue).toISOString()}>{new Date(availability.nextDue).toLocaleString()}</time></p>}
          {availability.total === 0 && <p>{track==='reverse'?'No eligible personal nouns with distinct saved meanings and answers up to 60 characters.':'No eligible nouns. Include the beginner set or add a noun with its article.'}</p>}
          {availability.total > 0 && availability.due + availability.unseen === 0 && <p>Nothing due. You can practise ahead.</p>}
        </div>
        {error && <p role="alert">{error}</p>}
        <button type="button" className="primary-button" disabled={availability.due + availability.unseen === 0} onClick={() => start()}>Start practice</button>
        <button type="button" className="quiet-button" disabled={availability.total === 0} onClick={() => start(true)}>Practise ahead</button>
        {overview.groups.some(group => group.unaided + group.helped + group.missed > 0) && <div className="articles-results">
          <h2>Results in this practice</h2>
          <div className="articles-table-wrap"><table>
            <caption>Saved answers, including practice ahead. Guided corrections are separate.</caption>
            <thead><tr><th scope="col">Skill</th><th scope="col">Correct without help</th><th scope="col">Correct with help</th><th scope="col">Missed</th></tr></thead>
            <tbody>{overview.groups.filter(group => group.unaided + group.helped + group.missed > 0).map(group => <tr key={group.id}>
              <th scope="row">{group.label}</th><td>{group.unaided}</td><td>{group.helped}</td><td>{group.missed}</td>
            </tr>)}</tbody>
          </table></div>
          {overview.groups.filter(group => group.suggested).map(group => <div className="articles-focus" key={group.id}>
            <p>{group.label}: {group.recentMisses} misses in your last {group.recentCount} answers.</p>
            <button type="button" className="quiet-button" aria-pressed={focus === group.id} onClick={() => { setFocus(group.id); setError(null) }}>Focus on {group.label.toLowerCase()}</button>
          </div>)}
        </div>}
      </div>
      </>}
    </> : complete ? <div className="articles-summary">
      <h2>Session complete</h2><p>{results.filter(a => a.correct && !a.assisted).length} correct without help · {results.filter(a => a.correct && a.assisted).length} correct with help · {results.filter(a => !a.correct).length} to revisit</p>
      {corrections > 0 && <p>{corrections} guided {corrections === 1 ? 'correction' : 'corrections'} completed</p>}
      <button type="button" className="primary-button" onClick={reset}>Choose practice</button>
    </div> : task ? <>
      <div className="deck-shell deck-shell-expanded articles-deck"><div className="card card-back card-back-3" aria-hidden="true"/><div className="card card-back card-back-2" aria-hidden="true"/>
        <article className="flashcard articles-card" key={task.key}>
          <div className="card-header"><span className="tag">{task.skill === 'gender' ? 'Noun' : task.skill === 'case' ? 'Case' : task.skill === 'reference' ? 'Reference' : 'Article'}</span><span className="progress">{position + 1}/{queue.length}</span></div>
          {contrastVisible && task.contrast ? <>
            <h2 ref={promptHeading} tabIndex={-1} className="articles-comparison-heading">Compare the sentences</h2>
            <ArticleContrast contrast={task.contrast}/>
            <button className="primary-button" type="button" onClick={() => setContrastVisible(false)}>Try an example</button>
          </> : <>
            <p className="articles-instruction" data-family={task.family}>{articleInstruction(task)}</p>
            <h2 ref={promptHeading} tabIndex={-1} className={`articles-prompt${task.skill === 'reference' ? ' articles-context' : task.skill === 'gender' ? '' : ' articles-sentence'}`}>{task.prompt}</h2>
            {task.context && <p className="articles-meaning">{task.context}</p>}
            {task.basePhrase && <p className="articles-meaning" lang="de">Base form: {task.basePhrase}</p>}
            {task.skill === 'gender' && !task.reverse && <p className="articles-meaning">{task.meaning}</p>}
            {feedback ? <div ref={feedbackNode} className="articles-feedback" data-correct={feedback.correct || repaired} tabIndex={-1}>
              <strong role="status">{repaired ? 'Correction complete' : feedback.correct ? 'Correct' : 'Take another look'}</strong>
              <p className="articles-submitted">{repaired ? 'First answer' : 'Your answer'}: {feedback.response}{feedback.assisted ? ' · with help' : ''}</p>
              {repairOpen ? <ArticleRepair task={task} source={feedback} onSave={onSave} onBusyChange={setBusy}
                onCancel={() => setRepairOpen(false)} onComplete={() => { setRepairOpen(false); setRepaired(true); setCorrections(value => value + 1) }}/> : <>
                {solutionVisible && <>
                  <p className="articles-answer">{task.skill === 'gender' && !task.reverse ? `${task.expected} ${task.word}` : task.sentence ?? task.expected}</p>
                  <p>{task.explanation}</p>
                  {feedback.correct && articleAnswerUsesVariant(task,feedback.response) && <p>Your form is also correct.</p>}
                  {task.translation && <p lang="en">{task.translation}</p>}
                  {task.skill === 'gender' && task.card && <><NounPlural card={task.card}/><p lang="de">{task.card.example}</p>{task.card.translation && <p>{task.card.translation}</p>}<WordAudio card={task.card}/></>}
                  {task.skill === 'gender' && !task.card && task.plural && <p>Plural: {task.plural}</p>}
                  {personalCard && <ArticleMemoryNote key={task.key} card={personalCard} onSave={onSaveMnemonic} onBusyChange={setBusy}/>}
                  {task.contrast && <details className="articles-comparison"><summary>Compare sentences</summary><ArticleContrast contrast={task.contrast}/></details>}
                </>}
                {!feedback.correct && !repaired && articleRepairSteps(task).length > 0 && <button className="primary-button" type="button" onClick={() => setRepairOpen(true)}>Work through it</button>}
                {!solutionVisible && <button className="quiet-button" type="button" onClick={() => setRevealed(true)}>Show answer</button>}
                <p className="articles-due">Next article review: {new Date(articleReviewState(progress, task.key).due).toLocaleString()}</p>
                <button type="button" disabled={busy} className={solutionVisible ? 'primary-button' : 'quiet-button'} onClick={next}>{position + 1 === queue.length ? 'Finish session' : 'Next question'}</button>
              </>}
            </div> : <form onSubmit={event => { event.preventDefault(); void submit() }}>
              <label htmlFor="article-answer" className="articles-input-label">{articleAnswerLabel(task)}</label>
              <input id="article-answer" value={answer} onChange={event => setAnswer(event.target.value)} maxLength={60} autoComplete="off" autoCorrect="off" spellCheck={false} autoCapitalize="none" disabled={busy}/>
              {error && <p role="alert">{error}</p>}
              <button type="submit" className="primary-button" disabled={busy || !answer.trim()}>{busy ? 'Saving…' : 'Check answer'}</button>
              {help.some(id => id !== 'contrast') && <div className="articles-help" aria-live="polite">
                {help.includes('gender') && personalCard && articleMnemonicText(personalCard) && <div><strong>Your memory note</strong><p>{articleMnemonicText(personalCard)}</p></div>}
                {hints.filter(hint => help.includes(hint.id)).map(hint => hint.id === 'reference' ? <div key={hint.id}>{task.preposition && <PrepositionReference open/>}<ArticleReference open family={task.family} stem={task.stem}/></div> : hint.id === 'choices' ? <div key={hint.id} className="articles-choices" role="group" aria-label="Guided answers">
                  {articleChoices(task).map(value => <button type="button" key={value} disabled={busy} onClick={() => { setAnswer(value); void submit(value, [...new Set<ArticleHelp>([...help, 'choices'])]) }}>{articleChoiceLabel(value)}</button>)}
                </div> : <div key={hint.id}><p>{hint.text}</p>{hint.source && <p><a href={hint.source} target="_blank" rel="noreferrer">Grammar source</a>{hint.lexicalSource && <> · <a href={hint.lexicalSource} target="_blank" rel="noreferrer">Word source</a></>}</p>}</div>)}
              </div>}
              {nextHint && <button type="button" className="quiet-button" disabled={busy} onClick={() => setHelp(previous => [...new Set<ArticleHelp>([...previous, nextHint.id])])}>
                {nextHint.id === 'reference' ? 'Show article reference' : nextHint.id === 'choices' ? 'Show choices' : help.some(id => id !== 'contrast') ? 'Next hint' : 'Show help'}
              </button>}
            </form>}
          </>}
        </article>
      </div>
      <button type="button" className="quiet-button" disabled={busy} onClick={reset}>End practice</button>
    </> : null}
  </section>
}
