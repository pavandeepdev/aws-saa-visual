import { Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { Bus, Car, RaceCar, Truck, Van } from './art.tsx'
import { concepts } from './content.ts'

/** Left half: the garage where you choose a server and send it out. */
function Garage({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="14" y="66" width="572" height="374" />
      <path className="s-orange" d="M150 66l12-38h276l12 38z" />
      <Word x={300} y={54} on="orange">Rental garage</Word>
      <Room x={24} y={78} w={552} h={158} />
      <Room x={24} y={246} w={552} h={194} />
      {part(2, (
        <g>
          <Van x={34} y={224} />
          <RaceCar x={163} y={224} />
          <Bus x={297} y={224} />
          <Truck x={440} y={224} />
          <Word x={90} y={134} small>Balanced</Word>
          <Word x={221} y={134} small>Compute</Word>
          <Word x={361} y={134} small>Memory</Word>
          <Word x={505} y={134} small>Storage</Word>
        </g>
      ))}
      {part(1, (
        <g>
          <rect className="s-wood" x="38" y="262" width="94" height="104" />
          <rect className="s-paper" x="44" y="268" width="82" height="92" />
          <path className="s-steel" d="M66 257h38v13H66z" />
          {['OS', 'CPU', 'RAM', 'Disk'].map((t, i) => (
            <g key={t}>
              <path className="s-tick" d={`M52 ${282 + i * 21}l5 5 9-11`} />
              <Word x={72} y={289 + i * 21} on="light" small left>{t}</Word>
            </g>
          ))}
          <Person x={158} y={344} className="s-orange" />
          <rect className="s-wood" x="32" y="388" width="150" height="40" />
          <Word x={107} y={414} on="dark">You order</Word>
        </g>
      ))}
      {part(3, (
        <g>
          <Car x={192} y={428} size={1.16} tone="s-orange" />
          <path className="s-cord" d="M256 370V344" />
          <rect className="s-paper s-edge" x="224" y="280" width="64" height="70" rx="3" />
          <rect className="s-steel" x="243" y="273" width="26" height="12" rx="2" />
          <path className="s-tick" d="M232 298l5 5 9-11M232 317l5 5 9-11M232 336l5 5 9-11" />
          <path className="s-line" d="M252 299h28M252 318h28M252 337h28" />
          <Word x={256} y={267} small>First start only</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <g transform="translate(356 328) scale(1.3)">
            <path className="s-ink" d="M-20 76V38c0-16 8-22 20-22s20 6 20 22v38z" />
            <circle className="s-skin" cx="0" cy="2" r="12" />
            <path className="s-shirt" d="M-14-3q14-18 28 0l6 1v4h-34z" />
            <path className="s-orange" d="M8 28h7v8H8z" />
          </g>
          <g transform="rotate(-6 376 384)">
            <rect className="s-paper s-edge" x="355" y="362" width="52" height="58" rx="3" />
            <path className="s-tick" d="M361 377l4 4 7-9M361 393l4 4 7-9" />
            <path className="s-line" d="M377 378h23M377 394h23M377 409h23" />
          </g>
          <Word x={362} y={292} small>Only the list</Word>
        </g>
      ))}
      {part(5, (
        <g>
          {['22', '80', '443', '3389'].map((n, i) => (
            <g key={n} transform={`translate(${424 + i * 38} 306)`}>
              <rect className="s-ink" width="36" height="122" />
              <rect className={i === 1 || i === 2 ? 's-window' : 's-steel'} x="4" y="26" width="28" height="96" />
              {(i === 0 || i === 3) && <path className="s-shade" d="M4 40h28v5H4zM4 58h28v5H4zM4 76h28v5H4zM4 94h28v5H4z" />}
              <text className="s-text s-on-ink word" x="18" y="19" style={{ fontSize: n.length > 3 ? 14 : 17 }}>{n}</text>
            </g>
          ))}
          <Word x={500} y={294} small>Ports</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <Car x={252} y={552} size={1.15} tone="s-taxi" taxi />
          <rect className="s-ink" x="392" y="494" width="96" height="42" rx="5" />
          <rect className="s-window" x="398" y="500" width="84" height="30" rx="2" />
          <Word x={440} y={521} on="light">$ 0.10</Word>
          <path className="s-paper" d="M386 512l8-7v14z" />
        </g>
      ))}
    </>
  )
}

/** Right half: the yard with the other ways to pay. */
function Yard({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="24" y="62" width="552" height="378" />
      <path className="s-orange" d="M176 62l12-38h224l12 38z" />
      <Word x={300} y={50} on="orange">Ways to pay</Word>
      <Room x={34} y={74} w={266} h={170} />
      <Room x={310} y={74} w={256} h={170} />
      <Room x={34} y={254} w={266} h={186} />
      <Room x={310} y={254} w={256} h={186} />
      {part(7, (
        <g>
          <rect className="s-paper s-edge" x="60" y="98" width="92" height="96" rx="3" />
          <path className="s-red" d="M60 98h92v24H60z" />
          <path className="s-steel" d="M78 91h7v16h-7zM127 91h7v16h-7z" />
          <Word x={106} y={151} on="light">1 or 3</Word>
          <Word x={106} y={174} on="light">years</Word>
          <Car x={166} y={232} size={1.12} />
          <path className="s-paper s-edge" d="M208 112h56v56h-56z" />
          <path className="s-line" d="M216 124h40M216 134h40" />
          <path className="s-tick" d="M216 154c6-12 8-8 9 0s6 2 9-3 6 4 14 0" />
        </g>
      ))}
      {part(8, (
        <g>
          <rect className="s-shirt" x="352" y="98" width="84" height="134" rx="8" />
          <circle className="s-paper s-edge" cx="394" cy="130" r="22" />
          <path className="s-mark" d="M394 116v14l10 6" />
          <rect className="s-ink" x="374" y="166" width="40" height="8" rx="3" />
          <rect className="s-ink" x="368" y="194" width="52" height="24" rx="3" />
          <g>
            <circle className="s-orange" cx="452" cy="170" r="15" /><circle className="s-coinrim" cx="452" cy="170" r="11" />
            <circle className="s-orange" cx="484" cy="158" r="15" /><circle className="s-coinrim" cx="484" cy="158" r="11" />
            <circle className="s-orange" cx="516" cy="146" r="15" /><circle className="s-coinrim" cx="516" cy="146" r="11" />
          </g>
          <Word x={500} y={202}>A coin</Word>
          <Word x={500} y={224}>every hour</Word>
        </g>
      ))}
      {part(11, (
        <g>
          <path className="s-red" d="M62 306l102-40 102 40z" />
          <rect className="s-paper" x="74" y="304" width="180" height="124" />
          <rect className="s-steel" x="92" y="336" width="144" height="92" />
          <path className="s-shade" d="M92 352h144v4H92zM92 370h144v4H92zM92 388h144v4H92zM92 406h144v4H92z" />
          <Word x={164} y={328} on="light">Yours only</Word>
          <path className="s-ink" d="M150 382v-10c0-19 28-19 28 0v10h-6v-9c0-11-16-11-16 0v9z" />
          <rect className="s-orange" x="144" y="380" width="40" height="32" rx="4" />
          <path className="s-ink" d="M161 389h6v13h-6z" />
        </g>
      ))}
      {part(12, (
        <g>
          <path className="s-ink" d="M330 428l24-88h6l-22 88zM546 428l-24-88h-6l22 88z" />
          <rect className="s-shirt" x="360" y="282" width="156" height="40" rx="4" />
          <Word x={438} y={308} on="dark">Reserved</Word>
          <path className="s-ink" d="M434 322h8v20h-8z" />
          {[384, 474].map((x) => (
            <g key={x} transform={`translate(${x} 428)`}>
              <path className="s-orange" d="M-6-62H6L20-8h-40z" />
              <path className="s-paper" d="M-10-44h20l4 14h-28z" />
              <path className="s-ink" d="M-27-8h54v8h-54z" />
            </g>
          ))}
          <Word x={430} y={362} small>Empty, paid</Word>
        </g>
      ))}
      {part(9, (
        <g>
          <path className="s-red" d="M36 488v-26l18-24h32v20h50v30z" />
          <path className="s-glass" d="M46 460l13-16h18v16z" />
          <path className="s-ink" d="M96 456l54-34 5 7-46 29zM92 450h26v9H92z" />
          <circle className="s-ink" cx="60" cy="489" r="10" /><circle className="s-paper" cx="60" cy="489" r="4" />
          <circle className="s-ink" cx="116" cy="489" r="10" /><circle className="s-paper" cx="116" cy="489" r="4" />
          <path className="s-wire" d="M152 426v24" />
          <g transform="rotate(13 230 492)"><Car x={148} y={497} size={0.92} tone="s-steel" /></g>
          <Word x={318} y={476}>2 min left</Word>
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-ink" d="M206 540h252v8H206zM214 500h6v40h-6z" />
          <Car x={226} y={541} size={0.66} tone="s-orange" />
          <Van x={306} y={541} size={0.62} />
          <Car x={382} y={541} size={0.66} tone="s-red" />
          <path className="s-shirt" d="M464 548v-46h34l24 24v22z" />
          <path className="s-glass" d="M472 508h22l14 16h-36z" />
          {[236, 262, 420, 446, 504].map((x) => <g key={x}><circle className="s-ink" cx={x} cy="549" r="9" /><circle className="s-paper" cx={x} cy="549" r="3.5" /></g>)}
          <Word x={118} y={521} on="dark">Mixed fleet</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A garage cut open: a van, a racing car, a bus and a truck above, an order form, a car with a checklist, a guard and numbered gates below, and a taxi on the road',
    spots: { 1: [158, 268], 2: [48, 100], 3: [205, 296], 4: [432, 268], 5: [548, 268], 6: [232, 528] },
    draw: (part) => <Garage part={part} />,
  },
  {
    label: 'A yard with ways to pay: a car with a calendar, a coin machine, a private garage, a reserved empty bay, a tow truck and a car transporter',
    spots: { 7: [182, 106], 8: [334, 98], 11: [58, 278], 12: [334, 278], 9: [390, 470], 10: [548, 530] },
    draw: (part) => <Yard part={part} />,
  },
])
