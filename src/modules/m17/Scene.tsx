import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

function Square({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {part(5, (
        <g>
          <path className="s-steel" d="M58 440l8-242h18l8 242z" />
          <path className="s-shade" d="M75 198h9l8 242H75z" />
          <path className="s-ink" d="M72 128h6v24h-6zM18 148h114l-8 12H26z" />
          <path className="s-glass" d="M26 160h98l-12 40H38z" />
          <path className="s-mark s-fine" d="M58 160l4 40M92 160l-4 40" />
          <circle className="s-skin" cx="75" cy="180" r="9" />
          <path className="s-shirt" d="M60 200c0-9 6-12 15-12s15 3 15 12z" />
          <rect className="s-ink" x="34" y="198" width="82" height="10" />
          <path className="s-sun" d="M132 262l64 92-88 8z" opacity="0.5" />
          <g transform="translate(142 226) scale(-1 1)"><Glyph name="camera" size={54} /></g>
          <rect className="s-ink" x="16" y="386" width="14" height="54" />
          <rect className="s-paper" x="16" y="394" width="118" height="16" />
          <path className="s-red" d="M30 394h18l-8 16H22zM66 394h18l-8 16H58zM102 394h18l-8 16H94z" />
          <Word x={75} y={120}>Control Tower</Word>
        </g>
      ))}
      {part(1, (
        <g>
          <path className="s-arrow on" d="M308 158c60-30 110-34 176-14" />
          <rect className="s-orange" x="456" y="136" width="96" height="30" rx="3" />
          <Word x={504} y={157} on="orange">OU Dev</Word>
          <rect className="s-ink" x="266" y="88" width="5" height="54" />
          <path className="s-orange" d="M271 90h44l-10 12 10 12h-44z" />
          <path className="s-steel" d="M222 178c0-52 94-52 94 0z" />
          <rect className="s-ink" x="214" y="176" width="110" height="9" />
          <rect className="s-wall" x="226" y="185" width="86" height="24" />
          <path className="s-wall" d="M146 252l123-52 123 52z" />
          <path className="s-shade" d="M174 246l95-38 95 38z" />
          <rect className="s-ink" x="146" y="250" width="246" height="28" />
          <Word x={269} y={270} on="dark">City hall</Word>
          <rect className="s-window" x="156" y="278" width="226" height="130" />
          <rect className="s-ink" x="244" y="316" width="50" height="92" />
          {[156, 200, 314, 358].map((x) => (
            <g key={x}><rect className="s-wall" x={x} y="278" width="24" height="130" /><rect className="s-shade" x={x + 15} y="278" width="9" height="130" /></g>
          ))}
          <rect className="s-wall" x="148" y="408" width="242" height="14" />
          <rect className="s-steel" x="138" y="422" width="262" height="16" />
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-paper s-edge" d="M250 392h38l44 158-14-8-14 10-14-10-14 10-14-10-14 10-14-10-14 10-14-10-12 8z" />
          <path className="s-line" d="M249 420h42M246 438h50M243 456h58M238 474h68" />
          <Word x={269} y={502} on="light">One bill</Word>
          <path className="s-line" d="M228 516h84" />
          <Glyph name="coin" x={340} y={504} size={36} />
          <Glyph name="coin" x={164} y={504} size={36} />
        </g>
      ))}
      <rect className="s-ink" x="418" y="180" width="172" height="260" />
      <path className="s-ink" d="M404 166h200v16H404z" />
      <Room x={428} y={190} w={152} h={142} />
      <Room x={428} y={342} w={152} h={92} />
      {part(3, (
        <g>
          <Glyph name="bucket" x={440} y={198} size={38} />
          <Glyph name="database" x={534} y={198} size={38} />
          <rect className="s-red" x="428" y="242" width="152" height="28" />
          <Word x={504} y={262} on="dark">SCP</Word>
          <path className="s-wood" d="M446 270h6v50h-6zM474 270h6v50h-6zM446 280h34v5h-34zM446 296h34v5h-34z" />
          <Person x={520} y={286} />
          <path className="s-cord" d="M498 284l-9-6M542 284l9-6" />
        </g>
      ))}
      {part(4, (
        <g>
          {[438, 486, 534].map((x) => (
            <g key={x}>
              <rect className="s-wood" x={x} y="384" width="38" height="38" />
              <path className="s-orange" d={`M${x + 6} 402l8-9h20v18h-20z`} />
              <circle className="s-paper" cx={x + 14} cy="402" r="2.5" />
            </g>
          ))}
          <Word x={520} y={366} small>Same tag</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <path className="s-shadow" d="M404 546h180v5H404z" />
          <Person x={438} y={502} />
          <path className="s-ink" d="M422 500c0-14 32-14 32 0l6 4h-44z" />
          <circle className="s-orange" cx="438" cy="495" r="3.5" />
          <rect className="s-shirt" x="456" y="524" width="26" height="9" rx="4" />
          <rect className="s-ink" x="478" y="448" width="112" height="104" rx="4" />
          <rect className="s-paper" x="484" y="454" width="100" height="92" />
          <Word x={534} y={470} on="light" small>Only if</Word>
          <Glyph name="building" x={498} y={476} size={31} />
          <Glyph name="globe" x={540} y={476} size={31} />
          <Glyph name="phone" x={498} y={511} size={31} />
          <Glyph name="org" x={540} y={511} size={31} />
        </g>
      ))}
    </>
  )
}

