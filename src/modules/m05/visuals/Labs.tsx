import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { canRestore, connections, DB_LIMIT, growDisk, newShop, quorum, readPrice, writePrice, type Strategy } from '../logic.ts'

/** A photo camera, for backups and snapshots. */
function Photo({ x, y, size }: { x: number; y: number; size: number }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size / 48})`}>
      <path className="s-ink" d="M16 6h16l3 7h9v28H4V13h9z" />
      <circle className="s-paper" cx="24" cy="26" r="11" />
      <circle className="s-shirt" cx="24" cy="26" r="7" />
      <rect className="s-orange" x="36" y="16" width="5" height="4" />
    </g>
  )
}

// ---------- Storage that grows ----------
export function GrowingShelf() {
  const start = { size: 100, used: 70, since: 9, grew: false, full: false }
  const [auto, setAuto] = useState<'on' | 'off'>('on')
  const [disk, setDisk] = useState(start)
  const [hour, setHour] = useState(0)
  const max = 150
  const load = (add: number) => {
    let d = disk
    for (let h = 0; h < 3; h++) d = growDisk(d, add / 3, auto === 'on' ? max : d.size)
    setDisk(d)
    setHour(hour + 3)
  }
  const free = Math.round(disk.size - disk.used)
  const low = free / disk.size < 0.1
  return (
    <>
      <p className="try">Add books until the shelf is nearly full. Then do it again without auto scaling.</p>
      <Choice label="Storage auto scaling" value={auto} onChange={(v) => { setAuto(v); setDisk(start); setHour(0) }} options={[{ value: 'on', label: 'On, maximum 150 GB' }, { value: 'off', label: 'Off' }]} />
      <svg viewBox="0 0 600 130" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${Math.round(disk.used)} of ${disk.size} GB used`}>
        <rect className="s-wood" x="10" y="20" width={disk.size * 3.8 + 8} height="74" rx="4" />
        <rect className="s-ink" x="14" y="24" width={disk.size * 3.8} height="66" />
        {Array.from({ length: Math.floor((disk.used * 3.8) / 13) }, (_, i) => <rect key={i} className={['s-orange', 's-shirt', 's-red', 's-steel'][i % 4]} x={16 + i * 13} y={34 + (i % 3) * 4} width="11" height={56 - (i % 3) * 4} />)}
        <rect className="s-group" x="10" y="20" width={max * 3.8 + 8} height="74" rx="4" />
        <text className="s-text" x={max * 3.8 - 40} y="116">Maximum</text>
        <text className="s-text" x="60" y="116">Hour {hour}</text>
      </svg>
      <div className="readout">
        <div><b>{Math.round(disk.used)}</b> GB used</div>
        <div><b>{disk.size}</b> GB on the shelf</div>
        <div className={low ? 'k-short' : ''}><b>{free}</b> GB free</div>
      </div>
      <div className="row-buttons">
        <button type="button" className="primary" onClick={() => load(9)} disabled={disk.full}>Add 9 GB, 3 hours pass</button>
        <button type="button" onClick={() => { setDisk(start); setHour(0) }}>Start again</button>
      </div>
      <p className={`result ${disk.full ? 'bad' : 'ok'}`} aria-live="polite">
        {disk.full
          ? <><b>Disk full. The database stops. </b>{auto === 'on' ? 'It reached the maximum that you set. Choose the maximum with care.' : 'Nobody was watching. Auto scaling prevents this.'}</>
          : disk.size > 100
            ? <><b>The shelf grew. </b>Less than 10% was free and 6 hours had passed since the last change. It never shrinks again.</>
            : <><b>Enough space. </b>Auto scaling waits until less than 10% is free.</>}
      </p>
      <p className="note">Sample sizes. It uses the rule from the exam. The rule in the AWS guide today is in the expert notes.</p>
    </>
  )
}

