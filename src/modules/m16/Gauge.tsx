/** A round gauge. turn is the needle angle in degrees, 0 is straight up. */
export function Gauge({ x, y, r, turn }: { x: number; y: number; r: number; turn: number }) {
  const p = (deg: number, len: number) => `${Math.sin((deg * Math.PI) / 180) * len} ${-Math.cos((deg * Math.PI) / 180) * len}`
  const band = r / 5.5
  const arc = r - band
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="s-steel" r={r + band} />
      <circle className="s-paper" r={r} />
      <path d={`M${p(-120, arc)}A${arc} ${arc} 0 0 1 ${p(50, arc)}`} style={{ fill: 'none', stroke: '#1f6fae', strokeWidth: band }} />
      <path d={`M${p(56, arc)}A${arc} ${arc} 0 0 1 ${p(120, arc)}`} style={{ fill: 'none', stroke: '#e2483a', strokeWidth: band }} />
      <path className="s-mark" d={`M0 0V${-(arc - band)}`} style={{ transform: `rotate(${turn}deg)`, transition: 'transform 0.5s' }} />
      <circle className="s-ink" r={band * 0.85} />
    </g>
  )
}
