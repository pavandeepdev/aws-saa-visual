import { useState } from 'react'

/** Put each item in the right place. Two to four bins. */
export function Sorter({ try: hint, items, bins }: {
  try: string
  items: { name: string; does?: string; bin: string; why: string }[]
  bins: { id: string; label: string; hint?: string }[]
}) {
  const [answers, setAnswers] = useState<string[]>([])
  const done = answers.length === items.length
  const current = items[answers.length]
  const last = answers.length > 0 ? items[answers.length - 1] : null
  const lastRight = last !== null && answers.at(-1) === last.bin
  const right = answers.filter((a, i) => a === items[i].bin).length
  return (
    <>
      <p className="try">{hint}</p>
      <div className="sort-now" aria-live="polite">
        {done
          ? <><b>{right} of {items.length} right</b><span>{right === items.length ? 'All in the right place.' : 'The red ones went to the wrong place first.'}</span></>
          : <><b>{current.name}</b>{current.does && <span>{current.does}</span>}<small>{answers.length + 1} of {items.length}</small></>}
      </div>
      <div className="sort-bins" data-bins={bins.length}>
        {bins.map((b) => (
          <div key={b.id}>
            <button type="button" disabled={done} onClick={() => setAnswers([...answers, b.id])}>
              <strong>{b.label}</strong>{b.hint && <small>{b.hint}</small>}
            </button>
            <div className="chips">
              {items.slice(0, answers.length).map((it, i) => it.bin === b.id && <span key={it.name} className={answers[i] === it.bin ? 'chip' : 'chip missed'}>{it.name}</span>)}
            </div>
          </div>
        ))}
      </div>
      {last && (
        <p className={`result ${lastRight ? 'ok' : 'bad'}`} aria-live="polite">
          <b>{last.name}: {bins.find((b) => b.id === last.bin)?.label}. </b>{last.why}
        </p>
      )}
      {answers.length > 0 && <div className="row-buttons"><button type="button" onClick={() => setAnswers([])}>Start again</button></div>}
    </>
  )
}
