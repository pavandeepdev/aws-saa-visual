import type { ReactNode } from 'react'
import { Glyph, Ground, makeScene, Person, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

const flame = (x: number, y: number, s = 1) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path className="s-red" d="M0 0c-18-4-24-20-14-36 2 8 6 10 9 9-4-16 4-26 12-34 0 14 18 22 16 40-1 14-10 21-23 21z" />
    <path className="s-orange" d="M1-1c-11-2-13-12-6-21 3 5 6 3 6-5 8 6 12 13 10 19-1 5-5 7-10 7z" />
  </g>
)

const Wheel = ({ x, y = 436, r = 15 }: { x: number; y?: number; r?: number }) => <g><circle className="s-ink" cx={x} cy={y} r={r} /><circle className="s-steel" cx={x} cy={y} r={r * 0.45} /></g>

/** Outline of a spare home; children are what already stands. */
function Plot({ x, children }: { x: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} 0)`}>
      {children}
      <path className="s-mark s-fine" style={{ stroke: 'var(--soft)' }} strokeDasharray="6 5" d="M6 262v-58l38-30 38 30v58" />
    </g>
  )
}
const home = (scale: number) => (
  <g transform={`translate(44 262) scale(${scale})`}>
    <path className="s-paper" d="M-36 0v-56h72V0z" /><path className="s-red" d="M-44-56L0-90l44 34z" />
    <path className="s-orange" d="M-26-44h20v18h-20zM8-44h20v18H8z" /><path className="s-ink" d="M-8 0v-22H8V0z" />
  </g>
)

function Yard({ part }: { part: Part }) {
  return (
    <>
      <circle className="s-sun" cx="556" cy="40" r="26" />
      <Skyline />
      <Ground />
      {part(1, (
        <g>
          <g transform="rotate(-5 86 70)">
            <rect className="s-paper s-edge" x="34" y="26" width="104" height="88" />
            <rect className="s-window" x="43" y="35" width="86" height="58" />
            <path className="s-paper" d="M66 92V68h40v24z" /><path className="s-red" d="M60 68l26-18 26 18z" />
          </g>
          <path className="s-paper" d="M218 122V66h92v56z" /><path className="s-ink" d="M206 68l58-36 58 36z" />
          <path className="s-ink" d="M230 80h20v20h-20zM278 80h20v20h-20zM256 122V96h16v26z" />
          {flame(240, 82, 0.8)}{flame(288, 84, 0.8)}{flame(262, 50, 0.65)}
          <circle className="s-ink" cx="438" cy="72" r="46" /><circle className="s-paper" cx="438" cy="72" r="38" />
          <path className="s-mark" d="M438 72V44M438 72l20 12" /><path className="s-mark s-fine" d="M438 38v5M438 101v5M404 72h5M467 72h5" />
          <path className="s-mark" style={{ stroke: '#e2483a' }} d="M204 100h-48m12-10l-12 10 12 10" />
          <path className="s-mark" style={{ stroke: '#1f6fae' }} d="M326 100h52m-12-10l12 10-12 10" />
          <Word x={92} y={142}>Last copy</Word><Word x={438} y={142}>Back again</Word>
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-ground" d="M0 262h600v22H0z" />
          <Plot x={20}><rect className="s-wood" x="22" y="228" width="44" height="34" /><circle className="s-key" cx="34" cy="214" r="8" /><path className="s-key" d="M42 214h24m-5 0v8m-8-8v8" /></Plot>
          <Plot x={166}><path className="s-steel" d="M26 252h36v10H26z" />{flame(42, 252, 0.8)}</Plot>
          <Plot x={312}>{home(0.55)}</Plot>
          <Plot x={458}>{home(1)}</Plot>
          <Word x={64} y={280} small>Key</Word><Word x={210} y={280} small>Flame</Word><Word x={356} y={280} small>Small</Word><Word x={502} y={280} small>Twin</Word>
        </g>
      ))}
      {part(3, (
        <g>
          <path className="s-steel" d="M20 330h70v106H20z" /><ellipse className="s-far" cx="55" cy="330" rx="35" ry="10" /><path className="s-shirt" d="M28 372h54v58H28z" />
          <path className="s-steel" d="M196 330h70v106h-70z" /><ellipse className="s-far" cx="231" cy="330" rx="35" ry="10" /><path className="s-shirt" d="M204 404h54v26h-54z" />
          <path className="s-mark" style={{ strokeWidth: 12, stroke: '#e2483a' }} d="M90 414c20 0 14-30 34-30M162 384c20 0 14 30 34 30" />
          <path className="s-orange" d="M120 370h14v28h-14zM152 366h14v36h-14z" /><path className="s-key" d="M134 384h18" />
          <Word x={143} y={352} small>Adapter</Word>
          <Word x={55} y={318} small>Old</Word><Word x={231} y={318} small>New</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <path className="s-ink" d="M296 368h7v68h-7zM366 368h7v68h-7z" /><path className="s-wire" d="M300 370l70 64M370 370l-70 64" />
          <path className="s-shirt" d="M286 312h98v58h-98z" /><path className="s-red" d="M280 314l55-24 55 24z" />
          <path className="s-tick" style={{ strokeWidth: 8 }} d="M266 424h69v-54" />
          <path className="s-steel" d="M390 408h30l-5 28h-20z" /><path className="s-wire" style={{ stroke: 'var(--soft)' }} d="M391 408c0-20 28-20 28 0" />
          <Word x={335} y={350} on="dark">Aurora</Word>
        </g>
      ))}
      {part(5, (
        <g>
          <rect className="s-steel" x="430" y="346" width="110" height="66" rx="30" /><path className="s-shade" d="M430 380h110v2c0 18-12 30-30 30h-50c-18 0-30-12-30-30z" />
          <path className="s-red" d="M544 358h28l20 28v32h-48z" /><path className="s-window" d="M552 366h17l13 20h-30z" /><path className="s-ink" d="M426 412h166v10H426z" />
          <Wheel x={452} y={426} /><Wheel x={486} y={426} /><Wheel x={568} y={426} />
          <Word x={485} y={386}>200 TB</Word>
          <path className="s-tick" style={{ strokeWidth: 4, stroke: '#2e8b57' }} d="M420 474c30-20 40 20 70 0s40 16 62-2" />
          <path className="s-orange" d="M550 464l20-6 4 12-20 6z" /><circle className="s-shirt" cx="582" cy="470" r="3" /><circle className="s-shirt" cx="590" cy="478" r="3" />
        </g>
      ))}
      {part(6, (
        <g>
          <path className="s-steel" d="M96 512h190v10H96z" /><path className="s-orange" d="M50 522v-24l16-20h30v44z" /><path className="s-window" d="M60 498l10-13h16v13z" />
          <Wheel x={74} y={524} r={13} /><Wheel x={210} y={526} r={11} /><Wheel x={238} y={526} r={11} /><Wheel x={266} y={526} r={11} />
          <path className="s-paper" d="M130 512v-40h112v40z" /><path className="s-red" d="M120 474l66-26 66 26z" /><path className="s-window" d="M144 482h20v16h-20zM208 482h20v16h-20z" /><path className="s-ink" d="M178 512v-26h16v26z" />
          <Person x={330} y={462} /><path className="s-orange" d="M317 454c2-14 24-14 26 0h6v4h-38v-4z" />
          <g transform="rotate(8 362 492)"><rect className="s-paper s-edge" x="348" y="474" width="28" height="36" /><path className="s-tick s-thin" d="M353 484l4 4 7-8M353 498l4 4 7-8" /></g>
        </g>
      ))}
    </>
  )
}

function Station({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* The station: upper floor and garage */}
      <path className="s-red" d="M20 96h400v344H20z" />
      <path className="s-ink" d="M12 86h416v12H12zM150 78h8v10h-8zM282 78h8v10h-8z" />
      <rect className="s-red" x="136" y="44" width="168" height="36" rx="4" /><Word x={220} y={69} on="dark">Fire station</Word>
      <rect className="s-room" x="32" y="106" width="376" height="142" /><rect className="s-room" x="32" y="262" width="376" height="178" />
      <rect className="s-floor" x="32" y="238" width="376" height="10" />
      {part(9, (
        <g>
          <circle className="s-red" cx="66" cy="172" r="18" /><circle className="s-paper" cx="66" cy="172" r="9" />
          <path className="s-wire" style={{ stroke: 'var(--soft)' }} d="M84 172h24M108 134v76M108 134h20M108 172h20M108 210h20" />
          {[116, 154, 192].map((y) => <Glyph key={y} name="bell" x={128} y={y} size={36} />)}
          <path className="s-steel" d="M178 212h60v26h-60z" /><path className="s-red" d="M172 212h72v7h-72z" /><path className="s-paper" d="M186 196h42v18h-42z" /><path className="s-line" d="M192 203h30M192 209h20" />
          <Word x={210} y={184} small>Missed</Word>
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-steel" d="M260 150h8v88h-8z" />
          <rect className="s-red" x="276" y="158" width="40" height="80" rx="12" /><path className="s-ink" d="M288 146h16v14h-16zM300 144h22v7h-22z" /><path className="s-wire" style={{ strokeWidth: 5 }} d="M290 152c-22 4-22 26-18 44" />
          <rect className="s-paper" x="280" y="182" width="32" height="26" /><Word x={296} y={201} on="light" small>TTL</Word>
        </g>
      ))}
      {part(8, (
        <g>
          <rect className="s-ink" x="332" y="150" width="72" height="88" rx="4" /><rect className="s-steel" x="338" y="156" width="60" height="76" />
          <circle className="s-paper s-edge" cx="368" cy="188" r="21" /><path className="s-mark s-fine" d="M368 188v-14M368 188l10 6" />
          <path className="s-ink" d="M328 164h9v16h-9zM328 206h9v16h-9z" /><path className="s-mark s-fine" d="M368 212v16M360 216l16 8M376 216l-16 8" />
        </g>
      ))}
      {part(7, (
        <g>
          <path className="s-red" d="M64 338h226v78H64z" /><path className="s-red" d="M290 332h48l24 40v44h-72z" /><path className="s-window" d="M300 342h32l16 28h-48z" />
          <path className="s-paper" d="M64 384h298v8H64z" /><path className="s-ink" d="M58 416h306v8H58z" />
          <rect className="s-steel" x="78" y="346" width="60" height="30" /><rect className="s-steel" x="148" y="346" width="60" height="30" />
          <path className="s-steel" d="M70 320h206v8H70z" /><path className="s-line" d="M84 320v18M108 320v18M132 320v18M156 320v18M180 320v18M204 320v18M228 320v18M252 320v18" />
          <path className="s-shirt" d="M304 322h22v10h-22z" />
          <Wheel x={108} y={422} r={18} /><Wheel x={306} y={422} r={18} />
          <g className="s-steel" opacity="0.8"><circle cx="50" cy="414" r="8" /><circle cx="42" cy="400" r="10" /><circle cx="50" cy="382" r="7" /></g>
          <Word x={210} y={292}>Engine running</Word>
        </g>
      ))}
      {part(11, (
        <g>
          {['s-orange', 's-steel', 's-shirt'].map((tone, i) => (
            <g key={tone} transform={`translate(${470 + i * 42} 0)`}>
              <path className="s-ink" d="M0 296h40v144H0z" /><path className={tone} d="M5 302h30v138H5z" /><rect className="s-window" x="10" y="314" width="20" height="24" /><circle className="s-ink" cx="29" cy="376" r="3.5" />
            </g>
          ))}
          <Glyph name="thief" x={426} y={392} size={48} />
        </g>
      ))}
      {part(12, (
        <g>
          <Person x={470} y={70} /><Person x={568} y={70} />
          <path className="s-red" d="M498 52c2-30 40-30 42 0h8v7h-58v-7z" /><rect className="s-paper" x="510" y="34" width="18" height="16" /><text className="s-text s-small s-on-paper" x="519" y="48">1</text>
          <path className="s-mark s-fine" style={{ stroke: 'var(--soft)' }} d="M488 82h58m-10-8l10 8-10 8" />
          <path className="s-steel" d="M440 116h152v10H440z" />
          <Word x={519} y={148}>Same number</Word>
        </g>
      ))}
      {part(13, (
        <g>
          <ellipse className="s-shirt" cx="50" cy="486" rx="44" ry="13" />
          {[122, 178, 234, 290, 346].map((x) => <Person key={x} x={x} y={452} />)}
          {[150, 206, 262, 318].map((x) => <g key={x}><path className="s-steel" d={`M${x - 10} 478h20l-3 18h-14z`} /><path className="s-wire" style={{ stroke: 'var(--soft)' }} d={`M${x - 9} 478c0-13 18-13 18 0`} /></g>)}
          <path className="s-wood" d="M392 494h92v-8h-92z" />{flame(414, 488, 0.62)}{flame(438, 488, 0.7)}{flame(464, 488, 0.62)}
          <Word x={52} y={522} on="dark">One lake</Word><Word x={262} y={522} on="dark">Hand to hand</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A photo, a burning house and a clock at the top. Below, four spare homes from a key to a full house. Two water tanks joined by a hose with an adapter, a water tower, a tanker truck and a house on a low-loader',
    spots: { 1: [180, 46], 2: [142, 200], 3: [143, 420], 4: [410, 302], 5: [485, 326], 6: [296, 486] },
    draw: (part) => <Yard part={part} />,
  },
  {
    label: 'A fire station cut open: an alarm with three bells, an extinguisher and a safe with a clock above, a fire engine below. Three fire doors with a masked visitor, two firefighters passing on a helmet, and a bucket chain in front',
    spots: { 7: [386, 292], 8: [368, 128], 9: [66, 128], 10: [296, 124], 11: [532, 270], 12: [440, 40], 13: [512, 470] },
    draw: (part) => <Station part={part} />,
  },
])
