import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Chooser, Flow, Sorter } from '../../../engine/kit/index.ts'
import { Car, TopCar } from '../art.tsx'
import { park, publicIp, survivors, type Failure, type Pattern } from '../logic.ts'

/** Stop and start a server and watch its two addresses. */
export function TwoAddresses() {
  const [cycles, setCycles] = useState(0)
  const [elastic, setElastic] = useState(false)
  const [last, setLast] = useState<'none' | 'reboot' | 'stop'>('none')
  const ip = publicIp(cycles, elastic)
  const changed = last === 'stop' && !elastic
  return (
    <>
      <p className="try">Reboot the server. Then stop and start it. Then do the same with an Elastic IP.</p>
      <label className="check"><input id="elastic" type="checkbox" checked={elastic} onChange={(e) => { setElastic(e.target.checked); setLast('none') }} /> Attach an Elastic IP</label>
      <svg className="role-art" viewBox="0 0 600 210" role="img" aria-label={`Public ${ip}, private 10.0.0.12`}>
        <rect className="s-room" x="300" y="8" width="292" height="194" rx="8" />
        <text className="s-text" x="446" y="34">Private network</text>
        <Car x={380} y={186} size={1.2} />
        <rect className="s-steel" x="376" y="50" width="140" height="42" rx="4" />
        <text className="s-text s-on-paper" x="446" y="78">10.0.0.12</text>
        <path className="s-cord" style={{ strokeWidth: elastic ? 7 : 3 }} d="M172 126C240 150 330 130 412 140" />
        <rect className={elastic ? 's-orange' : 's-ink'} x="16" y="62" width="186" height="66" rx="8" />
        <rect className="s-paper" x="24" y="70" width="170" height="50" rx="5" />
        <text className="s-text s-on-paper" x="109" y="102">{ip}</text>
        <text className="s-text" x="109" y="46">Public address</text>
        <text className="s-text" x="109" y="160">{elastic ? 'Elastic: yours' : 'Borrowed'}</text>
      </svg>
      <div className="row-buttons">
        <button type="button" onClick={() => setLast('reboot')}>Reboot</button>
        <button type="button" className="primary" onClick={() => { setLast('stop'); setCycles(cycles + 1) }}>Stop and start</button>
      </div>
      <p className={`result ${changed ? 'bad' : 'ok'}`} aria-live="polite">
        {last === 'none' ? <><b>Two addresses. </b>The private one works inside, the public one on the internet.</>
          : last === 'reboot' ? <><b>Nothing changed. </b>A reboot keeps both addresses.</>
            : elastic ? <><b>Same address. </b>The Elastic IP belongs to you, so it is waiting when the server returns.</>
              : <><b>New public address. </b>Everybody who saved the old one is lost. The private address stayed the same.</>}
      </p>
    </>
  )
}

export function WhichAddress() {
  return <Sorter try="Which kind of address does each sentence describe?" items={[
    { name: 'Another company uses the same number', bin: 'priv', why: 'Private numbers may repeat in different networks.' },
    { name: 'Changes after a stop and start', bin: 'pub', why: 'A normal public address is only borrowed.' },
    { name: 'Move it to another server in seconds', bin: 'ela', why: 'Remapping an Elastic IP hides the failure of a server.' },
    { name: 'Starts with 10. or 192.168.', bin: 'priv', why: 'These ranges are kept for private networks.' },
    { name: 'Five per Region by default', bin: 'ela', why: 'AWS limits them and wants you to use DNS and load balancers.' },
    { name: 'The database that nobody outside may reach', bin: 'priv', why: 'It needs no public address at all.' },
  ]} bins={[{ id: 'priv', label: 'Private IP', hint: 'bay number' }, { id: 'pub', label: 'Public IP', hint: 'borrowed street sign' }, { id: 'ela', label: 'Elastic IP', hint: 'your own street sign' }]} />
}

