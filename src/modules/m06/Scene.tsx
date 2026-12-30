import type { ReactNode } from 'react'
import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

function Station({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* Station building with a clock, cut open */}
      <path className="s-ink" d="M4 100L300 44 596 100z" />
      <rect className="s-ink" x="250" y="10" width="100" height="70" rx="8" />
      <circle className="s-paper" cx="300" cy="44" r="27" />
      <path className="s-mark" d="M300 26v18l13 8" />
      <rect className="s-ink" x="14" y="96" width="572" height="344" />
      <Room x={22} y={104} w={186} h={156} />
      <Room x={216} y={104} w={362} h={156} />
      <Room x={22} y={268} w={204} h={166} />
      <Room x={234} y={268} w={150} h={166} />
      <Room x={392} y={268} w={186} h={166} />

      {part(2, (
        <g>
          {/* name plates for sale */}
          <path className="s-red" d="M50 126h146l6 18H44z" />
          <path className="s-paper" d="M74 126h24l-2 18H70zM122 126h24l4 18h-26zM170 126h24l6 18h-26z" />
          <Person x={74} y={178} className="s-orange" />
          <rect className="s-wood" x="42" y="210" width="156" height="38" />
          <rect className="s-ink" x="38" y="204" width="164" height="8" />
          {[['.com', 154], ['.org', 180]].map(([t, y]) => (
            <g key={t}>
              <rect className="s-paper s-edge" x="112" y={Number(y) - 4} width="76" height="22" rx="4" />
              <text className="s-text s-small s-on-paper word" x="150" y={Number(y) + 13}>{t}</text>
            </g>
          ))}
          <Word x={120} y={234} on="dark" small>Buy a name</Word>
        </g>
      ))}

      {part(3, (
        <g>
          {/* departure board */}
          <path className="s-ink" d="M290 104h8v16h-8zM500 104h8v16h-8z" />
          <rect className="s-ink" x="256" y="114" width="306" height="128" rx="6" />
          {[['A', 'IPv4'], ['AAAA', 'IPv6'], ['CNAME', 'other name'], ['NS', 'name servers']].map(([t, v], i) => {
            const y = 120 + i * 30
            return (
              <g key={t}>
                <rect className="s-orange" x="264" y={y} width="86" height="25" rx="3" />
                <text className="s-text s-small s-on-orange word" x="307" y={y + 18}>{t}</text>
                <rect className="s-shirt" x="355" y={y} width="198" height="25" rx="3" />
                <path className="s-shadow" style={{ opacity: 0.16 }} d={`M264 ${y + 12}h86v1.5h-86zM355 ${y + 12}h198v1.5H355z`} />
                <text className="s-text s-small s-on-ink word" x="454" y={y + 18}>{v}</text>
              </g>
            )
          })}
        </g>
      ))}

      {part(1, (
        <g>
          {/* information desk */}
          <circle className="s-shirt" cx="124" cy="300" r="22" />
          <path className="s-paper" d="M120 296h8v18h-8z" />
          <circle className="s-paper" cx="124" cy="288" r="4.5" />
          <Person x={124} y={340} className="s-orange" />
          <path className="s-wood" d="M66 378h118v44H66z" />
          <rect className="s-ink" x="58" y="370" width="134" height="9" />
          <Word x={125} y={406} on="dark" small>www?</Word>
          <Person x={200} y={366} className="s-red" />
          <path className="s-red" d="M190 390l-16-12v9l12 14z" />
        </g>
      ))}

      {part(4, (
        <g>
          {/* staff room behind a door */}
          <rect className="s-paper s-edge" x="318" y="288" width="58" height="72" rx="3" />
          <path className="s-line" d="M326 302h42M326 314h42M326 326h42M326 338h30" />
          <rect className="s-ink" x="246" y="300" width="62" height="122" />
          <rect className="s-steel" x="251" y="305" width="52" height="117" />
          <path className="s-red" d="M255 328h44v18h-44z" />
          <path className="s-paper" d="M261 334h32v6h-32z" />
          <circle className="s-ink" cx="294" cy="376" r="4" />
          <Glyph name="lock" x={256} y={364} size={26} />
          <Word x={346} y={384} small>Staff</Word>
          <Word x={346} y={402} small>board</Word>
        </g>
      ))}

      {part(6, (
        <g>
          {/* main door with a guide, side door with a note */}
          <path className="s-orange" d="M404 422V330a38 38 0 0 1 76 0v92z" />
          <path className="s-glass" d="M411 422V332a31 31 0 0 1 28-31v121zM445 422V301a31 31 0 0 1 28 31v90z" />
          <Person x={490} y={376} className="s-red" />
          <path className="s-red" d="M477 398l-20-14 4-7 22 13z" />
          <path className="s-ink" d="M478 372h24v-7h-24z" />
          <rect className="s-ink" x="516" y="332" width="54" height="90" />
          <rect className="s-steel" x="521" y="337" width="44" height="85" />
          <path className="s-paper s-edge" d="M526 350h34v36h-34z" />
          <path className="s-line" d="M531 360h24M531 368h24M531 376h14" />
          <circle className="s-orange" cx="543" cy="350" r="3.5" />
          <Word x={442} y={290} small>Alias</Word>
          <Word x={542} y={324} small>CNAME</Word>
        </g>
      ))}

      {part(5, (
        <g>
          {/* traveller with a printed timetable that expires */}
          <Person x={148} y={492} />
          <path className="s-shirt" d="M160 512l24-16v10l-20 18z" />
          <rect className="s-orange" x="98" y="512" width="26" height="28" rx="3" />
          <path className="s-ring" d="M105 512v-7h12v7" style={{ strokeWidth: 3 }} />
          <path className="s-paper s-edge" d="M182 452h176v88H182z" />
          <path className="s-steel" d="M190 460h90v14h-90z" />
          <path className="s-line" d="M190 486h64M190 498h64M190 510h64M190 522h44" />
          <circle className="s-red" cx="318" cy="484" r="25" />
          <circle className="s-paper" cx="318" cy="484" r="19" />
          <path className="s-mark" d="M318 471v13l8 6" />
          <text className="s-text s-small s-on-paper word" x="306" y="530">Valid 1 hour</text>
          {/* expired timetables go in the bin */}
          <path className="s-paper s-edge" d="M414 470l22-10 14 22-20 14z" />
          <path className="s-steel" d="M402 482h60l-7 58h-46z" />
          <path className="s-wire" d="M416 494l3 36M432 494v36M448 494l-3 36" />
          <rect className="s-ink" x="398" y="478" width="68" height="7" />
          <Word x={530} y={476}>Expired:</Word>
          <Word x={530} y={497}>ask again</Word>
        </g>
      ))}
    </>
  )
}

