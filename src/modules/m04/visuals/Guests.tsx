import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Flow, Person } from '../../../engine/kit/index.ts'
import { arrow, Letter, Table, Waiter } from '../art.tsx'
import { certificate, CLICKS, drain, MEALS, serve, share, SITES, type Memory, type Site } from '../logic.ts'

const GUEST: Record<string, string> = { Ana: 's-orange', Ben: 's-shirt', Eva: 's-red' }
/** Twelve requests, three memories, one failure. */
export function WhoKnowsMyOrder() {
  const [memory, setMemory] = useState<Memory>('none')
  const [gone, setGone] = useState(false)
  const r = serve(memory)
  const lost = gone && memory !== 'shared' ? Object.values(r.home).filter((s) => s === 0).length : 0
  const bad = lost > 0 || r.forgotten > 0
  return (
    <>
      <p className="try">Ana clicks a lot, Ben and Eva a little. See where their {CLICKS.length} requests go. Then take waiter 1 away.</p>
      <Choice label="The cart is kept" value={memory} onChange={setMemory} options={[{ value: 'none', label: 'On the server, no stickiness' }, { value: 'sticky', label: 'On the server, sticky' }, { value: 'shared', label: 'In ElastiCache' }]} />
      <label className="check"><input id="gone" type="checkbox" checked={gone} onChange={(e) => setGone(e.target.checked)} /> Waiter 1 goes home (the instance is removed)</label>
      <svg className="role-art" viewBox="0 0 600 270" role="img" aria-label={`Requests per server: ${r.load.join(', ')}. Carts lost: ${lost}`}>
        <rect className="s-room" x="6" y="6" width="588" height="258" rx="8" />
        {r.load.map((n, s) => {
          const x = 110 + s * 190
          const here = Object.entries(r.home).filter(([, h]) => h === s).map(([g]) => g)
          return (
            <g key={s} className={gone && s === 0 ? 'dim' : undefined}>
              {Array.from({ length: n }, (_, i) => <circle key={i} className="s-orange" cx={x + ((i % 4) - (Math.min(4, n - Math.floor(i / 4) * 4) - 1) / 2) * 30} cy={62 - Math.floor(i / 4) * 26} r="10" />)}
              <Waiter x={x} y={200} size={1.1} tone="s-shirt" ill={gone && s === 0} />
              {memory !== 'shared' && here.map((g) => <g key={g}><Person x={x + 50} y={150} className={GUEST[g]} /><text className="s-text s-small" x={x + 50} y="214">{g}</text></g>)}
            </g>
          )
        })}
        {memory === 'shared' && <>
          <rect className="s-orange" x="110" y="214" width="380" height="36" rx="6" /><text className="s-text s-on-orange" x="300" y="238">Shared carts: Ana, Ben, Eva</text>
        </>}
        {memory !== 'shared' && [0, 1, 2].map((s) => <text key={s} className="s-text s-small" x={110 + s * 190} y="250">{r.load[s]} requests</text>)}
      </svg>
      <div className="readout">
        <div className={r.forgotten ? 'k-short' : undefined}><b>{r.forgotten}</b> times "I do not know you"</div>
        <div><b>{Math.max(...r.load)}</b> requests for the busiest</div>
        <div className={lost ? 'k-short' : undefined}><b>{lost}</b> {lost === 1 ? 'cart' : 'carts'} lost</div>
      </div>
      <p className={`result ${bad ? 'bad' : 'ok'}`} aria-live="polite">
        {memory === 'none' ? <><b>Fair, but forgetful. </b>Each waiter gets the same number, and most of them do not know the guest.</>
          : memory === 'sticky' ? (gone ? <><b>Ana starts again. </b>The cookie points to a server that is gone. The next server has no cart.</> : <><b>Nobody is forgotten, </b>but waiter 1 has four times the work of the others.</>)
            : <><b>Fair, and nothing is lost. </b>{gone ? 'Any other waiter reads the cart from the shared store.' : 'Servers hold nothing themselves. This is called stateless. If an exam answer offers it, look at that answer first.'}</>}
      </p>
    </>
  )
}

