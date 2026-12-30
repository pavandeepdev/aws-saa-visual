import { useState } from 'react'
import { Flow, RuleOut } from '../../../engine/kit/index.ts'
import { Car, Locker } from '../art.tsx'
import { survives, type Event } from '../logic.ts'

/** How much software is already in the image? */
export function BakeTheImage() {
  const [baked, setBaked] = useState(0)
  const install = Math.round(14 * (1 - baked / 100))
  const total = 1 + install
  const cars = Math.floor(15 / total)
  return (
    <>
      <p className="try">Visitors are waiting and you need new servers. Move more of the software into the AMI.</p>
      <label className="slider"><span>{baked} percent of the software is already in the AMI</span><input id="baked" type="range" min="0" max="100" step="10" value={baked} onChange={(e) => setBaked(Number(e.target.value))} /></label>
      <ul className="hbars" aria-live="polite">
        <li><span><b>Boot</b> 1 minute</span><div className="track"><div style={{ width: `${(1 / 15) * 100}%` }} /></div></li>
        <li><span><b>User data installs the rest</b> {install} minutes</span><div className="track"><div style={{ width: `${(install / 15) * 100}%`, background: 'var(--orange)' }} /></div></li>
      </ul>
      <svg className="role-art" viewBox="0 0 600 84" role="img" aria-label={`${cars} servers ready`}>
        <rect className="s-road" width="600" height="84" rx="8" />
        {Array.from({ length: 15 }, (_, i) => <g key={i} className={i < cars ? undefined : 'dim'}><Car x={8 + (i % 8) * 74} y={38 + Math.floor(i / 8) * 40} size={0.6} tone={i < cars ? 's-orange' : 's-steel'} /></g>)}
      </svg>
      <div className="readout">
        <div><b>{total} min</b> until a server is ready</div>
        <div><b>{cars}</b> made one after another in 15 minutes</div>
        <div><b>{baked === 100 ? 'None' : baked >= 80 ? 'Little' : 'Much'}</b> work at first start</div>
      </div>
      <p className={`result ${baked < 50 ? 'bad' : 'ok'}`}>{baked < 50 ? <><b>Slow start. </b>Every new server installs the same software again.</> : baked < 100 ? <><b>Good mix. </b>Big stable parts in the image, small fresh settings in user data.</> : <><b>Fastest start. </b>But each small change now needs a new image. Many teams stop at 90 percent.</>}</p>
      <p className="note">Sample times.</p>
    </>
  )
}

export function CopyTheMould() {
  return <Flow try="You prepared one server by hand. Turn it into many, here and in another Region." choose="Launch in" modes={[
    { label: 'The same Region', nodes: [
      { id: 's', at: [0, 0.5], label: 'Your server', icon: 'server' }, { id: 'ami', at: [1.4, 0.5], label: 'AMI\nami-111', icon: 'box' },
      { id: 'a', at: [3, 0], label: 'AZ a', icon: 'server' }, { id: 'b', at: [3, 1.1], label: 'AZ b', icon: 'server' },
    ], edges: [['s>ami'], ['ami>a'], ['ami>b']], groups: [{ label: 'eu-west-1', box: [0, -0.4, 4, 2.6] }], steps: [
      { text: 'Install and configure one server. Stop it, so that all data is on the disk.', on: ['s'] },
      { text: 'Create an AMI. AWS takes snapshots of the disks and stores them with the image.', on: ['s', 'ami', 's>ami'] },
      { text: 'Launch as many copies as you want, in any AZ of this Region.', on: ['ami', 'a', 'b', 'ami>a', 'ami>b'], tone: 'ok' },
    ] },
    { label: 'Another Region', nodes: [
      { id: 'ami', at: [0.2, 0.5], label: 'AMI\nami-111', icon: 'box' }, { id: 'copy', at: [1.7, 0.5], label: 'Copy\nami-999', icon: 'box' }, { id: 'x', at: [3, 0.5], label: 'New server', icon: 'server' },
    ], edges: [['ami>copy'], ['copy>x']], groups: [{ label: 'eu-west-1', box: [0, -0.4, 1.35, 2.1] }, { label: 'us-east-1', box: [1.4, -0.4, 2.6, 2.1] }], steps: [
      { text: 'You start a server in us-east-1 with ami-111. It fails. This image exists only in eu-west-1.', on: ['ami'], off: ['x'], tone: 'bad' },
      { text: 'Copy the AMI to us-east-1. The copy gets a new ID there.', on: ['ami', 'copy', 'ami>copy'] },
      { text: 'Launch from ami-999. Templates in this Region must use the new ID.', on: ['copy', 'x', 'copy>x'], tone: 'ok' },
    ] },
  ]} />
}

