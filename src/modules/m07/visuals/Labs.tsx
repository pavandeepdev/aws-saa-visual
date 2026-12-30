import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import {
  addKite, basket, cheat, DAY, dayCost, knock, launch, newVisit, nextClick, plan, rollout, serverFails, TASKS, visible, working,
  type Doors, type Method, type Photos, type Policy, type Srv, type Visit,
} from '../logic.ts'

// ---------- How many servers, in how many zones ----------
export function ZoneCount() {
  const [need, setNeed] = useState(6)
  const [zones, setZones] = useState<2 | 3>(2)
  const [dark, setDark] = useState(false)
  const p = plan(need, zones)
  const o = plan(need, zones === 2 ? 3 : 2)
  const w = 600 / zones
  return (
    <>
      <p className="try">Choose how many servers must always work. Then switch off a zone.</p>
      <label className="slider"><span>Servers that must always work: {need}</span><input id="m07-need" type="range" min="2" max="12" value={need} onChange={(e) => setNeed(Number(e.target.value))} /></label>
      <Choice label="Spread over" value={String(zones)} onChange={(z) => setZones(z === '2' ? 2 : 3)} options={[{ value: '2', label: 'Two zones' }, { value: '3', label: 'Three zones' }]} />
      <label className="check"><input id="m07-dark" type="checkbox" checked={dark} onChange={(e) => setDark(e.target.checked)} /> Zone A loses power</label>
      <svg viewBox="0 0 600 176" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${p.each} servers in each of ${zones} zones`}>
        {Array.from({ length: zones }, (_, z) => (
          <g key={z} transform={`translate(${z * w} 0)`} opacity={dark && z === 0 ? 0.3 : 1}>
            <rect className="s-far" x="4" y="2" width={w - 8} height="172" rx="8" opacity="0.6" />
            <text className="s-text s-left" x="16" y="26">Zone {'ABC'[z]}</text>
            {Array.from({ length: p.each }, (_, i) => <Glyph key={i} name="server" x={(zones === 2 ? 20 : 14) + (i % (zones === 2 ? 6 : 4)) * 44} y={42 + Math.floor(i / (zones === 2 ? 6 : 4)) * 62} size={42} />)}
          </g>
        ))}
      </svg>
      <div className="readout">
        <div><b>{p.total}</b> servers you pay for</div>
        <div><b>{dark ? p.left : p.total}</b> work now</div>
        <div><b>{p.total - need}</b> extra, for safety</div>
      </div>
      <p className="result ok" aria-live="polite">
        <b>{p.each} in each zone. </b>If one zone is lost, {p.left} remain.{' '}
        {o.total < p.total ? `Three zones do the same with ${o.total} servers. That is cheaper.` : o.total > p.total ? `Two zones would need ${o.total}.` : 'Two or three zones cost the same here.'}
      </p>
    </>
  )
}

// ---------- Regular staff and helpers ----------
export function StaffPlan() {
  const [fix, setFix] = useState(0)
  const c = dayCost(fix)
  const none = dayCost(0).cost
  const save = Math.round((1 - c.cost / none) * 100)
  return (
    <>
      <p className="try">The bars show one day. How many servers do you put on a yearly contract?</p>
      <label className="slider"><span>Servers with a commitment: {fix}</span><input id="m07-fix" type="range" min="0" max="10" value={fix} onChange={(e) => setFix(Number(e.target.value))} /></label>
      <svg viewBox="0 0 600 236" style={{ width: '100%', display: 'block' }} role="img" aria-label={`${fix} servers with a commitment, ${c.extra} On-Demand hours and ${c.idle} idle hours a day`}>
        {DAY.map((n, h) => (
          <g key={h}>
            {Array.from({ length: Math.max(n, fix) }, (_, i) => <rect key={i} className={i < fix ? (i < n ? 's-shirt' : 's-steel') : 's-orange'} opacity={i < fix && i >= n ? 0.45 : 1} x={h * 25 + 2} y={186 - i * 18} width="21" height="16" rx="2" />)}
            {h % 6 === 0 && <text className="s-text s-left" x={h * 25} y="226">{String(h).padStart(2, '0')}:00</text>}
          </g>
        ))}
        {fix > 0 && <path className="s-arrow on" style={{ strokeWidth: 3 }} d={`M0 ${203 - fix * 18}h600`} />}
      </svg>
      <div className="readout">
        <div><b>{c.cost}</b> cost of the day</div>
        <div><b>{c.extra}</b> server hours On-Demand (orange)</div>
        <div className={c.idle ? 'k-short' : ''}><b>{c.idle}</b> hours paid but idle (pale)</div>
      </div>
      <p className={`result ${save > 0 ? 'ok' : 'bad'}`} aria-live="polite">
        {fix === 0 ? <><b>All On-Demand. </b>Two servers run every hour of the year at the full price.</>
          : fix <= 2 ? <><b>{save}% cheaper. </b>{fix === 2 ? 'Two is the minimum of the group. The contract is used in every hour. This is the exam answer.' : 'One more server always runs. Cover it too.'}</>
            : save > 0 ? <><b>{save}% cheaper, but now you pay for idle hours. </b>A contract is worth it only for servers that run most of the day. Traffic can also fall.</>
              : <><b>More expensive than no contract. </b>You pay for helpers who sit around at night.</>}
      </p>
      <p className="note">Sample prices: 1.00 for an On-Demand hour, 0.60 for an hour under a commitment. A commitment is paid in every hour.</p>
    </>
  )
}

// ---------- The basket ----------
const HOW: Record<Method, string> = {
  none: 'Memory of the server',
  sticky: 'Sticky sessions',
  cookie: 'All in the cookie',
  store: 'ID in the cookie, basket in a store',
}
function verdict(v: Visit): { ok: boolean; head: string; text: string } {
  const n = basket(v)
  const kites = `${n} ${n === 1 ? 'kite' : 'kites'}`
  if (v.event === 'start') return { ok: true, head: 'An empty basket. ', text: 'Add a kite, then click to the next page.' }
  if (v.event === 'add') return { ok: true, head: `${kites} in the basket. `, text: { none: 'Only this server knows it.', sticky: 'Only this server knows it, and the load balancer sends you back to it.', cookie: 'The browser carries the whole basket and sends it with each click.', store: 'The browser carries a number. The basket is in ElastiCache.' }[v.method] }
  if (v.event === 'cheat') return v.cheated ? { ok: false, head: 'The price is now 1. ', text: 'The customer changed the cookie. The shop must check or sign everything that comes from a browser.' } : { ok: true, head: 'Nothing to change. ', text: v.method === 'cookie' ? 'Put a kite in the basket first.' : 'The browser holds no price, so the customer cannot change one.' }
  const lost = n === 0 && v.memory[0] + v.memory[1] > 0
  if (v.event === 'fail') return n > 0 ? { ok: true, head: `Still ${kites}. `, text: v.memory[v.at] > 0 && (v.method === 'none' || v.method === 'sticky') ? 'By luck, this server had its own basket.' : 'The basket was not on the server that failed.' } : { ok: false, head: 'The basket is empty. ', text: v.method === 'none' || v.method === 'sticky' ? 'It was in the memory of the server that was replaced.' : 'You had not added anything yet.' }
  return n > 0 ? { ok: true, head: `Still ${kites}. `, text: v.method === 'none' ? 'You are back at the server that knows you. The next click may not be.' : v.method === 'sticky' ? 'The load balancer sent you to the same server.' : 'Another server answered, and it did not matter.' } : { ok: false, head: 'The basket looks empty. ', text: lost ? 'Another server answered. It does not know your basket.' : 'You have not added anything yet.' }
}
export function BasketLab() {
  const [v, setV] = useState<Visit>(() => newVisit('none'))
  const r = verdict(v)
  const own = v.method === 'none' || v.method === 'sticky'
  const kites = (n: number, x: number, y: number) => Array.from({ length: Math.min(n, 4) }, (_, i) => <path key={i} className="s-orange" d={`M${x + i * 20} ${y - 13}l9 11-9 14-9-14z`} />)
  const sy = [70, 214]
  return (
    <>
      <p className="try">Choose where the basket lives. Add kites, click on, and let a server fail.</p>
      <Choice label="The basket is in" value={v.method} onChange={(m) => setV(newVisit(m))} options={(Object.keys(HOW) as Method[]).map((k) => ({ value: k, label: HOW[k] }))} />
      <svg className="flow" viewBox="0 0 600 292" role="img" aria-label={r.head + r.text}>
        <Glyph name="user" x={14} y={96} size={70} />
        <text className="s-text" x="49" y="188">Customer</text>
        {!own && (
          <g>
            <rect className="s-paper s-edge" x="6" y="206" width="112" height="50" rx="4" />
            {v.method === 'store' ? <text className="s-text s-on-paper" x="62" y="237">ID 7f3a</text> : v.cheated ? <text className="s-text s-on-paper" x="62" y="237">price: 1</text> : kites(v.outside, 30, 231)}
            <text className="s-text" x="62" y="278">Cookie</text>
          </g>
        )}
        <path className="s-arrow on" d="M92 132h52m-11-9l11 9-11 9" />
        <rect className="s-paper" x="148" y="96" width="72" height="72" rx="8" /><Glyph name="balancer" x={154} y={102} size={60} />
        <text className="s-text" x="184" y="186">Balancer</text>
        {[0, 1].map((i) => {
          const on = v.at === i
          return (
            <g key={i}>
              <path className={`s-arrow${on ? ' on' : ''}`} d={`M228 ${132 + (i ? 12 : -12)}L${290} ${sy[i]}`} />
              <rect className={on ? 's-orange' : 's-far'} x="296" y={sy[i] - 58} width="132" height="116" rx="8" opacity={on ? 1 : 0.7} />
              <rect className="s-paper" x="301" y={sy[i] - 53} width="122" height="106" rx="5" />
              <Glyph name="server" x={336} y={sy[i] - 48} size={50} />
              <text className="s-text s-on-paper" x="362" y={sy[i] + 20}>Server {i + 1}</text>
              {own && kites(v.memory[i], 334, sy[i] + 38)}
              {v.event === 'fail' && !on && <text className="s-text s-on-paper" x="362" y={sy[i] + 42}>new, empty</text>}
            </g>
          )
        })}
        {v.method === 'store' && (
          <g>
            <path className="s-arrow on" d={`M434 ${sy[v.at]}L484 142`} />
            <Glyph name="cache" x={492} y={100} size={76} />
            <text className="s-text" x="530" y="196">ElastiCache</text>
            {kites(v.outside, 500, 222)}
          </g>
        )}
      </svg>
      <div className="row-buttons">
        <button type="button" className="primary" onClick={() => setV(addKite)}>Add a kite</button>
        <button type="button" onClick={() => setV(nextClick)}>Next click</button>
        <button type="button" onClick={() => setV(serverFails)}>This server fails</button>
        <button type="button" onClick={() => setV(cheat)}>Change the price</button>
      </div>
      <p className={`result ${r.ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{r.head}</b>{r.text}</p>
    </>
  )
}

// ---------- Three doors ----------
export function DoorsLab() {
  const [d, setD] = useState<Doors>({ app: 'all', db: 'vpc' })
  const list = knock(d)
  const bad = list.filter((k) => k.want !== k.got).length
  return (
    <>
      <p className="try">Set the rules of the doors until every line is right.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 8, textAlign: 'center' }}>
        {[['balancer', 'Load balancer', 'allows everyone', true], ['server', 'Servers', d.app === 'alb' ? 'allow the load balancer' : 'allow everyone', d.app === 'alb'], ['database', 'Database', d.db === 'app' ? 'allows the servers' : d.db === 'vpc' ? 'allows the whole VPC' : 'allows a list of IPs', d.db === 'app']].map(([icon, name, rule, ok]) => (
          <div key={String(name)} style={{ background: 'var(--panel)', borderRadius: 8, padding: '10px 2px', border: `3px solid ${ok ? 'var(--ok)' : 'var(--bad)'}` }}>
            <svg viewBox="0 0 60 60" style={{ width: 52, height: 52 }} aria-hidden="true"><rect className="s-paper" width="60" height="60" rx="8" /><Glyph name={String(icon)} x={6} y={6} size={48} /></svg>
            <b style={{ display: 'block', fontSize: 14 }}>{name}</b><small>{rule}</small>
          </div>
        ))}
      </div>
      <Choice label="The servers accept web traffic from" value={d.app} onChange={(app) => setD({ ...d, app })} options={[{ value: 'all', label: 'Everyone, 0.0.0.0/0' }, { value: 'alb', label: 'Security group of the load balancer' }]} />
      <Choice label="The database accepts connections from" value={d.db} onChange={(db) => setD({ ...d, db })} options={[{ value: 'vpc', label: 'The whole VPC' }, { value: 'ips', label: 'IP addresses of today\'s servers' }, { value: 'app', label: 'Security group of the servers' }]} />
      <div style={{ display: 'grid', gap: 8 }}>
        {list.map((k) => (
          <div key={k.who} style={{ background: 'var(--panel)', borderRadius: 6, padding: '10px 12px', borderLeft: `6px solid ${k.want === k.got ? 'var(--ok)' : 'var(--bad)'}` }}>
            {k.who}: <b>{k.got ? 'gets in' : 'blocked'}</b>, {k.want === k.got ? 'as it should be' : 'and that is wrong'}.<br /><small>{k.why}</small>
          </div>
        ))}
      </div>
      <p className={`result ${bad ? 'bad' : 'ok'}`} aria-live="polite">{bad ? <><b>{bad} {bad === 1 ? 'line is' : 'lines are'} wrong. </b>Let each door trust only the door in front of it.</> : <><b>All doors are right. </b>No IP address appears in the inner rules, so nothing must be edited when servers change.</>}</p>
      <p className="note">Simplified: only the security groups are checked here. Private subnets are a second wall against the internet.</p>
    </>
  )
}

