import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Flow } from '../../../engine/kit/index.ts'
import { arrow, Clipboard, Cloche, Dish, Waiter } from '../art.tsx'
import { BIGGEST, CRASH_AT, examine, nextTarget, route, serversToRun, strength, watch, WATCH_FOR, type Check, type Design, type Failure, type RuleId, type Trouble, type Url } from '../logic.ts'

/** Same work, three designs, three failures. */
export function UpOrOut() {
  const [design, setDesign] = useState<Design>('up')
  const [bought, setBought] = useState(4)
  const [failure, setFailure] = useState<Failure>('none')
  const { all, left } = strength(design, bought, failure)
  const stuck = design === 'up' && bought > BIGGEST
  const away = (i: number) => failure === 'server' ? i === 0 : failure === 'zone' ? design === 'out' || i % 2 === 0 : false
  const spot = (i: number) => design === 'ha'
    ? { x: (i % 2 ? 334 : 36) + Math.floor(i / 2) * 45, y: 176 }
    : { x: 40 + i * 47, y: 176 }
  return (
    <>
      <p className="try">Raise the work and watch what each design does. Then let a server fail, then the whole AZ.</p>
      <Choice label="Design" value={design} onChange={setDesign} options={[{ value: 'up', label: 'Scale up' }, { value: 'out', label: 'Scale out, one AZ' }, { value: 'ha', label: 'Scale out, two AZs' }]} />
      <Choice label="What fails" value={failure} onChange={setFailure} options={[{ value: 'none', label: 'Nothing' }, { value: 'server', label: 'One server' }, { value: 'zone', label: 'All of AZ a' }]} />
      <svg className="role-art" viewBox="0 0 600 200" role="img" aria-label={`${left} of ${bought} units of work can be done`}>
        <rect className="s-room" x="6" y="6" width={design === 'ha' ? 290 : 588} height="188" rx="8" />
        <text className="s-text s-left" x="20" y="30">AZ a</text>
        {design === 'ha' && <><rect className="s-room" x="304" y="6" width="290" height="188" rx="8" /><text className="s-text s-left" x="318" y="30">AZ b</text></>}
        {design === 'up'
          ? <g className={failure !== 'none' ? 'dim' : undefined}><Waiter x={260} y={186} size={0.55 + Math.min(bought, BIGGEST) * 0.095} tray /></g>
          : Array.from({ length: all }, (_, i) => <g key={i} className={away(i) ? 'dim' : undefined}><Waiter x={spot(i).x} y={spot(i).y} size={0.85} tone="s-shirt" ill={away(i)} /></g>)}
        {stuck && <text className="s-text" x="450" y="100">Largest size</text>}
      </svg>
      <label className="slider"><span>Work to do: {bought} {bought === 1 ? 'unit' : 'units'}</span><input id="work" type="range" min="2" max="12" value={bought} onChange={(e) => setBought(Number(e.target.value))} /></label>
      <div className="readout">
        <div className={left < bought ? 'k-short' : undefined}><b>{left} of {bought}</b> units can be done</div>
        <div><b>{design === 'up' ? 1 : all}</b> {design === 'up' ? 'server, which gets bigger' : 'servers of the same size'}</div>
        <div><b>{design === 'ha' ? 2 : 1}</b> {design === 'ha' ? 'AZs' : 'AZ'}</div>
      </div>
      <p className={`result ${left === 0 || stuck ? 'bad' : 'ok'}`} aria-live="polite">
        {left === 0 ? <><b>Closed. </b>{design === 'up' ? 'One server carries everything, so one failure ends everything.' : 'Many servers, but all in the AZ that failed. Scaled out is not the same as highly available.'}</>
          : stuck ? <><b>No bigger size exists. </b>Scaling up always ends somewhere. Now you must scale out.</>
            : failure === 'zone' ? <><b>Still open. </b>Half of the servers are left, and an Auto Scaling group can now add more in AZ b.</>
              : failure === 'server' ? <><b>One waiter is missing. </b>The others go on. Guests hardly notice.</>
                : <><b>All work is done. </b>{design === 'up' ? 'To grow, the server is stopped and changed to a bigger size.' : 'To grow, one more server is added while the others work.'}</>}
      </p>
    </>
  )
}

