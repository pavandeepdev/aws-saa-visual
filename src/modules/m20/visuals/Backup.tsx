import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { canDelete, saves, type Incident, type LockMode, type Shield, type Who } from '../logic.ts'

export function VaultLab() {
  const [mode, setMode] = useState<LockMode>('governance')
  const [who, setWho] = useState<Who>('admin')
  const [grace, setGrace] = useState(true)
  const { ok, why } = canDelete(mode, who, grace)
  return (
    <>
      <p className="try">Someone wants to delete a backup before its time. Find the setting that stops everybody.</p>
      <Choice label="Vault Lock" value={mode} onChange={setMode} options={[{ value: 'none', label: 'Off' }, { value: 'governance', label: 'Governance' }, { value: 'compliance', label: 'Compliance' }]} />
      <Choice label="Who tries" value={who} onChange={setWho} options={[{ value: 'user', label: 'User without permission' }, { value: 'admin', label: 'Administrator' }, { value: 'root', label: 'Root user' }]} />
      <label className="check"><input id="vault-grace" type="checkbox" checked={grace} disabled={mode !== 'compliance'} onChange={(e) => setGrace(e.target.checked)} /> The grace time of 72 hours or more is over</label>
      <svg className="flow" viewBox="0 0 600 190" role="img" aria-label={ok ? 'The safe opens' : 'The safe stays closed'}>
        <Glyph name={who === 'root' ? 'key' : 'user'} x={90} y={56} size={84} />
        <g className={`flow-edge ${ok ? 'on' : 'off'}`}><path d="M196 98H330m-12-10l12 10-12 10" />{!ok && <path className="cross" d="M248 82l32 32m0-32l-32 32" />}</g>
        <rect className="s-ink" x="370" y="14" width="160" height="156" rx="8" />
        <rect className="s-steel" x="382" y="26" width="136" height="132" />
        {ok ? (
          <g><path className="s-ink" d="M394 38h112v108H394z" /><Glyph name="disk" x={426} y={66} size={52} /><path className="s-shirt" d="M382 26l-44 18v112l44 2z" /></g>
        ) : (
          <g><path className="s-shirt" d="M382 26h136v132H382z" /><circle className="s-paper s-edge" cx="450" cy="92" r="40" />
            {mode === 'none' ? <Glyph name="lock" x={426} y={66} size={48} /> : <Glyph name="clock" x={420} y={62} size={60} />}</g>
        )}
      </svg>
      <p className={`result ${ok ? 'bad' : 'ok'}`} aria-live="polite"><b>{ok ? 'The backup can be deleted. ' : 'The backup is safe. '}</b>{why}</p>
    </>
  )
}

const SHIELDS: { id: Shield; label: string }[] = [
  { id: 'local', label: 'Backup in the same account and Region' },
  { id: 'region', label: 'Copy in another Region' },
  { id: 'account', label: 'Copy in another account' },
  { id: 'lock', label: 'Compliance lock on the vault' },
]
const INCIDENTS: { id: Incident; name: string }[] = [
  { id: 'mistake', name: 'Somebody deletes a table by mistake' },
  { id: 'region', name: 'The whole Region fails' },
  { id: 'hacked', name: 'An attacker takes over the account and deletes everything' },
]

export function ShieldLab() {
  const [on, setOn] = useState<Shield[]>(['local'])
  const lines = INCIDENTS.map((i) => ({ ...i, ...saves(on, i.id) }))
  const good = lines.filter((l) => l.ok).length
  return (
    <>
      <p className="try">Three bad days are coming. Switch on as few protections as you need to survive all three.</p>
      {SHIELDS.map((s) => (
        <label key={s.id} className="check"><input id={`shield-${s.id}`} type="checkbox" checked={on.includes(s.id)} onChange={(e) => setOn(e.target.checked ? [...on, s.id] : on.filter((x) => x !== s.id))} /> {s.label}</label>
      ))}
      <ul className="gates" aria-live="polite">
        {lines.map((l) => <li key={l.id} className={`hit ${l.ok ? 'ok' : 'bad'}`}><b>{l.name}: {l.ok ? 'saved' : 'lost'}</b><span>{l.why}</span></li>)}
      </ul>
      <p className={`result ${good === 3 ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{good} of 3 survived. </b>
        {good === 3 ? 'Distance protects against accidents, a lock or a second account protects against people.' : 'Each kind of accident needs its own kind of protection.'}
      </p>
    </>
  )
}
