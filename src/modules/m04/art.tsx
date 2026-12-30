/* Drawings shared by the picture and the visuals. y is the ground line for things that stand. */
interface At { x: number; y: number; size?: number }
const place = (x: number, y: number, size = 1) => `translate(${x} ${y}) scale(${size})`

/** Path of a line with an arrow head at its end. */
export function arrow(x1: number, y1: number, x2: number, y2: number) {
  const a = Math.atan2(y2 - y1, x2 - x1)
  const side = (d: number) => `M${x2} ${y2}L${(x2 - 14 * Math.cos(a + d)).toFixed(1)} ${(y2 - 14 * Math.sin(a + d)).toFixed(1)}`
  return `M${x1} ${y1}L${x2} ${y2}${side(0.55)}${side(-0.55)}`
}

/** Silver dish cover, 36 wide, standing on y. */
export function Cloche({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-steel" d="M-17 0a17 15 0 0 1 34 0z" />
      <circle className="s-steel" cx="0" cy="-17" r="3" />
      <path className="s-paper" d="M-11-4a11 9 0 0 1 7-7l1 3a8 7 0 0 0-5 4z" />
    </g>
  )
}

/** Waiter, 110 tall. tray: carries a dish on the raised hand. ill: pale, with a plaster and closed eyes. */
export function Waiter({ x, y, size, tone = 's-ink', tray, ill, flip }: At & { tone?: string; tray?: boolean; ill?: boolean; flip?: boolean }) {
  return (
    <g transform={`${place(x, y, size)}${flip ? ' scale(-1 1)' : ''}`}>
      <path className="s-ink" d="M-12-46h24l3 46H3l-3-32-3 32h-12z" />
      <path className="s-paper" d="M-15-80l-10 32h8l8-20z" />
      {tray
        ? <><path className="s-paper" d="M12-81l15 6 5-23h7l-6 33-18-6z" /><path className="s-steel" d="M16-101h40v4H16z" /><Cloche x={36} y={-101} /></>
        : <path className="s-paper" d="M15-80l10 32h-8l-8-20z" />}
      <path className="s-paper" d="M-15-81q15-8 30 0v40h-30z" />
      <path className={tone} d="M-15-81l8-3 7 22 7-22 8 3v41h-30z" />
      <path className="s-red" d="M-7-86l7 4 7-4v9l-7-4-7 4z" />
      <circle className={ill ? 's-sun' : 's-skin'} cx="0" cy="-99" r="12" />
      <path className="s-ink" d="M-12-100c0-9 5-14 12-14s12 5 12 14c-6-1-9-4-11-7-3 4-7 6-13 7z" />
      {ill && <path className="s-mark" style={{ strokeWidth: 1.6 }} d="M-8-99l4 4m0-4l-4 4M4-99l4 4m0-4l-4 4M-4-90q4-4 8 0" />}
    </g>
  )
}

/** Round table with a white cloth, 64 wide and 46 tall. */
export function Table({ x, y, size, food = true }: At & { food?: boolean }) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-wood" d="M-4-26h8v22h10v4h-28v-4h10z" />
      <path className="s-paper" d="M-32-38h64l4 20q-6 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0-6 5-12 0z" />
      <ellipse className="s-red" cx="0" cy="-38" rx="33" ry="4" />
      {food && <><path className="s-steel" d="M-14-42h28l-5 5h-18z" /><path className="s-orange" d="M-9-42q9-13 18 0z" /></>}
    </g>
  )
}

/** Envelope with a wax seal, 70 x 44. */
export function Letter({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <rect className="s-paper s-edge" width="70" height="44" rx="2" />
      <path className="s-mark s-fine" d="M1 2l34 24L69 2" />
      <circle className="s-red" cx="35" cy="25" r="9" />
      <path className="s-paper" d="M32 24v-2a3 3 0 0 1 6 0v2h1v6h-8v-6zM34 24h2v-2a1 1 0 0 0-2 0z" />
    </g>
  )
}