/** The sum behind "at least N after losing an AZ". */
export function CountTheServers() {
  const [need, setNeed] = useState(4)
  const [lost, setLost] = useState(false)
  const plans = [2, 3].map((zones) => ({ zones, ...serversToRun(need, zones) }))
  return (
    <>
      <p className="try">The question says how many servers must be left. Set the number, then lose one AZ.</p>
      <label className="slider"><span>At least {need} servers must always run</span><input id="need" type="range" min="2" max="8" value={need} onChange={(e) => setNeed(Number(e.target.value))} /></label>
      <label className="check"><input id="lost" type="checkbox" checked={lost} onChange={(e) => setLost(e.target.checked)} /> AZ a is lost</label>
      <svg className="role-art" viewBox="0 0 600 236" role="img" aria-label={plans.map((p) => `${p.zones} AZs: ${p.total} servers`).join('. ')}>
        {plans.map((p, row) => (
          <g key={p.zones}>
            {Array.from({ length: p.zones }, (_, z) => {
              const w = 440 / p.zones
              const dead = lost && z === 0
              return (
                <g key={z}>
                  <rect className={dead ? 's-red' : 's-room'} x={4 + z * w} y={4 + row * 118} width={w - 8} height="108" rx="6" opacity={dead ? 0.35 : 1} />
                  <text className="s-text s-small s-left" x={14 + z * w} y={24 + row * 118}>AZ {'abc'[z]}</text>
                  {Array.from({ length: p.each }, (_, i) => <g key={i} className={dead ? 'dim' : undefined}><Waiter x={18 + z * w + (i + 0.5) * Math.min(38, (w - 28) / p.each)} y={106 + row * 118} size={0.62} tone="s-shirt" /></g>)}
                </g>
              )
            })}
            <text className="s-letter" x="520" y={62 + row * 118}>{p.total}</text>
            <text className="s-text s-small" x="520" y={86 + row * 118}>to pay for</text>
          </g>
        ))}
      </svg>
      <p className="result ok" aria-live="polite">
        <b>Three AZs are {plans[1].total < plans[0].total ? 'cheaper' : 'not cheaper here'}. </b>
        {plans[0].total} servers in two AZs, {plans[1].total} in three. {lost ? `Without AZ a, ${plans[0].total - plans[0].each} and ${plans[1].total - plans[1].each} are left.` : 'Divide the number you need by the AZs that are left, and run that many in every AZ.'}
      </p>
    </>
  )
}

/** Send guests one by one. Make a waiter ill. */
export function SendTheGuests() {
  const [well, setWell] = useState([true, true, true])
  const [served, setServed] = useState([0, 0, 0])
  const [last, setLast] = useState(-1)
  const [failed, setFailed] = useState(0)
  const next = () => {
    const t = nextTarget(last, well)
    if (t < 0) { setFailed(failed + 1); return }
    setLast(t)
    setServed(served.map((n, i) => (i === t ? n + 1 : n)))
  }
  const none = well.every((w) => !w)
  return (
    <>
      <p className="try">Send a few guests. Then make a waiter ill and send more.</p>
      <svg className="role-art" viewBox="0 0 600 250" role="img" aria-label={`Guests served: ${served.join(', ')}`}>
        <rect className="s-room" x="6" y="6" width="588" height="238" rx="8" />
        <Waiter x={120} y={222} size={1.15} />
        <path className="s-wood" d="M62 168h116v60H62z" /><path className="s-orange" d="M56 160h128v10H56z" />
        <text className="s-text s-on-ink" x="120" y="204">Balancer</text>
        {[0, 1, 2].map((i) => {
          const y = 80 + i * 76
          return (
            <g key={i}>
              <path className={`s-arrow${last === i ? ' on' : ''}`} d={arrow(196, 140, 382, y - 34)} />
              <g className={well[i] ? undefined : 'dim'}><Waiter x={420} y={y} size={0.62} tone="s-shirt" ill={!well[i]} /></g>
              <text className="s-text s-left" x="456" y={y - 28}>{well[i] ? `${served[i]} ${served[i] === 1 ? 'guest' : 'guests'}` : 'ill'}</text>
            </g>
          )
        })}
      </svg>
      <div className="row-buttons">
        <button type="button" className="primary" onClick={next}>Next guest</button>
        {[0, 1, 2].map((i) => <button key={i} type="button" onClick={() => setWell(well.map((w, j) => (j === i ? !w : w)))}>{well[i] ? `Make waiter ${i + 1} ill` : `Heal waiter ${i + 1}`}</button>)}
      </div>
      <p className={`result ${none ? 'bad' : 'ok'}`} aria-live="polite">
        {none ? <><b>Nobody left. </b>A load balancer cannot serve guests itself. In this case AWS tries all servers anyway and hopes that one answers.</>
          : well.some((w) => !w) ? <><b>The guests do not notice. </b>They still talk to the same head waiter, who skips the ill one.</>
            : last < 0 ? <><b>Three waiters are ready. </b>The guests know only the head waiter.</>
              : <><b>One after the other. </b>Taking turns like this is called round robin.</>}
      </p>
    </>
  )
}