// ---------- Reads spread over replicas ----------
export function ReadLoad() {
  const [reads, setReads] = useState(900)
  const [replicas, setReplicas] = useState(0)
  const [writes, setWrites] = useState<'few' | 'many'>('few')
  const w = writes === 'few' ? 150 : 1100
  const cap = 1000
  const main = Math.round(((w + (replicas ? 0 : reads)) / cap) * 100)
  const each = replicas ? Math.round(((w * 0.3 + reads / replicas) / cap) * 100) : 0
  const bad = main > 100 || each > 100
  const bar = (name: string, load: number, key: string) => (
    <li key={key}>
      <span><b>{name}</b> {load}% busy</span>
      <div className="track"><div style={{ width: `${Math.min(100, load)}%`, background: load > 100 ? '#e2483a' : undefined }} /></div>
    </li>
  )
  return (
    <>
      <p className="try">Raise the number of readers. Then add replicas. Then try many writes.</p>
      <label className="slider"><span>{reads.toLocaleString('en')} reads per second</span>
        <input id="m05-reads" type="range" min="200" max="4000" step="100" value={reads} onChange={(e) => setReads(Number(e.target.value))} /></label>
      <label className="slider"><span>{replicas} read replicas</span>
        <input id="m05-replicas" type="range" min="0" max="5" value={replicas} onChange={(e) => setReplicas(Number(e.target.value))} /></label>
      <Choice label="Writes" value={writes} onChange={setWrites} options={[{ value: 'few', label: 'Few writes' }, { value: 'many', label: 'Too many writes' }]} />
      <ul className="hbars">
        {bar('Main database', main, 'main')}
        {Array.from({ length: replicas }, (_, i) => bar(`Replica ${i + 1}`, each, `r${i}`))}
      </ul>
      <p className={`result ${bad ? 'bad' : 'ok'}`} aria-live="polite">
        {main > 100 && w > cap
          ? <><b>Replicas cannot help with writes. </b>Every write goes to the one main database. It needs a larger instance or a different design.</>
          : bad
            ? <><b>Too busy. </b>{replicas ? 'Add another replica.' : 'One database answers every read. Add a replica.'}</>
            : <><b>Everyone gets an answer. </b>{replicas ? 'Reads go to the copies. The main database only writes.' : 'One database is enough for now.'}</>}
      </p>
      <p className="note">Sample numbers: each database here can do 1,000 operations per second. RDS allows up to 15 replicas.</p>
    </>
  )
}

// ---------- Point-in-time restore ----------
const AGO = [2, 5, 30, 60, 6 * 60, 24 * 60, 3 * 1440, 7 * 1440, 14 * 1440, 35 * 1440, 60 * 1440]
const agoText = (m: number) => (m < 60 ? `${m} minutes` : m < 1440 ? `${m / 60} ${m === 60 ? 'hour' : 'hours'}` : `${m / 1440} ${m === 1440 ? 'day' : 'days'}`)
export function TimeMachine() {
  const [i, setI] = useState(3)
  const [days, setDays] = useState<'0' | '7' | '35'>('7')
  const m = AGO[i]
  const state = canRestore(m, Number(days))
  return (
    <>
      <p className="try">Bad rows were deleted. Choose how far back you want to go, and how long backups are kept.</p>
      <Choice label="Automated backups kept for" value={days} onChange={setDays} options={[{ value: '0', label: '0 days' }, { value: '7', label: '7 days' }, { value: '35', label: '35 days' }]} />
      <svg viewBox="0 0 600 150" style={{ width: '100%', display: 'block' }} role="img" aria-label={`Go back ${agoText(m)}`}>
        <path className="s-line" d="M30 92H570" />
        {AGO.map((a, k) => {
          const x = 570 - k * 54
          const ok = canRestore(a, Number(days)) === 'ok'
          return (
            <g key={a}>
              {a >= 1440 && <g opacity={ok ? 1 : 0.25}><Photo x={x - 15} y={50} size={30} /></g>}
              <circle className={ok ? 's-orange' : 's-steel'} cx={x} cy="92" r={k === i ? 13 : 7} />
            </g>
          )
        })}
        <text className="s-text" x="556" y="130">Now</text>
        <text className="s-text" x="64" y="130">60 days ago</text>
        <text className="s-text" x={Math.min(510, Math.max(90, 570 - i * 54))} y="30">{agoText(m)} ago</text>
      </svg>
      <label className="slider"><span>Go back {agoText(m)}</span>
        <input id="m05-ago" type="range" min="0" max={AGO.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} /></label>
      <p className={`result ${state === 'ok' ? 'ok' : 'bad'}`} aria-live="polite">
        {state === 'ok' && <><b>Possible. </b>RDS takes the last daily photo before that moment and replays the diary. You get a new database with a new address.</>}
        {state === 'off' && <><b>Not possible. </b>With 0 days, automated backups are off. Aurora does not allow this, RDS does.</>}
        {state === 'too-new' && <><b>Too recent. </b>The diary is saved every 5 minutes, so the last moments are not there yet.</>}
        {state === 'too-old' && <><b>Too old. </b>{days === '35' ? '35 days is the maximum. For longer, take a manual snapshot.' : 'The backups from that day were already deleted.'}</>}
      </p>
    </>
  )
}

