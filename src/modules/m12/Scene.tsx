import { Glyph, Ground, makeScene, Person, Room, Skyline, Word, type Part } from '../../engine/kit/index.ts'
import { concepts } from './content.ts'

/** A shipping container. x, y is the top left corner. */
function Box({ x, y, w = 62, h = 34, tone = 's-orange' }: { x: number; y: number; w?: number; h?: number; tone?: string }) {
  const n = Math.floor((w - 10) / 9)
  return (
    <g>
      <rect className={tone} x={x} y={y} width={w} height={h} />
      <path className="s-shade" d={Array.from({ length: n }, (_, i) => `M${x + 6 + i * 9} ${y + 4}h4v${h - 8}h-4z`).join('')} />
      <path className="s-ink" d={`M${x} ${y}h${w}v3h-${w}zM${x} ${y + h - 3}h${w}v3h-${w}z`} />
    </g>
  )
}

const Water = ({ x, w }: { x: number; w: number }) => (
  <g>
    <rect className="s-shirt" x={x} y="410" width={w} height="90" />
    {[430, 456, 482].map((y, r) => (
      <path key={y} className="s-wire s-light" opacity="0.45" d={`M${x + 10 + r * 14} ${y}` + Array.from({ length: Math.floor((w - 40) / 48) }, () => 'q8-7 16 0t16 0m16 0').join('')} />
    ))}
  </g>
)

/** A small key card with its own colour. */
const Card = ({ x, y, tone }: { x: number; y: number; tone: string }) => (
  <g>
    <rect className="s-paper s-edge" x={x} y={y} width="34" height="24" rx="3" />
    <rect className={tone} x={x + 4} y={y + 5} width="12" height="14" />
    <path className="s-line" d={`M${x + 20} ${y + 9}h10M${x + 20} ${y + 15}h7`} />
  </g>
)

