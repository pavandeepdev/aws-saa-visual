import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

const Crate = ({ x, y, s = 30, tone = 's-wood' }: { x: number; y: number; s?: number; tone?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className={tone} width={s} height={s} />
    <rect className="s-orange" x={s * 0.4} width={s * 0.2} height={s} />
  </g>
)
const Wheel = ({ x, y, r = 14 }: { x: number; y: number; r?: number }) => <><circle className="s-ink" cx={x} cy={y} r={r} /><circle className="s-paper" cx={x} cy={y} r={r * 0.4} /></>
/** Raised road deck. It runs across both halves. */
const Deck = ({ x, w }: { x: number; w: number }) => (
  <g>
    <path className="s-steel" d={`M${x} 122h${w}v6h-${w}z`} />
    <path className="s-road" d={`M${x} 136h${w}v18h-${w}z`} /><path className="s-ink" d={`M${x} 152h${w}v8h-${w}z`} />
    <path className="s-dash" d={`M${x} 145h${w}`} />
  </g>
)
const Gantry = ({ x, ip }: { x: number; ip: string }) => (
  <g transform={`translate(${x} 0)`}>
    <path className="s-ink" d="M4 72h6v66H4zM130 72h6v66h-6z" />
    <rect className="s-shirt" x="0" y="42" width="140" height="36" rx="4" /><path className="s-mark s-light s-fine" d="M5 47h130v26H5z" />
    <Word x={70} y={66} on="dark">{ip}</Word>
  </g>
)
/** Simple striped flag. */
const Flag = ({ x, y, c }: { x: number; y: number; c: [string, string, string] }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className={c[0]} width="16" height="28" /><rect className={c[1]} x="15" width="16" height="28" /><rect className={c[2]} x="30" width="15" height="28" />
    <path className="s-wire" d="M0 0h45v28H0z" />
  </g>
)

function Street({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {part(5, (
        <g>
          <path className="s-ink" d="M194 156h14v284h-14zM394 156h14v284h-14z" />
          <Deck x={0} w={600} />
          <Gantry x={24} ip="192.0.2.1" /><Gantry x={436} ip="203.0.113.1" />
          <g transform="translate(212 96)">
            <path className="s-orange" d="M0 24l12-4 14-18h40l16 18 16 4v16H0z" /><path className="s-glass" d="M18 20L29 7h15v13zM49 7h14l11 13H49z" />
            <Wheel x={22} y={40} r={10} /><Wheel x={76} y={40} r={10} />
          </g>
          <g transform="translate(334 100)"><path className="s-red" d="M0 22l16-12h22l14 12 14 2v10H0z" /><path className="s-glass" d="M12 20l9-7h14l9 7z" /><Wheel x={16} y={36} r={9} /><Wheel x={50} y={36} r={9} /></g>
        </g>
      ))}
      {part(1, (
        <g>
          <rect className="s-ink" x="12" y="236" width="176" height="204" />
          <rect className="s-paper" x="20" y="244" width="160" height="36" rx="3" /><Word x={100} y={268} on="light">Corner shop</Word>
          <rect className="s-window" x="20" y="312" width="106" height="100" />
          <path className="s-wood" d="M20 354h106v6H20zM20 402h106v10H20z" />
          <Crate x={26} y={328} s={26} /><Crate x={60} y={328} s={26} /><Crate x={94} y={328} s={26} />
          <Crate x={26} y={376} s={26} /><Crate x={60} y={376} s={26} /><Crate x={94} y={376} s={26} />
          <rect className="s-orange" x="134" y="318" width="46" height="122" /><rect className="s-glass" x="140" y="326" width="34" height="50" /><circle className="s-ink" cx="172" cy="388" r="3" />
          <path className="s-red" d="M6 320l12-34h164l12 34z" />
          <path className="s-paper" d="M37 320l8-34h20l-4 34zM85 320l4-34h20l2 34zM135 320l-3-34h20l8 34z" />
        </g>
      ))}
      {part(3, (
        <g>
          <path className="s-ink" d="M228 252h8v20h-8zM360 252h8v20h-8z" />
          <rect className="s-paper s-edge" x="216" y="170" width="168" height="84" rx="4" />
          <path className="s-tick" d="M228 196l7 8 14-16" />
          <Flag x={262} y={182} c={['s-shirt', 's-paper', 's-red']} /><Flag x={320} y={182} c={['s-ink', 's-taxi', 's-red']} />
          <path d="M228 222l18 18m0-18l-18 18" stroke="#c4281c" strokeWidth="6" />
          <Flag x={262} y={217} c={['s-shirt', 's-taxi', 's-shirt']} /><Flag x={320} y={217} c={['s-paper', 's-red', 's-paper']} />
        </g>
      ))}
      {part(4, (
        <g>
          <rect className="s-ink" x="212" y="268" width="176" height="172" />
          <Room x={220} y={276} w={160} h={164} />
          <path className="s-wood" d="M226 330h88v7h-88zM226 384h88v7h-88zM226 288h6v140h-6zM308 288h6v140h-6z" />
          <Crate x={238} y={358} s={26} tone="s-steel" />
          <Person x={344} y={320} className="s-orange" />
          <path className="s-ink" d="M326 364h36v62h-14v-34h-8v34h-14z" />
          <path className="s-orange" d="M334 340l-44 6 2 11 46-2z" />
          <g transform="rotate(24 284 368)"><Crate x={266} y={352} s={26} tone="s-steel" /></g>
          <path className="s-red" d="M260 398h50l-6 40h-38z" /><path className="s-ink" d="M256 392h58v8h-58z" />
          <path className="s-mark s-light s-fine" d="M275 406l2 24M285 406v24M295 406l-2 24" />
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-ink" d="M412 236l88-46 88 46z" /><rect className="s-ink" x="412" y="234" width="176" height="206" />
          <rect className="s-wall" x="420" y="242" width="160" height="198" />
          <rect className="s-paper s-edge" x="450" y="248" width="100" height="28" rx="3" /><Word x={500} y={269} on="light">Origin</Word>
          <rect className="s-ink" x="428" y="288" width="96" height="152" />
          <path className="s-steel" d="M434 294h84v20h-84zM434 318h84v20h-84zM434 342h84v20h-84zM434 366h84v20h-84zM434 390h84v20h-84zM434 414h84v20h-84z" />
          <Glyph name="lock" x={452} y={338} size={48} />
          <rect className="s-ink" x="534" y="330" width="40" height="58" rx="5" /><rect className="s-window" x="540" y="336" width="28" height="18" /><circle className="s-orange" cx="554" cy="371" r="7" />
          <path className="s-cord" d="M556 388v14" />
          <rect className="s-orange" x="532" y="398" width="46" height="38" rx="4" /><rect className="s-paper" x="536" y="406" width="38" height="26" /><Glyph name="shop" x={543} y={407} size={24} />
        </g>
      ))}
      {part(6, (
        <g>
          <path className="s-shadow" d="M176 550h262v6H176z" />
          <rect className="s-ink" x="176" y="452" width="184" height="88" rx="4" /><rect className="s-window" x="183" y="459" width="170" height="72" />
          {[0, 1, 2, 3].map((i) => <Glyph key={i} name="disk" x={186 + i * 41} y={461} size={38} />)}
          {[0, 1, 2, 3].map((i) => <Glyph key={i} name="disk" x={186 + i * 41} y={494} size={36} />)}
          <path className="s-orange" d="M364 472h38l32 32v36h-70z" /><path className="s-glass" d="M372 480h27l22 24h-49z" />
          <Wheel x={214} y={542} /><Wheel x={320} y={542} /><Wheel x={404} y={542} />
        </g>
      ))}
    </>
  )
}

const Bay = ({ x }: { x: number }) => (
  <g>
    <rect className="s-ink" x={x} y="180" width="92" height="120" /><rect className="s-room" x={x + 5} y="206" width="82" height="86" />
    <path className="s-steel" d={`M${x + 5} 185h82v4h-82zM${x + 5} 191h82v4h-82zM${x + 5} 197h82v4h-82z`} />
    <rect className="s-floor" x={x + 5} y="284" width="82" height="16" />
  </g>
)

function Depot({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <path className="s-ink" d="M80 156h14v120H80z" />
      <Deck x={0} w={200} />
      {part(7, (
        <g>
          <path className="s-wood" d="M0 440V268c26-16 50-24 88-24 50 0 84 34 98 196z" />
          <path className="s-shade" d="M0 440V340c30 6 60 40 70 100z" />
          <path className="s-ink" d="M44 440V336c0-34 104-34 104 0v104z" />
          <path className="s-taxi" d="M36 326h120v12H36zM40 334h12v106H40zM140 334h12v106h-12z" />
          <Person x={74} y={376} className="s-orange" /><path className="s-taxi" d="M58 375c0-23 32-23 32 0l5 3H55z" /><circle className="s-paper" cx="74" cy="364" r="4" />
          <path className="s-orange" d="M54 420h40v20H54z" />
          <rect className="s-steel" x="98" y="404" width="50" height="36" rx="3" /><path className="s-ink" d="M98 404l5-40h42l3 40z" /><path className="s-window" d="M107 399l3-29h32l2 29z" />
          <path className="s-ink" d="M104 412h30v4h-30zM104 421h30v4h-30z" /><circle className="s-orange" cx="141" cy="429" r="3" />
          <path className="s-wire s-light" d="M88 304c8-8 20-8 28 0M81 295c12-12 30-12 42 0" /><circle className="s-paper" cx="102" cy="311" r="3.5" />
          <path d="M84 290l36 26" stroke="#ff6a5a" strokeWidth="5" />
        </g>
      ))}
      {part(9, (
        <g>
          <g transform="translate(150 38) scale(0.75)">
            <path className="s-paper s-edge" d="M438 160c-30 0-46-18-46-38s16-34 38-34c4-34 30-54 62-54 28 0 50 16 56 42 26 0 40 18 40 42s-16 42-42 42z" />
            <Glyph name="bucket" x={474} y={70} size={74} />
          </g>
          <path className="s-cord" d="M292 78q82 26 164 0" />
          <path className="s-wire" d="M342 90v52M388 90v52" />
          <path className="s-ink" d="M288 72h8v76h-8zM452 72h8v76h-8z" />
          <Glyph name="folder" x={299} y={104} size={38} /><Glyph name="disk" x={346} y={104} size={38} /><Glyph name="camerafilm" x={399} y={108} size={42} />
          <path className="s-wood" d="M274 142h192v12H274z" />
          <rect className="s-ink" x="200" y="60" width="84" height="114" />
          <path className="s-window" d="M208 100h16v18h-16zM231 100h16v18h-16zM208 128h16v18h-16zM231 128h16v18h-16z" />
          <rect className="s-paper" x="206" y="68" width="72" height="24" rx="2" /><Word x={242} y={86} on="light" small>Office</Word>
          <rect className="s-orange" x="256" y="100" width="28" height="42" />
        </g>
      ))}
      <rect className="s-ink" x="194" y="168" width="396" height="272" />
      {part(8, (
        <g>
          {[200, 296, 392, 488].map((x) => <Bay key={x} x={x} />)}
          <Word x={246} y={226} small>Windows</Word><Word x={342} y={226} small>Lustre</Word><Word x={438} y={226} small>ONTAP</Word><Word x={534} y={226} small>ZFS</Word>
          <path className="s-shirt" d="M210 244h48l18 18v20h-66z" /><path className="s-glass" d="M256 248l14 14h-14z" />
          <path className="s-paper" d="M222 248h10v10h-10zM234 248h10v10h-10zM222 260h10v10h-10zM234 260h10v10h-10z" /><Wheel x={225} y={283} r={8} /><Wheel x={262} y={283} r={8} />
          <path className="s-red" d="M302 268l22-6 10-10h14l8 10 26 8v10h-80z" /><path className="s-ink" d="M300 250h16v6h-16zM306 254h4v12h-4z" /><circle className="s-paper" cx="340" cy="268" r="6" /><Wheel x={318} y={281} r={10} /><Wheel x={366} y={281} r={10} />
          <path className="s-steel" d="M402 238h50v44h-50z" /><path className="s-orange" d="M452 254h16l8 12v16h-24z" />
          {[0, 1, 2].map((i) => <g key={i}><circle className="s-ink" cx={411 + i * 16} cy="256" r="7" /><path className="s-mark s-light s-fine" d={`M${408 + i * 16} 253v6M${414 + i * 16} 253v6`} /></g>)}
          <Wheel x={417} y={283} r={8} /><Wheel x={462} y={283} r={8} />
          <path className="s-wire" d="M512 276l14-24h22l10 24M526 252l12 24" /><path className="s-orange" d="M518 250h30l-6 14h-18z" /><path className="s-ink" d="M514 244h16v6h-16zM546 240h12v5h-12z" /><Wheel x={511} y={279} r={11} /><Wheel x={558} y={279} r={11} />
        </g>
      ))}
      {part(10, (
        <g>
          <Room x={202} y={308} w={122} h={132} />
          <rect className="s-wood" x="212" y="316" width="102" height="80" /><rect className="s-window" x="220" y="342" width="86" height="54" />
          <Word x={263} y={335} on="dark" small>FTP</Word>
          <Person x={248} y={356} />
          <rect className="s-wood" x="206" y="392" width="114" height="10" />
          <Glyph name="mail" x={272} y={366} size={32} />
          <Glyph name="bucket" x={244} y={402} size={38} />
        </g>
      ))}
      {part(11, (
        <g>
          <Room x={332} y={308} w={122} h={132} />
          <Glyph name="clock" x={390} y={312} size={54} />
          <Person x={364} y={350} className="s-orange" />
          <path className="s-shirt" d="M347 348c0-19 34-19 34 0l6 2h-40z" />
          <path className="s-ink" d="M345 394h38v36h-15v-20h-8v20h-15z" />
          <path className="s-orange" d="M372 370l26 6-2 9-28-4z" />
          <path className="s-mark" d="M396 370l8 58h40" />
          <Crate x={404} y={396} s={30} /><Crate x={402} y={370} s={26} /><Wheel x={408} y={431} r={7} />
        </g>
      ))}
      {part(12, (
        <g>
          <Room x={462} y={308} w={120} h={132} />
          <rect className="s-ink" x="468" y="314" width="108" height="112" rx="3" /><rect className="s-paper" x="473" y="319" width="98" height="102" />
          <path className="s-line" d="M473 353h98M473 387h98" />
          <Glyph name="disk" x={478} y={322} size={28} /><Glyph name="folder" x={478} y={356} size={28} /><Glyph name="bucket" x={478} y={390} size={28} />
          <Word x={538} y={342} on="light" small>Block</Word><Word x={538} y={376} on="light" small>File</Word><Word x={538} y={410} on="light" small>Object</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A street. A corner shop with full shelves, a sign with allowed and banned flags, a clerk throwing old goods away, a depot with a badge reader, a raised motorway with two address signs, and a truck full of disks',
    spots: { 1: [30, 216], 2: [500, 214], 3: [398, 184], 4: [206, 300], 5: [300, 68], 6: [156, 500] },
    draw: (part) => <Street part={part} />,
  },
  {
    label: 'The depot. A mine with a computer in a case, a bridge from an office to a cloud, four garages with four vehicles, a mail counter, a mover with a trolley and a clock, and a wall chart',
    spots: { 7: [22, 300], 8: [390, 190], 9: [374, 62], 10: [218, 420], 11: [334, 434], 12: [560, 440] },
    draw: (part) => <Depot part={part} />,
  },
])
