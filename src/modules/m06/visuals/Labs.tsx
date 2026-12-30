import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { biased, checkRecord, failoverSeconds, isHealthy, stillOld, type RecordKind, type Target } from '../logic.ts'

// ---------- Parts of a name ----------
const PARTS = [
  { t: 'https://', n: 'Protocol', d: 'How to talk to the server. It is not part of DNS.' },
  { t: 'api', n: 'Subdomain', d: 'You create it yourself, for free, with a record.' },
  { t: '.shop', n: 'Subdomain', d: 'A name inside your domain. You can add as many levels as you need.' },
  { t: '.example', n: 'Second-level domain', d: 'Together with .com it is the name that you buy from a registrar.' },
  { t: '.com', n: 'Top-level domain (TLD)', d: 'Others are .org, .net and country names such as .fr.' },
  { t: '.', n: 'Root', d: 'The invisible dot at the end. Every search for a name starts here.' },
]
export function NameParts() {
  const [i, setI] = useState(3)
  return (
    <>
      <p className="try">Select a part of the name.</p>
      <div role="group" aria-label="Parts of the name" style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>
        {PARTS.map((p, k) => <button key={p.t} type="button" aria-pressed={k === i} onClick={() => setI(k)} style={{ padding: '8px 10px', fontSize: 18, fontWeight: 600 }}>{p.t}</button>)}
      </div>
      <p className="result" aria-live="polite"><b>{PARTS[i].n}. </b>{PARTS[i].d}</p>
      <p className="note">example.com alone is also called the root domain or zone apex. The full name, up to the last dot, is the FQDN (fully qualified domain name).</p>
    </>
  )
}

// ---------- Public and private zones ----------
const ASKS = {
  www: { label: 'www.example.com', pub: '203.0.113.10', priv: null },
  db: { label: 'db.example.internal', pub: null, priv: '10.0.0.35' },
} as const
export function TwoBoards() {
  const [who, setWho] = useState<'net' | 'vpc'>('net')
  const [name, setName] = useState<keyof typeof ASKS>('db')
  const [linked, setLinked] = useState(true)
  const a = ASKS[name]
  const seesPrivate = who === 'vpc' && linked
  const answer = name === 'www' ? a.pub : seesPrivate ? a.priv : null
  const board = (title: string, sub: string, line: string, value: string, readable: boolean, lit: boolean) => (
    <div style={{ background: '#10223a', color: '#fff', borderRadius: 8, padding: 12, display: 'grid', gap: 6, alignContent: 'start', opacity: readable ? 1 : 0.35, border: `4px solid ${lit ? 'var(--orange)' : '#10223a'}` }}>
      <b>{title}</b><small>{sub}</small>
      <span style={{ background: '#1f6fae', padding: '6px 8px', borderRadius: 4, overflowWrap: 'anywhere', fontSize: 14 }}>{line}<br /><b>{value}</b></span>
    </div>
  )
  return (
    <>
      <p className="try">Choose who asks and which name they look for.</p>
      <Choice label="Who asks" value={who} onChange={setWho} options={[{ value: 'net', label: 'Someone on the internet' }, { value: 'vpc', label: 'A server in your VPC' }]} />
      <Choice label="Name" value={name} onChange={setName} options={[{ value: 'www', label: ASKS.www.label }, { value: 'db', label: ASKS.db.label }]} />
      <label className="check"><input id="m06-linked" type="checkbox" checked={linked} onChange={(e) => setLinked(e.target.checked)} /> The private zone is associated with this VPC</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)', gap: 12 }}>
        {board('Hall board', 'Public hosted zone', 'www.example.com', '203.0.113.10', true, name === 'www')}
        {board('Staff board', 'Private hosted zone', 'db.example.internal', '10.0.0.35', seesPrivate, name === 'db' && seesPrivate)}
      </div>
      <p className={`result ${answer ? 'ok' : 'bad'}`} aria-live="polite">
        {answer ? <><b>Answer: {answer}. </b>{name === 'www' ? 'Everyone may read the hall board, inside and outside.' : 'The server is inside the VPC, so it may read the staff board.'}</>
          : <><b>Name not found. </b>{who === 'net' ? 'People on the internet do not even learn that this name exists.' : 'The private zone answers only VPCs that you associate with it.'}</>}
      </p>
    </>
  )
}

