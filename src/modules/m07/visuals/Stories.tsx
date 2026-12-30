import { useState } from 'react'
import { Glyph } from '../../../engine/kit/index.ts'
import { blogStory, pageStory, shopStory, type Site, type Step } from '../logic.ts'

const NAMES = ['Zone A', 'Zone B', 'Zone C']

/** A straight or bent line with an arrow head at the end. */
function Line({ from, to, via, on = true }: { from: [number, number]; to: [number, number]; via?: [number, number]; on?: boolean }) {
  const [x, y] = to
  const [bx, by] = via ?? from
  const a = Math.atan2(y - by, x - bx)
  const wing = (d: number) => `${x - 12 * Math.cos(a + d)} ${y - 12 * Math.sin(a + d)}`
  return <path className={`s-arrow${on ? ' on' : ''}`} style={{ strokeWidth: 3 }} d={`M${from[0]} ${from[1]}${via ? `Q${bx} ${by} ` : 'L'}${x} ${y}M${wing(0.55)}L${x} ${y}L${wing(-0.55)}`} />
}

/** Draws a website from its parts, so that each step shows only what changed. */
function Drawing({ site, label }: { site: Site; label: string }) {
  const { zones, entrance, dark } = site
  const alb = entrance === 'alb'
  const rowH = 288 / zones.length
  const hasData = site.db === 'one' || site.db === 'multi' || site.session || site.cache || site.files === 'efs'
  const x0 = 262
  const zoneW = hasData ? 170 : 324
  const servers = zones.flatMap((n, z) => Array.from({ length: n }, (_, i) => ({ z, n, i })))
  const place = (z: number, n: number, i: number): [number, number] =>
    n === 1 ? [x0 + zoneW / 2, rowH * z + rowH / 2 + (zones.length === 1 ? 4 : 0)] : hasData ? [x0 + 45 + i * 80, rowH * z + rowH / 2 + (zones.length === 1 ? 4 : 0)] : [x0 + 56 + i * 106, rowH * z + rowH / 2 + (zones.length === 1 ? 4 : 0)]
  const size = site.big ? 92 : zones.length === 3 ? 46 : 56
  const data: { icon: string; name: string; sub: string }[] = []
  if (site.session || site.cache) data.push({ icon: 'cache', name: 'ElastiCache', sub: site.cache ? 'baskets, pages' : 'baskets' })
  if (site.db === 'one' || site.db === 'multi') data.push({ icon: 'database', name: site.files ? 'Aurora' : 'RDS', sub: site.db === 'multi' ? 'several zones' : 'Zone A only' })
  if (site.files === 'efs') data.push({ icon: 'folder', name: 'EFS', sub: 'shared folder' })
  return (
    <svg className="flow" viewBox="0 0 600 306" role="img" aria-label={label}>
      <Glyph name="users" x={8} y={118} size={62} />
      <text className="s-text" x="39" y="200">Visitors</text>
      {/* entrance */}
      {alb && <path className="s-arrow on" d="M74 148h42m-11-9l11 9-11 9" />}
      {alb && (
        <g>
          <rect className="s-paper" x="122" y="108" width="80" height="80" rx="8" />
          <Glyph name="balancer" x={134} y={120} size={56} />
          <text className="s-text" x="162" y="208">Load balancer</text>
          {site.chained && <Glyph name="lock" x={186} y={92} size={30} />}
        </g>
      )}
      {entrance === 'dns' && (
        <g>
          <path className="s-arrow on" d="M50 108L98 70m-13 1l13-1-4 12" />
          <Glyph name="signpost" x={106} y={22} size={60} />
          <text className="s-text" x="136" y="100">Route 53</text>
        </g>
      )}
      {/* zones and servers */}
      {zones.map((_, z) => (
        <g key={z} opacity={dark === z ? 0.4 : 1}>
          <rect className="s-far" x={x0} y={6 + rowH * z} width={zoneW} height={rowH - 8} rx="8" opacity="0.55" />
          <text className="s-text" x={x0 + zoneW / 2} y={rowH * (z + 1) - (zones.length === 3 ? 8 : 14)}>{NAMES[z]}{dark === z ? ': dark' : ''}</text>
        </g>
      ))}
      {servers.map(({ z, n, i }, k) => {
        const [cx, cy] = place(z, n, i)
        const from: [number, number] = alb ? [208, 148] : [78, 148]
        const edge = cx - size / 2 - 8
        const down = dark === z
        return (
          <g key={k}>
            {n === 1 || i === 0 ? <Line from={from} to={[edge, cy]} on={!down} /> : <Line from={from} via={[cx - 30, 150 + 62 * i]} to={[cx, cy + size / 2 + 6]} on={!down} />}
            <g opacity={down ? 0.4 : 1}><Glyph name="server" x={cx - size / 2} y={cy - size / 2} size={size} /></g>
            {down && <path d={`M${cx - 24} ${cy - 22}l48 44m0-44l-48 44`} fill="none" stroke="#e2483a" strokeWidth="6" />}
            {site.files === 'ebs' && <g><Glyph name="disk" x={cx + 26} y={cy + 2} size={38} /></g>}
            {site.db === 'local' && <Glyph name="database" x={cx + 26} y={cy - 42} size={38} />}
            {site.chained && <Glyph name="lock" x={cx + 22} y={cy - 34} size={28} />}
          </g>
        )
      })}
      {entrance === 'dns' && (
        <g>
          <path className="s-group" d={`M${x0 + 240} 118h56v56h-56z`} />
          <text className="s-text" x={x0 + 268} y="196">Gone</text>
          <path className="s-arrow" style={{ opacity: 1, strokeDasharray: '7 6' }} d={`M72 176C140 282 ${x0 + 200} 282 ${x0 + 256} 204`} />
        </g>
      )}
      {site.asg && (
        <g>
          <rect className="s-group" x={x0 + (hasData ? 22 : 30)} y="13" width={zoneW - (hasData ? 44 : 60)} height="277" rx="10" style={{ stroke: 'var(--orange-text)' }} />
          <Glyph name="gear" x={x0 + zoneW - 40} y={10} size={34} />
        </g>
      )}
      {site.committed && <Glyph name="coin" x={x0 + zoneW - 80} y={10} size={34} />}
      {/* data layer */}
      {data.map((d, i) => {
        const h = 288 / data.length
        const y = 6 + h * i + h / 2 - 48
        const lost = dark === 0 && d.icon === 'database'
        return (
          <g key={d.name}>
            <path className={`s-arrow${lost ? '' : ' on'}`} style={{ strokeWidth: 3 }} d={`M${x0 + zoneW + 4} ${y + 30}h46m-9-7l9 7-9 7`} />
            <g opacity={lost ? 0.35 : 1}><Glyph name={d.icon} x={500} y={y} size={62} /></g>
            {lost && <path d={`M506 ${y + 8}l50 46m0-46l-50 46`} fill="none" stroke="#e2483a" strokeWidth="6" />}
            {site.chained && <Glyph name="lock" x={550} y={y - 4} size={28} />}
            <text className="s-text" x="531" y={y + 80}>{d.name}</text>
            <text className="s-text" x="531" y={y + 98} style={{ fontWeight: 400 }}>{d.sub}</text>
          </g>
        )
      })}
    </svg>
  )
}