function Quay({ part }: { part: Part }) {
  return (
    <>
      <circle className="s-sun" cx="560" cy="66" r="32" />
      <Skyline />
      <Ground />
      <Water x={196} w={404} />
      <path className="s-steel" d="M188 410h14v92h-14z" />

      <path className="s-ink" d="M4 122h190v18H4zM10 140h178v300H10z" />
      <Room x={18} y={140} w={162} h={136} />
      <Room x={18} y={288} w={162} h={152} />
      {part(2, (
        <g>
          <rect className="s-orange" x="14" y="92" width="168" height="30" />
          <Word x={98} y={113} on="orange">ECR warehouse</Word>
          <path className="s-wood" d="M44 150h6v114h-6zM168 150h6v114h-6zM44 196h130v6H44zM44 236h130v6H44z" />
          {[[54, 178], [80, 178], [106, 178], [132, 178], [54, 218], [80, 218], [106, 218], [132, 218], [66, 246], [96, 246], [126, 246]].map(([x, y], i) => (
            <g key={`${x}-${y}`}>
              <rect className={i % 3 === 1 ? 's-window' : 's-shirt'} x={x} y={y} width="24" height="17" rx="2" />
              <circle className="s-paper" cx={x + 24} cy={y + 8.5} r="8.5" /><circle className="s-ink" cx={x + 24} cy={y + 8.5} r="3" />
            </g>
          ))}
        </g>
      ))}
      {part(1, (
        <g>
          <path className="s-wood" d="M34 428l12-68h6l-10 68zM90 428l-12-68h-6l10 68z" />
          <rect className="s-shirt" x="28" y="322" width="68" height="58" rx="2" />
          <path className="s-wire s-light" d="M38 336h48v30H38zM48 336v30M58 336v30M68 336v30M78 336v30" />
          <path className="s-cord" style={{ strokeWidth: 5 }} d="M100 360h14m-7-7l7 7-7 7" />
          <Box x={120} y={328} w={54} h={30} /><Box x={120} y={361} w={54} h={30} /><Box x={120} y={394} w={54} h={30} />
          <Word x={98} y={312}>1 image, 3 boxes</Word>
        </g>
      ))}

      {part(3, (
        <g>
          <path className="s-steel" d="M236 190h34l10 236h-54z" />
          <path className="s-shade" d="M256 190h14l10 236h-24z" />
          <path className="s-ink" d="M232 262h42v7h-42zM230 326h46v7h-46zM226 390h54v7h-54z" />
          <path className="s-ink" d="M204 178h98v14h-98zM210 92h86l8 12h-102z" />
          <path className="s-glass" d="M206 104h94l-8 74h-78z" />
          <g transform="translate(238 138) scale(0.86)"><Person x={0} y={0} /></g>
          <rect className="s-orange" x="258" y="132" width="28" height="36" rx="3" /><path className="s-paper" d="M262 139h20v25h-20z" /><path className="s-line" d="M265 146h14M265 152h14M265 158h9" />
          <path className="s-ink" d="M250 62h5v30h-5z" /><path className="s-orange" d="M255 62l28 9-28 9z" />
          <Word x={328} y={150} left>ECS</Word>
          <Word x={308} y={172} left small>keeps count</Word>
        </g>
      ))}

      {part(5, (
        <g>
          <path className="s-paper" d="M398 84c-26 0-40-14-38-30 2-15 16-22 30-20 6-16 24-24 42-18 10-14 40-16 52 2 20-6 40 4 40 24 0 24-18 42-42 42z" />
          <Word x={442} y={62} on="light">Fargate</Word>
          <path className="s-ink" d="M440 84h5v28h-5z" /><path className="s-wire" d="M443 112l-36 24M443 112l36 24" style={{ strokeWidth: 3 }} />
          <Box x={396} y={136} w={94} h={46} />
          <path className="s-paper s-edge" d="M498 144h46l12 14-12 14h-46z" /><circle className="s-ink" cx="545" cy="158" r="3" />
          <path className="s-cord" d="M490 158h8" />
          <Word x={520} y={164} on="light" small>CPU</Word>
          <Word x={444} y={206}>Pay per box</Word>
        </g>
      ))}

      {part(4, (
        <g>
          <path className="s-ink" d="M306 398h286l-28 66H336z" /><path className="s-red" d="M326 446h246l-8 18H336z" />
          <path className="s-paper" d="M322 316h62v82h-62z" /><path className="s-window" d="M330 326h20v16h-20zM356 326h20v16h-20z" />
          <path className="s-orange" d="M334 284h24v32h-24z" /><path className="s-ink" d="M334 284h24v8h-24z" />
          <g transform="translate(353 370) scale(0.72)"><Person x={0} y={0} /></g>
          <Box x={394} y={364} /><Box x={459} y={364} tone="s-steel" /><Box x={524} y={364} w={56} tone="s-orange" />
          <Box x={394} y={327} tone="s-steel" /><Box x={459} y={327} />
          <path className="s-group" d="M524 327h56v34h-56z" />
          <Word x={452} y={430} on="dark">Your own ship</Word>
          <Word x={530} y={306} small>empty deck</Word>
        </g>
      ))}

      {part(6, (
        <g>
          <path className="s-wood" d="M222 520h10v36h-10zM394 520h10v36h-10z" />
          <rect className="s-wood" x="208" y="470" width="210" height="62" rx="4" />
          <rect className="s-paper" x="214" y="476" width="198" height="50" />
          <Card x={222} y={481} tone="s-orange" /><Card x={296} y={481} tone="s-red" /><Card x={370} y={481} tone="s-shirt" />
          <Word x={239} y={522} on="light" small>Code</Word>
          <Word x={313} y={522} on="light" small>Crane</Word>
          <Word x={380} y={522} on="light" small>Captain</Word>
        </g>
      ))}
    </>
  )
}

