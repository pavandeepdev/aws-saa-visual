import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

const Helmet = ({ x, y, className = 's-orange' }: { x: number; y: number; className?: string }) => (
  <path className={className} d={`M${x - 18} ${y}h36v4h-36zM${x - 13} ${y}c0-18 26-18 26 0z`} />
)

function Yard({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* The hill behind, with the kit house on it */}
      <path className="s-ground" d="M316 440V268c70-12 210-12 284 0v172z" />
      {part(1, (
        <g>
          {/* Tower crane */}
          <path className="s-orange" d="M50 60h22v376H50zM12 48h296v14H12zM50 48L61 14l11 34z" />
          <path className="s-wire" d={Array.from({ length: 15 }, (_, i) => `M51 ${68 + i * 25}l20 24m0-24l-20 24`).join('')} />
          <path className="s-wire" d="M61 16L296 48M61 16L20 48" />
          <path className="s-ink" d="M12 62h32v28H12zM36 436h50v8H36z" />
          <path className="s-window" d="M76 64h26v24H76z" />
          <path className="s-wire" d="M248 62v52M248 114l-28 18M248 114l28 18" />
          {/* The next floor hangs on the hook */}
          <rect className="s-paper s-edge" x="188" y="132" width="120" height="50" />
          <Glyph name="balancer" x={229} y={138} size={38} />
          {/* The stack so far */}
          {(['server', 'database', 'bucket', 'shield'] as const).map((icon, i) => (
            <g key={icon}>
              <rect className="s-paper s-edge" x="188" y={212 + i * 56} width="120" height="56" />
              <rect className="s-steel" x="184" y={208 + i * 56} width="128" height="8" />
              <Glyph name={icon} x={229} y={220 + i * 56} size={40} />
              <path className="s-window" d={`M198 ${226 + i * 56}h18v26h-18zM280 ${226 + i * 56}h18v26h-18z`} />
            </g>
          ))}
          {/* The blueprint */}
          <path className="s-wood" d="M92 400h7v40h-7zM162 400h7v40h-7z" />
          <rect className="s-shirt" x="82" y="322" width="96" height="84" />
          <path className="s-wire s-light" d="M104 394v-52h52v52zM104 355h52M104 368h52M104 381h52M96 342v52M92 342h8M92 394h8" />
          <Word x={130} y={312} small>Template</Word>
        </g>
      ))}
      {part(7, (
        <g>
          {/* The neighbour's tank */}
          <path className="s-ink" d="M334 232h7v32h-7zM377 232h7v32h-7z" />
          <path className="s-steel" d="M326 176h66v50c0 14-66 14-66 0z" />
          <ellipse className="s-glass" cx="359" cy="176" rx="33" ry="10" />
          <Word x={359} y={212} on="light" small>SaaS</Word>
          <path className="s-ink" d="M390 210h100v18H390z" />
          <path className="s-orange" d="M400 214h16v10h-16zM426 214h16v10h-16zM452 214h16v10h-16z" />
          <path className="s-ink" d="M484 204h8v30h-8z" />
          {/* The house, still in parts */}
          <path className="s-paper s-edge" d="M492 188h92v76h-92z" />
          <path className="s-group" d="M492 184v-32M584 184v-32M538 184v-18" />
          <path className="s-red" d="M480 150l58-42 58 42z" />
          <path className="s-window" d="M502 202h26v24h-26z" />
          <rect className="s-group" x="546" y="208" width="26" height="56" />
          <Word x={524} y={252} on="light" small>Kit</Word>
          <path className="s-orange" d="M568 212l22 6v52l-22-6z" />
        </g>
      ))}
      {part(5, (
        <g>
          {/* Your building, with an AWS cabinet inside */}
          <path className="s-ink" d="M322 306h132v-12H322z" />
          <rect className="s-wall" x="326" y="306" width="124" height="130" />
          <rect className="s-paper s-edge" x="332" y="310" width="112" height="24" />
          <Word x={388} y={328} on="light" small>Your house</Word>
          <rect className="s-room" x="336" y="340" width="104" height="96" />
          <rect className="s-ink" x="362" y="344" width="54" height="92" />
          <rect className="s-orange" x="366" y="348" width="46" height="22" />
          <Word x={389} y={365} on="orange" small>AWS</Word>
          <path className="s-steel" d="M366 375h46v10h-46zM366 389h46v10h-46zM366 403h46v10h-46z" />
          <path className="s-window" d="M370 378h8v4h-8zM370 392h8v4h-8zM370 406h8v4h-8z" />
          {/* The fence is yours */}
          <path className="s-wood" d={`${Array.from({ length: 9 }, (_, i) => `M${318 + i * 16} 406l5-6 5 6v36h-10z`).join('')}M314 414h144v5H314zM314 430h144v5H314z`} />
          <Glyph name="lock" x={374} y={406} size={34} />
        </g>
      ))}
      {part(4, (
        <g>
          {/* Site office with a cut-open wall */}
          <path className="s-ink" d="M462 306h136v-12H462z" />
          <rect className="s-orange" x="466" y="306" width="128" height="134" />
          <rect className="s-room" x="474" y="314" width="112" height="118" />
          <rect className="s-paper s-edge" x="480" y="320" width="62" height="62" />
          <path className="s-shirt" d="M487 360h9v16h-9zM500 352h9v24h-9zM526 348h9v28h-9z" />
          <path className="s-orange" d="M513 328h9v48h-9z" />
          <path className="s-red" d="M481 341h60v4h-60z" />
          <Glyph name="bell" x={550} y={320} size={30} />
          <rect className="s-paper s-edge" x="550" y="358" width="30" height="42" rx="3" />
          <rect className="s-ink" x="560" y="376" width="10" height="18" rx="2" />
          <path className="s-shirt" d="M569 362a6 6 0 1 0 4 9a7 7 0 0 1-4-9z" />
          <path className="s-wood" d="M480 408h62v6h-62zM484 414h5v18h-5zM533 414h5v18h-5z" />
          <path className="s-paper" d="M490 402h24v6h-24z" />
          <Word x={562} y={424} small>Bill</Word>
        </g>
      ))}
      {part(2, (
        <g>
          {/* Open toolbox */}
          <path className="s-shadow" d="M22 548h152v5H22z" />
          <path className="s-steel" d="M40 500l-14-44a13 13 0 0 1 4-14l5 14 11-3 1-15a13 13 0 0 1 9 13l14 49z" />
          <path className="s-wood" d="M88 456h9v44h-9z" />
          <path className="s-ink" d="M74 442h32c4 0 6 5 6 14H74z" />
          <path className="s-orange" d="M124 446c0-10 14-10 14 0v20h-14z" />
          <path className="s-steel" d="M128 466h6v34h-6z" />
          <path className="s-shirt" d="M150 452h16v12h-16z" />
          <path className="s-steel" d="M155 464h6v36h-6z" />
          <path className="s-red" d="M20 496h154v52H20z" />
          <path className="s-shade" d="M20 496h154v10H20z" />
          <rect className="s-ink" x="60" y="514" width="74" height="26" rx="3" />
          <Word x={97} y={533} on="dark">SSM</Word>
        </g>
      ))}
      {part(3, (
        <g>
          {/* Concrete mixer */}
          <path className="s-shadow" d="M200 549h196v5H200z" />
          <path className="s-ink" d="M226 520h70v8h-70zM238 500l10 28h-10zM286 500l-10 28h10z" />
          <circle className="s-ink" cx="236" cy="538" r="13" /><circle className="s-steel" cx="236" cy="538" r="6" />
          <circle className="s-ink" cx="288" cy="538" r="13" /><circle className="s-steel" cx="288" cy="538" r="6" />
          <g transform="rotate(-24 262 484)">
            <path className="s-orange" d="M222 470l16-18h48l28 14v36l-28 14h-48l-16-18z" />
            <path className="s-ink" d="M314 462h8v44h-8z" />
            <path className="s-shade" d="M250 452h12l-14 64h-10z" />
            <path className="s-shade" d="M282 452h8l-12 64h-10z" />
          </g>
          <Word x={262} y={492} on="orange" small>Batch</Word>
          <path className="s-arrow on" d="M216 452c10-16 34-22 52-14m-12-5l12 5-7 10" />
          {/* Drill with a stopwatch */}
          <path className="s-shirt" d="M338 506h40v20h-14l4 22h-16l-4-22h-10z" />
          <path className="s-steel" d="M322 512h16v8h-16zM310 514h12v4h-12z" />
          <Glyph name="clock" x={352} y={468} size={40} />
          <path className="s-ink" d="M368 462h8v8h-8z" />
        </g>
      ))}
      {part(6, (
        <g>
          {/* Post van with letters behind it */}
          <path className="s-shadow" d="M430 549h152v5H430z" />
          <path className="s-paper s-edge" d="M430 466h104v68H430z" />
          <path className="s-paper s-edge" d="M534 484h26l20 26v24h-46z" />
          <path className="s-window" d="M541 490h15l14 19h-29z" />
          <path className="s-red" d="M431 516h148v10H431z" />
          <Glyph name="mail" x={440} y={470} size={42} />
          <Word x={508} y={497} on="light">SES</Word>
          <circle className="s-ink" cx="458" cy="538" r="14" /><circle className="s-steel" cx="458" cy="538" r="6" />
          <circle className="s-ink" cx="550" cy="538" r="14" /><circle className="s-steel" cx="550" cy="538" r="6" />
          <g transform="rotate(-14 412 480)"><Glyph name="mail" x={398} y={470} size={24} /></g>
          <g transform="rotate(12 408 520)"><Glyph name="mail" x={398} y={508} size={24} /></g>
        </g>
      ))}
    </>
  )
}

