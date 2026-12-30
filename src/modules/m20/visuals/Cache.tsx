import { useState } from 'react'
import { Glyph } from '../../../engine/kit/index.ts'
import { cacheRun, LAYERS, priceRun, type Layer } from '../logic.ts'

const ICONS = ['globe', 'gate', 'cache', 'database']
const NAMES = [['CloudFront'], ['API', 'Gateway'], ['ElastiCache'], ['Database']]
const nf = (n: number) => n.toLocaleString('en')

export function CacheLayers() {
  const [on, setOn] = useState<Layer[]>([])
  const { answered, db, ms } = cacheRun(on)
  const reads = [...answered.map((a) => a.hits), db]
  return (
    <>
      <p className="try">1,000 people read the same page. Put a cache on one floor, then on several. Watch the red bar of the database.</p>
      <div className="choice" role="group" aria-label="Caches">
        <span className="choice-label">Caches</span>
        {LAYERS.map((l) => <button key={l.id} type="button" aria-pressed={on.includes(l.id)} onClick={() => setOn(on.includes(l.id) ? on.filter((x) => x !== l.id) : [...on, l.id])}>{l.name}</button>)}
      </div>
      <svg className="flow" viewBox="0 0 460 212" role="img" aria-label={`The database answers ${nf(db)} of 1,000 reads`}>
        <path className="s-line" d="M6 166H454" />
        {reads.map((n, i) => {
          const x = 58 + i * 115
          const active = i === 3 || on.includes(LAYERS[i].id)
          const h = (n / 1000) * 126
          return (
            <g key={ICONS[i]} opacity={active ? 1 : 0.35}>
              <rect className={i === 3 ? 's-red' : 's-shirt'} x={x + 4} y={166 - h} width="42" height={h} />
              <Glyph name={ICONS[i]} x={x - 46} y={122} size={42} />
              {active && <text className="s-text" x={x + 25} y={158 - h}>{nf(n)}</text>}
              {NAMES[i].map((line, k) => <text key={line} className="s-text s-small" x={x} y={186 + k * 18}>{line}</text>)}
            </g>
          )
        })}
      </svg>
      <div className="readout" aria-live="polite">
        <div className={db > 500 ? 'k-short' : undefined}><b>{nf(db)}</b> database reads</div>
        <div><b>{ms} ms</b> for an average answer</div>
        <div><b>{nf(1000 - reads[0])}</b> requests reach your Region</div>
      </div>
      <p className={`result ${on.includes('edge') ? 'ok' : ''}`} aria-live="polite">
        {!on.length ? <><b>No cache. </b>The database does the same work 1,000 times.</>
          : on.includes('edge') ? <><b>Most readers never reach your Region. </b>An answer at the edge saves work on every floor behind it.</>
            : <><b>The database can rest, </b>but each request still travels to your Region. Try CloudFront.</>}
      </p>
      <p className="note">Numbers are samples. Real ones depend on your data.</p>
    </>
  )
}

export function OldPrice() {
  const [ttl, setTtl] = useState(20)
  const [change, setChange] = useState(25)
  const [clear, setClear] = useState(false)
  const { times, until, old } = priceRun(ttl, change, clear)
  const x = (t: number) => 10 + t * 7
  const bar = (from: number, to: number, y: number, tone: string, text: string) => to > from && (
    <g><rect className={tone} x={x(from)} y={y} width={x(to) - x(from)} height="28" />{to - from >= 5 && <text className={`s-text s-small ${tone === 's-orange' ? 's-on-orange' : 's-on-ink'}`} x={(x(from) + x(to)) / 2} y={y + 20}>{text}</text>}</g>
  )
  return (
    <>
      <p className="try">The shop lowers a price from $5 to $4. How long do visitors see the old one? Change the TTL.</p>
      <label className="slider"><span>TTL: {ttl} {ttl === 1 ? 'minute' : 'minutes'}</span><input id="ttl-min" type="range" min="1" max="60" value={ttl} onChange={(e) => setTtl(Number(e.target.value))} /></label>
      <label className="slider"><span>The price changes at minute {change}</span><input id="ttl-change" type="range" min="1" max="59" value={change} onChange={(e) => setChange(Number(e.target.value))} /></label>
      <label className="check"><input id="ttl-clear" type="checkbox" checked={clear} onChange={(e) => setClear(e.target.checked)} /> Clear the cache when the price changes (invalidation)</label>
      <svg className="flow" viewBox="0 0 440 158" role="img" aria-label={`Visitors see the old price for ${old} minutes`}>
        <text className="s-text s-small s-left" x="10" y="18">Real price in the database</text>
        {bar(0, change, 26, 's-shirt', '$5')}{bar(change, 60, 26, 's-orange', '$4')}
        <text className="s-text s-small s-left" x="10" y="84">Price that visitors see</text>
        {bar(0, change, 92, 's-shirt', '$5')}{bar(change, until, 92, 's-red', '$5')}{bar(until, 60, 92, 's-orange', '$4')}
        <path className="s-mark s-fine" style={{ stroke: 'var(--ink)' }} d={times.map((t) => `M${x(t)} 124v12`).join('')} />
        <text className="s-text s-small s-left" x="10" y="154">0</text><text className="s-text s-small" x="422" y="154">60</text>
      </svg>
      <div className="readout" aria-live="polite">
        <div className={old > 0 ? 'k-short' : undefined}><b>{old} min</b> with the old price</div>
        <div><b>{times.length}</b> database {times.length === 1 ? 'read' : 'reads'} in the hour</div>
      </div>
      <p className={`result ${clear ? 'ok' : ''}`} aria-live="polite">
        {clear && ttl <= 5 ? <><b>Fresh at once, but many reads. </b>If you clear the cache after each change, you can use a much longer TTL.</>
          : clear ? <><b>Fresh at once, and few reads. </b>You clear only what changed. With CloudFront this is called an invalidation.</>
          : ttl <= 5 ? <><b>Nearly fresh, but many reads. </b>A short TTL sends more work to the database.</>
            : <><b>Few reads, but old data. </b>In the worst case the copy is {ttl} minutes old. That is the price of a long TTL.</>}
      </p>
      <p className="note">Each small line under the bar is a fresh copy from the database.</p>
    </>
  )
}