// ---------- Copy-on-write ----------
export function ClonePages() {
  const [changed, setChanged] = useState<number[]>([])
  const n = 12
  const cell = (i: number, side: 'prod' | 'clone') => {
    const own = side === 'clone' && changed.includes(i)
    return { border: '2px solid', borderColor: own ? 'var(--orange)' : 'var(--line)', background: own ? 'var(--orange)' : 'var(--panel)', color: own ? 'var(--orange-ink)' : 'var(--ink)', padding: 0, minHeight: 44 }
  }
  const pages = Array.from({ length: n }, (_, i) => i)
  const grid = { display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 6 }
  return (
    <>
      <p className="try">The clone is ready at once. Select pages in the clone to change them.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 20 }}>
        <div><p><b>Production</b></p><div style={grid}>{pages.map((i) => <div key={i} style={{ ...cell(i, 'prod'), display: 'grid', placeItems: 'center', borderRadius: 6 }}>{i + 1}</div>)}</div></div>
        <div><p><b>Clone for tests</b></p><div style={grid}>{pages.map((i) => (
          <button key={i} type="button" style={cell(i, 'clone')} aria-label={`Page ${i + 1} of the clone${changed.includes(i) ? ', changed' : ''}`} onClick={() => setChanged(changed.includes(i) ? changed.filter((c) => c !== i) : [...changed, i])}>{i + 1}</button>
        ))}</div></div>
      </div>
      <div className="readout">
        <div><b>{n}</b> pages in production</div>
        <div><b>{changed.length}</b> extra pages for the clone</div>
        <div className="k-idle"><b>{n}</b> extra pages with a restored snapshot</div>
      </div>
      <p className="result ok" aria-live="polite"><b>{changed.length ? 'Only the orange pages were copied. ' : 'Nothing was copied yet. '}</b>{changed.length ? 'Production still has its own version and notices nothing.' : 'Both databases look at the same pages, so the clone costs almost nothing.'}</p>
    </>
  )
}

