import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { clockCheck, QUESTIONS, timePlan } from '../logic.ts'

const TIMES = [{ value: '130', label: '130 minutes' }, { value: '160', label: '160 with extra time' }]
const say = (m: number) => {
  const s = Math.round((m * 60) / 5) * 5
  return s < 60 ? `${s} seconds` : `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')} minutes`
}

/** Plan both rounds before the exam. The result is a small table to learn by heart. */
export function TimePlanner() {
  const [total, setTotal] = useState('130')
  const [pace, setPace] = useState(1.5)
  const [flags, setFlags] = useState(15)
  const t = Number(total)
  const p = timePlan(t, pace, flags)
  const enough = p.late === 0
  return (
    <>
      <p className="try">Make your own plan. How much time is left for the hard ones?</p>
      <Choice label="Your exam" value={total} onChange={setTotal} options={TIMES} />
      <label className="slider"><span>First round: {say(pace)} per question</span><input id="plan-pace" type="range" min="1" max="2.5" step="0.25" value={pace} onChange={(e) => setPace(Number(e.target.value))} /></label>
      <label className="slider"><span>You flag {flags} questions</span><input id="plan-flags" type="range" min="0" max="30" value={flags} onChange={(e) => setFlags(Number(e.target.value))} /></label>
      <div style={{ display: 'flex', height: 46, borderRadius: 6, overflow: 'hidden', fontWeight: 600, fontSize: 14 }} role="img" aria-label={`First round ${Math.round(p.first)} minutes, second round ${Math.round(p.rest)} minutes`}>
        <div style={{ flex: p.first, background: enough ? '#0a5fa5' : '#b81f14', color: '#fff', display: 'grid', placeItems: 'center', textAlign: 'center' }}>Round 1</div>
        {p.rest > 0 && <div style={{ flex: p.rest, background: 'var(--orange)', color: 'var(--orange-ink)', display: 'grid', placeItems: 'center', overflow: 'hidden' }}>{p.rest > 20 ? 'Round 2' : ''}</div>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8 }}>
        {p.marks.map((m) => (
          <div key={m.q} className={`group${m.left >= 0 ? ' in' : ''}`} style={{ textAlign: 'center', padding: 8 }}>
            <small>After {m.q}</small>
            <b style={{ font: '600 26px/1 var(--head)', color: m.left < 0 ? 'var(--bad)' : undefined }}>{Math.max(0, m.left)}</b>
            <small>min left</small>
          </div>
        ))}
      </div>
      <p className={`result ${enough && (flags === 0 || p.each >= 1) ? 'ok' : 'bad'}`} aria-live="polite">
        {!enough
          ? <><b>The time ends at question {p.reached}. </b>{QUESTIONS - p.reached} questions stay without an answer. Go faster in the first round.</>
          : flags === 0
            ? <><b>{Math.round(p.rest)} minutes are left. </b>Use them to read your answers once more.</>
            : <><b>{say(p.each)} for each flagged question. </b>{p.each >= 2 ? 'A calm second round.' : p.each >= 1 ? 'Enough, if you go straight to the deciding words.' : 'That is not much. Flag fewer, or be quicker in the first round.'}</>}
      </p>
      <p className="note">The clock in the exam shows the time that is left. Learn your four numbers, then you need no arithmetic on the day.</p>
    </>
  )
}

/** In the middle of the exam: are you early or late? */
export function ClockCheck() {
  const [total, setTotal] = useState('130')
  const t = Number(total)
  const [done, setDone] = useState(25)
  const [left, setLeft] = useState(70)
  const now = Math.min(left, t)
  const { ahead, each } = clockCheck(done, now, t)
  const x = (q: number) => 60 + (q / QUESTIONS) * 520
  const y = (m: number) => 206 - (m / t) * 186
  return (
    <>
      <p className="try">You look at the clock. Are you early or late?</p>
      <Choice label="Your exam" value={total} onChange={setTotal} options={TIMES} />
      <label className="slider"><span>{done} questions are done</span><input id="pace-done" type="range" min="0" max="65" value={done} onChange={(e) => setDone(Number(e.target.value))} /></label>
      <label className="slider"><span>{now} minutes are left</span><input id="pace-left" type="range" min="0" max={t} value={now} onChange={(e) => setLeft(Number(e.target.value))} /></label>
      <svg className="flow" viewBox="0 0 600 258" role="img" aria-label={`You are ${Math.abs(ahead)} minutes ${ahead < 0 ? 'late' : 'early'}`}>
        <path d={`M${x(0)} ${y(t)}L${x(65)} ${y(0)}H${x(0)}z`} fill="#e2483a" opacity="0.16" />
        <path d={`M${x(0)} ${y(t)}H${x(65)}V${y(0)}z`} fill="#1f6fae" opacity="0.2" />
        <path d={`M${x(0)} ${y(t)}L${x(65)} ${y(0)}`} stroke="var(--ink)" strokeWidth="3" strokeDasharray="8 5" />
        <path d="M60 14v192h524" fill="none" stroke="var(--ink)" strokeWidth="3" />
        <text className="s-text" x="450" y="60" style={{ fontSize: 21 }}>Early</text>
        <text className="s-text" x="170" y="180" style={{ fontSize: 21 }}>Late</text>
        <path d={`M${x(done)} ${y(now)}V206M${x(done)} ${y(now)}H60`} stroke="var(--orange-text)" strokeWidth="2" strokeDasharray="4 4" />
        <circle cx={x(done)} cy={y(now)} r="11" fill="var(--orange)" stroke="var(--ink)" strokeWidth="3" />
        {[0, 33, 65].map((q) => <text key={q} className="s-text" x={x(q)} y="228" style={{ fontSize: 21 }}>{q}</text>)}
        {[t, t / 2, 0].map((m) => <text key={m} className="s-text" x="50" y={y(m) + 6} style={{ textAnchor: 'end', fontSize: 21 }}>{m}</text>)}
        <text className="s-text" x="450" y="251" style={{ fontSize: 21 }}>Questions done</text>
      </svg>
      <p className={`result ${ahead < -5 ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{done === QUESTIONS ? `All answered, ${now} minutes left. ` : Math.abs(ahead) <= 2 ? 'Right on time. ' : `${Math.abs(ahead)} minutes ${ahead < 0 ? 'late' : 'early'}. `}</b>
        {done === QUESTIONS
          ? 'Open the flagged questions now.'
          : now === 0
            ? 'The time is over. Open questions count as wrong.'
            : each < 1
              ? `Only ${say(each)} for each open question. Stop reading everything. Give every question an answer first.`
              : ahead < -5
                ? `${say(each)} for each open question. Read the last sentence first, choose, flag, go on.`
                : `About ${say(each)} for each open question. Keep this rhythm.`}
      </p>
    </>
  )
}
