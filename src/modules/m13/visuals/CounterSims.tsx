import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { capacity, find, gate, opens, rescue, BACKUPS, TICKETS, TRAFFIC, workflow, type Ask, type Mode, type Stage, type Thing, type Traffic, type Trouble, type Who } from '../logic.ts'

const n = (v: number) => v.toLocaleString('en')
/** Checkboxes side by side. They wrap on a phone. */
const ROW = { display: 'flex', flexWrap: 'wrap', gap: '0 24px' } as const

function Slider({ label, min = 0, max, step = 1, value, onChange }: { label: string; min?: number; max: number; step?: number; value: number; onChange: (v: number) => void }) {
  return (
    <label className="slider">
      <span>{label}</span>
      <input type="range" min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  )
}

/** The workflow of one order, from top to bottom like in the Step Functions console. */
const BOXES: Record<Stage, { x: number; y: number; label: [string, string] }> = {
  stock: { x: 160, y: 32, label: ['Check', 'stock'] },
  hold: { x: 66, y: 116, label: ['Hold', 'goods'] },
  pay: { x: 256, y: 116, label: ['Take', 'payment'] },
  big: { x: 112, y: 202, label: ['Above', '$5,000?'] },
  boss: { x: 168, y: 288, label: ['Manager', 'approves'] },
  ship: { x: 60, y: 374, label: ['Ship', 'parcel'] },
  cancel: { x: 256, y: 374, label: ['Cancel', 'order'] },
}
const LINES: [Stage, Stage][] = [['stock', 'pay'], ['stock', 'hold'], ['pay', 'big'], ['hold', 'big'], ['big', 'boss'], ['big', 'ship'], ['boss', 'ship'], ['boss', 'cancel'], ['pay', 'cancel']]
export function RecipeLab() {
  const [trouble, setTrouble] = useState<Trouble>('none')
  const [amount, setAmount] = useState(1000)
  const [yes, setYes] = useState(true)
  const { path, tries, log, end } = workflow({ trouble, amount, approved: yes })
  const used = (a: Stage, b: Stage) => {
    if (!path[a] || !path[b]) return false
    if (b === 'cancel') return path[a] === 'bad'
    if (a === 'big' && b === 'ship') return !path.boss
    return path[a] === 'ok'
  }
  return (
    <>
      <p className="try">One order runs through the recipe. Break the payment, or make the order expensive.</p>
      <Choice label="The payment service" value={trouble} onChange={setTrouble} options={[{ value: 'none', label: 'Works' }, { value: 'once', label: 'Fails once' }, { value: 'always', label: 'Is down' }]} />
      <Slider label={`Order value: $${n(amount)}`} min={1000} max={9000} step={1000} value={amount} onChange={setAmount} />
      {amount > 5000 && <Choice label="The manager says" value={yes ? 'yes' : 'no'} onChange={(v) => setYes(v === 'yes')} options={[{ value: 'yes', label: 'Yes' }, { value: 'no', label: 'No' }]} />}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 240px), 1fr))', gap: '12px 24px', alignItems: 'center' }}>
        <svg className="flow" style={{ maxWidth: 360 }} viewBox="0 0 320 406" role="img" aria-label={`The order was ${end}. ${log.join(' ')}`}>
          {LINES.map(([a, b]) => {
            const [p, q] = [BOXES[a], BOXES[b]]
            const len = Math.hypot(q.x - p.x, q.y - p.y)
            const [ux, uy] = [(q.x - p.x) / len, (q.y - p.y) / len]
            // Stop at the edge of the box, so that the arrowhead stays visible.
            const gap = Math.min(58 / Math.abs(ux || 1e-6), 30 / Math.abs(uy || 1e-6))
            const [x, y] = [q.x - ux * gap, q.y - uy * gap]
            return <g key={a + b} className={`flow-edge${used(a, b) ? ' on' : ''}`}><path d={`M${p.x} ${p.y}L${x} ${y}M${x - ux * 10 - uy * 6} ${y - uy * 10 + ux * 6}L${x} ${y}L${x - ux * 10 + uy * 6} ${y - uy * 10 - ux * 6}`} /></g>
          })}
          {(Object.keys(BOXES) as Stage[]).map((id) => {
            const { x, y, label } = BOXES[id]
            const s = path[id]
            const fill = s === 'bad' ? '#b81f14' : id === 'cancel' && s ? '#5c3a10' : s ? '#0a5fa5' : 'var(--panel)'
            return (
              <g key={id}>
                <rect x={x - 54} y={y - 26} width="108" height="52" rx={id === 'big' ? 26 : 6} style={{ fill, stroke: s ? '#ff7a1a' : 'var(--line)', strokeWidth: s ? 3 : 2 }} />
                {label.map((l, i) => <text key={l} x={x} y={y - 3 + i * 18} textAnchor="middle" style={{ font: '600 18px var(--head)', fill: s ? '#fff' : 'var(--soft)' }}>{l}</text>)}
              </g>
            )
          })}
          {tries > 1 && <><circle cx="300" cy="86" r="17" fill="#ff7a1a" stroke="#10223a" strokeWidth="2" /><text x="300" y="92" textAnchor="middle" style={{ font: '700 16px var(--head)', fill: '#10223a' }}>{tries}x</text></>}
        </svg>
        <ol style={{ paddingLeft: 22, display: 'grid', gap: 6, alignSelf: 'start' }} aria-live="polite">{log.map((l) => <li key={l}>{l}</li>)}</ol>
      </div>
      <p className={`result ${end === 'shipped' ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{end === 'shipped' ? 'Shipped. ' : 'Cancelled in good order. '}</b>
        {end === 'cancelled' ? 'Every earlier step was undone. The recipe knew what to do.' : trouble === 'once' ? 'The retry is one setting in the workflow, not code in a function.' : amount > 5000 ? 'An ordinary Lambda function cannot wait for days. The workflow can, and waiting costs nothing.' : 'Each function did one small job. None of them had to know the others.'}
      </p>
    </>
  )
}

/** Key lookup against a scan. */
const LETTER: Record<string, string> = { Ana: '#1f6fae', Ben: '#b04600', Cleo: '#0b6b4f', Dev: '#6b3fa0', Eva: '#8a1f4a', Finn: '#4a5b70' }
export function RackLab() {
  const [ask, setAsk] = useState<Ask>('item')
  const r = find(ask)
  return (
    <>
      <p className="try">18 orders hang on the rack, sorted by customer and then by day. Ask for some of them.</p>
      <Choice label="You want" value={ask} onChange={setAsk} options={[{ value: 'item', label: 'Ben\'s order of day 2' }, { value: 'customer', label: 'All orders of Ben' }, { value: 'late', label: 'All late orders' }, { value: 'index', label: 'Late orders, with an index' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6, minmax(0,1fr))', gridTemplateRows: 'repeat(3, auto)', gridAutoFlow: 'column', gap: 6, background: '#7a4a2a', borderRadius: 6, padding: 8 }} role="img" aria-label={`${r.reads} tickets read, ${r.hits} wanted`}>
        {TICKETS.map((t, i) => (
          <span key={i} style={{ background: r.wanted[i] ? '#ff7a1a' : r.read[i] ? '#fff' : '#d8c3b0', color: r.read[i] ? '#10223a' : '#5c4330', borderRadius: 4, padding: '6px 2px', textAlign: 'center', fontSize: 13, lineHeight: 1.25, fontWeight: 600, borderBottom: `4px solid ${LETTER[t.who]}`, textDecoration: r.read[i] && !r.wanted[i] ? 'line-through' : undefined }}>
            {t.who}<br />day {t.day}
          </span>
        ))}
      </div>
      <p className="note">Orange: what you wanted. Crossed out: read, paid for and thrown away. Pale: not touched.</p>
      <div className="readout">
        <div><b>{r.hits}</b> wanted</div>
        <div className={r.reads > r.hits ? 'k-short' : ''}><b>{r.reads}</b> read and paid</div>
        <div className="k-idle"><b>{TICKETS.length - r.reads}</b> not touched</div>
      </div>
      <p className={`result ${ask === 'late' ? 'bad' : 'ok'}`} aria-live="polite">
        {ask === 'item' && <><b>Partition key and sort key together name one hook. </b>It takes a few milliseconds, with 18 items or 18 billion.</>}
        {ask === 'customer' && <><b>A query with the partition key. </b>The items of one customer hang side by side, sorted by day.</>}
        {ask === 'late' && <><b>"Late" is not in the key, so DynamoDB must scan. </b>It reads the whole table. With millions of items this is slow and expensive.</>}
        {ask === 'index' && <><b>A global secondary index is a second rack, sorted by another attribute. </b>You read only what you want, and pay for storing and updating the index.</>}
      </p>
    </>
  )
}

/** Demand over twelve hours, and what the capacity mode makes of it. */
const SAY: Record<Traffic, Record<Mode, string>> = {
  steady: { fixed: 'The exam answer for steady, known traffic. Little is wasted.', auto: 'Also good. It follows small changes and keeps some reserve.', demand: 'It works, but you pay for freedom you do not need.' },
  daily: { fixed: 'Too little at noon, too much at night.', auto: 'It follows the slow curve of the day. A good answer for daily waves.', demand: 'It works without planning. Compare the cost with auto scaling.' },
  wild: { fixed: 'Idle for hours, and still too small for the jump.', auto: 'Auto scaling sees the jump too late. The first requests are refused.', demand: 'The exam answer for sudden, unpredictable traffic. Quiet hours cost nothing.' },
}
export function CapacityLab() {
  const [traffic, setTraffic] = useState<Traffic>('steady')
  const [mode, setMode] = useState<Mode>('fixed')
  const c = capacity(traffic, mode)
  const cost = (['fixed', 'auto', 'demand'] as const).map((m) => ({ m, v: capacity(traffic, m) }))
  const max = Math.max(...cost.map((x) => x.v.cost))
  const top = 1.05 * Math.max(...cost.flatMap((x) => x.v.rows.map((r) => Math.max(r.have, r.served + r.refused))))
  const label = { fixed: 'Provisioned, fixed at 70', auto: 'Provisioned, auto scaling', demand: 'On-demand' }
  const good = c.refused === 0 && (traffic === 'wild') === (mode === 'demand')
  return (
    <>
      <p className="try">Match the way you pay to the traffic. Look for red and for stripes.</p>
      <Choice label="Traffic" value={traffic} onChange={setTraffic} options={[{ value: 'steady', label: 'Steady' }, { value: 'daily', label: 'Day and night' }, { value: 'wild', label: 'Sudden jumps' }]} />
      <Choice label="Capacity mode" value={mode} onChange={setMode} options={[{ value: 'fixed', label: 'Provisioned' }, { value: 'auto', label: 'With auto scaling' }, { value: 'demand', label: 'On-demand' }]} />
      <div className="bars" style={{ gridTemplateColumns: `repeat(${TRAFFIC.steady.length}, minmax(0,1fr))`, height: 180 }} role="img" aria-label={`${c.refused} requests refused, ${c.idle} units paid but idle`}>
        {c.rows.map((r, i) => (
          <div className="bar" key={i}>
            <div className="bar-short" style={{ height: `${(r.refused / top) * 100}%` }} />
            <div className="bar-idle" style={{ height: `${(r.idle / top) * 100}%` }} />
            <div className="bar-used" style={{ height: `${(r.served / top) * 100}%` }} />
            <span style={{ whiteSpace: 'nowrap' }}>{i % 3 === 0 ? `${i + 1} h` : ''}</span>
          </div>
        ))}
      </div>
      <p className="note">Blue: used. Stripes: paid but idle. Red: refused (throttled).</p>
      <ul className="hbars" aria-label="Cost of the three choices for this traffic">
        {cost.map((x) => <li key={x.m}><span><b>{label[x.m]}</b> cost {n(x.v.cost)}{x.v.refused ? `, refuses ${n(x.v.refused)}` : ''}</span><div className="track"><div style={{ width: `${(x.v.cost / max) * 100}%`, background: x.m === mode ? '#ff7a1a' : undefined }} /></div></li>)}
      </ul>
      <p className={`result ${c.refused ? 'bad' : good ? 'ok' : ''}`} aria-live="polite"><b>{c.refused ? `${n(c.refused)} units refused. ` : 'Nothing refused. '}</b>{SAY[traffic][mode]}</p>
      <p className="note">Cost in points. One on-demand request costs about 3.5 times as much as a fully used provisioned one (N. Virginia, after the price cut of 2024).</p>
    </>
  )
}

/** Reads through DAX. */
const DISHES = ['News A', 'News B', 'News C']
export function HotPlateLab() {
  const [dax, setDax] = useState(true)
  const [hot, setHot] = useState<string[]>([])
  const [reads, setReads] = useState<{ what: string; hit: boolean }[]>([])
  const table = reads.filter((r) => !r.hit).length
  const last = reads.at(-1)
  const read = (what: string) => {
    const hit = dax && hot.includes(what)
    setReads([...reads, { what, hit }])
    if (dax && !hit) setHot([...hot, what])
  }
  const reset = (on: boolean) => { setDax(on); setHot([]); setReads([]) }
  return (
    <>
      <p className="try">Read the same article a few times. Then do the same without DAX.</p>
      <label className="check"><input type="checkbox" checked={dax} onChange={(e) => reset(e.target.checked)} /> DAX stands in front of the table</label>
      <div className="row-buttons">
        {DISHES.map((d) => <button key={d} type="button" className="primary" disabled={reads.length >= 24} onClick={() => read(d)}>Read {d}</button>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        <div className="group" style={{ border: dax ? '3px solid #ff7a1a' : '2px dashed var(--line)', background: 'var(--panel)', minHeight: 112 }}>
          <b>DAX, in memory</b>
          {dax ? hot.length ? hot.map((h) => <span key={h} style={{ background: '#ff7a1a', color: '#10223a', borderRadius: 4, padding: '3px 8px', fontWeight: 600 }}>{h}</span>) : <span>Empty</span> : <span>Not used</span>}
        </div>
        <div className="group" style={{ border: '3px solid #1f6fae', background: 'var(--panel)' }}>
          <b>DynamoDB table</b>
          <span>Read {table} {table === 1 ? 'time' : 'times'}</span>
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: 3 }}>{Array.from({ length: table }, (_, i) => <span key={i} style={{ width: 12, height: 12, borderRadius: 2, background: '#1f6fae' }} />)}</span>
        </div>
      </div>
      <div className="row-buttons">
        <button type="button" disabled={!hot.length} onClick={() => setHot([])}>5 minutes pass</button>
        <button type="button" disabled={!reads.length} onClick={() => reset(dax)}>Start again</button>
      </div>
      <p className={`result ${last?.hit ? 'ok' : ''}`} aria-live="polite">
        {!last
          ? <><b>No reads yet. </b>The hot plate is empty at the start.</>
          : last.hit
            ? <><b>{last.what} came from DAX, in microseconds. </b>The table did not notice this request.</>
            : dax
              ? <><b>{last.what} was not on the hot plate. </b>DAX fetched it from the table in milliseconds and kept a copy for 5 minutes.</>
              : <><b>{last.what} came from the table, in milliseconds. </b>Every read uses table capacity, even if a million users want the same item.</>}
      </p>
    </>
  )
}

/** A table, its stream, and items that expire. */
interface Row { id: number; name: string; until: number; v: number }
interface Rec { day: number; kind: 'INSERT' | 'MODIFY' | 'REMOVE'; name: string; by: 'app' | 'TTL' }
const PEOPLE = ['Ana', 'Ben', 'Cleo', 'Dev', 'Eva', 'Finn', 'Gia', 'Hugo']
export function PrinterLab() {
  const [day, setDay] = useState(1)
  const [rows, setRows] = useState<Row[]>([])
  const [log, setLog] = useState<Rec[]>([])
  const [made, setMade] = useState(0)
  const [keep, setKeep] = useState<'day' | 'year'>('day')
  const visible = keep === 'day' ? log.filter((l) => l.day === day) : log
  const mails = log.filter((l) => l.kind === 'INSERT').length
  const add = () => {
    const name = PEOPLE[made % PEOPLE.length]
    setRows([...rows, { id: made, name, until: day + 2, v: 1 }]); setMade(made + 1)
    setLog([...log, { day, kind: 'INSERT', name, by: 'app' }])
  }
  const edit = () => {
    const r = rows.at(-1)!
    setRows(rows.map((x) => (x.id === r.id ? { ...x, v: x.v + 1 } : x)))
    setLog([...log, { day, kind: 'MODIFY', name: r.name, by: 'app' }])
  }
  const next = () => {
    const now = day + 1
    // Expired items stay visible for a while. Here: one day.
    const gone = rows.filter((r) => r.until < now)
    setDay(now); setRows(rows.filter((r) => r.until >= now))
    setLog([...log, ...gone.map((g): Rec => ({ day: now, kind: 'REMOVE', name: g.name, by: 'TTL' }))])
  }
  const reset = () => { setDay(1); setRows([]); setLog([]); setMade(0) }
  const TONE = { INSERT: '#1f6fae', MODIFY: '#b04600', REMOVE: '#b81f14' }
  return (
    <>
      <p className="try">Add sessions, change one, then let days pass. Each session expires after two days.</p>
      <Choice label="Changes go to" value={keep} onChange={setKeep} options={[{ value: 'day', label: 'DynamoDB Streams' }, { value: 'year', label: 'Kinesis Data Streams' }]} />
      <div className="row-buttons">
        <button type="button" className="primary" disabled={rows.length >= 6 || log.length > 14} onClick={add}>Add a session</button>
        <button type="button" disabled={!rows.length || log.length > 14} onClick={edit}>Change the last one</button>
        <button type="button" disabled={day >= 9} onClick={next}>One day passes</button>
        <button type="button" disabled={!log.length && day === 1} onClick={reset}>Start again</button>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        <div className="group" style={{ border: '3px solid #7a4a2a', background: 'var(--panel)', minHeight: 170 }}>
          <b>Table, day {day}</b>
          {rows.length ? rows.map((r) => <span key={r.id} style={{ textDecoration: r.until <= day ? 'line-through' : undefined, color: r.until <= day ? 'var(--bad)' : undefined }}>{r.name}{r.v > 1 ? `, version ${r.v}` : ''}: {r.until <= day ? 'expired' : `until day ${r.until}`}</span>) : <span>No items</span>}
        </div>
        <div className="group" style={{ border: '3px solid var(--ink)', background: 'var(--panel)' }}>
          <b>Printed strip</b>
          {visible.length ? visible.map((l, i) => <span key={i}><b style={{ background: TONE[l.kind], color: '#fff', borderRadius: 3, padding: '1px 5px', fontSize: 12 }}>{l.kind}</b> {l.name}{l.by === 'TTL' ? ', by TTL' : ''}</span>) : <span>{log.length ? 'Older than 24 hours, gone' : 'Nothing yet'}</span>}
        </div>
      </div>
      <p className={`result ${mails ? 'ok' : ''}`} aria-live="polite">
        <b>Lambda sent {mails} welcome {mails === 1 ? 'email' : 'emails'}. </b>
        {rows.some((r) => r.until <= day)
          ? 'A crossed-out item has expired but is still there. AWS removes it later, so filter it out in your query.'
          : keep === 'day'
            ? 'It reacts to each INSERT within a second or so. The strip keeps 24 hours.'
            : 'The strip can now keep up to a year, and many applications can read it.'}
      </p>
      <p className="note">Simplified: here TTL needs one day to delete. In reality it can take up to a few days.</p>
    </>
  )
}

/** Which copy can undo a mistake? */
export function RescueLab() {
  const [ago, setAgo] = useState(12)
  const [pitr, setPitr] = useState(true)
  const [backup, setBackup] = useState(false)
  const r = rescue(ago, { pitr, backup })
  const at = (d: number) => `${100 - (d / 100) * 100}%`
  return (
    <>
      <p className="try">A script deleted the wrong items. When did it happen, and which copies did you keep?</p>
      <Slider label={`The mistake happened ${ago} ${ago === 1 ? 'day' : 'days'} ago`} min={1} max={100} value={ago} onChange={setAgo} />
      <div style={ROW}>
        <label className="check"><input type="checkbox" checked readOnly disabled /> Global table</label>
        <label className="check"><input type="checkbox" checked={pitr} onChange={(e) => setPitr(e.target.checked)} /> Point-in-time recovery</label>
        <label className="check"><input type="checkbox" checked={backup} onChange={(e) => setBackup(e.target.checked)} /> A backup every 30 days</label>
      </div>
      <div style={{ position: 'relative', height: 74, margin: '0 10px' }} role="img" aria-label={`Mistake ${ago} days ago. ${r.by === 'none' ? 'Nothing helps' : `Restore from ${r.from} days ago`}`}>
        <div style={{ position: 'absolute', left: 0, right: 0, top: 24, height: 22, background: 'var(--panel)', borderRadius: 4 }} />
        {pitr && <div style={{ position: 'absolute', left: at(35), right: 0, top: 24, height: 22, background: '#1f6fae', borderRadius: 4 }} />}
        {backup && BACKUPS.map((b) => <div key={b} style={{ position: 'absolute', left: `calc(${at(b)} - 7px)`, top: 28, width: 14, height: 14, borderRadius: 7, background: '#fff', border: '3px solid #10223a' }} />)}
        <div style={{ position: 'absolute', left: `calc(${at(ago)} - 3px)`, top: 12, width: 6, height: 46, background: '#e2483a' }} />
        <span className="note" style={{ position: 'absolute', left: 0, bottom: -6 }}>100 days ago</span><span className="note" style={{ position: 'absolute', right: 0, bottom: -6 }}>Today</span>
      </div>
      <p className="note">Red: the mistake. Blue: point-in-time recovery, 35 days. White circles: backups.</p>
      <p className={`result ${r.by === 'none' ? 'bad' : 'ok'}`} aria-live="polite">
        {r.by === 'pitr' && <><b>Restore the second before the mistake. </b>You get a new table with all items. The old one stays as it is.</>}
        {r.by === 'backup' && <><b>Restore the backup from {r.from} days ago. </b>{r.lost ? `Changes from the ${r.lost} ${r.lost === 1 ? 'day' : 'days'} before the mistake are not in it.` : 'It was taken on the same day, before the mistake.'} You get a new table.</>}
        {r.by === 'none' && <><b>The items are lost. </b>{pitr ? 'Point-in-time recovery ends after 35 days.' : 'You kept no copy from before the mistake.'} The global table does not help: it copied the deletion within a second or so.</>}
      </p>
    </>
  )
}

/** What the clerk at the window keeps away from the kitchen. */
export function WindowLab() {
  const [rps, setRps] = useState(2000)
  const [limit, setLimit] = useState<'500' | '1000' | '10000'>('10000')
  const [login, setLogin] = useState(false)
  const [cache, setCache] = useState(false)
  const g = gate(rps, { limit: Number(limit), login, cache })
  const rows = [
    { name: 'Refused, too many (429)', v: g.throttled, tone: '#e2483a' },
    { name: 'Refused, no valid login (401)', v: g.rejected, tone: '#8a5a00' },
    { name: 'Answered from the cache', v: g.cached, tone: '#1f6fae' },
    { name: 'Reach Lambda', v: g.lambda, tone: '#ff7a1a' },
  ]
  return (
    <>
      <p className="try">Give the clerk more to do and watch how few orders reach the kitchen.</p>
      <Slider label={`Requests per second: ${n(rps)}`} min={200} max={12000} step={200} value={rps} onChange={setRps} />
      <Choice label="Throttling limit per second" value={limit} onChange={setLimit} options={[{ value: '500', label: '500' }, { value: '1000', label: '1,000' }, { value: '10000', label: '10,000 (default)' }]} />
      <div style={ROW}>
        <label className="check"><input type="checkbox" checked={login} onChange={(e) => setLogin(e.target.checked)} /> Check the login with Cognito</label>
        <label className="check"><input type="checkbox" checked={cache} onChange={(e) => setCache(e.target.checked)} /> Keep answers in the cache</label>
      </div>
      <ul className="hbars" aria-live="polite">
        {rows.map((r) => <li key={r.name}><span><b>{r.name}</b> {n(r.v)}</span><div className="track"><div style={{ width: `${(r.v / rps) * 100}%`, background: r.tone }} /></div></li>)}
      </ul>
      <p className={`result ${g.lambda > 1000 ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{n(g.lambda)} runs of the function per second. </b>
        {g.lambda > 1000
          ? 'If each takes a second, this is more than the 1,000 places of Lambda.'
          : cache ? 'Repeated questions never reach Lambda or the database.' : 'The limit protects the kitchen. Refused callers should wait a moment and try again.'}
      </p>
      <p className="note">Sample figures: one request in ten has no valid login, and the cache knows four answers in five.</p>
    </>
  )
}

