import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Sorter } from '../../../engine/kit/index.ts'
import { VEHICLES } from '../art.tsx'
import { FAMILIES, SIZES, specs, type Family, type Size } from '../logic.ts'

type State = 'none' | 'running' | 'stopped' | 'gone'
const STATES: Record<State, { title: string; text: string; compute: string; disk: string; data: string }> = {
  none: { title: 'Not ordered yet', text: 'Fill in the form and launch.', compute: 'No', disk: 'No', data: 'None' },
  running: { title: 'Running', text: 'The server works, and the meter is on.', compute: 'Yes', disk: 'Yes', data: 'Safe' },
  stopped: { title: 'Stopped', text: 'The server is parked. Its disk stays in the locker, and the locker costs money.', compute: 'No', disk: 'Yes', data: 'Safe' },
  gone: { title: 'Terminated', text: 'The server is deleted, and by default its main disk too. There is no way back.', compute: 'No', disk: 'No', data: 'Lost' },
}

/** Start, stop and terminate one server and see what is billed. */
export function Lifecycle() {
  const [state, setState] = useState<State>('none')
  const s = STATES[state]
  const on = state === 'running'
  return (
    <>
      <p className="try">Launch a server, stop it, start it again. Terminate it last. Watch what you pay for.</p>
      <svg className="role-art" viewBox="0 0 600 190" role="img" aria-label={`${s.title}. ${s.text}`}>
        <rect className="s-room" x="8" y="8" width="584" height="174" rx="8" />
        <g className={state === 'none' || state === 'gone' ? 'dim' : undefined}>
          <rect className="s-steel" x="90" y="26" width="120" height="112" rx="6" />
          {[36, 60, 84, 108].map((y, i) => (
            <g key={y}><rect className="s-ink" x="100" y={y} width="100" height="19" /><circle className={on ? 's-orange' : 's-steel'} cx={188 - (i % 2) * 14} cy={y + 9.5} r="4" /></g>
          ))}
        </g>
        <text className="s-text" x="150" y="166">Server</text>
        <path className={`s-arrow${on ? ' on' : ''}`} d="M222 84h146" />
        <g className={state === 'none' || state === 'gone' ? 'dim' : undefined}>
          <rect className="s-wood" x="380" y="26" width="120" height="112" rx="6" />
          <rect className="s-orange" x="390" y="36" width="100" height="92" rx="4" />
          <circle className="s-paper" cx="440" cy="78" r="28" /><circle className="s-ink" cx="440" cy="78" r="7" />
        </g>
        <text className="s-text" x="440" y="166">Disk (EBS)</text>
        {state === 'gone' && <path className="s-red" d="M96 40l12-12 42 42 42-42 12 12-42 42 42 42-12 12-42-42-42 42-12-12 42-42zM386 40l12-12 42 42 42-42 12 12-42 42 42 42-12 12-42-42-42 42-12-12 42-42z" />}
      </svg>
      <div className="readout">
        <div><b>{s.compute}</b> pay for computing</div>
        <div><b>{s.disk}</b> pay for the disk</div>
        <div><b>{s.data}</b> your data</div>
      </div>
      <p className={`result ${state === 'gone' ? 'bad' : state === 'none' ? '' : 'ok'}`} aria-live="polite"><b>{s.title}. </b>{s.text}</p>
      <div className="row-buttons">
        <button type="button" className="primary" disabled={on} onClick={() => setState('running')}>{state === 'stopped' ? 'Start again' : 'Launch'}</button>
        <button type="button" disabled={!on} onClick={() => setState('stopped')}>Stop</button>
        <button type="button" disabled={!on && state !== 'stopped'} onClick={() => setState('gone')}>Terminate</button>
      </div>
    </>
  )
}

