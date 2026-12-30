import type { ReactNode } from 'react'
import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** Striped market awning. x, y is the top left corner. */
function Awning({ x, y, w, tone = 's-red' }: { x: number; y: number; w: number; tone?: string }) {
  const n = Math.round(w / 40) * 2 + 1
  const [s, t] = [w / n, (w - 20) / n]
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} className={i % 2 ? 's-paper' : tone} d={`M${x + 10 + i * t} ${y}h${t}L${x + (i + 1) * s} ${y + 24}a${s / 2} ${s / 2.4} 0 0 1 ${-s} 0z`} />
      ))}
      <path className="s-ink" d={`M${x + 8} ${y - 5}h${w - 16}v6h${16 - w}z`} />
    </g>
  )
}

const Posts = ({ at, y, base = 250 }: { at: number[]; y: number; base?: number }) => <path className="s-ink" d={at.map((x) => `M${x} ${y}h5v${base - y}h-5z`).join('')} />

const Hat = ({ x, y }: { x: number; y: number }) => <path className="s-paper s-edge" d={`M${x - 11} ${y - 5}v-9c-11-2-9-18 3-17c2-9 14-9 16 0c12-1 14 15 3 17v9z`} />
const Cook = ({ x, y }: { x: number; y: number }) => <g><Person x={x} y={y} className="s-paper s-edge" /><Hat x={x} y={y} /></g>

/** A person from head to foot. y is the floor. */
function Guest({ x, y, className }: { x: number; y: number; className?: string }) {
  return <g><path className="s-ink" d={`M${x - 14} ${y - 36}h28v36h-11v-26h-6v26h-11z`} /><Person x={x} y={y - 80} className={className} /></g>
}

/** A round brick oven. x is the left side, base the floor. */
function Oven({ x, base, tone, children }: { x: number; base: number; tone: string; children: ReactNode }) {
  return (
    <g>
      <path className={tone} d={`M${x} ${base}v-52a44 44 0 0 1 88 0v52z`} />
      <path className="s-wire" d={`M${x} ${base - 26}h16m56 0h16M${x} ${base - 52}h14m60 0h14M${x + 13} ${base - 83}l10 12M${x + 75} ${base - 83}l-10 12M${x + 44} ${base - 96}v14`} />
      <path className="s-ink" d={`M${x + 16} ${base - 10}v-42a28 28 0 0 1 56 0v42z`} />
      {children}
      <path className="s-steel" d={`M${x - 5} ${base - 10}h98v10h-98z`} />
    </g>
  )
}

/** Wooden board with hanging tickets. */
function Rack({ x, y, cols, rows, pick = -1 }: { x: number; y: number; cols: number; rows: number; pick?: number }) {
  return (
    <g>
      <rect className="s-wood" x={x} y={y} width={cols * 25 + 11} height={rows * 38 + 10} rx="3" />
      {Array.from({ length: cols * rows }, (_, i) => {
        const [a, b] = [x + 8 + (i % cols) * 25, y + 8 + Math.floor(i / cols) * 38]
        return (
          <g key={i}>
            <path className={i === pick ? 's-orange' : 's-paper'} d={`M${a} ${b + 6}l4-4h12l4 4v24h-20z`} />
            <circle className="s-ink" cx={a + 10} cy={b + 7} r="2.6" />
            <path className="s-line" style={{ strokeWidth: 2 }} d={`M${a + 4} ${b + 17}h12M${a + 4} ${b + 23}h8`} />
          </g>
        )
      })}
    </g>
  )
}

/** The wooden terrace carries the upper stalls. It runs through both halves. */
const Terrace = () => (
  <g>
    <path className="s-wood" d="M0 250h600v13H0z" />
    <path className="s-shade" d="M0 258h600v5H0z" />
  </g>
)

/** The box a cook jumps out of. */
const Crate = ({ x, y, w }: { x: number; y: number; w: number }) => (
  <g><path className="s-ink" d={`M${x} ${y}h${w}v${250 - y}h${-w}z`} /><path className="s-orange" d={`M${x + 5} ${y + 6}h${w - 10}v${239 - y}h${10 - w}z`} /><path className="s-ink" d={`M${x + w / 2 - 4} ${y + 16}h8v11h-8z`} /></g>
)

