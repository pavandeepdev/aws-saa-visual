import { useState } from 'react'

const USERS = [
  { name: 'Alice', mfa: 'Yes', key: 'None' },
  { name: 'Bob', mfa: 'No', key: '12 days' },
  { name: 'Charles', mfa: 'Yes', key: '410 days' },
  { name: 'David', mfa: 'Yes', key: 'None' },
  { name: 'Edward', mfa: 'No', key: '35 days' },
]
const USAGE = [
  { service: 'S3', last: 'Today' },
  { service: 'EC2', last: '3 days ago' },
  { service: 'DynamoDB', last: 'Never used' },
]
const ASKS = [
  { q: 'Who has no MFA?', tool: 'report', col: 'mfa', answer: 'Bob and Edward. The question is about everybody, so use the credentials report.' },
  { q: 'Whose access key is over a year old?', tool: 'report', col: 'key', answer: 'Charles, 410 days. Key age is also in the credentials report.' },
  { q: 'Which permission can Alice lose?', tool: 'advisor', col: '', answer: 'DynamoDB, a database she has never used. The question is about one person, so use Access Advisor.' },
] as const

export function Audit() {
  const [i, setI] = useState(0)
  const ask = ASKS[i]
  const mark = (on: boolean) => (on ? 'flag' : undefined)
  return (
    <>
      <p className="try">Select a question. The clipboard that answers it lights up.</p>
      <div className="choice stack" role="group" aria-label="Question">
        {ASKS.map((a, n) => <button key={a.q} type="button" aria-pressed={n === i} onClick={() => setI(n)}>{a.q}</button>)}
      </div>
      <div className="clipboards">
        <div className={ask.tool === 'report' ? 'clip on' : 'clip'}>
          <b>Credentials report</b><small>All users</small>
          <table>
            <thead><tr><th>User</th><th>MFA</th><th>Key age</th></tr></thead>
            <tbody>{USERS.map((u) => {
              const noMfa = ask.col === 'mfa' && u.mfa === 'No'
              const oldKey = ask.col === 'key' && u.key === '410 days'
              return <tr key={u.name}><td className={mark(noMfa || oldKey)}>{u.name}</td><td className={mark(noMfa)}>{u.mfa}</td><td className={mark(oldKey)}>{u.key}</td></tr>
            })}</tbody>
          </table>
        </div>
        <div className={ask.tool === 'advisor' ? 'clip on' : 'clip'}>
          <b>Access Advisor</b><small>Alice only</small>
          <table>
            <thead><tr><th>May use</th><th>Last used</th></tr></thead>
            <tbody>{USAGE.map((u) => {
              const unused = ask.tool === 'advisor' && u.last === 'Never used'
              return <tr key={u.service}><td className={mark(unused)}>{u.service}</td><td className={mark(unused)}>{u.last}</td></tr>
            })}</tbody>
          </table>
        </div>
      </div>
      <p className="result ok" aria-live="polite">{ask.answer}</p>
      <p className="note">Sample data. The real report has more columns.</p>
    </>
  )
}
