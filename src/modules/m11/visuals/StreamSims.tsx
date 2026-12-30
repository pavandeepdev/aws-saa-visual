import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { flush, shardsNeeded } from '../logic.ts'
import { Glyph } from '../../../engine/kit/index.ts'

const STATES = ['placed', 'cancelled', 'declined'] as const
const SUBS = [
  { name: 'Packing', filter: ['placed'] },
  { name: 'Refunds', filter: ['cancelled'] },
  { name: 'Fraud', filter: ['declined', 'cancelled'] },
  { name: 'Archive', filter: null },
]
export function FilterLab() {
  const [filters, setFilters] = useState(false)
  const [sent, setSent] = useState<string[]>(['placed', 'cancelled'])
  const total = (f: string[] | null) => sent.filter((s) => !filters || !f || f.includes(s))
  const delivered = SUBS.reduce((n, s) => n + total(s.filter).length, 0)
  return (
    <>
      <p className="try">Publish some orders to the topic. Then switch the filter policies on.</p>
      <div className="choice" role="group" aria-label="Publish an order">
        <span className="choice-label">Publish an order that is</span>
        {STATES.map((s) => <button key={s} type="button" disabled={sent.length >= 8} onClick={() => setSent([...sent, s])}>{s}</button>)}
      </div>
      <label className="check"><input type="checkbox" checked={filters} onChange={(e) => setFilters(e.target.checked)} /> Subscriptions have filter policies</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(118px, 1fr))', gap: 10 }} aria-live="polite">
        {SUBS.map((s) => (
          <div key={s.name} className="group" style={{ border: '2px solid var(--ink)', background: 'var(--panel)', minHeight: 170 }}>
            <b>{s.name}</b>
            <em>{filters ? (s.filter ? `Only ${s.filter.join(', ')}` : 'No filter: gets all') : 'No filter: gets all'}</em>
            <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4, marginTop: 4 }}>
              {total(s.filter).map((m, i) => <Shape key={i} kind={m} />)}
            </span>
          </div>
        ))}
      </div>
      <p className="note" style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
        {STATES.map((s) => <span key={s} style={{ display: 'inline-flex', gap: 6, alignItems: 'center' }}><Shape kind={s} />{s}</span>)}
      </p>
      <p className="result ok" aria-live="polite">
        <b>{sent.length} published, {delivered} delivered. </b>
        {filters ? 'Each queue receives only what it asked for. The sender did not change.' : 'Every subscriber gets every order, and has to throw away what it does not need.'}
      </p>
      <div className="row-buttons"><button type="button" onClick={() => setSent([])}>Empty the queues</button></div>
    </>
  )
}
const Shape = ({ kind }: { kind: string }) => (
  <svg width="26" height="26" viewBox="0 0 26 26" role="img" aria-label={kind}>
    {kind === 'placed' && <circle className="s-orange" cx="13" cy="13" r="11" />}
    {kind === 'cancelled' && <rect className="s-shirt" x="3" y="3" width="20" height="20" />}
    {kind === 'declined' && <path className="s-red" d="M13 2l12 22H1z" />}
  </svg>
)

export function ShardLab() {
  const [mb, setMb] = useState(3)
  const [rec, setRec] = useState(2000)
  const [apps, setApps] = useState(1)
  const [efo, setEfo] = useState(false)
  const r = shardsNeeded(mb, rec, apps, efo)
  return (
    <>
      <p className="try">Provisioned mode: you choose the lanes. How many shards does this stream need?</p>
      <label className="slider"><span>Data in: {mb} MB per second</span><input type="range" min="1" max="12" value={mb} onChange={(e) => setMb(Number(e.target.value))} /></label>
      <label className="slider"><span>Records in: {rec.toLocaleString('en')} per second</span><input type="range" min="1000" max="12000" step="1000" value={rec} onChange={(e) => setRec(Number(e.target.value))} /></label>
      <label className="slider"><span>Applications that read everything: {apps}</span><input type="range" min="1" max="6" value={apps} onChange={(e) => setApps(Number(e.target.value))} /></label>
      <label className="check"><input type="checkbox" checked={efo} onChange={(e) => setEfo(e.target.checked)} /> Enhanced fan-out: each application gets its own 2 MB per second</label>
      <div style={{ display: 'grid', gap: 4 }} aria-hidden="true">
        {Array.from({ length: r.shards }, (_, i) => (
          <div key={i} style={{ height: r.shards > 14 ? 7 : 14, borderRadius: 7, background: i % 2 ? '#1f6fae' : 'var(--orange)' }} />
        ))}
      </div>
      <div className="readout">
        <div><b>{r.forSize}</b> for the size (1 MB each)</div>
        <div><b>{r.forCount}</b> for the count (1,000 each)</div>
        <div><b>{r.forReading}</b> for reading (2 MB each)</div>
      </div>
      <p className="result ok" aria-live="polite">
        <b>{r.shards} {r.shards === 1 ? 'shard' : 'shards'}. </b>
        {r.reason === 'size' && 'The amount of data decides.'}
        {r.reason === 'count' && 'The records are small but many, so the count decides.'}
        {r.reason === 'reading' && 'The readers share 2 MB per second and decide the number. Try enhanced fan-out.'}
      </p>
      <p className="note">Assumes that the partition keys spread the records evenly over the shards.</p>
    </>
  )
}