const EVENTS: { id: Event; label: string; text: string }[] = [
  { id: 'reboot', label: 'Reboot', text: 'The server stays on the same machine. All disks keep their data. Only the memory is emptied.' },
  { id: 'stop', label: 'Stop and start', text: 'The server usually returns on another machine. The boot of the old car is gone. The lockers are untouched.' },
  { id: 'terminate', label: 'Terminate', text: 'The server is deleted. The root locker goes with it by default, the extra locker stays.' },
  { id: 'hardware', label: 'Hardware fails', text: 'The machine and its built-in disk are broken. EBS stands elsewhere and survives.' },
]
/** Three disks, four events. */
export function WhatIsLeft() {
  const [event, setEvent] = useState<Event | null>(null)
  const [keep, setKeep] = useState(false)
  const s = event ? survives(event, keep) : { boot: true, root: true, data: true }
  const lost = !s.boot || !s.root
  const items = [
    { id: 'boot', name: 'Instance store', where: 'in the car', ok: s.boot },
    { id: 'root', name: 'EBS root volume', where: 'locker 1', ok: s.root },
    { id: 'data', name: 'EBS data volume', where: 'locker 2', ok: s.data },
  ]
  return (
    <>
      <p className="try">One server, three disks. Guess what is left, then press.</p>
      <div className="row-buttons">
        {EVENTS.map((e) => <button key={e.id} type="button" aria-pressed={event === e.id} onClick={() => setEvent(e.id)}>{e.label}</button>)}
      </div>
      <label className="check"><input id="keep-root" type="checkbox" checked={keep} onChange={(e) => setKeep(e.target.checked)} /> Delete on termination is turned off for the root volume</label>
      <svg className="role-art" viewBox="0 0 600 170" role="img" aria-label={items.map((i) => `${i.name}: ${i.ok ? 'kept' : 'lost'}`).join(', ')}>
        <rect className="s-room" x="8" y="6" width="584" height="158" rx="8" />
        <g className={event === 'terminate' || event === 'hardware' ? 'dim' : undefined}><Car x={60} y={150} size={1.35} tone={event === 'hardware' ? 's-steel' : 's-shirt'} boot={s.boot} /></g>
        <g className={s.root ? undefined : 'dim'}><Locker x={350} y={40} w={80} h={104} className="s-orange" /></g>
        <Locker x={460} y={40} w={80} h={104} className="s-orange" />
        <text className="s-text s-small" x="390" y="32">Root</text><text className="s-text s-small" x="500" y="32">Data</text>
        {!s.root && <path className="s-red" d="M362 62l9-9 19 19 19-19 9 9-19 19 19 19-9 9-19-19-19 19-9-9 19-19z" />}
        {event !== 'terminate' && <path className="s-arrow on" d="M222 112h112" />}
      </svg>
      <ul className="regions" aria-live="polite">
        {items.map((i) => <li key={i.id} className={i.ok ? '' : 'out'}><b>{i.name}</b><span className="rule-why">{event ? (i.ok ? 'Data is still there' : 'Data is lost') : `Holds data, ${i.where}`}</span></li>)}
      </ul>
      <p className={`result ${lost ? 'bad' : 'ok'}`}>{event ? <><b>{EVENTS.find((e) => e.id === event)!.label}. </b>{event === 'terminate' && keep ? 'The server is deleted, but you told AWS to keep the root volume. Both lockers stay and cost money.' : EVENTS.find((e) => e.id === event)!.text}</> : 'Everything is fine so far.'}</p>
    </>
  )
}

export function WhichStorage() {
  return <RuleOut try="Four places for data. Add the demands of the question one by one." needs={[
    { id: 'keep', label: 'Must survive a stop' },
    { id: 'share', label: 'Many servers, several AZs' },
    { id: 'fast', label: 'Millions of IOPS' },
    { id: 'win', label: 'Windows servers' },
    { id: 'cheap', label: 'One server, lowest cost' },
  ]} options={[
    { name: 'Instance store', note: 'Built into the machine, fastest', fails: { keep: 'a stop erases it', share: 'only its own server sees it' } },
    { name: 'EBS', note: 'Persistent disk in one AZ', fails: { share: 'locked to one AZ', fast: 'one volume ends at 256,000 IOPS' } },
    { name: 'EFS', note: 'Shared Linux folder in all AZs', fails: { fast: 'the network adds delay', win: 'NFS for Linux only', cheap: 'about 3 times the price of gp2 per GB' } },
    { name: 'FSx for Windows', note: 'Shared Windows folder. More in module 10', fails: { fast: 'the network adds delay', cheap: 'a whole file server for one machine' } },
  ]} />
}
