import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { mayDelete, type Mode, type Who } from '../logic.ts'

const WHY = {
  hold: 'A legal hold has no end date. Remove the hold first.',
  compliance: 'Nobody can delete it or shorten the period, not even the root user.',
  governance: 'This user has no permission to bypass governance mode.',
  bypass: 'Governance mode has a spare key: the permission s3:BypassGovernanceRetention.',
  free: 'No retention is active and there is no hold.',
}
const PEOPLE: { who: Who; name: string; icon: string }[] = [
  { who: 'user', name: 'Normal user', icon: 'user' },
  { who: 'bypass', name: 'Admin with bypass right', icon: 'badge' },
  { who: 'root', name: 'Root user', icon: 'key' },
]

/** Three people try to destroy the same version. */
export function TimeLock() {
  const [mode, setMode] = useState<Mode>('governance')
  const [day, setDay] = useState(100)
  const [hold, setHold] = useState(false)
  const lock = { mode, daysLeft: 365 - day, hold }
  const results = PEOPLE.map((p) => ({ ...p, ...mayDelete(p.who, lock) }))
  const angle = (Math.min(day, 365) / 365) * 360
  const shut = results.every((r) => !r.ok)
  return (
    <>
      <p className="try">Everyone here may normally delete versions. Who can still destroy this one?</p>
      <Choice label="Retention for 365 days" value={mode} onChange={setMode} options={[{ value: 'none', label: 'Off' }, { value: 'governance', label: 'Governance' }, { value: 'compliance', label: 'Compliance' }]} />
      <label className="slider"><span>Day {day}{mode === 'none' ? '' : day < 365 ? `, ${365 - day} days left` : ', the period is over'}</span><input type="range" min="0" max="400" step="5" value={day} onChange={(e) => setDay(Number(e.target.value))} /></label>
      <label className="check"><input type="checkbox" checked={hold} onChange={(e) => setHold(e.target.checked)} /> A legal hold is on</label>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 14, alignItems: 'center' }}>
        <svg viewBox="0 0 200 200" role="img" aria-label={shut ? 'The vault is locked for everybody' : 'Someone can open the vault'} style={{ width: '100%', maxWidth: 220, justifySelf: 'center' }}>
          <circle className="s-ink" cx="100" cy="100" r="96" /><circle className="s-steel" cx="100" cy="100" r="84" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <circle key={a} className="s-ink" cx={100 + 72 * Math.cos((a * Math.PI) / 180)} cy={100 + 72 * Math.sin((a * Math.PI) / 180)} r="5" />)}
          <circle className="s-paper" cx="100" cy="100" r="50" />
          <path className="s-mark" d="M100 56v8M100 136v8M56 100h8M136 100h8" />
          <path className="s-cord" d="M100 100V66" transform={`rotate(${mode === 'none' ? 0 : angle} 100 100)`} style={{ strokeWidth: 7 }} />
          <circle className="s-ink" cx="100" cy="100" r="7" />
          {hold && <><rect className="s-red" x="26" y="84" width="148" height="34" rx="3" /><text className="s-text s-on-ink" x="100" y="107">Legal hold</text></>}
        </svg>
        <ul className="gates" aria-live="polite">
          {results.map((r) => (
            <li key={r.who} style={{ gridTemplateColumns: '34px minmax(0,1fr)', gap: 10, alignItems: 'center' }}>
              <svg width="32" height="32" viewBox="0 0 48 48" aria-hidden="true"><Glyph name={r.icon} /></svg>
              <span><strong>{r.name}: {r.ok ? 'can delete' : 'refused'}</strong></span>
            </li>
          ))}
        </ul>
      </div>
      <p className={`result ${shut ? 'ok' : 'bad'}`} aria-live="polite"><b>{shut ? 'The record is safe from everybody. ' : 'Somebody can destroy the record. '}</b>{WHY[shut ? results[2].why : results.find((r) => r.ok)!.why]}</p>
    </>
  )
}
