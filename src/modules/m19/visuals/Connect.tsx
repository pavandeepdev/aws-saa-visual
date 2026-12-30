import { useState } from 'react'
import { Choice, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { canTalk, dxAlive, DX_LINKS, meshLinks, overlaps, vpnSpeed, type Break, type DxDesign, type Pair } from '../logic.ts'

const VPCS = { A: { x: 64, y: 60 }, B: { x: 240, y: 190 }, C: { x: 416, y: 60 } } as const
type Name = keyof typeof VPCS
const PAIRS: Pair[] = ['AB', 'BC', 'AC']

export function PeeringLab() {
  const [links, setLinks] = useState<Pair[]>(['AB', 'BC'])
  const [clash, setClash] = useState(false)
  const cidr: Record<Name, string> = { A: '10.0.0.0/16', B: '10.1.0.0/16', C: clash ? '10.0.0.0/16' : '10.2.0.0/16' }
  const possible = (p: Pair) => !overlaps(cidr[p[0] as Name], cidr[p[1] as Name])
  const built = links.filter(possible)
  const ok = canTalk(built, 'A', 'C')
  return (
    <>
      <p className="try">A server in A wants to reach C. There are paths from A to B and from B to C. Is that enough?</p>
      <div className="choice" role="group" aria-label="Peering connections">
        <span className="choice-label">Peering connections</span>
        {PAIRS.map((p) => (
          <button key={p} type="button" aria-pressed={built.includes(p)} disabled={!possible(p)} onClick={() => setLinks(links.includes(p) ? links.filter((x) => x !== p) : [...links, p])}>{p[0]} to {p[1]}</button>
        ))}
      </div>
      <label className="check"><input id="peer-clash" type="checkbox" checked={clash} onChange={(e) => setClash(e.target.checked)} /> C uses the same address block as A</label>
      <svg className="flow" viewBox="0 0 480 240" role="img" aria-label={`Paths: ${built.join(', ') || 'none'}. A ${ok ? 'reaches' : 'cannot reach'} C`}>
        {PAIRS.map((p) => {
          const [a, b] = [VPCS[p[0] as Name], VPCS[p[1] as Name]]
          const on = built.includes(p)
          return (
            <g key={p} className={`flow-edge ${on ? 'on' : ''}`}>
              <path d={`M${a.x} ${a.y}L${b.x} ${b.y}`} strokeDasharray={on ? undefined : '6 8'} />
              {p === 'AC' && !on && <path className="cross" d="M228 48l24 24m0-24l-24 24" />}
            </g>
          )
        })}
        {(Object.keys(VPCS) as Name[]).map((n) => (
          <g key={n} className={`flow-node ${n !== 'B' ? (ok ? 'on' : 'off') : ''}`}>
            <rect x={VPCS[n].x - 56} y={VPCS[n].y - 42} width="112" height="78" rx="8" />
            <text className="s-text" x={VPCS[n].x} y={VPCS[n].y - 8}>VPC {n}</text>
            <text className="s-text s-small" x={VPCS[n].x} y={VPCS[n].y + 18}>{cidr[n].replace('/16', '')}</text>
          </g>
        ))}
      </svg>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite">
        {ok ? <><b>A reaches C. </b>They have their own path. Now add a route on both sides and allow the traffic in the security groups.</>
          : clash ? <><b>No path possible. </b>A and C have the same addresses, so AWS refuses the peering. Use PrivateLink to share a single service instead.</>
            : built.includes('AB') && built.includes('BC') ? <><b>A cannot reach C. </b>Peering is not transitive. You may not walk through the garden of B.</>
              : <><b>A cannot reach C. </b>They have no path of their own.</>}
      </p>
    </>
  )
}

export const PathSort = () => (
  <Sorter
    try="VPC A is peered with VPC B, and B has many other connections. Where does each trip of A end?"
    items={[
      { name: 'To a server in B', bin: 'yes', why: 'This is what the path is for, as soon as both route tables point to it.' },
      { name: 'To the internet, through the NAT gateway of B', bin: 'no', why: 'B would only be a stop on the way. A needs its own NAT gateway.' },
      { name: 'To VPC C, which is peered with B', bin: 'no', why: 'Peering is not transitive. A and C need their own path.' },
      { name: 'To an interface endpoint in B', bin: 'yes', why: 'It is a private address inside B, so A reaches it like a server.' },
      { name: 'To S3, through the gateway endpoint of B', bin: 'no', why: 'A gateway endpoint serves only its own VPC. It is free, so create one in A.' },
      { name: 'To the office, over the VPN of B', bin: 'no', why: 'B would only be a stop on the way. A Transit Gateway allows this trip.' },
      { name: 'To B, in another account and Region', bin: 'yes', why: 'Peering works between accounts and between Regions.' },
    ]}
    bins={[
      { id: 'yes', label: 'Works', hint: 'The trip ends in B' },
      { id: 'no', label: 'Does not work', hint: 'The trip goes on behind B' },
    ]}
  />
)

export function MeshOrHub() {
  const [n, setN] = useState(6)
  const at = (i: number, cx: number) => { const a = (i / n) * Math.PI * 2 - Math.PI / 2; return [cx + 104 * Math.cos(a), 130 + 104 * Math.sin(a)] }
  const all = Array.from({ length: n }, (_, i) => i)
  const dots = (cx: number) => all.map((i) => { const [x, y] = at(i, cx); return <circle key={i} className="s-shirt" cx={x} cy={y} r="13" /> })
  return (
    <>
      <p className="try">Add more VPCs. Every one must reach all the others.</p>
      <label className="slider">
        <span>{n} VPCs</span>
        <input id="mesh-n" type="range" min="2" max="12" value={n} onChange={(e) => setN(Number(e.target.value))} />
      </label>
      <svg className="flow" viewBox="0 0 500 292" role="img" aria-label={`Peering needs ${meshLinks(n)} connections, a Transit Gateway ${n}`}>
        <g className="flow-edge on">
          {all.flatMap((i) => all.slice(i + 1).map((j) => { const [a, b] = [at(i, 122), at(j, 122)]; return <path key={`${i}-${j}`} style={{ strokeWidth: 2 }} d={`M${a[0]} ${a[1]}L${b[0]} ${b[1]}`} /> }))}
          {all.map((i) => { const [x, y] = at(i, 372); return <path key={i} d={`M${x} ${y}L372 130`} /> })}
        </g>
        {dots(122)}{dots(372)}
        <circle className="s-orange" cx="372" cy="130" r="27" />
        <circle className="s-paper" cx="372" cy="130" r="11" />
        <text className="s-text" x="122" y="284">Peering: {meshLinks(n)} paths</text>
        <text className="s-text" x="372" y="284">Transit Gateway: {n} roads</text>
      </svg>
      <p className={`result ${n > 4 ? 'ok' : ''}`} aria-live="polite">
        {n <= 3 ? <><b>Peering is fine. </b>Few paths, no hourly fee.</>
          : n <= 5 ? <><b>It depends. </b>{meshLinks(n)} paths, each with routes on both sides. The effort is growing.</>
            : <><b>Build the roundabout. </b>{meshLinks(n)} peering connections mean {meshLinks(n) * 2} route entries. The Transit Gateway needs one road for each VPC, and VPN or Direct Connect can join too.</>}
      </p>
    </>
  )
}

export function VpnSpeed() {
  const [n, setN] = useState(1)
  const rows = [
    { name: 'Virtual private gateway', v: vpnSpeed(n, 'vgw'), note: 'Uses one tunnel at a time. More connections add safety, not speed.' },
    { name: 'Transit Gateway with ECMP', v: vpnSpeed(n, 'tgw'), note: 'Uses both tunnels of every connection at once.' },
  ]
  return (
    <>
      <p className="try">Your VPN is too slow. Add connections and compare both ends.</p>
      <label className="slider">
        <span>{n} VPN {n === 1 ? 'connection' : 'connections'}, {n * 2} tunnels</span>
        <input id="vpn-n" type="range" min="1" max="4" value={n} onChange={(e) => setN(Number(e.target.value))} />
      </label>
      <ul className="hbars" aria-live="polite">
        {rows.map((r) => (
          <li key={r.name}><span><b>{r.name}</b> {r.v} Gbps</span><div className="track"><div style={{ width: `${r.v * 10}%` }} /></div><small>{r.note}</small></li>
        ))}
      </ul>
      <p className="note">Exam numbers: 1.25 Gbps for each standard tunnel, two tunnels in each connection.</p>
    </>
  )
}

const DESIGNS: { value: DxDesign; label: string }[] = [
  { value: 'single', label: 'One line' },
  { value: 'backup', label: 'Line + VPN' },
  { value: 'high', label: 'High resiliency' },
  { value: 'max', label: 'Maximum resiliency' },
]
const NONE: Break = { device1: false, site1: false, device3: false }

export function DxBreak() {
  const [design, setDesign] = useState<DxDesign>('single')
  const [broken, setBroken] = useState<Break>(NONE)
  const two = design === 'high' || design === 'max'
  const now = two ? broken : { ...broken, device3: false }
  const { links, vpn } = dxAlive(design, now)
  const deviceY = (d: number) => [0, 62, 104, 194, 236][d]
  const dead = (site: number, d: number) => (site === 1 && now.site1) || (d === 1 && now.device1) || (d === 3 && now.device3)
  const button = (key: keyof Break, label: string) => (
    <button type="button" aria-pressed={now[key]} disabled={key === 'device3' && !two} onClick={() => setBroken({ ...broken, [key]: !broken[key] })}>{label}</button>
  )
  return (
    <>
      <p className="try">Choose a design, then break things. Does the railway still run?</p>
      <Choice label="Design" value={design} onChange={setDesign} options={DESIGNS} />
      <div className="choice" role="group" aria-label="Break">
        <span className="choice-label">Break</span>
        {button('device1', 'A device in location 1')}{button('site1', 'All of location 1')}{button('device3', 'A device in location 2')}
      </div>
      <svg className="flow" viewBox={`0 0 480 ${two ? 276 : design === 'backup' ? 262 : 208}`} role="img" aria-label={`${links.length} lines working${vpn ? ', VPN in use' : ''}`}>
        {DX_LINKS[design].map(([site, d]) => {
          const y = deviceY(d)
          const off = dead(site, d)
          return (
            <g key={d} className={`flow-edge ${off ? '' : 'on'}`}>
              <path d={`M82 140L202 ${y}H278L398 140`} />
            </g>
          )
        })}
        {design === 'backup' && (
          <g className={`flow-edge ${vpn ? 'on' : ''}`}>
            <path strokeDasharray="10 7" d="M82 140L150 222H330L398 140" />
            <text className="s-text" x="240" y="250" textAnchor="middle" style={{ fontSize: 18 }}>VPN over the internet</text>
          </g>
        )}
        {(two ? [1, 2] : [1]).map((site) => (
          <g key={site}>
            <rect className="flow-group" x="156" y={site === 1 ? 6 : 146} width="168" height="124" rx="8" />
            <text className="flow-group-label" x="168" y={site === 1 ? 28 : 168} style={{ fontSize: 18 }}>DX location {site}</text>
          </g>
        ))}
        {DX_LINKS[design].map(([site, d]) => (
          <g key={d} className={`flow-node ${dead(site, d) ? 'off' : 'on'}`}>
            <rect x="202" y={deviceY(d) - 17} width="76" height="34" rx="5" />
            <text x="240" y={deviceY(d) + 6}>Device</text>
            {dead(site, d) && <path className="cross" d={`M226 ${deviceY(d) - 13}l28 26m0-26l-28 26`} />}
          </g>
        ))}
        {[{ x: 44, icon: 'building', label: 'Office' }, { x: 436, icon: 'cloud', label: 'AWS' }].map((t) => (
          <g key={t.label} className="flow-node on"><rect style={{ fill: 'var(--d-paper)' }} x={t.x - 38} y="106" width="76" height="66" rx="8" /><Glyph name={t.icon} x={t.x - 23} y={116} size={46} /><text x={t.x} y="196">{t.label}</text></g>
        ))}
      </svg>
      <p className={`result ${links.length ? (links.length > 1 || !Object.values(now).some(Boolean) ? 'ok' : '') : vpn ? '' : 'bad'}`} aria-live="polite">
        {links.length > 1 ? <><b>{links.length} lines work. </b>One more broken device is no problem.</>
          : links.length === 1 ? <><b>One line works. </b>{design === 'single' || design === 'backup' ? 'It is the only one you have.' : 'You are connected, but nothing is left if it fails too.'}</>
            : vpn ? <><b>The VPN takes over. </b>Slower and over the internet, but connected. This is the cheapest backup.</>
              : <><b>Cut off. </b>{design === 'single' ? 'One line is a single point of failure.' : design === 'high' ? 'One line at each location was not enough. Try maximum resiliency.' : 'All lines are down.'}</>}
      </p>
      <div className="row-buttons"><button type="button" onClick={() => setBroken(NONE)}>Repair everything</button></div>
    </>
  )
}