/** Build an instance name and see what it buys. */
export function NumberPlate() {
  const [family, setFamily] = useState<Family>('m')
  const [size, setSize] = useState<Size>('2xlarge')
  const [chip, setChip] = useState<'old' | 'now'>('old')
  const f = FAMILIES[family]
  const { cpu, memory } = specs(family, size)
  const Vehicle = VEHICLES[f.vehicle]
  const scale = { large: 0.8, xlarge: 1.15, '2xlarge': 1.5, '4xlarge': 1.85 }[size]
  return (
    <>
      <p className="try">Build a number plate. The picture and the numbers follow.</p>
      <Choice label="Family (first letter)" value={family} onChange={setFamily} options={(Object.keys(FAMILIES) as Family[]).map((k) => ({ value: k, label: `${k.toUpperCase()}: ${FAMILIES[k].name.split(' ')[0]}` }))} />
      <Choice label="Generation" value={chip} onChange={setChip} options={[{ value: 'old', label: f.old }, { value: 'now', label: f.now }]} />
      <Choice label="Size (last part)" value={size} onChange={setSize} options={SIZES.map((s) => ({ value: s, label: s }))} />
      <svg className="role-art" viewBox="0 0 600 180" role="img" aria-label={`${f[chip]}.${size}, ${f.name}`}>
        <rect className="s-ground" y="140" width="600" height="40" />
        <Vehicle x={150 - 58 * scale} y={152} size={scale} />
        <rect className="s-paper s-edge" x="330" y="44" width="240" height="66" rx="8" />
        <rect className="s-shirt" x="331" y="45" width="26" height="64" />
        <text className="s-text s-on-paper" x="464" y="87" style={{ fontSize: 29 }}>{f[chip]}.{size}</text>
      </svg>
      <div className="readout" aria-live="polite">
        <div><b>{cpu}</b> virtual CPUs</div>
        <div><b>{memory}</b> GiB of memory</div>
        <div><b>1 : {f.perCpu}</b> CPU to memory</div>
      </div>
      <p className="result ok"><b>{f.name}. </b>{f.use}. Each size step doubles CPU and memory.{chip === 'now' && ' A higher number is a newer generation. The g means an AWS Graviton chip, which often costs less for the same work.'}</p>
    </>
  )
}

const JOBS = [
  { name: 'Small company website', does: 'a bit of everything', bin: 'm', why: 'Nothing stands out, so take the balanced van.' },
  { name: 'Video conversion', does: 'the processor is busy all night', bin: 'c', why: 'The processor is the limit.' },
  { name: 'Cache with 300 GB in memory', does: 'must answer in a blink', bin: 'r', why: 'Every item needs a seat in memory.' },
  { name: 'Data warehouse on local disks', does: 'reads long files from start to end', bin: 'i', why: 'High sequential reading on local storage is the classic truck job.' },
  { name: 'Game server', does: 'calculates every move of the players', bin: 'c', why: 'Dedicated game servers are a typical compute optimized case.' },
  { name: 'Real-time analysis of large data', does: 'holds the whole data set in memory', bin: 'r', why: 'The words "in memory" decide it.' },
  { name: 'Code repository', does: 'light, mixed work for a team', bin: 'm', why: 'Balanced and modest.' },
  { name: 'Distributed file system', does: 'constant heavy disk traffic', bin: 'i', why: 'Fast local disks matter most.' },
]
export function LoadTheVehicle() {
  return <Sorter try="Each job needs a vehicle. Which one?" items={JOBS} bins={[
    { id: 'm', label: 'Van', hint: 'General purpose (T, M)' },
    { id: 'c', label: 'Racing car', hint: 'Compute (C)' },
    { id: 'r', label: 'Bus', hint: 'Memory (R, X)' },
    { id: 'i', label: 'Truck', hint: 'Storage (I, D, H)' },
  ]} />
}

type Entry = { what: string; ran: boolean; text: string }
/** Which events run the first-start script? */
export function FirstStart() {
  const [log, setLog] = useState<Entry[]>([{ what: 'Launch', ran: true, text: 'First start. The script installs the updates and the web server.' }])
  const [edited, setEdited] = useState(false)
  const add = (what: string, ran: boolean, text: string) => setLog([...log, { what, ran, text }].slice(-5))
  const last = log[log.length - 1]
  return (
    <>
      <p className="try">Guess first: which of these buttons runs the setup script again?</p>
      <pre className="stmt">{'#!/bin/bash\nyum update -y\nyum install -y httpd\n'}{edited && 'yum install -y php   # added later\n'}{'systemctl start httpd'}</pre>
      <div className="row-buttons">
        <button type="button" onClick={() => add('Reboot', false, 'The same server restarts. The script stays silent.')}>Reboot</button>
        <button type="button" onClick={() => add('Stop and start', false, 'It is still the same instance, so this is not a first start.')}>Stop and start</button>
        <button type="button" onClick={() => { setEdited(true); add('Edit script, start', false, 'The new line is saved, but nothing runs it. PHP is missing. This is the exam trap.') }}>Edit the script and start</button>
        <button type="button" onClick={() => add('New instance', true, edited ? 'A new server, a new first start. This one gets PHP too.' : 'A new server, so the script runs once on it.')}>Launch a new instance</button>
      </div>
      <ul className="regions">
        {log.map((e, i) => (
          <li key={i} style={{ opacity: i === log.length - 1 ? 1 : 0.6 }}><b>{e.what}</b><span className="rule-why">{e.ran ? 'Script runs' : 'Script does not run'}</span></li>
        ))}
      </ul>
      <p className={`result ${last.ran ? 'ok' : 'bad'}`} aria-live="polite"><b>{last.what}. </b>{last.text}</p>
    </>
  )
}