// ---------- Photos ----------
export function PhotoLab() {
  const [shared, setShared] = useState(false)
  const [p, setP] = useState<Photos>({ taken: [0, 1], servers: 2, at: 0 })
  const seen = visible(p, shared)
  const missing = seen.filter((s) => !s).length
  const next = (p.at + 1) % p.servers
  const tones = ['s-red', 's-orange', 's-shirt']
  const photo = (i: number, x: number, y: number, on = true) => (
    <g key={i} transform={`translate(${x} ${y})`}>
      <rect className={on ? 's-paper s-edge' : 's-group'} width="42" height="42" rx="2" />
      {on ? <><rect className="s-glass" x="4" y="4" width="34" height="34" /><path className={tones[i % 3]} d="M21 7l10 11-10 16-10-16z" /></> : <text className="s-text" x="21" y="28">?</text>}
    </g>
  )
  return (
    <>
      <p className="try">Upload a photo, then reload the page a few times. The load balancer takes a different server each time.</p>
      <Choice label="The servers save photos on" value={shared ? 'efs' : 'ebs'} onChange={(x) => setShared(x === 'efs')} options={[{ value: 'ebs', label: 'Their own EBS volume' }, { value: 'efs', label: 'One EFS file system' }]} />
      <svg className="flow" viewBox="0 0 600 300" role="img" aria-label={`Server ${p.at + 1} shows ${seen.length - missing} of ${seen.length} photos`}>
        <rect className="s-ink" x="4" y="4" width="592" height="84" rx="8" />
        <text className="s-text s-left s-on-ink" x="18" y="36">Page from</text>
        <text className="s-text s-left s-on-ink" x="18" y="58">server {p.at + 1}</text>
        <rect className="s-room" x="118" y="12" width="470" height="68" rx="4" />
        {p.taken.slice(0, 8).map((_, i) => photo(i, 130 + i * 56, 25, seen[i]))}
        {Array.from({ length: p.servers }, (_, s) => {
          const w = 600 / p.servers
          const x = s * w + w / 2
          const mine = p.taken.map((t, i) => [t, i]).filter(([t]) => t === s)
          return (
            <g key={s}>
              <path className={`s-arrow${p.at === s ? ' on' : ''}`} d={`M${x} 122V98m-9 11l9-11 9 11`} />
              <Glyph name="server" x={x - 26} y={122} size={52} />
              <text className="s-text s-left" x={x + 32} y="154">{s + 1}</text>
              {!shared && <><rect className="s-steel" x={x - w / 2 + 12} y="204" width={w - 24} height="66" rx="6" />{mine.map(([, i], k) => photo(i, x - w / 2 + 20 + k * Math.min(46, (w - 82) / Math.max(1, mine.length - 1)), 216))}<text className="s-text" x={x} y="292">EBS {s + 1}</text></>}
              <path className="s-ring" d={`M${x} 178v24`} />
            </g>
          )
        })}
        {shared && <><rect className="s-wood" x="12" y="204" width="576" height="66" rx="6" />{p.taken.slice(0, 8).map((_, i) => photo(i, 28 + i * 56, 216))}<text className="s-text" x="300" y="292">EFS: one folder for all servers</text></>}
      </svg>
      <div className="row-buttons">
        <button type="button" className="primary" disabled={p.taken.length >= 8} onClick={() => setP({ ...p, taken: [...p.taken, p.at] })}>Upload a photo</button>
        <button type="button" onClick={() => setP({ ...p, at: next })}>Reload the page</button>
        <button type="button" disabled={p.servers === 3} onClick={() => setP({ ...p, servers: 3, at: 2 })}>Add a third server</button>
      </div>
      <p className={`result ${missing ? 'bad' : 'ok'}`} aria-live="polite">
        {missing ? <><b>{missing} {missing === 1 ? 'photo is' : 'photos are'} missing on this page. </b>{p.at === 2 ? 'The new server started with an empty disk.' : missing === 1 ? 'It is on the disk of another server.' : 'They are on the disks of other servers.'}</>
          : shared ? <><b>All photos are here. </b>Every server reads the same folder, also a new one.</> : <><b>All photos are here, by luck. </b>Reload to ask another server.</>}
      </p>
    </>
  )
}

