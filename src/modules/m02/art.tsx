/* Vehicles used in the picture and in the visuals. x is the left edge, y the ground line. */
function Wheels({ at, r = 9 }: { at: number[]; r?: number }) {
  return <>{at.map((x) => <g key={x}><circle className="s-ink" cx={x} cy={-r} r={r} /><circle className="s-paper" cx={x} cy={-r} r={r * 0.4} /></g>)}</>
}
const place = (x: number, y: number, size = 1) => `translate(${x} ${y}) scale(${size})`
interface At { x: number; y: number; size?: number }

/** 112 x 62 */
export function Van({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-shirt" d="M2-10v-46q0-6 6-6h66l22 24 14 6v22z" />
      <path className="s-glass" d="M70-54l18 20H70z" />
      <path className="s-paper" d="M10-40h50v6H10z" />
      <path className="s-ink" d="M62-34h7v4h-7z" />
      <Wheels at={[26, 86]} r={10} />
    </g>
  )
}
/** 116 x 40 */
export function RaceCar({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-ink" d="M0-40h24v7H0zM8-34h6v14H8z" />
      <path className="s-red" d="M4-12l4-14 34-3q14-13 28 0l44 9 2 8z" />
      <circle className="s-paper" cx="55" cy="-34" r="8" />
      <path className="s-ink" d="M55-38h9v5h-9z" />
      <path className="s-ink" d="M100-8h18v5h-18z" />
      <circle className="s-paper" cx="80" cy="-17" r="6" />
      <Wheels at={[22, 98]} r={12} />
    </g>
  )
}
/** 128 x 74 */
export function Bus({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <rect className="s-orange" x="0" y="-74" width="128" height="64" rx="7" />
      {[6, 27, 48, 69, 90].map((dx) => (
        <g key={dx}>
          <rect className="s-glass" x={dx} y="-67" width="18" height="17" />
          <circle className="s-ink" cx={dx + 9} cy="-56" r="5" />
          <rect className="s-glass" x={dx} y="-44" width="18" height="15" />
          <circle className="s-ink" cx={dx + 9} cy="-34" r="5" />
        </g>
      ))}
      <rect className="s-glass" x="112" y="-67" width="11" height="50" />
      <Wheels at={[26, 98]} r={10} />
    </g>
  )
}
/** 130 x 66 */
export function Truck({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <rect className="s-paper s-edge" x="1" y="-65" width="88" height="54" />
      <path className="s-wood" d="M8-31h22v18H8zM33-31h22v18H33zM58-31h22v18H58zM20-52h22v18H20zM46-52h22v18H46z" />
      <path className="s-steel" d="M92-46h18l18 20v15H92z" />
      <path className="s-window" d="M97-41h11l12 14H97z" />
      <Wheels at={[20, 72, 110]} r={10} />
    </g>
  )
}
/** 110 x 50, the everyday car */
export function Car({ x, y, size, tone = 's-shirt', taxi }: At & { tone?: string; taxi?: boolean }) {
  return (
    <g transform={place(x, y, size)}>
      {taxi && <rect className="s-ink" x="42" y="-58" width="26" height="9" rx="2" />}
      <path className={tone} d="M0-9v-18l18-4 16-19h42l17 18 17 5v18z" />
      <path className="s-glass" d="M26-32l12-13h15v13zM58-45h15l12 13H58z" />
      <Wheels at={[26, 86]} />
    </g>
  )
}
export const VEHICLES = { van: Van, race: RaceCar, bus: Bus, truck: Truck }
