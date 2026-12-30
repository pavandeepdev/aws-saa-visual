import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** The toothed top of a castle wall. */
const Teeth = ({ x, y, n, w = 20, gap = 14, h = 18 }: { x: number; y: number; n: number; w?: number; gap?: number; h?: number }) => (
  <path className="s-steel" d={Array.from({ length: n }, (_, i) => `M${x + i * (w + gap)} ${y}h${w}v${h}h-${w}z`).join('')} />
)

function Chest({ x, y, letter, tone }: { x: number; y: number; letter?: string; tone: 's-steel' | 's-orange' }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className="s-wood" d="M0 58V22C0 6 8 0 20 0h48c12 0 20 6 20 22v36z" />
      <path className="s-ink" d="M0 22h88v5H0zM12 0h7v58h-7zM69 0h7v58h-7z" />
      <path className="s-ring" d="M36 26v-7c0-11 16-11 16 0v7" />
      <rect className={tone} x="30" y="25" width="28" height="24" rx="3" />
      {letter && <Word x={44} y={43} on="light" small>{letter}</Word>}
    </g>
  )
}

function Turret({ x }: { x: number }) {
  return (
    <g>
      <path className="s-red" d={`M${x - 6} 66L${x + 34} 14l40 52z`} />
      <rect className="s-steel" x={x} y="66" width="68" height="50" />
      <path className="s-ink" d={`M${x + 27} 108V88c0-10 14-10 14 0v20z`} />
    </g>
  )
}

function Keep({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <Turret x={40} />
      <Turret x={522} />
      <Teeth x={118} y={90} n={12} />
      <rect className="s-steel" x="36" y="108" width="558" height="396" />
      <Room x={48} y={120} w={262} h={112} />
      <Room x={320} y={120} w={262} h={112} />
      <Room x={48} y={242} w={262} h={112} />
      <Room x={320} y={242} w={262} h={112} />
      <Room x={48} y={364} w={204} h={128} />
      <Room x={262} y={364} w={320} h={128} />
      {part(5, (
        <g>
          <Word x={112} y={140} small>Settings</Word>
          <rect className="s-wood" x="62" y="148" width="100" height="72" />
          {[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => (r === 1 && c === 1 ? null : (
            <g key={`${r}${c}`}><rect className="s-orange" x={67 + c * 31} y={152 + r * 22} width="28" height="18" /><circle className="s-ink" cx={81 + c * 31} cy={161 + r * 22} r="2.5" /></g>
          ))))}
          <path className="s-ink" d="M98 174h28v18H98z" />
          <path className="s-orange" d="M94 182h36v16H94z" />
          <circle className="s-ink" cx="112" cy="190" r="2.5" />
          <Word x={248} y={140} small>Passwords</Word>
          <rect className="s-ink" x="206" y="148" width="84" height="72" rx="5" />
          <rect className="s-steel" x="212" y="154" width="72" height="60" rx="3" />
          <Glyph name="clock" x={224} y={160} size={48} />
          <path className="s-cord" d="M218 176c4-14 12-20 24-21m-7-5l8 5-6 7" />
        </g>
      ))}
      {part(7, (
        <g>
          <circle className="s-ink" cx="410" cy="174" r="46" />
          <circle className="s-steel" cx="410" cy="174" r="38" />
          <circle className="s-ink" cx="410" cy="174" r="20" />
          <path className="s-ring" d="M410 146v56M382 174h56M390 154l40 40M430 154l-40 40" />
          <circle className="s-orange" cx="410" cy="174" r="8" />
          <path className="s-ink" d="M446 152h16v10h-16zM446 186h16v10h-16z" />
          <Person x={508} y={174} />
          <Glyph name="key" x={528} y={170} size={40} />
          <Word x={526} y={148} small>Only you</Word>
        </g>
      ))}
      {part(2, (
        <g>
          <Person x={98} y={296} className="s-orange" />
          <path className="s-key s-thin" d="M88 284v-9l6 5 4-8 4 8 6-5v9z" />
          <rect className="s-wood" x="134" y="252" width="166" height="84" rx="3" />
          <rect className="s-paper" x="140" y="258" width="154" height="24" />
          <Word x={217} y={275} on="light" small>Key rack</Word>
          {[158, 198, 238, 278].map((x, i) => (
            <g key={x} transform={`translate(${x} 288)`}>
              <circle className={i === 3 ? 's-key' : 's-ring'} cx="0" cy="9" r="7" />
              <path className={i === 3 ? 's-key' : 's-ring'} d="M0 16v26M0 30h9M0 39h9" />
            </g>
          ))}
        </g>
      ))}
      {part(4, (
        <g>
          {[342, 498].map((x) => (
            <g key={x}>
              <path className="s-red" d={`M${x - 5} 276l36-24 36 24z`} />
              <rect className="s-ink" x={x} y="276" width="62" height="66" />
              <circle className="s-paper" cx={x + 31} cy="306" r="23" />
              <circle className="s-key" cx={x + 23} cy="306" r="6" />
              <path className="s-key" d={`M${x + 29} 306h18M${x + 41} 306v7M${x + 47} 306v7`} />
            </g>
          ))}
          <path className="s-group" d="M410 306h82" />
          <Word x={451} y={296} small>Same key</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <rect className="s-paper s-edge" x="84" y="400" width="128" height="78" rx="3" />
          <Word x={118} y={425} on="light">TLS</Word>
          <path className="s-line" d="M98 440h52M98 452h52M98 464h36" />
          <circle className="s-red" cx="182" cy="448" r="19" />
          <path className="s-mark s-light s-fine" d="M174 448l6 6 11-12" />
          <path className="s-ink" d="M164 410h36l-4 14h-28z" />
          <path className="s-wood" d="M176 410c-6-14-9-20-6-28 4-9 20-9 24 0 3 8 0 14-6 28z" />
        </g>
      ))}
      {part(3, (
        <g>
          <Chest x={290} y={420} letter="A" tone="s-steel" />
          <Chest x={468} y={420} letter="B" tone="s-orange" />
          <rect className="s-paper" x="414" y="398" width="16" height="82" />
          <path className="s-red" d="M414 412l16-14v14l-16 14zM414 440l16-14v14l-16 14zM414 468l16-14v14l-16 14z" />
          <path className="s-arrow on" d="M384 406c14-16 60-16 76 0m-13-1l13 1-1-13" />
          <Word x={510} y={394} small>New lock</Word>
        </g>
      ))}
      {part(1, (
        <g>
          <path className="s-shadow" d="M60 553h246v5H60z" />
          <Person x={84} y={500} className="s-orange" />
          <path className="s-wood" d="M98 526h30v6H98z" />
          <path className="s-wood" d="M126 528h164l-10 16H136z" />
          <g transform="translate(176 487) scale(0.72)"><Chest x={0} y={0} tone="s-orange" /></g>
          {[160, 252].map((x) => <g key={x}><circle className="s-ink" cx={x} cy="544" r="13" /><circle className="s-steel" cx={x} cy="544" r="8" /><circle className="s-ink" cx={x} cy="544" r="3" /></g>)}
          <Word x={374} y={526} on="dark">Lock the road</Word>
        </g>
      ))}
    </>
  )
}