// ---------- TTL ----------
const TTLS = [1, 5, 30, 60, 360, 1440]
const ttlName = (m: number) => (m < 60 ? `${m} min` : m === 60 ? '1 hour' : `${m / 60} hours`)
export function TimetableLab() {
  const [t, setT] = useState(5)
  const [after, setAfter] = useState(3)
  const AFTER = [0, 1, 5, 15, 30, 60, 180, 360, 720, 1440]
  const old = stillOld(TTLS[t], AFTER[after])
  const people = 40
  const oldPeople = Math.round((old / 100) * people)
  return (
    <>
      <p className="try">You moved the server to a new address. Choose the TTL, then let time pass.</p>
      <label className="slider"><span>TTL of the record: {ttlName(TTLS[t])}</span><input id="m06-ttl" type="range" min="0" max={TTLS.length - 1} value={t} onChange={(e) => setT(Number(e.target.value))} /></label>
      <label className="slider"><span>Time since the change: {AFTER[after] === 0 ? 'none' : ttlName(AFTER[after])}</span><input id="m06-after" type="range" min="0" max={AFTER.length - 1} value={after} onChange={(e) => setAfter(Number(e.target.value))} /></label>
      <svg viewBox="0 0 600 130" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${old} percent of users still use the old address`}>
        {Array.from({ length: people }, (_, i) => (
          <g key={i} transform={`translate(${14 + (i % 20) * 30} ${14 + Math.floor(i / 20) * 62})`}>
            <circle className={i < oldPeople ? 's-red' : 's-shirt'} cx="0" cy="0" r="8" /><path className={i < oldPeople ? 's-red' : 's-shirt'} d="M-12 32c0-16 5-21 12-21s12 5 12 21z" />
          </g>
        ))}
      </svg>
      <div className="readout">
        <div className={old ? 'k-short' : ''}><b>{old}%</b> still go to the old server</div>
        <div><b>{100 - old}%</b> use the new one</div>
        <div><b>{(1440 / TTLS[t]).toLocaleString('en', { maximumFractionDigits: 0 })}</b> questions a day from each resolver</div>
      </div>
      <p className={`result ${old > 0 ? 'bad' : 'ok'}`} aria-live="polite">
        {old > 0 ? <><b>Some users still hold the old answer. </b>Keep the old server running until the TTL has passed. A shorter TTL set today does not reach them.</>
          : <><b>Everybody has the new address. </b>{t < 2 ? 'The price: far more DNS questions, every day.' : 'The change was slow, but on normal days you pay for few questions.'}</>}
      </p>
      <p className="note">Simplified: users fetched their answers evenly over time, and each resolver asks again at once when the TTL ends.</p>
    </>
  )
}

// ---------- CNAME or Alias ----------
export function RecordBuilder() {
  const [root, setRoot] = useState<'root' | 'sub'>('root')
  const [target, setTarget] = useState<Target>('alb')
  const [kind, setKind] = useState<RecordKind>('CNAME')
  const r = checkRecord(kind, root === 'root', target)
  const value = { alb: 'my-alb-123.us-east-1.elb.amazonaws.com', cloudfront: 'd111abc.cloudfront.net', partner: 'shop.partner-site.net', ec2name: 'ec2-203-0-113-9.compute-1.amazonaws.com', ip: '203.0.113.9' }[target]
  return (
    <>
      <p className="try">Build a record. Find out which combinations DNS and Route 53 accept.</p>
      <Choice label="Name" value={root} onChange={setRoot} options={[{ value: 'root', label: 'example.com' }, { value: 'sub', label: 'www.example.com' }]} />
      <Choice label="It should lead to" value={target} onChange={setTarget} options={[{ value: 'alb', label: 'Load balancer' }, { value: 'cloudfront', label: 'CloudFront' }, { value: 'partner', label: 'A partner outside AWS' }, { value: 'ec2name', label: 'EC2 public name' }, { value: 'ip', label: 'Fixed IP address' }]} />
      <Choice label="Record" value={kind} onChange={setKind} options={[{ value: 'A', label: 'A' }, { value: 'CNAME', label: 'CNAME' }, { value: 'Alias', label: 'Alias' }]} />
      <div style={{ background: '#10223a', color: '#fff', borderRadius: 8, padding: 14, display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
        <b>{root === 'root' ? 'example.com' : 'www.example.com'}</b>
        <span style={{ background: '#ff7a1a', color: '#10223a', fontWeight: 700, padding: '4px 10px', borderRadius: 4 }}>{kind === 'Alias' ? 'A, Alias' : kind}</span>
        <code style={{ color: '#fff' }}>{value}</code>
      </div>
      <p className={`result ${r.ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{r.ok ? 'Accepted. ' : 'Not possible. '}</b>{r.why}</p>
    </>
  )
}

// ---------- Weighted ----------
export function TrackSwitch() {
  const [oldW, setOldW] = useState(90)
  const [newW, setNewW] = useState(10)
  const [sent, setSent] = useState<boolean[]>([])
  const total = oldW + newW
  const share = total ? (newW / total) * 100 : 50
  const got = sent.filter(Boolean).length
  const send = () => setSent(Array.from({ length: 100 }, () => Math.random() * 100 < share))
  return (
    <>
      <p className="try">Set the weights, then send 100 visitors. The weights do not have to add up to 100.</p>
      <label className="slider"><span>Weight of the old version: {oldW}</span><input id="m06-old" type="range" min="0" max="100" step="5" value={oldW} onChange={(e) => { setOldW(Number(e.target.value)); setSent([]) }} /></label>
      <label className="slider"><span>Weight of the new version: {newW}</span><input id="m06-new" type="range" min="0" max="100" step="5" value={newW} onChange={(e) => { setNewW(Number(e.target.value)); setSent([]) }} /></label>
      <p style={{ font: '600 20px var(--head)' }}>New version: {total ? `${newW} ÷ (${oldW} + ${newW}) = ${Math.round(share)}%` : 'both are 0, so half each'}</p>
      <svg viewBox="0 0 600 150" style={{ width: '100%', display: 'block' }} role="img" aria-label={sent.length ? `${100 - got} visitors to the old version and ${got} to the new one` : 'No visitors yet'}>
        <rect className="s-paper" x="0" y="0" width="600" height="150" rx="8" opacity="0.6" />
        {Array.from({ length: 100 }, (_, i) => <circle key={i} className={sent.length ? (sent[i] ? 's-orange' : 's-shirt') : 's-steel'} cx={18 + (i % 25) * 23.5} cy={22 + Math.floor(i / 25) * 35} r="8.5" />)}
      </svg>
      <div className="row-buttons"><button type="button" className="primary" onClick={send}>Send 100 visitors</button><button type="button" onClick={() => { setNewW(0); setSent([]) }}>Stop the new version</button></div>
      <p className={`result ${sent.length ? 'ok' : ''}`} aria-live="polite">
        {sent.length ? <><b>{got} of 100 got the new version (orange). </b>Each visitor is a new draw, so the count is close to {Math.round(share)}, not exact.</> : newW === 0 && oldW > 0 ? 'A weight of 0 sends nobody there. The record stays, so you can turn it on again later.' : 'If the new version has a fault, only the small share notices.'}
      </p>
    </>
  )
}

// ---------- Inspectors around the world ----------
export function Inspectors() {
  const [bad, setBad] = useState<number[]>([])
  const [wall, setWall] = useState(false)
  const n = 15
  const good = wall ? 0 : n - bad.length
  const ok = isHealthy(good, n)
  return (
    <>
      <p className="try">Select checkers to make their call fail. How many must succeed?</p>
      <label className="check"><input id="m06-wall" type="checkbox" checked={wall} onChange={(e) => setWall(e.target.checked)} /> The server is in a private subnet, or the firewall blocks the checkers</label>
      <div role="group" aria-label="15 health checkers" style={{ display: 'grid', gridTemplateColumns: 'repeat(5, minmax(0,1fr))', gap: 8 }}>
        {Array.from({ length: n }, (_, i) => {
          const fails = wall || bad.includes(i)
          return (
            <button key={i} type="button" aria-pressed={fails} aria-label={`Checker ${i + 1}: ${fails ? 'no answer' : 'answer 200'}`} disabled={wall} onClick={() => setBad(bad.includes(i) ? bad.filter((x) => x !== i) : [...bad, i])}
              style={{ padding: 4, background: 'var(--panel)', color: fails ? 'var(--bad)' : 'var(--ok)', borderColor: fails ? 'var(--bad)' : 'var(--ok)', fontWeight: 700 }}>
              {fails ? 'fail' : '200'}
            </button>
          )
        })}
      </div>
      <div className="track" style={{ position: 'relative', overflow: 'visible' }}>
        <div style={{ width: `${(good / n) * 100}%`, background: ok ? '#1f6fae' : '#e2483a' }} />
        <span aria-hidden="true" style={{ position: 'absolute', left: '18%', top: -5, width: 4, height: 26, background: 'var(--ink)' }} />
      </div>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{Math.round((good / n) * 100)}% report healthy. The server counts as {ok ? 'healthy' : 'unhealthy'}. </b>
        {wall ? 'The checkers live outside your VPC. Allow their IP ranges, or for a private server watch a CloudWatch alarm.' : ok ? (bad.length ? 'A few failed calls can be a network problem far away. The limit is the black line at 18%.' : 'Everyone gets an answer.') : 'Only 18% or fewer succeed. Route 53 stops naming this server.'}
      </p>
      <p className="note">You see one round. The status of a checker changes after three equal results in a row.</p>
    </>
  )
}

// ---------- How long does a failover take ----------
export function FailoverClock() {
  const [interval, setInterval] = useState<'30' | '10'>('30')
  const [ttl, setTtl] = useState(300)
  const [fails, setFails] = useState(3)
  const detect = Number(interval) * fails
  const all = failoverSeconds(Number(interval), fails, ttl)
  const scale = 580 / 900
  return (
    <>
      <p className="try">The main site breaks at second 0. Make the wait as short as you can.</p>
      <Choice label="Health check interval" value={interval} onChange={setInterval} options={[{ value: '30', label: '30 seconds' }, { value: '10', label: '10 seconds, higher price' }]} />
      <label className="slider"><span>Failed checks needed: {fails}</span><input id="m06-fails" type="range" min="1" max="10" value={fails} onChange={(e) => setFails(Number(e.target.value))} /></label>
      <label className="slider"><span>TTL of the record: {ttl} seconds</span><input id="m06-fttl" type="range" min="30" max="600" step="30" value={ttl} onChange={(e) => setTtl(Number(e.target.value))} /></label>
      <svg viewBox="0 0 600 112" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${detect} seconds to notice, ${ttl} seconds until the last user has asked again`}>
        <rect className="s-red" x="10" y="38" width={detect * scale} height="34" />
        <rect className="s-orange" x={10 + detect * scale} y="38" width={ttl * scale} height="34" />
        <rect className="s-shirt" x={10 + all * scale} y="38" width={Math.max(0, 590 - (10 + all * scale))} height="34" />
        <text className="s-text s-left" x="10" y="26">Notice: {detect} s</text>
        <text className="s-text" x={Math.max(210, 10 + (detect + ttl / 2) * scale)} y="26">Old answers: {ttl} s</text>
        <text className="s-text" x={Math.min(520, Math.max(80, 10 + all * scale))} y="98">All on the spare</text>
      </svg>
      <p className={`result ${all <= 120 ? 'ok' : 'bad'}`} aria-live="polite"><b>Up to {all} seconds{all >= 120 ? `, about ${Math.round(all / 60)} minutes` : ''}. </b>{ttl > detect ? 'The TTL is the larger part. Lower it first.' : 'Detecting the failure takes at least as long as the TTL. Use the fast interval or fewer failed checks.'}</p>
    </>
  )
}

// ---------- A border that moves ----------
export function BorderLab() {
  const [bias, setBias] = useState(0)
  const cities = [{ n: 'Los Angeles', x: 88 }, { n: 'Denver', x: 236 }, { n: 'Dallas', x: 296 }, { n: 'Chicago', x: 372 }, { n: 'New York', x: 520 }]
  const west = 70
  const east = 500
  const goesEast = (x: number) => biased(Math.abs(x - east), bias) < Math.abs(x - west)
  // Where both sites count as equally far away.
  const k = 1 - bias / 100
  const border = Math.max(8, Math.min(592, (k * east + west) / (1 + k)))
  const eastCount = cities.filter((c) => goesEast(c.x)).length
  return (
    <>
      <p className="try">Move the bias of Ohio and watch the border.</p>
      <svg viewBox="0 0 600 230" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${eastCount} of 5 cities go to Ohio`}>
        <path className="s-far" d="M40 28H330l42 16 28-10 40 26 60-14 60-28 12 22-32 34-12 36-28 30-8 20 20 46-16 2-26-40-70-4-28 12-36 38-30-36-36-6-20-12H130L84 138 52 96z" />
        <svg x={border} y="0" width={600 - border} height="230" viewBox={`${border} 0 ${600 - border} 230`} preserveAspectRatio="none">
          <path className="s-orange" opacity="0.75" d="M40 28H330l42 16 28-10 40 26 60-14 60-28 12 22-32 34-12 36-28 30-8 20 20 46-16 2-26-40-70-4-28 12-36 38-30-36-36-6-20-12H130L84 138 52 96z" />
        </svg>
        <path className="s-mark" strokeDasharray="8 6" d={`M${border} 14V210`} />
        <Glyph name="server" x={west - 18} y={50} size={36} /><Glyph name="server" x={east - 18} y={50} size={36} />
        <text className="s-text" x={west + 10} y="24">Oregon</text><text className="s-text" x={east} y="24">Ohio</text>
        {cities.map((c) => <g key={c.n}><circle className="s-red" cx={c.x} cy="120" r="7" /><text className="s-text" x={c.n === 'Dallas' ? c.x + 22 : c.x} y={c.n === 'Dallas' ? 148 : 108}>{c.n}</text></g>)}
      </svg>
      <label className="slider"><span>Bias of Ohio: {bias > 0 ? '+' : ''}{bias}</span><input id="m06-border" type="range" min="-90" max="90" step="10" value={bias} onChange={(e) => setBias(Number(e.target.value))} /></label>
      <p className="result ok" aria-live="polite"><b>{eastCount} of 5 cities go to Ohio. </b>{bias === 0 ? 'Without a bias, each city goes to the closer site.' : bias > 0 ? `Ohio counts as ${bias}% closer than it is, so its area grows.` : `Ohio counts as ${-bias}% farther than it is, so its area shrinks.`}</p>
      <p className="note">Simplified map. Only the distance from left to right is counted.</p>
    </>
  )
}
