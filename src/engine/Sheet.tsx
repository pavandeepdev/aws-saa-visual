import { useState } from 'react'
import { Soft } from './Soft.tsx'
import type { CourseModule } from './types.ts'
import { VersusTable } from './VersusTable.tsx'

export function Sheet({ module }: { module: CourseModule }) {
  const { Scene, concepts } = module
  const [hidden, setHidden] = useState(false)
  const [open, setOpen] = useState<string[]>([])
  return (
    <section className="band sheet">
      <div className="sheet-head">
        <h1>{module.title}: cheat sheet</h1>
        <div className="row-buttons">
          <button type="button" aria-pressed={hidden} onClick={() => { setHidden(!hidden); setOpen([]) }}>{hidden ? 'Show the answers' : 'Hide the answers and test me'}</button>
          <button type="button" onClick={() => print()}>Print</button>
        </div>
      </div>
      <Scene />
      <div className="sheet-list">
        {concepts.map((c) => (
          <article key={c.id}>
            <h2><span className="num">{c.stop}</span>{c.name}</h2>
            <p className="sheet-hook">{c.hook}</p>
            <ul>
              {c.clues.map((k) => {
                const id = `${c.id}-${k.clue}`
                return <li key={id}>{k.clue}: {hidden && !open.includes(id) ? <button type="button" className="cover" aria-label={`Show the answer for ${k.clue}`} onClick={() => setOpen([...open, id])}>?</button> : <b><Soft text={k.answer} /></b>}</li>
              })}
            </ul>
            <p className="trap"><b>Trap: </b>{c.trap}</p>
          </article>
        ))}
      </div>
      {module.versus.length > 0 && <div className="sheet-versus">{module.versus.map((v) => <VersusTable key={v.title} versus={v} />)}</div>}
    </section>
  )
}
