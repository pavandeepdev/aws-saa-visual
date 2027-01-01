import { useEffect, useState } from 'react'
import { loadAllContent } from '../modules/index.ts'
import { isCorrect } from './grade.ts'
import { buildMock, clock, DOMAINS, domainScores } from './mock.ts'
import { QuestionCard } from './QuestionCard.tsx'
import type { ModuleMeta, Question } from './types.ts'
import { useStored } from './useStored.ts'

type Item = Question & { key: string; meta: ModuleMeta; place: string }
interface Run {
  keys: string[]
  answers: Record<string, number[]>
  flags: string[]
  at: number
  endsAt: number
  done: boolean
}

const SIZES = [
  { size: 65, minutes: 130, label: 'Full exam', note: '65 questions, 130 minutes. Same size as the real one.' },
  { size: 20, minutes: 40, label: 'Short exam', note: '20 questions, 40 minutes.' },
]

export function Mock() {
  const [pool, setPool] = useState<Item[] | null>(null)
  const [failed, setFailed] = useState(false)
  // Kept in the browser, so a reload does not lose a long exam.
  const [run, setRun] = useStored<Run | null>('mock', null)
  const [now, setNow] = useState(Date.now())
  const [sure, setSure] = useState(false)

  useEffect(() => {
    loadAllContent().then(
      (all) => setPool(all.flatMap(({ meta, content }) => content.questions.map((q) => ({ ...q, key: `${meta.id}/${q.id}`, meta, place: content.concepts.find((c) => c.id === q.concept)!.name })))),
      (e) => { console.error(e); setFailed(true) },
    )
  }, [])

  const running = run !== null && !run.done
  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [running])
  useEffect(() => {
    if (run && !run.done && now >= run.endsAt) setRun({ ...run, done: true })
  }, [now, run, setRun])

  if (!pool) return <section className="band"><p role="status">{failed ? 'The questions could not be loaded. Reload the page to try again.' : 'Loading the questions.'}</p></section>

  const items = run?.keys.map((k) => pool.find((q) => q.key === k)).filter((q) => q !== undefined) ?? []

  if (!run || items.length === 0) {
    const start = (size: number, minutes: number) => {
      setNow(Date.now())
      setRun({ keys: buildMock(pool, size).map((q) => q.key), answers: {}, flags: [], at: 0, endsAt: Date.now() + minutes * 60_000, done: false })
    }
    return (
      <section className="band exam">
        <h1>Mock exam</h1>
        <p>Questions come from every module, mixed the way AWS weights the four domains. You see no answers until the end. These are practice questions written for this course, not real exam questions.</p>
        <ul className="domains">
          {DOMAINS.map((d) => <li key={d.id}><span>{d.name}</span><b>{d.weight}%</b><div className="track"><div style={{ width: `${d.weight}%` }} /></div></li>)}
        </ul>
        <div className="mock-sizes">
          {SIZES.filter((s) => pool.length >= s.size).map((s) => (
            <button key={s.size} type="button" className={s.size === 65 ? 'primary' : ''} onClick={() => start(s.size, s.minutes)}><strong>{s.label}</strong><small>{s.note}</small></button>
          ))}
        </div>
        <h2>How to answer an exam question</h2>
        <ol className="method">
          <li><b>Read the last sentence first.</b> It tells you what is being asked.</li>
          <li><b>Find the deciding words.</b> Cheapest, least effort, highly available, real time.</li>
          <li><b>Rule out</b> every option that breaks one of them.</li>
          <li><b>Pick the simplest</b> of what is left. Managed services usually win.</li>
          <li><b>Stuck after 2 minutes?</b> Pick one, flag it and move on. A wrong answer costs nothing extra.</li>
        </ol>
      </section>
    )
  }

  const answered = items.filter((q) => run.answers[q.key]?.length === q.correct.length).length

  if (run.done) {
    const results = items.map((q) => ({ q, right: isCorrect(run.answers[q.key] ?? [], q.correct), domain: q.domain }))
    const right = results.filter((r) => r.right).length
    const percent = Math.round((right / items.length) * 100)
    const wrong = results.filter((r) => !r.right)
    const blank = items.filter((q) => !run.answers[q.key]?.length).length
    return (
      <section className="band exam">
        <h1>{right} of {items.length} right, {percent}%</h1>
        <p>{percent >= 80 ? 'Strong. Repeat this with a fresh exam before you book.' : percent >= 72 ? 'Close to the line. AWS scales the real score, so aim for 80%.' : 'You are not ready for the real exam yet. Learn from the questions below, then try again.'}</p>
        {blank > 0 && <p>You left {blank} {blank === 1 ? 'question' : 'questions'} blank. Blank counts as wrong, as in the real exam.</p>}
        <h2>By exam domain</h2>
        <ul className="domains">
          {domainScores(results).map((d) => (
            <li key={d.id}><span>{d.name}</span><b>{d.right} of {d.total}</b><div className="track"><div style={{ width: `${(d.right / d.total) * 100}%` }} /></div></li>
          ))}
        </ul>
        <p className="row-buttons"><button type="button" className="primary" onClick={() => { setRun(null); setSure(false); scrollTo({ top: 0, behavior: 'instant' }) }}>New exam</button></p>
        {wrong.length > 0 && <h2>Review these {wrong.length}</h2>}
        {wrong.map(({ q }) => (
          <details className="quick" key={q.key}>
            <summary>{q.text.length > 110 ? `${q.text.slice(0, 110).replace(/\s\S*$/, '')}…` : q.text}</summary>
            {!run.answers[q.key]?.length && <p className="note">You did not answer this one.</p>}
            <QuestionCard q={q} name={`review-${q.key}`} seed={`${run.endsAt}${q.key}`} picked={run.answers[q.key] ?? []} checked onPick={() => {}} heading="h3" />
            <p><a href={`#/${q.meta.id}/learn/${q.concept}`}>Learn this again: {q.meta.number}. {q.meta.title}, {q.place}</a></p>
          </details>
        ))}
      </section>
    )
  }

  const at = Math.min(run.at, items.length - 1)
  const q = items[at]
  const go = (n: number) => { setRun({ ...run, at: n }); setSure(false); scrollTo({ top: 0, behavior: 'instant' }) }
  const flagged = run.flags.includes(q.key)
  return (
    <section className="band exam">
      <div className="mock-bar">
        <span>Question {at + 1} of {items.length}</span>
        <b role="timer" className={run.endsAt - now < 5 * 60_000 ? 'say-bad' : ''}>{clock(run.endsAt - now)}</b>
      </div>
      <progress value={answered} max={items.length} aria-label="Answered" />
      <QuestionCard key={q.key} q={q} name={q.key} seed={`${run.endsAt}${q.key}`} picked={run.answers[q.key] ?? []} checked={false} onPick={(p) => setRun({ ...run, answers: { ...run.answers, [q.key]: p } })} />
      <div className="row-buttons">
        <button type="button" disabled={at === 0} onClick={() => go(at - 1)}>Back</button>
        <button type="button" aria-pressed={flagged} onClick={() => setRun({ ...run, flags: flagged ? run.flags.filter((f) => f !== q.key) : [...run.flags, q.key] })}>{flagged ? 'Flagged' : 'Flag'}</button>
        <button type="button" className="primary" disabled={at === items.length - 1} onClick={() => go(at + 1)}>Next</button>
      </div>
      <nav className="mock-grid" aria-label="Questions">
        {items.map((x, i) => {
          const has = run.answers[x.key]?.length === x.correct.length
          const flag = run.flags.includes(x.key)
          return <button key={x.key} type="button" className={`${has ? 'has' : ''}${flag ? ' flag' : ''}`} aria-current={i === at ? 'step' : undefined} aria-label={`Question ${i + 1}${has ? ', answered' : ''}${flag ? ', flagged' : ''}`} onClick={() => go(i)}>{i + 1}</button>
        })}
      </nav>
      <div className="row-buttons">
        {sure ? (
          <>
            <b>{answered === items.length ? 'Finish and see the result?' : `${items.length - answered} questions have no answer. Finish anyway?`}</b>
            <button type="button" className="primary" onClick={() => { setRun({ ...run, done: true }); scrollTo({ top: 0, behavior: 'instant' }) }}>Finish the exam</button>
            <button type="button" onClick={() => setSure(false)}>Keep going</button>
          </>
        ) : <button type="button" onClick={() => setSure(true)}>End the exam</button>}
      </div>
    </section>
  )
}
