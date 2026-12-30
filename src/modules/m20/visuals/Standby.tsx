import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { oneServer, type Failure, type Luggage, type Rescue } from '../logic.ts'

const ITEMS: { id: Luggage; icon: string; label: string }[] = [
  { id: 'id', icon: 'badge', label: 'Instance ID' },
  { id: 'private', icon: 'signpost', label: 'Private IP' },
  { id: 'elastic', icon: 'globe', label: 'Elastic IP' },
  { id: 'disk', icon: 'disk', label: 'EBS data' },
  { id: 'memory', icon: 'cache', label: 'Memory' },
]

function story(rescue: Rescue, failure: Failure) {
  if (rescue === 'recovery') return failure === 'zone'
    ? 'Instance recovery moves the server to other hardware in the same AZ. That AZ is gone.'
    : 'It is the same instance on other hardware. Only what was in memory is lost.'
  if (rescue === 'group') return 'A new server starts from the image, and its script attaches the Elastic IP. The old disk does not come along. Good for servers without data.'
  if (rescue === 'disk') return failure === 'zone'
    ? 'The new disk is made from the last snapshot. Changes after that snapshot are lost, so take snapshots often.'
    : 'Hooks take a snapshot of the old disk and make a new disk from it for the new server.'
  return 'The spare is ready, so this is the fastest way. But it has its own disk, and if it runs all day you pay for two servers.'
}

export function WhatStays() {
  const [failure, setFailure] = useState<Failure>('host')
  const [rescue, setRescue] = useState<Rescue>('recovery')
  const { works, kept, servers } = oneServer(rescue, failure)
  return (
    <>
      <p className="try">The only server fails. Choose a rescue and see what comes along. Then let the whole AZ fail.</p>
      <Choice label="What fails" value={failure} onChange={setFailure} options={[{ value: 'host', label: 'The hardware below the server' }, { value: 'zone', label: 'The whole AZ' }]} />
      <Choice label="Rescue" value={rescue} onChange={setRescue} options={[{ value: 'recovery', label: 'Instance recovery' }, { value: 'group', label: 'Group of one' }, { value: 'disk', label: 'Group of one, with disk hooks' }, { value: 'spare', label: 'Spare and Lambda' }]} />
      <svg className="flow" viewBox="0 0 480 104" role="img" aria-label={`Comes along: ${kept.join(', ') || 'nothing'}`}>
        {ITEMS.map((it, i) => {
          const cx = 48 + i * 96
          const on = kept.includes(it.id)
          return (
            <g key={it.id} className={`flow-node ${on ? 'on' : 'off'}`}>
              <rect style={{ fill: 'var(--d-paper)' }} x={cx - 34} y="6" width="68" height="62" rx="8" />
              <Glyph name={it.icon} x={cx - 22} y={15} size={44} />
              {!on && <path className="cross" d={`M${cx - 26} 13l52 48m0-48l-52 48`} />}
              <text x={cx} y="92" style={{ fontSize: 16 }}>{it.label}</text>
            </g>
          )
        })}
      </svg>
      <p className={`result ${works ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{works ? 'Back in minutes. ' : 'Stays down. '}</b>{story(rescue, failure)}
      </p>
      <p className="note">You pay for {servers === 2 ? 'two servers, or one and a stopped spare' : 'one server'}.</p>
    </>
  )
}
