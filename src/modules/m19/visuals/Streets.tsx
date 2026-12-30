import { useState } from 'react'
import { Choice, Glyph, Sorter } from '../../../engine/kit/index.ts'

type Side = 'public' | 'private'
const TIERS = [
  { id: 'lb', name: 'Load balancer', short: 'Balancer', icon: 'balancer', x: 146 },
  { id: 'app', name: 'App servers', short: 'App', icon: 'server', x: 246 },
  { id: 'db', name: 'Database', short: 'Database', icon: 'database', x: 346 },
] as const

export function PlaceTiers() {
  const [at, setAt] = useState<Record<string, Side>>({ lb: 'public', app: 'public', db: 'public' })
  const [nat, setNat] = useState(false)
  const problem = at.lb === 'private' ? 'Visitors cannot reach the load balancer. No one can open the website.'
    : at.db === 'public' ? 'The database stands on the street with a way to the internet. One wrong rule and anyone can try the lock.'
      : at.app === 'public' ? 'The servers can be attacked directly, around the load balancer. They do not need to be here, because the balancer reaches them privately.'
        : null
  const y = (side: Side) => (side === 'public' ? 34 : 176)
  return (
    <>
      <p className="try">Everything stands on the public street. Move each part to where it belongs.</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 170px), 1fr))', gap: 12 }}>{TIERS.map((t) => (
        <Choice key={t.id} label={t.name} value={at[t.id]} onChange={(v) => setAt({ ...at, [t.id]: v })} options={[{ value: 'public', label: 'Public' }, { value: 'private', label: 'Private' }]} />
      ))}</div>
      <label className="check"><input id="tiers-nat" type="checkbox" checked={nat} onChange={(e) => setNat(e.target.checked)} /> NAT gateway on the public street</label>
      <svg className="flow" viewBox="0 0 500 292" role="img" aria-label={TIERS.map((t) => `${t.name}: ${at[t.id]} subnet`).join('. ')}>
        <rect className="flow-group" x="98" y="4" width="398" height="136" rx="8" />
        <text className="flow-group-label" x="108" y="24">Public subnet</text>
        <rect className="flow-group" x="98" y="148" width="398" height="140" rx="8" />
        <text className="flow-group-label" x="108" y="168">Private subnet</text>
        <g className="flow-node on"><rect style={{ fill: 'var(--d-paper)' }} x="6" y="34" width="72" height="64" rx="8" /><Glyph name="globe" x={20} y={44} size={44} /><text x="43" y="120">Internet</text></g>
        {TIERS.map((t) => {
          const bad = (t.id === 'lb') !== (at[t.id] === 'public')
          return (
            <g key={t.id} className={`flow-node ${bad ? 'off' : 'on'}`}>
              <rect style={{ fill: 'var(--d-paper)' }} x={t.x - 36} y={y(at[t.id])} width="72" height="64" rx="8" />
              <Glyph name={t.icon} x={t.x - 22} y={y(at[t.id]) + 10} size={44} />
              <text x={t.x} y={y(at[t.id]) + 86}>{t.short}</text>
            </g>
          )
        })}
        {nat && <g className="flow-node on"><rect style={{ fill: 'var(--d-paper)' }} x="410" y="34" width="72" height="64" rx="8" /><Glyph name="door" x={424} y={44} size={44} /><text x="446" y="120">NAT</text></g>}
        <g className={`flow-edge ${at.lb === 'public' ? 'on' : 'off'}`}>
          <path d={at.lb === 'public' ? 'M82 66H105m-10-8l10 8-10 8' : 'M82 66H98'} />
          {at.lb === 'private' && <path className="cross" d="M108 56l20 20m0-20l-20 20" />}
        </g>
      </svg>
      <p className={`result ${problem ? 'bad' : nat ? 'ok' : ''}`} aria-live="polite">
        {problem ?? (nat
          ? <><b>This is the design the exam wants. </b>Only the balancer is public. The servers go out through NAT for updates. For high availability, repeat both streets in a second AZ.</>
          : <><b>Safe. </b>But the servers cannot download updates. Add the NAT gateway if they need the internet.</>)}
      </p>
    </>
  )
}

export const StreetSort = () => (
  <Sorter
    try="Public street or private street? Decide as the exam would."
    items={[
      { name: 'Internet-facing load balancer', bin: 'public', why: 'Visitors have to reach it.' },
      { name: 'RDS database', bin: 'private', why: 'Only your own servers talk to it.' },
      { name: 'NAT gateway', does: 'lets private servers go out', bin: 'public', why: 'The trap. It serves the private street, but stands on the public one, because it needs the internet gateway.' },
      { name: 'App servers behind the balancer', bin: 'private', why: 'The balancer reaches them over private addresses.' },
      { name: 'Bastion host', does: 'entry point for administrators', bin: 'public', why: 'The administrator connects to it from outside.' },
      { name: 'ElastiCache cluster', does: 'fast memory store', bin: 'private', why: 'A cache is only for your own servers.' },
      { name: 'Lambda function that reads RDS', bin: 'private', why: 'It must stand near the database. It never receives a public address.' },
    ]}
    bins={[
      { id: 'public', label: 'Public subnet', hint: 'Route to the internet gateway' },
      { id: 'private', label: 'Private subnet', hint: 'No route to the internet gateway' },
    ]}
  />
)
