import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { logLines } from '../logic.ts'

/** Log lines per hour, with and without the loop. */
export function Loop() {
  const [to, setTo] = useState<'same' | 'other'>('same')
  const [hour, setHour] = useState(0)
  const loop = to === 'same'
  const all = logLines(9, 100, loop)
  return (
    <>
      <p className="try">100 visits an hour, never more. Let the hours pass.</p>
      <Choice label="Write the logs into" value={to} onChange={(v) => { setTo(v); setHour(0) }} options={[{ value: 'same', label: 'The same bucket' }, { value: 'other', label: 'Another bucket' }]} />
      <div className="bars" style={{ gridTemplateColumns: 'repeat(10, minmax(0,1fr))' }} role="img" aria-label={`Hour ${hour + 1}: ${all[hour]} new log lines`}>
        {all.map((n, i) => (
          <div className="bar" key={i}>
            {i <= hour && <><div className="bar-short" style={{ height: `${((n - 100) / 1000) * 100}%` }} /><div className="bar-used" style={{ height: '10%' }} /></>}
            <span>{i + 1}</span>
          </div>
        ))}
      </div>
      <div className="row-buttons">
        <button type="button" className="primary" disabled={hour === 9} onClick={() => setHour(hour + 1)}>One hour later</button>
        <button type="button" onClick={() => setHour(0)}>Start again</button>
      </div>
      <p className={`result ${loop ? (hour ? 'bad' : '') : 'ok'}`} aria-live="polite">
        <b>Hour {hour + 1}: {all[hour].toLocaleString('en')} new log lines. </b>
        {loop ? (hour ? 'Blue: your visitors. Red: logs about logs. Every delivered log is a new request to the same bucket.' : 'So far only the visits are recorded.') : 'The log bucket is not watched, so nothing feeds back.'}
      </p>
      <p className="note">Simplified sample: each log line causes one more line an hour later. A real loop has other numbers, but it never stops either.</p>
    </>
  )
}
