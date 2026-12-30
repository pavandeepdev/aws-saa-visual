import type { ReactNode } from 'react'
import { Glyph, Ground, makeScene, Person, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'
import { Gauge } from './Gauge.tsx'

const FLOOR = 488

function Control() {
  return (
    <>
      <Skyline />
      <Ground />
      <rect className="s-room" y="56" width="600" height="444" />
      <rect className="s-ink" y="44" width="600" height="14" />
      <rect className="s-shade" y="216" width="600" height="6" />
      <rect className="s-floor" y={FLOOR} width="600" height="12" />
    </>
  )
}

/** Larger person with legs. y is the floor. */
function Standing({ x, y = FLOOR, className, size = 1.35, children }: { x: number; y?: number; className?: string; size?: number; children?: ReactNode }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${size})`}>
      <path className="s-ink" d="M-12-34h10V0h-10zM2-34h10V0H2z" />
      <Person x={0} y={-78} className={className} />
      {children}
    </g>
  )
}

function Watch({ part }: { part: Part }) {
  return (
    <>
      <Control />
      {part(1, (
        <g>
          <rect className="s-ink" x="16" y="72" width="256" height="132" rx="6" />
          <Gauge x={62} y={128} r={33} turn={30} />
          <Gauge x={144} y={128} r={33} turn={-60} />
          <Gauge x={226} y={128} r={33} turn={85} />
          <Word x={62} y={193} on="dark">CPU</Word>
          <Word x={144} y={193} on="dark">Network</Word>
          <Word x={226} y={193} on="dark">Errors</Word>
        </g>
      ))}
      {part(4, (
        <g>
          <path className="s-cord" d="M310 116l-9-3M314 98l-9-8M328 84l-5-9M348 78v-9M368 84l5-9M382 98l9-8M386 116l9-3" style={{ strokeWidth: 5 }} />
          <path className="s-red" d="M322 142v-26c0-36 52-36 52 0v26z" />
          <path className="s-paper" d="M334 134v-16c0-10 5-15 10-16v32z" style={{ opacity: 0.6 }} />
          <rect className="s-ink" x="312" y="142" width="72" height="10" rx="2" />
          <rect className="s-ink" x="300" y="166" width="96" height="38" rx="19" />
          <circle className="s-steel" cx="320" cy="185" r="11" /><circle className="s-steel" cx="348" cy="185" r="11" /><circle className="s-red" cx="376" cy="185" r="11" />
          <path className="s-tick" d="M314 185l5 5 8-10" />
          <path className="s-mark s-fine" d="M345 181c1-4 7-3 6 1l-3 3M348 190v1" />
          <path className="s-mark s-light" d="M376 178v8M376 189v3" />
        </g>
      ))}
      {part(6, (
        <g>
          <path className="s-ink" d="M412 192h176v10H412z" />
          {[['container', 438, 100, 26], ['function', 500, 92, 26], ['chart', 562, 100, 26], ['screen', 468, 156, 26], ['globe', 532, 156, 26]].map(([icon, x, y, r]) => (
            <g key={icon} transform={`translate(${x} ${y})`}>
              <path className="s-wood" d="M-4 24h8v16h-8z" />
              <circle className="s-steel" r={Number(r) + 3} /><circle className="s-paper" r={Number(r) - 3} />
              <Glyph name={String(icon)} x={-16} y={-16} size={32} />
            </g>
          ))}
        </g>
      ))}
      {part(2, (
        <g>
          <path className="s-steel" d="M20 236h154v252H20z" />
          <path className="s-ink" d="M30 246h134v18H30zM30 270h134v18H30z" />
          <circle className="s-window" cx="152" cy="255" r="4" /><circle className="s-window" cx="152" cy="279" r="4" />
          <path className="s-ink" d="M30 296h134v182H30z" />
          <path className="s-window" d="M36 302h122v170H36z" />
          {/* The agent: hat, dark glasses, coat */}
          <path className="s-ink" d="M44 472c0-52 8-72 38-72s38 20 38 72z" />
          <path className="s-paper" d="M72 402l10 16 10-16z" /><path className="s-red" d="M79 414h6l4 26-7 8-7-8z" />
          <circle className="s-skin" cx="82" cy="378" r="21" />
          <path className="s-ink" d="M62 370h40v5l-4 8H86l-4-7-4 7H66l-4-8z" />
          <path className="s-wood" d="M50 360h64v7H50zM62 360l4-24h32l4 24z" /><path className="s-ink" d="M62 353h40v7H62z" />
          <path className="s-mark s-fine" d="M76 390h12" />
          <rect className="s-orange" x="104" y="418" width="50" height="42" rx="4" />
          <Word x={129} y={446} on="orange">RAM</Word>
          <circle className="s-skin" cx="104" cy="460" r="8" />
        </g>
      ))}
      {part(3, (
        <g>
          <path className="s-wood" d="M196 262h170v8H196zM196 344h170v8H196zM196 262h8v226h-8zM358 262h8v226h-8z" />
          {[0, 1, 2, 3, 4].map((i) => <g key={i}><rect className={i % 2 ? 's-red' : 's-shirt'} x={210 + i * 24} y={284 + (i % 3) * 5} width="20" height={60 - (i % 3) * 5} /><path className="s-paper" d={`M${214 + i * 24} 300h12v10h-12z`} /></g>)}
          {/* Open log book */}
          <path className="s-paper s-edge" d="M208 380l36-8 36 8v54l-36-8-36 8z" /><path className="s-mark s-fine" d="M244 372v54" />
          <path className="s-line" d="M214 390l24-5M214 401l24-5M214 412l24-5M250 385l24 5M250 407l24 5" /><path className="s-red" d="M250 393l24 5v6l-24-5z" />
          {/* Live pipe */}
          <path d="M340 300h36v-62h26" style={{ fill: 'none', stroke: '#10223a', strokeWidth: 22 }} />
          <path d="M340 300h36v-62h26" style={{ fill: 'none', stroke: 'var(--d-window)', strokeWidth: 16 }} />
          <path className="s-paper s-edge" d="M368 252h16v20h-16z" />
          <Word x={436} y={244}>Live</Word>
          {/* Slow cart */}
          <path className="s-steel" d="M290 436h62l-6 30h-50z" /><path className="s-mark s-fine" d="M290 436l-10-16" />
          <circle className="s-ink" cx="304" cy="474" r="9" /><circle className="s-ink" cx="338" cy="474" r="9" />
          <path className="s-paper s-edge" d="M298 418h18v18h-18zM320 412h18v24h-18z" />
          <Word x={318} y={382}>12 h</Word>
        </g>
      ))}
      {part(5, (
        <g>
          <Standing x={418} className="s-paper" size={1.25}><path className="s-red" d="M-3-58h6v5h5v6h-5v5h-6v-5h-5v-6h5z" /></Standing>
          <Standing x={572} className="s-paper" size={1.25}><path className="s-red" d="M-3-58h6v5h5v6h-5v5h-6v-5h-5v-6h5z" /></Standing>
          <path className="s-wood" d="M408 430h176v8H408z" />
          <rect className="s-steel" x="448" y="396" width="94" height="34" rx="4" />
          <path className="s-ink" d="M454 402h22v22h-22zM480 402h22v22h-22z" />
          <circle className="s-window" cx="465" cy="409" r="3" /><circle className="s-window" cx="491" cy="409" r="3" />
          <path className="s-paper" d="M508 402h28v22h-28z" /><path className="s-red" d="M519 405h6v5h5v6h-5v5h-6v-5h-5v-6h5z" />
          <path className="s-paper s-edge" d="M476 444h42v24h-42z" /><path className="s-wire" d="M497 430v14" />
          <Word x={497} y={462} on="light">IP</Word>
          <Word x={496} y={316}>Same address</Word>
        </g>
      ))}
    </>
  )
}

function Record({ part }: { part: Part }) {
  return (
    <>
      <Control />
      {part(8, (
        <g>
          <rect className="s-ink" x="14" y="72" width="184" height="132" rx="8" />
          <rect className="s-steel" x="22" y="80" width="168" height="90" rx="4" />
          {[64, 148].map((x) => (
            <g key={x} transform={`translate(${x} 122)`}>
              <circle className="s-ink" r="36" /><circle className="s-wood" r="29" /><circle className="s-paper" r="14" />
              <path className="s-mark s-fine" d="M0-14v28M-12-7l24 14M-12 7l24-14" />
            </g>
          ))}
          <path className="s-mark s-fine" d="M64 158h84" />
          <path className="s-orange" d="M76 187l14-9v18zM60 187l14-9v18z" />
          <Word x={128} y={193} on="dark">Replay</Word>
        </g>
      ))}
      {part(7, (
        <g>
          <rect className="s-wood" x="14" y="234" width="196" height="126" rx="4" />
          <rect className="s-ink" x="22" y="242" width="180" height="110" />
          {[0, 1, 2].map((r) => [0, 1, 2, 3, 4].map((c) => <circle key={`${r}${c}`} className={r === 0 && c === 1 ? 's-orange' : 's-steel'} cx={42 + c * 26} cy={264 + r * 32} r="8" />))}
          <path className="s-cord" d="M68 264c4 50 50 60 52 32M94 328c20 26 50 10 52-32" style={{ strokeWidth: 5 }} />
          <circle className="s-paper" cx="180" cy="268" r="17" /><path className="s-mark s-fine" d="M180 257v11l8 5" />
          <Person x={86} y={392} className="s-orange" />
          <path className="s-ring" d="M71 394c0-24 30-24 30 0" /><rect className="s-red" x="66" y="390" width="8" height="14" rx="3" /><rect className="s-red" x="98" y="390" width="8" height="14" rx="3" />
          <path className="s-wood" d="M20 438h186v12H20zM30 450h12v38H30zM184 450h12v38h-12z" />
          <path className="s-steel" d="M128 424h60v14h-60z" /><circle className="s-red" cx="142" cy="424" r="5" /><circle className="s-window" cx="158" cy="424" r="5" /><circle className="s-orange" cx="174" cy="424" r="5" />
          <Word x={112} y={474}>If this, then that</Word>
        </g>
      ))}
      {part(9, (
        <g>
          <path d="M286 104l-68 96h104z" style={{ fill: 'var(--orange)', opacity: 0.35 }} />
          <path className="s-ink" d="M376 60h14v34h-14zM340 84h46v10h-46z" />
          <path className="s-steel" d="M272 72l92 22-9 38-92-22z" /><path className="s-ink" d="M268 66l102 24-2 9-102-24z" />
          <circle className="s-ink" cx="274" cy="98" r="17" /><circle className="s-window" cx="272" cy="98" r="9" /><circle className="s-red" cx="346" cy="112" r="5" />
          <Person x={262} y={166} className="s-shirt" />
          <path className="s-ink" d="M290 184h40v26h-40z" /><path className="s-window" d="M294 188h32v18h-32z" /><path className="s-steel" d="M236 208h108v6H236z" />
          <Word x={374} y={176}>Who?</Word>
        </g>
      ))}
      {part(10, (
        <g>
          <path className="s-wood" d="M412 72h116v8H412zM412 134h116v8H412zM412 196h116v8H412zM412 72h8v132h-8zM520 72h8v132h-8z" />
          {[82, 144].map((y, r) => [0, 1, 2, 3, 4].map((i) => (r === 1 && i === 4 ? null : <g key={`${y}${i}`}><rect className={(i + r) % 2 ? 's-steel' : 's-shirt'} x={423 + i * 19} y={y + 4} width="16" height="48" /><circle className="s-paper" cx={431 + i * 19} cy={y + 18} r="4" /><circle className="s-paper" cx={431 + i * 19} cy={y + 34} r="4" /></g>)))}
          <path className="s-cord" d="M506 160c20-10 38-6 46 6" style={{ strokeWidth: 4 }} /><path className="s-cord" d="M545 160l8 8 6-9" style={{ strokeWidth: 4 }} />
          <Glyph name="bucket" x={534} y={160} size={52} />
          <Word x={562} y={118}>90 days</Word>
        </g>
      ))}
      {part(11, (
        <g>
          <Standing x={292} className="s-shirt" size={1.6}>
            <path className="s-ink" d="M-19-81h38v5h-38zM-13-94h26v14h-26z" />
            <path className="s-orange" d="M-13-86h26v5h-26z" />
            <path className="s-paper s-edge" d="M-4-60l16-4 16 4v26l-16-4-16 4z" />
            <path className="s-mark s-fine" d="M12-64v26" style={{ strokeWidth: 1.5 }} />
            <path className="s-tick" d="M-1-52l3 3 5-7M16-54l3 3 5-7" style={{ strokeWidth: 2 }} />
            <path className="s-red" d="M-1-44h9v3h-9zM16-45h9v3h-9z" />
          </Standing>
          <g transform="translate(356 412)">
            <path className="s-ring" d="M12 40V24c0-20 28-20 28 0v4" transform="translate(-18 -2)" /><rect className="s-orange" x="8" y="36" width="46" height="36" rx="5" /><path className="s-ink" d="M27 46h8v14h-8z" />
            <circle className="s-red s-edge" cx="56" cy="14" r="17" /><path className="s-mark s-light" d="M49 7l14 14m0-14l-14 14" />
          </g>
          <path className="s-ink" d="M352 476h72v12h-72z" />
          <Word x={300} y={330}>Rule book</Word>
        </g>
      ))}
      {part(12, (
        <g>
          <g transform="translate(494 488)">
            <path className="s-ink" d="M-24 0v-8h8v-20H-6V0zM6 0v-28h10v20h8v8z" />
            <rect className="s-orange" x="-34" y="-96" width="68" height="70" rx="8" />
            <rect className="s-steel" x="-38" y="-156" width="76" height="52" rx="10" /><rect className="s-ink" x="-8" y="-106" width="16" height="12" />
            <circle className="s-window" cx="-16" cy="-132" r="8" /><circle className="s-window" cx="16" cy="-132" r="8" />
            <path className="s-mark s-fine" d="M-14-114h28" />
            <path className="s-ink" d="M-2-172h4v16h-4z" /><circle className="s-red" cx="0" cy="-176" r="6" />
            <path className="s-mark s-light" d="M-14-60l10 10 20-22" />
            <path className="s-mark" d="M34-80l26-20" />
            <path className="s-steel" d="M56-94l22-44 8 4-22 44z" /><path className="s-ring" d="M74-150a11 11 0 1 0 14 6" />
          </g>
          <path className="s-ring" d="M552 440v-12c0-22 30-22 30 0v12" /><rect className="s-orange" x="544" y="440" width="46" height="40" rx="5" /><path className="s-tick" d="M556 458l8 8 14-16" />
          <Word x={452} y={286} left>Repair after</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A control room: a wall of gauges, a secret agent inside a server, log books with a pipe and a cart, a siren with three lights, medics who carry a server, and a rack of five lenses',
    spots: { 1: [18, 72], 2: [174, 236], 3: [282, 244], 4: [304, 150], 5: [496, 344], 6: [410, 160] },
    draw: (part) => <Watch part={part} />,
  },
  {
    label: 'The other half of the control room: a switchboard operator, a tape recorder, a security camera over a keyboard, a shelf of tapes with a bucket, an inspector with a rule book and a repair robot',
    spots: { 7: [210, 234], 8: [198, 72], 9: [222, 112], 10: [554, 80], 11: [240, 352], 12: [430, 330] },
    draw: (part) => <Record part={part} />,
  },
])
