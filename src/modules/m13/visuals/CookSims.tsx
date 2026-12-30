import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { AWS_MINUTES, bill, CAP, checks, connections, downloads, EXAM_MINUTES, FREE, HOT, INIT, kitchen, MAX_CONNECTIONS, onlyToday, PAYMENTS, setups, SITES, verdict, type Job, type Plan, type Start } from '../logic.ts'

const n = (v: number) => v.toLocaleString('en')

function Slider({ label, min = 0, max, step = 1, value, onChange }: { label: string; min?: number; max: number; step?: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

/** Lambda against a server that runs all month. */
const VOLUME = [10_000, 100_000, 1_000_000, 3_000_000, 10_000_000, 30_000_000, 100_000_000]
export function PriceLab() {
  const [v, setV] = useState(2)
  const [ms, setMs] = useState(200)
  const [mb, setMb] = useState<'128' | '512' | '2048'>('512')
  const b = bill(VOLUME[v], ms, Number(mb))
  const max = Math.max(b.lambda, b.server)
  const win = b.lambda <= b.server
  return (
    <>
      <p className="try">Start with a million orders a month. How busy must the stall be before a server gets cheaper?</p>
      <Slider label={`Requests a month: ${n(VOLUME[v])}`} max={VOLUME.length - 1} value={v} onChange={setV} />
      <Slider label={`Each run takes ${n(ms)} ms`} min={100} max={3000} step={100} value={ms} onChange={setMs} />
      <Choice label="Memory" value={mb} onChange={setMb} options={[{ value: '128', label: '128 MB' }, { value: '512', label: '512 MB' }, { value: '2048', label: '2 GB' }]} />
      <ul className="hbars" aria-live="polite">
        <li><span><b>Lambda</b> ${b.lambda.toFixed(2)} a month</span><div className="track"><div style={{ width: `${(b.lambda / max) * 100}%`, background: '#ff7a1a' }} /></div><small>${b.forRequests.toFixed(2)} for requests, ${b.forTime.toFixed(2)} for run time</small></li>
        <li><span><b>{b.servers === 1 ? 'One small server' : `${b.servers} small servers`}</b> ${b.server.toFixed(2)} a month</span><div className="track"><div style={{ width: `${(b.server / max) * 100}%` }} /></div><small>On all month. On average {b.busy < 0.1 ? 'almost no' : b.busy.toFixed(1)} requests at work</small></li>
      </ul>
      <p className="result ok" aria-live="polite">
        <b>{b.lambda === 0 ? 'Free. ' : win ? 'Lambda is cheaper. ' : 'The server is cheaper. '}</b>
        {b.lambda === 0 ? 'This fits into the monthly free tier.' : win ? 'The stall is quiet, and you pay nothing for the quiet time.' : 'The stall is busy all day. Paying per order costs more than a cook with a salary.'}
      </p>
      <p className="note">{n(Math.round(b.gbSeconds))} GB-seconds, {n(FREE.gbSeconds)} are free. Lambda prices are close to N. Virginia. The server price is a sample for one that handles ten requests at once, without the work of patching it.</p>
    </>
  )
}

/** The exam question behind most Lambda questions: does the job break a limit? */
const TIMES: [number, string][] = [[0.1, '5 seconds'], [1, '1 minute'], [5, '5 minutes'], [12, '12 minutes'], [20, '20 minutes'], [30, '30 minutes'], [60, '1 hour'], [180, '3 hours'], [600, '10 hours']]
const GB = [0.5, 1, 2, 4, 8, 10, 16, 32, 60]
const CODE = [5, 50, 150, 250, 400, 1000, 3000, 8000]
const JOBS: { name: string; job: [number, number, number, number] }[] = [
  { name: 'Make a thumbnail', job: [0, 1, 0, 1] },
  { name: 'Convert a film', job: [7, 6, 7, 2] },
  { name: 'Ask an AI model', job: [1, 4, 0, 6] },
  { name: 'Nightly report', job: [4, 2, 1, 1] },
]
export function FitLab() {
  const [[t, m, d, c], setJob] = useState(JOBS[0].job)
  const [image, setImage] = useState(false)
  const job: Job = { minutes: TIMES[t][0], memory: GB[m], disk: GB[d], code: CODE[c], image }
  const rows = checks(job)
  const v = verdict(job)
  const size = (mb: number) => (mb >= 1000 ? `${n(Math.round(mb / 100) / 10)} GB` : `${mb} MB`)
  const show: Record<string, [string, string]> = {
    minutes: [TIMES[t][1], `${EXAM_MINUTES} minutes`],
    memory: [`${GB[m]} GB`, '10 GB'],
    disk: [`${GB[d]} GB`, '10 GB'],
    code: [size(CODE[c]), image ? '10 GB' : '250 MB'],
  }
  return (
    <>
      <p className="try">Will this job fit on the small stove? Pick a job, then change it until it breaks a limit.</p>
      <div className="row-buttons">
        {JOBS.map((j) => <button key={j.name} type="button" aria-pressed={j.job.join() === [t, m, d, c].join()} onClick={() => setJob(j.job)}>{j.name}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 210px), 1fr))', gap: '12px 24px' }}>
        <Slider label={`Runs for ${TIMES[t][1]}`} max={TIMES.length - 1} value={t} onChange={(x) => setJob([x, m, d, c])} />
        <Slider label={`Memory: ${GB[m]} GB`} max={GB.length - 1} value={m} onChange={(x) => setJob([t, x, d, c])} />
        <Slider label={`Temporary disk: ${GB[d]} GB`} max={GB.length - 1} value={d} onChange={(x) => setJob([t, m, x, c])} />
        <Slider label={`Code and libraries: ${size(CODE[c])}`} max={CODE.length - 1} value={c} onChange={(x) => setJob([t, m, d, x])} />
        <label className="check"><input type="checkbox" checked={image} onChange={(e) => setImage(e.target.checked)} /> As a container image</label>
      </div>
      <ul className="hbars" aria-live="polite">
        {rows.map((r) => {
          const part = Math.min(1, r.need / r.max / 2)
          return (
            <li key={r.id}>
              <span><b>{r.label}</b> {show[r.id][0]} of {show[r.id][1]} {r.ok ? '' : 'does not fit'}</span>
              <div className="track" style={{ position: 'relative' }}>
                <div style={{ width: `${Math.max(1.5, part * 100)}%`, background: r.ok ? '#1f6fae' : '#e2483a' }} />
                <span style={{ position: 'absolute', left: '50%', top: -4, bottom: -4, width: 4, background: 'var(--ink)' }} aria-hidden="true" />
              </div>
            </li>
          )
        })}
      </ul>
      <p className="note">The upright mark is the limit. Bars stop at twice the limit.</p>
      <p className={`result ${v === 'lambda' ? 'ok' : 'bad'}`} aria-live="polite">
        {v === 'lambda' && <><b>Lambda fits. </b>Every limit holds.</>}
        {v === 'image' && <><b>Too large as a zip. </b>Package it as a container image of up to 10 GB, or load the large files from EFS.</>}
        {v === 'fargate' && <><b>Not a job for Lambda. </b>Take ECS on Fargate, or AWS Batch if many such jobs wait in line. Both need no servers of your own.{onlyToday(job) && ` AWS itself has allowed ${AWS_MINUTES} minutes since 19 November 2026, but the exam counts with ${EXAM_MINUTES}.`}</>}
      </p>
    </>
  )
}

/** One popular function and one important function share 1,000 places. */
export function KitchenLab() {
  const [rps, setRps] = useState(300)
  const [sec, setSec] = useState(2)
  const [plan, setPlan] = useState<Plan>('none')
  const k = kitchen(rps, sec, plan)
  const tens = (v: number) => Math.round(v / 10)
  const [pay, run] = [tens(k.pay), tens(k.run)]
  const fence = plan === 'guard' ? tens(PAYMENTS) : plan === 'cap' ? 100 - tens(CAP) : 0
  return (
    <>
      <p className="try">A sale starts and the shop function gets a wave. Keep the payment function alive.</p>
      <Slider label={`Shop requests per second: ${n(rps)}`} min={50} max={1500} step={50} value={rps} onChange={setRps} />
      <Slider label={`Each run takes ${sec} ${sec === 1 ? 'second' : 'seconds'}`} min={0.5} max={4} step={0.5} value={sec} onChange={setSec} />
      <Choice label="Reserved concurrency" value={plan} onChange={setPlan} options={[{ value: 'none', label: 'Not used' }, { value: 'guard', label: `${PAYMENTS} for payments` }, { value: 'cap', label: `${CAP} for the shop` }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(20, minmax(0,1fr))', gap: 3, background: 'var(--panel)', borderRadius: 6, padding: 8 }} role="img" aria-label={`${k.pay} places for payments, ${k.run} for the shop, ${k.free} free`}>
        {Array.from({ length: 100 }, (_, i) => {
          const isPay = i < pay
          const isShop = i >= 100 - run
          return <span key={i} style={{ height: 18, borderRadius: 2, background: isPay ? '#ff7a1a' : isShop ? '#1f6fae' : 'none', border: isPay || isShop ? 0 : `1.5px ${i < fence ? 'solid #ff7a1a' : 'dashed var(--line)'}` }} />
        })}
      </div>
      <p className="note">Each square is 10 of the 1,000 places. Orange: payments. Blue: shop. Orange frame: kept free from the shop.</p>
      <div className="readout">
        <div><b>{n(k.wave)}</b> places the shop wants</div>
        <div className="k-short"><b>{n(k.refused)}</b> shop runs refused</div>
        <div className="k-short"><b>{k.payRefused}</b> payments refused</div>
      </div>
      <p className={`result ${k.payRefused ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{n(rps)} x {sec} = {n(k.wave)} places. </b>
        {k.payRefused
          ? 'The kitchen is full, and payments get error 429 as well. The two functions share one limit.'
          : plan === 'none'
            ? 'Everything still fits. Make the wave larger.'
            : plan === 'guard'
              ? `Payments keep their ${PAYMENTS} places. The shop can use at most 900.`
              : `The shop stops at ${CAP}, so there is always room for others. ${k.refused ? 'Refused runs can wait in SQS.' : ''}`}
      </p>
    </>
  )
}

/** Guests arrive at the same moment. Blue is setup, orange is work. */
export function ColdLab() {
  const [mode, setMode] = useState<Start>('none')
  const [guests, setGuests] = useState(5)
  const [alive, setAlive] = useState(0)
  const list = setups(mode, guests, alive)
  const slow = list.filter((s) => s > 1).length
  const worst = Math.max(...list) + INIT.run
  const change = (m: Start) => { setMode(m); setAlive(0) }
  return (
    <>
      <p className="try">Guests arrive in the same second. Send a second wave, then try the other two ovens.</p>
      <Choice label="The function uses" value={mode} onChange={change} options={[{ value: 'none', label: 'Nothing special' }, { value: 'provisioned', label: `Provisioned: ${HOT}` }, { value: 'snapstart', label: 'SnapStart' }]} />
      <Slider label={`Guests at the same moment: ${guests}`} min={1} max={8} value={guests} onChange={setGuests} />
      <ul style={{ listStyle: 'none', display: 'grid', gap: 5 }} aria-label="Waiting time for each guest">
        {list.map((s, i) => (
          <li key={i} style={{ display: 'grid', gridTemplateColumns: '64px minmax(0,1fr) 46px', gap: 8, alignItems: 'center', fontSize: 14 }}>
            <span>Guest {i + 1}</span>
            <span style={{ display: 'flex', height: 20, background: 'var(--panel)', borderRadius: 3, overflow: 'hidden' }}>
              <span style={{ width: `${(s / 4.5) * 100}%`, background: '#5b9fd0' }} /><span style={{ width: `${(INIT.run / 4.5) * 100}%`, background: '#ff7a1a' }} />
            </span>
            <b>{(s + INIT.run).toFixed(1)} s</b>
          </li>
        ))}
      </ul>
      <p className="note">Blue: the cold start. Orange: the real work. Sample times for a large Java function.</p>
      <div className="row-buttons">
        <button type="button" className="primary" onClick={() => setAlive(Math.max(alive, guests))}>Next wave, right after</button>
        <button type="button" disabled={alive === 0} onClick={() => setAlive(0)}>Nobody comes for an hour</button>
      </div>
      <p className={`result ${slow ? 'bad' : 'ok'}`} aria-live="polite">
        <b>The slowest guest waits {worst.toFixed(1)} seconds. </b>
        {alive >= guests
          ? 'The copies from the last wave are still warm.'
          : mode === 'none'
            ? 'Every new copy starts cold. One copy serves one request at a time.'
            : mode === 'provisioned'
              ? slow ? `${HOT} ovens were hot. It is no ceiling: guest ${HOT + 1} still gets served, but from a cold oven.` : 'The ovens were hot before anyone came. You pay for them all the time.'
              : 'Every copy starts from the saved picture. Short waits for all, no ovens to pay for.'}
      </p>
    </>
  )
}

/** A release of a large file, with and without CloudFront. */
export function CacheLab() {
  const [d, setD] = useState(700)
  const [cdn, setCdn] = useState<'no' | 'yes'>('no')
  const r = downloads(d, cdn === 'yes')
  return (
    <>
      <p className="try">A new version is out and everyone downloads it. Put CloudFront in front.</p>
      <Slider label={`Downloads a minute: ${n(d)}`} min={50} max={1000} step={50} value={d} onChange={setD} />
      <Choice label="Users download from" value={cdn} onChange={setCdn} options={[{ value: 'no', label: 'The EC2 servers' }, { value: 'yes', label: 'CloudFront' }]} />
      <svg className="role-art" style={{ maxWidth: 460, justifySelf: 'center' }} viewBox="0 0 344 146" role="img" aria-label={`${r.edge} downloads served at the edge, ${r.origin} reach ${r.servers} servers`}>
        <Glyph name="users" x={8} y={28} size={64} />
        <text className="s-text s-small" x="40" y="116">{n(d)} users</text>
        <path className="s-arrow on" style={{ strokeWidth: 10 }} d={cdn === 'yes' ? 'M82 60h38' : 'M82 60h144'} />
        {cdn === 'yes' && <><Glyph name="globe" x={126} y={24} size={72} /><text className="s-text s-small" x="162" y="116">{SITES} edge sites</text><text className="s-text s-small" x="162" y="136">answer {n(r.edge)}</text><path className="s-arrow on" style={{ strokeWidth: 2.5 }} d="M204 60h28" /></>}
        {Array.from({ length: r.servers }, (_, i) => <Glyph key={i} name="server" x={288 - Math.min(r.servers, 4) * 13 + (i % 4) * 26} y={60 - Math.ceil(r.servers / 4) * 14 + Math.floor(i / 4) * 28} size={25} />)}
        <text className="s-text s-small" x="288" y="116">{r.servers} EC2 {r.servers === 1 ? 'server' : 'servers'}</text>
      </svg>
      <div className="readout">
        <div className="k-short"><b>{n(r.origin)}</b> reach the servers</div>
        <div><b>{n(r.edge)}</b> answered at the edge</div>
        <div className="k-idle"><b>{r.servers}</b> {r.servers === 1 ? 'server' : 'servers'} to pay for</div>
      </div>
      <p className={`result ${cdn === 'yes' ? 'ok' : r.servers > 2 ? 'bad' : ''}`} aria-live="polite">
        {cdn === 'yes'
          ? <><b>Each site fetches the file once. </b>The application did not change. The file never changes either, so it can stay in the cache for a long time.</>
          : <><b>Every download costs server time and network. </b>The Auto Scaling group grows with each release.</>}
      </p>
      <p className="note">Sample figures: one server handles 100 downloads a minute.</p>
    </>
  )
}

/** Many Lambda copies, one database. */
export function ProxyLab() {
  const [copies, setCopies] = useState(60)
  const [proxy, setProxy] = useState(false)
  const r = connections(copies, proxy)
  return (
    <>
      <p className="try">This database accepts {MAX_CONNECTIONS} connections. Let more cooks arrive, then hire the waiter.</p>
      <Slider label={`Lambda copies at the same time: ${n(copies)}`} min={20} max={1000} step={20} value={copies} onChange={setCopies} />
      <label className="check"><input type="checkbox" checked={proxy} onChange={(e) => setProxy(e.target.checked)} /> RDS Proxy stands in between</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(25, minmax(0,1fr))', gap: 3, background: 'var(--panel)', border: '2px solid var(--ink)', borderRadius: 6, padding: 8 }} role="img" aria-label={`${r.open} of ${MAX_CONNECTIONS} connections in use`}>
        {Array.from({ length: MAX_CONNECTIONS }, (_, i) => <span key={i} style={{ height: 16, borderRadius: 8, background: i < r.open ? (r.refused ? '#e2483a' : '#1f6fae') : 'none', border: i < r.open ? 0 : '1.5px dashed var(--line)' }} />)}
      </div>
      <p className="note">Each mark is one database connection. Sample figures.</p>
      <div className="readout">
        <div><b>{n(copies)}</b> copies of the function</div>
        <div className="k-idle"><b>{r.open}</b> connections in use</div>
        <div className="k-short"><b>{n(r.refused)}</b> refused</div>
      </div>
      <p className={`result ${r.refused ? 'bad' : 'ok'}`} aria-live="polite">
        {r.refused
          ? <><b>Too many connections. </b>Each copy opens its own connection, and the database spends its strength on them. A larger database would only move the limit.</>
          : proxy
            ? <><b>The proxy shares {r.open} connections. </b>Copies borrow one for a moment and give it back. The code only gets a new address.</>
            : <><b>It still fits. </b>Lambda can grow to 1,000 copies within seconds. Try it.</>}
      </p>
    </>
  )
}
