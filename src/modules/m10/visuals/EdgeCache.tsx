import { useState } from 'react'
import { Glyph } from '../../../engine/kit/index.ts'
import { visit, type Shop } from '../logic.ts'

const CITIES = [{ name: 'Tokyo', far: 230 }, { name: 'Sydney', far: 280 }, { name: 'São Paulo', far: 200 }]
const NEAR = 15
const fresh = (): Shop[] => CITIES.map(() => ({ until: 0 }))

/** Three shops, one depot. The first visitor in each city pays for the long trip. */
export function EdgeCache() {
  const [shops, setShops] = useState(fresh)
  const [now, setNow] = useState(0)
  const [last, setLast] = useState<{ city: number; hit: boolean } | null>(null)
  const [count, setCount] = useState({ visits: 0, trips: 0 })
  const go = (city: number) => {
    const r = visit(shops[city], now)
    setShops(shops.map((s, i) => (i === city ? r.shop : s)))
    setLast({ city, hit: r.hit })
    setCount({ visits: count.visits + 1, trips: count.trips + (r.hit ? 0 : 1) })
  }
  return (
    <>
      <p className="try">The photo beach.jpg lives in Ireland. Send visitors from three cities, some of them twice.</p>
      <svg className="role-art" viewBox="0 0 600 300" role="img" aria-label="A depot in Ireland and three corner shops">
        {CITIES.map((c, i) => {
          const y = 14 + i * 96
          const full = now < shops[i].until
          const here = last?.city === i
          return (
            <g key={c.name}>
              <path className={`s-arrow${here && !last.hit ? ' on' : ''}`} d={`M152 150L306 ${y + 34}`} />
              <path className={`s-arrow${here ? ' on' : ''}`} d={`M506 ${y + 36}h-52m14-10l-14 10 14 10`} />
              <rect className="s-paper s-edge" x="310" y={y} width="136" height="72" rx="6" />
              <Glyph name="shop" x={316} y={y + 10} size={52} />
              {full ? <Glyph name="camerafilm" x={382} y={y + 10} size={50} /> : <path className="s-line" d={`M384 ${y + 52}h48`} />}
              <Glyph name={here ? 'user' : 'phone'} x={514} y={y + 2} size={44} />
              <text className="s-text" x="536" y={y + 67} style={{ fontSize: 20 }}>{c.name}</text>
            </g>
          )
        })}
        <Glyph name="bucket" x={56} y={94} size={92} />
        <text className="s-text" x="102" y="216" style={{ fontSize: 22 }}>Origin</text>
        <text className="s-text" x="102" y="240" style={{ fontSize: 20 }}>Ireland</text>
      </svg>
      <div className="row-buttons">
        {CITIES.map((c, i) => <button key={c.name} type="button" className="primary" onClick={() => go(i)}>Visitor in {c.name}</button>)}
        <button type="button" onClick={() => { setNow(now + 24); setLast(null) }}>One day passes</button>
        <button type="button" onClick={() => { setShops(fresh()); setNow(0); setLast(null); setCount({ visits: 0, trips: 0 }) }}>Start again</button>
      </div>
      <p className={`result ${last ? (last.hit ? 'ok' : 'bad') : ''}`} aria-live="polite">
        {!last && <><b>{count.trips ? 'The time to live is over. ' : 'All shelves are empty. '}</b>{count.trips ? 'The copies are too old now. The next visitor in each city waits again.' : 'Nobody has asked for the photo yet.'}</>}
        {last && last.hit && <><b>Hit: about {NEAR} ms. </b>The shelf in {CITIES[last.city].name} has a copy. The depot does not even notice.</>}
        {last && !last.hit && <><b>Miss: about {CITIES[last.city].far} ms. </b>The shop in {CITIES[last.city].name} had to ask Ireland. Now it keeps a copy for 24 hours. The other cities do not have it.</>}
      </p>
      <p><strong>{count.visits} {count.visits === 1 ? 'visit' : 'visits'}, {count.trips} {count.trips === 1 ? 'trip' : 'trips'} to the origin.</strong></p>
      <p className="note">Times are samples. In reality CloudFront has a second layer of larger caches between the shops and the origin, and a file nobody asks for can leave the shelf early.</p>
    </>
  )
}
