import { useState } from 'react'
import { modules } from '../modules/index.ts'
import { isCorrect } from './grade.ts'
import { QuestionCard } from './QuestionCard.tsx'
import { Soft } from './Soft.tsx'
import { ProgressBar } from './ProgressBar.tsx'
import type { Concept, CourseModule, Focus, Question } from './types.ts'
import { useStored } from './useStored.ts'
import { VersusTable } from './VersusTable.tsx'

export const FOCUS: Record<Focus, string> = {
  core: 'Learn this well',
  useful: 'Know the difference',
  name: 'Recognise the name',
}

export function Learn({ module, expert }: { module: CourseModule; expert: boolean }) {
  const { Scene, concepts } = module
  const following = modules[modules.findIndex((m) => m.id === module.id) + 1]
  const [done, setDone] = useStored<string[]>(`${module.id}:done`, [])
  const toggle = (id: string) => setDone(done.includes(id) ? done.filter((d) => d !== id) : [...done, id])
  const go = (stop: number) => {
    const c = concepts.find((x) => x.stop === stop)!
    const hash = `#/${module.id}/learn/${c.id}`
    if (location.hash === hash) document.getElementById(c.id)?.scrollIntoView()
    else location.hash = hash
  }
  return (
    <>
      <section className="hero">
        <div className="hero-text">
          <h1>{module.title}</h1>
          <p>{module.place}. {module.intro} Select a number to start there.</p>
        </div>
        <Scene onStop={go} done={concepts.filter((c) => done.includes(c.id)).map((c) => c.stop)} />
      </section>
      <section className="band checklist" aria-labelledby="checklist-title">
        <h2 id="checklist-title">Your topics</h2>
        <ProgressBar done={concepts.filter((c) => done.includes(c.id)).length} total={concepts.length} />
        <p>Tick a topic when you know it. Tick again to undo.</p>
        <ul>
          {concepts.map((c) => (
            <li key={c.id}><label className="check"><input type="checkbox" checked={done.includes(c.id)} onChange={() => toggle(c.id)} /><span>{c.stop}. {c.name}</span></label></li>
          ))}
        </ul>
      </section>
      {concepts.map((c) => <ConceptSection key={c.id} module={module} concept={c} expert={expert} done={done.includes(c.id)} onDone={() => toggle(c.id)} />)}
      {module.versus.length > 0 && (
        <section className="band versus-band" id="look-alikes">
          <h2>Look-alikes that are easy to mix up</h2>
          {module.versus.map((v) => <VersusTable key={v.title} versus={v} />)}
        </section>
      )}
      <section className="band next">
        <h2>Now test your memory</h2>
        <p>Reading feels like learning. Recalling is what makes it stay.</p>
        <p className="row-buttons">
          <a className="button primary" href={`#/${module.id}/recall`}>Walk it from memory</a>
          <a className="button" href={`#/${module.id}/exam`}>Try {module.questions.length} exam questions</a>
          {following && <a className="button" href={`#/${following.id}/learn`}>Next: {following.number}. {following.title}</a>}
        </p>
      </section>
    </>
  )
}

function ConceptSection({ module, concept: c, expert, done, onDone }: { module: CourseModule; concept: Concept; expert: boolean; done: boolean; onDone: () => void }) {
  const [First, ...more] = [module.visuals[c.id] ?? []].flat()
  const question = module.questions.find((q) => q.concept === c.id)
  return (
    <section className="band concept" id={c.id} aria-labelledby={`${c.id}-title`}>
      <div className="concept-text">
        <p className="where"><span className="num">{c.stop}</span>{c.picture}<span className={`focus ${c.focus}`}>{FOCUS[c.focus]}</span></p>
        <h2 id={`${c.id}-title`}>{c.title}</h2>
        {c.plain.map((p) => <p key={p}>{p}</p>)}
        {c.terms && (
          <dl>
            {c.terms.map((t) => <div key={t.term}><dt><Soft text={t.term} /></dt><dd>{t.means}</dd></div>)}
          </dl>
        )}
      </div>
      <div className="visuals">{First && <div className="visual"><First /></div>}</div>
      <div className={more.length ? 'recap beside' : 'recap'}>
      <aside className="hook">
        <h3>Remember</h3>
        <p className="hook-line">{c.hook}</p>
        <p>{c.hookWhy}</p>
      </aside>
      <div className="clues">
        <h3>When the exam says this, think that</h3>
        <ul>
          {c.clues.map((k) => <li key={k.clue}><span>{k.clue}</span><b><Soft text={k.answer} /></b></li>)}
        </ul>
        <p className="trap"><b>Trap: </b>{c.trap}</p>
      </div>
      </div>
      {more.length > 0 && <div className="visuals">{more.map((Visual, i) => <div className="visual" key={i}><Visual /></div>)}</div>}
      {question && <QuickQuestion q={question} />}
      {/* The key resets each block when the page-wide switch changes. */}
      <details key={String(expert)} open={expert} className="expert">
        <summary>Expert notes</summary>
        <ul>{c.expert.map((e) => <li key={e}>{e}</li>)}</ul>
      </details>
      <button type="button" className={done ? 'finish done' : 'finish primary'} onClick={onDone}>{done ? '✓ Done. Click to undo' : 'Mark this topic as done'}</button>
    </section>
  )
}

function QuickQuestion({ q }: { q: Question }) {
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const [seed, setSeed] = useState(Math.random)
  const good = isCorrect(picked, q.correct)
  return (
    <details className="quick">
      <summary>Try one exam question on this</summary>
      <QuestionCard q={q} name={`quick-${q.id}`} seed={String(seed)} picked={picked} checked={checked} onPick={setPicked} heading="h3" />
      <p className="row-buttons">
        {checked
          ? <><b className={good ? 'say-ok' : 'say-bad'} role="status">{good ? 'Right.' : 'Not right.'}</b><button type="button" onClick={() => { setPicked([]); setChecked(false); setSeed(Math.random()) }}>Try again</button></>
          : <button type="button" className="primary" disabled={picked.length !== q.correct.length} onClick={() => setChecked(true)}>Check the answer</button>}
      </p>
    </details>
  )
}