/** The same ten records on a shelf and on a belt. */
export function ReplayLab() {
  const [kind, setKind] = useState<'sqs' | 'kinesis'>('sqs')
  const [first, setFirst] = useState(0)
  const [second, setSecond] = useState(0)
  const N = 8
  const sqs = kind === 'sqs'
  const taken = first + second
  const reset = (k: 'sqs' | 'kinesis') => { setKind(k); setFirst(0); setSecond(0) }
  const read = (who: 1 | 2) => (who === 1 ? setFirst : setSecond)((v) => (sqs ? (taken < N ? v + 1 : v) : Math.min(N, v + 1)))
  return (
    <>
      <p className="try">Two applications read the same data. Press their buttons, then try to start over.</p>
      <Choice label="Data waits in" value={kind} onChange={reset} options={[{ value: 'sqs', label: 'SQS queue' }, { value: 'kinesis', label: 'Kinesis stream' }]} />
      <div style={{ position: 'relative', paddingTop: 34, paddingBottom: 34 }}>
        <div style={{ display: 'grid', gridTemplateColumns: `repeat(${N}, minmax(0,1fr))`, gap: 4 }} role="img" aria-label={sqs ? `${N - taken} messages left` : `Application A read ${first}, application B read ${second}, all ${N} records remain`}>
          {Array.from({ length: N }, (_, i) => {
            const gone = sqs && i < taken
            return (
              <div key={i} style={{ position: 'relative', height: 46, borderRadius: 4, display: 'grid', placeItems: 'center', fontWeight: 700, border: gone ? '2px dashed var(--line)' : 0, background: gone ? 'none' : '#1f6fae', color: '#fff' }}>
                {gone ? '' : i + 1}
                {!sqs && i === Math.min(first, N - 1) && <span style={{ position: 'absolute', top: -30, color: 'var(--ink)', fontSize: 14, whiteSpace: 'nowrap' }}>A ▼</span>}
                {!sqs && i === Math.min(second, N - 1) && <span style={{ position: 'absolute', bottom: -30, color: 'var(--ink)', fontSize: 14, whiteSpace: 'nowrap' }}>B ▲</span>}
              </div>
            )
          })}
        </div>
      </div>
      <div className="row-buttons">
        <button type="button" onClick={() => read(1)}>Application A reads one</button>
        <button type="button" onClick={() => read(2)}>Application B reads one</button>
        <button type="button" disabled={sqs || first === 0} onClick={() => setFirst(0)}>A starts over</button>
      </div>
      <p className={`result ${sqs ? '' : 'ok'}`} aria-live="polite">
        {sqs
          ? <><b>A handled {first}, B handled {second}. </b>They share the work. A message that is done is deleted, so neither sees everything and nobody can start over.</>
          : <><b>A has read {first}, B has read {second}. </b>Each keeps its own place on the belt. The records stay until the retention time ends, so A can go back at any time.</>}
      </p>
    </>
  )
}

export function BufferLab() {
  const [rate, setRate] = useState(20)
  const [size, setSize] = useState<'1' | '5' | '64'>('5')
  const [time, setTime] = useState<'60' | '300' | '900'>('300')
  const f = flush(rate, Number(size), Number(time))
  const fill = Math.min(100, (f.mb / Number(size)) * 100)
  const text = f.after >= 60 ? `${(f.after / 60).toFixed(1).replace('.0', '')} min` : `${f.after} s`
  return (
    <>
      <p className="try">Firehose waits until the bucket is full or the time is up. Which comes first?</p>
      <label className="slider"><span>Data arrives at {rate} KB per second</span><input type="range" min="5" max="400" step="5" value={rate} onChange={(e) => setRate(Number(e.target.value))} /></label>
      <Choice label="Buffer size" value={size} onChange={setSize} options={[{ value: '1', label: '1 MB' }, { value: '5', label: '5 MB (default)' }, { value: '64', label: '64 MB' }]} />
      <Choice label="Buffer time" value={time} onChange={setTime} options={[{ value: '60', label: '60 s' }, { value: '300', label: '300 s (default)' }, { value: '900', label: '900 s' }]} />
      <svg viewBox="0 0 344 142" className="role-art" style={{ maxWidth: 460, justifySelf: 'center' }} role="img" aria-label={`Buffer is ${Math.round(fill)}% full at delivery`}>
        <path className="s-steel" d="M0 34h70v20H0z" /><path className="s-orange" d="M66 38h18v32h-18z" />
        <rect className="s-paper" x="46" y="68" width="116" height="68" rx="6" />
        <rect className="s-orange" x="51" y={131 - fill * 0.58} width="106" height={fill * 0.58} />
        <text className="s-text s-on-paper" x="104" y="108">{f.mb < 1 ? f.mb.toFixed(1) : Math.round(f.mb * 10) / 10} MB</text>
        <text className="s-text" x="120" y="28">Buffer</text>
        <path className="s-arrow on" d="M170 102h70m-12-9l12 9-12 9" />
        <text className="s-text" x="204" y="84">{text}</text>
        <Glyph name="bucket" x={250} y={46} size={86} />
        <text className="s-text" x="293" y="28">Amazon S3</text>
      </svg>
      <p className={`result ${f.after <= 60 ? 'ok' : ''}`} aria-live="polite">
        <b>Delivered after {text}. </b>
        {f.by === 'size' ? 'The buffer was full before the time was up.' : `The time was up while the buffer was ${fill < 1 ? 'almost empty' : `${Math.round(fill)}% full`}.`}
        {' '}{f.after > 60 ? 'This is near real time. For an alarm within a second, use Data Streams.' : 'Quick, but you get many small files in S3.'}
      </p>
      <p className="note">Data size before compression. Values are for an S3 destination.</p>
    </>
  )
}
