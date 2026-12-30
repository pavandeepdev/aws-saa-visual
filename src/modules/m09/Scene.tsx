import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

const Bank = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <path className="s-orange" d="M0 16L26 0l26 16z" />
    <path className="s-ink" d="M2 18h48v4H2zM6 24h7v18H6zM22 24h8v18h-8zM39 24h7v18h-7zM0 44h52v6H0z" />
  </g>
)

function Hall({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <path className="s-ink" d="M2 58L300 4l298 54z" />
      <path className="s-orange" d="M96 50L300 13l204 37z" />
      <Word x={300} y={42} on="orange">Bank</Word>
      <rect className="s-ink" x="14" y="56" width="572" height="386" />
      <Room x={26} y={66} w={172} h={180} /><Room x={206} y={66} w={186} h={180} /><Room x={400} y={66} w={174} h={180} />
      <Room x={26} y={256} w={172} h={180} /><Room x={206} y={256} w={186} h={180} /><Room x={400} y={256} w={174} h={180} />
      {part(1, (
        <g>
          <rect className="s-wood" x="70" y="78" width="60" height="12" rx="3" />
          <path className="s-ink" d="M96 88h8v18h-8z" />
          <g transform="translate(152 94) rotate(90)"><Glyph name="key" size={104} /></g>
          <rect className="s-steel" x="124" y="160" width="68" height="74" rx="5" />
          <rect className="s-ink" x="131" y="167" width="54" height="60" />
          <Glyph name="lock" x={140} y={178} size={36} />
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-steel" d="M302 88l22-10v128l-22-8z" />
          <rect className="s-ink" x="234" y="86" width="72" height="116" />
          <rect className="s-window" x="240" y="112" width="60" height="84" />
          <Word x={270} y={105} on="dark" small>KMS</Word>
          {[[254, 114], [274, 114], [294, 114], [254, 155], [274, 155]].map(([x, y], i) => <g key={i} transform={`translate(${x + 14} ${y}) rotate(90)`}><Glyph name="key" size={34} /></g>)}
          <path className="s-wood" d="M330 190h54v8h-54zM352 198h10v36h-10z" />
          <path className="s-paper s-edge" d="M356 190c-8-8-18-8-26-4v-34c8-4 18-4 26 4 8-8 18-8 26-4v34c-8-4-18-4-26 4z" />
          <path className="s-line" d="M335 163h14M335 172h14M362 163h14M362 172h14" />
          <Word x={358} y={142} small>Log</Word>
        </g>
      ))}
      {part(3, (
        <g>
          <Person x={516} y={112} className="s-orange" />
          <path className="s-orange" d="M497 156h38v38h-38z" />
          <path className="s-ink" d="M497 192h38v42h-15v-28h-8v28h-15z" />
          <path className="s-orange" d="M500 146l-46-16-4 12 48 22z" />
          <g transform="translate(404 122)"><Glyph name="key" size={56} /></g>
          <path className="s-ring" d="M428 178v-9h26v9" />
          <rect className="s-wood" x="408" y="178" width="68" height="54" rx="5" />
          <path className="s-ink" d="M408 196h68v4h-68z" />
          <Glyph name="lock" x={429} y={184} size={28} />
        </g>
      ))}
      {part(5, (
        <g>
          <Glyph name="mail" x={76} y={276} size={74} />
          <circle className="s-red" cx="140" cy="290" r="12" />
          <path className="s-mark s-light" d="M134 290l5 5 8-10" />
          <path className="s-arrow on" d="M160 352c-14-22-66-22-86-2m2-14l-3 15 15 1" />
          <Glyph name="shop" x={34} y={364} size={58} /><Glyph name="shop" x={132} y={364} size={58} />
          <rect className="s-paper s-edge" x="50" y="372" width="26" height="22" rx="3" /><rect className="s-paper s-edge" x="148" y="372" width="26" height="22" rx="3" /><Word x={63} y={389} on="light" small>A</Word><Word x={161} y={389} on="light" small>B</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <path className="s-paper s-edge" d="M246 272h70v48h-70z" />
          <path className="s-line" d="M256 284h50M256 296h50" />
          <rect className="s-ink" x="228" y="312" width="106" height="46" rx="4" />
          <path className="s-steel" d="M240 318h82v6h-82z" />
          <path className="s-steel" d="M234 358h94v66h-94z" />
          {[240, 252, 264, 276, 288, 300, 312].map((x, i) => <rect key={x} className="s-paper" x={x} y="358" width="8" height={34 + ((i * 7) % 22)} />)}
          <Glyph name="lock" x={266} y={328} size={26} />
          <Glyph name="phone" x={336} y={330} size={54} />
          <Word x={363} y={360} on="light" small>42</Word>
        </g>
      ))}
      {part(7, (
        <g>
          <path className="s-ink" d="M484 402h20v22h14v6h-48v-6h14z" />
          <rect className="s-ink" x="430" y="312" width="136" height="94" rx="4" />
          <rect className="s-glass" x="437" y="319" width="122" height="80" />
          <rect className="s-ink" x="462" y="334" width="78" height="54" rx="3" />
          <rect className="s-glass" x="467" y="339" width="68" height="44" />
          <rect className="s-ink" x="480" y="347" width="44" height="30" rx="2" />
          <rect className="s-glass" x="484" y="351" width="36" height="22" />
          <rect className="s-ink" x="492" y="355" width="22" height="14" />
          <g transform="translate(500 262) scale(-1 1)"><Glyph name="camera" size={56} /></g>
        </g>
      ))}
      {part(4, (
        <g>
          <path className="s-shadow" d="M96 548h230v6H96z" />
          <path className="s-steel" d="M96 466h154v76H96z" />
          <path className="s-steel" d="M250 482h40l28 30v30h-68z" />
          <path className="s-glass" d="M262 490h24l18 20h-42z" />
          <path className="s-ink" d="M96 472h154v5H96zM96 530h222v6H96z" />
          {[104, 134, 164, 194, 224].map((x) => <circle key={x} className="s-ink" cx={x} cy="484" r="2.5" />)}
          <rect className="s-paper" x="146" y="490" width="78" height="30" rx="3" />
          <Word x={185} y={511} on="light">HTTPS</Word>
          <Glyph name="lock" x={106} y={488} size={34} />
          <circle className="s-ink" cx="136" cy="542" r="14" /><circle className="s-paper" cx="136" cy="542" r="5" />
          <rect className="s-ink" x="396" y="444" width="76" height="98" />
          <rect className="s-window" x="404" y="460" width="60" height="52" />
          <path className="s-orange" d="M390 436h88v12h-88z" />
          <Person x={434} y={476} /><path className="s-shirt" d="M418 475c0-20 32-20 32 0l-40 3z" />
          <rect className="s-ink" x="404" y="511" width="60" height="31" />
          <rect className="s-paper" x="330" y="500" width="70" height="11" rx="3" /><path className="s-red" d="M340 500h14v11h-14zM368 500h14v11h-14z" />
          <circle className="s-ink" cx="282" cy="542" r="14" /><circle className="s-paper" cx="282" cy="542" r="5" />
        </g>
      ))}
    </>
  )
}

