import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { throughDoor, type Door, type Family } from '../logic.ts'
import { Row } from './Row.tsx'

const DOORS: { value: Door; label: string; icon: string; short: string }[] = [
  { value: 'igw', label: 'Internet gateway', icon: 'gate', short: 'Internet gw' },
  { value: 'nat', label: 'NAT gateway', icon: 'door', short: 'NAT gateway' },
  { value: 'eigw', label: 'Egress-only gateway', icon: 'signpost', short: 'Egress-only' },
]

export function ExitDoors() {
  const [family, setFamily] = useState<Family>('IPv6')
  const [door, setDoor] = useState<Door>('nat')
  const [starter, setStarter] = useState<'server' | 'internet'>('server')
  const d = DOORS.find((x) => x.value === door)!
  const { ok, why } = throughDoor(family, door, starter)
  const fromServer = starter === 'server'
  return (
    <>
      <p className="try">Find the door that lets IPv6 out, but lets nobody in.</p>
      <Choice label="Address type" value={family} onChange={setFamily} options={[{ value: 'IPv4', label: 'IPv4' }, { value: 'IPv6', label: 'IPv6' }]} />
      <Choice label="Door" value={door} onChange={setDoor} options={DOORS} />
      <Choice label="Who starts" value={starter} onChange={setStarter} options={[{ value: 'server', label: 'Our server' }, { value: 'internet', label: 'Someone on the internet' }]} />
      <Row
        alt={`${family} through the ${d.label}: ${ok ? 'passes' : 'blocked'}`}
        reverse={!fromServer}
        nodes={[
          { icon: 'server', label: family === 'IPv6' ? '2001:db8::5' : '10.0.0.5', look: fromServer || ok ? 'on' : '' },
          { icon: d.icon, label: d.short, look: ok ? 'on' : 'off' },
          { icon: 'globe', label: 'Internet', look: !fromServer || ok ? 'on' : '' },
        ]}
        links={fromServer ? ['on', ok ? 'on' : ''] : [ok ? 'on' : '', 'on']}
      />
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{ok ? 'Passes. ' : 'Blocked. '}</b>{why}</p>
    </>
  )
}