const PILLARS = [['O', 'Operate'], ['S', 'Secure'], ['R', 'Recover'], ['P', 'Perform'], ['C', 'Cost'], ['S', 'Sustain']] as const

function Student({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <Person x={x} y={y} />
      <path className="s-red" d={`M${x - 11} ${y + 14}h22v7h-22zM${x + 3} ${y + 20}h8v14h-8z`} />
    </g>
  )
}

function Hall({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* Roof */}
      <path className="s-steel" d="M22 124L300 14l278 110z" />
      <path className="s-wall" d="M74 116L300 28l226 88z" />
      <rect className="s-ink" x="34" y="124" width="532" height="24" />
      <Word x={300} y={142} on="dark">Exam hall</Word>
      <rect className="s-room" x="44" y="148" width="512" height="94" />
      {part(12, (
        <g>
          <circle className="s-orange" cx="300" cy="78" r="36" />
          <Glyph name="clock" x={264} y={42} size={72} />
        </g>
      ))}
      {part(8, (
        <g>
          <Student x={210} y={194} />
          <Student x={390} y={194} />
          {PILLARS.map(([letter, word], i) => {
            const x = 75 + i * 90
            return (
              <g key={word}>
                <path className="s-paper" d={`M${x - 17} 158h34v74h-34z`} />
                <path className="s-shade" d={`M${x - 10} 158h4v74h-4zM${x + 6} 158h4v74h-4z`} />
                <path className="s-steel" d={`M${x - 25} 148h50v10h-50zM${x - 23} 230h46v12h-46z`} />
                <circle className="s-orange" cx={x} cy="190" r="14" />
                <Word x={x} y={196} on="orange">{letter}</Word>
              </g>
            )
          })}
          <rect className="s-steel" x="30" y="242" width="540" height="26" />
          {PILLARS.map(([, word], i) => <Word key={word} x={75 + i * 90} y={261} on="light" small>{word}</Word>)}
        </g>
      ))}
      <rect className="s-wall" x="38" y="268" width="524" height="170" />
      <Room x={50} y={278} w={240} h={158} />
      <Room x={302} y={278} w={248} h={158} />
      {part(11, (
        <g>
          <path className="s-shade" d="M72 290h134v138H72z" />
          <rect className="s-paper s-edge" x="66" y="284" width="134" height="138" />
          <path className="s-line" d="M78 302h110M78 320h30M168 320h20M78 338h110M78 356h88M78 400h110" />
          <path className="s-orange" d="M112 309h52v22h-52zM78 366h80v24H78z" />
          <Word x={138} y={325} on="orange" small>must</Word>
          <Word x={118} y={383} on="orange" small>cheapest</Word>
          <Person x={252} y={378} className="s-red" />
          {/* Marker pen */}
          <path className="s-skin" d="M222 398l12-6 6 10-14 8z" />
          <path className="s-ink" d="M206 366l28 26-8 9-28-26z" />
          <path className="s-orange" d="M198 375l8-9-14-9-3 3z" />
        </g>
      ))}
      {part(13, (
        <g>
          {(['A', 'B', 'C', 'D'] as const).map((d, i) => {
            const x = 307 + i * 59
            const open = d === 'C'
            return (
              <g key={d}>
                <rect className="s-ink" x={x} y="308" width="48" height="116" />
                {open ? (
                  <>
                    <rect className="s-sun" x={x + 4} y="312" width="40" height="112" />
                    <path className="s-orange" d={`M${x + 4} 312l-16 10v112l16-10z`} />
                    <circle className="s-ink" cx={x - 7} cy="372" r="2.5" />
                    <path className="s-sun" d={`M${x + 4} 424h40l14 14h-62z`} />
                  </>
                ) : (
                  <>
                    <rect className="s-shirt" x={x + 4} y="312" width="40" height="112" />
                    <g transform={`rotate(24 ${x + 24} 366)`}><rect className="s-wood" x={x - 5} y="358" width="58" height="15" /><circle className="s-paper" cx={x + 2} cy="365" r="2" /><circle className="s-paper" cx={x + 46} cy="365" r="2" /></g>
                    <g transform={`rotate(-24 ${x + 24} 366)`}><rect className="s-wood" x={x - 5} y="358" width="58" height="15" /><circle className="s-paper" cx={x + 2} cy="365" r="2" /><circle className="s-paper" cx={x + 46} cy="365" r="2" /></g>
                  </>
                )}
                <Word x={x + 24} y={302}>{d}</Word>
              </g>
            )
          })}
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-shadow" d="M52 540h262v6H52z" />
          <path className="s-orange" d="M46 456h262v26a9 9 0 0 0 0 18v40H46v-40a9 9 0 0 0 0-18z" />
          <path className="s-edge s-group" d="M134 462v72M222 462v72" />
          <Word x={90} y={492} on="orange">65</Word><Word x={90} y={520} on="orange" small>questions</Word>
          <Word x={178} y={492} on="orange">130</Word><Word x={178} y={520} on="orange" small>minutes</Word>
          <Word x={264} y={492} on="orange">720</Word><Word x={264} y={520} on="orange" small>points</Word>
        </g>
      ))}
      {part(9, (
        <g>
          <path className="s-shadow" d="M388 545h176v5H388z" />
          <g transform="translate(422 492) scale(1.15)">
            <Person x={0} y={0} />
            <Helmet x={0} y={-6} className="s-paper" />
          </g>
          <path className="s-skin" d="M440 522l24-10 5 11-26 12z" />
          <rect className="s-wood" x="462" y="446" width="100" height="98" rx="4" />
          <rect className="s-paper" x="470" y="458" width="84" height="78" />
          <path className="s-ink" d="M496 440h32v14h-32z" />
          {/* A traffic light has fixed colours, by day and by night. */}
          <circle cx="484" cy="472" r="8.5" fill="#2f9e5b" /><circle cx="484" cy="497" r="8.5" fill="#f5c518" /><circle cx="484" cy="522" r="8.5" fill="#e2483a" />
          <path className="s-line" d="M500 472h44M500 497h34M500 522h44" />
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A builders\' yard. A crane piles up a stack of floors from a blueprint. On a hill, a pipe leads from a neighbour\'s tank to a kit house. Below stand a building with an AWS cabinet behind a fence, a site office with a chart, an alarm and a light switch, a toolbox, a concrete mixer next to a drill with a stopwatch, and a post van with letters.',
    spots: { 1: [150, 92], 2: [194, 474], 3: [330, 470], 4: [456, 372], 5: [316, 372], 6: [556, 462], 7: [440, 182] },
    draw: (part) => <Yard part={part} />,
  },
  {
    label: 'An exam hall. A clock hangs in the roof, which stands on six pillars with the letters O, S, R, P, C, S. Inside are a question sheet with two marked words and four doors, three of them nailed shut. In front lie an entry ticket with the numbers 65, 130 and 720, and an inspector holds a list with a green, a yellow and a red light.',
    spots: { 8: [300, 196], 9: [382, 492], 10: [36, 462], 11: [44, 352], 12: [356, 92], 13: [553, 352] },
    draw: (part) => <Hall part={part} />,
  },
])