/** The security group chain. */
export function OnlyThroughTheDesk() {
  const nodes = [
    { id: 'u', at: [0, 0.2] as [number, number], label: 'Visitor', icon: 'users' },
    { id: 'lb', at: [1.5, 0.2] as [number, number], label: 'Balancer', icon: 'balancer' },
    { id: 's', at: [3, 0.9] as [number, number], label: 'Server', icon: 'server' },
    { id: 't', at: [0, 1.6] as [number, number], label: 'Attacker', icon: 'thief' },
  ]
  const edges: [string, string?][] = [['u>lb', '443'], ['lb>s', '80'], ['t>s', 'direct']]
  return <Flow try="Somebody knows the address of your server and wants to go around the desk. Compare both rules." choose="Server allows port 80 from" modes={[
    { label: 'Anywhere', nodes, edges, steps: [
      { text: 'The visitor goes to the load balancer. Its security group is open to everyone on port 443.', on: ['u', 'lb', 'u>lb'] },
      { text: 'The load balancer passes the request to the server.', on: ['u', 'lb', 's', 'u>lb', 'lb>s'] },
      { text: 'The attacker calls the server directly and gets in. All protection on the load balancer is useless.', on: ['t', 's', 't>s'], tone: 'bad' },
    ] },
    { label: 'The balancer\'s security group', nodes, edges, steps: [
      { text: 'The visitor goes to the load balancer, as before.', on: ['u', 'lb', 'u>lb'] },
      { text: 'The server accepts it, because the request comes from the security group of the load balancer.', on: ['u', 'lb', 's', 'u>lb', 'lb>s'] },
      { text: 'The attacker does not belong to that group. The request is dropped. This is the exam answer.', on: ['s', 't'], off: ['t>s'], tone: 'ok' },
    ] },
  ]} />
}

