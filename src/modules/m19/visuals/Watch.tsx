import { useState } from 'react'
import { Sorter } from '../../../engine/kit/index.ts'

type Verdict = 'either' | 'nacl' | 'app'
const FIELDS = ['From', 'To', 'From port', 'To port', 'Action']
const CASES: { ask: string; rows: string[][]; answer: Verdict; why: string }[] = [
  {
    ask: 'A visitor opens the website',
    rows: [['198.51.100.7', '10.0.1.5', '50105', '443', 'REJECT']],
    answer: 'either',
    why: 'The first request in was rejected. Both guards can do that, so check the inbound rules of the NACL and of the security group.',
  },
  {
    ask: 'The visitor gets no answer',
    rows: [['198.51.100.7', '10.0.1.5', '50105', '443', 'ACCEPT'], ['10.0.1.5', '198.51.100.7', '443', '50105', 'REJECT']],
    answer: 'nacl',
    why: 'The request was accepted and the answer was rejected. A security group remembers and would let the answer out. Only the forgetful NACL can do this.',
  },
  {
    ask: 'The server downloads an update',
    rows: [['10.0.1.5', '198.51.100.7', '40112', '443', 'ACCEPT'], ['198.51.100.7', '10.0.1.5', '443', '40112', 'REJECT']],
    answer: 'nacl',
    why: 'Out was accepted, the answer coming in was rejected. The NACL has no inbound rule for the ephemeral ports.',
  },
  {
    ask: 'The page shows an error',
    rows: [['198.51.100.7', '10.0.1.5', '50105', '443', 'ACCEPT'], ['10.0.1.5', '198.51.100.7', '443', '50105', 'ACCEPT']],
    answer: 'app',
    why: 'Both directions were accepted. The network is fine, so look at the application. Flow Logs cannot show what the page said.',
  },
]
const GUESS: { id: Verdict; label: string }[] = [
  { id: 'either', label: 'NACL or security group' },
  { id: 'nacl', label: 'The NACL, for sure' },
  { id: 'app', label: 'Neither. Not the network' },
]

export function FlowLogReader() {
  const [i, setI] = useState(0)
  const [guess, setGuess] = useState<Verdict | null>(null)
  const c = CASES[i]
  return (
    <>
      <p className="try">Be the detective. Read the notebook of the camera and say who blocked the traffic.</p>
      <div className="choice" role="group" aria-label="Case">
        <span className="choice-label">Case</span>
        {CASES.map((x, n) => <button key={x.ask} type="button" aria-pressed={n === i} onClick={() => { setI(n); setGuess(null) }}>{x.ask}</button>)}
      </div>
      <div className="scroll">
        <table style={{ minWidth: 430 }}>
          <thead><tr>{FIELDS.map((f) => <th key={f}>{f}</th>)}</tr></thead>
          <tbody>{c.rows.map((r) => <tr key={r.join()}>{r.map((v, n) => <td key={n} className={v === 'REJECT' ? 'flag' : undefined}><code>{v}</code></td>)}</tr>)}</tbody>
        </table>
      </div>
      <div className="choice" role="group" aria-label="Who blocked it">
        <span className="choice-label">Who blocked it?</span>
        {GUESS.map((g) => <button key={g.id} type="button" aria-pressed={g.id === guess} onClick={() => setGuess(g.id)}>{g.label}</button>)}
      </div>
      <p className={`result ${guess === null ? '' : guess === c.answer ? 'ok' : 'bad'}`} aria-live="polite">
        {guess === null ? 'The server is 10.0.1.5. Look at the last column first.' : <><b>{guess === c.answer ? 'Right. ' : 'Not quite. '}</b>{c.why}</>}
      </p>
      <p className="note">Sample records, shortened. A real record also has the account, the network interface, protocol, packets, bytes and times.</p>
    </>
  )
}

export const WatchSort = () => (
  <Sorter
    try="Note it, copy it or stop it? Give each job to the right tool."
    items={[
      { name: 'Who connected on port 22 last night?', bin: 'note', why: 'Addresses, ports and times are exactly what Flow Logs write down.' },
      { name: 'Allow only *.example.com outbound', bin: 'stop', why: 'A domain list rule in Network Firewall.' },
      { name: 'Feed packets to your own detection tool', bin: 'copy', why: 'Traffic Mirroring sends full packets to a network interface or load balancer.' },
      { name: 'Block SMB file sharing to the internet', bin: 'stop', why: 'Network Firewall can filter by protocol for the whole VPC.' },
      { name: 'Top ten source addresses', bin: 'note', why: 'Flow Logs in CloudWatch Logs, read by Contributor Insights.' },
      { name: 'Read what is inside a packet', bin: 'copy', why: 'Flow Logs never hold content. A mirror copy does.' },
    ]}
    bins={[
      { id: 'note', label: 'Flow Logs', hint: 'Camera with a notebook' },
      { id: 'copy', label: 'Mirroring', hint: 'Mirror' },
      { id: 'stop', label: 'Network Firewall', hint: 'Scanner' },
    ]}
  />
)