function Door({ x, y, w, h }: { x: number; y: number; w: number; h: number }) {
  return (
    <g>
      <rect className="s-ink" x={x} y={y} width={w} height={h} />
      <rect className="s-window" x={x + 5} y={y + 5} width={w - 10} height={h - 5} />
      <path className="s-orange" d={`M${x + 5} ${y + 5}l${w * 0.42} 7v${h - 17}l-${w * 0.42} 5z`} />
      <circle className="s-ink" cx={x + w * 0.42} cy={y + h * 0.55} r="2.5" />
    </g>
  )
}

function Inside({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <path className="s-wall" d="M10 98L300 22l290 76z" />
      <path className="s-shade" d="M60 92L300 32l240 60z" />
      <Glyph name="clock" x={278} y={44} size={44} />
      <rect className="s-ink" x="30" y="96" width="540" height="408" />
      <Room x={40} y={106} w={166} h={122} />
      <Room x={216} y={106} w={168} h={122} />
      <Room x={394} y={106} w={166} h={122} />
      <Room x={40} y={238} w={520} h={126} />
      <Room x={40} y={374} w={255} h={120} />
      <Room x={305} y={374} w={255} h={120} />
      {part(7, (
        <g>
          <path className="s-orange" d="M82 126h22l5 7h22v22H82z" />
          <path className="s-paper" d="M88 134h40v18H88z" />
          <path className="s-line" d="M93 140h30M93 146h22" />
          <rect className="s-steel" x="74" y="150" width="68" height="66" rx="3" />
          <path className="s-ink" d="M80 156h56v24H80zM80 186h56v24H80z" />
          <path className="s-steel" d="M98 166h20v5H98zM98 196h20v5H98z" />
          <Word x={172} y={146}>/*</Word>
          <Word x={174} y={192} small>Bucket</Word>
        </g>
      ))}
      {part(8, (
        <g>
          <rect className="s-wood" x="228" y="124" width="58" height="7" />
          <path className="s-ring" d="M257 131v10" />
          <path className="s-orange" d="M244 142l13 8 13-8 16 10-5 16-8-3v34h-32v-34l-8 3-5-16z" />
          <path className="s-mark s-fine" d="M257 150v49" />
          <Word x={257} y={214} small>Role</Word>
          <rect className="s-ink" x="318" y="124" width="58" height="92" />
          <rect className="s-shirt" x="324" y="130" width="46" height="86" />
          <rect className="s-paper" x="329" y="136" width="36" height="56" />
          <Word x={347} y={151} on="light" small>List</Word>
          <path className="s-line" d="M334 160h26M334 169h26M334 178h26" />
          <circle className="s-window" cx="363" cy="202" r="3.5" />
        </g>
      ))}
      {part(9, (
        <g>
          <Word x={492} y={128} small>Boundary</Word>
          <Person x={474} y={154} />
          <path className="s-paper s-edge" d="M428 216v-32l6-8 6 8v32zM446 216v-32l6-8 6 8v32zM464 216v-32l6-8 6 8v32zM482 216v-32l6-8 6 8v32zM500 216v-32l6-8 6 8v32z" />
          <path className="s-paper s-edge" d="M424 192h92v7h-92z" />
          <Glyph name="gear" x={526} y={146} size={26} />
          <Glyph name="key" x={526} y={184} size={26} />
        </g>
      ))}
      {part(10, (
        <g>
          <Person x={92} y={304} />
          <g transform="translate(108 316) rotate(8)"><Glyph name="file" size={24} /></g>
          {[['Deny?', 136], ['SCP', 236], ['Allow', 336], ['Fence', 436]].map(([label, gx], i) => {
            const x = Number(gx)
            return (
              <g key={label}>
                <path className="s-ink" d={`M${x} 352v-76h74v76h-9v-67h-56v67z`} />
                <path className={i === 0 ? 's-red' : 's-orange'} d={`M${x + 9} 306h26v9h-26zM${x + 39} 306h26v9h-26z`} transform={i === 0 ? undefined : `rotate(-68 ${x + 9} 310)`} opacity={i === 0 ? 1 : 0} />
                <circle className={i === 0 ? 's-red' : 's-window'} cx={x + 37} cy="292" r="5" />
                {i === 0 ? null : <path className="s-orange" d={`M${x + 9} 312l-4-22 8-1 4 22z`} />}
                <Word x={x + 37} y={266} small>{label}</Word>
              </g>
            )
          })}
          <circle className="s-paper" cx="535" cy="318" r="18" />
          <path className="s-tick" d="M526 318l7 7 12-14" />
        </g>
      ))}
      {part(11, (
        <g>
          <rect className="s-orange" x="60" y="410" width="88" height="54" rx="6" />
          <rect className="s-ink" x="60" y="420" width="88" height="9" />
          <circle className="s-skin" cx="78" cy="443" r="6" />
          <path className="s-shirt" d="M66 460c0-9 5-12 12-12s12 3 12 12z" />
          <path className="s-paper" d="M98 438h40v5H98zM98 449h28v5H98z" />
          <Word x={122} y={402} small>One card</Word>
          <Door x={164} y={404} w={36} h={78} />
          <Door x={208} y={404} w={36} h={78} />
          <Door x={252} y={404} w={36} h={78} />
        </g>
      ))}
      {part(12, (
        <g>
          <rect className="s-wood" x="312" y="462" width="242" height="32" />
          <rect className="s-shirt" x="336" y="388" width="60" height="74" rx="3" />
          <path className="s-paper" d="M388 391h7v68h-7z" />
          <rect className="s-ink" x="336" y="388" width="9" height="74" />
          <circle className="s-paper" cx="367" cy="416" r="8" />
          <path className="s-paper" d="M353 442c0-12 6-16 14-16s14 4 14 16z" />
          <path className="s-cord" d="M481 452c18 6 10-46 30-46h49" />
          <path className="s-ink" d="M418 462l9-34h44l9 34z" />
          <circle className="s-paper" cx="449" cy="446" r="11" />
          <circle className="s-ink" cx="449" cy="446" r="4" />
          <path className="s-orange" d="M412 424c0-28 74-28 74 0l-18 3c-2-10-36-10-38 0z" />
          <rect className="s-paper s-edge" x="512" y="428" width="28" height="34" rx="2" />
          <path className="s-line" d="M520 438h15M520 446h15M520 454h10" />
          <path className="s-mark s-fine" d="M508 434h8M508 442h8M508 450h8M508 458h8" />
          <Word x={366} y={483} on="dark" small>Own</Word>
          <Word x={449} y={483} on="dark" small>Ask</Word>
          <Word x={526} y={483} on="dark" small>Small</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A town square with a control tower, the city hall with a long bill rolling down its steps, a department building with a low ceiling and labelled boxes, and a guard with a question board',
    spots: { 1: [269, 166], 2: [204, 474], 3: [410, 214], 4: [446, 362], 5: [75, 73], 6: [406, 462] },
    draw: (part) => <Square part={part} />,
  },
  {
    label: 'City hall cut open: a filing cabinet, a uniform and a guest list, a trainee inside a fence, a corridor with four gates, a reception with one card for three doors, and a shelf with a phone book, a telephone and a notebook',
    spots: { 7: [56, 124], 8: [302, 122], 9: [412, 122], 10: [62, 256], 11: [56, 388], 12: [322, 390] },
    draw: (part) => <Inside part={part} />,
  },
])
