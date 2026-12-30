import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** An open book, about 48 x 30. */
function Book({ x, y, s = 1, tone = 's-paper' }: { x: number; y: number; s?: number; tone?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path className="s-ink" d="M-26-13l26 5 26-5v28L0 20l-26-5z" />
      <path className={tone} d="M-23-13C-14-15-6-13-1-9v24c-6-4-14-5-22-4zM23-13C14-15 6-13 1-9v24c6-4 14-5 22-4z" />
      <path className="s-line" d="M-19-6l13 2M-19 1l13 2M19-6L6-4M19 1L6 3" style={{ strokeWidth: 2 }} />
    </g>
  )
}

/** A row of book spines standing on a shelf. y is the shelf. */
function Spines({ x, y, n, h = 26 }: { x: number; y: number; n: number; h?: number }) {
  const tones = ['s-orange', 's-shirt', 's-red', 's-steel', 's-ink']
  return <>{Array.from({ length: n }, (_, i) => <rect key={i} className={tones[(i * 2 + (y % 3)) % 5]} x={x + i * 11} y={y - h + ((i * 7) % 4) * 2} width="9" height={h - ((i * 7) % 4) * 2} />)}</>
}

/** A person sitting at a table, reading. */
function Reader({ x, y, tone }: { x: number; y: number; tone?: string }) {
  return (
    <g>
      <Person x={x} y={y} className={tone} />
      <rect className="s-wood" x={x - 34} y={y + 40} width="68" height="8" />
      <rect className="s-wood" x={x - 28} y={y + 48} width="6" height="22" />
      <rect className="s-wood" x={x + 22} y={y + 48} width="6" height="22" />
      <Book x={x} y={y + 32} s={0.72} />
    </g>
  )
}

