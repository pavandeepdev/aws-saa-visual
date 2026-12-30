import { useState } from 'react'
import { lambdaFit, patchRun } from '../logic.ts'

const SERVERS = 300
const clock = (h: number) => `0${h}:00`

/** A maintenance window: how long, and how many servers at the same time? */
export function PatchNight() {
  const [hours, setHours] = useState(3)
  const [together, setTogether] = useState(20)
  const { rounds, done, missing } = patchRun(SERVERS, together, hours)
  return (
    <>
      <p className="try">Sunday, 01:00. Patch 300 servers before the window closes.</p>
      <label className="slider"><span>Window open for {hours} hours</span><input id="patch-hours" type="range" min="2" max="6" value={hours} onChange={(e) => setHours(Number(e.target.value))} /></label>
      <label className="slider"><span>{together} servers at the same time</span><input id="patch-together" type="range" min="10" max="50" step="10" value={together} onChange={(e) => setTogether(Number(e.target.value))} /></label>
      <div>
        <div style={{ display: 'flex', height: 34, borderRadius: 6, overflow: 'hidden', width: `${(hours / 6) * 100}%`, fontWeight: 600, fontSize: 14 }}>
          <div style={{ flex: hours - 1, background: '#0a5fa5', color: '#fff', display: 'grid', placeItems: 'center' }}>Patching</div>
          <div style={{ flex: 1, background: 'var(--d-steel)' }} />
        </div>
        <div style={{ display: 'flex', justifyContent: 'space-between', width: `${(hours / 6) * 100}%`, fontSize: 14 }}>
          <span>{clock(1)}</span><span>{clock(hours + 1)}</span>
        </div>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(15, minmax(0,1fr))', gap: 4 }} role="img" aria-label={`${done} of ${SERVERS} servers are patched`}>
        {Array.from({ length: 60 }, (_, i) => <i key={i} style={{ aspectRatio: '1', borderRadius: 3, border: '2px solid #0a5fa5', background: i * 5 < done ? '#0a5fa5' : 'transparent' }} />)}
      </div>
      <p className={`result ${missing ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{missing ? `${missing} servers are not patched. ` : 'All 300 servers are patched. '}</b>
        {missing ? 'The compliance report names them. Open the window longer, or patch more at once.' : `It took ${Math.ceil(SERVERS / together)} of ${rounds} possible rounds. More servers at once means more of them restart at the same time.`}
      </p>
      <p className="note">Sample numbers: a round takes 20 minutes, one square is 5 servers. In the last hour (grey) no new round starts. AWS calls this point the cutoff.</p>
    </>
  )
}

const TIMES = [1, 5, 14, 20, 30, 45, 120, 600]
const MEMORY = [1, 4, 10, 16, 64, 256]
const say = (m: number) => (m < 60 ? `${m} ${m === 1 ? 'minute' : 'minutes'}` : `${m / 60} hours`)
const at = (m: number) => 20 + (Math.log10(m) / Math.log10(600)) * 560

/** Drill with a stopwatch, or concrete mixer? */
export function JobLab() {
  const [t, setT] = useState(3)
  const [g, setG] = useState(1)
  const minutes = TIMES[t]
  const memory = MEMORY[g]
  const fit = lambdaFit(minutes, memory)
  const width = Math.max(6, at(minutes) - 20)
  return (
    <>
      <p className="try">Make the job longer and heavier. When does the drill stop?</p>
      <label className="slider"><span>The job runs for {say(minutes)}</span><input id="job-time" type="range" min="0" max={TIMES.length - 1} value={t} onChange={(e) => setT(Number(e.target.value))} aria-valuetext={say(minutes)} /></label>
      <label className="slider"><span>It needs {memory} GB of memory</span><input id="job-memory" type="range" min="0" max={MEMORY.length - 1} value={g} onChange={(e) => setG(Number(e.target.value))} aria-valuetext={`${memory} GB`} /></label>
      <svg className="flow" viewBox="0 0 600 112" role="img" aria-label={`A job of ${say(minutes)}. In the exam Lambda stops after 15 minutes. AWS allows 30 today.`}>
        <rect x="20" y="40" width="560" height="30" rx="4" fill="var(--panel)" />
        <rect x="20" y="40" width={Math.min(width, at(15) - 20)} height="30" fill="#0a5fa5" />
        {minutes > 15 && <rect x={at(15)} y="40" width={at(minutes) - at(15)} height="30" fill="#e2483a" />}
        <path d={`M${at(15)} 26v52`} stroke="var(--ink)" strokeWidth="5" />
        <path d={`M${at(30)} 32v46`} stroke="var(--ink)" strokeWidth="3" strokeDasharray="5 4" />
        <text className="s-text" x={at(15) + 4} y="100" style={{ textAnchor: 'end', fontSize: 21 }}>Exam: 15 minutes</text>
        <text className="s-text" x={at(30) - 6} y="100" style={{ textAnchor: 'start', fontSize: 21 }}>AWS today: 30</text>
        <text className="s-text" x="20" y="28" style={{ textAnchor: 'start', fontSize: 21 }}>1 minute</text>
        <text className="s-text" x="580" y="28" style={{ textAnchor: 'end', fontSize: 21 }}>10 hours</text>
      </svg>
      <ul className="gates" aria-live="polite">
        <li className={fit === 'yes' ? 'hit ok' : 'hit bad'}>
          <span>AWS Lambda</span>
          <b>{{ yes: 'Fits. It starts at once, and there is nothing to manage.', today: 'Stopped by the timer after 15 minutes. That is the exam answer. AWS itself has allowed 30 minutes since November 2026.', time: 'Stopped by the timer after 15 minutes. The 30 minutes that AWS allows today are not enough either.', memory: 'Too heavy. Lambda has at most 10 GB of memory.' }[fit]}</b>
        </li>
        <li className={fit === 'yes' ? '' : 'hit ok'}>
          <span>AWS Batch</span>
          <b>{fit === 'yes' ? 'Would work, but starting a machine for such a small job is slow.' : 'Fits. No time limit, and you choose the size of the machine.'}</b>
        </li>
      </ul>
    </>
  )
}