/** You are the architect: see the pain, choose the next move, and only then the design grows. */
function Story({ steps, lead }: { steps: Step[]; lead: string }) {
  const [at, setAt] = useState(0)
  const [pick, setPick] = useState<number | null>(null)
  const step = steps[at]
  const move = pick === null ? undefined : step.moves?.[pick]
  const go = (n: number) => { setAt(n); setPick(null) }
  return (
    <>
      <p className="try">{lead}</p>
      <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'baseline', gap: '4px 12px' }}>
        <b style={{ font: '600 20px var(--head)' }}>{step.name}</b>
        <span className="note">Step {at + 1} of {steps.length}</span>
      </div>
      <Drawing site={step.site} label={`${step.name}. ${step.now}`} />
      {step.site.asg && <p className="note">Orange frame with a gear: Auto Scaling group.{step.site.committed ? ' Coin: the minimum is paid with a commitment.' : ''}{step.site.chained ? ' Lock: only the layer in front may enter.' : ''}</p>}
      <p className={`result${step.pain ? '' : ' ok'}`} aria-live="polite">{step.pain ? null : <b>The goal. </b>}{step.now}</p>
      {step.pain && (
        <>
          <p className="result bad"><b>What hurts: </b>{step.pain}</p>
          <div className="choice stack" role="group" aria-label="Your next move">
            <span className="choice-label">What do you do?</span>
            {step.moves?.map((m, i) => <button key={m.text} type="button" aria-pressed={pick === i} onClick={() => setPick(i)}>{m.text}</button>)}
          </div>
        </>
      )}
      {move && <p className={`result ${move.ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{move.ok ? 'Good move. ' : 'Not this one. '}</b>{move.why}</p>}
      <div className="row-buttons">
        <button type="button" disabled={at === 0} onClick={() => go(at - 1)}>Back</button>
        {at < steps.length - 1
          ? <button type="button" className="primary" disabled={!move?.ok} onClick={() => go(at + 1)}>Build it</button>
          : <button type="button" className="primary" onClick={() => go(0)}>Start again</button>}
      </div>
    </>
  )
}

export const PageStory = () => <Story steps={pageStory} lead="You are the architect of the opening-hours page. Solve one problem at a time." />
export const ShopStory = () => <Story steps={shopStory} lead="The page becomes a web shop. Now there is data to protect." />
export const BlogStory = () => <Story steps={blogStory} lead="Grow the photo blog from one server to many." />
