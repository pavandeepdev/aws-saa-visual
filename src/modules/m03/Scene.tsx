import { Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { Car, FrontCar, Locker, Padlock, TopCar } from './art.tsx'
import { concepts } from './content.ts'

/** Left half: the car park. Addresses, patterns, plates, sleep, and what leaves with the car. */
function CarPark({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="14" y="66" width="572" height="374" />
      <path className="s-shirt" d="M150 66l12-38h276l12 38z" />
      <Word x={300} y={54} on="dark">Car park</Word>
      <Room x={24} y={78} w={552} h={150} />
      <Room x={24} y={238} w={552} h={202} />
      {part(2, (
        <g>
          <rect className="s-road" x="66" y="92" width="150" height="94" rx="4" />
          <rect className="s-road" x="232" y="92" width="150" height="94" rx="4" />
          <rect className="s-road" x="398" y="92" width="166" height="94" rx="4" />
          {[0, 1, 2, 3].map((i) => <g key={i}><TopCar x={95 + i * 24} y={102} className="s-orange" /><TopCar x={95 + i * 24} y={140} className="s-orange" /></g>)}
          <TopCar x={240} y={98} className="s-orange" /><TopCar x={298} y={142} className="s-orange" /><TopCar x={354} y={98} className="s-orange" />
          <path className="s-paper" d="M275 98h3v80h-3zM336 98h3v80h-3z" />
          {[0, 1, 2].map((b) => (
            <g key={b}>
              <rect className="s-paper" x={404 + b * 53} y="98" width="48" height="82" rx="3" />
              {[0, 1].map((i) => <g key={i}><TopCar x={407 + b * 53 + i * 22} y={103} className="s-orange" /><TopCar x={407 + b * 53 + i * 22} y={141} className="s-orange" /></g>)}
            </g>
          ))}
          <Word x={141} y={208} small>Cluster</Word>
          <Word x={307} y={208} small>Spread</Word>
          <Word x={481} y={208} small>Partition</Word>
        </g>
      ))}
      {part(1, (
        <g>
          <Car x={38} y={428} size={1.24} />
          <rect className="s-steel" x="36" y="318" width="66" height="34" rx="3" />
          <Word x={69} y={341} on="light" small>Bay 12</Word>
          <path className="s-cord" style={{ strokeWidth: 6 }} d="M140 306C116 326 104 344 112 362a8 8 0 0 0 16 2C134 346 172 336 176 306" />
          <rect className="s-ink" x="110" y="256" width="96" height="50" rx="6" />
          <rect className="s-paper" x="115" y="261" width="86" height="40" rx="4" />
          <Word x={158} y={287} on="light">Street 5</Word>
        </g>
      ))}
      {part(3, (
        <g>
          <FrontCar x={216} y={428} size={1.08} tone="s-steel" />
          <FrontCar x={308} y={428} size={1.08} tone="s-red" />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M254 348c0-58 90-58 90-12m-11-12l11 13 12-12" />
          <g transform="rotate(-8 298 292)">
            <rect className="s-orange" x="256" y="276" width="86" height="30" rx="4" />
            
            <Word x={299} y={297} on="orange" small>10.0.0.7</Word>
          </g>
          <Word x={308} y={260} small>Plate moves</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <FrontCar x={410} y={420} size={1.72} tone="s-red" asleep />
          <path className="s-shirt" d="M438 316c4-34 44-50 86-22l10 26-8 4c-22-12-54-12-80 2z" />
          <circle className="s-paper" cx="536" cy="324" r="10" />
          <path className="s-paper" d="M434 316q38-18 76-2l-3 11q-36-14-70 2z" />
          <path className="s-shirt" d="M396 392q14-10 28 0t28 0 28 0 28 0 28 0 24 0v36H396z" />
          <path className="s-paper" d="M396 392q14-10 28 0t28 0 28 0 28 0 28 0 24 0v9q-10-8-24 0t-28 0-28 0-28 0-28 0-28 0z" />
          <path className="s-shade" d="M418 402h5v26h-5zM452 402h5v26h-5zM486 402h5v26h-5zM520 402h5v26h-5z" />
          <text className="s-letter word" x="458" y="284" style={{ fontSize: 24 }}>z</text>
          <text className="s-letter word" x="486" y="276" style={{ fontSize: 32 }}>z</text>
          <text className="s-letter word" x="524" y="278" style={{ fontSize: 44 }}>Z</text>
        </g>
      ))}
      {part(5, (
        <g>
          <rect className="s-ink" x="60" y="444" width="146" height="52" rx="5" />
          <g transform="translate(74 494)"><path className="s-steel" d="M0-9v-16l18-4 14-15h42l17 15 25 5v15z" /></g>
          <path className="s-orange" d="M212 464h22v-8l16 14-16 14v-8h-22z" />
          <Car x={258} y={494} size={0.7} tone="s-orange" />
          <Car x={344} y={494} size={0.7} tone="s-orange" />
          <Car x={430} y={494} size={0.7} tone="s-orange" />
          <Word x={552} y={476}>AMI</Word>
        </g>
      ))}
      {part(6, (
        <g>
          <Car x={300} y={556} size={0.86} tone="s-red" boot />
          <Word x={482} y={521} on="dark">Lost with the car</Word>
        </g>
      ))}
    </>
  )
}

/** Right half: the locker hall. Disks that stay. */
function LockerHall({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-ink" x="14" y="66" width="572" height="438" />
      <path className="s-orange" d="M150 66l12-38h276l12 38z" />
      <Word x={300} y={54} on="orange">Lockers</Word>
      <Room x={24} y={78} w={300} h={146} />
      <Room x={334} y={78} w={242} h={146} />
      <Room x={24} y={234} w={266} h={126} />
      <Room x={300} y={234} w={150} h={126} />
      <Room x={460} y={234} w={116} h={126} />
      <Room x={24} y={370} w={552} h={126} />
      {part(7, (
        <g>
          {[0, 1, 2].map((c) => [0, 1].map((r) => <Locker key={`${c}${r}`} x={70 + c * 42} y={104 + r * 54} className={c === 2 && r === 1 ? 's-orange' : 's-steel'} />))}
          <path className="s-cord" style={{ strokeWidth: 5, stroke: '#1f6fae' }} d="M192 190c20 0 14-34 34-34s8 30 22 34" />
          <Car x={218} y={212} size={0.9} />
          <Word x={260} y={104}>One AZ</Word>
        </g>
      ))}
      {part(8, (
        <g>
          <path className="s-ink" d="M386 162l-22 50h7l19-42 19 42h7l-22-50z" />
          <rect className="s-ink" x="358" y="122" width="62" height="42" rx="5" />
          <rect className="s-ink" x="378" y="113" width="22" height="12" />
          <circle className="s-steel" cx="389" cy="143" r="16" /><circle className="s-window" cx="389" cy="143" r="9" />
          <path className="s-window" d="M424 130l26-14v54l-26-14z" opacity=".6" />
          {[[470, 104, -7], [508, 128, 6]].map(([x, y, a]) => (
            <g key={x} transform={`rotate(${a} ${x + 25} ${y + 32})`}>
              <rect className="s-paper s-edge" x={x} y={y} width="54" height="68" />
              <rect className="s-window" x={x + 5} y={y + 5} width="44" height="46" />
              <Locker x={x + 13} y={y + 10} w={28} h={38} className="s-orange" />
            </g>
          ))}
        </g>
      ))}
      {part(9, (
        <g>
          <Locker x={42} y={274} w={44} h={52} className="s-shirt" />
          <Locker x={102} y={274} w={44} h={52} className="s-red" />
          <path className="s-window" d="M127 272l-16 28h11l-4 24 18-32h-11l5-20z" />
          <rect className="s-ink" x="160" y="312" width="58" height="9" rx="4" />
          <path className="s-orange" d="M162 296h15v15h-15zM181 296h15v15h-15zM200 296h15v15h-15z" />
          <circle className="s-steel" cx="167" cy="322" r="4" /><circle className="s-steel" cx="189" cy="322" r="4" /><circle className="s-steel" cx="211" cy="322" r="4" />
          <rect className="s-wood" x="230" y="286" width="48" height="40" />
          <path className="s-paper" d="M226 282h56v9l-5 10-6-10-7 15-7-15-7 9-6-9-7 13-6-13-5 5z" />
          <Word x={64} y={344} small>gp</Word>
          <Word x={124} y={344} small>io</Word>
          <Word x={189} y={344} small>st</Word>
          <Word x={254} y={344} small>sc</Word>
        </g>
      ))}
      {part(10, (
        <g>
          <Locker x={350} y={250} w={50} h={44} className="s-red" />
          <path className="s-wire" style={{ strokeWidth: 4 }} d="M360 294c0 14-30 8-30 24M375 294v24M390 294c0 14 30 8 30 24" />
          {[312, 358, 404].map((x) => <g key={x}><rect className="s-steel" x={x} y="318" width="36" height="30" rx="3" /><path className="s-ink" d={`M${x + 5} 323h26v6h-26zM${x + 5} 334h26v6h-26z`} /></g>)}
        </g>
      ))}
      {part(11, (
        <g>
          <Locker x={490} y={246} w={70} h={102} />
          <Padlock x={506} y={282} size={1.2} />
        </g>
      ))}
      {part(12, (
        <g>
          {[56, 260, 464].map((x, i) => (
            <g key={x}>
              <rect className="s-orange" x={x} y="394" width="54" height="90" />
              <rect className="s-ink" x={x + 5} y="399" width="44" height="85" />
              <Person x={x + 27} y={436} className={['s-shirt', 's-red', 's-steel'][i]} />
              <Word x={x + 27} y={389} small>{`AZ ${'abc'[i]}`}</Word>
            </g>
          ))}
          {[120, 324].map((x) => (
            <g key={x}>
              <path className="s-wood" d={`M${x} 396h6v88h-6zM${x + 120} 396h6v88h-6zM${x} 432h126v6h-126zM${x} 474h126v8h-126z`} />
              <path className="s-orange" d={`M${x + 12} 408h24v24h-24zM${x + 84} 450h28v24h-28z`} />
              <path className="s-shirt" d={`M${x + 42} 412h32v20h-32zM${x + 14} 452h28v22h-28z`} />
              <path className="s-steel" d={`M${x + 82} 404h28v28h-28zM${x + 50} 456h26v18h-26z`} />
            </g>
          ))}
          <path className="s-steel" d="M530 402h36v26h-36zM530 432h36v26h-36zM530 462h36v22h-36z" />
          <Word x={300} y={522} on="dark">EFS: one hall, every AZ</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A car park cut open: a plan with three parking patterns, a car with a bay number and a street sign on a rubber band, a number plate moving between cars, a car asleep under a blanket, a mould with identical cars, and a car with an open boot',
    spots: { 1: [54, 270], 2: [46, 102], 3: [216, 262], 4: [410, 262], 5: [34, 470], 6: [250, 528] },
    draw: (part) => <CarPark part={part} />,
  },
  {
    label: 'A locker hall cut open: a locker wall with a cable to a car, a camera with photos, four kinds of lockers, a locker with three cables, a padlocked locker, and a storage hall with three doors',
    spots: { 7: [46, 102], 8: [354, 98], 9: [44, 254], 10: [320, 254], 11: [476, 254], 12: [40, 480] },
    draw: (part) => <LockerHall part={part} />,
  },
])