function Terminal({ part }: { part: Part }) {
  return (
    <>
      <Skyline />
      <path className="s-ground" d="M392 300c40-110 90-150 150-156 30-2 58 6 58 6v160z" />
      <Ground />
      <Water x={0} w={206} />
      <path className="s-steel" d="M200 410h14v92h-14z" />

      {part(7, (
        <g>
          <path className="s-red" d="M196 112h14v330h-14z" /><path className="s-red" d="M20 112h200v12H20z" />
          <path className="s-wire" d="M203 74L40 112M203 74l14 38" /><path className="s-red" d="M198 72h10v44h-10z" />
          <path className="s-ink" d="M78 124h4v44h-4zM68 118h24v10H68z" />
          <Box x={48} y={168} w={66} h={36} />
          <path className="s-orange" d="M76 214h10v22h8l-13 15-13-15h8z" />
          <Word x={140} y={176} left>+1</Word>
          <path className="s-ink" d="M56 396h146l-16 50H70z" /><path className="s-paper" d="M160 340h34v56h-34z" /><path className="s-window" d="M166 348h22v14h-22z" />
          <Box x={64} y={358} w={46} /><Box x={112} y={358} w={46} tone="s-steel" />
          <Box x={64} y={322} w={46} tone="s-steel" />
          <path className="s-cord" d="M34 418q12 8 30 0" />
          <path className="s-orange" d="M0 412h42l-6 28H0z" /><path className="s-paper" d="M4 388h22v24H4z" /><path className="s-window" d="M8 393h14v9H8z" /><path className="s-ink" d="M10 372h8v16h-8z" />
          <Word x={112} y={474} on="dark">Then more ships</Word>
        </g>
      ))}

      <path className="s-ink" d="M216 290h384v12H216zM222 302h378v138H222z" />
      <Room x={230} y={302} w={172} h={136} />
      <Room x={412} y={302} w={188} h={136} />

      {part(8, (
        <g>
          <g transform="translate(262 368)">
            <path className="s-ink" d="M-14 36h28v24h-28z" /><Person x={0} y={0} className="s-orange" />
            <path className="s-ink" d="M-15-10h30v5h-30zM-10-20h20v11h-20z" /><path className="s-skin" d="M16 20l26-18 5 6-25 22z" /><circle className="s-red" cx="46" cy="0" r="8" />
          </g>
          <path className="s-cord" style={{ strokeWidth: 4 }} d="M316 366l26-20M320 376h22M316 386l26 20" />
          <Box x={348} y={330} w={46} h={28} /><Box x={348} y={362} w={46} h={28} tone="s-steel" /><Box x={348} y={394} w={46} h={28} />
          <Word x={296} y={326}>ALB: this way</Word>
          <g transform="translate(236 478)"><Glyph name="truck" size={84} /></g>
        </g>
      ))}

      {part(9, (
        <g>
          <path className="s-steel" d="M452 338v26h108v-26M506 338v40" style={{ fill: 'none', stroke: 'var(--d-steel)', strokeWidth: 9 }} />
          <Box x={424} y={310} w={52} h={30} /><Box x={480} y={310} w={52} h={30} tone="s-steel" /><Box x={536} y={310} w={52} h={30} />
          <path className="s-shirt" d="M448 382v40c0 8 26 14 58 14s58-6 58-14v-40z" /><ellipse className="s-window" cx="506" cy="382" rx="58" ry="12" />
          <Word x={506} y={418} on="dark">EFS</Word>
        </g>
      ))}

      {part(10, (
        <g>
          <path className="s-wood" d="M236 172h9v118h-9zM322 172h9v118h-9zM228 164h112v11H228z" />
          <path className="s-ink" d="M280 172h8v12h-8z" />
          <Glyph name="bell" x={250} y={176} size={68} />
          <circle className="s-ink" cx="284" cy="136" r="28" /><circle className="s-paper" cx="284" cy="136" r="23" /><path className="s-mark" d="M284 119v17l12 7" />
          <Word x={284} y={264}>Wake up</Word>
        </g>
      ))}

      {part(11, (
        <g>
          <path className="s-steel" d="M396 230h18l12 60h-42z" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((a) => <g key={a} transform={`rotate(${a} 405 184)`}><path className="s-wood" d="M401 116h8v68h-8z" /><circle className="s-wood" cx="405" cy="116" r="8" /></g>)}
          <circle cx="405" cy="184" r="44" style={{ fill: 'none', stroke: '#7a4a2a', strokeWidth: 14 }} />
          <circle cx="405" cy="184" r="44" style={{ fill: 'none', stroke: 'var(--orange)', strokeWidth: 4 }} />
          <circle className="s-orange" cx="405" cy="184" r="13" />
          <Word x={405} y={96}>EKS wheel</Word>
        </g>
      ))}

      {part(12, (
        <g>
          <path className="s-red" d="M512 148h76v64h-76z" /><path className="s-ink" d="M502 150l48-34 48 34z" />
          <path className="s-ink" d="M520 164h60v48h-60z" /><Box x={526} y={178} w={48} h={30} />
          <path className="s-ink" d="M494 92h5v120h-5z" /><path className="s-cord" d="M484 84c-8 8-8 22 0 30M508 84c8 8 8 22 0 30M474 76c-14 14-14 32 0 46M519 76c14 14 14 32 0 46" />
          <circle className="s-red" cx="496" cy="94" r="6" />
          <Word x={538} y={236}>Your harbour</Word>
          <Word x={538} y={258} small>on your land</Word>
        </g>
      ))}
    </>
  )
}

export const Scene = makeScene(concepts, [
  {
    label: 'A quay with a blueprint and three boxes made from it, a warehouse of blueprints, a tower with a harbour master, a loaded ship, a box hanging from a cloud with a price tag, and a board with three key cards',
    spots: { 1: [36, 398], 2: [30, 160], 3: [218, 224], 4: [410, 306], 5: [380, 112], 6: [208, 456] },
    draw: (part) => <Quay part={part} />,
  },
  {
    label: 'A crane adding a box while a tug brings a second ship, an officer sending trucks to boxes, a tank with pipes to three boxes, a bell with a clock, a large ship\'s wheel, and a small harbour on a hill with a radio mast',
    spots: { 7: [32, 146], 8: [312, 418], 9: [432, 398], 10: [240, 142], 11: [352, 262], 12: [462, 226] },
    draw: (part) => <Terminal part={part} />,
  },
])
