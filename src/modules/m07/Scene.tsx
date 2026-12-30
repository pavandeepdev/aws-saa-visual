import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** The goods of the shop: a kite with a tail. The centre is at x, y. */
function Kite({ x, y, s = 1, tone = 's-red', turn = 0, tail = true }: { x: number; y: number; s?: number; tone?: string; turn?: number; tail?: boolean }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn}) scale(${s})`}>
      {tail && <><path className="s-cord" style={{ strokeWidth: 2.5 }} d="M0 34c-12 12 12 20 0 34s8 18 0 28" /><path className="s-orange" d="M-9 48l18 8v-8l-18 8zM-9 74l18 8v-8l-18 8z" /></>}
      <path className={tone} d="M0-34L26-4 0 34-26-4z" />
      <path className="s-paper" d="M0-34L26-4H0zM0 34L-26-4H0z" opacity="0.55" />
    </g>
  )
}

function Awning({ x, y, w, h = 24, tone = 's-red' }: { x: number; y: number; w: number; h?: number; tone?: string }) {
  const n = Math.round(w / 22)
  const p = w / n
  return (
    <g>
      {Array.from({ length: n }, (_, i) => (
        <path key={i} className={i % 2 ? 's-paper' : tone} d={`M${x + i * p} ${y}h${p}v${h}a${p / 2} ${p / 2} 0 0 1-${p} 0z`} />
      ))}
    </g>
  )
}

/** A small branch seen from the street. */
function Branch({ x, name }: { x: number; name: string }) {
  return (
    <g>
      <rect className="s-wall" x={x} y="88" width="186" height="148" />
      <rect className="s-ink" x={x - 6} y="78" width="198" height="12" />
      <Word x={x + 93} y={116}>{name}</Word>
      <rect className="s-window" x={x + 12} y="150" width="116" height="66" />
      <Awning x={x + 6} y={126} w={128} />
      <rect className="s-ink" x={x + 142} y="152" width="34" height="84" />
      <rect className="s-orange" x={x + 146} y="156" width="26" height="80" />
      <circle className="s-ink" cx={x + 166} cy="198" r="3" />
    </g>
  )
}

function Street({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />

      {part(1, (
        <g>
          {/* the first stall: closed, on a ladder a carpenter makes it bigger */}
          <Kite x={62} y={66} s={1.25} turn={18} />
          <path className="s-line" style={{ fill: 'none' }} d="M74 64C100 120 60 190 84 246" />
          <path className="s-ink" d="M14 270h9v168h-9zM150 270h9v168h-9z" />
          <path className="s-wood" d="M6 372h162v66H6z" />
          <path className="s-shadow" d="M6 372h162v8H6z" opacity="0.3" />
          <Awning x={4} y={250} w={166} h={30} />
          <path className="s-steel" d="M4 244h166v7H4z" />
          <path className="s-wood" d="M112 236h8v202h-8zM144 236h8v202h-8zM118 262h28v6h-28zM118 290h28v6h-28zM118 318h28v6h-28zM118 346h28v6h-28zM118 374h28v6h-28zM118 402h28v6h-28z" />
          <Person x={132} y={196} className="s-orange" />
          <path className="s-sun" d="M116 192a16 15 0 0 1 32 0h4v4h-40v-4z" />
          <path className="s-cord" style={{ strokeWidth: 2 }} d="M30 330l28-22 28 22" />
          <rect className="s-red" x="20" y="328" width="78" height="30" rx="4" />
          <Word x={59} y={349} on="dark" small>Closed</Word>
        </g>
      ))}

      {/* hillside: an upper street with two branches, and below it the shop, cut open */}
      <rect className="s-ink" x="180" y="250" width="420" height="190" />
      <rect className="s-steel" x="176" y="236" width="424" height="16" />

      {part(4, (
        <g>
          <Branch x={190} name="Street A" />
          <Branch x={406} name="Street B" />
          {[190, 406].map((x) => (
            <g key={x}>
              <Person x={x + 42} y={169} />
              {/* a helper who comes only at busy hours */}
              <g transform={`translate(${x + 94} 169)`}><path className="s-group" d="M-20 42c0-18 8-26 20-26s20 8 20 26zM0-10a12 12 0 1 1 0 24a12 12 0 1 1 0-24" /></g>
              <rect className="s-wood" x={x + 12} y="208" width="116" height="10" />
            </g>
          ))}
        </g>
      ))}

      <Room x={188} y={260} w={118} h={174} />
      <Room x={314} y={260} w={142} h={174} />
      <Room x={464} y={260} w={130} h={174} />

      {part(3, (
        <g>
          {/* doorman in front of the only entrance */}
          <path className="s-ink" d="M196 424V322a34 34 0 0 1 68 0v102z" />
          <path className="s-window" d="M203 424V324a27 27 0 0 1 54 0v100z" />
          <path className="s-ink" d="M228 296h4v128h-4z" />
          <Person x={276} y={362} className="s-red" />
          <path className="s-red" d="M262 352h28v-16h-28z" /><path className="s-ink" d="M258 350h36v5h-36z" />
          <path className="s-sun" d="M274 384h4v20h-4z" />
          <path className="s-red" d="M290 384l12-14 5 5-12 20z" />
          <path className="s-ink" d="M260 408h32v16h-32z" />
          
        </g>
      ))}

      {part(5, (
        <g>
          {/* baskets on a shared shelf, each with a number */}
          <rect className="s-wood" x="322" y="334" width="126" height="8" />
          {[[352, '7'], [416, '8']].map(([x, n]) => (
            <g key={n} transform={`translate(${x} 0)`}>
              <path className="s-ring" style={{ strokeWidth: 3.5 }} d="M-20 304a20 20 0 0 1 40 0" />
              <path className="s-orange" d="M-28 304h56l-7 30h-42z" />
              <path className="s-shadow" d="M-28 304h56l-1 5h-54z" opacity="0.4" />
              <circle className="s-paper" cx="0" cy="320" r="10" />
              <text className="s-text s-small s-on-paper word" x="0" y="326">{n}</text>
            </g>
          ))}
          <Person x={350} y={362} />
          <Person x={420} y={362} />
          <path className="s-wood" d="M322 392h126v32H322z" /><path className="s-ink" d="M318 386h134v7H318z" />
          <circle className="s-paper s-edge" cx="386" cy="376" r="12" />
          <text className="s-text s-small s-on-paper word" x="386" y="382">7</text>
        </g>
      ))}

      {part(6, (
        <g>
          {/* order book, its copy, and a small shelf in front */}
          <path className="s-shirt" d="M468 292h60v56h-60zM533 292h56v56h-56z" />
          <path className="s-paper" d="M476 300h44v14h-44zM541 300h40v14h-40z" />
          <path className="s-arrow on" d="M480 278h34m-8-6l8 6-8 6" />
          <rect className="s-wood" x="468" y="348" width="122" height="8" />
          <Word x={498} y={338} on="dark" small>Orders</Word>
          <Word x={561} y={338} on="dark" small>Copy</Word>
          <path className="s-steel" d="M474 376h112v48H474z" /><path className="s-ink" d="M468 370h124v7H468z" />
          <Kite x={494} y={400} s={0.55} tail={false} /><Kite x={530} y={400} s={0.55} tone="s-shirt" tail={false} /><Kite x={566} y={400} s={0.55} tone="s-orange" tail={false} />
        </g>
      ))}

      {part(2, (
        <g>
          {/* a visitor with an old leaflet in front of an empty place */}
          <path className="s-group" d="M306 460h118v88H306zM306 484h118M330 484v64" />
          <Word x={365} y={522} on="dark">Gone</Word>
          <Person x={252} y={490} className="s-shirt" />
          <path className="s-shirt" d="M240 512l-24-16 5-8 26 16z" />
          <path className="s-paper s-edge" d="M88 452h124v98H88z" />
          <path className="s-red" d="M88 452h124v20H88z" />
          <Kite x={106} y={462} s={0.22} tone="s-orange" tail={false} />
          <text className="s-text s-small s-left s-on-paper word" x="98" y="492">1 Hill St</text>
          <text className="s-text s-small s-left s-on-paper word" x="98" y="515">2 Hill St</text>
          <text className="s-text s-small s-left s-on-paper word" x="98" y="538">3 Hill St</text>
          <path className="s-arrow on" d="M264 516h34m-10-8l10 8-10 8" />
          <Person x={476} y={490} className="s-red" />
          <Kite x={532} y={498} s={0.9} tone="s-shirt" turn={24} tail={false} />
          <path className="s-cord" style={{ strokeWidth: 2 }} d="M494 516l30-10" />
        </g>
      ))}
    </>
  )
}

function Chain({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <Ground />
      {/* headquarters of the chain, cut open */}
      <path className="s-ink" d="M10 76h580v364H10z" />
      <path className="s-red" d="M4 60h592v20H4z" />
      <Kite x={300} y={36} s={0.95} tone="s-orange" tail={false} />
      <Room x={18} y={86} w={276} h={164} />
      <Room x={302} y={86} w={280} h={164} />
      <Room x={18} y={258} w={276} h={176} />
      <Room x={302} y={258} w={280} h={176} />

      {part(8, (
        <g>
          {/* one wall with photos, two people pin and look */}
          <rect className="s-wood" x="78" y="98" width="156" height="108" rx="4" />
          <rect className="s-shade" x="85" y="105" width="142" height="94" />
          {[[94, 112, 's-shirt', -4], [138, 110, 's-orange', 3], [182, 114, 's-red', -2], [94, 158, 's-orange', 4], [138, 156, 's-red', -3], [182, 158, 's-shirt', 3]].map(([x, y, tone, r], i) => (
            <g key={i} transform={`rotate(${r} ${Number(x) + 18} ${Number(y) + 18})`}>
              <rect className="s-paper" x={x} y={y} width="37" height="37" />
              <rect className="s-glass" x={Number(x) + 3} y={Number(y) + 3} width="31" height="25" />
              <Kite x={Number(x) + 18} y={Number(y) + 15} s={0.3} tone={String(tone)} tail={false} />
              <circle className="s-red" cx={Number(x) + 18} cy={Number(y) + 1} r="3" />
            </g>
          ))}
          <Person x={50} y={192} />
          <path className="s-shirt" d="M60 212l24-26 6 6-20 30z" />
          <Person x={262} y={192} className="s-orange" />
          <path className="s-orange" d="M252 212l-24-26-6 6 20 30z" />
          <Word x={156} y={230}>One wall for all</Word>
        </g>
      ))}

      {part(10, (
        <g>
          {/* a big open handbook that shows how to build a shop, a developer hands in a page */}
          <path className="s-ink" d="M392 226h16v14h-16zM508 226h16v14h-16z" />
          <path className="s-orange" d="M362 100h210v128H362z" />
          <path className="s-paper" d="M369 106c34-8 63-6 87 6v110c-24-12-53-14-87-6zM564 106c-40-8-78-6-104 6v110c26-12 64-14 104-6z" />
          <path className="s-shadow" d="M456 112h4v110h-4z" opacity="0.4" />
          <Word x={415} y={132} on="light" small>Handbook</Word>
          {/* left page: a plan of a shop. right page: steps that are done */}
          <path className="s-shirt" d="M384 162h58v42h-58z" /><Awning x={380} y={152} w={66} h={10} />
          <path className="s-paper" d="M391 178h20v14h-20zM420 176h15v28h-15z" />
          <path className="s-tick" d="M474 130l6 6 10-13M474 156l6 6 10-13M474 182l6 6 10-13" />
          <path className="s-line" d="M500 130h50M500 156h50M500 182h42" />
          <Person x={326} y={192} className="s-red" />
          <path className="s-paper s-edge" d="M322 122h52v44h-52z" />
          <Word x={348} y={150} on="light" small>Code</Word>
          <path className="s-red" d="M336 226l10-60h8l-6 62z" />
        </g>
      ))}

      {part(7, (
        <g>
          {/* three doors one behind the other */}
          <path className="s-ink" d="M44 422V312a38 38 0 0 1 76 0v110z" />
          <path className="s-window" d="M52 422V314a30 30 0 0 1 60 0v108z" />
          <path className="s-orange" d="M52 422V314a30 30 0 0 1 10-22v116z" />
          <Person x={86} y={362} />
          <path className="s-arrow on" d="M108 398h26m-8-6l8 6-8 6" />
          <rect className="s-ink" x="138" y="306" width="60" height="116" />
          <rect className="s-shirt" x="144" y="312" width="48" height="110" />
          <Glyph name="lock" x={153} y={344} size={30} />
          <Word x={168} y={332} on="dark" small>Staff</Word>
          <path className="s-arrow on" d="M200 398h16m-7-6l7 6-7 6" />
          <rect className="s-ink" x="218" y="318" width="70" height="96" rx="6" />
          <rect className="s-steel" x="225" y="325" width="56" height="82" rx="3" />
          <circle className="s-ink" cx="253" cy="366" r="18" /><circle className="s-steel" cx="253" cy="366" r="11" />
          <path className="s-ink" d="M250 344h6v44h-6zM231 363h44v6h-44z" />
          <path className="s-ink" d="M226 414h12v8h-12zM268 414h12v8h-12z" />
          <Word x={136} y={296} small>All</Word>
          <Word x={253} y={306} small>Safe</Word>
        </g>
      ))}

      {part(11, (
        <g>
          {/* a model on a table, and the real front with a new sign going up */}
          <path className="s-wood" d="M314 374h86v9h-86zM322 383h8v39h-8zM384 383h8v39h-8z" />
          <path className="s-wall" d="M332 334h50v40h-50z" /><Awning x={328} y={326} w={58} h={10} />
          <path className="s-window" d="M338 346h18v14h-18z" /><path className="s-orange" d="M362 346h13v28h-13z" />
          <Word x={357} y={312} small>Model</Word>
          <rect className="s-wall" x="416" y="288" width="158" height="134" />
          <rect className="s-ink" x="410" y="278" width="170" height="11" />
          {[424, 474, 524].map((x, i) => (
            <g key={x}>
              <rect className="s-window" x={x} y="342" width="42" height="80" />
              <Awning x={x - 3} y={330} w={48} h={13} tone={i < 2 ? 's-orange' : 's-red'} />
              <rect className={i < 2 ? 's-orange' : 's-red'} x={x} y="300" width="42" height="24" rx="3" />
              <text className={`s-text s-small word ${i < 2 ? 's-on-orange' : 's-on-ink'}`} x={x + 21} y="318">{i < 2 ? 'v2' : 'v1'}</text>
            </g>
          ))}
          <Person x={445} y={376} /><Person x={495} y={376} className="s-red" /><Person x={545} y={376} />
          <path className="s-steel" d="M420 410h150v12H420z" />
        </g>
      ))}

      {part(9, (
        <g>
          {/* a truck with a finished shop on it */}
          <path className="s-steel" d="M10 530h206v9H10z" />
          <rect className="s-wall" x="30" y="462" width="150" height="68" />
          <Awning x={24} y={456} w={162} h={14} />
          <rect className="s-window" x="42" y="484" width="66" height="34" />
          <Kite x={62} y={501} s={0.42} tail={false} /><Kite x={88} y={501} s={0.42} tone="s-shirt" tail={false} />
          <rect className="s-orange" x="124" y="482" width="32" height="48" />
          <path className="s-cord" d="M22 530l8-68M188 530l-8-68" />
          <path className="s-shirt" d="M216 472h38l24 30v37h-62z" />
          <path className="s-glass" d="M224 480h26l17 23h-43z" />
          <circle className="s-sun" cx="273" cy="520" r="5" />
          {[52, 92, 246].map((x) => <g key={x}><circle className="s-ink" cx={x} cy="542" r="14" /><circle className="s-steel" cx={x} cy="542" r="6" /></g>)}
        </g>
      ))}

      {part(12, (
        <g>
          {/* belt with waiting parcels, a cashier on the left, a packer on the right */}
          <Person x={334} y={478} className="s-red" />
          <rect className="s-wood" x="308" y="510" width="52" height="38" />
          <rect className="s-ink" x="304" y="504" width="60" height="7" />
          <rect className="s-ink" x="368" y="516" width="152" height="18" rx="9" />
          {[380, 404, 428, 452, 476, 506].map((x) => <circle key={x} className="s-steel" cx={x} cy="525" r="5" />)}
          <path className="s-ink" d="M388 534h7v18h-7zM492 534h7v18h-7z" />
          {[376, 422, 468].map((x) => <g key={x}><rect className="s-orange" x={x} y="482" width="38" height="34" /><path className="s-paper" d={`M${x + 15} 482h8v34h-8z`} /></g>)}
          <Person x={548} y={490} />
          <path className="s-shirt" d="M536 514l-26-10 3-8 30 10z" />
          <Word x={440} y={470}>Queue</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A kite shop that grows. A closed market stall is being rebuilt. A visitor with an old leaflet stands at an empty place. A shop with a doorman, numbered baskets and an order book. Above it an upper street with two branches',
    spots: { 1: [36, 226], 2: [68, 470], 3: [204, 276], 4: [390, 60], 5: [330, 280], 6: [548, 274] },
    draw: (part) => <Street part={part} />,
  },
  {
    label: 'The headquarters of the kite chain, cut open: a shared picture wall, a big handbook, three doors one behind the other, a model shop beside a real one. In front a truck with a finished shop and a belt with parcels',
    spots: { 7: [36, 280], 8: [38, 108], 9: [204, 454], 10: [548, 108], 11: [322, 280], 12: [388, 460] },
    draw: (part) => <Chain part={part} />,
  },
])
