import { Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** Head only, for the knots of the net. */
function Face({ x, y, hair = 's-ink' }: { x: number; y: number; hair?: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle className="s-paper s-edge" r="15" />
      <circle className="s-skin" cy="1" r="10" />
      <path className={hair} d="M-10 0c0-8 4-12 10-12s10 4 10 12c-5-1-8-3-10-6-2 3-5 5-10 6z" />
    </g>
  )
}

function Sheet({ x, y, turn = 0, size = 1 }: { x: number; y: number; turn?: number; size?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${size})`}>
      <path className="s-paper s-edge" d="M-17-21h24l10 10v32h-34z" />
      <path className="s-line" d="M-11-6h22M-11 3h22M-11 12h15" />
    </g>
  )
}

function Pedestal({ x, y, w }: { x: number; y: number; w: number }) {
  return (
    <>
      <rect className="s-steel" x={x - w / 2 - 4} y={y} width={w + 8} height="8" />
      <rect className="s-paper s-edge" x={x - w / 2} y={y + 8} width={w} height="38" />
    </>
  )
}

function RedColumn({ x }: { x: number }) {
  return (
    <g transform={`translate(${x} 0)`}>
      <rect className="s-paper s-edge" x="-19" y="356" width="38" height="9" />
      <rect className="s-red" x="-13" y="365" width="26" height="103" />
      <path className="s-mark s-light s-fine" d="M-13 385h26M-13 405h26M-13 425h26M-13 445h26" />
      <rect className="s-paper s-edge" x="-19" y="468" width="38" height="13" />
    </g>
  )
}

function Stores({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <path className="s-paper" d="M64 104L600 26v78z" />
      <path className="s-shade" d="M64 104L600 92v12z" />
      <path className="s-ink" d="M8 104L600 14v14L64 104z" />
      <Word x={440} y={82} on="light">Where data lives</Word>
      <rect className="s-ink" x="24" y="102" width="576" height="402" />
      <Room x={34} y={112} w={180} h={184} />
      <Room x={224} y={112} w={180} h={184} />
      <Room x={414} y={112} w={180} h={184} />
      <Room x={34} y={306} w={166} h={188} />
      <Room x={210} y={306} w={162} h={188} />
      <Room x={382} y={306} w={212} h={188} />
      {part(1, (
        <g>
          <rect className="s-ink" x="74" y="318" width="116" height="78" rx="3" />
          <rect className="s-paper" x="79" y="323" width="106" height="68" />
          <path className="s-shirt" d="M85 329h30v24H85z" />
          <path className="s-orange" d="M121 329h26v24h-26z" />
          <path className="s-red" d="M153 329h26v36h-26z" />
          <path className="s-steel" d="M85 361h36v24H85zM127 361h20v24h-20z" />
          <path className="s-mark s-fine" d="M168 388v-14h-18v-17h-32v-10" strokeDasharray="5 4" />
          <circle className="s-red s-edge" cx="118" cy="345" r="6" />
          <Person x={117} y={414} className="s-orange" />
          <path className="s-wood" d="M46 452h142v30H46z" />
          <path className="s-steel" d="M42 446h150v8H42z" />
          <Word x={117} y={474} on="dark">Which one?</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <rect className="s-wood" x="80" y="122" width="88" height="126" rx="8" />
          <circle className="s-paper s-edge" cx="124" cy="164" r="35" />
          <path className="s-mark s-fine" d="M124 133v7M124 188v7M93 164h7M148 164h7" />
          <path className="s-mark" d="M124 144v20l15 10" />
          <path className="s-ink" d="M96 208h56v32H96z" />
          <path className="s-paper s-edge" d="M100 218h48l54 34v26H46v-8l54-28z" />
          <path className="s-cord" d="M58 270l14-8 12 6 14-22 12 16 14-10 12 14 14-20 12 10 16-4 14 10" />
          <path className="s-line" d="M58 280v-5M84 280v-5M110 280v-5M136 280v-5M162 280v-5M188 280v-5" />
        </g>
      ))}
      {part(3, (
        <g>
          <path className="s-key" d="M252 288V136M238 140v18c0 8 6 12 14 12s14-4 14-12v-18" />
          <path className="s-cord" d="M266 150l44-8 62 20M252 206l64-6 62 28M310 142l6 58 56-38M316 200l-14 54 58 6 18-32-6-66M302 254l-50-20M360 260l-44-60" />
          <Face x={310} y={142} />
          <Face x={373} y={164} hair="s-wood" />
          <Face x={318} y={201} hair="s-orange" />
          <Face x={377} y={228} />
          <Face x={302} y={256} hair="s-wood" />
          <Face x={355} y={264} hair="s-red" />
        </g>
      ))}
      {part(2, (
        <g>
          <Pedestal x={457} y={236} w={80} />
          <Pedestal x={548} y={236} w={84} />
          <path className="s-paper s-edge" d="M437 166h42v70h-42z" transform="rotate(-5 458 200)" />
          <path className="s-orange" d="M459 136c26 22 26 58 0 78-26-20-26-56 0-78z" />
          <path className="s-mark s-fine" d="M459 150v78M459 186l11-12M459 196l-11-12" />
          <path className="s-steel" d="M519 236c0-34 10-42 30-42s30 8 30 42z" />
          <path className="s-shade" d="M523 200c-6-46 6-68 26-68s32 22 26 68z" />
          <path className="s-steel" d="M523 200c-6-46 6-68 26-68s32 22 26 68l-12-4c4-34-2-46-14-46s-18 12-14 46z" />
          <ellipse className="s-paper" cx="549" cy="170" rx="15" ry="20" />
          <path className="s-paper s-edge" d="M535 165c8-10 20-10 28 0-8 10-20 10-28 0z" />
          <circle className="s-shirt" cx="549" cy="165" r="5" />
          <circle className="s-key" cx="549" cy="210" r="7" />
          <path className="s-key s-thin" d="M549 217v17m0-3h8m-8-6h6" />
          <Word x={457} y={266} on="light" small>MongoDB</Word>
          <Word x={548} y={266} on="light" small>Cassandra</Word>
        </g>
      ))}
      {part(5, (
        <g>
          <rect className="s-ink" x="222" y="342" width="140" height="92" rx="5" />
          <rect className="s-paper" x="229" y="349" width="126" height="78" />
          <rect className="s-steel" x="235" y="355" width="114" height="28" rx="14" />
          <rect className="s-paper" x="238" y="358" width="108" height="22" rx="11" />
          <Word x={246} y={375} on="light" left>mus...</Word>
          <circle className="s-ring" cx="327" cy="367" r="6" />
          <path className="s-mark" d="M331 372l7 7" />
          <path className="s-orange" d="M236 390h36v30h-36zM312 390h36v30h-36z" />
          <path className="s-steel" d="M274 390h36v30h-36z" />
          <path className="s-paper" d="M241 397h26v4h-26zM241 406h18v4h-18zM279 397h26v4h-26zM279 406h18v4h-18zM317 397h26v4h-26zM317 406h18v4h-18z" />
          <path className="s-ink" d="M280 434h24v18h-24z" />
          <path className="s-wood" d="M222 452h140v30H222z" />
          <Word x={292} y={474} on="dark">Search</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <path className="s-paper s-edge" d="M400 356l88-42 88 42z" />
          <circle className="s-red" cx="488" cy="340" r="9" />
          <RedColumn x={417} />
          <RedColumn x={464} />
          <RedColumn x={512} />
          <RedColumn x={559} />
          <rect className="s-ink" x="396" y="478" width="186" height="16" />
        </g>
      ))}
    </>
  )
}

function Tools({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <path className="s-paper" d="M536 104L0 26v78z" />
      <path className="s-shade" d="M536 104L0 92v12z" />
      <path className="s-ink" d="M592 104L0 14v14L536 104z" />
      <Word x={160} y={82} on="light">How data is used</Word>
      <rect className="s-ink" y="102" width="576" height="402" />
      <Room x={6} y={112} w={180} h={184} />
      <Room x={196} y={112} w={180} h={184} />
      <Room x={386} y={112} w={180} h={184} />
      <Room x={6} y={306} w={210} h={188} />
      <Room x={226} y={306} w={164} h={188} />
      <Room x={400} y={306} w={166} h={188} />
      {part(7, (
        <g>
          <rect className="s-ink" x="118" y="122" width="60" height="58" rx="5" />
          <rect className="s-window" x="124" y="128" width="48" height="26" />
          <Word x={148} y={147} on="light" small>$ 5</Word>
          <Word x={148} y={173} on="dark" small>per TB</Word>
          <path className="s-shirt" d="M112 250l58-14 10 48-46 4z" />
          <ellipse className="s-window" cx="141" cy="243" rx="30" ry="9" transform="rotate(-13 141 243)" />
          <Sheet x={92} y={276} turn={-70} />
          <Sheet x={118} y={262} turn={-24} size={0.8} />
          <Sheet x={36} y={280} turn={78} size={0.9} />
          <path className="s-orange" d="M33 288c-2-46 6-64 26-64s24 14 22 64z" />
          <circle className="s-skin" cx="62" cy="204" r="16" />
          <path className="s-steel" d="M44 206c-2-20 6-26 18-26s20 8 18 18H64v8z" />
          <path className="s-red" d="M40 196c-4-30 24-36 40-22-14-2-26 4-28 10-4 4-6 8-6 14z" />
          <path className="s-mark" d="M76 236l22 10" />
          <circle className="s-paper s-edge" cx="108" cy="250" r="14" style={{ opacity: 0.85 }} />
          <circle className="s-ring" cx="108" cy="250" r="14" />
        </g>
      ))}
      {part(8, (
        <g>
          <rect className="s-wood" x="300" y="146" width="68" height="138" />
          {[0, 1, 2, 3].map((r) => [0, 1].map((c) => (
            <g key={`${r}${c}`}>
              <rect className={r === 1 && c === 0 ? 's-orange' : 's-paper'} x={305 + c * 30} y={152 + r * 32} width="28" height="27" />
              <rect className="s-ink" x={314 + c * 30} y={166 + r * 32} width="10" height="4" />
            </g>
          )))}
          <Word x={334} y={136}>Catalog</Word>
          <path className="s-steel" d="M200 252h94v8h-94z" />
          <path className="s-wood" d="M206 260h10v24h-10zM278 260h10v24h-10z" />
          <path className="s-shirt" d="M224 252c-16-20-14-40 2-52v-14h26v14c16 12 18 32 2 52z" />
          <path className="s-mark s-light" d="M232 188l6 18-12 14 14 12-6 18M240 232l16-10" />
          <path className="s-orange" d="M264 252v-26h26v26z" />
          <path className="s-paper" d="M268 226l4-12h10l4 12zM268 232h18v12h-18z" />
          <path className="s-paper s-edge" d="M277 212v-8c0-14-20-14-22-4l5 3" fill="none" />
        </g>
      ))}
      {part(9, (
        <g>
          <path className="s-steel" d="M424 252v-46c0-30 20-44 50-44h26c30 0 40 18 40 40v50h-24v-26h-44v26z" />
          <path className="s-steel" d="M540 180c14 0 22 12 18 30l-6-2c2-12-2-18-12-18z" transform="translate(-6 0)" />
          <circle className="s-steel" cx="432" cy="178" r="28" />
          <path className="s-steel" d="M406 176c-8 20-6 40 0 54 4 8 14 6 14-2l-6-2c-4-16 0-30 10-40z" />
          <path className="s-shade" d="M438 154c26-8 40 8 36 30-4 20-20 28-30 18-8-12-12-34-6-48z" /><path className="s-shade" d="M438 154c26-8 40 8 36 30-4 20-20 28-30 18-8-12-12-34-6-48z" />
          <circle className="s-ink" cx="418" cy="172" r="3.5" />
          <path className="s-paper s-edge" d="M412 194c-2 12 0 18 8 22l3-6c-4-3-5-8-3-14z" />
          <Word x={509} y={206} on="light" small>Hadoop</Word>
          <path className="s-wood" d="M402 252h154v8H402z" />
          {[[418, 's-orange', 's-red'], [457, 's-shirt', 's-orange'], [496, 's-shirt', 's-orange'], [535, 's-shirt', 's-orange']].map(([x, shirt, hat], i) => (
            <g key={x} transform={`translate(${x} 0)`}>
              <path className={String(shirt)} d="M-13 286c0-9 5-12 13-12s13 3 13 12z" />
              <path className="s-mark s-fine" d={i === 0 ? 'M9 278l8-12' : 'M-10 278l-3-16M10 278l3-16'} />
              <circle className="s-skin" cy="268" r="7" />
              <path className={String(hat)} d="M-10 267c0-14 20-14 20 0z" />
            </g>
          ))}
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-shirt" d="M6 432c30-14 60 10 92-2s60-10 86 2 24 0 32-2v64H6z" />
          <path className="s-window" d="M20 452c14-8 24 6 38 0M84 446c14-8 24 6 38 0M52 474c14-8 24 6 38 0M120 470c14-8 24 6 38 0" style={{ fill: 'none', stroke: 'var(--d-window)', strokeWidth: 4 }} />
          <path className="s-wood" d="M116 424h100v10H116zM126 434h8v40h-8zM196 434h8v40h-8z" />
          <path className="s-ink" d="M106 340h8v90h-8zM166 340h8v90h-8z" />
          <path className="s-ink" d="M98 332h84v10H98z" />
          <path className="s-steel" d="M114 352h22v72h-22z" />
          <path className="s-mark s-fine" d="M114 370h22M114 388h22M114 406h22M121 352v72M129 352v72" />
          <Person x={194} y={376} className="s-red" />
          <path className="s-ink" d="M180 372h28v-6h-5v-9h-18v9h-5z" />
          <path className="s-paper s-edge" d="M34 392v34l-24 0z" />
          <path className="s-wood" d="M10 430h60l-8 14H18z" />
          <path className="s-ink" d="M34 388h4v42h-4z" />
          <path className="s-orange" d="M42 396l22 28H42z" />
          <Word x={62} y={366}>One gate</Word>
        </g>
      ))}
      {part(11, (
        <g>
          <path className="s-steel" d="M232 444h152v14H232z" />
          <circle className="s-ink" cx="246" cy="464" r="9" />
          <circle className="s-ink" cx="290" cy="464" r="9" />
          <circle className="s-ink" cx="334" cy="464" r="9" />
          <circle className="s-ink" cx="374" cy="464" r="9" />
          <path className="s-shirt" d="M236 418h26v26h-26z" />
          <path className="s-orange" d="M356 418h26v26h-26z" />
          <path className="s-shirt" d="M326 418h26v26h-26z" />
          {/* Squirrel */}
          <path className="s-red" d="M284 440c-34-4-42-40-26-66 12-20 38-18 38 0 0 12-12 14-14 8-10 10-4 24 8 34z" />
          <path className="s-red" d="M276 444c-4-34 8-46 24-46s20 20 14 46z" />
          <path className="s-paper" d="M298 444c-2-20 4-32 10-34 6 6 8 20 4 34z" />
          <path className="s-red" d="M294 372l2-16 12 12z" />
          <path className="s-red" d="M292 384c0-14 12-20 22-16 10 2 18 12 20 18-2 8-10 12-20 12-14 2-22-4-22-14z" />
          <circle className="s-ink" cx="315" cy="380" r="3.5" />
          <circle className="s-ink" cx="334" cy="386" r="3" />
          <path className="s-wood" d="M320 414h18c0 12-4 18-9 20-5-2-9-8-9-20z" /><path className="s-ink" d="M317 408h24v8h-24z" />
          <path className="s-red" d="M302 414l22 2v9l-22-2z" />
          <Word x={318} y={340}>Kafka belt</Word>
        </g>
      ))}
      {part(12, (
        <g>
          <rect className="s-ink" x="446" y="316" width="112" height="64" />
          <rect className="s-paper" x="451" y="321" width="102" height="54" />
          <path className="s-shirt" d="M458 354h14v17h-14zM496 344h14v27h-14zM534 330h14v41h-14z" />
          <path className="s-orange" d="M477 340h14v31h-14zM515 334h14v37h-14z" />
          <rect className="s-ink" x="408" y="390" width="70" height="66" />
          <rect className="s-paper" x="413" y="395" width="60" height="56" />
          <circle className="s-shirt" cx="443" cy="423" r="22" />
          <path className="s-orange" d="M443 423v-22a22 22 0 0 1 20 31z" />
          <rect className="s-ink" x="488" y="390" width="70" height="66" />
          <rect className="s-paper" x="493" y="395" width="60" height="56" />
          <path className="s-cord" d="M498 442l12-14 12 6 24-30" />
          <Person x={484} y={446} className="s-orange" />
          <rect className="s-floor" x="400" y="482" width="166" height="12" />
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'The left wing of a museum cut open: an entrance desk with a floor plan, two statues, a net of faces on a trident, a clock that prints a paper strip, a search desk and a hall of red columns',
    spots: { 1: [54, 326], 2: [434, 132], 3: [286, 280], 4: [54, 132], 5: [230, 326], 6: [402, 326] },
    draw: (part) => <Stores part={part} />,
  },
  {
    label: 'The right wing: a visitor reading files on the floor beside a price meter, a restorer\'s bench with a card cabinet, a crew under an elephant, an indoor lake with a gate, a belt with a squirrel and a wall of charts',
    spots: { 7: [26, 132], 8: [216, 132], 9: [406, 132], 10: [26, 326], 11: [246, 326], 12: [420, 326] },
    draw: (part) => <Tools part={part} />,
  },
])
