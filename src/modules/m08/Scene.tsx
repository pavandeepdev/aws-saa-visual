import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** Saw-tooth roof, the sign of a warehouse. */
const Roof = ({ x, y, w, teeth }: { x: number; y: number; w: number; teeth: number }) => {
  const step = w / teeth
  return (
    <g>
      {Array.from({ length: teeth }, (_, i) => (
        <g key={i} transform={`translate(${x + i * step} ${y})`}>
          <path className="s-ink" d={`M0 0V-46L${step} 0z`} />
          <path className="s-window" d={`M5 -6V-32L${step * 0.42} -14V-6z`} />
        </g>
      ))}
    </g>
  )
}

const Crate = ({ x, y, s = 36, tone = 's-wood' }: { x: number; y: number; s?: number; tone?: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className={tone} width={s} height={s} />
    <rect className="s-orange" x={s * 0.4} width={s * 0.2} height={s} />
  </g>
)

/** One copy of the same picture: a hill and a sun. */
const Frame = ({ x, y, n, old }: { x: number; y: number; n: string; old?: boolean }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect className="s-ink" width="92" height="84" rx="3" />
    <rect className={old ? 's-steel' : 's-glass'} x="6" y="6" width="80" height="72" />
    {!old && <><circle className="s-orange" cx="64" cy="26" r="10" /><path className="s-shirt" d="M6 78V58l24-22 22 20 14-10 20 18v14z" /></>}
    <rect className="s-paper" x="4" y="4" width="24" height="24" rx="2" />
    <Word x={16} y={22} on="light">{n}</Word>
  </g>
)

function Outside({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <Roof x={14} y={98} w={408} teeth={5} />
      <rect className="s-ink" x="14" y="96" width="408" height="344" />
      <Room x={26} y={108} w={196} h={154} />
      <Room x={232} y={108} w={178} h={154} />
      <rect className="s-wall" x="26" y="272" width="384" height="168" />
      {part(1, (
        <g>
          <Crate x={74} y={146} s={46} />
          <path className="s-cord" d="M112 158C132 150 140 146 150 140" />
          <rect className="s-paper s-edge" x="72" y="116" width="144" height="26" rx="3" />
          <Word x={144} y={135} on="light" small>2026/may/cat.jpg</Word>
          <path className="s-ring" d="M42 186c8-34 108-34 118 0" />
          <path className="s-shirt" d="M34 182h134l-16 68H50z" />
          <ellipse className="s-glass" cx="101" cy="182" rx="67" ry="9" />
          <Crate x={78} y={148} s={36} />
          <path className="s-shirt" d="M34 183c8 10 126 10 134 0l-3 14H37z" />
          <Word x={101} y={224} on="dark">my-bucket</Word>
          <Crate x={178} y={214} s={36} />
        </g>
      ))}
      {part(4, (
        <g>
          <Frame x={246} y={118} n="1" old />
          <Frame x={272} y={138} n="2" old />
          <Frame x={300} y={160} n="3" />
        </g>
      ))}
      {part(5, (
        <g>
          <Roof x={466} y={170} w={126} teeth={2} />
          <rect className="s-ink" x="466" y="168" width="126" height="272" />
          <Room x={476} y={178} w={106} h={122} />
          <rect className="s-wall" x="476" y="310" width="106" height="130" />
          <rect className="s-ink" x="410" y="194" width="70" height="64" />
          <rect className="s-room" x="408" y="202" width="72" height="48" />
          <path className="s-ink" d="M408 246h72v8h-72z" />
          <Crate x={426} y={216} s={30} />
          <path className="s-ink" d="M462 224l12 8-12 8z" />
          <Frame x={483} y={198} n="3" />
          <rect className="s-orange" x="482" y="318" width="94" height="28" rx="3" />
          <Word x={529} y={338} on="orange">Region 2</Word>
          <rect className="s-ink" x="500" y="366" width="58" height="74" />
          <path className="s-steel" d="M506 372h46v10h-46zM506 386h46v10h-46zM506 400h46v10h-46zM506 414h46v10h-46zM506 428h46v10h-46z" />
        </g>
      ))}
      {part(2, (
        <g>
          <rect className="s-ink" x="34" y="290" width="92" height="150" />
          <path className="s-steel" d="M40 296h80v12H40zM40 311h80v12H40zM40 326h80v12H40z" />
          <Person x={96} y={368} />
          <path className="s-shirt" d="M80 367c0-20 32-20 32 0l8 3H80z" />
          <path className="s-orange" d="M88 357h16v5H88z" />
          <rect className="s-paper" x="30" y="408" width="104" height="10" rx="3" />
          <path className="s-red" d="M42 408h16v10H42zM74 408h16v10H74zM106 408h16v10h-16z" />
          <rect className="s-ink" x="26" y="400" width="10" height="40" />
          <rect className="s-ink" x="156" y="380" width="8" height="60" />
          <rect className="s-wood" x="132" y="300" width="62" height="90" rx="3" />
          <rect className="s-paper" x="138" y="306" width="50" height="78" />
          <Word x={163} y={325} on="light" small>Rules</Word>
          <path className="s-line" d="M146 344h20M146 364h20" />
          <path className="s-tick" d="M171 342l4 5 8-10M172 358l11 11m0-11l-11 11" />
        </g>
      ))}
      {part(3, (
        <g>
          <path className="s-ink" d="M206 318h110v108H206z" />
          <path className="s-glass" d="M212 324h98v96h-98z" />
          <rect className="s-paper" x="220" y="336" width="82" height="76" />
          <rect className="s-orange" x="220" y="336" width="82" height="12" />
          <Word x={261} y={367} on="light" small>.html</Word>
          <path className="s-line" d="M230 382h62M230 396h40" />
          <path className="s-red" d="M200 318l10-32h102l10 32z" />
          <path className="s-paper" d="M224 318l6-32h15l-3 32zM256 318v-32h15v32zM288 318l-3-32h15l5 32z" />
        </g>
      ))}
      {part(6, (
        <g>
          <rect className="s-ink" x="336" y="334" width="62" height="106" />
          <rect className="s-orange" x="342" y="340" width="50" height="100" />
          <circle className="s-ink" cx="384" cy="392" r="4" />
          <Glyph name="bell" x={342} y={276} size={52} />
          <path className="s-wire" d="M336 290c-6 8-6 18 0 26M400 290c6 8 6 18 0 26" />
          <Crate x={404} y={404} s={36} />
        </g>
      ))}
      <Glyph name="truck" x={300} y={476} size={76} />
    </>
  )
}

const Flake = ({ x, y, r = 14 }: { x: number; y: number; r?: number }) => (
  <path className="s-mark s-light" d={`M${x} ${y - r}v${2 * r}M${x - r * 0.87} ${y - r / 2}l${r * 1.74} ${r}M${x + r * 0.87} ${y - r / 2}l${-r * 1.74} ${r}`} />
)
const Price = ({ x, y, children }: { x: number; y: number; children: string }) => (
  <g>
    <path className="s-paper s-edge" d={`M${x} ${y}h52l10 13-10 13h-52z`} />
    <Word x={x + 26} y={y + 19} on="light">{children}</Word>
  </g>
)

function Inside({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="22" y="36" width="556" height="466" />
      <path className="s-ink" d="M22 38L300 4l278 34z" />
      {part(7, (
        <g>
          <Room x={34} y={48} w={236} h={100} />
          <Person x={98} y={72} className="s-orange" />
          <rect className="s-wood" x="44" y="106" width="150" height="30" />
          <rect className="s-orange" x="40" y="100" width="158" height="8" />
          <Crate x={134} y={68} s={32} /><Crate x={168} y={76} s={24} />
          <Price x={204} y={56}>$$$$</Price>
          <Word x={118} y={127} on="dark" small>Standard</Word>

          <Room x={34} y={156} w={236} h={100} />
          <path className="s-wood" d="M44 196h152v6H44zM44 236h152v6H44zM44 164h6v80h-6zM190 164h6v80h-6z" />
          <Crate x={58} y={170} s={26} /><Crate x={94} y={170} s={26} /><Crate x={148} y={170} s={26} />
          <Price x={204} y={164}>$$$</Price>
          <Word x={120} y={225} small>Infrequent</Word>

          <rect className="s-glass" x="34" y="264" width="236" height="100" />
          <rect className="s-paper" x="34" y="354" width="236" height="10" />
          <path className="s-ink" d="M44 306h152v6H44z" />
          <Crate x={58} y={280} s={26} /><Crate x={94} y={280} s={26} /><Crate x={130} y={280} s={26} />
          <path className="s-paper" d="M56 284q15-12 30 0zM92 284q15-12 30 0zM128 284q15-12 30 0z" />
          <Price x={204} y={272}>$$</Price>
          <Word x={120} y={340} on="light" small>Glacier</Word>
          <Flake x={224} y={328} />

          <rect className="s-shirt" x="34" y="372" width="236" height="120" />
          <path className="s-paper" d="M34 372h236v6l-10 26-10-24-14 34-12-32-12 20-12-22-16 40-14-38-12 18-14-20-14 32-12-30-16 24-14-22-12 34-12-36-14 28-14-26z" />
          <path className="s-glass" d="M56 432l10-10h46l10 10v48H56zM134 432l10-10h46l10 10v48h-66z" />
          <Crate x={74} y={440} s={30} /><Crate x={152} y={440} s={30} />
          <path className="s-paper" d="M34 472h236v20H34z" />
          <Word x={118} y={488} on="light" small>Deep Archive</Word>
          <Price x={204} y={410}>$</Price>
          <Flake x={234} y={454} />
        </g>
      ))}
      {part(8, (
        <g>
          <Room x={282} y={48} w={284} h={100} />
          <path className="s-wood" d="M292 92h62v6h-62zM292 60h6v76h-6zM348 60h6v76h-6z" />
          <Crate x={304} y={66} s={26} />
          <path className="s-steel" d="M494 92h62v6h-62zM494 60h6v76h-6zM550 60h6v76h-6z" />
          <Crate x={504} y={98} s={26} />
          <Glyph name="robot" x={396} y={56} size={76} />
          <path className="s-steel" d="M462 88h26v8h-26z" />
          <Crate x={478} y={62} s={28} />
          <circle className="s-ink" cx="414" cy="133" r="6" /><circle className="s-ink" cx="454" cy="133" r="6" />
        </g>
      ))}
      {part(9, (
        <g>
          <Room x={282} y={156} w={284} h={100} />
          <rect className="s-ink" x="290" y="220" width="204" height="14" rx="7" />
          {[300, 336, 372, 408, 444, 480].map((x) => <circle key={x} className="s-steel" cx={x} cy="227" r="5" />)}
          <Crate x={300} y={186} s={34} />
          <Crate x={366} y={186} s={34} tone="s-steel" />
          <Crate x={432} y={186} s={34} tone="s-ink" />
          <Word x={317} y={178} small>new</Word>
          <Word x={383} y={178} small>30 d</Word>
          <Word x={449} y={178} small>1 year</Word>
          <path className="s-steel" d="M502 200h54l-7 44h-40z" />
          <path className="s-ink" d="M498 194h62v8h-62z" />
          <path className="s-ink" d="M516 210h4v26h-4zM527 210h4v26h-4zM538 210h4v26h-4z" />
          <path className="s-arrow on" d="M478 188c16-14 32-14 46 0m-14-2l14 2 2-13" />
        </g>
      ))}
      {part(10, (
        <g>
          <Room x={282} y={264} w={136} h={100} />
          <Person x={394} y={308} />
          <path className="s-steel" d="M302 312h60v30h-60z" />
          <path className="s-ink" d="M310 318h30v9h-30zM294 340h76v12h-76z" />
          <path className="s-paper s-edge" d="M322 284h28v30h-28z" />
          <path className="s-line" d="M327 293h18M327 302h12" />
          <Glyph name="coin" x={356} y={284} size={24} />
        </g>
      ))}
      {part(12, (
        <g>
          <Room x={426} y={264} w={140} h={100} />
          <rect className="s-ink" x="466" y="272" width="94" height="62" rx="3" />
          <path className="s-glass" d="M471 277h84v52h-84z" />
          <path className="s-shirt" d="M478 308h12v21h-12zM514 298h12v31h-12z" />
          <path className="s-orange" d="M496 288h12v41h-12zM532 314h12v15h-12z" />
          <Person x={452} y={304} className="s-orange" />
          <path className="s-taxi" d="M438 303c0-22 28-22 28 0z" />
          <path className="s-paper s-edge" d="M466 324h20v26h-20z" />
          <path className="s-line" d="M470 332h12M470 339h12M470 345h8" />
        </g>
      ))}
      {part(11, (
        <g>
          <Room x={282} y={372} w={284} h={120} />
          {[0, 1, 2, 3].map((i) => (
            <g key={i} transform={`translate(${352 + i * 53} 384)`}>
              <rect className="s-ink" width="46" height="96" />
              <rect className="s-window" x="5" y="5" width="36" height="86" />
              <path className="s-wood" d="M9 56h28v35H9z" />
              <path className={i % 2 ? 's-orange' : 's-paper'} d="M9 68h28v7H9z" />
              <path className="s-ink" d="M23 14l10 14h-6v14h-8V28h-6z" />
            </g>
          ))}
          <path className="s-wood" d="M290 412h52v68h-52z" />
          <path className="s-orange" d="M290 440h52v10h-52z" />
          <path className="s-mark s-light" strokeDasharray="6 5" d="M316 406v80M286 446h62" />
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A warehouse cut open. A big bucket with a labelled box, pictures standing behind each other, a guard at a gate, a shop window, a side door with a bell, and a bridge to a second warehouse',
    spots: { 1: [48, 128], 2: [54, 356], 3: [212, 300], 4: [390, 128], 5: [444, 176], 6: [420, 386] },
    draw: (part) => <Outside part={part} />,
  },
  {
    label: 'Inside the warehouse. Shelves go from a counter down to a frozen cellar. A robot moves a box, a conveyor ends at a bin, a till, a foreman at a wall screen, and four dock doors for the pieces of one crate',
    spots: { 7: [54, 68], 8: [376, 72], 9: [548, 176], 10: [302, 286], 11: [300, 392], 12: [546, 346] },
    draw: (part) => <Inside part={part} />,
  },
])
