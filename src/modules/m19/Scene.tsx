import { Glyph, Ground, makeScene, Person, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** Pitched-roof house. x is its left side, base is the ground line. */
function House({ x, base, w = 76, h = 52, tone = 's-paper' }: { x: number; base: number; w?: number; h?: number; tone?: string }) {
  return (
    <g>
      <rect className={tone} x={x} y={base - h} width={w} height={h} />
      <path className="s-shirt" d={`M${x - 8} ${base - h}L${x + w / 2} ${base - h - 30}L${x + w + 8} ${base - h}z`} />
      <rect className="s-window" x={x + 10} y={base - h + 12} width="18" height="16" />
      <rect className="s-ink" x={x + w - 30} y={base - 36} width="18" height="36" />
    </g>
  )
}

/** Red and white pole. */
function Barrier({ x, y, length }: { x: number; y: number; length: number }) {
  return (
    <g>
      <rect className="s-paper" x={x} y={y} width={length} height="10" rx="3" />
      {Array.from({ length: Math.floor(length / 28) }, (_, i) => <path key={i} className="s-red" d={`M${x + 8 + i * 28} ${y}h12l-4 10h-12z`} />)}
    </g>
  )
}

const battlements = (x: number, y: number, w: number, step = 30) =>
  Array.from({ length: Math.floor((w + step * 0.4) / step) }, (_, i) => `M${x + i * step} ${y}v-12h${step * 0.6}v12z`).join('')

function Neighbourhood({ part }: { part: Part }) {
  return (
    <>
      <circle className="s-sun" cx="548" cy="54" r="32" />
      <Skyline />
      <Ground />
      {part(1, (
        <g>
          <path className="s-ink" d="M66 80h8v30h-8zM204 80h8v30h-8z" />
          <rect className="s-wood" x="42" y="16" width="194" height="66" rx="4" />
          <rect className="s-paper" x="48" y="22" width="182" height="54" />
          {Array.from({ length: 16 }, (_, i) => {
            const [x, y] = [52 + (i % 8) * 22, 26 + Math.floor(i / 8) * 24]
            const kept = i < 4 || i === 15
            return (
              <g key={i}>
                <rect className={kept ? 's-red' : 's-window'} x={x} y={y} width="19" height="21" />
                {kept && <path className="s-mark s-light s-fine" d={`M${x + 5} ${y + 6}l9 9m0-9l-9 9`} />}
              </g>
            )
          })}
          <Word x={302} y={56}>10.0.0.0/28</Word>
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-red" d={`${battlements(14, 110, 470, 40)}M14 108h470v332h-470z`} />
          <path className="s-mark s-light s-fine" opacity="0.6" d="M14 115H484M14 274H484M52 108v7M132 108v7M212 108v7M292 108v7M372 108v7M452 108v7M92 115v7M172 115v7M252 115v7M332 115v7M412 115v7M14 150h16M14 190h16M14 230h16M14 320h16M14 360h16M14 400h16M468 150h16M468 320h16" />
          <rect className="s-room" x="30" y="122" width="438" height="144" />
          <rect className="s-room" x="30" y="282" width="438" height="158" />
          <rect className="s-road" x="30" y="242" width="438" height="24" />
          <rect className="s-road" x="30" y="416" width="438" height="24" />
          <House x={360} base={242} />
          <Word x={398} y={260} on="dark">Private street</Word>
          <Word x={394} y={434} on="dark">Public street</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <rect className="s-steel" x="40" y="180" width="34" height="62" />
          <rect className="s-window" x="45" y="188" width="24" height="22" />
          <path className="s-ink" d="M36 172h42v9H36z" />
          <Barrier x={76} y={206} length={92} />
          <rect className="s-ink" x="160" y="206" width="6" height="36" />
          <Word x={104} y={162}>Forgets</Word>
          <House x={262} base={242} w={70} />
          <Person x={222} y={188} className="s-ink" />
          <path className="s-orange" d="M209 178h26v7h-26z" />
          <g transform="rotate(-8 238 216)"><rect className="s-paper s-edge" x="226" y="204" width="22" height="28" /><path className="s-line" d="M230 212h14M230 218h14M230 224h9" /></g>
          <Word x={246} y={152}>Remembers</Word>
        </g>
      ))}
      {part(3, (
        <g>
          <path className="s-road" d="M52 440h72l22 62H26z" />
          <path className="s-ink" d="M38 330h16v110H38zM122 330h16v110h-16z" />
          <circle className="s-orange" cx="46" cy="322" r="10" /><circle className="s-orange" cx="130" cy="322" r="10" />
          <path className="s-wire" style={{ strokeWidth: 7 }} d="M46 344C56 312 120 312 130 344" />
          <path className="s-steel" d="M54 350l20 10v84l-20-6zM122 350l-20 10v84l20-6z" />
          <path className="s-wire" d="M61 354v84M68 357v86M115 354v84M108 357v86" />
          <rect className="s-ink" x="184" y="332" width="7" height="86" />
          <path className="s-orange" d="M240 330h-84l-14 14 14 14h84z" />
          <Word x={196} y={350} on="orange" small>0.0.0.0/0</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <path className="s-steel" d={`${battlements(252, 336, 72, 24)}M252 334h66v82h-66z`} />
          <path className="s-line" d="M252 356h18M300 356h18M252 384h12M306 384h12" />
          <path className="s-wood" d="M272 416v-34c0-16 26-16 26 0v34z" />
          <circle className="s-key" cx="276" cy="350" r="6" /><path className="s-key s-thin" d="M282 350h20m-4 0v6m-6-6v6" />
          <Word x={286} y={312} small>Port 22</Word>
        </g>
      ))}
      {part(5, (
        <g>
          <rect className="s-wall" x="340" y="318" width="116" height="98" />
          <path className="s-shade" d="M340 318h116v8h-116z" />
          <rect className="s-ink" x="352" y="334" width="50" height="82" />
          <path className="s-orange" d="M402 334l22 12v80l-22-10z" />
          <circle className="s-ink" cx="418" cy="382" r="3" />
          <path className="s-paper" d="M394 366h-20v-10l-18 18 18 18v-10h20z" />
          <circle className="s-red" cx="440" cy="348" r="13" /><path className="s-paper" d="M431 344h18v8h-18z" />
          <Word x={398} y={308}>Out only</Word>
        </g>
      ))}
      {part(7, (
        <g>
          <path className="s-ink" d="M494 170l52-34 52 34z" />
          <rect className="s-wall" x="500" y="168" width="92" height="272" />
          <path className="s-shade" d="M572 168h20v272h-20z" />
          <Glyph name="bucket" x={522} y={172} size={44} />
          <text className="s-text s-on-ink word" x="544" y="204">S3</text>
          <rect className="s-room" x="466" y="192" width="20" height="50" />
          <path className="s-road" d="M466 242h48v24h-48zM466 416h48v24h-48z" />
          <path className="s-ink" d="M508 222h40v44h-40z" /><path className="s-orange" d="M508 222l-12 7v43l12-6z" />
          <Word x={546} y={294} on="page">Free</Word>
          <path className="s-steel" d="M508 382h40v58h-40z" /><circle className="s-ink" cx="540" cy="412" r="3" />
          <Glyph name="bell" x={514} y={342} size={30} />
          <Glyph name="coin" x={552} y={392} size={32} />
          <Word x={562} y={364}>Paid</Word>
        </g>
      ))}
      <Word x={238} y={522} on="dark">Internet</Word>
    </>
  )
}

/** Small walled garden with a house. */
function Garden({ x, name }: { x: number; name: string }) {
  return (
    <g>
      <path className="s-red" d={`${battlements(x, 276, 76, 26)}M${x} 274h76v84h-76z`} />
      <rect className="s-room" x={x + 8} y="284" width="60" height="50" />
      <House x={x + 18} base={334} w={40} h={24} />
      <Word x={x + 38} y={354} on="dark">{name}</Word>
    </g>
  )
}

function Outside({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <path className="s-ground" d="M0 440C16 440 20 244 70 236H440c50 0 60 60 70 204z" />
      <Ground />
      {part(11, (
        <g>
          {[36, 146, 256, 366, 476].map((x) => <rect key={x} className="s-steel" x={x} y="126" width="14" height="112" />)}
          <rect className="s-steel" x="0" y="116" width="510" height="14" />
          <rect className="s-ink" x="0" y="112" width="510" height="5" />
          {[60, 154, 248].map((x) => (
            <g key={x}>
              <path className="s-paper" d={`M${x + 12} 66h24v20h-24z`} /><path className="s-orange" d={`M${x + 38} 58h24v28h-24z`} />
              <path className="s-shirt" d={`M${x} 78h80l-6 24h-68z`} />
              <circle className="s-ink" cx={x + 18} cy="105" r="8" /><circle className="s-ink" cx={x + 62} cy="105" r="8" />
              <path className="s-ink" d={`M${x + 80} 90h14v5h-14z`} />
            </g>
          ))}
          <path className="s-orange" d="M342 102V54h36v20h52c10 0 14 12 14 28z" />
          <rect className="s-window" x="350" y="60" width="20" height="18" />
          <path className="s-ink" d="M410 58h14v18h-14zM338 48h44v8h-44z" />
          <circle className="s-ink" cx="360" cy="104" r="10" /><circle className="s-ink" cx="394" cy="104" r="10" /><circle className="s-ink" cx="424" cy="104" r="8" />
          <Word x={196} y={40}>Not encrypted</Word>
          <rect className="s-wall" x="500" y="72" width="94" height="370" />
          <rect className="s-shade" x="566" y="72" width="28" height="370" />
          <rect className="s-ink" x="494" y="40" width="106" height="32" />
          <Word x={547} y={62} on="dark">Office</Word>
          <rect className="s-ink" x="500" y="84" width="34" height="32" />
          {[0, 1, 2, 3, 4, 5, 6].map((r) => [510, 536, 570].map((x) => <rect key={`${r}-${x}`} className="s-window" x={x} y={140 + r * 38} width="16" height="20" />))}
        </g>
      ))}
      {part(9, (
        <g>
          <path className="s-wood" d="M96 326h76v20H96z" />
          <path className="s-line" d="M108 326v20M120 326v20M132 326v20M144 326v20M156 326v20" />
          <Garden x={24} name="A" /><Garden x={168} name="B" />
        </g>
      ))}
      {part(12, (
        <g>
          <path className="s-road" d="M296 262l24-8 40 34-24 12zM430 254l24 8-36 38-24-12zM290 372l22 10 44-34-22-14zM460 364l-22 12-46-30 22-14z" />
          <ellipse className="s-road" cx="375" cy="316" rx="82" ry="42" />
          <ellipse className="s-dash" style={{ fill: 'none' }} cx="375" cy="316" rx="60" ry="29" />
          <ellipse className="s-room" cx="375" cy="316" rx="38" ry="17" />
          <path className="s-ink" d="M372 268h6v50h-6z" />
          <circle className="s-shirt" cx="375" cy="266" r="21" />
          <path className="s-mark s-light s-fine" d="M364 268a11 11 0 0 1 18-9m1-7v8h-8M386 264a11 11 0 0 1-18 10m-1 6v-7h8" />
          <path className="s-orange" d="M302 312h26v10h-26zM308 304h14v9h-14z" />
          <path className="s-red" d="M402 338h26v10h-26zM408 330h14v9h-14z" />
        </g>
      ))}
      {part(8, (
        <g>
          <rect className="s-ink" x="34" y="430" width="7" height="50" />
          <Glyph name="camera" x={12} y={388} size={56} />
          <rect className="s-ink" x="98" y="430" width="7" height="50" />
          <circle className="s-orange" cx="101" cy="418" r="27" /><circle className="s-glass" cx="101" cy="418" r="20" />
          <path className="s-mark s-light s-fine" d="M91 424l14-16M101 428l10-12" />
          <path className="s-ink" d="M144 480v-86h74v86h-13v-70h-48v70z" />
          <path className="s-red" d="M168 384h26v10h-26z" />
          <Glyph name="box" x={166} y={450} size={30} />
          <path className="s-cord" d="M157 426h48M157 442h48M157 458h48" />
          <Word x={38} y={496} small>Note</Word><Word x={102} y={496} small>Copy</Word><Word x={181} y={496} small>Stop</Word>
        </g>
      ))}
      {part(13, (
        <g>
          <rect className="s-paper s-edge" x="240" y="392" width="112" height="24" rx="3" />
          <Word x={296} y={410} on="light" small>2001:db8::1</Word>
          <path className="s-ink" d="M250 416h5v20h-5zM337 416h5v14h-5z" />
          <rect className="s-steel" x="244" y="434" width="38" height="58" rx="4" />
          <path className="s-ink" d="M244 434h38v8h-38z" />
          <path className="s-orange" d="M250 458h12v-7l13 12-13 12v-7h-12z" />
          <Person x={332} y={446} className="s-shirt" />
          <path className="s-key" style={{ strokeWidth: 6 }} d="M284 450h34M284 450l-6 36M284 450l22 30" />
          <circle className="s-ink" cx="284" cy="450" r="8" />
        </g>
      ))}
      {part(14, (
        <g>
          <path className="s-orange" d="M376 414h64l8 12h-80z" />
          <rect className="s-paper" x="378" y="426" width="60" height="68" />
          <rect className="s-window" x="386" y="432" width="44" height="30" />
          <g transform="translate(408 442) scale(0.62)"><Person x={0} y={0} /></g>
          <rect className="s-paper" x="378" y="462" width="60" height="32" />
          <Glyph name="coin" x={392} y={464} size={28} />
          <rect className="s-ink" x="446" y="470" width="14" height="34" />
          <g transform="rotate(-9 452 480)"><Barrier x={452} y={474} length={140} /></g>
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-shadow" d="M36 552h168v5H36z" />
          <rect className="s-steel" x="42" y="500" width="112" height="46" rx="4" />
          <path className="s-steel" d="M152 508h26l20 20v18h-46z" /><path className="s-glass" d="M160 513h15l13 14h-28z" />
          <path className="s-ink" d="M42 536h156v6H42z" />
          <Glyph name="lock" x={82} y={502} size={32} />
          <path className="s-line" d="M52 508v24M62 508v24M134 508v24M144 508v24" />
          <circle className="s-ink" cx="72" cy="546" r="11" /><circle className="s-ink" cx="170" cy="546" r="11" />
          <circle className="s-paper" cx="72" cy="546" r="4" /><circle className="s-paper" cx="170" cy="546" r="4" />
          <Word x={266} y={523} on="dark">Encrypted</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A walled neighbourhood with a public and a private street, a plot map, a main gate, a gatehouse, a one-way door, a guard, a checkpoint and a warehouse behind a back door',
    spots: { 1: [24, 46], 2: [452, 142], 3: [88, 304], 4: [226, 394], 5: [438, 388], 6: [182, 184], 7: [546, 120] },
    draw: (part) => <Neighbourhood part={part} />,
  },
  {
    label: 'Outside the wall: a camera, a mirror and a scanner, two gardens joined by a path, an armoured van, a railway to an office, a roundabout, an exit turnstile and a toll booth',
    spots: { 8: [70, 380], 9: [134, 300], 10: [22, 530], 11: [470, 92], 12: [470, 312], 13: [368, 388], 14: [470, 440] },
    draw: (part) => <Outside part={part} />,
  },
])