/** A train seen from the side. It faces right unless flip is set. */
function Train({ x, y, tone, cars = 1, s = 1, flip }: { x: number; y: number; tone: string; cars?: number; s?: number; flip?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      {Array.from({ length: cars }, (_, i) => (
        <g key={i} transform={`translate(${-76 * (i + 1)} 0)`}>
          <rect className={tone} x="0" y="-44" width="70" height="36" rx="4" />
          <path className="s-window" d="M8-36h14v13H8zM28-36h14v13H28zM48-36h14v13H48z" />
          <rect className="s-ink" x="68" y="-16" width="10" height="5" />
          <circle className="s-ink" cx="16" cy="-6" r="7" /><circle className="s-ink" cx="54" cy="-6" r="7" />
        </g>
      ))}
      <path className={tone} d="M0-44h54c22 0 36 18 40 36H0z" />
      <path className="s-window" d="M8-36h16v13H8zM30-36h16v13H30zM54-36c12 1 20 6 26 13H54z" />
      <circle className="s-ink" cx="18" cy="-6" r="7" /><circle className="s-ink" cx="72" cy="-6" r="7" />
    </g>
  )
}

function Rail({ x, y, w }: { x: number; y: number; w: number }) {
  return <g>{Array.from({ length: Math.floor(w / 18) }, (_, i) => <rect key={i} className="s-wood" x={x + 4 + i * 18} y={y + 3} width="8" height="6" />)}<rect className="s-steel" x={x} y={y} width={w} height="4" /></g>
}