/** Two halls with different numbers of waiters. */
export function TwoHalls() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(8)
  const [cross, setCross] = useState<'off' | 'on'>('off')
  const [kind, setKind] = useState<'alb' | 'nlb'>('nlb')
  const s = share(a, b, cross === 'on')
  const show = (n: number) => `${Number(n.toFixed(2))}%`
  const change = (k: 'alb' | 'nlb') => { setKind(k); setCross(k === 'alb' ? 'on' : 'off') }
  const even = Math.abs(s.a - s.b) < 0.01
  return (
    <>
      <p className="try">Half of the guests arrive in each hall. Open and close the passage. Then change the numbers.</p>
      <Choice label="Load balancer" value={kind} onChange={change} options={[{ value: 'nlb', label: 'NLB or GWLB' }, { value: 'alb', label: 'ALB' }]} />
      <Choice label="Cross-zone" value={cross} onChange={setCross} options={[{ value: 'off', label: 'Off, passage closed' }, { value: 'on', label: 'On, passage open' }]} />
      <svg className="role-art" viewBox="0 0 600 230" role="img" aria-label={`Each server in AZ a gets ${show(s.a)}, in AZ b ${show(s.b)}`}>
        {[{ n: a, v: s.a, x: 6 }, { n: b, v: s.b, x: 306 }].map((h, i) => (
          <g key={i}>
            <rect className="s-room" x={h.x} y="6" width="288" height="218" rx="8" />
            <text className="s-text" x={h.x + 144} y="30">AZ {'ab'[i]}: 50% arrive</text>
            {Array.from({ length: h.n }, (_, k) => {
              const w = Math.min(60, 236 / h.n)
              const x = h.x + 144 + (k - (h.n - 1) / 2) * w
              const tall = h.v * 2.1
              return <g key={k}><rect className={h.v > 100 / (a + b) + 0.01 ? 's-red' : 's-shirt'} x={x - Math.min(18, w / 2 - 3)} y={148 - tall} width={Math.min(36, w - 6)} height={tall} rx="2" /><Waiter x={x} y={214} size={0.5} tone="s-shirt" /></g>
            })}
          </g>
        ))}
        {cross === 'on' ? <><rect className="s-room" x="286" y="160" width="28" height="56" /><path className="s-arrow on" d="M276 188h48m-40-8l-8 8 8 8m32-16l8 8-8 8" /></> : <path className="s-ink" d="M294 6h12v218h-12z" />}
      </svg>
      <label className="slider"><span>Waiters in AZ a: {a}</span><input id="hall-a" type="range" min="1" max="8" value={a} onChange={(e) => setA(Number(e.target.value))} /></label>
      <label className="slider"><span>Waiters in AZ b: {b}</span><input id="hall-b" type="range" min="1" max="8" value={b} onChange={(e) => setB(Number(e.target.value))} /></label>
      <div className="readout">
        <div className={s.a > s.b + 0.01 ? 'k-short' : undefined}><b>{show(s.a)}</b> for each waiter in a</div>
        <div className={s.b > s.a + 0.01 ? 'k-short' : undefined}><b>{show(s.b)}</b> for each waiter in b</div>
        <div><b>{cross === 'on' && kind === 'nlb' ? 'Charged' : 'Free'}</b> traffic between AZs</div>
      </div>
      <p className={`result ${even ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{even ? 'A fair share for everyone. ' : 'Unfair. '}</b>
        {cross === 'on' ? (kind === 'nlb' ? 'You switched it on yourself, and data that crosses between AZs costs money.' : 'On an ALB this is the default, and the traffic between AZs is free.')
          : even ? 'The passage is closed, but both halls have the same number of waiters, so nobody notices.' : 'Each hall must handle its own half, however few waiters it has.'}
      </p>
    </>
  )
}

/** Say a name, get a sealed letter. */
export function SayTheName() {
  const [balancer, setBalancer] = useState<'classic' | 'alb'>('classic')
  const [site, setSite] = useState<Site>('blog.com')
  const c = certificate(balancer, site)
  return (
    <>
      <p className="try">Three sites share one load balancer. Visit each of them, first with the old Classic, then with an ALB.</p>
      <Choice label="Load balancer" value={balancer} onChange={setBalancer} options={[{ value: 'classic', label: 'Classic: one certificate' }, { value: 'alb', label: 'ALB or NLB: SNI' }]} />
      <Choice label="The browser opens" value={site} onChange={setSite} options={SITES.map((s) => ({ value: s, label: s }))} />
      <svg className="role-art" viewBox="0 0 600 230" role="img" aria-label={`Certificate shown: ${c.shown}`}>
        <rect className="s-room" x="6" y="6" width="588" height="218" rx="8" />
        <Person x={60} y={120} className="s-orange" />
        <path className="s-orange" d="M40 164h40v20H40z" />
        <rect className="s-paper s-edge" x="22" y="34" width="156" height="46" rx="8" /><path className="s-paper" d="M54 78l6 18 14-18z" />
        <text className="s-text s-on-paper" x="100" y="63">{balancer === 'alb' ? `I want ${site}` : 'Hello?'}</text>
        <Waiter x={258} y={208} size={1.15} />
        <path className="s-wood" d="M206 164h104v50H206z" /><path className="s-orange" d="M200 156h116v10H200z" />
        <path className="s-arrow on" d="M196 140h-90m12-8l-12 8 12 8" />
        {SITES.map((s, i) => {
          const there = balancer === 'alb' || i === 0
          const on = c.shown === s
          return (
            <g key={s} opacity={there ? (on ? 1 : 0.45) : 0.12}>
              <Letter x={384} y={24 + i * 64} size={1.1} />
              <text className="s-text s-left" x="474" y={54 + i * 64}>{s}</text>
              {on && <path className="s-arrow on" d={arrow(376, 48 + i * 64, 318, 116 + i * 16)} />}
            </g>
          )
        })}
      </svg>
      <p className={`result ${c.ok ? 'ok' : 'bad'}`} aria-live="polite">
        {c.ok ? (balancer === 'alb' ? <><b>Name and certificate match. </b>The browser said the name first, so the balancer took the right letter.</> : <><b>It works, but only for this name. </b>The Classic holds a single certificate.</>)
          : <><b>Warning in the browser. </b>The visitor wants {site} and is shown the certificate of {c.shown}.</>}
      </p>
    </>
  )
}

/** Where is the traffic decrypted? */
export function WhereTheSealOpens() {
  const nodes = [
    { id: 'u', at: [0, 0] as [number, number], label: 'Browser', icon: 'screen' },
    { id: 'lb', at: [1.5, 0] as [number, number], label: 'Balancer', icon: 'balancer' },
    { id: 's', at: [3, 0] as [number, number], label: 'Server', icon: 'server' },
    { id: 'c', at: [1.5, 1.3] as [number, number], label: 'ACM\ncertificate', icon: 'badge' },
  ]
  return <Flow try="Three ways to handle HTTPS. Watch where the letter is opened." choose="Design" modes={[
    { label: 'Open it at the balancer', nodes, edges: [['u>lb', 'HTTPS'], ['lb>s', 'HTTP'], ['c>lb']], steps: [
      { text: 'ACM gives the certificate to the load balancer and renews it.', on: ['c', 'lb', 'c>lb'] },
      { text: 'The browser sends encrypted data. The load balancer decrypts it.', on: ['u', 'lb', 'u>lb'] },
      { text: 'Inside your private network it goes on as plain HTTP. Servers save CPU. This is the most common design.', on: ['lb', 's', 'lb>s'], tone: 'ok' },
    ] },
    { label: 'Open and seal again', nodes, edges: [['u>lb', 'HTTPS'], ['lb>s', 'HTTPS'], ['c>lb']], steps: [
      { text: 'The load balancer decrypts the request, so an ALB can still read the path.', on: ['u', 'lb', 'c', 'u>lb', 'c>lb'] },
      { text: 'Then it encrypts again and speaks HTTPS with the server. The server needs a certificate too.', on: ['lb', 's', 'lb>s'] },
      { text: 'Choose it for "encryption in transit from end to end" together with routing by path.', on: ['u', 'lb', 's', 'u>lb', 'lb>s'], tone: 'ok' },
    ] },
    { label: 'Pass it on closed', nodes: [nodes[0], { ...nodes[1], label: 'NLB' }, nodes[2]], edges: [['u>lb', 'TCP 443'], ['lb>s', 'TCP 443']], steps: [
      { text: 'An NLB with a TCP listener passes the encrypted data without looking.', on: ['u', 'lb', 'u>lb'] },
      { text: 'Only the server opens it. The certificate lives on the server, and you renew it yourself, because it is not on the balancer.', on: ['lb', 's', 'lb>s'] },
      { text: 'Choose it if nobody except the server may ever decrypt the data.', on: ['u', 'lb', 's', 'u>lb', 'lb>s'], tone: 'ok' },
    ] },
  ]} />
}

const DELAYS = [0, 10, 30, 120, 300, 600, 3600]
const say = (s: number) => (s < 60 ? `${s} s` : `${Math.round(s / 60)} min`)
/** How long may the guests stay? */
export function FinishYourMeal() {
  const [i, setI] = useState(4)
  const delay = DELAYS[i]
  const r = drain(delay)
  return (
    <>
      <p className="try">This server must leave. Five requests are still open. Give them more or less time.</p>
      <label className="slider"><span>Deregistration delay: {delay === 0 ? 'off' : `${delay.toLocaleString('en')} seconds`}{delay === 300 && ', the default'}</span><input id="delay" type="range" min="0" max={DELAYS.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} /></label>
      <svg className="role-art" viewBox="0 0 600 170" role="img" aria-label={`${r.done} finished, ${r.cut} cut off`}>
        <rect className="s-room" x="6" y="6" width="588" height="158" rx="8" />
        {MEALS.map((m, k) => {
          const x = 66 + k * 117
          const ok = m <= delay
          return (
            <g key={m}>
              <text className="s-text s-small" x={x} y="32">needs {m} s</text>
              <g className={ok ? undefined : 'dim'}><Person x={x - 22} y={66} className="s-shirt" /><path className="s-shirt" d={`M${x - 42} 110h40v18h-40z`} /><Table x={x + 14} y={134} size={0.9} food={ok} /></g>
              {ok ? <path d={`M${x - 10} 148l7 8 15-14`} style={{ fill: 'none', stroke: 'var(--ok)', strokeWidth: 4 }} /> : <path className="s-red" d={`M${x - 10} 142l4-4 8 8 8-8 4 4-8 8 8 8-4 4-8-8-8 8-4-4 8-8z`} />}
            </g>
          )
        })}
      </svg>
      <div className="readout">
        <div><b>{r.done}</b> finish their meal</div>
        <div className={r.cut ? 'k-short' : undefined}><b>{r.cut}</b> are cut off</div>
        <div><b>{delay === 0 ? 'At once' : say(r.gone)}</b> until the server can leave</div>
      </div>
      <p className={`result ${r.cut > 1 ? 'bad' : 'ok'}`} aria-live="polite">
        {delay === 0 ? <><b>Everybody out. </b>With 0 there is no waiting, and five visitors see an error.</>
          : r.cut > 1 ? <><b>Good for short requests only. </b>If all your requests take a few seconds, 30 seconds is enough and servers leave quickly.</>
            : r.cut === 1 ? <><b>Nearly everyone finishes. </b>One long request is cut. Raise the delay for long uploads, or put such work in a queue.</>
              : <><b>All finish. </b>When the last guest is done, the server leaves. It does not wait for the full delay.</>}
      </p>
    </>
  )
}