function Library({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* The old library, cut open */}
      <path className="s-ink" d="M8 92L216 18 424 92z" />
      <path className="s-wall" d="M52 84L216 28 380 84z" />
      <Word x={216} y={74}>City library</Word>
      <rect className="s-ink" x="16" y="88" width="400" height="352" />
      <Room x={24} y={94} w={384} h={110} />
      <Room x={24} y={212} w={384} h={108} />
      <Room x={24} y={328} w={188} h={106} />
      <Room x={220} y={328} w={188} h={106} />

      {part(1, (
        <g>
          <Person x={112} y={118} className="s-orange" />
          <path className="s-paper" d="M106 138h12l-6 14z" />
          <rect className="s-wood" x="62" y="158" width="116" height="34" />
          <rect className="s-ink" x="56" y="152" width="128" height="8" />
          <path className="s-steel" d="M142 152a13 13 0 0 1 26 0z" />
          <circle className="s-ink" cx="155" cy="137" r="3" />
          <Spines x={66} y={152} n={2} h={20} />
          {/* shelf that grows to the right */}
          {[0, 1].map((k) => (
            <g key={k} transform={`translate(${204 + k * 62} 102)`}>
              <rect className="s-wood" width="60" height="90" />
              <path className="s-ink" d="M5 5h50v36H5zM5 47h50v36H5z" />
              <Spines x={8} y={41} n={4} />
              <Spines x={8} y={83} n={4} h={28} />
            </g>
          ))}
          <path className="s-group" d="M330 103h58v88h-58zM330 147h58" />
          <path className="s-arrow on" d="M336 126h38m-11-10l11 10-11 10" />
          <Word x={359} y={176} small>Grows</Word>
        </g>
      ))}

      {part(2, (
        <g>
          <path className="s-wood" d="M80 310l8-44h20l8 44z" />
          <rect className="s-wood" x="62" y="274" width="72" height="8" />
          <Book x={98} y={256} s={1.35} tone="s-orange" />
          <path className="s-arrow on" d="M140 264h26m-10-9l10 9-10 9" />
          <Reader x={210} y={246} />
          <Reader x={288} y={246} />
          <Reader x={366} y={246} />
          <Word x={288} y={229} small>Copies to read</Word>
        </g>
      ))}

      {part(4, (
        <g>
          {/* camera on a tripod photographs a book */}
          <path className="s-wire" d="M92 386l-20 38M92 386v38M92 386l20 38" style={{ strokeWidth: 5 }} />
          <rect className="s-ink" x="66" y="350" width="50" height="36" rx="5" />
          <rect className="s-ink" x="76" y="342" width="20" height="10" />
          <circle className="s-steel" cx="102" cy="368" r="13" />
          <circle className="s-window" cx="102" cy="368" r="8" />
          <path className="s-sun" d="M122 368l40-16v34z" opacity="0.8" />
          <rect className="s-wood" x="146" y="394" width="54" height="28" />
          <Book x={173} y={380} s={0.8} />
          <Word x={174} y={350} small>Daily</Word>
        </g>
      ))}

      {part(5, (
        <g>
          <rect className="s-steel" x="268" y="338" width="94" height="84" rx="3" />
          <rect className="s-glass" x="276" y="346" width="78" height="68" />
          <Spines x={280} y={376} n={6} h={24} />
          <rect className="s-steel" x="276" y="376" width="78" height="5" />
          <Spines x={280} y={414} n={6} h={26} />
          <Glyph name="lock" x={334} y={372} size={50} />
          <Word x={388} y={360} small>KMS</Word>
        </g>
      ))}

      {part(3, (
        <g>
          {/* the sealed twin */}
          <path className="s-ink" d="M446 176l74-44 74 44z" />
          <path className="s-shade" d="M464 170l56-32 56 32z" />
          <rect className="s-wall" x="454" y="176" width="132" height="264" />
          <rect className="s-shade" x="454" y="176" width="132" height="264" />
          {[[468, 226], [536, 226], [468, 288], [536, 288]].map(([x, y]) => (
            <g key={`${x}-${y}`}>
              <rect className="s-steel" x={x} y={y} width="36" height="46" />
              <path className="s-wire" d={`M${x + 3} ${y + 9}h30m-30 9h30m-30 9h30m-30 9h30`} />
            </g>
          ))}
          <rect className="s-ink" x="492" y="358" width="56" height="82" />
          <path className="s-wood" d="M484 372h72v11h-72zM484 402h72v11h-72z" />
          <Glyph name="lock" x={504} y={374} size={34} />
          <Word x={520} y={206}>Standby</Word>
          {/* every page is copied at the same moment */}
          <path className="s-arrow on" d="M420 256h30m-9-9l9 9-9 9M450 256h-30m9-9l-9 9 9 9" />
        </g>
      ))}

      {part(6, (
        <g>
          {/* a few desks, a ticket machine and a long line of people */}
          {[34, 104].map((x) => (
            <g key={x}>
              <Person x={x + 28} y={466} className="s-orange" />
              <rect className="s-wood" x={x} y="502" width="58" height="42" />
              <rect className="s-paper" x={x + 8} y="510" width="42" height="24" />
              <text className="s-text s-small s-on-paper word" x={x + 29} y="528">{x === 34 ? '41' : '42'}</text>
            </g>
          ))}
          <rect className="s-orange" x="196" y="470" width="34" height="74" rx="4" />
          <rect className="s-ink" x="202" y="478" width="22" height="16" />
          <path className="s-paper s-edge" d="M206 498h14v22l-7-5-7 5z" />
          {[276, 322, 368, 414, 460, 506, 552].map((x, i) => (
            <g key={x}>
              <Person x={x} y={486} className={i % 3 === 1 ? 's-red' : i % 3 === 2 ? 's-steel' : 's-shirt'} />
              <path className="s-paper s-edge" d={`M${x + 12} 510h12v16h-12z`} />
            </g>
          ))}
          <Word x={414} y={466}>Many callers, few desks</Word>
        </g>
      ))}
    </>
  )
}