const PATTERNS: Record<Pattern, { label: string; speed: string; use: string }> = {
  cluster: { label: 'Cluster', speed: 'Fastest', use: 'big calculations that must talk fast' },
  spread: { label: 'Spread', speed: 'Normal', use: 'a few critical servers' },
  partition: { label: 'Partition', speed: 'Normal', use: 'Hadoop, Cassandra, Kafka' },
}
/** Park in a pattern, then break a rack or an AZ. */
export function BreakARack() {
  const [pattern, setPattern] = useState<Pattern>('cluster')
  const [failure, setFailure] = useState<Failure>('none')
  const racks = park(pattern)
  const { all, left } = survivors(racks, failure)
  const p = PATTERNS[pattern]
  const dead = (i: number) => (failure === 'zone' && i < 6) || (failure === 'rack' && i === 0)
  return (
    <>
      <p className="try">Choose a pattern, then break something. Compare how many servers survive.</p>
      <Choice label="Placement group" value={pattern} onChange={setPattern} options={(Object.keys(PATTERNS) as Pattern[]).map((k) => ({ value: k, label: PATTERNS[k].label }))} />
      <Choice label="What fails" value={failure} onChange={setFailure} options={[{ value: 'none', label: 'Nothing' }, { value: 'rack', label: 'One rack' }, { value: 'zone', label: 'All of AZ a' }]} />
      <svg className="role-art" viewBox="0 0 600 250" role="img" aria-label={`${left} of ${all} servers still work`}>
        {['a', 'b'].map((z, zi) => (
          <g key={z}>
            <rect className="s-room" x={6 + zi * 298} y="6" width="290" height="238" rx="8" />
            <text className="s-text" x={151 + zi * 298} y="30">AZ {z}</text>
          </g>
        ))}
        {racks.map((r, i) => {
          const x = 16 + (i % 6) * 46 + (i >= 6 ? 298 : 0)
          return (
            <g key={i}>
              <rect className={dead(i) ? 's-red' : 's-road'} x={x} y="44" width="40" height="160" rx="4" />
              {Array.from({ length: r.servers }, (_, s) => (
                <g key={s} className={dead(i) ? 'dim' : undefined}>
                  {r.servers > 2 ? <g transform={`translate(${x + (s % 2 ? 21 : 3)} ${54 + Math.floor(s / 2) * 48}) scale(0.8)`}><TopCar x={0} y={0} className="s-orange" /></g> : <TopCar x={x + 10} y={60 + s * 64} className="s-orange" />}
                </g>
              ))}
              {dead(i) && <path className="s-ink" d={`M${x + 6} 108l6-6 8 8 8-8 6 6-8 8 8 8-6 6-8-8-8 8-6-6 8-8z`} />}
            </g>
          )
        })}
        {pattern === 'partition' && [0, 1, 2, 3, 4, 5].map((b) => (
          <g key={b}>
            <path className="s-group" d={`M${13 + (b % 3) * 92 + (b > 2 ? 298 : 0)} 41h92v166h-92z`} style={{ strokeWidth: 3 }} />
            <text className="s-text s-small" x={59 + (b % 3) * 92 + (b > 2 ? 298 : 0)} y="230">Block {(b % 3) + 1}</text>
          </g>
        ))}
        {pattern !== 'partition' && [0, 1].map((z) => <text key={z} className="s-text s-small" x={151 + z * 298} y="230">Six racks</text>)}
      </svg>
      <div className="readout" aria-live="polite">
        <div className={left < all ? 'k-short' : undefined}><b>{left} of {all}</b> servers working</div>
        <div><b>{p.speed}</b> network between them</div>
        <div><b>{pattern === 'spread' ? '7' : pattern === 'partition' ? '100s' : 'Many'}</b> {pattern === 'spread' ? 'servers per AZ at most' : pattern === 'partition' ? 'of servers possible' : 'servers, one AZ only'}</div>
      </div>
      <p className={`result ${left === 0 || (pattern === 'cluster' && failure !== 'none') ? 'bad' : 'ok'}`}>
        <b>{p.label}: {p.use}. </b>
        {failure === 'none' ? 'Now let something fail.'
          : pattern === 'cluster' ? (failure === 'zone' ? 'Everything is gone. Speed was bought with safety.' : 'One rack takes half of the servers with it.')
            : failure === 'zone' ? 'The other AZ goes on.' : pattern === 'spread' ? 'Exactly one server is lost. That is the whole idea.' : 'Only block 1 is touched. Copies in other blocks are safe.'}
      </p>
    </>
  )
}

