import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** A wooden parcel with tape. x is the left edge, y is the bottom. */
function Parcel({ x, y, w = 40, h = 32, tape = 's-orange' }: { x: number; y: number; w?: number; h?: number; tape?: string }) {
  return (
    <g>
      <rect className="s-wood" x={x} y={y - h} width={w} height={h} rx="2" />
      <rect className={tape} x={x + w / 2 - 4} y={y - h} width="8" height={h} />
      <rect className="s-paper" x={x + 4} y={y - h + 5} width={w / 2 - 11} height="8" />
    </g>
  )
}

/** A whole person: Person has no legs. y is the floor. */
function Worker({ x, y, className }: { x: number; y: number; className?: string }) {
  return (
    <g>
      <path className="s-ink" d={`M${x - 14} ${y - 36}h28v36h-11v-26h-6v26h-11z`} />
      <Person x={x} y={y - 80} className={className} />
    </g>
  )
}

/** Saw-tooth factory roof. */
const Roof = ({ from }: { from: number }) => (
  <g>
    {[0, 1, 2, 3].filter((i) => from + i * 150 < 600).map((i) => {
      const x = from + i * 150
      return (
        <g key={i}>
          <path className="s-steel" d={`M${x} 70V22l150 48z`} />
          <path className="s-window" d={`M${x + 8} 62V36l0 0 26 8v18zM${x + 42} 62V47l26 8v7z`} />
        </g>
      )
    })}
    <rect className="s-ink" x={from} y="68" width={600 - from} height="16" />
  </g>
)

function Shelves({ part }: { part: Part }) {
  return (
    <>
      <circle className="s-sun" cx="66" cy="78" r="36" />
      <Skyline />
      <Ground />
      <Roof from={150} />
      <rect className="s-ink" x="150" y="76" width="450" height="424" />
      <Room x={162} y={84} w={438} h={196} />
      <Room x={162} y={292} w={438} h={200} />

      {part(1, (
        <g>
          <path className="s-steel" d="M92 372h66v90H92z" />
          <path className="s-ink" d="M100 382h58v40h-58z" />
          <Parcel x={106} y={420} w={42} h={32} />
          <path className="s-orange" d="M86 360l72-16v28H86z" />
          <path className="s-ink" d="M98 462h10v24H98zM142 462h10v24h-10z" />
          <g transform="translate(140 448) scale(-1 1)"><Glyph name="truck" size={118} /></g>
          <Word x={76} y={318}>Drop it,</Word>
          <Word x={76} y={340}>drive on</Word>
        </g>
      ))}

      {part(2, (
        <g>
          <path className="s-wood" d="M176 112h10v156h-10zM402 112h10v156h-10z" />
          <rect className="s-orange" x="170" y="92" width="248" height="28" rx="3" />
          <Word x={302} y={112} on="orange">SQS shelf</Word>
          <Parcel x={192} y={166} w={44} h={34} /><Parcel x={242} y={166} w={34} h={26} /><Parcel x={284} y={166} w={52} h={36} /><Parcel x={346} y={166} w={40} h={28} />
          <Parcel x={194} y={217} w={34} h={28} /><Parcel x={236} y={217} w={54} h={36} /><Parcel x={300} y={217} w={38} h={30} />
          <Parcel x={190} y={266} w={56} h={34} /><Parcel x={254} y={266} w={38} h={28} /><Parcel x={302} y={266} w={44} h={36} /><Parcel x={354} y={266} w={40} h={30} />
          <path className="s-ink" d="M176 166h236v6H176zM176 217h236v6H176z" />
        </g>
      ))}

      {part(6, (
        <g>
          <path className="s-red" d="M430 160h88v6h-88z" />
          <Glyph name="bell" x={432} y={114} size={38} />
          <Parcel x={436} y={268} w={42} h={34} /><Parcel x={480} y={268} w={36} h={30} />
          <Parcel x={442} y={234} w={38} h={34} /><Parcel x={482} y={238} w={34} h={28} />
          <Parcel x={446} y={200} w={40} h={32} /><Parcel x={452} y={168} w={32} h={26} />
          <Worker x={540} y={268} className="s-orange" />
          <Worker x={578} y={268} className="s-orange" />
          <Word x={540} y={130}>More work,</Word>
          <Word x={540} y={152}>more hands</Word>
        </g>
      ))}

      {part(3, (
        <g>
          <Worker x={192} y={480} />
          <rect className="s-wood" x="210" y="428" width="100" height="12" />
          <path className="s-wood" d="M218 440h9v40h-9zM294 440h9v40h-9z" />
          <Parcel x={234} y={428} w={52} h={40} />
          <path className="s-glass" opacity="0.62" d="M222 428v-34c0-24 14-38 38-38s38 14 38 38v34z" />
          <circle className="s-ink" cx="260" cy="352" r="6" />
          <path className="s-wire s-light" d="M232 398c0-16 8-28 20-30" />
          <circle className="s-ink" cx="292" cy="336" r="20" />
          <circle className="s-paper" cx="292" cy="336" r="16" />
          <path className="s-red" d="M292 336v-16a16 16 0 0 1 14 24z" />
          <Word x={216} y={330}>Hidden</Word>
          <Word x={216} y={352}>30 s</Word>
        </g>
      ))}

      {part(4, (
        <g>
          <rect className="s-shade" x="328" y="360" width="112" height="120" />
          <Parcel x={336} y={480} w={50} h={38} tape="s-red" /><Parcel x={390} y={480} w={42} h={32} tape="s-red" />
          <g transform="rotate(-14 370 430)"><Parcel x={346} y={446} w={46} h={34} tape="s-red" /></g>
          <path className="s-ink" d="M346 442l12 10-4 8 12 6-3 14h6l2-16-10-6 5-8-14-12zM406 448l8 10-6 8 8 14h7l-8-14 6-8-9-11z" />
          <path className="s-ink" d="M322 352h124v10H322zM322 474h124v8H322zM322 352h6v130h-6zM344 360h4v116h-4zM366 360h4v116h-4zM388 360h4v116h-4zM410 360h4v116h-4zM440 352h6v130h-6z" />
          <Word x={384} y={342}>Failed 3 times</Word>
        </g>
      ))}

      {part(5, (
        <g>
          <rect className="s-ink" x="528" y="356" width="68" height="76" />
          <rect className="s-window" x="535" y="363" width="54" height="54" />
          <path className="s-steel" d="M535 363h54v8h-54zM535 374h54v5h-54z" />
          <rect className="s-wood" x="520" y="424" width="80" height="10" />
          <path className="s-wood" d="M466 440h48v8h-48zM470 448h7v32h-7zM503 448h7v32h-7z" />
          <Person x={490} y={394} />
          <path className="s-ink" d="M476 432h46v11h-10v37h-12v-34h-24z" />
          <circle className="s-paper" cx="514" cy="420" r="8" /><path className="s-mark s-fine" d="M514 415v5l4 2" />
          <Word x={530} y={322}>Waits up</Word>
          <Word x={530} y={344}>to 20 s</Word>
        </g>
      ))}
    </>
  )
}

