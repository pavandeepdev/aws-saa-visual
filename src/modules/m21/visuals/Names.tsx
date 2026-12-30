import { useState } from 'react'
import { Choice, Glyph } from '../../../engine/kit/index.ts'
import { mailFate } from '../logic.ts'

const NAMES: { name: string; job: string; note?: string }[] = [
  { name: 'Artifact', job: 'Download the audit reports of AWS itself, such as ISO or PCI' },
  { name: 'Health Dashboard', job: 'See AWS problems and planned work that affect your own account' },
  { name: 'License Manager', job: 'Keep count of licences for Windows or Oracle, and stop overuse' },
  { name: 'Service Catalog', job: 'A menu of approved products that employees may start themselves' },
  { name: 'Compute Optimizer', job: 'Learn which size a server, disk or function should have' },
  { name: 'Data Exchange', job: 'Subscribe to data sets of other companies', note: 'AWS will end it on 28 February 2028.' },
  { name: 'X-Ray', job: 'Follow one request through all parts and find the slow one' },
  { name: 'Security Hub', job: 'See the findings of all security services in one place' },
  { name: 'Detective', job: 'Find out how a security finding came about' },
  { name: 'Kinesis Video Streams', job: 'Bring live video from cameras into AWS' },
  { name: 'Device Farm', job: 'Test an app on many real phones' },
  { name: 'Managed Grafana', job: 'Dashboards over metrics from many sources' },
  { name: 'Data Pipeline', job: 'Move and change data on a schedule, step after step', note: 'It takes no new customers. Today you would use Glue or Step Functions.' },
  { name: 'Serverless Application Repository', job: 'Find ready-made serverless apps and deploy them, or publish your own' },
  { name: 'Managed Service for Prometheus', job: 'Collect and store metrics of containers, for example from EKS' },
  { name: 'Proton', job: 'Give developers ready templates for containers and Lambda, made by a platform team', note: 'AWS ended it on 7 October 2026, but the name is still on the list.' },
]
/** The order in which the jobs are asked, so that the answer is never simply the next name. */
const ORDER = [6, 0, 13, 8, 3, 15, 10, 1, 5, 12, 11, 2, 14, 9, 4, 7]

/** Names from the official list. One line each is enough. */
export function NameShelf() {
  const [found, setFound] = useState<number[]>([])
  const [miss, setMiss] = useState<number | null>(null)
  const ask = ORDER[found.length]
  const done = found.length === NAMES.length
  const pick = (i: number) => {
    if (i === ask) { setFound([...found, i]); setMiss(null) } else setMiss(i)
  }
  return (
    <>
      <p className="try">Sixteen more names from the official exam list. One line each is enough. Which one fits?</p>
      <div className="sort-now" aria-live="polite">
        {done ? <><b>All sixteen found</b><span>Say each job once more from memory.</span></> : <><b style={{ fontSize: 22 }}>{NAMES[ask].job}</b><small>{found.length + 1} of {NAMES.length}</small></>}
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 150px), 1fr))', gap: 8 }}>
        {NAMES.map((n, i) => (
          <button key={n.name} type="button" disabled={found.includes(i)} style={{ opacity: 1, ...(found.includes(i) ? { background: 'var(--orange)', color: 'var(--orange-ink)', borderColor: 'var(--orange)' } : {}) }} onClick={() => pick(i)}>{n.name}</button>
        ))}
      </div>
      {miss !== null && <p className="result bad" aria-live="polite"><b>{NAMES[miss].name} does something else: </b>{NAMES[miss].job[0].toLowerCase() + NAMES[miss].job.slice(1)}.</p>}
      {miss === null && found.length > 0 && <p className="result ok" aria-live="polite"><b>{NAMES[found.at(-1)!].name}. </b>{NAMES[found.at(-1)!].job}. {NAMES[found.at(-1)!].note}</p>}
      {found.length > 0 && <div className="row-buttons"><button type="button" onClick={() => { setFound([]); setMiss(null) }}>Start again</button></div>}
    </>
  )
}

const FATES = [
  { id: 'refused', name: 'Refused by SES', icon: 'gate' },
  { id: 'spam', name: 'Spam folder', icon: 'folder' },
  { id: 'inbox', name: 'Inbox', icon: 'mail' },
] as const

/** Does the letter arrive? */
export function LetterCheck() {
  const [m, setM] = useState({ sandbox: true, customer: true, spf: false, dkim: false })
  const fate = mailFate(m)
  return (
    <>
      <p className="try">Bring the order confirmation into the inbox of the customer.</p>
      <Choice label="The mail goes to" value={m.customer ? 'customer' : 'own'} onChange={(v) => setM({ ...m, customer: v === 'customer' })} options={[{ value: 'own', label: 'Your own verified address' }, { value: 'customer', label: 'A customer' }]} />
      <div>
        <label className="check"><input id="mail-sandbox" type="checkbox" checked={!m.sandbox} onChange={(e) => setM({ ...m, sandbox: !e.target.checked })} /> AWS has taken the account out of the sandbox</label>
        <label className="check"><input id="mail-spf" type="checkbox" checked={m.spf} onChange={(e) => setM({ ...m, spf: e.target.checked })} /> SPF: DNS says that SES may send for your domain</label>
        <label className="check"><input id="mail-dkim" type="checkbox" checked={m.dkim} onChange={(e) => setM({ ...m, dkim: e.target.checked })} /> DKIM: every mail carries a signature</label>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, minmax(0,1fr))', gap: 10 }}>
        {FATES.map((f) => (
          <div key={f.id} className={`group${f.id === fate ? ' in' : ''}`} style={{ justifyItems: 'center', textAlign: 'center' }}>
            <svg viewBox="0 0 48 48" width="52" aria-hidden="true" style={{ opacity: f.id === fate ? 1 : 0.35 }}><Glyph name={f.icon} /></svg>
            <b>{f.name}</b>
          </div>
        ))}
      </div>
      <p className={`result ${fate === 'inbox' ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{{ refused: 'It never leaves AWS. ', spam: 'It arrives, but nobody reads it. ', inbox: m.customer ? 'Delivered. ' : 'Your test works. ' }[fate]}</b>
        {{ refused: 'A new account may only write to addresses you have verified, 200 mails a day. Ask AWS for production access.', spam: `The receiver cannot be sure that it is really you. Missing: ${[!m.spf && 'SPF', !m.dkim && 'DKIM'].filter(Boolean).join(' and ')}.`, inbox: m.customer ? 'Real sender, real signature.' : 'Now try a customer.' }[fate]}
      </p>
      <p className="note">Simplified. Mail providers also look at your reputation and at the text.</p>
    </>
  )
}