// ---------- Golden AMI ----------
const clock = (s: number) => (s < 60 ? `${s} s` : `${Math.floor(s / 60)} min${s % 60 ? ` ${s % 60} s` : ''}`)
export function LaunchLab() {
  const [img, setImg] = useState<string[]>([])
  const r = launch(img)
  const max = launch([]).seconds
  const boot = TASKS.filter((t) => !img.includes(t.id))
  const tone: Record<string, string> = { patch: '#1f6fae', install: '#e2483a', code: '#8a5a2b', address: '#ff7a1a' }
  return (
    <>
      <p className="try">A crowd arrives and a new server must start. Pack work into the image beforehand.</p>
      <div style={{ display: 'grid', gap: 8 }}>
        {TASKS.map((t) => (
          <label key={t.id} className="check" style={{ background: 'var(--panel)', borderRadius: 6, padding: '6px 12px' }}>
            <input id={`m07-img-${t.id}`} type="checkbox" checked={img.includes(t.id)} onChange={() => setImg(img.includes(t.id) ? img.filter((x) => x !== t.id) : [...img, t.id])} />
            <span aria-hidden="true" style={{ width: 14, height: 14, background: tone[t.id], borderRadius: 3, flex: 'none' }} />
            <span>{t.name} <small>({clock(t.seconds)})</small></span>
          </label>
        ))}
      </div>
      <div>
        <span className="note">What each new server does at its start</span>
        <div style={{ display: 'flex', height: 34, background: 'var(--line)', borderRadius: 4, overflow: 'hidden' }} role="img" aria-label={`Start takes ${clock(r.seconds)}`}>
          <div style={{ width: `${(60 / max) * 100}%`, background: 'var(--ink)' }} />
          {boot.map((t) => <div key={t.id} style={{ width: `${(t.seconds / max) * 100}%`, background: tone[t.id] }} />)}
        </div>
      </div>
      <div className="readout" style={{ gridTemplateColumns: 'minmax(0,1fr) minmax(0,1fr)' }}>
        <div className={r.seconds > 300 ? 'k-short' : ''}><b>{clock(r.seconds)}</b> until it can help</div>
        <div><b>{img.length}</b> of {TASKS.length} tasks in the image</div>
      </div>
      <p className={`result ${r.wrong.length || r.seconds > 300 ? 'bad' : 'ok'}`} aria-live="polite">
        {r.wrong.length ? <><b>Fast, but wrong. </b>The database address differs between test and production. Baked into the image, it sends the test shop to the real orders. Leave it to User Data.</>
          : img.length === 3 ? <><b>That is a golden AMI with User Data. </b>The slow and equal work is done beforehand. Only the detail that differs runs at the start.</>
            : r.seconds > 300 ? <><b>Too slow. </b>The crowd leaves before the server is ready. Move the longest task first.</> : <><b>Better. </b>What else is the same on every server?</>}
      </p>
      <p className="note">Sample times. The first block is the start of the instance itself.</p>
    </>
  )
}

