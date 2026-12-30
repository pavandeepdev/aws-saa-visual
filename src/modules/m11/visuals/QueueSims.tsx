import { useState, type CSSProperties, type ReactNode } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { attempts, backlog, fifoRounds, PER_WORKER, requestsPerHour, spike, survives, type Msg, type Rule } from '../logic.ts'

function Slider({ label, min, max, step = 1, value, onChange }: { label: string; min: number; max: number; step?: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

/** Orders per minute hit a service that can handle ten. */
export function SpikeLab() {
  const [mode, setMode] = useState<'direct' | 'queue'>('direct')
  const [peak, setPeak] = useState(40)
  const arrivals = [4, 6, peak, Math.round(peak * 0.7), 8, 4, 2, 0, 0, 0]
  const r = spike(arrivals, 10, mode === 'queue')
  return (
    <>
      <p className="try">Shipping can handle 10 orders a minute. Raise the spike, then switch to the queue.</p>
      <Choice label="Buying talks to shipping" value={mode} onChange={setMode} options={[{ value: 'direct', label: 'Directly' }, { value: 'queue', label: 'Through a queue' }]} />
      <Slider label={`Orders in the busiest minute: ${peak}`} min={5} max={60} step={5} value={peak} onChange={setPeak} />
      <div className="bars" style={{ gridTemplateColumns: 'repeat(10, minmax(0,1fr))', height: 170 }} role="img" aria-label={`${r.done} shipped, ${r.lost} lost, ${r.waiting} waiting`}>
        {arrivals.map((a, i) => {
          const ok = mode === 'queue' ? a : Math.min(a, 10)
          return (
            <div className="bar" key={i}>
              <div className="bar-short" style={{ height: `${((a - ok) / 60) * 100}%` }} />
              <div className="bar-used" style={{ height: `${(ok / 60) * 100}%` }} />
              <span style={{ whiteSpace: 'nowrap' }}>{i % 3 === 0 ? `${i + 1} min` : ''}</span>
            </div>
          )
        })}
      </div>
      <div className="readout">
        <div><b>{r.done}</b> shipped after 10 minutes</div>
        <div className="k-idle"><b>{r.waiting}</b> safe in the queue</div>
        <div className="k-short"><b>{r.lost}</b> lost</div>
      </div>
      <p className={`result ${r.lost ? 'bad' : 'ok'}`} aria-live="polite">
        {r.lost > 0
          ? <><b>The red orders got an error. </b>Shipping was busy and there was no place to wait.</>
          : mode === 'queue'
            ? <><b>Nothing is lost. </b>{r.waiting ? 'Some orders still wait and are shipped a little later.' : 'The queue filled in the spike and is empty again.'}</>
            : <><b>No order is lost yet. </b>The spike still fits. Raise it.</>}
      </p>
      <p className="note">Sample numbers. Real systems also retry, which adds even more load to the busy service.</p>
    </>
  )
}

const SIZES = [{ value: '20', label: '20 KB order' }, { value: '900', label: '900 KB picture' }, { value: '8000', label: '8 MB video' }]
export function SurviveLab() {
  const [size, setSize] = useState('20')
  const [wait, setWait] = useState(6)
  const [keep, setKeep] = useState<'4' | '14'>('4')
  const fate = survives(Number(size), wait, Number(keep))
  return (
    <>
      <p className="try">The workers are switched off. Will the message still be there when they return?</p>
      <Choice label="Message" value={size} onChange={setSize} options={SIZES} />
      <Choice label="Retention" value={keep} onChange={setKeep} options={[{ value: '4', label: '4 days (default)' }, { value: '14', label: '14 days (maximum)' }]} />
      <Slider label={`Workers return after ${wait} ${wait === 1 ? 'day' : 'days'}`} min={0} max={20} value={wait} onChange={setWait} />
      <div className="track" style={{ height: 30, position: 'relative' }} aria-hidden="true">
        <div style={{ width: `${(Number(keep) / 20) * 100}%` }} />
        <span style={{ position: 'absolute', left: `calc(${(wait / 20) * 100}% - ${(wait / 20) * 6}px)`, top: 0, width: 6, height: '100%', background: '#ff7a1a' }} />
      </div>
      <p className="note">Blue: SQS keeps the message. Orange line: the workers return. The bar is 20 days long.</p>
      <p className={`result ${fate === 'ok' ? 'ok' : 'bad'}`} aria-live="polite">
        {fate === 'too-big' && <><b>Refused at the door. </b>A message holds at most 1 MB (1,024 KB). Put the file in S3 and send its location.</>}
        {fate === 'expired' && <><b>Gone. </b>It waited {wait} days, but the queue keeps messages for {keep}. {wait <= 14 ? 'Raise the retention to 14 days.' : 'Even 14 days is not enough. SQS is no archive.'}</>}
        {fate === 'ok' && <><b>Still there. </b>The workers take it, do the work and delete it.</>}
      </p>
    </>
  )
}

export function VisibilityLab() {
  const [work, setWork] = useState(50)
  const [timeout, setTime] = useState(30)
  const [crash, setCrash] = useState(false)
  const list = attempts(work, timeout, crash)
  const finished = list.filter((a) => !a.crashed)
  const span = Math.max(...list.map((a) => Math.max(a.end, a.start + timeout)), 60)
  const pct = (s: number) => `${(s / span) * 100}%`
  const twice = finished.length > 1
  return (
    <>
      <p className="try">One message, and always a free worker waiting. Make sure the job is done exactly once.</p>
      <Slider label={`The job takes ${work} seconds`} min={10} max={120} step={10} value={work} onChange={setWork} />
      <Slider label={`Visibility timeout: ${timeout} seconds${timeout === 30 ? ' (default)' : ''}`} min={10} max={180} step={10} value={timeout} onChange={setTime} />
      <label className="check"><input type="checkbox" checked={crash} onChange={(e) => setCrash(e.target.checked)} /> The first worker crashes halfway</label>
      <div style={{ display: 'grid', gap: 10 }} role="img" aria-label={list.map((a) => `Worker ${a.worker} from second ${a.start} to ${a.end}${a.crashed ? ', crashed' : ''}`).join('. ')}>
        {list.map((a) => (
          <div key={a.worker} style={{ display: 'grid', gridTemplateColumns: '72px minmax(0,1fr)', gap: 8, alignItems: 'center' }}>
            <b style={{ fontSize: 14 }}>Worker {a.worker}</b>
            <div style={{ position: 'relative', height: 40, background: 'var(--panel)', borderRadius: 4 }}>
              <div className="bar-idle" style={{ position: 'absolute', left: pct(a.start), width: pct(timeout), top: 0, bottom: 0, border: '2px solid var(--ink)', borderRadius: 4 }} />
              <div style={{ position: 'absolute', left: pct(a.start), width: pct(a.end - a.start), top: 10, height: 20, background: a.crashed ? '#e2483a' : 'var(--orange)' }} />
            </div>
          </div>
        ))}
      </div>
      <p className="note">Striped: the message is hidden. {crash ? 'Orange: work. Red: work that ended in a crash.' : 'Orange: a worker is busy with it.'} The line is {span} seconds long.</p>
      <p className={`result ${twice ? 'bad' : 'ok'}`} aria-live="polite">
        {twice
          ? <><b>Done more than once. </b>The cover came off after {timeout} seconds while the work still ran, so the next worker took the message too. Raise the timeout, or call ChangeMessageVisibility.</>
          : crash
            ? <><b>Done once, after a wait. </b>Worker A crashed at second {work / 2}, but the message came back only at second {timeout}. {timeout >= work * 2 ? 'A shorter timeout would recover faster.' : ''}</>
            : work === timeout
              ? <><b>Done once, but only just. </b>One slow second more, and the next worker would have taken the message too. Leave some room.</>
              : <><b>Done once. </b>The worker deleted the message before the cover came off.</>}
      </p>
      <p className="note">Simplified: the first worker that finishes deletes the message for good.</p>
    </>
  )
}

export function DeadLetterLab() {
  const [max, setMax] = useState(3)
  const [tries, setTries] = useState(0)
  const [dlq, setDlq] = useState(true)
  const caged = dlq && tries >= max
  const good = Math.max(0, 6 - tries)
  return (
    <>
      <p className="try">The red message is damaged and can never be processed. Let the workers try.</p>
      <label className="check"><input type="checkbox" checked={dlq} onChange={(e) => { setDlq(e.target.checked); setTries(0) }} /> A dead-letter queue is attached</label>
      {dlq && <Slider label={`Maximum receives: ${max}`} min={1} max={5} value={max} onChange={(v) => { setMax(v); setTries(0) }} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,2fr) minmax(0,1fr)', gap: 12 }}>
        <Bin title="Work queue">
          {!caged && <Msg1 bad label={`${tries}`} />}
          {Array.from({ length: good }, (_, i) => <Msg1 key={i} />)}
          {good === 0 && caged && <span className="note">Empty. All good messages are done.</span>}
        </Bin>
        <Bin title="Dead-letter queue" faded={!dlq}>{caged && <Msg1 bad label={`${tries}`} />}</Bin>
      </div>
      <div className="row-buttons">
        <button type="button" className="primary" disabled={tries >= 8 || (caged && good === 0)} onClick={() => setTries(tries + 1)}>Workers try once more</button>
        <button type="button" disabled={tries === 0} onClick={() => setTries(0)}>Start again</button>
      </div>
      <p className={`result ${caged ? 'ok' : !dlq && tries > 3 ? 'bad' : ''}`} aria-live="polite">
        {caged
          ? <><b>Moved to the cage after {max} {max === 1 ? 'receive' : 'receives'}. </b>{max === 1 ? 'One try is harsh. A short network error would send good messages here too.' : 'Workers stop wasting time on it, and you can study it.'}</>
          : tries === 0
            ? <><b>Nothing tried yet. </b>The number on the red message counts how often it was received.</>
            : <><b>Failed {tries} {tries === 1 ? 'time' : 'times'} and returned to the queue. </b>{!dlq && tries > 3 ? 'Without a cage this goes on until the retention time ends.' : 'A good message leaves with every try.'}</>}
      </p>
    </>
  )
}
function Bin({ title, children, faded }: { title: string; children: ReactNode; faded?: boolean }) {
  return (
    <div style={{ border: `2px ${faded ? 'dashed var(--line)' : 'solid var(--ink)'}`, borderRadius: 8, padding: 10, minHeight: 118, background: faded ? 'none' : 'var(--panel)', display: 'grid', gap: 8, alignContent: 'start' }}>
      <b style={{ fontSize: 14 }}>{title}</b>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>{children}</div>
    </div>
  )
}
const Msg1 = ({ bad, label }: { bad?: boolean; label?: string }) => (
  <span style={{ width: 44, height: 34, borderRadius: 4, display: 'grid', placeItems: 'center', fontWeight: 700, background: bad ? '#b81f14' : '#1f6fae', color: '#fff' }}>{label ?? ''}</span>
)

export function PollLab() {
  const [wait, setWait] = useState(0)
  const [messages, setMessages] = useState(12)
  const r = requestsPerHour(wait, messages)
  return (
    <>
      <p className="try">One worker watches a quiet queue for an hour. Let it wait longer at the hatch.</p>
      <Slider label={wait === 0 ? 'Wait time: 0 seconds (short polling, asks every second)' : `Wait time: ${wait} seconds (long polling)`} min={0} max={20} value={wait} onChange={setWait} />
      <Slider label={`Messages that arrive in the hour: ${messages}`} min={0} max={60} step={6} value={messages} onChange={setMessages} />
      <ul className="hbars" aria-live="polite">
        <li><span><b>Requests that found nothing</b> {r.empty.toLocaleString('en')}</span><div className="track"><div style={{ width: `${(r.empty / 3600) * 100}%`, background: '#e2483a' }} /></div></li>
        <li><span><b>Requests that brought a message</b> {messages}</span><div className="track"><div style={{ width: `${(messages / 3600) * 100}%` }} /></div></li>
      </ul>
      <p className={`result ${wait >= 10 ? 'ok' : wait === 0 ? 'bad' : ''}`} aria-live="polite">
        <b>{r.total.toLocaleString('en')} requests to pay for. </b>
        {wait === 0 ? 'Almost all of them came back empty.' : wait === 1 ? 'One second saves almost nothing, because this worker asked once a second before. Let it wait longer.' : `That is ${Math.round((1 - r.total / 3600) * 100)}% fewer than short polling. A message still arrives at once, because the open request returns immediately.`}
      </p>
      <p className="note">Rough calculation for one worker. Real workers often ask far more than once a second.</p>
    </>
  )
}

export function BacklogLab() {
  const [rule, setRule] = useState<Rule>('cpu')
  const rows = backlog(rule)
  const peak = Math.max(...rows.map((r) => r.waiting))
  const end = rows.at(-1)!.waiting
  const hours = rows.reduce((a, r) => a + r.workers, 0) / 12
  return (
    <>
      <p className="try">A rush starts after ten minutes. Choose what the Auto Scaling group looks at.</p>
      <Choice label="Add workers when" value={rule} onChange={setRule} options={[{ value: 'fixed', label: 'Never, always 2' }, { value: 'cpu', label: 'CPU is above 60%' }, { value: 'queue', label: 'The queue is long' }]} />
      <div>
        <p className="note">Jobs waiting in the queue</p>
        <div className="bars" style={{ height: 140 }} role="img" aria-label={`At most ${peak} jobs waiting, ${end} at the end`}>
          {rows.map((r, i) => <div className="bar" key={i}><div className="bar-short" style={{ height: `${(r.waiting / 230) * 100}%` }} /><span style={{ whiteSpace: 'nowrap' }}>{i % 3 === 0 ? `${i * 5} min` : ''}</span></div>)}
        </div>
        <p className="note" style={{ marginTop: 8 }}>Workers running</p>
        <div className="bars" style={{ height: 80, paddingBottom: 0 }} role="img" aria-label={`Workers over time: ${rows.map((r) => r.workers).join(', ')}`}>
          {rows.map((r, i) => <div className="bar" key={i}><div className="bar-used" style={{ height: `${r.workers * 10}%` }} /></div>)}
        </div>
      </div>
      <div className="readout">
        <div className="k-short"><b>{peak}</b> longest queue</div>
        <div className="k-short"><b>{end}</b> waiting at the end</div>
        <div><b>{hours.toFixed(1)}</b> worker-hours paid</div>
      </div>
      <p className={`result ${rule === 'queue' ? 'ok' : 'bad'}`} aria-live="polite">
        {rule === 'queue' && <><b>The queue is empty again. </b>Workers came when the pile grew and left when it was gone.</>}
        {rule === 'cpu' && <><b>The rule never fired. </b>These workers mostly wait for another system. Their CPU stays near 30% while the pile grows.</>}
        {rule === 'fixed' && <><b>Two workers cannot catch up. </b>No job is lost, but customers wait far too long.</>}
      </p>
      <p className="note">Sample figures. One worker finishes {PER_WORKER} jobs in five minutes.</p>
    </>
  )
}

const TONE: Record<string, string> = { Ana: '#1f6fae', Ben: '#b04600', Cleo: '#0b6b4f' }
const ORDERS: Msg[] = [{ group: 'Ana', n: 1 }, { group: 'Ana', n: 2 }, { group: 'Ben', n: 1 }, { group: 'Ana', n: 3 }, { group: 'Cleo', n: 1 }, { group: 'Ben', n: 2 }, { group: 'Cleo', n: 2 }, { group: 'Ben', n: 3 }]
export function FifoLab() {
  const [by, setBy] = useState<'customer' | 'one'>('one')
  const [twin, setTwin] = useState(false)
  const rounds = fifoRounds(by === 'one' ? ORDERS.map((o) => ({ ...o, group: 'all', label: o })) as (Msg & { label: Msg })[] : ORDERS, 3)
  const face = (m: Msg & { label?: Msg }) => m.label ?? m
  const chip = (m: Msg, key: string, extra?: CSSProperties) => <span key={key} style={{ background: TONE[m.group], color: '#fff', fontWeight: 600, fontSize: 14, borderRadius: 4, padding: '6px 8px', ...extra }}>{m.group} {m.n}</span>
  return (
    <>
      <p className="try">Eight updates from three customers, and three workers. Choose the message group ID.</p>
      <Choice label="Message group ID" value={by} onChange={setBy} options={[{ value: 'one', label: 'Same for all' }, { value: 'customer', label: 'Customer name' }]} />
      <div>
        <p className="note">Sent, in this order</p>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 6 }}>
          {ORDERS.map((o, i) => chip(o, `${i}`))}
          {twin && chip(ORDERS[7], 'twin', { textDecoration: 'line-through', opacity: 0.6 })}
        </div>
      </div>
      <ol style={{ listStyle: 'none', display: 'grid', gap: 6 }} aria-live="polite">
        {rounds.map((r, i) => (
          <li key={i} style={{ display: 'flex', flexWrap: 'wrap', gap: 6, alignItems: 'center', background: 'var(--panel)', borderRadius: 6, padding: '6px 10px' }}>
            <b style={{ fontSize: 14, width: 66 }}>Round {i + 1}</b>{r.map((m) => chip(face(m), `${face(m).group}${face(m).n}`))}
          </li>
        ))}
      </ol>
      <p className="result ok" aria-live="polite">
        <b>{rounds.length} rounds. </b>
        {by === 'one' ? 'Order is perfect, but two workers stand idle. One group means one message at a time.' : 'Each customer\'s updates are still 1, 2, 3, and up to three workers are busy.'}
        {twin && ' The second "Ben 3" had the same deduplication ID within 5 minutes. SQS accepted the request but added nothing.'}
      </p>
      <div className="row-buttons"><button type="button" aria-pressed={twin} onClick={() => setTwin(!twin)}>Send "Ben 3" twice</button></div>
    </>
  )
}
