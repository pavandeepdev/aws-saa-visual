import { useState } from 'react'
import { Choice, Glyph, Sorter } from '../../../engine/kit/index.ts'
import { EPHEMERAL, readNacl, walk, type Direction, type Gate, type NaclRule, type Rulebook } from '../logic.ts'

const TILES = { user: { x: 58, icon: 'user', label: 'Visitor' }, web: { x: 58, icon: 'globe', label: 'Update site' }, NACL: { x: 188, icon: 'gate', label: 'NACL' }, SG: { x: 318, icon: 'badge', label: 'Sec. group' }, server: { x: 448, icon: 'server', label: 'Server' } }

function Lane({ gates, y, fromLeft, name }: { gates: Gate[]; y: number; fromLeft: boolean; name: string }) {
  const stops = [fromLeft ? TILES.user.x : TILES.server.x, ...gates.map((g) => TILES[g.guard].x), fromLeft ? TILES.server.x : TILES.user.x]
  const reached = gates[0].state !== 'unseen'
  const end = gates.findIndex((g) => g.state === 'stop')
  const live = !reached ? 0 : end < 0 ? stops.length - 1 : end + 1
  const tip = stops[live] + (live < stops.length - 1 ? (fromLeft ? -18 : 18) : 0)
  const back = fromLeft ? -11 : 11
  return (
    <g>
      <g className="flow-edge"><path d={`M${stops[0]} ${y}H${stops.at(-1)}`} /></g>
      {live > 0 && <g className="flow-edge on"><path d={`M${stops[0]} ${y}H${tip}m${back}-9l${-back} 9 ${back} 9`} /></g>}
      {gates.map((g) => {
        const x = TILES[g.guard].x
        return (
          <g key={g.guard}>
            <circle className={g.state === 'stop' ? 's-red' : g.state === 'unseen' ? 's-steel' : 's-orange'} cx={x} cy={y} r="16" />
            {g.state === 'stop' && <path className="s-mark s-light" d={`M${x - 7} ${y - 7}l14 14m0-14l-14 14`} />}
            {(g.state === 'pass' || g.state === 'auto') && <path className="s-mark" d={`M${x - 8} ${y}l6 6 10-12`} />}
          </g>
        )
      })}
      <text className="s-text" x="253" y={y < 100 ? y - 22 : y + 36}>{name}</text>
    </g>
  )
}

const START: Rulebook = { sgIn: true, sgOut: true, naclIn443: true, naclInEph: false, naclOut443: true, naclOutEph: false }
const BOXES: { key: keyof Rulebook; label: string }[] = [
  { key: 'naclIn443', label: 'In: port 443' },
  { key: 'naclInEph', label: 'In: ports 1024 to 65535' },
  { key: 'naclOut443', label: 'Out: port 443' },
  { key: 'naclOutEph', label: 'Out: ports 1024 to 65535' },
]

export function PacketWalk() {
  const [dir, setDir] = useState<Direction>('in')
  const [rules, setRules] = useState(START)
  const { gates, ok } = walk(dir, rules)
  const legs = (leg: Gate['leg']) => gates.filter((g) => g.leg === leg)
  const stop = gates.find((g) => g.state === 'stop')
  const box = (key: keyof Rulebook, label: string) => (
    <label key={key} className="check"><input id={`packet-${key}`} type="checkbox" checked={rules[key]} onChange={(e) => setRules({ ...rules, [key]: e.target.checked })} /> {label}</label>
  )
  const tiles = [dir === 'in' ? TILES.user : TILES.web, TILES.NACL, TILES.SG, TILES.server]
  return (
    <>
      <p className="try">The request arrives, but no answer comes back. Repair it by adding one rule.</p>
      <Choice label="Who starts the connection" value={dir} onChange={setDir} options={[{ value: 'in', label: 'A visitor opens the website' }, { value: 'out', label: 'The server downloads an update' }]} />
      <svg className="flow" viewBox="0 0 500 256" role="img" aria-label={ok ? 'Request and answer both pass' : `The ${stop!.leg} is stopped by the ${stop!.guard}`}>
        <Lane gates={legs('request')} y={44} fromLeft={dir === 'in'} name={`Request to port 443`} />
        <Lane gates={legs('reply')} y={210} fromLeft={dir !== 'in'} name={`Answer to port ${EPHEMERAL}`} />
        {tiles.map((t) => (
          <g key={t.label} className="flow-node on">
            <rect style={{ fill: 'var(--d-paper)' }} x={t.x - 34} y="80" width="68" height="62" rx="8" />
            <Glyph name={t.icon} x={t.x - 21} y={90} size={42} />
            <text x={t.x} y="166">{t.label}</text>
          </g>
        ))}
      </svg>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite">
        {ok ? <><b>It works. </b>The security group let the answer pass from memory. The NACL needed its own rule for port {EPHEMERAL}.</>
          : <><b>Stopped by the {stop!.guard === 'SG' ? 'security group' : 'NACL'}, {stop!.way}, port {stop!.port}. </b>
            {stop!.leg === 'reply' ? 'The checkpoint does not remember the request. The answer goes to an ephemeral port, which has no rule.' : 'The request itself has no rule here.'}</>}
      </p>
      <div className="lab">
        <div><b>Checkpoint: NACL</b>{BOXES.map((b) => box(b.key, b.label))}</div>
        <div><b>Guard: security group</b>{box('sgIn', 'In: port 443')}{box('sgOut', 'Out: everything')}<p className="note">No rule for answers is needed here. The guard remembers.</p></div>
      </div>
    </>
  )
}

