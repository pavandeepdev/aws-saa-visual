import type { ReactNode } from 'react'
import { Glyph, Ground, makeScene, Person, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

const UP = 284 // top of the upper floor
const DOWN = 490 // top of the ground floor

/** Shared legs and body. x is the centre, y the floor. The head is up to each robot, because the head is its job. */
function Robot({ x, y, color = 's-steel', children, h = 58 }: { x: number; y: number; color?: string; children?: ReactNode; h?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="s-ink" d="M-22 0v-8h8v-14h8V0zM6 0v-22h8v14h8v8z" />
      <rect className={color} x="-30" y={-20 - h} width="60" height={h} rx="8" />
      <rect className="s-ink" x="-8" y={-30 - h} width="16" height="12" />
      {children}
    </g>
  )
}

function Hall() {
  return (
    <>
      <Skyline />
      <Ground />
      <path className="s-ink" d="M0 104V84L100 40v44l100-44v44l100-44v44l100-44v44l100-44v44l100-44v64z" />
      {[0, 1, 2, 3, 4, 5].map((i) => <path key={i} className="s-window" d={`M${22 + i * 100} 86l66-29v29z`} />)}
      <rect className="s-room" y="104" width="600" height="396" />
      <rect className="s-ink" y={UP} width="600" height="10" />
      <path className="s-steel" d={`M0 ${UP + 10}h600v5H0z`} />
      <rect className="s-floor" y={DOWN} width="600" height="10" />
    </>
  )
}

const bubble = 's-paper s-edge'

function Senses({ part }: { part: Part }) {
  return (
    <>
      <Hall />
      {part(1, (
        <g>
          <path className="s-wood" d="M22 490V310h8v180zM128 490V310h8v180z" />
          <rect className="s-wood" x="12" y="320" width="134" height="140" rx="4" />
          <rect className="s-paper" x="20" y="328" width="118" height="124" />
          <Word x={48} y={350} on="light">In</Word>
          <Word x={110} y={350} on="light">Out</Word>
          <Glyph name="camerafilm" x={34} y={358} size={28} />
          <Glyph name="eye" x={96} y={358} size={28} />
          <Glyph name="topic" x={34} y={390} size={28} />
          <Glyph name="file" x={96} y={390} size={28} />
          <Glyph name="file" x={34} y={421} size={28} />
          <Glyph name="topic" x={96} y={421} size={28} />
          <path className="s-mark s-fine" d="M68 372h18M68 404h18M68 434h18" />
        </g>
      ))}
      {part(2, (
        <g>
          <Robot x={92} y={UP} color="s-shirt">
            <path className="s-mark" d="M30-62l26-14" />
            <rect className="s-shirt" x="-46" y="-134" width="92" height="50" rx="12" />
            {[-23, 23].map((x) => (
              <g key={x}>
                <circle className="s-ink" cx={x} cy="-112" r="28" />
                <circle className="s-paper" cx={x} cy="-112" r="22" />
                <circle className="s-orange" cx={x + 6} cy="-110" r="11" />
                <circle className="s-ink" cx={x + 8} cy="-110" r="5" />
              </g>
            ))}
          </Robot>
          <rect className="s-wood" x="146" y="136" width="66" height="84" />
          <rect className="s-window" x="152" y="142" width="54" height="72" />
          <Person x={179} y={168} className="s-red" />
          <path className="s-cord" d="M160 164v-10h10M188 154h10v10M198 178v10h-10M170 188h-10v-10" />
          <Word x={179} y={244}>Face</Word>
        </g>
      ))}
      {part(3, (
        <g>
          <Robot x={302} y={UP} color="s-orange" h={66}>
            <rect className="s-steel" x="-40" y="-140" width="80" height="46" rx="6" />
            <circle className="s-window" cx="-18" cy="-126" r="6" />
            <circle className="s-window" cx="18" cy="-126" r="6" />
            <rect className="s-ink" x="-30" y="-112" width="60" height="11" />
            <rect className="s-ink" x="-24" y="-66" width="48" height="8" />
            <path className="s-paper s-edge" d="M-22-60h44v44h-44z" />
            <path className="s-mark s-fine" d="M-22-49h44M-22-38h44M-22-27h44M-6-60v44" />
          </Robot>
          <path className="s-paper s-edge" d="M224 138h44v54h-44z" transform="rotate(-14 246 165)" />
          <path className="s-line" d="M232 154l24-6M235 164l28-7M237 174l28-7" />
          <path className="s-tick" d="M242 184l5 4 9-9" />
          <path className="s-mark s-fine" d="M280 214l-24-22" />
          <Word x={362} y={214}>Form</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <Robot x={502} y={UP} color="s-shirt">
            <circle className="s-steel" cx="-50" cy="-112" r="30" />
            <circle className="s-orange" cx="-50" cy="-112" r="18" />
            <circle className="s-ink" cx="-50" cy="-112" r="6" />
            <circle className="s-steel" cx="50" cy="-112" r="30" />
            <circle className="s-orange" cx="50" cy="-112" r="18" />
            <circle className="s-ink" cx="50" cy="-112" r="6" />
            <rect className="s-shirt" x="-30" y="-134" width="60" height="48" rx="8" />
            <path className="s-paper" d="M-18-118h12v6h-12zM6-118h12v6H6zM-10-100h20v4h-20z" />
            <path className="s-paper s-edge" d="M-22-66h44v50h-44z" />
            <path className="s-line" d="M-16-54h32M-16-44h32M-16-34h20" />
            <path className="s-orange" d="M8-30l22-28 7 5-22 28-9 4z" />
          </Robot>
          <path className="s-arrow on" d="M424 150c-6 10-6 32 0 42M412 142c-10 16-10 42 0 58" />
          <Word x={436} y={246}>Sound</Word>
        </g>
      ))}
      {part(5, (
        <g>
          <path className="s-wood" d="M196 484V398h8v86zM160 392h84v10h-84zM176 484h48v8h-48z" />
          {/* Parrot */}
          <path className="s-shirt" d="M184 398l-18 70 22-8 10-60z" />
          <path className="s-red" d="M172 398c-10-40 4-80 36-82 28-2 38 22 30 44-6 20-8 30-22 40z" />
          <path className="s-shirt" d="M180 390c-8-22-2-42 12-50 12 14 14 36 6 52z" />
          <path className="s-orange" d="M186 372l14-4M188 382l12-3" style={{ stroke: 'var(--orange)', strokeWidth: 4 }} />
          <circle className="s-paper" cx="220" cy="334" r="10" />
          <circle className="s-ink" cx="222" cy="334" r="5" />
          <path className="s-orange" d="M234 326c20-4 28 6 28 18-10-4-18-4-28-2zM233 348c10 0 16 4 20 10-10 4-18 2-22-4z" />
          <circle className="s-steel" cx="200" cy="358" r="3" /><circle className="s-steel" cx="206" cy="380" r="3" />
          <path className="s-ink" d="M206 316v-10h4v10z" /><circle className="s-orange" cx="208" cy="303" r="5" />
          <path className="s-mark s-fine" d="M196 398v6M212 398v6" />
          <path className={bubble} d="M256 430l28-6 28 6v44l-28-6-28 6z" />
          <path className="s-mark s-fine" d="M284 424v44" />
          <path className="s-line" d="M262 442l16-3M262 452l16-3M290 439l16 3M290 449l16 3" />
          <path className="s-arrow on" d="M274 322c6 10 6 24 0 34M288 314c10 16 10 34 0 50" />
          <Word x={300} y={408}>Reads aloud</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <Robot x={466} y={DOWN} color="s-steel">
            <rect className="s-steel" x="-34" y="-132" width="68" height="46" rx="8" />
            <path className="s-ink" d="M-20-118h12v8h-12zM8-118h12v8H8zM-14-100h28v5h-28z" />
            <path className="s-mark" d="M-30-62l-30-22M30-62l30-22" />
            <path className="s-ink" d="M-64-160h5v110h-5zM59-160h5v110h-5z" />
            <path className="s-red" d="M-120-160h56v14h-56z" /><path className="s-paper" d="M-120-146h56v14h-56z" /><path className="s-shirt" d="M-120-132h56v14h-56z" />
            <path className="s-shirt" d="M64-160h19v42H64z" /><path className="s-paper" d="M83-160h19v42H83z" /><path className="s-red" d="M102-160h18v42h-18z" />
          </Robot>
          <Word x={379} y={402}>Hello</Word>
          <Word x={566} y={402} small>Bonjour</Word>
        </g>
      ))}
    </>
  )
}

function Minds({ part }: { part: Part }) {
  return (
    <>
      <Hall />
      {part(7, (
        <g>
          <Robot x={96} y={UP} color="s-shirt">
            <rect className="s-steel" x="-34" y="-136" width="68" height="50" rx="14" />
            <path className="s-ring" d="M-36-112c0-44 72-44 72 0" />
            <rect className="s-orange" x="-44" y="-122" width="14" height="28" rx="5" />
            <rect className="s-orange" x="30" y="-122" width="14" height="28" rx="5" />
            <path className="s-mark s-fine" d="M-36-96c2 12 10 14 20 14" />
            <circle className="s-orange" cx="-13" cy="-83" r="5" />
            <circle className="s-ink" cx="-12" cy="-114" r="5" /><circle className="s-ink" cx="14" cy="-114" r="5" />
            <path className="s-mark s-fine" d="M-8-100c6 5 14 5 20 0" />
          </Robot>
          <path className="s-wood" d="M44 240h156v12H44zM54 252h10v32H54zM180 252h10v32h-10z" />
          <path className="s-red" d="M144 218h44l6 22h-56zM138 208c0-10 56-10 56 0v10h-14v-7h-28v7h-14z" />
          <circle className="s-paper" cx="166" cy="229" r="7" />
          <path className={bubble} d="M140 122h64v44h-40l-14 14v-14h-10z" />
          <path className="s-ink" d="M156 140h8v8h-8zM170 140h8v8h-8zM184 140h8v8h-8z" />
          <Word x={152} y={274}>Calls</Word>
        </g>
      ))}
      {part(8, (
        <g>
          <Robot x={286} y={UP} color="s-orange" h={66}>
            <rect className="s-steel" x="-32" y="-140" width="64" height="46" rx="8" />
            <path className="s-ink" d="M-20-124h12v7h-12zM8-124h12v7H8z" />
            <path className="s-mark s-fine" d="M-12-106c8 6 16 6 24 0" />
            <path className="s-paper s-edge" d="M-24-34a24 24 0 0 1 48 0z" />
            <path className="s-mark s-fine" d="M0-34l13-13" />
            <circle className="s-red" cx="-16" cy="-40" r="4" /><circle className="s-shirt" cx="16" cy="-40" r="4" />
          </Robot>
          <path className={bubble} d="M330 176h50v40h-50z" />
          <path className="s-mark s-fine" d="M330 177l25 20 25-20" />
          <path className="s-mark" d="M314 212l16-8" />
          <circle className="s-red" cx="232" cy="140" r="17" />
          <path className="s-mark s-fine" d="M224 149c4-7 12-7 16 0M226 135v3M238 135v3" />
          <circle className="s-sun" cx="350" cy="140" r="17" />
          <path className="s-mark s-fine" d="M342 144c4 7 12 7 16 0M344 134v3M356 134v3" />
          <Word x={356} y={244}>Mood</Word>
        </g>
      ))}
      {part(9, (
        <g>
          <rect className="s-wood" x="506" y="116" width="82" height="168" />
          {[122, 162, 202, 242].map((y, r) => (
            <g key={y}>
              <rect className="s-ink" x="512" y={y} width="70" height="34" />
              {[0, 1, 2, 3, 4].map((i) => <rect key={i} className={['s-red', 's-orange', 's-shirt', 's-paper', 's-steel'][(i + r) % 5]} x={515 + i * 13} y={y + 4 + ((i + r) % 3) * 3} width="11" height={30 - ((i + r) % 3) * 3} />)}
            </g>
          ))}
          <Robot x={460} y={UP} color="s-shirt">
            <circle className="s-steel" cx="0" cy="-140" r="12" />
            <rect className="s-steel" x="-32" y="-132" width="64" height="46" rx="16" />
            <circle className="s-paper s-edge" cx="-13" cy="-112" r="11" /><circle className="s-paper s-edge" cx="15" cy="-112" r="11" />
            <path className="s-mark s-fine" d="M-2-112h6" />
            <circle className="s-ink" cx="-12" cy="-111" r="4" /><circle className="s-ink" cx="16" cy="-111" r="4" />
            <path className="s-paper" d="M-14-78l14 14 14-14z" />
          </Robot>
          <path className={bubble} d="M396 214h34v44h-34z" />
          <path className="s-orange" d="M400 228h26v8h-26z" />
          <path className="s-line" d="M401 222h24M401 243h24M401 250h16" />
          <Word x={405} y={276}>Page 4</Word>
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-red" d="M10 322h190l10 24H0z" />
          <path className="s-paper" d="M34 322h26l-4 24H26zM86 322h26v24H84zM140 322h26l6 24h-30z" />
          <Robot x={64} y={DOWN} color="s-shirt">
            <rect className="s-steel" x="-32" y="-132" width="64" height="46" rx="8" />
            <circle className="s-ink" cx="-12" cy="-112" r="5" /><circle className="s-ink" cx="14" cy="-112" r="5" />
            <path className="s-mark s-fine" d="M-12-98c8 7 18 7 26 0" />
            <path className="s-paper" d="M-18-72h36v50h-36z" />
            <path className="s-orange" d="M0-40l-10-10c-6-8 4-16 10-8 6-8 16 0 10 8z" />
            <path className="s-mark" d="M30-56l22-4" />
          </Robot>
          <path className="s-orange" d="M116 412h36v24h-36z" /><path className="s-red" d="M131 412h6v24h-6z" /><path className="s-red" d="M116 402h36v10h-36zM134 402c-16-14-16-18-4-16l4 10 4-10c12-2 12 2-4 16z" />
          <path className="s-ink" d="M174 456h10v34h-10zM188 456h10v34h-10z" />
          <Person x={186} y={412} className="s-red" />
          <Word x={140} y={376}>For you</Word>
        </g>
      ))}
      {part(11, (
        <g>
          <path className="s-wood" d="M314 436h262v14H314zM328 450h12v40h-12zM550 450h12v40h-12z" />
          {/* The sage */}
          <path className="s-shirt" d="M236 490c-4-60 8-84 36-84s42 24 38 84z" />
          <circle className="s-skin" cx="274" cy="376" r="22" />
          <path className="s-paper" d="M252 380c0 34 12 60 24 68 12-10 22-36 20-68-8 10-14 8-22 6-8 2-16 2-22-6z" />
          <path className="s-paper" d="M252 372c-2-26 10-32 22-32s24 8 22 32l-8-14h-28z" />
          <path className="s-ink" d="M264 372h7v5h-7zM280 372h7v5h-7z" />
          <path className="s-orange" d="M248 352l26-44 28 44z" /><circle className="s-paper" cx="274" cy="330" r="5" />
          <path className="s-shirt" d="M296 420l32-10 4 12-34 14z" /><circle className="s-skin" cx="334" cy="414" r="8" />
          <path className="s-steel" d="M334 412l38-26 6 8-38 26z" /><path className="s-ring" d="M392 376a11 11 0 1 0 2 14" />
          {/* Robot in pieces */}
          <rect className="s-steel" x="410" y="380" width="60" height="56" rx="8" />
          <circle className="s-ink" cx="428" cy="408" r="10" /><circle className="s-orange" cx="452" cy="408" r="10" />
          <path className="s-steel" d="M412 324h56v40h-56z" /><circle className="s-window" cx="428" cy="342" r="6" /><circle className="s-window" cx="452" cy="342" r="6" />
          <path className="s-mark s-fine" d="M440 364v16" strokeDasharray="4 4" /><path className="s-wire" d="M428 364c-6 8 4 8-2 16M452 364c6 8-4 8 2 16" />
          <path className="s-ink" d="M438 312h4v12h-4z" /><circle className="s-orange" cx="440" cy="310" r="5" />
          <Glyph name="gear" x={486} y={398} size={38} /><Glyph name="gear" x={526} y={408} size={28} />
          <Word x={530} y={366}>Build</Word>
          <Word x={530} y={388}>your own</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A workshop hall with a job board at the door, a robot with huge eyes, one that eats a form, one with huge ears, a robot parrot and one with two flags',
    spots: { 1: [79, 304], 2: [24, 126], 3: [356, 126], 4: [406, 126], 5: [168, 318], 6: [466, 338] },
    draw: (part) => <Senses part={part} />,
  },
  {
    label: 'More robots: a phone operator, one with a mood dial, a librarian, a shop assistant with a present, and an old wise man who builds a robot',
    spots: { 7: [24, 126], 8: [286, 126], 9: [404, 126], 10: [22, 366], 11: [226, 318] },
    draw: (part) => <Minds part={part} />,
  },
])
