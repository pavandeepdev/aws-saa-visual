import { useState } from 'react'
import { seen } from '../logic.ts'

const TTL = 24
const FILES = [{ path: '/index.html', age: 4 }, { path: '/images/logo.png', age: 10 }, { path: '/images/sale.png', age: 1 }]
const ORDERS = ['/index.html', '/images/*', '/*']

/** Yesterday's copies sit at the edge. Wait, or clear the shelf. */
export function Shelf() {
  const [hours, setHours] = useState(1)
  const [cleared, setCleared] = useState<string[]>([])
  const state = FILES.map((f) => ({ ...f, seen: seen(f.path, hours, TTL, f.age, cleared), left: Math.max(0, TTL - f.age - hours) }))
  const old = state.filter((f) => f.seen === 'old')
  return (
    <>
      <p className="try">You have just put three new files in the bucket. What do visitors see?</p>
      <label className="slider"><span>Time since your update: {hours} {hours === 1 ? 'hour' : 'hours'}</span><input type="range" min="0" max="24" value={hours} onChange={(e) => setHours(Number(e.target.value))} /></label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 140px), 1fr))', gap: 10 }} aria-live="polite">
        {state.map((f) => (
          <div key={f.path} style={{ display: 'grid', gap: 4, justifyItems: 'center', textAlign: 'center' }}>
            <svg viewBox="0 0 140 120" style={{ width: '100%', maxWidth: 160 }} role="img" aria-label={`${f.path}: ${f.seen} version`}>
              <rect className="s-wood" x="4" y="104" width="132" height="10" />
              <path className="s-paper s-edge" d="M34 8h50l22 22v72H34z" />
              <path className={f.seen === 'old' ? 's-steel' : 's-orange'} d="M34 40h72v34H34z" />
              <text className={`s-text ${f.seen === 'old' ? 's-on-paper' : 's-on-orange'}`} x="70" y="64">{f.seen === 'old' ? 'Old' : 'New'}</text>
              <path className="s-line" d="M44 86h52M44 94h34" />
            </svg>
            <strong style={{ overflowWrap: 'anywhere' }}>{f.path}</strong>
            <small>{f.seen === 'new' ? 'Fetched again from the bucket' : `${f.left} ${f.left === 1 ? 'hour' : 'hours'} of TTL left`}</small>
          </div>
        ))}
      </div>
      <div className="row-buttons">
        {ORDERS.map((o) => <button key={o} type="button" aria-pressed={cleared.includes(o)} onClick={() => setCleared(cleared.includes(o) ? cleared : [...cleared, o])}>Invalidate {o}</button>)}
        <button type="button" onClick={() => { setCleared([]); setHours(0) }}>New update</button>
      </div>
      <p className={`result ${old.length ? 'bad' : 'ok'}`} aria-live="polite">
        {old.length > 0 && <><b>{old.length === 3 ? 'All three files are old. ' : `Still old: ${old.map((f) => f.path).join(', ')}. `}</b>The bucket has the new version, but the edge does not ask before the TTL is over.</>}
        {old.length === 0 && cleared.length > 0 && <><b>Everything is new. </b>The path decides what is cleared. A star covers everything below it and counts as one path.</>}
        {old.length === 0 && cleared.length === 0 && <><b>Everything is new. </b>You waited until each copy was 24 hours old. Fine for a logo, bad for a wrong price.</>}
      </p>
    </>
  )
}
