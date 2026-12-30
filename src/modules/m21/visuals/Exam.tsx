import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { DOMAINS, expectedRight, guessChance, totalPercent } from '../logic.ts'

/** 65 squares: what guessing is worth when nothing is taken away for a wrong answer. */
export function ScoreLab() {
  const [sure, setSure] = useState(38)
  const [out, setOut] = useState(1)
  const [guess, setGuess] = useState<'no' | 'yes'>('no')
  const open = 65 - sure
  const right = expectedRight(sure, out, guess === 'yes')
  return (
    <>
      <p className="try">You know some answers and doubt the others. Leave them empty, or guess?</p>
      <label className="slider"><span>You are sure of {sure} answers</span><input id="score-sure" type="range" min="20" max="60" value={sure} onChange={(e) => setSure(Number(e.target.value))} /></label>
      <label className="slider"><span>In the others you can rule out {out} of 4 options</span><input id="score-out" type="range" min="0" max="2" value={out} onChange={(e) => setOut(Number(e.target.value))} /></label>
      <Choice label={`The other ${open}`} value={guess} onChange={setGuess} options={[{ value: 'no', label: 'Leave empty' }, { value: 'yes', label: 'Guess' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(13, minmax(0,1fr))', gap: 5 }} role="img" aria-label={`${right} of 65 right`}>
        {Array.from({ length: 65 }, (_, i) => <i key={i} style={{ height: 24, borderRadius: 3, border: '2px solid', borderColor: i < sure ? '#0a5fa5' : i < right ? 'var(--orange)' : 'var(--d-steel)', background: i < sure ? '#0a5fa5' : i < right ? 'var(--orange)' : 'transparent' }} />)}
      </div>
      <p className={`result ${guess === 'yes' ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{guess === 'yes' ? `About ${right} right. ` : `${right} right, ${open} given away. `}</b>
        {guess === 'yes' ? `Each guess has a chance of ${Math.round(guessChance(4, 1, out) * 100)}%, which adds about ${right - sure} answers (orange). A wrong one costs nothing.` : 'An empty answer counts as wrong. It is the only sure way to lose the point.'}
      </p>
      <p className="note">An average for questions with four options. In reality only 50 of the 65 count, and AWS does not publish how it turns answers into points.</p>
    </>
  )
}

const START = [80, 70, 80, 40]
const SHORT = ['Secure', 'Resilient', 'Perform', 'Cost']

/** Four domains with different weight. A strong one makes up for a weak one. */
export function DomainMix() {
  const [each, setEach] = useState(START)
  const total = totalPercent(each)
  const lift = DOMAINS.map((d, i) => ({ name: d.name, gain: (d.weight * (100 - each[i])) / 100 })).sort((a, b) => b.gain - a.gain)[0]
  return (
    <>
      <p className="try">How good are you in each domain? Wide columns count more.</p>
      <div style={{ display: 'flex', gap: 4, height: 150, alignItems: 'flex-end', borderBottom: '3px solid var(--ink)' }} role="img" aria-label={DOMAINS.map((d, i) => `${d.name}: weight ${d.weight}, ${each[i]} percent right`).join('. ')}>
        {DOMAINS.map((d, i) => (
          <div key={d.id} style={{ flex: d.weight, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', background: 'var(--panel)' }}>
            <div style={{ height: `${each[i]}%`, background: each[i] >= 70 ? '#1f6fae' : '#e2483a', transition: 'height 0.2s' }} />
          </div>
        ))}
      </div>
      <div style={{ display: 'flex', gap: 4, fontSize: 14, fontWeight: 600, textAlign: 'center', marginTop: -10 }} aria-hidden="true">
        {DOMAINS.map((d, i) => <span key={d.id} style={{ flex: d.weight }}>{SHORT[i]}</span>)}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: '6px 20px', alignItems: 'end' }}>
        {DOMAINS.map((d, i) => (
          <label key={d.id} className="slider"><span>{d.name}, {d.weight}%: {each[i]}% right</span><input id={`domain-${d.id}`} type="range" min="0" max="100" step="10" value={each[i]} onChange={(e) => setEach(each.map((v, j) => (j === i ? Number(e.target.value) : v)))} /></label>
        ))}
      </div>
      <p className={`result ${total >= 75 ? 'ok' : total >= 70 ? '' : 'bad'}`} aria-live="polite">
        <b>{total}% right over all. </b>
        {total >= 75 ? 'Probably enough, but nobody outside AWS can promise it. Only the total counts.' : total >= 70 ? 'Close to the line. Too close to feel safe.' : 'Probably not enough yet.'}
        {lift.gain > 0 && ` Learning pays off most in: ${lift.name}.`}
      </p>
      <p className="note">720 points are not exactly 72%. AWS scales the score, so aim for 80% in practice.</p>
    </>
  )
}

type Strip = { t: string; key?: string }
const HUNTS: { name: string; strips: Strip[]; answer: string; why: string }[] = [
  {
    name: 'Old pictures',
    strips: [
      { t: 'A photo agency' }, { t: 'with 40 employees' }, { t: 'keeps 2 million pictures in Amazon S3.' },
      { t: 'They are opened often in the first month and almost never after that.', key: 'After a month the pictures can move to a cold storage class.' },
      { t: 'If somebody needs an old one, it must open at once.', key: 'Rules out classes that need minutes or hours.' },
      { t: 'The agency was founded in 1998' },
      { t: 'and wants to pay as little as possible.', key: 'Of all classes that fit, take the cheapest.' },
    ],
    answer: 'Lifecycle rule to S3 Glacier Instant Retrieval',
    why: 'Cold, but ready in milliseconds.',
  },
  {
    name: 'Lost orders',
    strips: [
      { t: 'A travel company' }, { t: 'has offices in Lisbon and Porto.' }, { t: 'Its booking system runs on EC2 and writes orders into a database.' },
      { t: 'On Mondays the database is overloaded.', key: 'A peak. Something must hold the orders until there is time.' },
      { t: 'No order may be lost,', key: 'The place in between must store them safely.' },
      { t: 'and the staff speak four languages.' },
      { t: 'The team wants as little operational work as possible.', key: 'Rules out your own message servers.' },
    ],
    answer: 'Amazon SQS queue in front of the database',
    why: 'It keeps every order until a worker takes it, and AWS runs it.',
  },
  {
    name: 'Shared files',
    strips: [
      { t: 'A hospital' }, { t: 'runs a web application on EC2 behind a load balancer.' },
      { t: 'All Linux servers read and write the same files at the same time.', key: 'A shared file system. EBS belongs to one server.' },
      { t: 'The files are named by date.' },
      { t: 'The space needed grows without a plan,', key: 'It must grow by itself.' },
      { t: 'the servers are two years old,' },
      { t: 'and the application must not be changed.', key: 'It must still look like a folder. S3 would need new code.' },
    ],
    answer: 'Amazon EFS',
    why: 'A folder for many Linux servers that grows and shrinks by itself.',
  },
  {
    name: 'Far readers',
    strips: [
      { t: 'A news site' }, { t: 'with 30 journalists' },
      { t: 'has readers on five continents, and far away the pages load slowly.', key: 'The distance is the problem.' },
      { t: 'An article changes about once a day.', key: 'Copies stay correct for hours, so a cache works.' },
      { t: 'The logo is new.' },
      { t: 'The servers must stay in Frankfurt.', key: 'Rules out a second Region.' },
      { t: 'The company wants the change with the least effort.', key: 'Something in front, nothing new behind.' },
    ],
    answer: 'Amazon CloudFront in front of the site',
    why: 'Copies wait close to every reader, and the servers stay where they are.',
  },
]

/** Mark the phrases that decide the answer. */
export function WordHunt() {
  const [n, setN] = useState('0')
  const [picked, setPicked] = useState<number[]>([])
  const [checked, setChecked] = useState(false)
  const hunt = HUNTS[Number(n)]
  const keys = hunt.strips.flatMap((s, i) => (s.key ? [i] : []))
  const found = keys.filter((i) => picked.includes(i)).length
  const wrong = picked.filter((i) => !hunt.strips[i].key).length
  const reset = (v: string) => { setN(v); setPicked([]); setChecked(false) }
  const look = (i: number) => {
    const key = Boolean(hunt.strips[i].key)
    const on = picked.includes(i)
    if (!checked) return on ? { background: 'var(--orange)', color: 'var(--orange-ink)', borderColor: 'var(--orange)' } : {}
    if (key) return on ? { background: '#0a5fa5', color: '#fff', borderColor: '#0a5fa5' } : { borderColor: 'var(--orange)', borderWidth: 3, borderStyle: 'dashed' }
    return on ? { background: '#b81f14', color: '#fff', borderColor: '#b81f14' } : { borderColor: 'transparent', color: 'var(--soft)' }
  }
  return (
    <>
      <p className="try">Mark the {keys.length} strips that decide the answer. Leave the decoration.</p>
      <Choice label="Question" value={n} onChange={reset} options={HUNTS.map((h, i) => ({ value: String(i), label: h.name }))} />
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
        {hunt.strips.map((s, i) => (
          <button key={s.t} type="button" disabled={checked} aria-pressed={picked.includes(i)} style={{ justifyContent: 'flex-start', textAlign: 'left', fontWeight: 500, opacity: 1, padding: '6px 10px', ...look(i) }} onClick={() => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])}>{s.t}</button>
        ))}
      </div>
      {!checked && <div className="row-buttons"><button type="button" className="primary" disabled={!picked.length} onClick={() => setChecked(true)}>Check my marks</button></div>}
      {checked && (
        <>
          <p className={`result ${found === keys.length && !wrong ? 'ok' : 'bad'}`} aria-live="polite"><b>{found} of {keys.length} found{wrong ? `, ${wrong} marked for nothing` : ''}. </b>{keys.length - found === 1 ? 'You missed the one with the orange frame.' : found < keys.length ? 'You missed the ones with an orange frame.' : wrong ? 'The red ones do not change the answer.' : 'Exactly the ones that count.'}</p>
          <ul className="gates">{keys.map((i) => <li key={i}><strong>{hunt.strips[i].t.replace(/,$/, '')}</strong><b>{hunt.strips[i].key}</b></li>)}</ul>
          <p className="result"><b>So the answer is: {hunt.answer}. </b>{hunt.why}</p>
          <div className="row-buttons"><button type="button" className="primary" onClick={() => reset(String((Number(n) + 1) % HUNTS.length))}>Next question</button></div>
        </>
      )}
    </>
  )
}

const CASES: { name: string; text: string; needs: { id: string; label: string }[]; options: { text: string; breaks: string | null; why: string }[] }[] = [
  {
    name: 'The Friday sale',
    text: 'Every Friday at midnight, thousands of visitors arrive at a web shop for a sale. The shop must stay fast from the first minute, must not pay for idle servers during the week, and nobody wants to do anything by hand.',
    needs: [{ id: 'fast', label: 'Fast from the first minute' }, { id: 'idle', label: 'No idle servers' }, { id: 'hand', label: 'Nothing by hand' }],
    options: [
      { text: 'Keep enough servers running all week', breaks: 'idle', why: 'Six days a week, most of them would wait for nothing.' },
      { text: 'An engineer adds servers every Friday evening', breaks: 'hand', why: 'It works, until the engineer is on holiday.' },
      { text: 'Auto Scaling with a scheduled action before midnight', breaks: null, why: 'The servers are ready in time, leave after the sale, and nobody does anything.' },
      { text: 'Auto Scaling that starts servers at 80% CPU', breaks: 'fast', why: 'New servers arrive minutes after the crowd.' },
    ],
  },
  {
    name: 'The password',
    text: 'An application on EC2 needs the password of an RDS database. The password must not stand in the code or on the server, it must change by itself every 30 days, and the team wants the least work.',
    needs: [{ id: 'code', label: 'Not in code or on the server' }, { id: 'rotate', label: 'Changes by itself' }, { id: 'work', label: 'Least work' }],
    options: [
      { text: 'Write it into the user data of the instance', breaks: 'code', why: 'Everybody who can log in to the server can read the user data.' },
      { text: 'Secrets Manager with rotation for RDS', breaks: null, why: 'Stored, encrypted and changed by the service itself.' },
      { text: 'Parameter Store as a SecureString', breaks: 'rotate', why: 'Safe and cheap, but the value never changes by itself.' },
      { text: 'Parameter Store plus your own Lambda function for the change', breaks: 'work', why: 'It meets the first two needs, but you write and maintain the code.' },
    ],
  },
  {
    name: 'The audit logs',
    text: 'A bank must keep audit logs for seven years. Nobody may delete them, not even an administrator. They are read about once a year, a day of waiting is fine, and the bank wants the lowest cost.',
    needs: [{ id: 'lock', label: 'Nobody can delete' }, { id: 'cheap', label: 'Lowest cost' }],
    options: [
      { text: 'S3 Object Lock in compliance mode, class Glacier Deep Archive', breaks: null, why: 'The lock holds for everybody, and it is the cheapest class.' },
      { text: 'S3 Versioning, class Glacier Deep Archive', breaks: 'lock', why: 'An administrator can still delete the versions.' },
      { text: 'S3 Object Lock in governance mode, class Glacier Deep Archive', breaks: 'lock', why: 'People with a special permission can remove this lock.' },
      { text: 'S3 Object Lock in compliance mode, class S3 Standard', breaks: 'cheap', why: 'The right lock, but far too expensive for files that are read once a year.' },
    ],
  },
]

/** Go from door to door and nail the wrong ones shut. */
export function CrossOut() {
  const [n, setN] = useState('0')
  const [answers, setAnswers] = useState<(string | null)[]>([])
  const c = CASES[Number(n)]
  const now = c.options[answers.length]
  const last = answers.length ? c.options[answers.length - 1] : null
  const right = answers.filter((a, i) => a === c.options[i].breaks).length
  const good = c.options.findIndex((o) => o.breaks === null)
  const label = (id: string | null) => (id ? c.needs.find((x) => x.id === id)!.label : 'Breaks nothing')
  return (
    <>
      <p className="try">Go from door to door. Which need does the answer break?</p>
      <Choice label="Question" value={n} onChange={(v) => { setN(v); setAnswers([]) }} options={CASES.map((x, i) => ({ value: String(i), label: x.name }))} />
      <p className="result">{c.text}</p>
      <svg className="flow" viewBox="0 0 600 150" role="img" aria-label={c.options.map((o, i) => `Door ${'ABCD'[i]}: ${i >= answers.length ? 'not checked' : o.breaks ? 'nailed shut' : 'open'}`).join(', ')}>
        {c.options.map((o, i) => {
          const x = 54 + i * 140
          const seen = i < answers.length
          return (
            <g key={o.text}>
              <rect className="s-ink" x={x} y="8" width="72" height="124" />
              <rect className={seen && !o.breaks ? 's-sun' : 's-shirt'} x={x + 6} y="14" width="60" height="118" />
              {seen && !o.breaks && <path className="s-orange" d={`M${x + 6} 14l-24 14v112l24-8z`} />}
              {seen && o.breaks && [24, -24].map((r) => <rect key={r} className="s-wood" x={x - 6} y="66" width="84" height="18" transform={`rotate(${r} ${x + 36} 75)`} />)}
              {!seen && <circle className="s-paper" cx={x + 54} cy="78" r="4" />}
              {i === answers.length && <rect x={x - 6} y="2" width="84" height="136" fill="none" stroke="var(--orange)" strokeWidth="5" rx="4" />}
              <text className="s-text" x={x + 92} y="126" style={{ fontSize: 23 }}>{'ABCD'[i]}</text>
            </g>
          )
        })}
        <path className="s-steel" d="M20 132h560v8H20z" />
      </svg>
      {last && <p className={`result ${answers.at(-1) === last.breaks ? 'ok' : 'bad'}`} aria-live="polite"><b>{'ABCD'[answers.length - 1]}: {label(last.breaks)}. </b>{last.why}</p>}
      {now ? (
        <div className="fork">
          <b>{'ABCD'[answers.length]}. {now.text}</b>
          <div className="fork-options">
            {c.needs.map((x) => <button key={x.id} type="button" onClick={() => setAnswers([...answers, x.id])}>Breaks: {x.label}</button>)}
            <button type="button" onClick={() => setAnswers([...answers, null])}>Breaks nothing</button>
          </div>
        </div>
      ) : (
        <>
          <p className="result ok"><b>Door {'ABCD'[good]} is left. </b>{c.options[good].text}. You judged {right} of 4 doors right.</p>
          <div className="row-buttons"><button type="button" className="primary" onClick={() => { setN(String((Number(n) + 1) % CASES.length)); setAnswers([]) }}>Next question</button></div>
        </>
      )}
    </>
  )
}
