import { useState } from 'react'
import { isCorrect } from './grade.ts'
import type { Score } from './Home.tsx'
import { shuffle } from './mock.ts'
import { QuestionCard } from './QuestionCard.tsx'
import { sentence } from './text.ts'
import type { CourseModule } from './types.ts'
import { readStored, writeStored } from './useStored.ts'

export function Exam({ module }: { module: CourseModule }) {
  const { concepts } = module
  // A new order for every attempt, as in the real exam.
  const [questions, setQuestions] = useState(() => shuffle(module.questions))
  const [attempt, setAttempt] = useState(Math.random)
  const [at, setAt] = useState(0)
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [results, setResults] = useState<boolean[]>([])
  const q = questions[at]

  if (!q) {
    const right = results.filter(Boolean).length
    const percent = Math.round((right / questions.length) * 100)
    const weak = concepts.filter((c) => questions.some((x, i) => x.concept === c.id && !results[i]))
    return (
      <section className="band exam">
        <h1>{right} of {questions.length} right</h1>
        <p>That is {percent}%. The real pass mark is 720 out of 1000. AWS scales that score, so aim for 80% or more in practice.</p>
        {weak.length > 0 && (
          <>
            <h2>Go back to these places</h2>
            <ul className="weak">
              {weak.map((c) => <li key={c.id}><a href={`#/${module.id}/learn/${c.id}`}><span className="num">{c.stop}</span>{c.name}</a></li>)}
            </ul>
          </>
        )}
        <p className="row-buttons">
          <button type="button" className="primary" onClick={() => { setQuestions(shuffle(module.questions)); setAttempt(Math.random()); setAt(0); setResults([]); setPicked([]); setChecked(false) }}>Start again</button>
          <a className="button" href="#/mock">Take a mock exam</a>
          <a className="button" href="#/">All modules</a>
        </p>
      </section>
    )
  }

  const place = concepts.find((c) => c.id === q.concept)!
  const good = isCorrect(picked, q.correct)
  const check = () => {
    const all = [...results, good]
    setResults(all)
    setChecked(true)
    if (all.length === questions.length) {
      const right = all.filter(Boolean).length
      const best = readStored<Score | null>(`${module.id}:best`, null)
      if (!best || right / questions.length > best.right / best.total) writeStored(`${module.id}:best`, { right, total: questions.length })
    }
  }
  return (
    <section className="band exam">
      <p className="note">Question {at + 1} of {questions.length}. The real exam gives you about 2 minutes for each.</p>
      <progress value={at + (checked ? 1 : 0)} max={questions.length} aria-label="Progress" />
      <QuestionCard key={q.id} q={q} name={q.id} seed={`${attempt}${q.id}`} picked={picked} checked={checked} onPick={setPicked} />
      {checked && <p className={`result ${good ? 'ok' : 'bad'}`} role="status"><b>{good ? 'Right.' : 'Not right.'}</b> This is place {place.stop} in the picture: {sentence(place.hook)}</p>}
      <p className="row-buttons">
        {checked ? (
          <button type="button" className="primary" onClick={() => { setAt(at + 1); setPicked([]); setChecked(false); scrollTo({ top: 0, behavior: 'instant' }) }}>{at + 1 === questions.length ? 'See the result' : 'Next question'}</button>
        ) : (
          <button type="button" className="primary" disabled={picked.length !== q.correct.length} onClick={check}>Check the answer</button>
        )}
      </p>
    </section>
  )
}