// ---------- Encrypt an existing database: put the steps in order ----------
const STEPS = [
  { t: 'Take a snapshot of the database', w: 'You need a photo of the unencrypted data first.' },
  { t: 'Copy the snapshot and turn on encryption', w: 'In this step you choose the KMS key.' },
  { t: 'Restore a new database from the encrypted copy', w: 'A restore keeps the encryption of the snapshot.' },
  { t: 'Point the application to the new database', w: 'The new database has a new address. Then delete the old one.' },
]
const SHUFFLED = [2, 0, 3, 1]
export function EncryptOrder() {
  const [done, setDone] = useState(0)
  const [wrong, setWrong] = useState<number | null>(null)
  const pick = (i: number) => { if (i === done) { setDone(done + 1); setWrong(null) } else setWrong(i) }
  return (
    <>
      <p className="try">This database is not encrypted. Select the steps in the right order.</p>
      <svg viewBox="0 0 600 110" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${done} of 4 steps done`}>
        {['db', 'photo', 'photo', 'db'].map((g, i) => (
          <g key={i} opacity={i === 0 || done >= i ? 1 : 0.18}>
            {g === 'db' ? <Glyph name="database" x={40 + i * 150} y={14} size={60} /> : <Photo x={40 + i * 150} y={14} size={60} />}
            {i >= 2 && <Glyph name="lock" x={84 + i * 150} y={40} size={36} />}
            {i > 0 && <path className={`s-arrow${done >= i ? ' on' : ''}`} d={`M${i * 150 - 32} 46h52m-11-9l11 9-11 9`} />}
            <text className="s-text" x={70 + i * 150} y="98">{['Old', 'Snapshot', 'Copy', 'New'][i]}</text>
          </g>
        ))}
      </svg>
      <div className="choice stack">
        {SHUFFLED.map((i) => <button key={i} type="button" disabled={i < done} onClick={() => pick(i)}>{i < done ? `${i + 1}. ` : ''}{STEPS[i].t}</button>)}
      </div>
      <p className={`result ${wrong !== null ? 'bad' : done ? 'ok' : ''}`} aria-live="polite">
        {wrong !== null ? <><b>Not yet. </b>Something else has to happen first.</> : done ? <><b>Right. </b>{STEPS[done - 1].w}</> : 'Remember: snap, copy with a lock, restore.'}
      </p>
      {done > 0 && <div className="row-buttons"><button type="button" onClick={() => { setDone(0); setWrong(null) }}>Start again</button></div>}
    </>
  )
}

// ---------- Connections with and without a proxy ----------
export function TicketQueue() {
  const [callers, setCallers] = useState(300)
  const [proxy, setProxy] = useState(false)
  const c = connections(callers, proxy)
  const dots = Math.round(callers / 10)
  const okDots = Math.round((proxy ? callers : c.open) / 10)
  return (
    <>
      <p className="try">Send more Lambda functions to the database. Then add the proxy.</p>
      <label className="slider"><span>{callers} functions at the same moment</span>
        <input id="m05-callers" type="range" min="20" max="1000" step="20" value={callers} onChange={(e) => setCallers(Number(e.target.value))} /></label>
      <label className="check"><input id="m05-proxy" type="checkbox" checked={proxy} onChange={(e) => setProxy(e.target.checked)} /> Put RDS Proxy in front</label>
      <svg viewBox="0 0 600 190" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${c.open} connections open, ${c.refused} refused`}>
        {Array.from({ length: dots }, (_, i) => <circle key={i} className={i < okDots ? 's-shirt' : 's-red'} cx={18 + (i % 10) * 20} cy={20 + Math.floor(i / 10) * 15} r="6" />)}
        <text className="s-text" x="108" y="182">10 functions a dot</text>
        {proxy && <><rect className="s-orange" x="272" y="24" width="76" height="126" rx="8" /><Glyph name="user" x={286} y={56} size={48} /><text className="s-text" x="310" y="178">Proxy</text></>}
        {Array.from({ length: Math.min(12, Math.ceil(c.open / 9)) }, (_, i) => <path key={i} className="s-arrow on" style={{ strokeWidth: 2 }} d={`M${proxy ? 352 : 222} ${32 + i * 10}L464 ${60 + i * 5}`} />)}
        <Glyph name="database" x={468} y={36} size={106} />
        <text className="s-text" x="520" y="178">Limit {DB_LIMIT}</text>
      </svg>
      <div className="readout">
        <div><b>{c.open}</b> connections open</div>
        <div className="k-idle"><b>{c.waiting}</b> wait a moment</div>
        <div className="k-short"><b>{c.refused}</b> refused with an error</div>
      </div>
      <p className={`result ${c.refused ? 'bad' : 'ok'}`} aria-live="polite">
        {c.refused ? <><b>Too many connections. </b>Each function opened its own. The database has no room left.</> : proxy ? <><b>Nobody is refused. </b>The functions share a small set of connections and take turns.</> : <><b>It still fits. </b>Add more functions.</>}
      </p>
      <p className="note">Sample numbers. The real limit depends on the memory of the database. A proxy can also make callers wait too long if the database itself is too slow.</p>
    </>
  )
}