export function WhichPattern() {
  return <Chooser try="Read the question, then answer these." start="a" tree={{
    a: { ask: 'What does the question worry about?', options: [{ label: 'Speed between the servers', go: 'cluster' }, { label: 'Failure of hardware', go: 'n' }, { label: 'Very exact clocks', go: 'time' }] },
    n: { ask: 'How many servers per AZ?', options: [{ label: 'Up to seven, each one critical', go: 'spread' }, { label: 'Dozens or hundreds', go: 'part' }] },
    cluster: { answer: 'Cluster', why: 'All in one AZ, close together. Accept that they can fail together.', clue: 'low latency, high throughput, HPC, tightly coupled' },
    spread: { answer: 'Spread', why: 'Every server on its own rack, also across AZs.', clue: 'critical, isolated from each other, small number' },
    part: { answer: 'Partition', why: 'Blocks that share no rack. The software can read which block it is in.', clue: 'Hadoop, HDFS, HBase, Cassandra, Kafka' },
    time: { answer: 'Precision time', why: 'The instances run on hardware that reads very exact clocks directly.', clue: 'financial timestamps, ordering of events' },
  }} />
}

export function MoveThePlate() {
  const nodes = (row: number) => [
    { id: 'c', at: [0, row] as [number, number], label: 'Client', icon: 'user' },
    { id: 'eni', at: [1.5, row] as [number, number], label: 'ENI\n10.0.0.7', icon: 'badge' },
    { id: 'a', at: [3, 0.1] as [number, number], label: 'Main', icon: 'server' },
    { id: 'b', at: [3, 1.45] as [number, number], label: 'Standby', icon: 'server' },
  ]
  const edges: [string, string?][] = [['c>eni'], ['eni>a'], ['eni>b']]
  return <Flow try="The main server will fail. Move the plate to the standby. Then try it with the standby in another AZ." choose="The standby stands in" modes={[
    { label: 'The same AZ', nodes: nodes(0.75), edges, groups: [{ label: 'AZ a', box: [1, -0.25, 3, 2.75] }], steps: [
      { text: 'Clients know one private address, 10.0.0.7. It belongs to the network card, not to the server.', on: ['c', 'eni', 'a', 'c>eni', 'eni>a'] },
      { text: 'The main server fails.', on: ['c', 'eni', 'c>eni'], off: ['a', 'eni>a'], tone: 'bad' },
      { text: 'You attach the card to the standby server. Address, MAC and security groups move with it. The clients change nothing.', on: ['c', 'eni', 'b', 'c>eni', 'eni>b'], off: ['a'], tone: 'ok' },
    ] },
    { label: 'Another AZ', nodes: nodes(0.1), edges, groups: [{ label: 'AZ a', box: [1, -0.25, 3, 1.4] }, { label: 'AZ b', box: [1, 1.2, 3, 1.35] }], steps: [
      { text: 'This time the standby server is in AZ b.', on: ['c', 'eni', 'a', 'c>eni', 'eni>a'] },
      { text: 'The main server fails.', on: ['c', 'eni', 'c>eni'], off: ['a', 'eni>a'], tone: 'bad' },
      { text: 'The card cannot follow. An ENI belongs to one AZ. Across AZs you need a load balancer, DNS, or an Elastic IP that you remap.', on: ['c', 'eni', 'b'], off: ['a', 'eni>b'], tone: 'bad' },
    ] },
  ]} />
}

