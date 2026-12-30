import { useState } from 'react'
import type { Versus } from './types.ts'

/** Comparison table. Cells can be hidden so the learner has to recall them. */
export function VersusTable({ versus: v }: { versus: Versus }) {
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState<string[]>([])
  return (
    <div className="versus">
      <div className="versus-head">
        <h3>{v.title}</h3>
        <button type="button" onClick={() => { setHidden(!hidden); setOpen([]) }}>{hidden ? 'Show all' : 'Hide and test me'}</button>
      </div>
      <div className="scroll">
        <table>
          <thead><tr><th><span className="sr">Feature</span></th>{v.columns.map((c) => <th key={c}>{c}</th>)}</tr></thead>
          <tbody>
            {v.rows.map((r) => (
              <tr key={r.label}>
                <th scope="row">{r.label}</th>
                {r.cells.map((c, i) => {
                  const id = `${r.label}-${i}`
                  return (
                    <td key={id}>
                      {hidden && !open.includes(id)
                        ? <button type="button" className="cover" onClick={() => setOpen([...open, id])} aria-label={`Show ${v.columns[i]}, ${r.label}`}>?</button>
                        : c}
                    </td>
                  )
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p className="decide"><b>To decide: </b>{v.decide}</p>
    </div>
  )
}