// ---------- Rollout ----------
const NAMES: Record<Policy, string> = { all: 'All at once', rolling: 'Rolling', extra: 'Rolling with additional batch', immutable: 'Immutable', blue: 'Blue/green' }
export function RolloutLab() {
  const [policy, setPolicy] = useState<Policy>('rolling')
  const [i, setI] = useState(0)
  const frames = rollout[policy]
  const fr = frames[i]
  const n = working(fr)
  const row = (list: Srv[], y: number, name: string) => (
    <g>
      <text className="s-text s-left" x="4" y={y + 40}>{name}</text>
      {list.map((s, k) => (
        <g key={k} transform={`translate(${150 + k * 112} ${y})`}>
          <rect className={s === 'v1' ? 's-shirt' : s === 'v2' ? 's-orange' : 's-steel'} width="96" height="68" rx="8" opacity={s === 'busy' ? 0.45 : 1} />
          {s === 'busy' ? <Glyph name="gear" x={26} y={12} size={44} /> : <text className={`s-text ${s === 'v2' ? 's-on-orange' : 's-on-ink'}`} x="48" y="41">{s}</text>}
        </g>
      ))}
    </g>
  )
  return (
    <>
      <p className="try">Choose a policy and bring version 2 to the shop, step by step. Watch how many servers work.</p>
      <Choice label="Policy" value={policy} onChange={(x) => { setPolicy(x); setI(0) }} options={(Object.keys(NAMES) as Policy[]).map((k) => ({ value: k, label: NAMES[k] }))} />
      <svg className="flow" viewBox="0 0 600 160" role="img" aria-label={`${fr.text} ${n} servers work.`}>
        {row(fr.main, 4, policy === 'blue' ? 'In use' : 'Servers')}
        {fr.more && row(fr.more, 86, policy === 'blue' ? 'Second set' : 'New servers')}
      </svg>
      <div className="readout">
        <div className={n < 4 ? 'k-short' : ''}><b>{n}</b> servers can answer</div>
        <div><b>{fr.main.length + (fr.more?.length ?? 0)}</b> servers you pay for</div>
        <div><b>{i + 1}/{frames.length}</b> step</div>
      </div>
      <p className={`result ${n === 0 ? 'bad' : i === frames.length - 1 ? 'ok' : ''}`} aria-live="polite">{n === 0 && <b>Outage. </b>}{fr.text}</p>
      <div className="row-buttons">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <button type="button" className="primary" disabled={i === frames.length - 1} onClick={() => setI(i + 1)}>Next step</button>
      </div>
    </>
  )
}