/** Waiter's jacket on a hook, 40 x 52. y is the hook. */
export function Jacket({ x, y, size, className = 's-paper' }: At & { className?: string }) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-ink" d="M-5-5h10v5H2v5h-4V0h-3z" />
      <path className={className} d="M-7 4h14l13 7 4 30-8 1-3-20v30h-26V22l-3 20-8-1 4-30z" />
      <path className="s-shade" d="M-1 14h2v38h-2z" />
      <path className="s-red" d="M-7 6l7 4 7-4v9l-7-4-7 4z" />
      <circle className="s-ink" cx="5" cy="24" r="1.6" /><circle className="s-ink" cx="5" cy="33" r="1.6" />
    </g>
  )
}

/** Clipboard, 76 x 96. marks: true is a tick, false a cross. */
export function Clipboard({ x, y, size, marks }: At & { marks: boolean[] }) {
  return (
    <g transform={place(x, y, size)}>
      <rect className="s-wood" width="76" height="96" rx="5" />
      <rect className="s-paper" x="6" y="12" width="64" height="78" />
      <path className="s-steel" d="M22 4h10a6 6 0 0 1 12 0h10v13H22z" />
      {marks.map((ok, i) => (
        <g key={i} transform={`translate(12 ${24 + i * 22})`}>
          <path className="s-steel" d="M24 5h28v5H24z" />
          {ok ? <path className="s-tick" d="M1 7l5 6L16 1" /> : <path className="s-red" d="M0 3l3-3 5 5 5-5 3 3-5 5 5 5-3 3-5-5-5 5-3-3 5-5z" />}
        </g>
      ))}
    </g>
  )
}

/** Walk-through scanner, 90 wide and 130 tall, standing on y. */
export function Scanner({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-steel" d="M0 0v-130h90V0H74v-108H16V0z" />
      <path className="s-ink" d="M10-126h70v14H10z" />
      <circle className="s-red" cx="20" cy="-119" r="4" /><circle className="s-window" cx="33" cy="-119" r="4" />
      <path className="s-orange" d="M44-121h30v4H44z" />
      <path className="s-orange" opacity=".55" d="M16-88h58v4H16zM16-60h58v4H16zM16-32h58v4H16z" />
    </g>
  )
}

/** Egg timer: a white egg with a red dial, 34 x 42, standing on y. */
export function EggTimer({ x, y, size }: At) {
  return (
    <g transform={place(x, y, size)}>
      <path className="s-paper s-edge" d="M0 0c-22 0-20-42 0-42s22 42 0 42z" />
      <path className="s-red" d="M-16-20h32v5h-32z" />
      <path className="s-mark" style={{ strokeWidth: 2 }} d="M0-20v-8M-7-20v-4M7-20v-4" />
    </g>
  )
}

/** Plate with a dish: which kitchen. */
export function Dish({ x, y, size, kind }: At & { kind: 'pizza' | 'sushi' | 'soup' }) {
  return (
    <g transform={place(x, y, size)}>
      {kind === 'pizza' && <><path className="s-orange" d="M-20-14q20-10 40 0L0 20z" /><path className="s-wood" d="M-22-13q22-13 44 0l-2 5q-20-11-40 0z" /><circle className="s-red" cx="-6" cy="-5" r="4" /><circle className="s-red" cx="6" cy="-4" r="4" /><circle className="s-red" cx="0" cy="7" r="4" /></>}
      {kind === 'sushi' && [-11, 12].map((cx) => <g key={cx}><circle className="s-ink" cx={cx} cy="2" r="11.5" /><circle className="s-paper" cx={cx} cy="2" r="8.5" /><circle className="s-orange" cx={cx} cy="2" r="4.5" /></g>)}
      {kind === 'soup' && <><path className="s-shirt" d="M-22-2h44c0 13-9 19-14 20H-8c-5-1-14-7-14-20z" /><path className="s-window" d="M-19-3h38v3h-38z" /><path className="s-mark s-fine" d="M-7-8q-4-4 0-8M4-8q-4-4 0-8" /></>}
    </g>
  )
}