function Kitchens({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <Terrace />

      {part(1, (
        <g>
          <Posts at={[12, 186]} y={50} />
          <Awning x={2} y={34} w={200} />
          <path className="s-wood" d="M20 214h38v36h-38z" /><path className="s-ink" d="M14 208h50v7h-50zM20 203h38v5h-38z" />
          <path className="s-steel" d="M23 203c0-20 32-20 32 0z" /><circle className="s-ink" cx="39" cy="186" r="4" />
          <Word x={43} y={174} small>Order!</Word>
          <path className="s-mark" d="M90 200l22-8-22-8 22-8-22-8 22-8-10-5" style={{ stroke: 'var(--d-steel)', strokeWidth: 5 }} />
          <Cook x={101} y={108} />
          <Crate x={68} y={198} w={66} />
          <path className="s-ink" d="M134 198l22-36 6 4-22 36z" />
          <Crate x={146} y={212} w={38} /><path className="s-ink" d="M143 207h44v7h-44z" />
          <Word x={168} y={198} small>zzz</Word>
        </g>
      ))}

      {part(2, (
        <g>
          <Posts at={[210, 386]} y={104} />
          <Awning x={202} y={84} w={196} tone="s-orange" />
          <path className="s-steel" d="M236 138h68v36h-68z" /><path className="s-ink" d="M230 132h80v7h-80zM264 125h12v7h-12zM224 146h12v6h-12zM304 146h12v6h-12z" />
          <Word x={270} y={163} on="light">10 GB</Word>
          <path className="s-ink" d="M226 174h88v8h-88z" /><path className="s-paper" d="M230 182h80v68h-80z" />
          <circle className="s-red" cx="244" cy="191" r="5" /><circle className="s-red" cx="260" cy="191" r="5" /><circle className="s-red" cx="296" cy="191" r="5" />
          <path className="s-ink" d="M240 202h60v40h-60z" /><path className="s-orange" d="M246 208h48v28h-48z" />
          <path className="s-ink" d="M342 164h18v10h-18z" /><circle className="s-red" cx="351" cy="210" r="38" /><circle className="s-paper" cx="351" cy="210" r="30" />
          <path className="s-orange" d="M351 210v-27a27 27 0 0 1 27 27z" />
          <path className="s-mark" d="M351 210v-23M351 210h19" /><circle className="s-ink" cx="351" cy="210" r="5" />
          <Word x={351} y={150}>15 min</Word>
        </g>
      ))}

      {part(3, (
        <g>
          <path className="s-ink" d="M446 78h152v172h-152z" /><Room x={453} y={85} w={138} h={165} />
          <Awning x={438} y={60} w={162} tone="s-shirt" />
          <Word x={522} y={116}>1,000 cooks</Word>
          <Cook x={476} y={166} /><Cook x={522} y={166} /><Cook x={568} y={166} />
          <path className="s-wood" d="M453 210h138v40h-138z" /><path className="s-ink" d="M448 203h148v7h-148z" />
          <path className="s-orange" d="M508 216h78v24h-78z" /><Word x={547} y={234} on="orange" small>Reserved</Word>
          <path className="s-ink" d="M438 118h10v5h-10z" /><path className="s-paper s-edge" d="M398 98h42v46h-42z" />
          <Word x={419} y={117} on="light" small>Full</Word><Word x={419} y={136} on="light" small>429</Word>
          <Guest x={420} y={250} className="s-red" />
        </g>
      ))}

      {part(4, (
        <g>
          <path className="s-wire" d="M0 292q100 14 204 0" />
          <path className="s-paper s-edge" d="M78 298h46v56h-46z" /><path className="s-ink" d="M83 303h36v36h-36z" /><path className="s-red" d="M87 339v-14a14 14 0 0 1 28 0v14z" /><Glyph name="fire" x={93} y={319} size={17} />
          <path className="s-orange" d="M98 292h6v12h-6z" />
          <Oven x={6} base={480} tone="s-red">
            <path className="s-mark s-light s-fine" d="M50 424v40M33 434l34 20M67 434l-34 20" />
            <path className="s-glass" d="M22 428a28 28 0 0 1 56 0l-6 16-6-18-5 11-6-20-5 13-6-13-5 20-6-11-5 18z" />
          </Oven>
          <path className="s-paper" d="M3 420c3-24 22-42 47-42s44 18 47 42c-6 8-13 0-15-6-6 10-14 6-17-2-5 8-13 8-17 0-5 10-14 10-17 1-4 8-10 8-13 1-4 9-9 12-15 6z" />
          <path className="s-ink" d="M168 372h16v30h-16z" />
          <Oven x={108} base={480} tone="s-red"><Glyph name="fire" x={129} y={420} size={46} /></Oven>
          <Word x={46} y={370}>Cold</Word><Word x={146} y={376}>Hot</Word>
        </g>
      ))}

      {part(5, (
        <g>
          <path className="s-wood" d="M212 296h12v204h-12zM360 296h12v204h-12zM204 290h176v34H204z" /><path className="s-orange" d="M209 295h166v24H209z" />
          <Word x={292} y={313} on="orange">Market gate</Word>
          <path className="s-wire" d="M224 326q68 30 136 0" />
          {[230, 254, 278, 302, 326].map((x, i) => <path key={x} className={i % 2 ? 's-paper' : 's-red'} d={`M${x} ${332 + [2, 6, 8, 7, 4][i]}h22l-11 20z`} />)}
          <path className="s-ink" d="M238 404h4v80h-4z" /><path className="s-red" d="M202 418a38 34 0 0 1 76 0z" /><path className="s-paper" d="M227 418c0-20 5-32 13-34c8 2 13 14 13 34z" />
          <path className="s-paper s-edge" d="M208 470h62v52h-62z" /><path className="s-ink" d="M202 464h74v7h-74zM270 480h14v5h-14z" /><circle className="s-ink" cx="239" cy="526" r="13" /><circle className="s-steel" cx="239" cy="526" r="5" />
          <Word x={239} y={496} on="light" small>{'<1 ms'}</Word>
          <path className="s-orange" d="M288 420h74v104h-74z" /><path className="s-steel" d="M362 456h16l12 30v38h-28z" /><path className="s-window" d="M367 462h8l9 22h-17z" />
          <path className="s-ink" d="M296 432h58v46h-58z" /><g transform="translate(325 446) scale(0.7)"><Cook x={0} y={0} /></g>
          <path className="s-ink" d="M292 478h66v6h-66z" /><circle className="s-ink" cx="308" cy="528" r="13" /><circle className="s-steel" cx="308" cy="528" r="5" /><circle className="s-ink" cx="372" cy="528" r="13" /><circle className="s-steel" cx="372" cy="528" r="5" />
          <Word x={325} y={504} on="orange" small>Seconds</Word>
          <path className="s-ink" d="M308 392h4v28h-4z" /><circle className="s-red" cx="310" cy="390" r="5" /><path className="s-cord" d="M320 382c5 5 5 12 0 17M328 376c9 9 9 20 0 29" />
        </g>
      ))}

      {part(6, (
        <g>
          <path className="s-red" d="M486 290h114v202H486z" /><Room x={500} y={310} w={86} h={178} />
          <path className="s-mark s-light s-fine" opacity="0.7" d="M486 300h114M508 290v10M536 290v10M564 290v10M592 290v10M522 300v10M550 300v10M578 300v10M486 316h14M486 332h14M486 348h14M486 364h14M486 380h14M493 300v16M493 332v16M493 364v16M586 316h14M586 332h14M586 348h14M586 364h14M586 380h14M586 396h14M586 412h14M586 428h14M586 444h14M586 460h14M586 476h14M593 300v16M593 332v16M593 364v16M593 396v16M593 428v16M593 460v16" />
          <path className="s-ink" d="M484 392h18v7h-18z" /><path className="s-room" d="M485 399h16v77h-16z" /><path className="s-floor" d="M485 476h16v12h-16z" />
          {[[523, 455], [565, 455], [544, 419]].map(([x, y]) => <g key={x}><circle className="s-wood" cx={x} cy={y} r="21" /><circle cx={x} cy={y} r="15" style={{ fill: 'none', stroke: '#d9a27a', strokeWidth: 3 }} /><circle className="s-skin" cx={x} cy={y} r="4" /></g>)}
          <Word x={543} y={338}>Database</Word>
          <Guest x={402} y={480} className="s-paper s-edge" /><Hat x={402} y={400} />
          <Guest x={428} y={494} className="s-paper s-edge" /><Hat x={428} y={414} />
          <Guest x={468} y={492} className="s-ink" />
          <path className="s-paper" d="M460 430h16l-8 24z" /><path className="s-red" d="M458 428l10 5 10-5v10l-10-5-10 5z" />
          <path className="s-skin" d="M484 440h12v6h-12z" /><path className="s-steel" d="M488 436h26v4h-26z" /><path className="s-paper s-edge" d="M494 420h13v16h-13z" />
        </g>
      ))}
    </>
  )
}

