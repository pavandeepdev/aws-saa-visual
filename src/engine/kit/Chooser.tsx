import { useState } from 'react'

export interface Fork {
  ask: string
  options: { label: string; go: string }[]
}
export interface Answer {
  answer: string
  why: string
  /** Words in an exam question that lead here. */
  clue?: string
}

/** A decision tree, walked one question at a time. */
export function Chooser({ try: hint, start, tree }: { try: string; start: string; tree: Record<string, Fork | Answer> }) {
  const [path, setPath] = useState<{ at: string; label: string }[]>([])
  const node = tree[path.at(-1)?.at ?? start]
  let at = start
  const crumbs = path.map((p) => {
    const ask = (tree[at] as Fork).ask
    at = p.at
    return { ask, label: p.label }
  })
  return (
    <>
      <p className="try">{hint}</p>
      {crumbs.length > 0 && (
        <ol className="crumbs">
          {crumbs.map((c, i) => <li key={c.ask}><span>{c.ask}</span> <button type="button" onClick={() => setPath(path.slice(0, i))} aria-label={`Change answer: ${c.label}`}>{c.label}</button></li>)}
        </ol>
      )}
      <div className="fork" aria-live="polite">
        {'ask' in node ? (
          <>
            <b>{node.ask}</b>
            <div className="fork-options">
              {node.options.map((o) => <button key={o.label} type="button" onClick={() => setPath([...path, { at: o.go, label: o.label }])}>{o.label}</button>)}
            </div>
          </>
        ) : (
          <div className="fork-answer">
            <strong>{node.answer}</strong>
            <span>{node.why}</span>
            {node.clue && <span><b>Exam words: </b>{node.clue}</span>}
          </div>
        )}
      </div>
      {path.length > 0 && <div className="row-buttons"><button type="button" onClick={() => setPath([])}>Start again</button></div>}
    </>
  )
}
