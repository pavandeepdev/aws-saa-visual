import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'

// ---------- Parameter Store as folders ----------
const PARAMS = [
  { path: '/shop/dev/db-url', value: 'dev.db.example', secret: false },
  { path: '/shop/dev/db-password', value: 'locked', secret: true },
  { path: '/shop/prod/db-url', value: 'prod.db.example', secret: false },
  { path: '/shop/prod/db-password', value: 'locked', secret: true },
  { path: '/shop/prod/payment/api-key', value: 'locked', secret: true },
  { path: '/office/wifi-name', value: 'castle-guest', secret: false },
]
const PATHS = ['/shop/', '/shop/dev/', '/shop/prod/', '/office/'] as const

export function Drawers() {
  const [path, setPath] = useState<(typeof PATHS)[number]>('/shop/prod/')
  const [deep, setDeep] = useState(false)
  const [kms, setKms] = useState(true)
  const hit = PARAMS.filter((p) => p.path.startsWith(path) && (deep || !p.path.slice(path.length).includes('/')))
  const locked = hit.filter((p) => p.secret).length
  return (
    <>
      <p className="try">An app opens a row of drawers with one call. Choose the path.</p>
      <Choice label="GetParametersByPath" value={path} onChange={setPath} options={PATHS.map((p) => ({ value: p, label: p }))} />
      <label className="check"><input id="ps-deep" type="checkbox" checked={deep} onChange={(e) => setDeep(e.target.checked)} /> Also look in folders below (recursive)</label>
      <label className="check"><input id="ps-kms" type="checkbox" checked={kms} onChange={(e) => setKms(e.target.checked)} /> The app may use the KMS key</label>
      <ul className="gates" aria-live="polite">
        {PARAMS.map((p) => {
          const on = hit.includes(p)
          return (
            <li key={p.path} className={on ? (p.secret && !kms ? 'hit bad' : 'hit ok') : 'skipped'}>
              <code>{p.path}</code>
              <b>{!on ? 'Stays closed' : p.secret ? (kms ? 'SecureString, opened with KMS' : 'SecureString, no right to open it') : p.value}</b>
            </li>
          )
        })}
      </ul>
      <p className="note">
        {hit.length === 0 ? 'Nothing lies directly in this folder. Look in the folders below. ' : `${hit.length} drawers, ${locked} of them locked. `}
        IAM can allow the dev app only /shop/dev/, so it never sees a production password.
      </p>
    </>
  )
}

// ---------- The watchman's log book ----------
const LOG = [
  { book: 'CloudTrail', line: 'Alice lists S3 buckets from the office, 10:02', bad: false, why: 'Alice does this every morning from the same place.' },
  { book: 'CloudTrail', line: 'Alice creates 30 large servers from another continent, 03:14', bad: true, why: 'Strange hour, strange place, strange call. The access key was probably stolen.' },
  { book: 'VPC Flow Logs', line: 'Web server answers visitors on port 443', bad: false, why: 'This is its job.' },
  { book: 'VPC Flow Logs', line: 'Web server talks to an address known for mining coins', bad: true, why: 'GuardDuty has a finding made for cryptocurrency mining.' },
  { book: 'DNS logs', line: 'Server asks for the name of the payment company', bad: false, why: 'A normal question.' },
  { book: 'DNS logs', line: 'Server asks for aGVsbG8gcGFzc3dvcmQ.evil.example', bad: true, why: 'Data is hidden inside the name. That is how a thief carries it out without being seen.' },
]

export function LogBook() {
  const [picked, setPicked] = useState<number[]>([])
  const [shown, setShown] = useState(false)
  const right = LOG.filter((l, i) => l.bad === picked.includes(i)).length
  return (
    <>
      <p className="try">Be the watchman. Mark the three lines that look wrong.</p>
      <div className="choice stack" role="group" aria-label="Log lines">
        {LOG.map((l, i) => (
          <button key={l.line} type="button" aria-pressed={picked.includes(i)} disabled={shown} onClick={() => setPicked(picked.includes(i) ? picked.filter((x) => x !== i) : [...picked, i])} style={{ display: 'block', opacity: 1 }}>
            <small style={{ display: 'block', opacity: 0.75 }}>{l.book}</small>{l.line}
            {shown && <small style={{ display: 'block', marginTop: 4, fontWeight: 600 }}>{l.bad ? 'Finding: ' : 'Fine: '}{l.why}</small>}
          </button>
        ))}
      </div>
      <div className="row-buttons">
        {shown
          ? <button type="button" onClick={() => { setPicked([]); setShown(false) }}>Start again</button>
          : <button type="button" className="primary" onClick={() => setShown(true)}>Ask GuardDuty</button>}
      </div>
      {shown && <p className={`result ${right === LOG.length ? 'ok' : ''}`} aria-live="polite"><b>{right} of {LOG.length} judged right. </b>GuardDuty reads all three books in this way, for every server and user, without rest.</p>}
    </>
  )
}

