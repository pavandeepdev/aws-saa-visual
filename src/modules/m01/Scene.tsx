import { makeScene, Person, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

const W = 600

function Building({ x, top, name }: { x: number; top: number; name: string }) {
  const rows = Math.floor((436 - top - 74) / 34)
  return (
    <g>
      <rect className="s-wall" x={x} y={top} width="110" height={440 - top} />
      <rect className="s-shade" x={x + 74} y={top} width="36" height={440 - top} />
      <rect className="s-ink" x={x - 5} y={top - 8} width="120" height="10" />
      <text className="s-letter word" x={x + 37} y={top + 44}>{name}</text>
      {Array.from({ length: rows }, (_, r) =>
        [12, 42, 80].map((dx) => (
          <rect key={`${r}-${dx}`} className="s-window" x={x + dx} y={top + 66 + r * 34} width="20" height="18" />
        )),
      )}
    </g>
  )
}

function City({ part }: { part: Part }) {
  return (
    <>
      <circle className="s-sun" cx="80" cy="96" r="38" />
      <path className="s-far" d="M0 440V330h40v-34h46v60h34v-90h52v64h40V240h50v86h44v-46h60v52h36v-76h58v70h40v-40h50v50h50v110z" />
      <rect className="s-ground" y="436" width={W} height="64" />
      {part(4, (
        <g>
          <path className="s-orange" d="M196 66l-42-30v84l42-30z" />
          <ellipse className="s-paper" cx="330" cy="78" rx="150" ry="50" />
          <path className="s-shade" d="M184 90c20 22 76 38 146 38s126-16 146-38c-30 14-80 22-146 22s-116-8-146-22z" />
          <path className="s-ink" d="M292 126h76l-8 18h-60z" />
          <text className="s-text s-on-paper word" x="330" y="76">IAM · Route 53</text>
          <text className="s-text s-on-paper word" x="330" y="100">CloudFront · WAF</text>
        </g>
      ))}
      {part(2, (
        <g>
          <Building x={200} top={236} name="a" />
          <Building x={330} top={182} name="b" />
          <Building x={460} top={256} name="c" />
          <rect className="s-ink" x="186" y="438" width="404" height="34" rx="4" />
          <text className="s-text s-on-ink word" x="388" y="462">Region: us-east-1</text>
          {/* Corner shop, outside the city */}
          <g transform="translate(4 88) scale(0.8)">
          <rect className="s-paper" x="16" y="376" width="96" height="66" />
          <path className="s-red" d="M8 376l10-26h92l10 26z" />
          <path className="s-paper" d="M32 376l5-26h16l-3 26zM68 376v-26h16l3 26z" />
          <rect className="s-window" x="24" y="390" width="40" height="28" />
          <rect className="s-ink" x="76" y="392" width="26" height="50" />
          </g>
          <text className="s-text word" x="56" y="464">Edge shop</text>
        </g>
      ))}
      {part(3, (
        <g>
          <rect className="s-ink" x="139" y="250" width="8" height="190" />
          {[['Law', 0], ['Near', 1], ['Services', 2], ['Price', 3]].map(([label, i]) => {
            const y = 256 + Number(i) * 29
            return (
              <g key={label}>
                <path className={i === 0 ? 's-orange' : 's-paper'} d={`M98 ${y}h82l12 12-12 12H98z`} />
                <text className={`s-text s-small word${i === 0 ? ' s-on-orange' : ' s-on-paper'}`} x="141" y={y + 18}>{label}</text>
              </g>
            )
          })}
        </g>
      ))}
      <rect className="s-road" y="500" width={W} height="60" />
      <path className="s-dash" d="M0 531h600" />
      {part(1, (
        <g>
          <path className="s-shadow" d="M328 552h150v5H328z" />
          <path className="s-taxi" d="M334 548v-22l22-4 18-22h52l20 22 26 5v21z" />
          <path className="s-glass" d="M364 522l14-17h20v17zM404 505h18l15 17h-33z" />
          <rect className="s-ink" x="386" y="490" width="30" height="10" rx="2" />
          <circle className="s-ink" cx="364" cy="548" r="10" />
          <circle className="s-ink" cx="444" cy="548" r="10" />
          <circle className="s-paper" cx="364" cy="548" r="4" />
          <circle className="s-paper" cx="444" cy="548" r="4" />
          <text className="s-text s-on-road word" x="534" y="521">Rent it</text>
        </g>
      ))}
    </>
  )
}

function Office({ part }: { part: Part }) {
  return (
    <>
      <path className="s-far" d="M0 440V300h30v-60h60v200zM540 440V250h60v190z" />
      <rect className="s-ground" y="436" width={W} height="64" />
      <rect className="s-ink" x="36" y="84" width="534" height="420" />
      <path className="s-ink" d="M250 84l14-34h78l14 34z" />
      <text className="s-text s-on-ink word" x="303" y="76">IAM office</text>
      {[[46, 100, 514], [46, 238, 252], [308, 238, 252], [46, 372, 252], [308, 372, 252]].map(([x, y, w]) => (
        <g key={`${x}-${y}`}>
          <rect className="s-room" x={x} y={y} width={w} height="124" />
          <rect className="s-floor" x={x} y={y + 112} width={w} height="12" />
        </g>
      ))}
      {part(5, (
        <g>
          <rect className="s-steel" x="92" y="128" width="92" height="84" rx="4" />
          <rect className="s-paper" x="102" y="138" width="72" height="64" rx="2" />
          <circle className="s-key" cx="122" cy="170" r="10" />
          <path className="s-key" d="M132 170h32m-10 0v9m8-9v9" />
          <text className="s-text word" x="232" y="164">Root:</text>
          <text className="s-text word" x="232" y="186">locked up</text>
          <Person x={356} y={164} />
          <Person x={404} y={164} />
          <Person x={452} y={164} />
          <Person x={520} y={164} className="s-orange" />
          <path className="s-group" d="M328 142h152v70H328z" />
          <text className="s-text word" x="404" y="132">Group</text>
        </g>
      ))}
      {part(6, (
        <g>
          <rect className="s-orange" x="100" y="250" width="176" height="94" />
          <rect className="s-paper" x="108" y="258" width="160" height="78" />
          <text className="s-text s-left s-on-paper word" x="122" y="281">Effect</text>
          <text className="s-text s-left s-on-paper word" x="122" y="304">Action</text>
          <text className="s-text s-left s-on-paper word" x="122" y="327">Resource</text>
          <path className="s-tick" d="M226 274l7 7 13-14M226 298l7 7 13-14M227 314l16 16m0-16l-16 16" />
        </g>
      ))}
      {part(7, (
        <g>
          <rect className="s-steel" x="372" y="250" width="82" height="100" rx="4" />
          {[260, 282, 304, 326].map((y) => (
            <g key={y}>
              <rect className="s-ink" x="380" y={y} width="66" height="15" />
              <circle className="s-window" cx="438" cy={y + 7.5} r="3" />
            </g>
          ))}
          <path className="s-cord" d="M392 252l21 40 21-40" />
          <rect className="s-orange" x="391" y="290" width="44" height="50" rx="4" />
          <rect className="s-paper" x="397" y="304" width="32" height="30" />
          <path className="s-tick" d="M404 318l7 7 12-14" />
          <text className="s-text word" x="508" y="294">Role =</text>
          <text className="s-text word" x="508" y="316">badge</text>
        </g>
      ))}
      {part(8, (
        <g>
          {['Console', 'CLI', 'SDK'].map((d, i) => (
            <g key={d} transform={`translate(${100 + i * 66} 398)`}>
              <rect className={i === 0 ? 's-orange' : 's-steel'} width="54" height="86" />
              <rect className="s-glass" x="10" y="10" width="34" height="30" />
              <circle className="s-ink" cx="45" cy="54" r="4" />
              <text className="s-text s-small word" x="27" y="-6">{d}</text>
            </g>
          ))}
          <circle className="s-key" cx="118" cy="466" r="5" />
          <path className="s-key s-thin" d="M123 466h16m-5 0v5" />
        </g>
      ))}
      {part(9, (
        <g>
          <rect className="s-wood" x="352" y="458" width="196" height="28" />
          <g transform="translate(372 384)">
            <rect className="s-wood" width="70" height="80" rx="4" />
            <rect className="s-paper" x="6" y="10" width="58" height="66" />
            <path className="s-line" d="M13 24h44M13 36h44M13 48h44M13 60h44" />
            <rect className="s-steel" x="22" y="-4" width="26" height="12" rx="2" />
          </g>
          <g transform="translate(462 384)">
            <rect className="s-wood" width="70" height="80" rx="4" />
            <rect className="s-paper" x="6" y="10" width="58" height="66" />
            <circle className="s-shirt" cx="35" cy="31" r="10" />
            <path className="s-shirt" d="M17 64c0-15 7-20 18-20s18 5 18 20z" />
            <rect className="s-steel" x="22" y="-4" width="26" height="12" rx="2" />
          </g>
          <text className="s-text s-small s-on-ink word" x="407" y="478">All users</text>
          <text className="s-text s-small s-on-ink word" x="497" y="478">One user</text>
        </g>
      ))}
      <rect className="s-road" y="500" width={W} height="60" />
      <path className="s-dash" d="M0 531h600" />
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A city with three buildings, a corner shop, a signpost, an airship and a taxi',
    spots: { 1: [318, 522], 2: [515, 226], 3: [143, 232], 4: [330, 30] },
    draw: (part) => <City part={part} />,
  },
  {
    label: 'An office cut open to show staff, a rule board, a server with a badge, three doors and two clipboards',
    spots: { 5: [305, 126], 6: [72, 262], 7: [332, 262], 8: [72, 396], 9: [332, 396] },
    draw: (part) => <Office part={part} />,
  },
])
