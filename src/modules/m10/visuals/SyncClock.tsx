import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { nextRun, type Schedule } from '../logic.ts'

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
const SAVED = 9.5
const RUNS: Record<Schedule, number[]> = { hourly: Array.from({ length: 168 }, (_, i) => i), daily: DAYS.map((_, i) => i * 24 + 2), weekly: [146] }
const at = (h: number) => `${DAYS[Math.floor(h / 24)]} ${String(Math.floor(h % 24)).padStart(2, '0')}:${h % 1 ? '30' : '00'}`
const px = (h: number) => 12 + (h / 168) * 576

/** A file changes on Monday morning. The mover comes when the schedule says so. */
export function SyncClock() {
  const [plan, setPlan] = useState<Schedule>('daily')
  const [now, setNow] = useState(12)
  const run = nextRun(plan, SAVED)
  const saved = now >= SAVED
  const copied = now >= run
  const wait = run - SAVED
  return (
    <>
      <p className="try">Someone changes a file on Monday at 09:30. When does the copy in AWS follow?</p>
      <Choice label="The task runs" value={plan} onChange={setPlan} options={[{ value: 'hourly', label: 'Every hour' }, { value: 'daily', label: 'Daily at 02:00' }, { value: 'weekly', label: 'Sunday at 02:00' }]} />
      <label className="slider"><span>Now: {at(now)}</span><input type="range" min="0" max="167" value={now} onChange={(e) => setNow(Number(e.target.value))} /></label>
      <svg className="role-art" viewBox="0 0 600 250" role="img" aria-label={copied ? 'Both sides have the new file' : 'The copy in AWS is older'}>
        <Glyph name="building" x={30} y={8} size={96} /><Glyph name="bucket" x={466} y={12} size={92} />
        <Glyph name="truck" x={copied ? 330 : 176} y={38} size={72} />
        <path className={`s-arrow${copied ? ' on' : ''}`} d="M140 118h314m-14-10l14 10-14 10" />
        <rect className={saved ? 's-orange' : 's-steel'} x="28" y="114" width="100" height="30" rx="4" /><text className={`s-text ${saved ? 's-on-orange' : 's-on-paper'}`} style={{ fontSize: 20 }} x="78" y="136">{saved ? 'New file' : 'Old file'}</text>
        <rect className={copied ? 's-orange' : 's-steel'} x="462" y="114" width="100" height="30" rx="4" /><text className={`s-text ${copied ? 's-on-orange' : 's-on-paper'}`} style={{ fontSize: 20 }} x="512" y="136">{copied ? 'New file' : 'Old file'}</text>
        <rect className="s-paper s-edge" x="12" y="176" width="576" height="36" />
        {DAYS.map((d, i) => <g key={d}>{i > 0 && <path className="s-line" d={`M${px(i * 24)} 176v36`} />}<text className="s-text" style={{ fontSize: 20 }} x={px(i * 24 + 12)} y="236">{d}</text></g>)}
        {RUNS[plan].map((h) => <rect key={h} className="s-shirt" x={px(h) - (plan === 'hourly' ? 0.8 : 3)} y={plan === 'hourly' ? 196 : 180} width={plan === 'hourly' ? 1.6 : 6} height={plan === 'hourly' ? 14 : 28} />)}
        <path className="s-orange" d={`M${px(SAVED)} 194l-9-16h18z`} />
        <path className="s-red" d={`M${px(now) - 2} 166h4v52h-4z`} />
      </svg>
      <p className="note">Orange: the change. Blue: runs of the task. Red: now.</p>
      <p className={`result ${copied ? 'ok' : saved ? 'bad' : ''}`} aria-live="polite">
        {!saved && <><b>Nothing has changed yet. </b>Both sides are equal.</>}
        {saved && !copied && <><b>AWS still has the old file. </b>The next run is on {at(run)}. If the office burned down now, the change would be lost.</>}
        {copied && <><b>Copied on {at(run)}, after {wait < 24 ? (wait === 0.5 ? 'half an hour' : `${wait} hours`) : `${(wait / 24).toFixed(1)} days`}. </b>{plan === 'hourly' ? 'One hour is the shortest schedule. DataSync is never live.' : 'Permissions, owner and time stamps came along.'}</>}
      </p>
    </>
  )
}
