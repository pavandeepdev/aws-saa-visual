import { useState } from 'react'
import { Choice, Sorter } from '../../../engine/kit/index.ts'

const PLACE = {
  zones: { label: 'Three AZs', score: 25, note: 'Kilometers between the servers. Safe, but slow to talk.' },
  spread: { label: 'Spread group', score: 50, note: 'Kept apart on purpose, at most 7 servers in each AZ.' },
  cluster: { label: 'Cluster group', score: 100, note: 'Close together in one AZ. The shortest way.' },
}
const NET = {
  old: { label: 'Old adapter (VF)', score: 25, note: 'Intel 82599 VF, up to 10 Gbps.' },
  ena: { label: 'ENA', score: 65, note: 'Enhanced networking, up to 100 Gbps in the exam.' },
  efa: { label: 'EFA', score: 100, note: 'Like ENA, and MPI skips the operating system on Linux.' },
}
const FILES = {
  ebs: { label: 'EBS disk', score: 20, note: 'Very fast, but for one server. Not shared by a cluster of hundreds.' },
  efs: { label: 'EFS', score: 55, note: 'Shared, but not built for this speed.' },
  lustre: { label: 'FSx for Lustre', score: 100, note: 'Shared, millions of IOPS, linked to S3.' },
}
const opts = <K extends string>(o: Record<K, { label: string }>) => (Object.keys(o) as K[]).map((value) => ({ value, label: o[value].label }))

export function HpcBuild() {
  const [place, setPlace] = useState<keyof typeof PLACE>('zones')
  const [net, setNet] = useState<keyof typeof NET>('ena')
  const [files, setFiles] = useState<keyof typeof FILES>('efs')
  const parts = [{ name: 'Distance', ...PLACE[place] }, { name: 'Talking', ...NET[net] }, { name: 'Shared files', ...FILES[files] }]
  const weakest = parts.reduce((a, b) => (b.score < a.score ? b : a))
  const crossing = net === 'efa' && place === 'zones'
  const gap = place === 'cluster' ? 38 : place === 'spread' ? 80 : 120
  const best = weakest.score === 100
  return (
    <>
      <p className="try">100 servers calculate the weather of tomorrow and talk all the time. Remove every brake.</p>
      <Choice label="Placement" value={place} onChange={setPlace} options={opts(PLACE)} />
      <Choice label="Network" value={net} onChange={setNet} options={opts(NET)} />
      <Choice label="Storage" value={files} onChange={setFiles} options={opts(FILES)} />
      <svg className="flow" viewBox="0 0 600 96" role="img" aria-label={`${PLACE[place].label}: ${PLACE[place].note}`}>
        {[-2, -1, 0, 1].map((i) => <path key={i} className={net === 'old' ? 's-line' : 's-tick'} style={{ strokeWidth: net === 'efa' && !crossing ? 9 : 4 }} d={`M${300 + i * gap} 48h${gap}`} />)}
        {[-2, -1, 0, 1, 2].map((i) => <g key={i}><rect className="s-ink" x={300 + i * gap - 15} y="20" width="30" height="56" rx="3" /><path className="s-mark s-light s-fine" d={`M${300 + i * gap - 8} 34h16m-16 12h16`} /><circle className="s-orange" cx={300 + i * gap} cy="62" r="4" /></g>)}
      </svg>
      <ul className="hbars" aria-live="polite">
        {parts.map((p) => <li key={p.name}><span><b>{p.name}</b> {p.label}</span><div className="track"><div style={{ width: `${p.score}%` }} /></div><small>{p.note}</small></li>)}
      </ul>
      <p className={`result ${best ? 'ok' : 'bad'}`} aria-live="polite">
        {best ? <><b>Nothing holds the team back. </b>Cluster placement group, EFA and FSx for Lustre are the exam answer for tightly coupled work.</>
          : crossing ? <><b>EFA traffic cannot cross zones. </b>Put the servers into a cluster placement group first.</>
            : <><b>The brake is: {weakest.name.toLowerCase()}. </b>The whole team waits for its slowest part.</>}
      </p>
      <p className="note">The bars are a rough comparison, not measured values.</p>
    </>
  )
}

export const HpcSort = () => (
  <Sorter
    try="What does each service do for a high performance team? Sort them."
    bins={[{ id: 'bring', label: 'Bring the data', hint: 'into AWS' }, { id: 'talk', label: 'Compute and talk', hint: 'servers and network' }, { id: 'store', label: 'Store', hint: 'while working' }, { id: 'run', label: 'Organize', hint: 'start and share out work' }]}
    items={[
      { name: 'AWS DataSync', bin: 'bring', why: 'Copies files from the office to S3, EFS or FSx.' },
      { name: 'Elastic Fabric Adapter', bin: 'talk', why: 'The fastest way for servers to exchange data through MPI.' },
      { name: 'FSx for Lustre', bin: 'store', why: 'A shared file system for hundreds of servers.' },
      { name: 'AWS Batch', bin: 'run', why: 'Starts servers for waiting jobs, also jobs that span several servers.' },
      { name: 'Direct Connect', bin: 'bring', why: 'A private line for large and steady flows.' },
      { name: 'Cluster placement group', bin: 'talk', why: 'Puts the servers close together in one AZ.' },
      { name: 'AWS ParallelCluster', bin: 'run', why: 'Builds a whole cluster from a text file.' },
      { name: 'EBS io2 Block Express', bin: 'store', why: 'Up to 256,000 IOPS for one volume.' },
    ]}
  />
)