type Way = 'stop' | 'hibernate'
const NIGHT: Record<Way, { t: string; ram: number; disk: boolean; text: string }[]> = {
  stop: [
    { t: '18:00 Running', ram: 100, disk: false, text: 'The memory is full of prepared data. The application answers fast.' },
    { t: '18:01 Stopped', ram: 0, disk: false, text: 'The disk stays, the memory is emptied.' },
    { t: '08:00 Started', ram: 0, disk: false, text: 'The system boots and the application starts with an empty memory.' },
    { t: '08:20 Ready', ram: 100, disk: false, text: 'After about 20 minutes everything is loaded again. Users had to wait.' },
  ],
  hibernate: [
    { t: '18:00 Running', ram: 100, disk: false, text: 'The same server, launched with hibernation on and an encrypted root volume.' },
    { t: '18:01 Asleep', ram: 0, disk: true, text: 'The memory content is written to the root volume. Then the server switches off. You pay for the disk only.' },
    { t: '08:00 Waking', ram: 60, disk: true, text: 'The memory is read back from the disk. The system does not boot from the beginning.' },
    { t: '08:01 Ready', ram: 100, disk: false, text: 'The programs go on exactly where they were yesterday.' },
  ],
}
/** One night, stopped or hibernated. */
export function NightAtTheGarage() {
  const [way, setWay] = useState<Way>('stop')
  const [i, setI] = useState(0)
  const s = NIGHT[way][i]
  const last = i === 3
  return (
    <>
      <p className="try">Follow one night step by step. Then follow it the other way.</p>
      <Choice label="At 18:00 you" value={way} onChange={(w) => { setWay(w); setI(0) }} options={[{ value: 'stop', label: 'Stop the server' }, { value: 'hibernate', label: 'Hibernate it' }]} />
      <svg className="role-art" viewBox="0 0 600 190" role="img" aria-label={`${s.t}. ${s.text}`}>
        <rect className="s-room" x="8" y="8" width="584" height="174" rx="8" />
        <text className="s-text" x="140" y="38">Memory (RAM)</text>
        <rect className="s-ink" x="60" y="50" width="160" height="116" rx="6" />
        <rect className="s-orange" x="68" y={58 + 100 * (1 - s.ram / 100)} width="144" height={s.ram} />
        <text className={`s-text ${s.ram > 40 ? 's-on-orange' : 's-on-ink'}`} x="140" y="126">{s.ram ? 'Data ready' : 'Empty'}</text>
        <text className="s-text" x="460" y="38">Root volume (disk)</text>
        <rect className="s-steel" x="380" y="50" width="160" height="116" rx="6" />
        {s.disk && <rect className="s-orange" x="388" y="110" width="144" height="48" rx="3" />}
        <text className="s-text s-on-paper" x="460" y="86">Files</text>
        {s.disk && <text className="s-text s-on-orange" x="460" y="140">Saved memory</text>}
        {way === 'hibernate' && (i === 1 || i === 2) && <path className="s-arrow on" d={i === 1 ? 'M236 108h126m-14-10l14 10-14 10' : 'M362 108H236m14-10l-14 10 14 10'} />}
      </svg>
      <p className={`result ${last ? (way === 'stop' ? 'bad' : 'ok') : ''}`} aria-live="polite"><b>{s.t}. </b>{s.text}</p>
      <div className="row-buttons">
        <button type="button" disabled={i === 0} onClick={() => setI(i - 1)}>Back</button>
        <button type="button" className="primary" onClick={() => (last ? (setWay(way === 'stop' ? 'hibernate' : 'stop'), setI(0)) : setI(i + 1))}>{last ? (way === 'stop' ? 'Now hibernate' : 'Now just stop') : 'Next'}</button>
      </div>
      <p className="note">Sample times. The real time depends on the application and the amount of memory.</p>
    </>
  )
}
