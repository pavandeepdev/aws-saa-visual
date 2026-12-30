import { useState } from 'react'
import { firstMissing, pickRoute, type PathPart, type Route } from '../logic.ts'
import { Row, type Look } from './Row.tsx'

const PARTS: { id: PathPart; label: string; missing: string }[] = [
  { id: 'gateway', label: 'Internet gateway attached to the VPC', missing: 'There is no gate in the wall. Create an internet gateway and attach it to the VPC.' },
  { id: 'route', label: 'Route 0.0.0.0/0 to the gateway', missing: 'The gate exists, but no sign points to it. Check this first in an exam question.' },
  { id: 'address', label: 'Public IP address on the server', missing: 'The server has only a private address. Nobody on the internet can answer it.' },
  { id: 'rules', label: 'Security group and NACL allow it', missing: 'The road is complete, but a guard stops the traffic.' },
]

export function GatePath() {
  const [has, setHas] = useState<Record<PathPart, boolean>>({ gateway: true, route: false, address: true, rules: true })
  const missing = firstMissing(has)
  const look = (p: PathPart): Look => (has[p] ? 'on' : 'off')
  return (
    <>
      <p className="try">This server cannot reach the internet. Find out why, then break other parts.</p>
      <div>{PARTS.map((p) => (
        <label key={p.id} className="check"><input id={`path-${p.id}`} type="checkbox" checked={has[p.id]} onChange={(e) => setHas({ ...has, [p.id]: e.target.checked })} /> {p.label}</label>
      ))}</div>
      <Row
        alt={missing ? `Blocked: ${missing}` : 'The server reaches the internet'}
        nodes={[
          { icon: 'server', label: 'Server', look: look('address') },
          { icon: 'shield', label: 'Guards', look: look('rules') },
          { icon: 'signpost', label: 'Route', look: look('route') },
          { icon: 'gate', label: 'Gateway', look: look('gateway') },
          { icon: 'globe', label: 'Internet', look: missing ? '' : 'on' },
        ]}
        links={missing ? ['', '', '', ''] : ['on', 'on', 'on', 'on']}
      />
      <p className={`result ${missing ? 'bad' : 'ok'}`} aria-live="polite">
        {missing ? <><b>No internet. </b>{PARTS.find((p) => p.id === missing)!.missing}</> : <><b>Connected. </b>All four parts are in place. The route is what makes the subnet public.</>}
      </p>
    </>
  )
}

const ROUTES: (Route & { what: string })[] = [
  { cidr: '10.0.0.0/16', target: 'local', what: 'inside this VPC' },
  { cidr: '172.16.0.0/16', target: 'peering', what: 'the neighbour VPC' },
  { cidr: '192.168.0.0/16', target: 'virtual private gateway', what: 'the office, over VPN' },
  { cidr: '0.0.0.0/0', target: 'NAT gateway', what: 'everything else' },
]
const TO = [
  { ip: '10.0.3.7', name: 'Our database' },
  { ip: '172.16.4.9', name: 'Neighbour server' },
  { ip: '192.168.5.20', name: 'Office printer' },
  { ip: '198.51.100.7', name: 'Update website' },
]

export function RoutePick() {
  const [ip, setIp] = useState(TO[0].ip)
  const [on, setOn] = useState(ROUTES.map((r) => r.cidr))
  const table = ROUTES.filter((r) => on.includes(r.cidr))
  const win = pickRoute(table, ip)
  const catchAll = pickRoute(table.filter((r) => r.cidr === '0.0.0.0/0'), ip)
  return (
    <>
      <p className="try">Send a packet and see which street sign it follows. Then remove signs.</p>
      <div className="choice" role="group" aria-label="Send a packet to">
        <span className="choice-label">Send a packet to</span>
        {TO.map((t) => <button key={t.ip} type="button" aria-pressed={t.ip === ip} onClick={() => setIp(t.ip)}>{t.name}</button>)}
      </div>
      <ul className="regions" aria-live="polite">
        {ROUTES.map((r) => {
          const there = on.includes(r.cidr)
          const matches = pickRoute([r], ip) !== null
          return (
            <li key={r.cidr} className={there && r.cidr === win?.cidr ? 'win' : 'out'}>
              <span><code>{r.cidr}</code></span>
              <span className="r-nums">{r.target}</span>
              <span className="r-why">{!there ? 'Removed' : r.cidr === win?.cidr ? `Used: ${r.what}` : matches ? 'Matches, but is less exact' : 'No match'}</span>
            </li>
          )
        })}
      </ul>
      <div className="row-buttons">
        {ROUTES.slice(1).map((r) => (
          <button key={r.cidr} type="button" onClick={() => setOn(on.includes(r.cidr) ? on.filter((c) => c !== r.cidr) : [...on, r.cidr])}>
            {on.includes(r.cidr) ? 'Remove' : 'Add'} {r.target === 'virtual private gateway' ? 'office' : r.target === 'NAT gateway' ? 'NAT' : r.target} route
          </button>
        ))}
      </div>
      <p className={`result ${win ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{ip}: </b>
        {!win ? 'no sign matches, so the packet is dropped.'
          : win === catchAll ? 'only the sign for "anywhere" matches.'
            : catchAll ? 'two signs match. The more exact one wins, wherever it stands in the table.' : 'one sign matches.'}
        {win?.target === 'local' && ' The local route cannot be removed.'}
      </p>
    </>
  )
}
