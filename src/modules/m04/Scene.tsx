import { Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { Clipboard, Dish, EggTimer, Jacket, Letter, Scanner, Table, Waiter } from './art.tsx'
import { concepts } from './content.ts'

/** Striped awning over the front, 572 wide. */
function Awning() {
  return (
    <>
      {Array.from({ length: 13 }, (_, i) => <path key={i} className={i % 2 ? 's-paper' : 's-red'} d={`M${14 + i * 44} 40h44v24a22 10 0 0 1-44 0z`} />)}
    </>
  )
}

/** Left half: the entrance. Who lets guests in, and who decides where they go. */
function Entrance({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="14" y="46" width="572" height="394" />
      <Awning />
      <rect className="s-ink" x="204" y="8" width="192" height="36" rx="6" />
      <Word x={300} y={33} on="dark">Busy restaurant</Word>
      <Room x={24} y={82} w={262} h={150} />
      <Room x={296} y={82} w={280} h={150} />
      <Room x={24} y={242} w={552} h={198} />
      {part(1, (
        <g>
          <Waiter x={100} y={220} size={1.1} tray />
          <path className="s-line" d="M176 100v114" />
          {[196, 228, 260].map((x) => <Waiter key={x} x={x} y={220} size={0.6} tone="s-shirt" />)}
          <Word x={48} y={156} small>Up</Word>
          <Word x={228} y={136} small>Out</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <rect className="s-paper s-edge" x="318" y="124" width="82" height="66" />
          <path className="s-paper s-edge" d="M318 124l8-7 8 7 8-7 8 7 9-7 8 7 8-7 8 7 8-7 9 7" />
          <Word x={359} y={152} on="light" small>/sushi</Word>
          <path className="s-steel" d="M330 164h58v4h-58zM330 174h40v4h-40z" />
          <path className="s-line" d="M404 156L484 112M404 156L484 206" style={{ fill: 'none' }} />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M404 156h76m-12-10l12 10-12 10" />
          {(['pizza', 'sushi', 'soup'] as const).map((k, i) => (
            <g key={k}>
              <rect className={i === 1 ? 's-orange' : 's-ink'} x="488" y={88 + i * 45} width="80" height="42" rx="3" />
              <rect className="s-paper" x="493" y={92 + i * 45} width="70" height="34" />
              <Dish x={528} y={109 + i * 45} size={0.78} kind={k} />
            </g>
          ))}
        </g>
      ))}
      {part(6, (
        <g>
          <Scanner x={36} y={428} size={1.12} />
          <Person x={86} y={362} className="s-orange" />
          <path className="s-orange" d="M66 406h40v22H66z" />
          <Word x={104} y={275} small>Scanner</Word>
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-cord" style={{ strokeWidth: 4 }} d="M268 318C284 300 318 304 328 342m-10-6l11 8 5-12M268 312C300 284 352 296 364 342m-10-6l11 8 5-12M268 306C310 266 390 284 400 342m-10-6l11 8 5-12" />
          <Waiter x={232} y={428} size={1.12} />
          <path className="s-wood" d="M180 372h104v56H180z" /><path className="s-orange" d="M174 364h116v10H174z" />
          <path className="s-paper" d="M198 354q12-6 24 2 12-8 24-2v11q-12-5-24 2-12-7-24-2z" />
          <Word x={232} y={407} on="dark" small>Head waiter</Word>
          <Waiter x={328} y={428} size={0.68} tone="s-shirt" />
          <Waiter x={364} y={428} size={0.68} tone="s-shirt" />
          <Waiter x={400} y={428} size={0.68} tone="s-shirt" />
        </g>
      ))}
      {part(3, (
        <g>
          <Clipboard x={478} y={258} size={1.2} marks={[true, false, true]} />
          <Waiter x={446} y={428} size={0.86} tone="s-shirt" ill />
          <Word x={520} y={400} small>No guests</Word>
        </g>
      ))}
      {part(5, (
        <g>
          <path className="s-ink" d="M344 452h6v52h-6z" />
          <rect className="s-orange" x="292" y="448" width="112" height="32" rx="4" />
          <Word x={348} y={470} on="orange" small>52.18.40.7</Word>
          <g transform="translate(120 556)">
            <path className="s-red" d="M0-9v-18l18-4 16-19h42l17 18 17 5v18z" /><path className="s-glass" d="M36-32v-13h17v13zM58-45h15l12 13H58z" />
            <circle className="s-ink" cx="26" cy="-9" r="9" /><circle className="s-paper" cx="26" cy="-9" r="3.6" /><circle className="s-ink" cx="86" cy="-9" r="9" /><circle className="s-paper" cx="86" cy="-9" r="3.6" />
            <path className="s-paper" d="M-46-34h36v3h-36zM-60-24h48v3h-48zM-40-14h28v3h-28z" />
          </g>
          <Word x={478} y={521} on="dark">Fast lane, fixed number</Word>
        </g>
      ))}
    </>
  )
}

/** Right half: the dining halls and the office. Who serves whom, for how long, and how many. */
function Halls({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="14" y="46" width="572" height="458" />
      <Awning />
      <Room x={24} y={82} w={186} h={142} />
      <Room x={220} y={82} w={356} h={142} />
      <Room x={24} y={234} w={176} h={126} />
      <Room x={210} y={234} w={176} h={126} />
      <Room x={396} y={234} w={180} h={126} />
      <Room x={24} y={370} w={296} h={126} />
      <Room x={330} y={370} w={246} h={126} />
      {part(8, (
        <g>
          <rect className="s-room" x="206" y="140" width="18" height="72" />
          <Waiter x={86} y={212} size={0.86} tone="s-red" tray />
          <Table x={160} y={212} size={0.9} />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M190 160h52m-42-10l-10 10 10 10m32-20l10 10-10 10" />
          {[278, 344, 410, 476, 542].map((x) => <Waiter key={x} x={x} y={212} size={0.8} tone="s-shirt" />)}
          <Word x={150} y={108} small>AZ a</Word>
          <Word x={410} y={108} small>AZ b</Word>
        </g>
      ))}
      {part(7, (
        <g>
          <Waiter x={150} y={348} size={0.92} tray={false} />
          <Person x={74} y={292} className="s-orange" />
          <path className="s-orange" d="M54 336h40v12H54z" />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M90 326q12 8 22 0M112 326q14 10 28-2M112 326c-22-4-22-26-6-24 8 1 8 14 6 24 0-12 2-22 10-22 14 0 10 20-10 22M112 326l-8 16M112 326l10 15" />
        </g>
      ))}
      {part(10, (
        <g>
          <Person x={262} y={292} className="s-shirt" />
          <Table x={312} y={348} size={1.05} />
          <path className="s-wire" d="M330 234l-16 16M330 234l30 16" />
          <rect className="s-red" x="300" y="250" width="76" height="28" rx="4" />
          <Word x={338} y={270} on="dark" small>Closed</Word>
          <path className="s-shirt" d="M242 336h40v12h-40z" />
        </g>
      ))}
      {part(9, (
        <g>
          {['shop', 'blog', 'news'].map((n, i) => (
            <g key={n}>
              <Letter x={444} y={242 + i * 37} size={0.74} />
              <Word x={536} y={264 + i * 37} small>{n}</Word>
            </g>
          ))}
        </g>
      ))}
      {part(11, (
        <g>
          <path className="s-wood" d="M76 402h234v8H76z" />
          {[100, 142, 184, 226, 268].map((x, i) => (i < 3
            ? <Jacket key={x} x={x} y={414} size={0.9} className={i < 2 ? 's-shirt' : 's-orange'} />
            : <g key={x} opacity=".45"><Jacket x={x} y={414} size={0.9} className="s-steel" /></g>))}
          <Word x={121} y={394} small>min</Word>
          <Word x={186} y={394} small>now</Word>
          <Word x={268} y={394} small>max</Word>
        </g>
      ))}
      {part(12, (
        <g>
          <path className="s-wood" d="M340 462h226v8H340z" />
          <circle className="s-paper s-edge" cx="368" cy="437" r="24" /><path className="s-mark s-fine" d="M354 447a17 17 0 1 1 28 0" /><path className="s-red" d="M366 439l12-14-7 17z" />
          <path className="s-steel" d="M398 462v-12h12v-12h12v-12h12v36z" />
          <rect className="s-paper s-edge" x="442" y="422" width="40" height="40" rx="2" /><path className="s-red" d="M442 422h40v11h-40z" /><path className="s-shade" d="M448 438h6v6h-6zM459 438h6v6h-6zM470 438h6v6h-6zM448 449h6v6h-6z" /><path className="s-orange" d="M459 449h7v7h-7z" />
          <path className="s-ink" d="M490 462h34l-5-10h-24z" /><circle className="s-glass" cx="507" cy="436" r="19" /><path className="s-paper" d="M495 434a13 13 0 0 1 9-11l1 3a10 10 0 0 0-7 8z" /><path className="s-window" d="M510 430l2 5 5 1-4 3 1 5-4-3-4 3 1-5-4-3 5-1z" />
          <EggTimer x={548} y={462} size={0.95} />
          <Word x={440} y={394} small>When to call</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A restaurant cut open: one huge waiter beside three small ones, an order slip with an arrow to one of three kitchens, a security scanner at the entrance, a head waiter at a desk with arrows to three waiters, a clipboard with ticks and a cross, and a car in a fast lane with a fixed number',
    spots: { 1: [44, 102], 4: [316, 102], 6: [44, 262], 2: [200, 262], 3: [440, 262], 5: [270, 464] },
    draw: (part) => <Entrance part={part} />,
  },
  {
    label: 'Dining halls cut open: two halls joined by a passage with one waiter and five waiters, a guest tied to a waiter with a ribbon, a guest finishing a meal under a closed sign, three sealed letters with names, a row of jackets marked min, now and max, and a shelf with a thermostat, stairs, a calendar and a crystal ball',
    spots: { 8: [44, 102], 7: [44, 254], 10: [230, 254], 9: [416, 254], 11: [44, 390], 12: [350, 390] },
    draw: (part) => <Halls part={part} />,
  },
])