function Belts({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      <Roof from={0} />
      <rect className="s-ink" x="0" y="76" width="600" height="424" />
      <Room x={0} y={84} w={590} h={196} />
      <Room x={0} y={292} w={590} h={200} />

      {part(7, (
        <g>
          <path className="s-steel" d="M10 176h8v92h-8zM74 176h8v92h-8zM138 176h8v92h-8z" />
          <path className="s-red" d="M10 190h136v7H10z" />
          {[3, 2, 1].map((n, i) => (
            <g key={n}>
              <rect className="s-wood" x={24 + i * 46} y="222" width="40" height="38" rx="2" />
              <circle className="s-paper" cx={44 + i * 46} cy="241" r="14" />
              <Word x={44 + i * 46} y={247} on="light">{n}</Word>
            </g>
          ))}
          <path className="s-orange" d="M10 260h162v8H10z" />
          <path className="s-ink" d="M168 160h8v108h-8z" />
          <path className="s-orange" d="M160 206h34v8h-34z" />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M158 144h30m-9-9l10 9-10 9" />
          <Word x={74} y={130}>Single file</Word>
          <Word x={74} y={152}>.fifo</Word>
        </g>
      ))}

      {part(8, (
        <g>
          <rect className="s-ink" x="254" y="84" width="10" height="26" />
          <Glyph name="topic" x={212} y={92} size={96} />
          <path className="s-cord" d="M318 118c12 14 12 34 0 48M330 108c18 22 18 48 0 70" />
          <Glyph name="mail" x={204} y={222} size={42} />
          <Glyph name="phone" x={254} y={220} size={46} />
          <Glyph name="function" x={306} y={224} size={40} />
          <Word x={258} y={208}>SNS says it once</Word>
        </g>
      ))}

      {part(9, (
        <g>
          <path className="s-steel" d="M424 96h84l-22 34h-40z" />
          <circle className="s-orange" cx="466" cy="102" r="16" />
          <path className="s-steel" d="M456 128h20v46h-20zM384 160h164v18H384zM384 160h20v40h-20zM456 160h20v40h-20zM528 160h20v40h-20z" />
          {[394, 466, 538].map((x) => (
            <g key={x}>
              <path className="s-paper" d={`M${x - 32} 208h64l-7 60h-50z`} />
              <path className="s-ink" d={`M${x - 35} 200h70v10h-70z`} />
              <circle className="s-orange" cx={x} cy="238" r="16" />
            </g>
          ))}
          <Word x={546} y={118}>One in,</Word>
          <Word x={546} y={140}>3 copies</Word>
        </g>
      ))}

      {part(10, (
        <g>
          {['s-orange', 's-shirt', 's-red'].map((tone, lane) => {
            const y = 370 + lane * 44
            return (
              <g key={tone}>
                {[0, 1, 2, 3, 4].map((i) => (
                  <g key={i}>
                    {lane === 0 && <circle className={tone} cx={32 + i * 48 + lane * 9} cy={y - 11} r="10" />}
                    {lane === 1 && <rect className={tone} x={24 + i * 48 + lane * 9} y={y - 19} width="19" height="19" />}
                    {lane === 2 && <path className={tone} d={`M${32 + i * 48 + lane * 9} ${y - 21}l12 21h-24z`} />}
                  </g>
                ))}
                <rect className="s-ink" x="8" y={y} width="264" height="16" rx="8" />
                {[18, 60, 102, 144, 186, 228, 262].map((x) => <circle key={x} className="s-steel" cx={x} cy={y + 8} r="5" />)}
              </g>
            )
          })}
          <path className="s-ink" d="M20 474h8v7h-8zM250 474h8v7h-8z" />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M232 338H66m12-10l-12 10 12 10" />
          <Word x={146} y={324}>Kinesis can rewind</Word>
        </g>
      ))}

      {part(11, (
        <g>
          <path className="s-steel" d="M288 344h108c14 0 22 8 22 22v36h-34v-24h-96z" />
          <path className="s-shade" d="M288 366h96v12h-96zM384 390h34v12h-34z" />
          <path className="s-ink" d="M306 338h10v46h-10zM378 396h46v10h-46z" />
          <path className="s-orange" d="M388 406h26l4 28h-34z" />
          <g transform="translate(350 416)">
            <path className="s-shirt" d="M0 12h102l-13 56H13z" /><ellipse className="s-orange" cx="51" cy="12" rx="51" ry="10" />
            <Word x={51} y={48} on="dark">S3</Word>
          </g>
          <Word x={360} y={324}>Firehose pours</Word>
        </g>
      ))}

      {part(12, (
        <g>
          <rect className="s-wood" x="472" y="354" width="104" height="106" rx="6" />
          <path className="s-wood" d="M484 354c0-24 80-24 80 0z" />
          <circle className="s-paper" cx="500" cy="380" r="15" /><path className="s-mark s-fine" d="M500 380l8-8" />
          <circle className="s-paper" cx="548" cy="380" r="15" /><path className="s-mark s-fine" d="M548 380l-3-10" />
          {[486, 504, 522, 540, 558].map((x) => <g key={x}><circle className="s-sun" cx={x + 2} cy="412" r="6" /><circle className="s-sun" cx={x + 2} cy="430" r="6" /></g>)}
          <path className="s-key" d="M472 414h-16v-26" /><circle className="s-red" cx="456" cy="384" r="7" />
          <path className="s-paper" d="M506 444h38v26h-38z" /><path className="s-line" d="M512 452h26M512 460h18" />
          <rect className="s-steel" x="462" y="460" width="122" height="7" />
          <circle className="s-ink" cx="482" cy="473" r="8" /><circle className="s-ink" cx="564" cy="473" r="8" />
          <Word x={522} y={324}>Old, as it is</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A van leaving a drop box, and a sorting hall with a full shelf, a parcel under a glass cover, a cage of broken parcels, a worker waiting on a stool and a pile that reaches a red line',
    spots: { 1: [30, 384], 2: [180, 142], 3: [260, 462], 4: [340, 378], 5: [464, 372], 6: [500, 184] },
    draw: (part) => <Shelves part={part} />,
  },
  {
    label: 'More of the hall: a single-file lane, a loudspeaker, a chute into three baskets, a belt with three lanes, a pipe that pours into a bucket and an old machine on a trolley',
    spots: { 7: [18, 110], 8: [214, 116], 9: [404, 116], 10: [250, 440], 11: [304, 410], 12: [524, 351] },
    draw: (part) => <Belts part={part} />,
  },
])