// ---------- Six copies ----------
export function SixCopies() {
  const [lost, setLost] = useState<number[]>([])
  const alive = 6 - lost.length
  const q = quorum(alive)
  const flip = (i: number) => setLost(lost.includes(i) ? lost.filter((x) => x !== i) : [...lost, i])
  const flipZone = (z: number) => { const pair = [z * 2, z * 2 + 1]; setLost(pair.every((i) => lost.includes(i)) ? lost.filter((i) => !pair.includes(i)) : [...new Set([...lost, ...pair])]) }
  return (
    <>
      <p className="try">Break single copies, or a whole AZ. Watch when writing stops and when reading stops.</p>
      <div className="zones">
        {[0, 1, 2].map((z) => (
          <div key={z} style={{ display: 'grid', gap: 8, padding: 10, borderRadius: 8, background: 'var(--sky)' }}>
            {[0, 1].map((k) => {
              const i = z * 2 + k
              const dead = lost.includes(i)
              return (
                <button key={k} type="button" aria-pressed={dead} aria-label={`Copy ${i + 1}, ${dead ? 'lost' : 'healthy'}`} onClick={() => flip(i)} style={{ padding: 4, background: 'var(--panel)', color: 'var(--ink)' }}>
                  <svg viewBox="0 0 70 60" style={{ width: '100%', maxWidth: 80 }} aria-hidden="true"><g opacity={dead ? 0.25 : 1}><Glyph name="database" x={8} y={3} size={54} /></g>{dead && <path d="M10 8l50 44m0-44L10 52" fill="none" stroke="#e2483a" strokeWidth="7" />}</svg>
                </button>
              )
            })}
            <button type="button" onClick={() => flipZone(z)} style={{ padding: '6px 4px' }}>AZ {z + 1}</button>
          </div>
        ))}
      </div>
      <div className="readout">
        <div><b>{alive} of 6</b> copies left</div>
        <div className={q.write ? '' : 'k-short'}><b>{q.write ? 'Works' : 'Stops'}</b> writing, needs 4</div>
        <div className={q.read ? '' : 'k-short'}><b>{q.read ? 'Works' : 'Stops'}</b> reading, needs 3</div>
      </div>
      <p className={`result ${q.write ? 'ok' : 'bad'}`} aria-live="polite">
        {alive === 6 ? <><b>All healthy. </b>Aurora repairs damaged copies from the good ones.</>
          : q.write ? <><b>Nobody notices. </b>{alive === 4 ? 'You can lose a whole AZ, which is 2 copies, and still write.' : 'One lost copy is repaired in the background.'}</>
            : q.read ? <><b>Read only. </b>Three copies are gone, for example an AZ and one more. Reading still works while Aurora repairs the rest.</>
              : <><b>Too many copies are gone. </b>Recover from a backup, or from another Region with Global Database.</>}
      </p>
    </>
  )
}