function Arch({ x, children }: { x: number; children: ReactNode }) {
  return <g><path className="s-room" d={`M${x} 436V292a90 90 0 0 1 180 0v144z`} /><rect className="s-floor" x={x} y="424" width="180" height="12" />{children}</g>
}

function Tracks({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* viaduct with three arches */}
      <rect className="s-ink" x="0" y="170" width="600" height="14" />
      <rect className="s-steel" x="0" y="184" width="600" height="252" />
      <path className="s-shade" d="M0 184h600v8H0z" />
      <Rail x={0} y={164} w={600} />

      {part(10, (
        <g>
          <Train x={330} y={164} tone="s-orange" cars={3} s={1.12} />
          <path className="s-line" d="M34 128H70M20 142h50M40 154h30" />
          {/* stopwatch */}
          <rect className="s-ink" x="497" y="30" width="16" height="16" />
          <path className="s-ink" d="M540 50l10-10 9 9-10 10z" />
          <circle className="s-ink" cx="505" cy="94" r="52" />
          <circle className="s-paper" cx="505" cy="94" r="43" />
          <path className="s-orange" d="M505 94V54a40 40 0 0 1 35 21z" />
          <path className="s-mark" d="M505 94l24-14M505 57v7M505 124v7M468 94h7M535 94h7" />
          <text className="s-text s-on-paper word" x="505" y="119">12 ms</text>
          <Word x={250} y={92}>Fastest line wins</Word>
        </g>
      ))}

      {part(11, (
        <Arch x={12}>
          {/* passport gate, and a magnet that pulls more travellers */}
          <rect className="s-ink" x="26" y="262" width="92" height="32" rx="4" />
          <Word x={72} y={284} on="dark" small>Passport</Word>
          <path className="s-steel" d="M32 366h14v58H32zM98 366h14v58H98z" />
          <Person x={72} y={344} />
          <path className="s-red" d="M46 384h42v7H46z" />
          <path className="s-shirt" d="M54 304h36v25H54z" /><path className="s-paper" d="M66 304h12v25H66z" /><path className="s-red" d="M78 304h12v25H78z" />
          <path className="s-red" d="M124 424v-46a26 26 0 0 1 52 0v46h-17v-46a9 9 0 0 0-18 0v46z" />
          <path className="s-paper" d="M124 410h17v14h-17zM159 410h17v14h-17z" />
          <path className="s-arrow on" style={{ strokeWidth: 3 }} d="M150 318v18m-6-7l6 7 6-7" />
          <Word x={150} y={310} small>Bias</Word>
        </Arch>
      ))}

      {part(12, (
        <Arch x={210}>
          {/* telephone exchange between two stations */}
          <path className="s-cord" d="M246 346C262 320 282 320 300 344S338 366 354 346" />
          <Phone x={246} y={346} tone="s-orange" />
          <Phone x={354} y={346} tone="s-shirt" />
          <rect className="s-wood" x="222" y="378" width="52" height="46" />
          <rect className="s-wood" x="328" y="378" width="52" height="46" />
          <Word x={248} y={406} on="dark" small>AWS</Word>
          <Word x={354} y={406} on="dark" small>Office</Word>
          <path className="s-arrow on" d="M328 276h-56m11-9l-11 9 11 9" />
          <path className="s-arrow on" d="M272 304h56m-11-9l11 9-11 9" />
          <Word x={300} y={262} small>In</Word>
          <Word x={300} y={330} small>Out</Word>
        </Arch>
      ))}

      {part(8, (
        <Arch x={408}>
          {/* inspector with a lamp and a list */}
          <Person x={462} y={360} className="s-red" />
          <path className="s-orange" d="M446 356h32v-9c0-12-32-12-32 0z" />
          <path className="s-red" d="M474 384l28-14v10l-24 18z" />
          <path className="s-ring" d="M500 352a9 9 0 0 1 18 0" style={{ strokeWidth: 3 }} />
          <rect className="s-ink" x="496" y="352" width="26" height="34" rx="4" />
          <circle className="s-sun" cx="509" cy="369" r="10" />
          <path className="s-sun" d="M524 369l52-26v52z" opacity="0.55" />
          <rect className="s-wood" x="452" y="250" width="92" height="82" rx="4" />
          <rect className="s-paper" x="459" y="259" width="78" height="66" />
          <path className="s-tick" d="M466 272l5 5 9-11M466 292l5 5 9-11" />
          <path d="M466 307l12 12m0-12l-12 12" stroke="#b81f14" strokeWidth="3.5" fill="none" />
          <path className="s-line" d="M488 274h40M488 293h40M488 312h40" />
        </Arch>
      ))}

      {part(7, (
        <g>
          {/* one track becomes two */}
          <path className="s-steel" d="M0 508h110v5H0z" />
          <path className="s-ring" d="M108 510C140 510 146 478 178 478h112M108 510C140 510 146 540 178 540h112" />
          <path className="s-ink" d="M96 470h8v40h-8z" /><circle className="s-orange" cx="100" cy="468" r="9" />
          <Train x={56} y={510} tone="s-shirt" s={0.42} />
          {[196, 218, 240, 262].map((x) => <rect key={x} className="s-shirt" x={x} y="460" width="18" height="16" rx="3" />)}
          <rect className="s-orange" x="196" y="522" width="18" height="16" rx="3" />
          <Word x={178} y={456}>90%</Word>
          <Word x={246} y={534} on="dark">10%</Word>
        </g>
      ))}

      {part(9, (
        <g>
          {/* the broken train and the spare one */}
          <Rail x={312} y={482} w={288} />
          <Train x={440} y={482} tone="s-steel" cars={1} s={0.85} />
          <path d="M392 440l44 36m0-36l-44 36" stroke="#e2483a" strokeWidth="8" fill="none" />
          <path className="s-far" d="M520 446c-10-8-2-18 8-14 2-10 18-10 20 0 12-4 18 10 6 14z" />
          <Rail x={312} y={544} w={288} />
          <Train x={440} y={544} tone="s-orange" cars={1} s={0.85} />
          <path className="s-arrow on" d="M536 520h42m-12-9l12 9-12 9" />
          <Word x={338} y={532} on="dark">Spare</Word>
        </g>
      ))}
    </>
  )
}

function Phone({ x, y, tone }: { x: number; y: number; tone: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path className={tone} d="M-22 32l6-26h32l6 26z" />
      <circle className="s-paper" cx="0" cy="19" r="8" />
      <path className="s-ink" d="M-26-2c0-14 52-14 52 0v8H14V0h-28v6h-12z" />
    </g>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A station cut open: an information desk, a shop with name plates, a departure board, a locked staff room, a main door with a guide and a side door with a note. A traveller holds a printed timetable',
    spots: { 1: [44, 288], 2: [42, 162], 3: [236, 122], 4: [292, 284], 5: [74, 480], 6: [500, 288] },
    draw: (part) => <Station part={part} />,
  },
  {
    label: 'A viaduct with an express train and a stopwatch. In its arches a passport gate, two connected telephones and an inspector with a lamp. Below, a track switch and a broken train with a spare one',
    spots: { 7: [24, 474], 8: [430, 314], 9: [326, 462], 10: [410, 44], 11: [102, 234], 12: [232, 300] },
    draw: (part) => <Tracks part={part} />,
  },
])
