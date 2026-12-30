import { useState } from 'react'
import { GROUPS, PEOPLE, policiesFor } from '../logic.ts'
import { Person } from '../../../engine/kit/index.ts'

export function Staff() {
  const [who, setWho] = useState('Charles')
  const isRoot = who === 'Root'
  const policies = policiesFor(who)
  return (
    <>
      <p className="try">Select a person to see which permissions reach them.</p>
      <div className="people">
        {[...PEOPLE, 'Root'].map((p) => (
          <button key={p} type="button" aria-pressed={p === who} onClick={() => setWho(p)}>
            <svg viewBox="-24 -16 48 64" aria-hidden="true"><Person x={0} y={0} className={p === 'Root' ? 's-red' : p === who ? 's-orange' : 's-shirt'} /></svg>
            {p}
          </button>
        ))}
      </div>
      <div className="groups">
        {GROUPS.map((g) => (
          <div key={g.name} className={g.members.includes(who) ? 'group in' : 'group'}>
            <b>{g.name}</b>
            <span>{g.members.join(', ')}</span>
            <em>{g.policy}</em>
          </div>
        ))}
      </div>
      <div className={`result ${isRoot ? 'bad' : 'ok'}`} aria-live="polite">
        {isRoot ? (
          <><b>Root can do everything. </b>It is not an IAM user and joins no group. No IAM policy can limit it, so lock it away with MFA.</>
        ) : (
          <>
            <b>{who} can: </b>
            {policies.map((p) => `${p.policy.toLowerCase()} (${p.via === 'inline' ? 'written directly on the user' : p.via})`).join(', and ')}.
            {who === 'Fred' && ' Fred is in no group. That is allowed, but harder to manage.'}
            {policies.length > 1 && ' Permissions from all groups add up.'}
          </>
        )}
      </div>
    </>
  )
}