// ---------- Serverless capacity ----------
const NEED = [1, 0, 0, 0, 2, 3, 9, 12, 4, 2, 6, 1]
const STEADY = NEED.map(() => 8)
export function FoldingChairs() {
  const [load, setLoad] = useState<'wild' | 'steady'>('wild')
  const [mode, setMode] = useState<'fixed' | 'serverless'>('fixed')
  const [size, setSize] = useState(6)
  const need = load === 'wild' ? NEED : STEADY
  const have = need.map((d) => (mode === 'fixed' ? size : d))
  const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0)
  const paid = sum(have) * 2
  const short = sum(need.map((d, i) => Math.max(0, d - have[i]))) * 2
  const cost = mode === 'fixed' ? paid : paid * 1.6
  const other = mode === 'fixed' ? sum(need) * 2 * 1.6 : Math.max(...need) * 24
  return (
    <>
      <p className="try">Compare a fixed size with Serverless. Then change the load to steady.</p>
      <Choice label="Load" value={load} onChange={setLoad} options={[{ value: 'wild', label: 'Unpredictable' }, { value: 'steady', label: 'Steady' }]} />
      <Choice label="Database" value={mode} onChange={setMode} options={[{ value: 'fixed', label: 'Fixed size' }, { value: 'serverless', label: 'Aurora Serverless' }]} />
      <div className="bars" role="img" aria-label={`${paid} unit hours open, ${short} missing`} style={{ height: 170 }}>
        {need.map((d, i) => (
          <div className="bar" key={i}>
            <div className="bar-short" style={{ height: `${(Math.max(0, d - have[i]) / 13) * 100}%` }} />
            <div className="bar-idle" style={{ height: `${(Math.max(0, have[i] - d) / 13) * 100}%` }} />
            <div className="bar-used" style={{ height: `${(Math.min(d, have[i]) / 13) * 100}%` }} />
            <span>{i % 3 === 0 ? `${i * 2}:00` : ''}</span>
          </div>
        ))}
      </div>
      {mode === 'fixed' && <label className="slider"><span>Fixed size: {size} units</span><input id="m05-size" type="range" min="1" max="12" value={size} onChange={(e) => setSize(Number(e.target.value))} /></label>}
      <div className="readout">
        <div><b>{Math.round(cost)}</b> cost points</div>
        <div className="k-idle"><b>{sum(need.map((d, i) => Math.max(0, have[i] - d))) * 2}</b> paid but idle</div>
        <div className="k-short"><b>{short}</b> missing, slow</div>
      </div>
      <p className={`result ${mode === 'serverless' ? (load === 'wild' ? 'ok' : 'bad') : short ? 'bad' : ''}`} aria-live="polite">
        {mode === 'serverless'
          ? load === 'wild' ? <><b>The size follows the load. </b>A fixed size that is never too small costs {other} points.</> : <><b>No advantage here. </b>A steady load of 8 units costs {other} points with a fixed size.</>
          : short ? <><b>Too small at busy hours. </b>Make it larger, and it sits idle at night.</> : <><b>Never too small. </b>But look at the striped part. You pay for it as well.</>}
      </p>
      <p className="note">Sample numbers. A serverless unit is counted as 1.6 times the price of a fixed unit.</p>
    </>
  )
}

