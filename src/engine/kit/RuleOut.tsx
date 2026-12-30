import { useState } from 'react'

/** The exam method: switch on what the question demands and watch wrong answers drop out. */
export function RuleOut({ try: hint, needs, options }: {
  try: string
  needs: { id: string; label: string; on?: boolean }[]
  /** fails: need id to the reason this option cannot meet it. */
  options: { name: string; note: string; fails: Record<string, string> }[]
}) {
  const [on, setOn] = useState(needs.filter((n) => n.on).map((n) => n.id))
  const judged = options.map((o) => ({ ...o, reason: on.map((id) => o.fails[id]).find(Boolean) }))
  const left = judged.filter((o) => !o.reason)
  return (
    <>
      <p className="try">{hint}</p>
      <div className="choice" role="group" aria-label="The question asks for">
        <span className="choice-label">The question asks for</span>
        {needs.map((n) => (
          <button key={n.id} type="button" aria-pressed={on.includes(n.id)} onClick={() => setOn(on.includes(n.id) ? on.filter((x) => x !== n.id) : [...on, n.id])}>{n.label}</button>
        ))}
      </div>
      <ul className="regions" aria-live="polite">
        {judged.map((o) => (
          <li key={o.name} className={o.reason ? 'out' : left.length === 1 ? 'win' : ''}>
            <b>{o.name}</b>
            <span className="rule-why">{o.reason ? `Out: ${o.reason}` : o.note}</span>
          </li>
        ))}
      </ul>
      <p className="note">{left.length === 0 ? 'No single option meets every need. Look for an answer that combines two of them, or read the question again.' : left.length === 1 ? 'One answer is left.' : `${left.length} answers are left. Add another need.`}</p>
    </>
  )
}