/** One policy with a variable, many users. */
const FILES: Thing[] = ['ana/photo.jpg', 'ben/photo.jpg', 'menu.pdf']
const NAME: Record<Who, string> = { ana: 'Ana', ben: 'Ben', guest: 'A guest' }
export function KeyLab() {
  const [who, setWho] = useState<Who>('ana')
  const [thing, setThing] = useState<Thing>('ana/photo.jpg')
  const ok = opens(who, thing)
  return (
    <>
      <p className="try">Thousands of users share one policy. Which locker does each key open?</p>
      <Choice label="The key belongs to" value={who} onChange={setWho} options={[{ value: 'ana', label: 'Ana' }, { value: 'ben', label: 'Ben' }, { value: 'guest', label: 'A guest without login' }]} />
      <Choice label="The app opens" value={thing} onChange={setThing} options={FILES.map((f) => ({ value: f, label: f }))} />
      <pre className={`stmt${ok ? '' : ' deny'}`}>
        {who === 'guest'
          ? 'Role for guests\n"Action": "s3:GetObject"\n"Resource": "arn:aws:s3:::market/menu.pdf"'
          : <>{'Role for signed-in users\n"Action": ["s3:GetObject", "s3:PutObject"]\n"Resource": "arn:aws:s3:::market/'}<b>{'${cognito-identity.amazonaws.com:sub}'}</b>{'/*"\n\nToday the variable is '}<b>{who}</b></>}
      </pre>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{ok ? 'The locker opens. ' : 'Access denied. '}</b>
        {ok
          ? thing === 'menu.pdf' ? 'Everyone may read the menu. The identity pool also gives guests a small key.' : `The variable becomes "${who}", and the folder has the same name.`
          : who === 'guest' ? 'The guest role allows only the menu.' : `${NAME[who]}'s key fits only the folder "${who}".`}
      </p>
      <p className="note">Simplified. The real variable is a long identity ID, and signed-in users get the menu from a second statement. DynamoDB works the same way, with the ID as partition key.</p>
    </>
  )
}
