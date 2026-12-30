import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'

const PILLARS = [
  { id: 'O', name: 'Operational excellence', without: 'Something breaks at night. Nobody notices, and nobody knows how to repair it.' },
  { id: 'S', name: 'Security', without: 'One stolen password, and the data of all customers is public.' },
  { id: 'R', name: 'Reliability', without: 'One failed zone, and the shop is closed for a day.' },
  { id: 'P', name: 'Performance efficiency', without: 'A page needs eight seconds. Visitors leave before they see it.' },
  { id: 'C', name: 'Cost optimization', without: 'Idle servers eat the money the team needs for better work.' },
  { id: 'U', name: 'Sustainability', without: 'Twice as many machines as needed burn energy day and night.' },
]
const letter = (id: string) => (id === 'U' ? 'S' : id)

/** Take pillars away and watch the roof. */
export function PillarHall() {
  const [gone, setGone] = useState<string[]>([])
  const last = PILLARS.find((p) => p.id === gone.at(-1))
  const tilt = PILLARS.reduce((s, p, i) => s + (gone.includes(p.id) ? (i - 2.5) * 1.1 : 0), 0)
  return (
    <>
      <p className="try">Take a pillar away. What happens to the roof?</p>
      <div className="choice" role="group" aria-label="Pillars that stand">
        <span className="choice-label">Pillars that stand</span>
        {PILLARS.map((p) => <button key={p.id} type="button" aria-pressed={!gone.includes(p.id)} onClick={() => setGone(gone.includes(p.id) ? gone.filter((x) => x !== p.id) : [...gone, p.id])}>{p.name}</button>)}
      </div>
      <svg className="flow" viewBox="0 0 600 262" role="img" aria-label={gone.length ? `The roof is damaged. Missing: ${gone.map((g) => PILLARS.find((p) => p.id === g)!.name).join(', ')}` : 'A straight roof on six pillars'}>
        <g style={{ transition: 'transform 0.4s', transformOrigin: '300px 100px', transform: `translateY(${gone.length * 5}px) rotate(${tilt}deg)` }}>
          <path className="s-steel" d="M40 86L300 12l260 74z" />
          <rect className="s-ink" x="48" y="86" width="504" height="22" />
        </g>
        {PILLARS.map((p, i) => {
          const x = 84 + i * 86.4
          return gone.includes(p.id) ? (
            <g key={p.id}>
              <path className="s-steel" d={`M${x - 24} 230h48v10h-48zM${x - 18} 218l10-14 12 8 8-6 8 12v12h-38z`} />
            </g>
          ) : (
            <g key={p.id}>
              <path className="s-paper s-edge" d={`M${x - 17} 118h34v112h-34z`} />
              <path className="s-steel" d={`M${x - 24} 108h48v10h-48zM${x - 24} 230h48v10h-48z`} />
              <circle className="s-orange" cx={x} cy="172" r="15" />
              <text className="s-text s-on-orange" x={x} y="179" style={{ fontSize: 21 }}>{letter(p.id)}</text>
            </g>
          )
        })}
        <rect className="s-steel" x="20" y="240" width="560" height="16" />
      </svg>
      <p className={`result ${gone.length ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{last ? `Without ${last.name.toLowerCase()}. ` : 'Our Strong Roof Protects Cold Students. '}</b>
        {last ? last.without : 'O, S, R, P, C, S: all six stand, and the roof is straight. They carry it together.'}
      </p>
    </>
  )
}

const TASKS = [
  { text: 'Practise the restore of your backups', pillar: 'R', why: 'A recovery that nobody has tried is only a hope.' },
  { text: 'Give every user only the rights they need', pillar: 'S', why: 'Least privilege, the first rule from module 1.' },
  { text: 'Build all environments from code', pillar: 'O', why: 'Small changes that can be repeated and undone.' },
  { text: 'Choose the kind of database that fits the data', pillar: 'P', why: 'The right tool for the job.' },
  { text: 'Know which team caused which part of the bill', pillar: 'C', why: 'You can only save where you can see.' },
  { text: 'Do the same work on hardware that needs less energy', pillar: 'U', why: 'Less energy for the same result.' },
  { text: 'Replace a broken server without a person', pillar: 'R', why: 'The system recovers by itself.' },
  { text: 'Write down what went wrong and what was learned', pillar: 'O', why: 'Every failure improves the way you run things.' },
]

/** Which pillar does this advice belong to? */
export function PillarQuiz() {
  const [answers, setAnswers] = useState<string[]>([])
  const done = answers.length === TASKS.length
  const last = answers.length ? TASKS[answers.length - 1] : null
  const right = answers.filter((a, i) => a === TASKS[i].pillar).length
  return (
    <>
      <p className="try">Which pillar gives this advice?</p>
      <div className="sort-now" aria-live="polite">
        {done ? <><b>{right} of {TASKS.length} right</b><span>{right === TASKS.length ? 'The roof is safe.' : 'Read the red ones again, then try once more.'}</span></> : <><b>{TASKS[answers.length].text}</b><small>{answers.length + 1} of {TASKS.length}</small></>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 190px), 1fr))', gap: 8 }}>
        {PILLARS.map((p) => (
          <button key={p.id} type="button" disabled={done} style={{ justifyContent: 'flex-start', textAlign: 'left', opacity: 1, gap: 10 }} onClick={() => setAnswers([...answers, p.id])}>
            <strong style={{ background: 'var(--orange)', color: 'var(--orange-ink)', borderRadius: '50%', width: 28, height: 28, flex: 'none', display: 'grid', placeItems: 'center' }}>{letter(p.id)}</strong>{p.name}
          </button>
        ))}
      </div>
      {last && <p className={`result ${answers.at(-1) === last.pillar ? 'ok' : 'bad'}`} aria-live="polite"><b>{last.text}: {PILLARS.find((p) => p.id === last.pillar)!.name}. </b>{last.why}</p>}
      {answers.length > 0 && <div className="row-buttons"><button type="button" onClick={() => setAnswers([])}>Start again</button></div>}
    </>
  )
}

type Light = 'red' | 'yellow'
const LIGHT = { red: '#e2483a', yellow: '#f5c518', green: '#2f9e5b' }
const FINDINGS: { id: string; group: string; text: string; light: Light; basic: boolean; fix: string }[] = [
  { id: 'bucket', group: 'Security', text: 'Bucket "invoices" is open to everybody', light: 'red', basic: true, fix: 'Block Public Access is on.' },
  { id: 'root', group: 'Security', text: 'The root user has no MFA', light: 'red', basic: true, fix: 'The root user has MFA.' },
  { id: 'vpc', group: 'Service limits', text: '5 of 5 VPCs are in use', light: 'red', basic: true, fix: 'The limit is now 10.' },
  { id: 'idle', group: 'Cost', text: 'A load balancer has no visitors', light: 'yellow', basic: false, fix: 'The load balancer is gone.' },
  { id: 'snap', group: 'Fault tolerance', text: 'A disk has had no snapshot for 30 days', light: 'red', basic: false, fix: 'A snapshot is made every night.' },
  { id: 'cpu', group: 'Performance', text: 'A server is above 90% CPU all week', light: 'yellow', basic: false, fix: 'The server has a larger type.' },
  { id: 'logs', group: 'Operational excellence', text: 'An API writes no logs', light: 'yellow', basic: false, fix: 'The API writes logs.' },
]

/** Walk through a sample account with the inspector. The support plan decides how much you see. */
export function AdvisorBoard() {
  const [plan, setPlan] = useState<'basic' | 'full'>('basic')
  const [fixed, setFixed] = useState<string[]>([])
  const seen = FINDINGS.filter((f) => plan === 'full' || f.basic)
  const open = seen.filter((f) => !fixed.includes(f.id)).length
  const hidden = FINDINGS.length - seen.length
  return (
    <>
      <p className="try">Read the list of the inspector and make everything green.</p>
      <Choice label="Support plan" value={plan} onChange={setPlan} options={[{ value: 'basic', label: 'Basic' }, { value: 'full', label: 'Business or Enterprise' }]} />
      <ul className="gates">
        {FINDINGS.map((f) => {
          const ok = fixed.includes(f.id)
          const visible = seen.includes(f)
          return (
            <li key={f.id} className={visible ? '' : 'skipped'} style={{ gridTemplateColumns: '24px minmax(0,1fr) auto', gap: 12, alignItems: 'center' }}>
              <i role="img" aria-label={visible ? (ok ? 'green' : f.light) : 'hidden'} style={{ width: 22, height: 22, borderRadius: '50%', background: visible ? LIGHT[ok ? 'green' : f.light] : 'transparent', border: visible ? 0 : '2px dashed var(--line)' }} />
              <span style={{ display: 'grid' }}><small>{f.group}</small>{visible ? (ok ? f.fix : f.text) : 'Not in your plan'}</span>
              {visible && !ok && <button type="button" onClick={() => setFixed([...fixed, f.id])} aria-label={`Repair: ${f.text}`}>Repair</button>}
            </li>
          )
        })}
      </ul>
      <p className={`result ${open ? 'bad' : hidden ? '' : 'ok'}`} aria-live="polite">
        <b>{open ? `${open} open ${open === 1 ? 'point' : 'points'}. ` : 'All green. '}</b>
        {open ? 'Trusted Advisor only points. The repair is your work.' : hidden ? `But ${hidden} checks are hidden. Cost, performance and most others need a higher support plan.` : 'All six groups are checked, and the same data is open to your programs through the API.'}
      </p>
      <p className="note">Sample account with a few of the many checks.</p>
    </>
  )
}