// ---------- The queue between cashier and packers ----------
export function BeltLab() {
  const [split, setSplit] = useState(false)
  const [orders, setOrders] = useState(8)
  const [workers, setWorkers] = useState(1)
  // Samples: a web server or a worker finishes 3 slow tasks a minute. Two web servers.
  const canDo = split ? workers * 3 : 6
  const wait = Math.max(0, orders - canDo)
  return (
    <>
      <p className="try">Each order needs 20 seconds of slow work. Who should do it?</p>
      <Choice label="The slow work is done by" value={split ? 'queue' : 'web'} onChange={(x) => setSplit(x === 'queue')} options={[{ value: 'web', label: 'The web servers' }, { value: 'queue', label: 'Workers behind a queue' }]} />
      <label className="slider"><span>Orders per minute: {orders}</span><input id="m07-orders" type="range" min="0" max="20" value={orders} onChange={(e) => setOrders(Number(e.target.value))} /></label>
      {split && <label className="slider"><span>Workers: {workers}</span><input id="m07-workers" type="range" min="1" max="7" value={workers} onChange={(e) => setWorkers(Number(e.target.value))} /></label>}
      <svg className="flow" viewBox="0 0 600 128" role="img" aria-label={split ? `${wait} orders per minute stay on the queue` : `${wait} customers per minute are not served`}>
        <Glyph name="server" x={8} y={20} size={56} /><Glyph name="server" x={64} y={20} size={56} />
        <text className="s-text" x="64" y="106">Web servers</text>
        {split ? (
          <g>
            <rect className="s-ink" x="150" y="64" width="206" height="14" rx="7" />
            {Array.from({ length: Math.min(wait + 1, 8) }, (_, k) => orders > 0 && <rect key={k} className="s-orange" x={332 - k * 25} y="40" width="21" height="22" />)}
            <text className="s-text" x="252" y="106">SQS queue</text>
            {Array.from({ length: workers }, (_, k) => <Glyph key={k} name="gear" x={384 + (k % 4) * 52} y={workers > 4 ? 4 + Math.floor(k / 4) * 42 : 24} size={40} />)}
            <text className="s-text" x="478" y="106">Workers</text>
          </g>
        ) : (
          <g>
            {Array.from({ length: Math.min(orders, 20) }, (_, k) => <g key={k} transform={`translate(${160 + (k % 10) * 42} ${20 + Math.floor(k / 10) * 40})`}><circle className={k < canDo ? 's-shirt' : 's-red'} r="8" /><path className={k < canDo ? 's-shirt' : 's-red'} d="M-11 26c0-12 4-16 11-16s11 4 11 16z" /></g>)}
            <text className="s-text" x="350" y="106">Customers in line</text>
          </g>
        )}
      </svg>
      <p className={`result ${wait && !split ? 'bad' : 'ok'}`} aria-live="polite">
        {!split ? wait ? <><b>{wait} customers a minute wait or give up (red). </b>Both web servers are busy with slow work. Even people who only look around get no answer.</> : <><b>It works while it is quiet. </b>Now add more orders.</>
          : wait ? <><b>Customers get an answer at once. </b>The belt grows by {wait} orders a minute. Nothing is lost. Add workers when the belt gets long.</> : <><b>All is done in time. </b>{workers * 3 - orders >= 3 && workers > 1 ? 'You could remove a worker and save money.' : 'Web servers and workers grow separately.'}</>}
      </p>
      <p className="note">Sample numbers: each web server or worker finishes three slow tasks a minute.</p>
    </>
  )
}