const TROUBLE: Record<Trouble, { label: string; tip: string }> = {
  fine: { label: 'Nothing', tip: 'The server works and says so.' },
  crashed: { label: 'Application returns errors', tip: '' },
  blocked: { label: 'Security group closed', tip: 'The question never arrives. Allow the health check port from the load balancer.' },
  path: { label: 'Check page is missing', tip: 'The application works, but /health does not exist. Correct the path of the check. This is a common reason for "all targets unhealthy".' },
}
/** Choose what is wrong and how the balancer asks. */
export function AskTheServer() {
  const [check, setCheck] = useState<Check>('tcp')
  const [trouble, setTrouble] = useState<Trouble>('crashed')
  const r = examine(check, trouble)
  const lie = r.healthy !== r.serves
  return (
    <>
      <p className="try">Something is wrong with server 2. Which check finds it? Try all combinations.</p>
      <Choice label="The balancer checks with" value={check} onChange={setCheck} options={[{ value: 'tcp', label: 'TCP: is the port open?' }, { value: 'http', label: 'HTTP: GET /health' }]} />
      <Choice label="Problem of server 2" value={trouble} onChange={setTrouble} options={(Object.keys(TROUBLE) as Trouble[]).map((t) => ({ value: t, label: TROUBLE[t].label }))} />
      <svg className="role-art" viewBox="0 0 600 210" role="img" aria-label={`Answer: ${r.answer}. ${r.healthy ? 'Healthy' : 'Unhealthy'}`}>
        <rect className="s-room" x="6" y="6" width="588" height="198" rx="8" />
        <Waiter x={70} y={194} size={1.3} />
        <rect className="s-paper s-edge" x="130" y="34" width="168" height="42" rx="8" /><text className="s-text s-on-paper" x="214" y="61">{check === 'tcp' ? 'Port open?' : 'GET /health'}</text>
        <path className={`s-arrow${trouble === 'blocked' ? '' : ' on'}`} d="M120 92h222m-14-9l14 9-14 9" />
        <rect className={r.healthy ? 's-shirt' : 's-red'} x="156" y="118" width="142" height="42" rx="8" /><text className="s-text s-on-ink" x="227" y="145">{r.answer}</text>
        {trouble !== 'blocked' && <path className="s-arrow on" d="M342 176H120m14-9l-14 9 14 9" />}
        <Waiter x={386} y={194} size={1.3} tone="s-shirt" ill={!r.serves} />
        <Clipboard x={478} y={40} size={1.35} marks={[true, r.healthy, true]} />
      </svg>
      <p className={`result ${lie ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{r.healthy ? 'Healthy: server 2 gets guests. ' : 'Unhealthy: server 2 gets no guests. '}</b>
        {trouble === 'crashed' ? (check === 'tcp' ? 'The port is open, so TCP is satisfied. Visitors see error pages. Use an HTTP check.' : 'The error code 500 gives it away. Visitors go to the other servers.')
          : trouble === 'path' && check === 'tcp' ? 'TCP does not look at pages, so the missing page has no effect.' : TROUBLE[trouble].tip}
      </p>
    </>
  )
}

/** Interval and threshold: quick to notice, or quick to panic. */
export function HowFast() {
  const [what, setWhat] = useState<'crash' | 'hiccup'>('crash')
  const [every, setEvery] = useState(30)
  const [limit, setLimit] = useState(2)
  const r = watch(every, limit, what === 'crash' ? WATCH_FOR : 50)
  const x = (t: number) => 20 + t * 1.4
  const broken = what === 'crash' ? WATCH_FOR : 50
  const panic = what === 'hiccup' && r.away.length > 0
  const slow = what === 'crash' && r.errors > 120
  return (
    <>
      <p className="try">Find settings that notice a crash quickly, but do not panic when a server is slow for half a minute.</p>
      <Choice label="What happens" value={what} onChange={setWhat} options={[{ value: 'crash', label: 'The application crashes' }, { value: 'hiccup', label: 'It is slow for 30 seconds' }]} />
      <svg className="role-art" viewBox="0 0 600 236" role="img" aria-label={`Guests see errors for ${r.errors} seconds. The server is out for ${r.missing} seconds`}>
        <rect className="s-room" x="4" y="4" width="592" height="228" rx="8" />
        <text className="s-text s-small s-left" x="20" y="28">Server</text>
        <rect className="s-shirt" x={x(0)} y="36" width={1.4 * WATCH_FOR} height="16" /><rect className="s-red" x={x(CRASH_AT)} y="36" width={1.4 * (broken - CRASH_AT)} height="16" />
        <text className="s-text s-small s-left" x="20" y="82">Checks</text>
        {r.checks.map((c) => <circle key={c.t} className={c.ok ? 's-shirt' : 's-red'} cx={x(c.t)} cy="100" r={every < 10 ? 3 : 6} />)}
        <text className="s-text s-small s-left" x="20" y="142">Guests of this server</text>
        <rect className="s-shirt" x={x(0)} y="150" width={1.4 * WATCH_FOR} height="28" /><rect className="s-red" x={x(CRASH_AT)} y="150" width={1.4 * r.errors} height="28" />
        {r.away.map((a) => <g key={a.from}><rect className="s-steel" x={x(a.from)} y="150" width={1.4 * (a.to - a.from)} height="28" />{a.to - a.from > 110 && <text className="s-text s-small s-on-paper" x={x((a.from + a.to) / 2)} y="169">sent to others</text>}</g>)}
        {[0, 100, 200, 300].map((t) => <text key={t} className="s-text s-small s-left" x={x(t)} y="212">{t} s</text>)}
      </svg>
      <p className="note">Blue: fine. Red: wrong answers and errors. Grey: the balancer sends nobody here.</p>
      <label className="slider"><span>Ask every {every} seconds</span><input id="interval" type="range" min="5" max="60" step="5" value={every} onChange={(e) => setEvery(Number(e.target.value))} /></label>
      <label className="slider"><span>Unhealthy after {limit} wrong answers in a row</span><input id="limit" type="range" min="2" max="6" value={limit} onChange={(e) => setLimit(Number(e.target.value))} /></label>
      <div className="readout">
        <div className={slow ? 'k-short' : undefined}><b>{r.errors} s</b> guests see errors</div>
        <div className={panic ? 'k-short' : undefined}><b>{r.missing} s</b> without guests</div>
        <div><b>{Math.round(60 / every)}</b> checks per minute</div>
      </div>
      <p className={`result ${slow || panic ? 'bad' : 'ok'}`} aria-live="polite">
        {what === 'crash' ? (slow ? <><b>Too slow. </b>Interval times limit is about the time that guests see errors. Lower one of them.</> : <><b>Noticed after {r.errors} seconds. </b>Now test the same settings with a short slow phase.</>)
          : panic ? <><b>False alarm. </b>The server is fine again, but it must give 5 good answers in a row before it gets guests. A group with ELB health checks would even replace it.</> : <><b>Calm enough. </b>The slow phase is over before the limit is reached.</>}
      </p>
      <p className="note">An ALB starts with 30 seconds, 2 wrong answers to leave and 5 good answers to return.</p>
    </>
  )
}

const URLS: { url: Url; text: string }[] = [
  { url: { host: 'www.example.com', path: '/' }, text: 'www.example.com/' },
  { url: { host: 'www.example.com', path: '/images/cat.png' }, text: 'www.example.com/images/cat.png' },
  { url: { host: 'api.example.com', path: '/orders' }, text: 'api.example.com/orders' },
  { url: { host: 'www.example.com', path: '/', query: 'lang=fr' }, text: 'www.example.com/?lang=fr' },
  { url: { host: 'api.example.com', path: '/images/cat.png' }, text: 'api.example.com/images/cat.png' },
]
const RULES: Record<RuleId | 'default', { kind: string; test: string; to: string; dish: 'pizza' | 'sushi' | 'soup' | null }> = {
  host: { kind: 'Host', test: 'api.example.com', to: 'API servers', dish: 'pizza' },
  path: { kind: 'Path', test: '/images/*', to: 'Image servers', dish: 'sushi' },
  query: { kind: 'Query', test: 'lang=fr', to: 'French site', dish: 'soup' },
  default: { kind: 'Default', test: 'everything else', to: 'Web servers', dish: null },
}
/** Pick a web address and see which rule catches it. */
export function ReadTheOrder() {
  const [i, setI] = useState(1)
  const [order, setOrder] = useState<RuleId[]>(['host', 'path', 'query'])
  const u = URLS[i]
  const hit = route(order, u.url)
  const rows = [...order, 'default' as const]
  const at = rows.indexOf(hit)
  return (
    <>
      <p className="try">Choose an order slip and follow it. For the last one, swap rules 1 and 2 and look again.</p>
      <div className="choice stack" role="group" aria-label="Web address">
        <span className="choice-label">Web address</span>
        {URLS.map((x, n) => <button key={x.text} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{x.text}</button>)}
      </div>
      <svg className="role-art" viewBox="0 0 600 262" role="img" aria-label={`Rule ${at + 1} matches: ${RULES[hit].to}`}>
        {rows.map((id, n) => {
          const r = RULES[id]
          const y = 6 + n * 64
          const on = n === at
          return (
            <g key={id} opacity={on ? 1 : n < at ? 0.75 : 0.35}>
              <rect className={on ? 's-orange' : 's-room'} x="4" y={y} width="350" height="56" rx="6" />
              <text className={`s-text s-left${on ? ' s-on-orange' : ''}`} x="18" y={y + 34}>{n < 3 ? `${n + 1}.` : ''} {r.kind}</text>
              <text className={`s-text s-left s-small${on ? ' s-on-orange' : ''}`} x="126" y={y + 34}>{r.test}</text>
              {n < at
                ? <path className="s-red" d={`M370 ${y + 22}l4-4 8 8 8-8 4 4-8 8 8 8-4 4-8-8-8 8-4-4 8-8z`} />
                : <path className={`s-arrow${on ? ' on' : ''}`} d={`M360 ${y + 28}h40m-12-8l12 8-12 8`} />}
              <rect className="s-paper s-edge" x="408" y={y + 4} width="64" height="48" rx="4" />
              {r.dish ? <Dish x={440} y={y + 28} size={0.85} kind={r.dish} /> : <Cloche x={440} y={y + 40} size={1.3} />}
              <text className="s-text s-left s-small" x="482" y={y + 34}>{r.to}</text>
            </g>
          )
        })}
      </svg>
      <div className="row-buttons"><button type="button" onClick={() => setOrder([order[1], order[0], order[2]])}>Swap rules 1 and 2</button></div>
      <p className="result ok" aria-live="polite">
        <b>{hit === 'default' ? 'No rule matches. ' : `Rule ${at + 1} matches. `}</b>
        {i === 4 ? 'Both the host rule and the path rule would fit. The first match wins, so the order decides.' : hit === 'default' ? 'All three were tried in order. The default rule catches everything that is left.' : `It goes to the target group "${RULES[hit].to}". Later rules are not read.`}
      </p>
    </>
  )
}

/** The note with the visitor's address. */
export function WhoIsCalling() {
  const nodes = [
    { id: 'u', at: [0, 0] as [number, number], label: 'Visitor\n203.0.113.25', icon: 'user' },
    { id: 'lb', at: [1.5, 0] as [number, number], label: 'ALB\n10.0.1.5', icon: 'balancer' },
    { id: 's', at: [3, 0] as [number, number], label: 'Web server', icon: 'server' },
    { id: 'log', at: [3, 1.3] as [number, number], label: 'Log file', icon: 'file' },
  ]
  const edges: [string, string?][] = [['u>lb', 'HTTPS'], ['lb>s', 'HTTP'], ['s>log']]
  return <Flow try="Who does the server see as the caller? Follow one request." choose="The server logs" modes={[
    { label: 'The source address', nodes, edges, steps: [
      { text: 'The visitor with address 203.0.113.25 calls the ALB.', on: ['u', 'lb', 'u>lb'] },
      { text: 'The ALB ends this connection and opens a new one to the server, with its own private address 10.0.1.5.', on: ['lb', 's', 'lb>s'] },
      { text: 'The log shows 10.0.1.5 for every visitor in the world. That is useless for security.', on: ['s', 'log', 's>log'], tone: 'bad' },
    ] },
    { label: 'X-Forwarded-For', nodes, edges, steps: [
      { text: 'The visitor calls the ALB, as before.', on: ['u', 'lb', 'u>lb'] },
      { text: 'The ALB adds three notes to the request. X-Forwarded-For: 203.0.113.25. X-Forwarded-Port: 443. X-Forwarded-Proto: https.', on: ['lb', 's', 'lb>s'] },
      { text: 'The server reads the notes and logs the real address. It also knows that the visitor used HTTPS.', on: ['s', 'log', 's>log'], tone: 'ok' },
    ] },
  ]} />
}