function Vault({ part }: { part: Part }) {
  const bolts = Array.from({ length: 12 }, (_, i) => (i * Math.PI) / 6)
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="22" y="36" width="556" height="466" />
      <rect className="s-steel" x="12" y="24" width="576" height="14" rx="3" />
      {part(8, (
        <g>
          <Room x={34} y={48} w={262} h={140} />
          <path className="s-cord" d="M136 48l36 26 36-26" />
          <rect className="s-orange" x="88" y="72" width="172" height="98" rx="8" />
          <rect className="s-paper" x="95" y="86" width="158" height="77" rx="4" />
          <circle className="s-skin" cx="122" cy="112" r="12" /><path className="s-shirt" d="M102 146c0-16 8-22 20-22s20 6 20 22z" />
          <Word x={178} y={108} on="light" small>Visitor</Word>
          <Word x={178} y={130} on="light" small>1 file</Word>
          <Glyph name="clock" x={208} y={112} size={62} />
        </g>
      ))}
      {part(9, (
        <g>
          <rect className="s-wall" x="34" y="196" width="262" height="294" />
          <circle className="s-ink" cx="165" cy="342" r="124" />
          <circle className="s-steel" cx="165" cy="342" r="112" />
          {bolts.map((a) => <circle key={a} className="s-ink" cx={165 + 98 * Math.cos(a)} cy={342 + 98 * Math.sin(a)} r="6" />)}
          <circle className="s-ink" cx="165" cy="320" r="52" />
          <circle className="s-paper" cx="165" cy="320" r="45" />
          <path className="s-mark" d="M165 282v8M165 350v8M127 320h8M195 320h8M165 320v-26M165 320l18 12" />
          <rect className="s-red" x="103" y="380" width="124" height="34" rx="4" />
          <Word x={165} y={403} on="dark">7 years</Word>
          <path className="s-ink" d="M280 304h16v24h-16zM280 356h16v24h-16z" />
        </g>
      ))}
      {part(10, (
        <g>
          <Room x={306} y={48} w={260} h={140} />
          {[['Sales', 's-shirt'], ['Tax', 's-orange'], ['Data', 's-shirt']].map(([w, c], i) => (
            <g key={w} transform={`translate(${314 + i * 83} 56)`}>
              <rect className={i === 1 ? 's-orange' : 's-paper'} width="76" height="26" rx="3" />
              <Word x={38} y={19} on={i === 1 ? 'orange' : 'light'} small>{w}</Word>
              <rect className="s-ink" x="4" y="30" width="68" height="62" />
              <rect className="s-glass" x="9" y="35" width="58" height="57" />
              <Person x={38} y={54} className={c} />
              <rect className="s-wood" y="90" width="76" height="30" />
            </g>
          ))}
        </g>
      ))}
      {part(11, (
        <g>
          <Room x={306} y={196} w={260} h={146} />
          <path className="s-arrow on" d="M426 266h68" />
          <path className="s-arrow" d="M426 260c30 0 34-34 68-36M426 272c30 0 34 34 68 36" />
          <g transform="translate(20 4)"><rect className="s-red" x="330" y="258" width="84" height="56" rx="8" />
          <path className="s-red" d="M322 238c0-22 100-22 100 0v14h-26v-10h-48v10h-26z" />
          <circle className="s-paper" cx="372" cy="286" r="20" />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} className="s-ink" cx={372 + 13 * Math.cos(i * 0.785)} cy={286 + 13 * Math.sin(i * 0.785)} r="3" />)}</g>
          <g transform="translate(504 202) scale(0.8)"><Bank x={0} y={0} /><Bank x={0} y={54} /><Bank x={0} y={108} /></g>
        </g>
      ))}
      {part(12, (
        <g>
          <Room x={306} y={350} w={260} h={140} />
          <Person x={382} y={376} className="s-orange" />
          <path className="s-orange" d="M394 412l44-12 3 10-44 16z" />
          <path className="s-ink" d="M434 392l24-10 5 9-23 13z" />
          <rect className="s-wood" x="318" y="420" width="238" height="12" /><path className="s-wood" d="M326 432h10v46h-10zM538 432h10v46h-10z" />
          <path className="s-paper s-edge" d="M462 360h84v60h-84z" />
          <path className="s-line" d="M470 372h40M470 408h50" />
          <path className="s-ink" d="M470 380h66v8h-66zM470 392h48v8h-48z" />
          <path className="s-paper s-edge" d="M322 398h34v22h-34z" /><path className="s-line" d="M327 405h24M327 412h24" />
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A bank cut open. A big key on a hook, a key cabinet with a logbook, a customer with a key and a locked case, a letter between two shops, a shredder with a lock, a camera filming a screen, and an armoured van on the road',
    spots: { 1: [48, 88], 2: [226, 84], 3: [420, 88], 4: [76, 508], 5: [48, 278], 6: [226, 278], 7: [420, 278] },
    draw: (part) => <Hall part={part} />,
  },
  {
    label: 'The vault behind the bank. A visitor pass with a clock, a round vault door with a time lock, three counters, a telephone with three branches, and a clerk who blacks out lines on a page',
    spots: { 8: [56, 70], 9: [58, 220], 10: [352, 162], 11: [326, 216], 12: [328, 372] },
    draw: (part) => <Vault part={part} />,
  },
])