function Hall({ x, name }: { x: number; name: string }) {
  return (
    <g>
      <path className="s-ink" d={`M${x - 4} 150a56 40 0 0 1 112 0z`} />
      <rect className="s-glass" x={x} y="150" width="104" height="104" />
      <path className="s-wire" d={`M${x} 150v104m104 0v-104`} style={{ strokeWidth: 5 }} />
      <Word x={x + 52} y={142} on="dark" small>{name}</Word>
      <Book x={x + 52} y={182} s={1.25} tone="s-orange" />
      <Book x={x + 52} y={226} s={1.25} tone="s-orange" />
    </g>
  )
}

function FoldedChair({ x, y }: { x: number; y: number }) {
  return <path className="s-ring" d={`M${x} ${y}l9-50M${x + 9} ${y}l5-50`} />
}
function OpenChair({ x, y }: { x: number; y: number }) {
  return <g><path className="s-ring" d={`M${x} ${y}l28-32M${x + 28} ${y}l-28-32v-28`} /><rect className="s-orange" x={x - 4} y={y - 34} width="36" height="7" /></g>
}

function Modern({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* Aurora building */}
      {part(7, (
        <g>
          <Hall x={24} name="AZ 1" />
          <Hall x={142} name="AZ 2" />
          <Hall x={260} name="AZ 3" />
          <rect className="s-ink" x="14" y="254" width="362" height="34" />
          <Word x={195} y={277} on="dark">One shared storage</Word>
          <Word x={195} y={94}>Aurora: 6 copies</Word>
        </g>
      ))}
      <rect className="s-ink" x="14" y="286" width="362" height="154" />
      <Room x={22} y={290} w={168} h={144} />
      <Room x={198} y={290} w={170} h={144} />
      {part(8, (
        <g>
          <Person x={80} y={344} className="s-orange" />
          <rect className="s-wood" x="44" y="384" width="116" height="40" />
          <rect className="s-ink" x="38" y="378" width="128" height="8" />
          <path className="s-orange" d="M118 376l26-46 10 6-26 46-11 6z" />
          <path className="s-ink" d="M117 388l1-12 9 6z" />
          <Word x={102} y={410} on="dark" small>Write</Word>
          <Person x={232} y={344} />
          <Person x={280} y={344} />
          <Person x={328} y={344} />
          <rect className="s-wood" x="210" y="384" width="146" height="40" />
          <rect className="s-ink" x="204" y="378" width="158" height="8" />
          <Book x={232} y={370} s={0.6} />
          <Book x={280} y={370} s={0.6} />
          <Book x={328} y={370} s={0.6} />
          <Word x={283} y={410} on="dark" small>Read</Word>
          <Word x={283} y={318} small>Reader desk</Word>
          <Word x={118} y={318} small>Writer desk</Word>
        </g>
      ))}

      {part(10, (
        <g>
          {/* globe on a stand with branch libraries */}
          <path className="s-wood" d="M452 214h76l10 20h-96z" />
          <rect className="s-wood" x="484" y="190" width="12" height="28" />
          <path className="s-wire" d="M424 60a84 84 0 1 0 118 118" style={{ strokeWidth: 6 }} />
          <circle className="s-shirt" cx="490" cy="118" r="72" />
          <path className="s-ground" d="M436 78c18-16 38-14 44-4s-10 14-6 24-14 20-24 14-22-20-14-34zM470 140c14-8 24 2 22 14s-12 26-20 20-14-28-2-34zM506 76c14-8 34 2 42 18s8 28-2 30-14-10-24-10-26-28-16-38z" />
          <path className="s-cord" d="M456 100C480 60 510 60 530 92M456 100c-4 30 2 44 20 56" />
          {[[456, 96, 's-orange', 1.25], [532, 92, 's-paper', 0.95], [478, 156, 's-paper', 0.95]].map(([x, y, c, s]) => (
            <g key={String(x)} transform={`translate(${x} ${y}) scale(${s})`}>
              <path className="s-ink" d="M-15-6L0-18 15-6z" />
              <rect className={String(c)} x="-12" y="-6" width="24" height="16" />
              <path className="s-ink" d="M-8-4h4V10h-4zM-2-4h4V10h-4zM4-4h4V10H4z" />
            </g>
          ))}
          <Word x={490} y={257}>1 second behind</Word>
        </g>
      ))}

      {part(9, (
        <g>
          {/* chairs unfold only when readers arrive */}
          <path className="s-ink" d="M392 268h196v10H392z" />
          <Room x={392} y={278} w={196} h={158} />
          <Person x={428} y={350} />
          <OpenChair x={416} y={424} />
          <Person x={484} y={350} className="s-red" />
          <OpenChair x={472} y={424} />
          {[528, 546, 564].map((x) => <FoldedChair key={x} x={x} y={424} />)}
          <Word x={500} y={330} small>Pay for open chairs</Word>
        </g>
      ))}

      {part(11, (
        <g>
          {/* table of popular books at the entrance */}
          <rect className="s-paper" x="60" y="450" width="158" height="26" rx="3" />
          <path className="s-ink" d="M66 476h6v30h-6zM206 476h6v30h-6z" />
          <text className="s-text s-small s-on-paper word" x="139" y="469">Popular: take now</text>
          <rect className="s-wood" x="46" y="508" width="186" height="10" />
          <path className="s-wood" d="M58 518h9v28h-9zM210 518h9v28h-9z" />
          <Book x={92} y={496} s={0.95} tone="s-orange" />
          <Book x={142} y={496} s={0.95} tone="s-orange" />
          <Book x={192} y={496} s={0.95} tone="s-orange" />
          <Person x={262} y={486} />
          <path className="s-shirt" d="M246 508l-22-6v8l22 10z" />
        </g>
      ))}

      {part(12, (
        <g>
          {/* Redis: ranked shelves and a spare behind it */}
          <g opacity="0.55"><Trolley x={386} y={458} /></g>
          <Trolley x={350} y={466} />
          {[['1', 0, 40], ['2', 28, 30], ['3', 56, 20]].map(([n, dx, h]) => (
            <g key={n}>
              <rect className="s-orange" x={356 + Number(dx)} y={504 - Number(h)} width="26" height={Number(h)} />
              <text className="s-text s-small s-on-orange word" x={369 + Number(dx)} y={501}>{n}</text>
            </g>
          ))}
          <Word x={394} y={456} >Redis</Word>
          {/* Memcached: a plain trolley */}
          <Trolley x={490} y={466} />
          <path className="s-steel" d="M498 484h20v20h-20zM520 484h20v20h-20zM542 484h20v20h-20z" />
          <Word x={534} y={456}>Memcached</Word>
        </g>
      ))}
    </>
  )
}

