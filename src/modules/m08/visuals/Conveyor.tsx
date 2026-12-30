import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'

interface Stage { from: number; name: string; wait: string }
const JOBS = {
  reports: {
    label: 'Reports',
    need: 'Read often for 60 days. Then a wait of 6 hours is fine. Delete after 2 years.',
    max: 800,
    stages: [{ from: 0, name: 'Standard', wait: 'Opens at once.' }, { from: 60, name: 'Glacier Flexible', wait: 'Standard retrieval: 3 to 5 hours.' }, { from: 730, name: 'Deleted', wait: 'The expiration action removed it.' }],
  },
  thumbs: {
    label: 'Thumbnails',
    need: 'Easy to create again. Must open at once. Not needed after 60 days.',
    max: 100,
    stages: [{ from: 0, name: 'One Zone-IA', wait: 'Opens at once. One building is enough, because you can make it again.' }, { from: 60, name: 'Deleted', wait: 'The expiration action removed it. No transition was needed.' }],
  },
  deleted: {
    label: 'Deleted files',
    need: 'Recover at once for 30 days, and within 48 hours for up to a year.',
    max: 400,
    stages: [{ from: 0, name: 'Standard-IA', wait: 'The old version is behind a delete marker and opens at once.' }, { from: 30, name: 'Deep Archive', wait: 'The old version comes back within 12 to 48 hours.' }, { from: 365, name: 'Deleted', wait: 'The rule removed the noncurrent version for good.' }],
  },
} satisfies Record<string, { label: string; need: string; max: number; stages: Stage[] }>
type Job = keyof typeof JOBS

/** Three exam scenarios on one belt. */
export function Conveyor() {
  const [job, setJob] = useState<Job>('reports')
  const [day, setDay] = useState(0)
  const { need, max, stages } = JOBS[job]
  const at = stages.findLastIndex((s) => day >= s.from)
  const gone = stages[at].name === 'Deleted'
  const width = 580 / stages.length
  const inStage = (day - stages[at].from) / ((stages[at + 1]?.from ?? max) - stages[at].from)
  const x = 10 + at * width + 20 + inStage * (width - 90)
  return (
    <>
      <p className="try">Let the object grow older and watch the rule work.</p>
      <Choice label="What you store" value={job} onChange={(j) => { setJob(j); setDay(0) }} options={(Object.keys(JOBS) as Job[]).map((j) => ({ value: j, label: JOBS[j].label }))} />
      <p><b>Need: </b>{need}</p>
      <svg className="role-art" viewBox="0 0 600 190" role="img" aria-label={`Day ${day}: ${stages[at].name}`}>
        {stages.map((s, i) => (
          <g key={s.name}>
            <rect className={i === at ? 's-orange' : 's-room'} x={14 + i * width} y="6" width={width - 8} height="54" rx="4" />
            <text className={`s-text${i === at ? ' s-on-orange' : ''}`} x={10 + (i + 0.5) * width} y="29">{s.name}</text>
            <text className={`s-text s-small${i === at ? ' s-on-orange' : ''}`} x={10 + (i + 0.5) * width} y="50">day {s.from}</text>
          </g>
        ))}
        <rect className="s-ink" x="10" y="146" width={580 - width} height="14" rx="7" />
        {Array.from({ length: 12 }, (_, i) => 30 + i * 46).filter((c) => c < 580 - width).map((c) => <circle key={c} className="s-steel" cx={c} cy="153" r="5" />)}
        <path className="s-steel" d={`M${600 - width + 10} 108h${width - 40}l-12 76H${600 - width + 22}z`} />
        {[-30, 0, 30].map((d) => <rect key={d} className="s-ink" x={600 - width / 2 + d - 2} y="122" width="4" height="46" />)}
        {!gone && <Glyph name="box" x={x} y={92} size={54} />}
        {gone && <Glyph name="box" x={600 - width / 2 - 30} y={78} size={36} />}
      </svg>
      <label className="slider"><span>{job === 'deleted' ? 'Days since the file was deleted' : 'Age in days'}: {day}</span><input type="range" min="0" max={max} step="5" value={day} onChange={(e) => setDay(Number(e.target.value))} /></label>
      <p className={`result ${gone ? '' : 'ok'}`} aria-live="polite"><b>{stages[at].name}. </b>{stages[at].wait}</p>
    </>
  )
}