// ---------- Lazy loading and write-through ----------
export function CacheLab() {
  const [how, setHow] = useState<Strategy>('lazy')
  const [shop, setShop] = useState(newShop)
  const [log, setLog] = useState('The table is empty. Let a visitor ask for the price.')
  const [tone, setTone] = useState<'' | 'ok' | 'bad'>('')
  const ask = () => {
    const s = readPrice(shop)
    setShop(s)
    setTone(s.seen!.stale ? 'bad' : 'ok')
    setLog(s.seen!.from === 'db' ? 'Cache miss. The application asked the database and put a copy in the cache.' : s.seen!.stale ? `Cache hit, but the price is old. The database says $${s.db}.` : 'Cache hit. The database was not asked at all.')
  }
  const change = () => {
    const s = writePrice(shop, how)
    setShop(s)
    setTone('')
    setLog(how === 'through' ? 'The new price went to the database and to the cache together.' : shop.cache === null ? 'The new price is in the database. The cache is still empty.' : 'The new price is in the database. The cache does not know about it.')
  }
  const box = (title: string, glyph: string, value: string, lit: boolean) => (
    <div style={{ display: 'grid', justifyItems: 'center', gap: 4, padding: '12px 4px', borderRadius: 8, background: 'var(--panel)', border: `3px solid ${lit ? 'var(--orange)' : 'var(--line)'}`, textAlign: 'center' }}>
      <svg viewBox="0 0 48 48" width="46" height="46" aria-hidden="true"><Glyph name={glyph} /></svg>
      <b>{title}</b>
      <span style={{ font: '600 26px var(--head)' }}>{value}</span>
    </div>
  )
  return (
    <>
      <p className="try">Ask twice, then change the price and ask again. Compare both strategies.</p>
      <Choice label="Strategy" value={how} onChange={(v) => { setHow(v); setShop(newShop()); setTone(''); setLog('The table is empty. Let a visitor ask for the price.') }} options={[{ value: 'lazy', label: 'Lazy loading' }, { value: 'through', label: 'Write-through' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
        {box('Visitor sees', 'user', shop.seen ? `$${shop.seen.price}` : '?', false)}
        {box('Cache', 'cache', shop.cache === null ? 'empty' : `$${shop.cache}`, shop.seen?.from === 'cache')}
        {box('Database', 'database', `$${shop.db}`, shop.seen?.from === 'db')}
      </div>
      <div className="row-buttons">
        <button type="button" onClick={ask}>A visitor asks</button>
        <button type="button" onClick={change}>Raise the price</button>
        {shop.cache !== null && <button type="button" onClick={() => { setShop({ ...shop, cache: null, seen: null }); setTone(''); setLog('The TTL ended, so the copy was thrown away. The next visitor gets a fresh one.') }}>The TTL ends</button>}
      </div>
      <p className={`result ${tone}`} aria-live="polite">{tone === 'bad' && <b>Stale. </b>}{log}</p>
      <p className="note">The database was asked {shop.dbReads} {shop.dbReads === 1 ? 'time' : 'times'}.</p>
    </>
  )
}

// ---------- Sorted sets ----------
const PLAYERS = [{ n: 'Ana', s: 320 }, { n: 'Ben', s: 280 }, { n: 'Chen', s: 260 }, { n: 'Dara', s: 210 }]
export function Leaderboard() {
  const [engine, setEngine] = useState<'redis' | 'memcached'>('redis')
  const [scores, setScores] = useState(PLAYERS)
  const [down, setDown] = useState(false)
  const list = engine === 'redis' ? [...scores].sort((a, b) => b.s - a.s) : scores
  const gone = down && engine === 'memcached'
  const empty = engine === 'memcached' && scores.every((p) => p.s === 0)
  const flip = () => {
    // Memcached has no copy, so a repaired node comes back without data.
    if (gone) setScores(PLAYERS.map((p) => ({ ...p, s: 0 })))
    setDown(!down)
  }
  return (
    <>
      <p className="try">Give points to a player. Then let the cache node fail. Try both engines.</p>
      <Choice label="Engine" value={engine} onChange={(v) => { setEngine(v); setDown(false); setScores(PLAYERS) }} options={[{ value: 'redis', label: 'Redis or Valkey' }, { value: 'memcached', label: 'Memcached' }]} />
      <ol style={{ listStyle: 'none', display: 'grid', gap: 6 }}>
        {list.map((p, i) => (
          <li key={p.n} style={{ display: 'grid', gridTemplateColumns: '32px minmax(0,1fr) auto auto', gap: 10, alignItems: 'center', background: 'var(--panel)', borderRadius: 6, padding: '6px 10px', opacity: gone ? 0.35 : 1 }}>
            <b style={{ font: '600 22px var(--head)' }}>{engine === 'redis' ? i + 1 : '?'}</b>
            <span>{p.n}</span>
            <b>{gone ? 'lost' : p.s}</b>
            <button type="button" disabled={gone} aria-label={`Give ${p.n} 50 points`} onClick={() => setScores(scores.map((x) => (x.n === p.n ? { ...x, s: x.s + 50 } : x)))}>+50</button>
          </li>
        ))}
      </ol>
      <div className="row-buttons"><button type="button" onClick={flip}>{down ? 'Repair the node' : 'The node fails'}</button></div>
      <p className={`result ${gone ? 'bad' : engine === 'redis' ? 'ok' : ''}`} aria-live="polite">
        {gone ? <><b>The scores are gone. </b>Memcached keeps no copy. The application has to work them out again.</>
          : down ? <><b>Still here. </b>A Redis replica in another AZ took over.</>
            : engine === 'redis' ? <><b>Always in order. </b>The sorted set moves each player at the moment the score changes.</>
              : empty ? <><b>The node is back, but it is empty. </b>The old scores are not there any more.</>
              : <><b>No ranking. </b>Memcached stores simple values. Your application would have to read them all and sort them.</>}
      </p>
    </>
  )
}