function Bricks({ x, y, cols, rows }: { x: number; y: number; cols: number; rows: number }) {
  return <path className="s-shade" d={Array.from({ length: rows * cols }, (_, i) => `M${x + (i % cols) * 78 + (Math.floor(i / cols) % 2) * 36} ${y + Math.floor(i / cols) * 34}h26v10h-26z`).join('')} />
}

function Hound() {
  return (
    <g>
      <path className="s-wood" d="M22 456c-8-2-14-10-12-22l6 1c0 8 4 12 12 13l54 2 14-14 18 2 6 10 16 6-2 10-22 4-14 4-6 8v24h-9v-22l-34-2v24h-9v-24c-10-4-16-12-18-24z" />
      <path className="s-ink" d="M96 438c-2-10-10-10-12-2-2 10 2 22 8 22 6-2 6-10 4-20z" />
      <circle className="s-paper" cx="107" cy="447" r="3.5" />
      <circle className="s-ink" cx="108" cy="447" r="2" />
      <ellipse className="s-ink" cx="135" cy="457" rx="5" ry="4" />
      <path className="s-orange" d="M84 458l14 8-3 6-14-8z" />
    </g>
  )
}

function Wall({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <Teeth x={0} y={252} n={18} />
      <rect className="s-steel" x="0" y="268" width="600" height="172" />
      <Bricks x={134} y={284} cols={4} rows={5} />
      {part(10, (
        <g>
          <Teeth x={26} y={158} n={4} w={18} gap={14} />
          <rect className="s-steel" x="26" y="176" width="114" height="264" />
          <rect className="s-shade" x="118" y="176" width="22" height="264" />
          <Person x={66} y={112} className="s-red" />
          <path className="s-ink" d="M52 112c0-18 28-18 28 0z" />
          <path className="s-orange" d="M58 99c2-14 20-16 24-4-6-4-12-2-14 4z" />
          <Glyph name="topic" x={88} y={106} size={40} />
          <path className="s-cord" d="M126 128c80 6 130 60 170 124M126 124c120-20 220 20 300 60M100 158v44" />
          <path className="s-orange" d="M286 250h26v18l-13-6-13 6zM88 202h26v20l-13-6-13 6zM430 182h26v18l-13-6-13 6z" />
          <Word x={82} y={252} on="light">All gates</Word>
        </g>
      ))}
      {part(8, (
        <g>
          <path className="s-ink" d="M172 440v-76c0-52 104-52 104 0v76z" />
          <path className="s-steel" d="M184 336h80v6h-80zM190 328h5v26h-5zM207 324h5v30h-5zM224 322h5v32h-5zM241 324h5v30h-5zM256 330h5v24h-5z" />
          <rect className="s-paper" x="186" y="290" width="76" height="26" rx="3" />
          <Word x={224} y={309} on="light">WAF</Word>
          <Person x={206} y={394} />
          <path className="s-steel" d="M192 394c0-20 28-20 28 0v4h-7v-6h-14v6h-7z" />
          <rect className="s-wood" x="180" y="366" width="4" height="74" />
          <path className="s-steel" d="M182 352l7 16h-14z" />
          <path className="s-paper s-edge" d="M226 396h40v44h-40z" />
          <path className="s-line" d="M232 406h28M232 415h28M232 424h18" />
          <path className="s-red" d="M242 432l6-7 6 7z" />
        </g>
      ))}
      {part(11, (
        <g>
          <circle className="s-sun" cx="560" cy="118" r="30" opacity="0.8" />
          <Teeth x={462} y={160} n={4} w={20} gap={12} />
          <rect className="s-steel" x="462" y="178" width="116" height="262" />
          <rect className="s-shade" x="462" y="178" width="22" height="262" />
          <Person x={500} y={114} />
          <path className="s-ink" d="M486 112c0-15 28-15 28 0l7 3h-42z" />
          <path className="s-ink" d="M552 98h16v5h-16zM550 128h20v6h-20zM558 88h4v10h-4z" />
          <rect className="s-orange" x="554" y="103" width="12" height="25" />
          <path className="s-paper s-edge" d="M476 188l44 8 44-8v42l-44 8-44-8z" />
          <path className="s-line" d="M520 196v42M530 208l26-5M530 218l26-5" />
          <Word x={498} y={217} on="light" small>Log</Word>
        </g>
      ))}
      {part(12, (
        <g>
          <path className="s-mark" d="M424 268l-14 26 14 20-22 26 12 22-20 26 8 22M410 294l-16-8M402 340l16 10" />
          <circle className="s-glass" cx="404" cy="340" r="26" opacity="0.6" />
          <circle className="s-key" cx="404" cy="340" r="26" />
          <path className="s-wood" d="M382 356l6 7-24 24-7-7z" />
          <Person x={338} y={388} />
          <path className="s-orange" d="M322 388c0-20 32-20 32 0l5 3h-42z" />
          <Word x={340} y={320} on="light" small>Cracks</Word>
        </g>
      ))}
      {part(13, (
        <g>
          <Hound />
          <Glyph name="bucket" x={142} y={446} size={46} />
          <Glyph name="bucket" x={194} y={446} size={46} />
          <Glyph name="badge" x={156} y={428} size={24} />
        </g>
      ))}
      {part(9, (
        <g>
          <path className="s-shirt" d="M386 440l58 16v44c0 30-22 48-58 58-36-10-58-28-58-58v-44z" />
          <path className="s-window" d="M386 452l46 13v34c0 24-16 38-46 47z" opacity="0.35" />
          <Word x={386} y={500} on="dark">Shield</Word>
          {[[450, 442], [484, 436], [518, 442], [550, 436], [442, 486], [478, 490], [514, 486], [550, 492]].map(([x, y]) => <Glyph key={`${x}${y}`} name="thief" x={x} y={y} size={44} />)}
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A castle cut open: drawers and a safe with a clock, a round iron vault, a key master with a key rack, two small towers with the same key, a press with a wax seal, and a chest that changes its lock at a border post. On the road a cart carries a locked chest.',
    spots: { 1: [48, 526], 2: [64, 258], 3: [280, 382], 4: [451, 250], 5: [184, 184], 6: [66, 382], 7: [342, 140] },
    draw: (part) => <Keep part={part} />,
  },
  {
    label: 'The outer wall of the castle: a commander with a horn on one tower, a guard reading a letter at the gate, a mason looking at a crack, a watchman with a lantern and a log book, a hound sniffing at buckets, and a large shield against a crowd',
    spots: { 8: [156, 340], 9: [330, 474], 10: [26, 140], 11: [452, 124], 12: [440, 330], 13: [28, 486] },
    draw: (part) => <Wall part={part} />,
  },
])
