import { Glyph } from '../../../engine/kit/index.ts'

export type Look = 'on' | 'off' | ''

/** A row of tiles joined by arrows. Tiles and arrows can be lit or crossed out. */
export function Row({ nodes, links, alt, reverse }: {
  nodes: { icon: string; label: string; look: Look }[]
  /** One arrow between each pair of neighbours. */
  links: Look[]
  alt: string
  /** Draw the arrows from right to left. */
  reverse?: boolean
}) {
  const step = nodes.length > 3 ? 104 : 144
  const width = step * nodes.length
  const cx = (i: number) => step * i + step / 2
  return (
    <svg className="flow" viewBox={`0 0 ${width} 118`} style={{ maxWidth: width * 1.15 }} role="img" aria-label={alt}>
      {links.map((look, i) => {
        const [a, b] = [cx(i) + 40, cx(i + 1) - 40]
        const mid = (a + b) / 2
        return (
          <g key={i} className={`flow-edge ${look}`}>
            <path d={reverse ? `M${b} 42H${a}m10-8l-10 8 10 8` : `M${a} 42H${b}m-10-8l10 8-10 8`} />
            {look === 'off' && <path className="cross" d={`M${mid - 10} 32l20 20m0-20l-20 20`} />}
          </g>
        )
      })}
      {nodes.map((n, i) => (
        <g key={n.label} className={`flow-node ${n.look}`}>
          <rect style={{ fill: 'var(--d-paper)' }} x={cx(i) - 36} y="10" width="72" height="64" rx="8" />
          <Glyph name={n.icon} x={cx(i) - 22} y={20} size={44} />
          {n.look === 'off' && <path className="cross" d={`M${cx(i) - 28} 18l56 48m0-48l-56 48`} />}
          <text x={cx(i)} y="98">{n.label}</text>
        </g>
      ))}
    </svg>
  )
}