// ---------- The mason ----------
const TARGETS = {
  ec2: { label: 'EC2 server', icon: 'server', can: true, finds: [['openssl 1.1.1', 'Known hole', 9.1], ['Port 22 open to the internet', 'Network exposure', 7.4], ['nginx 1.27', 'Up to date', 0]] },
  image: { label: 'Image in ECR', icon: 'container', can: true, finds: [['log4j 2.14', 'Known hole', 10], ['python 3.13', 'Up to date', 0]] },
  lambda: { label: 'Lambda function', icon: 'function', can: true, finds: [['requests 2.19', 'Known hole', 6.1], ['boto3', 'Up to date', 0]] },
  s3: { label: 'S3 bucket', icon: 'bucket', can: false, finds: [] },
  rds: { label: 'RDS database', icon: 'database', can: false, finds: [] },
} as const
type Target = keyof typeof TARGETS

export function CrackScan() {
  const [t, setT] = useState<Target>('ec2')
  const [later, setLater] = useState(false)
  const x = TARGETS[t]
  const finds: [string, string, number][] = x.finds.map(([a, b, c]) => (later && c === 0 ? [a, 'New hole, published today', 8.2] : [a, b, c]))
  finds.sort((a, b) => b[2] - a[2])
  return (
    <>
      <p className="try">Send the mason to a target. Then let a new hole become public.</p>
      <Choice label="Target" value={t} onChange={setT} options={(Object.keys(TARGETS) as Target[]).map((k) => ({ value: k, label: TARGETS[k].label }))} />
      <div style={{ display: 'grid', gridTemplateColumns: '84px minmax(0,1fr)', gap: 14, alignItems: 'center' }}>
        <svg viewBox="0 0 48 48" width="84" aria-hidden="true"><Glyph name={x.icon} /></svg>
        {x.can ? (
          <ul className="hbars" aria-live="polite">
            {finds.map(([name, what, score]) => (
              <li key={name}><span><b>{name}</b> {what}{score > 0 && `, risk ${score} of 10`}</span><div className="track"><div style={{ width: `${score * 10}%`, background: score > 7 ? '#e2483a' : '#ff7a1a' }} /></div></li>
            ))}
          </ul>
        ) : <p className="result bad"><b>Inspector does not look here. </b>{t === 's3' ? 'For personal data in a bucket use Macie. For wrong bucket settings use AWS Config.' : 'AWS patches the database engine of RDS in your maintenance window.'}</p>}
      </div>
      <label className="check"><input id="cve-new" type="checkbox" checked={later} onChange={(e) => setLater(e.target.checked)} /> A day later: a new CVE is published</label>
      {x.can && <p className="result ok" aria-live="polite"><b>{later ? 'It looked again without being asked. ' : 'Worst first. '}</b>{later ? 'Yesterday this software was fine. Inspector compares it with the new list by itself.' : 'The score tells you what to patch first. Patch Manager does the patching.'}</p>}
      <p className="note">Sample packages and scores.</p>
    </>
  )
}

// ---------- The hound ----------
const FILES = [
  { bucket: 'invoices', file: 'march.csv', text: 'Anna Berg, 4111 1111 1111 1111', pii: 'Name and card number' },
  { bucket: 'invoices', file: 'readme.txt', text: 'Sorted by month and year', pii: '' },
  { bucket: 'old-backup', file: 'staff.xlsx', text: 'Passport X1234567, born 1990', pii: 'Passport number' },
  { bucket: 'website', file: 'index.html', text: 'Welcome to our castle', pii: '' },
]

export function Sniff() {
  const [step, setStep] = useState(0)
  const [where, setWhere] = useState<'s3' | 'rds'>('s3')
  const found = where === 's3' ? FILES.slice(0, step).filter((f) => f.pii) : []
  const done = step === FILES.length
  return (
    <>
      <p className="try">Let the hound sniff, file by file.</p>
      <Choice label="Where is the data?" value={where} onChange={(w) => { setWhere(w); setStep(0) }} options={[{ value: 's3', label: 'In S3 buckets' }, { value: 'rds', label: 'In an RDS database' }]} />
      {where === 'rds' ? <p className="result bad"><b>The hound does not go there. </b>Macie reads S3 only. Export the tables to a bucket first, then let it sniff.</p> : (
        <>
          <ul className="gates" aria-live="polite">
            {FILES.map((f, i) => (
              <li key={f.file} className={i < step ? (f.pii ? 'hit bad' : 'hit ok') : 'skipped'}>
                <code>s3://{f.bucket}/{f.file}</code>
                <span>{i < step ? f.text : 'Not opened yet'}</span>
                {i < step && <b>{f.pii ? `Finding: ${f.pii}` : 'Clean'}</b>}
              </li>
            ))}
          </ul>
          <div className="row-buttons">
            {done ? <button type="button" onClick={() => setStep(0)}>Start again</button> : <button type="button" className="primary" onClick={() => setStep(step + 1)}>Sniff the next file</button>}
          </div>
          {done && <p className="result ok"><b>{found.length} files hold personal data. </b>Macie tells you through EventBridge. Moving, locking or deleting them is your job.</p>}
        </>
      )}
      <p className="note">Invented files and people.</p>
    </>
  )
}
