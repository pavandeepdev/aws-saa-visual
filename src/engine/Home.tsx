import { useReducer } from 'react'
import { catalog } from '../modules/catalog.ts'
import { modules } from '../modules/index.ts'
import { Glyph } from './kit/Glyph.tsx'
import { ProgressBar } from './ProgressBar.tsx'
import { isDue, localDate, type CardState } from './review.ts'
import { canSync } from './sync.ts'
import { SyncPanel } from './SyncPanel.tsx'
import { readStored, useOutsideChange } from './useStored.ts'

export interface Score { right: number; total: number }

/** Decoration: places from the modules, standing on the ground of the map below. */
function Street() {
  return (
    <svg className="street" viewBox="0 0 640 270" aria-hidden="true">
      <path className="s-far" d="M0 270V170h44v-40h52v64h30V70h58v100h36V40h64v150h40V96h60v84h34v-60h62v80h38V84h58v110h64v76z" />
      <path className="s-far" d="M560 270V150h80v120z" />
      <Glyph name="shop" x={6} y={152} size={122} />
      <Glyph name="building" x={136} y={62} size={212} />
      <Glyph name="signpost" x={344} y={166} size={106} />
      <Glyph name="gate" x={452} y={134} size={140} />
      <Glyph name="lock" x={500} y={196} size={44} />
      <Glyph name="cloud" x={398} y={14} size={104} />
      <Glyph name="balancer" x={424} y={40} size={52} />
      <Glyph name="server" x={588} y={218} size={50} />
    </svg>
  )
}

export function Home() {
  const [, redraw] = useReducer((n: number) => n + 1, 0)
  useOutsideChange(redraw)
  const today = localDate(new Date())
  const rows = modules.map((m) => {
    const cards = Object.values(readStored<Record<string, CardState>>(`${m.id}:cards`, {}))
    const done = Math.min(readStored<string[]>(`${m.id}:done`, []).length, m.topics)
    return { m, done, due: cards.filter((c) => isDue(c, today)).length, best: readStored<Score | null>(`${m.id}:best`, null) }
  })
  const next = rows.find((r) => r.done < r.m.topics && (!r.best || r.best.right / r.best.total < 0.8)) ?? rows[0]
  return (
    <>
      <section className="home-hero">
        <div>
          <h1>The whole AWS exam as one city</h1>
          <p>{modules.length} places for the Solutions Architect Associate exam (SAA-C03). Each place is a picture. Learn it, walk through it from memory, then answer exam questions.</p>
          <p className="row-buttons">
            <a className="button primary" href={`#/${next.m.id}/learn`}>Continue with {next.m.number}. {next.m.title}</a>
            <a className="button" href="#/mock">Take a mock exam</a>
          </p>
        </div>
        <Street />
      </section>
      <section className="home-map" aria-label="Modules">
        <div className="home-progress">
          <h2>Your progress</h2>
          <ProgressBar done={rows.reduce((n, r) => n + r.done, 0)} total={rows.reduce((n, r) => n + r.m.topics, 0)} />
          {canSync && <SyncPanel />}
        </div>
        <ol>
          {rows.map(({ m, done, due, best }) => (
            <li key={m.id}>
              <a href={`#/${m.id}/learn`} className={best && best.right / best.total >= 0.8 ? 'plot passed' : 'plot'}>
                <span className="plot-art">
                  <svg viewBox="0 0 48 48" aria-hidden="true"><Glyph name={m.icon} /></svg>
                  <span className="num">{m.number}</span>
                </span>
                <b>{m.title}</b>
                <span>{m.place}</span>
                <small className={done === m.topics ? 'all-done' : undefined}>{done === m.topics ? `✓ All ${m.topics} done` : `${done} of ${m.topics} done`}</small>
                <span className="track" aria-hidden="true"><span style={{ width: `${(done / m.topics) * 100}%` }} /></span>
                {(best || due > 0) && <small>{[best && `Best ${Math.round((best.right / best.total) * 100)}%`, due > 0 && `${due} ${due === 1 ? 'card' : 'cards'} due`].filter(Boolean).join(' · ')}</small>}
              </a>
            </li>
          ))}
        </ol>
        {modules.length < catalog.length && <p className="note">{catalog.length - modules.length} more modules are being built.</p>}
      </section>
    </>
  )
}