function Trolley({ x, y }: { x: number; y: number }) {
  return (
    <g>
      <path className="s-ink" d={`M${x - 2} ${y}h6v72h-6zM${x + 86} ${y}h6v72h-6z`} />
      <rect className="s-wood" x={x} y={y + 38} width="90" height="8" />
      <rect className="s-wood" x={x} y={y + 64} width="90" height="8" />
      <circle className="s-ink" cx={x + 14} cy={y + 79} r="7" />
      <circle className="s-ink" cx={x + 76} cy={y + 79} r="7" />
    </g>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'An old library cut open: a librarian with a growing shelf, readers with copies, a camera and a locked cabinet. A sealed twin library stands next door and a line of people waits with tickets',
    spots: { 1: [42, 114], 2: [42, 230], 3: [520, 156], 4: [42, 348], 5: [240, 348], 6: [250, 456] },
    draw: (part) => <Library part={part} />,
  },
  {
    label: 'A modern library with six books in three glass halls, a writer desk and a reader desk, folding chairs, a globe with branch libraries, a table of popular books and two book trolleys',
    spots: { 7: [96, 88], 8: [40, 312], 9: [410, 296], 10: [416, 44], 11: [38, 480], 12: [328, 474] },
    draw: (part) => <Modern part={part} />,
  },
])
