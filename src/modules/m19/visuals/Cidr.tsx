import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { block, reserved, RESERVED, smallestSubnet, usable } from '../logic.ts'

const BASES = ['10.0.0.0', '172.31.0.0', '192.168.0.0'] as const
const JOBS = ['network address', 'VPC router', 'DNS server', 'kept for later', 'broadcast address']
const nf = (n: number) => n.toLocaleString('en')

export function CidrLab() {
  const [base, setBase] = useState<(typeof BASES)[number]>('10.0.0.0')
  const [prefix, setPrefix] = useState(28)
  const b = block(base, prefix)
  const cells = Math.min(b.size, 256)
  const each = b.size / cells
  const cols = cells <= 16 ? Math.min(cells, 8) : cells <= 64 ? 16 : 32
  const rows = cells / cols
  const side = Math.min(72, 600 / cols, 150 / rows)
  const subnet = prefix <= 28
  const kept = (i: number) => subnet && (i === cells - 1 || i < Math.ceil(4 / each))
  return (
    <>
      <p className="try">Move the slider. Orange bits can change, and every free bit doubles the block.</p>
      <Choice label="Start address" value={base} onChange={setBase} options={BASES.map((v) => ({ value: v, label: v }))} />
      <label className="slider">
        <span>{base}/{prefix}</span>
        <input id="cidr-prefix" type="range" min="16" max="32" value={prefix} onChange={(e) => setPrefix(Number(e.target.value))} />
      </label>
      <svg className="flow" viewBox="0 0 600 62" role="img" aria-label={`${prefix} of 32 bits are fixed, ${32 - prefix} can change`}>
        {Array.from({ length: 32 }, (_, i) => (
          <rect key={i} className={i < prefix ? 's-shirt' : 's-orange'} x={i * 18 + Math.floor(i / 8) * 8} y="4" width="15" height="26" rx="2" />
        ))}
        {base.split('.').map((part, i) => <text key={i} className="s-text" x={i * 152 + 71} y="56" style={{ fontSize: 22 }}>{part}</text>)}
      </svg>
      <svg className="flow" viewBox="0 0 600 150" role="img" aria-label={`${nf(b.size)} addresses from ${b.first} to ${b.last}`}>
        {Array.from({ length: cells }, (_, i) => {
          const x = (600 - cols * side) / 2 + (i % cols) * side
          const y = (150 - rows * side) / 2 + Math.floor(i / cols) * side
          const gap = side > 30 ? 3 : 1.5
          return (
            <g key={i}>
              <rect className={kept(i) ? 's-red' : 's-window'} x={x + gap} y={y + gap} width={side - gap * 2} height={side - gap * 2} rx={side > 30 ? 4 : 1} />
              {kept(i) && side > 30 && <path className="s-mark s-light" d={`M${x + side * 0.32} ${y + side * 0.32}l${side * 0.36} ${side * 0.36}m0-${side * 0.36}l-${side * 0.36} ${side * 0.36}`} />}
            </g>
          )
        })}
      </svg>
      <div className="readout">
        <div><b>{nf(b.size)}</b> addresses in the block</div>
        <div className="k-short"><b>{subnet ? RESERVED : 0}</b> kept by AWS in a subnet</div>
        <div><b>{subnet ? nf(usable(prefix)) : '-'}</b> left for your servers</div>
      </div>
      <p className="result" aria-live="polite">
        <b>{b.first} to {b.last}. </b>
        {prefix === 32 ? 'One single address. You use /32 in rules, to allow or block one computer.'
          : !subnet ? 'Too small for a subnet. AWS subnets go from /16 down to /28.'
            : prefix === 16 ? 'The largest block a VPC may have.'
              : prefix === 28 ? 'The smallest subnet AWS allows.'
                : `AWS keeps ${reserved(base, prefix).map((ip, i) => `${ip} (${JOBS[i]})`).join(', ')}.`}
      </p>
      {each > 1 && <p className="note">Each square stands for {nf(each)} addresses.</p>}
    </>
  )
}

export function SubnetSize() {
  const [servers, setServers] = useState(29)
  const best = smallestSubnet(servers)
  return (
    <>
      <p className="try">How many servers must fit? Stop at 27, 28 and 29 to see the exam trap.</p>
      <label className="slider">
        <span>{servers} servers</span>
        <input id="cidr-servers" type="range" min="1" max="140" value={servers} onChange={(e) => setServers(Number(e.target.value))} />
      </label>
      <ul className="regions" aria-live="polite">
        {[28, 27, 26, 25, 24].map((p) => {
          const total = 2 ** (32 - p)
          const fits = usable(p) >= servers
          return (
            <li key={p} className={p === best ? 'win' : fits ? '' : 'out'}>
              <b>/{p}</b>
              <span className="r-nums">{total} - 5 = {usable(p)}</span>
              <span className="r-why">{p === best ? 'Smallest that fits' : fits ? 'Fits, but wastes space' : total >= servers ? 'Trap: enough only on paper' : 'Too small'}</span>
            </li>
          )
        })}
      </ul>
    </>
  )
}