const BAD = '203.0.113.9'
export function NaclOrder() {
  const [n, setN] = useState('200')
  const [who, setWho] = useState(BAD)
  const rules: NaclRule[] = [
    { number: 100, action: 'ALLOW', cidr: '0.0.0.0/0' },
    { number: Number(n), action: 'DENY', cidr: `${BAD}/32` },
  ]
  const verdict = readNacl(rules, who)
  const sorted = [...rules].sort((a, b) => a.number - b.number)
  const blocked = verdict.action === 'DENY'
  return (
    <>
      <p className="try">You want to block one attacker. Which number must the deny rule have?</p>
      <Choice label="Number of the deny rule" value={n} onChange={setN} options={['50', '90', '200'].map((v) => ({ value: v, label: v }))} />
      <Choice label="Who is knocking" value={who} onChange={setWho} options={[{ value: BAD, label: `Attacker ${BAD}` }, { value: '198.51.100.7', label: 'Normal visitor' }]} />
      <ol className="gates" aria-live="polite">
        {sorted.map((r) => {
          const hit = r.number === verdict.by
          const read = verdict.by !== null && r.number <= verdict.by
          return (
            <li key={r.number} className={hit ? `hit ${r.action === 'ALLOW' ? 'ok' : 'bad'}` : read ? '' : 'skipped'}>
              <span>Rule {r.number}: {r.action} {r.cidr === '0.0.0.0/0' ? 'everyone' : 'the attacker'} <code>{r.cidr}</code></span>
              <b>{hit ? 'First match. Stop here' : read ? 'No match. Go on' : 'Never read'}</b>
            </li>
          )
        })}
        <li className="skipped"><span>Rule *: DENY everything else</span><b>Never read</b></li>
      </ol>
      <p className={`result ${who === BAD ? (blocked ? 'ok' : 'bad') : 'ok'}`} aria-live="polite">
        {who !== BAD ? <><b>The visitor gets in. </b>Rule 100 allows everyone who was not stopped before.</>
          : blocked ? <><b>The attacker is out. </b>{n} is lower than 100, so the deny is read first.</>
            : <><b>The attacker gets in. </b>Rule 100 matches first, and rule 200 is never read. Give the deny a lower number.</>}
      </p>
    </>
  )
}

export const GuardSort = () => (
  <Sorter
    try="Guard at the house or checkpoint on the street?"
    items={[
      { name: 'Remembers the request', bin: 'sg', why: 'Stateful. The answer passes without a rule.' },
      { name: 'Can deny one address', bin: 'nacl', why: 'Only the NACL has deny rules.' },
      { name: 'Covers a whole subnet', bin: 'nacl', why: 'Every server on the street passes it, whether you thought of it or not.' },
      { name: 'Names another group as source', does: 'for example: allow the web servers', bin: 'sg', why: 'This is how you connect tiers without knowing addresses.' },
      { name: 'Reads numbered rules in order', bin: 'nacl', why: 'Lowest number first, first match decides.' },
      { name: 'Needs ephemeral ports', bin: 'nacl', why: 'Stateless, so the answer needs its own rule.' },
      { name: 'New one lets nothing in', does: 'and lets everything out', bin: 'sg', why: 'A new custom NACL is stricter: it denies both directions.' },
    ]}
    bins={[
      { id: 'sg', label: 'Security group', hint: 'Guard at the house' },
      { id: 'nacl', label: 'Network ACL', hint: 'Checkpoint on the street' },
    ]}
  />
)