function Counters({ part }: { part: Part }) {
  return (
    <>
      <circle className="s-sun" cx="560" cy="34" r="26" />
      <Skyline />
      <Ground />
      <Terrace />

      {part(7, (
        <g>
          <path className="s-wood" d="M34 200h9l-12 50h-9zM156 200h9l12 50h-9z" />
          <rect className="s-wood" x="10" y="52" width="180" height="162" rx="4" /><path className="s-ink" d="M18 60h164v146H18z" />
          <Word x={100} y={84} on="dark">Recipe</Word>
          <path className="s-mark s-light s-fine" d="M58 142h12v-24h12m-6-5l6 5-6 5M70 142v26h12m-6-5l6 5-6 5M118 118h12v24h10m-6-5l6 5-6 5M118 168h12v-26" />
          <rect className="s-paper" x="26" y="126" width="32" height="32" rx="4" /><circle className="s-red" cx="42" cy="144" r="9" /><path className="s-ink" d="M40 131h4v6h-4z" />
          <rect className="s-paper" x="84" y="102" width="34" height="32" rx="4" /><circle className="s-ink" cx="97" cy="118" r="9" /><path className="s-ink" d="M104 116h12v4h-12z" />
          <rect className="s-paper" x="84" y="152" width="34" height="32" rx="4" /><path className="s-orange" d="M89 175l12-16 12 16z" />
          <rect className="s-paper" x="142" y="126" width="34" height="32" rx="4" /><path className="s-ink" d="M146 150h26v3h-26z" /><path className="s-orange" d="M149 149a10 10 0 0 1 20 0z" /><circle className="s-ink" cx="159" cy="137" r="2" />
        </g>
      ))}

      {part(8, (
        <g>
          <path className="s-wood" d="M212 196h8v54h-8zM308 196h8v54h-8z" />
          <Rack x={206} y={78} cols={4} rows={3} pick={6} />
          <path className="s-ink" d="M392 58h5v192h-5zM354 56h43v5h-43zM354 58h5v28h-5z" /><path className="s-red" d="M344 82h24l18 30h-60z" /><path style={{ fill: 'light-dark(#fff0b8, #ffd98a)' }} opacity="0.85" d="M329 112h54l9 92h-70z" />
          <path className="s-ink" d="M322 204h72v8h-72z" /><path className="s-steel" d="M326 212h64v38h-64z" />
          <path className="s-orange" d="M345 176l5-5h14l5 5v28h-24z" /><circle className="s-ink" cx="357" cy="177" r="2.8" /><path className="s-line" style={{ strokeWidth: 2 }} d="M350 187h14M350 194h10" />
          <Word x={358} y={238} on="light">DAX</Word>
        </g>
      ))}

      {part(9, (
        <g>
          <path className="s-wood" d="M410 226h92v8h-92zM418 234h8v16h-8zM486 234h8v16h-8z" />
          <path className="s-paper" d="M432 84l7 6 7-6 7 6 7-6 7 6 7-6v94h-42z" />
          <path className="s-cord" d="M438 104h30M438 136h30" /><path className="s-line" d="M438 114h20M438 146h20M438 156h26" /><path className="s-tick" d="M438 125h30" />
          <path className="s-ink" d="M416 172h80v54h-80z" /><path className="s-steel" d="M424 180h64v8h-64z" /><circle className="s-orange" cx="430" cy="208" r="5" /><path className="s-window" d="M446 200h40v16h-40z" />
          <path className="s-steel" d="M522 192h58l-6 58h-46z" /><path className="s-ink" d="M517 186h68v7h-68z" />
          <g transform="rotate(66 584 188)"><path className="s-ink" d="M520 178h64v8h-64zM546 170h12v8h-12z" /></g>
          <g transform="rotate(-16 546 154)"><path className="s-paper s-edge" d="M530 138l6-6h20l6 6v38h-32z" /><circle className="s-paper s-edge" cx="546" cy="157" r="10" /><path className="s-wire" d="M546 150v7h5" /></g>
          <Word x={551} y={228} on="light">TTL</Word>
        </g>
      ))}

      {part(10, (
        <g>
          <path className="s-wood" d="M16 400h6v80h-6zM60 400h6v80h-6zM118 400h6v80h-6zM162 400h6v80h-6z" />
          <Rack x={10} y={318} cols={2} rows={2} pick={2} /><Rack x={112} y={318} cols={2} rows={2} pick={2} />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M77 372h29m-7-7l7 7-7 7M84 365l-7 7 7 7" />
          <Word x={40} y={308}>EU</Word><Word x={142} y={308}>US</Word>
          <path className="s-ink" d="M88 448h7l16 46h-6zM92 448h-7l-16 46h6zM88 448h5v44h-5z" />
          <path className="s-ink" d="M62 416h58v36H62zM78 407h24v10H78z" /><circle className="s-paper" cx="91" cy="434" r="14" /><circle className="s-shirt" cx="91" cy="434" r="9" /><path className="s-sun" d="M108 420h8v7h-8z" />
        </g>
      ))}

      {part(11, (
        <g>
          <path className="s-paper" d="M226 332h136v160H226z" /><path className="s-steel" d="M226 484h136v8H226z" />
          <path className="s-ink" d="M240 346h108v78H240z" /><path className="s-window" d="M246 352h96v72h-96z" />
          <Person x={294} y={378} className="s-orange" /><path className="s-ink" d="M281 374c0-16 26-16 26 0h8v4h-34z" />
          <path className="s-paper s-edge" d="M318 384h20v28h-20z" /><path className="s-tick" d="M322 396l4 5 8-10" />
          <path className="s-wood" d="M232 424h124v10H232z" />
          <Awning x={216} y={316} w={156} />
          <path className="s-steel" d="M252 414c0-14 20-14 20 0v10h-20z" /><circle className="s-ink" cx="262" cy="402" r="3" />
          <path className="s-orange" d="M240 446h108v28h-108z" /><Word x={294} y={466} on="orange" small>10 a minute</Word>
          <Word x={294} y={304}>Order here</Word>
          <Guest x={384} y={492} className="s-red" />
        </g>
      ))}

      {part(12, (
        <g>
          <path className="s-skin" d="M434 492l5-94h42l5 94z" />
          <path className="s-skin" d="M434 352a6 6 0 0 1 12 0v22h2v-34a6 6 0 0 1 12 0v32h2v-36a6 6 0 0 1 12 0v36h2v-28a6 6 0 0 1 12 0v40c0 12-6 20-10 26h-34c-6-10-24-26-26-36-2-8 8-10 12-4l4 8z" />
          <path className="s-orange s-edge" d="M434 424h52v20h-52z" /><path className="s-paper s-edge" d="M450 420h20v28h-20z" /><path className="s-tick" d="M454 434l4 5 8-10" />
          <Word x={460} y={320}>Who you are</Word>
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M498 380h20m-8-8l8 8-8 8" />
          <path className="s-ink" d="M546 326h6v12h-6z" /><g transform="translate(585 332) rotate(90) scale(1.5)"><Glyph name="key" /></g>
          <Word x={550} y={320}>Key</Word>
          <path className="s-ink" d="M506 414h88v78h-88z" /><path className="s-steel" d="M511 419h37v68h-37zM553 419h37v68h-37z" />
          <path className="s-ink" d="M540 456h4v9h-4zM582 456h4v9h-4z" />
          <Word x={529} y={446} on="light" small>S3</Word><Word x={571} y={446} on="light" small>DB</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A market terrace: a cook springs out of a box when a bell rings, a small stove with a pot and a timer, and a full kitchen with a waiting guest. Below: an icy oven and a hot oven with a photo between them, two carts at the market gate, and a waiter at the door of a cellar',
    spots: { 1: [150, 96], 2: [220, 218], 3: [418, 76], 4: [100, 388], 5: [292, 386], 6: [510, 370] },
    draw: (part) => <Kitchens part={part} />,
  },
  {
    label: 'The other side of the market: a recipe board with arrows, a rack of tickets beside a heat lamp, a printer with a long strip and a bin. Below: twin racks with a camera, an order window with a clerk, and a hand with a wristband next to a key',
    spots: { 7: [30, 40], 8: [320, 60], 9: [500, 120], 10: [92, 344], 11: [236, 400], 12: [508, 344] },
    draw: (part) => <Counters part={part} />,
  },
])
