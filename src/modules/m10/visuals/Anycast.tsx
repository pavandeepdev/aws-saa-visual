import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Glyph } from '../../../engine/kit/index.ts'
import { answers, type Addressing } from '../logic.ts'

/* Addresses from the ranges reserved for documentation. */
const PLACES = [{ name: 'New York', own: '198.51.100.7' }, { name: 'Paris', own: '203.0.113.1' }, { name: 'Tokyo', own: '192.0.2.44' }]
const DIALLED = '203.0.113.1'
const px = (i: number) => 100 + i * 200

/** One address on one server, or the same address in many places. */
export function Anycast() {
  const [kind, setKind] = useState<Addressing>('unicast')
  const [from, setFrom] = useState<'0' | '1' | '2'>('2')
  const user = Number(from)
  const target = answers(kind, user, PLACES.map((p) => p.own), DIALLED)
  const near = target === user
  return (
    <>
      <p className="try">A user calls {DIALLED}. Who answers?</p>
      <Choice label="Kind of address" value={kind} onChange={setKind} options={[{ value: 'unicast', label: 'Unicast' }, { value: 'anycast', label: 'Anycast' }]} />
      <Choice label="The user is in" value={from} onChange={setFrom} options={PLACES.map((p, i) => ({ value: String(i) as '0' | '1' | '2', label: p.name }))} />
      <svg className="role-art" viewBox="0 0 600 290" role="img" aria-label={`The user in ${PLACES[user].name} reaches ${PLACES[target].name}`}>
        {PLACES.map((p, i) => {
          const ip = kind === 'anycast' ? DIALLED : p.own
          const called = ip === DIALLED
          return (
            <g key={p.name}>
              <text className="s-text" x={px(i)} y="21" style={{ fontSize: 22 }}>{p.name}</text>
              <Glyph name="server" x={px(i) - 34} y={30} size={68} />
              <rect className={called ? 's-orange' : 's-paper s-edge'} x={px(i) - 78} y="102" width="156" height="38" rx="4" />
              <text className={`s-text ${called ? 's-on-orange' : 's-on-paper'}`} x={px(i)} y="129" style={{ fontSize: 22 }}>{ip}</text>
            </g>
          )
        })}
        <path className="s-arrow on" d={`M${px(user)} 206L${px(target)} 146`} />
        <circle className="s-orange" cx={px(target)} cy="146" r="7" />
        <Glyph name="user" x={px(user) - 30} y={206} size={60} />
        <text className="s-text" x={px(user)} y="286" style={{ fontSize: 20 }}>User</text>
      </svg>
      <p className={`result ${near ? 'ok' : 'bad'}`} aria-live="polite">
        <b>{PLACES[target].name} answers. </b>
        {kind === 'unicast'
          ? near ? 'The address belongs to this one server, and the user happens to live next to it. Move the user.' : `The address belongs to the server in ${PLACES[target].name} only. The user in ${PLACES[user].name} must go all the way.`
          : 'All three places have the same address. The network brings each user to the nearest one.'}
      </p>
      <p className="note">Global Accelerator gives you two anycast addresses. The places that answer are the edge locations of AWS.</p>
    </>
  )
}
