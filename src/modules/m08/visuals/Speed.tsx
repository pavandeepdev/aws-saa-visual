import { useState } from 'react'
import { upload } from '../logic.ts'

const SIZES = [20, 50, 100, 300, 800, 2000, 5000, 8000, 20000]
const size = (mb: number) => (mb < 1000 ? `${mb} MB` : `${mb / 1000} GB`)
const time = (s: number) => (s < 90 ? `${Math.round(s)} s` : `${Math.round(s / 60)} min`)

/** Cut the crate. */
export function Parts() {
  const [i, setI] = useState(5)
  const [lanes, setLanes] = useState(4)
  const [fail, setFail] = useState(false)
  const mb = SIZES[i]
  const u = upload(mb, lanes, 100)
  const must = mb > 5000
  const good = mb >= 100
  const shown = Math.min(u.parts, 60)
  return (
    <>
      <p className="try">Make the file bigger, then add parallel uploads.</p>
      <label className="slider"><span>File size: {size(mb)}</span><input type="range" min="0" max={SIZES.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} /></label>
      <label className="slider"><span>Parts sent at the same time: {lanes}</span><input type="range" min="1" max="8" value={lanes} onChange={(e) => setLanes(Number(e.target.value))} /></label>
      <div aria-hidden="true" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {Array.from({ length: shown }, (_, n) => <span key={n} style={{ width: 24, height: 24, borderRadius: 3, background: fail && n === Math.min(2, shown - 1) ? '#e2483a' : n < lanes ? 'var(--orange)' : '#1f6fae' }} />)}
        {u.parts > shown && <span>and {u.parts - shown} more</span>}
      </div>
      <div className="readout" style={{ gridTemplateColumns: 'repeat(3, minmax(0,1fr))' }}>
        <div className={must ? 'k-short' : ''}><b>{must ? 'Fails' : time(u.single)}</b> as one upload</div>
        <div><b>{time(u.multi)}</b> in {u.parts} {u.parts === 1 ? 'part' : 'parts'}</div>
        <div><b>{fail ? size(Math.min(100, mb)) : '0'}</b> to send again</div>
      </div>
      <label className="check"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} /> The network breaks during one part</label>
      <p className={`result ${must ? 'bad' : good ? 'ok' : ''}`} aria-live="polite">
        <b>{must ? 'Multipart is required. ' : good ? 'Multipart is recommended. ' : 'One upload is fine. '}</b>
        {must ? 'A single request stops at 5 GB.' : good ? 'From about 100 MB, parts pay off.' : 'The file is small.'}
        {fail && ` Only the red part is sent again${good && !must ? `. As one upload you would start over with ${size(mb)}` : ''}.`}
      </p>
      <p className="note">Sample: parts of 100 MB, and 100 Mbps for each upload.</p>
    </>
  )
}

/** More prefixes, more doors. */
export function Prefixes() {
  const [n, setN] = useState(1)
  const [reads, writes] = [n * 5500, n * 3500]
  const ok = reads >= 20000
  return (
    <>
      <p className="try">Your application needs 20,000 reads per second. Open enough doors.</p>
      <label className="slider"><span>Prefixes: {n}</span><input type="range" min="1" max="8" value={n} onChange={(e) => setN(Number(e.target.value))} /></label>
      <svg className="role-art" viewBox="0 0 600 150" role="img" aria-label={`${n} of 8 doors are open`}>
        <rect className="s-wall" width="600" height="150" /><rect className="s-road" y="126" width="600" height="24" />
        {Array.from({ length: 8 }, (_, i) => (
          <g key={i} transform={`translate(${12 + i * 73} 26)`}>
            <rect className="s-ink" width="64" height="100" />
            {i < n
              ? <><rect className="s-window" x="6" y="6" width="52" height="94" /><path className="s-orange" d="M16 62h32v38H16z" /></>
              : [6, 24, 42, 60, 78].map((y) => <rect key={y} className="s-steel" x="6" y={y} width="52" height="15" />)}
            <text className="s-text s-small" x="32" y="-7">p{i + 1}/</text>
          </g>
        ))}
      </svg>
      <div className="readout" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <div className={ok ? '' : 'k-short'}><b>{reads.toLocaleString('en')}</b> reads per second</div>
        <div><b>{writes.toLocaleString('en')}</b> writes per second</div>
      </div>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{ok ? 'Enough. ' : 'Not enough. '}</b>{ok ? 'Four prefixes give 22,000 reads per second when the load is spread evenly.' : 'S3 answers "503 Slow Down" when one prefix is too busy.'}</p>
    </>
  )
}
