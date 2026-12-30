import { useState } from 'react'
import { openDoors, type Stolen } from '../logic.ts'

const LOOT: { key: keyof Stolen; label: string }[] = [
  { key: 'password', label: 'Password' },
  { key: 'phone', label: 'Phone' },
  { key: 'keys', label: 'Access keys' },
]

export function Doors() {
  const [stolen, setStolen] = useState<Stolen>({ password: true, phone: false, keys: false })
  const [mfa, setMfa] = useState(false)
  const open = openDoors(stolen, mfa)
  const doors = [
    { id: 'console', name: 'Console', who: 'Website for people', lock: mfa ? 'Password + device' : 'Password', open: open.console },
    { id: 'cli', name: 'CLI', who: 'Typed commands', lock: 'Access keys', open: open.cli },
    { id: 'sdk', name: 'SDK', who: 'Your app\'s code', lock: 'Access keys', open: open.sdk },
  ]
  const inside = doors.some((d) => d.open)
  return (
    <>
      <p className="try">Choose what the thief has stolen. Then turn MFA on.</p>
      <div className="choice" role="group" aria-label="The thief has">
        <span className="choice-label">The thief has</span>
        {LOOT.map((l) => (
          <button key={l.key} type="button" aria-pressed={stolen[l.key]} onClick={() => setStolen({ ...stolen, [l.key]: !stolen[l.key] })}>{l.label}</button>
        ))}
      </div>
      <label className="check"><input id="mfa-on" type="checkbox" checked={mfa} onChange={(e) => setMfa(e.target.checked)} /> MFA is on for the console</label>
      <div className="doors">
        {doors.map((d) => (
          <div key={d.id} className={d.open ? 'door open' : 'door'}>
            <div className="door-frame"><div className="door-leaf" /></div>
            <b>{d.name}</b>
            <span>{d.who}</span>
            <span>Lock: {d.lock}</span>
            <em>{d.open ? 'Thief gets in' : 'Closed'}</em>
          </div>
        ))}
      </div>
      <p className={`result ${inside ? 'bad' : 'ok'}`} aria-live="polite">
        {open.cli && mfa
          ? <><b>MFA did not help here. </b>Stolen keys use the other two doors. Delete unused keys, and use roles where you can.</>
          : open.console && mfa
            ? <><b>Both factors are gone. </b>The thief knows the password and holds the device.</>
            : inside
              ? <><b>The thief is in. </b>{open.console ? 'A password alone opens the console. Turn MFA on.' : 'Access keys work like a username and password.'}</>
              : <><b>All doors are closed. </b>{mfa && stolen.password ? 'The password is stolen, but it is not enough.' : 'The thief has nothing that opens a door.'}</>}
      </p>
    </>
  )
}
