import { useState } from 'react'
import { Choice, Chooser, Glyph } from '../../../engine/kit/index.ts'
import { blocks, SEES, type Design, type Face, type Tool } from '../logic.ts'

const FACES: Record<Face, string> = { visitor: 'thief', cloudfront: 'globe', balancer: 'balancer' }
/** The doors of each design, in the order the visitor meets them. */
const doors = (design: Design): { id: 'cf' | 'nacl' | 'lb' | 'ec2'; icon: string; label: string }[] => [
  ...(design === 'cf' ? [{ id: 'cf' as const, icon: 'globe', label: 'CloudFront' }] : []),
  { id: 'nacl', icon: 'gate', label: 'NACL' },
  ...(design === 'ec2' ? [] : [{ id: 'lb' as const, icon: 'balancer', label: design === 'nlb' ? 'NLB' : 'ALB' }]),
  { id: 'ec2', icon: 'server', label: 'Server' },
]

export function BlockLab() {
  const [design, setDesign] = useState<Design>('alb')
  const [tool, setTool] = useState<Tool>('nacl')
  const { ok, why } = blocks(design, tool)
  const line = doors(design)
  const at = tool === 'nacl' ? 'nacl' : tool === 'software' ? 'ec2' : design === 'cf' ? 'cf' : 'lb'
  const stop = ok ? line.findIndex((d) => d.id === at) : line.length
  const W = 100
  const left = (500 - (line.length + 1) * W) / 2
  const cx = (i: number) => left + i * W + W / 2
  const state = (i: number) => (i <= stop ? 'on' : '')
  return (
    <>
      <p className="try">Shut out the visitor in the mask. Below each door you see whom that door sees. Try every tool in every design.</p>
      <Choice label="Design" value={design} onChange={setDesign} options={[{ value: 'ec2', label: 'EC2 only' }, { value: 'alb', label: 'ALB' }, { value: 'nlb', label: 'NLB' }, { value: 'cf', label: 'CloudFront and ALB' }]} />
      <Choice label="Block with" value={tool} onChange={setTool} options={[{ value: 'nacl', label: 'Network ACL' }, { value: 'sg', label: 'Security group' }, { value: 'waf', label: 'WAF' }, { value: 'software', label: 'Firewall on the server' }]} />
      <svg className="flow" viewBox="0 0 500 142" role="img" aria-label={ok ? 'The visitor is stopped' : 'The visitor gets through'}>
        {line.map((d, i) => (
          <g key={d.id} className={`flow-edge ${i <= stop ? 'on' : ''}`}><path d={`M${cx(i) + 38} 40H${cx(i + 1) - 38}m-9-7l9 7-9 7`} /></g>
        ))}
        <circle className="s-paper" cx={cx(0)} cy="39" r="33" /><Glyph name="thief" x={cx(0) - 24} y={14} size={48} />
        <text className="s-text s-small" x={cx(0)} y="92">Visitor</text>
        {line.map((d, i) => (
          <g key={d.id}>
            <g className={`flow-node ${state(i)}`}>
              <rect style={{ fill: 'var(--d-paper)' }} x={cx(i + 1) - 34} y="8" width="68" height="62" rx="8" />
              <Glyph name={d.icon} x={cx(i + 1) - 22} y={17} size={44} />
            </g>
            {i === stop && <g><circle className="s-red" cx={cx(i + 1) + 28} cy="16" r="15" /><rect className="s-paper" x={cx(i + 1) + 19} y="13" width="18" height="6" /></g>}
            <text className="s-text s-small" x={cx(i + 1)} y="92">{d.label}</text>
            <text className="s-text s-small" x={cx(i + 1) - 18} y="126">sees</text>
            <circle className="s-paper" cx={cx(i + 1) + 22} cy="121" r="20" />
            <Glyph name={FACES[SEES[design][d.id]!]} x={cx(i + 1) + 8} y={107} size={28} />
          </g>
        ))}
      </svg>
      <p className={`result ${ok ? 'ok' : 'bad'}`} aria-live="polite"><b>{ok ? 'Blocked. ' : 'Gets through. '}</b>{why}</p>
    </>
  )
}

export const WhichDoor = () => (
  <Chooser
    try="Answer as the exam question would. Which door do you close?"
    start="what"
    tree={{
      what: { ask: 'Who must stay out?', options: [{ label: 'One or a few IP addresses', go: 'front' }, { label: 'A whole country', go: 'country' }, { label: 'Anyone who sends too many requests', go: 'rate' }] },
      front: { ask: 'What stands in front?', options: [{ label: 'CloudFront', go: 'edge' }, { label: 'An ALB', go: 'web' }, { label: 'Only EC2, or a Network Load Balancer', go: 'nacl' }] },
      web: { ask: 'What does the question want?', options: [{ label: 'Simple and free', go: 'nacl' }, { label: 'Many web rules in one place', go: 'waf' }] },
      country: { ask: 'Is CloudFront used?', options: [{ label: 'Yes', go: 'geo' }, { label: 'No, only an ALB', go: 'wafgeo' }] },
      edge: { answer: 'WAF on CloudFront', why: 'Only CloudFront still sees the real address.', clue: 'CloudFront, block an IP address' },
      nacl: { answer: 'Network ACL', why: 'A deny rule on the outer subnet. Give it a lower number than the allow rule.', clue: 'Block an IP address at the subnet' },
      waf: { answer: 'WAF on the ALB', why: 'Rules for addresses, countries, SQL injection and request rates.', clue: 'ALB, web attacks' },
      geo: { answer: 'CloudFront geo restriction', why: 'A list of countries in the distribution. No WAF needed.', clue: 'Block a country, CloudFront' },
      wafgeo: { answer: 'WAF geo match rule', why: 'WAF on the ALB knows the country of each address.', clue: 'Block a country, no CloudFront' },
      rate: { answer: 'WAF rate-based rule', why: 'It counts the requests of each address and blocks it above a limit.', clue: 'Too many requests from one address' },
    }}
  />
)
