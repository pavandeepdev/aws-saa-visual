import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Bars, Chooser, Flow, RuleOut, Sorter } from '../../../engine/kit/index.ts'
import { Locker, Padlock } from '../art.tsx'
import { bestVolume, canShare, fits, SHELF_PRICE, shelfAfter } from '../logic.ts'

type Spot = 'a1' | 'a2' | 'b1'
const SPOTS: Record<Spot, { label: string; x: number }> = { a1: { label: 'Server 1', x: 160 }, a2: { label: 'Server 2', x: 256 }, b1: { label: 'Server 3', x: 420 } }
/** Plug the cable of one volume into servers in two AZs. */
export function PlugTheCable() {
  const [at, setAt] = useState<Spot | null>(null)
  const [tried, setTried] = useState<Spot | null>(null)
  const plug = (s: Spot) => { setTried(s); if (s !== 'b1') setAt(s) }
  const refused = tried === 'b1'
  return (
    <>
      <p className="try">The orange locker holds your data. Connect it to each server in turn.</p>
      <svg className="role-art" viewBox="0 0 600 230" role="img" aria-label={at ? `Attached to ${SPOTS[at].label}` : 'Not attached'}>
        <rect className="s-room" x="6" y="6" width="340" height="218" rx="8" /><rect className="s-room" x="358" y="6" width="236" height="218" rx="8" />
        <text className="s-text" x="70" y="32">us-east-1a</text><text className="s-text" x="426" y="32">us-east-1b</text>
        {at && <path className="s-cord" style={{ strokeWidth: 6 }} d={`M90 122C140 216 ${SPOTS[at].x + 24} 226 ${SPOTS[at].x + 32} 156`} />}
        {refused && <path style={{ stroke: '#e2483a', strokeWidth: 6, fill: 'none' }} d="M90 116C150 226 270 226 338 200m-9-16l22 26m0-26l-22 26" />}
        <Locker x={34} y={66} w={62} h={80} className="s-orange" />
        <text className="s-text s-small" x="65" y="170">Volume</text>
        {(Object.keys(SPOTS) as Spot[]).map((s) => (
          <g key={s}>
            <rect className={at === s ? 's-orange' : 's-steel'} x={SPOTS[s].x} y="66" width="64" height="86" rx="5" />
            {[74, 94, 114, 134].map((y) => <rect key={y} className="s-ink" x={SPOTS[s].x + 6} y={y} width="52" height="13" />)}
            <text className="s-text s-small" x={SPOTS[s].x + 32} y="56">{SPOTS[s].label}</text>
          </g>
        ))}
      </svg>
      <div className="row-buttons">
        {(Object.keys(SPOTS) as Spot[]).map((s) => <button key={s} type="button" aria-pressed={at === s} onClick={() => plug(s)}>Attach to {SPOTS[s].label.toLowerCase()}</button>)}
        <button type="button" disabled={!at} onClick={() => { setAt(null); setTried(null) }}>Detach</button>
      </div>
      <p className={`result ${refused ? 'bad' : at ? 'ok' : ''}`} aria-live="polite">
        {refused ? <><b>Not possible. </b>The volume stands in us-east-1a, server 3 in us-east-1b. Take a snapshot and create a new volume there.</>
          : at ? <><b>Attached to {SPOTS[at].label.toLowerCase()}. </b>The data came along. It was detached from any other server first, because a normal volume has one cable.</>
            : 'The volume exists without a server. It keeps its data, and you keep paying for its full size.'}
      </p>
    </>
  )
}

export function WhoseStorage() {
  return <Sorter try="Locker, hall or boot? Put each sentence where it belongs." items={[
    { name: 'Its data is gone after a stop', bin: 'store', why: 'The boot leaves with the car.' },
    { name: 'You order 500 GB and pay for 500 GB', does: 'even if it is almost empty', bin: 'ebs', why: 'EBS bills the size you ordered. EFS bills what you store.' },
    { name: 'Three AZs open the same folder', bin: 'efs', why: 'Only EFS has a door in every AZ.' },
    { name: 'Snapshots are its backup', bin: 'ebs', why: 'Snapshots belong to EBS. EFS uses AWS Backup.' },
    { name: 'No size to choose, it grows by itself', bin: 'efs', why: 'EFS follows the amount you store.' },
    { name: 'The disk inside the machine itself', does: 'fastest of all', bin: 'store', why: 'No network lies in between.' },
    { name: 'Moves from server to server in one AZ', bin: 'ebs', why: 'Detach the cable, attach it to the next server.' },
    { name: 'Does not work with Windows', bin: 'efs', why: 'EFS uses NFS for Linux. For Windows, choose FSx.' },
  ]} bins={[{ id: 'ebs', label: 'EBS', hint: 'locker' }, { id: 'efs', label: 'EFS', hint: 'shared hall' }, { id: 'store', label: 'Instance store', hint: 'boot of the car' }]} />
}

export function PhotoTrip() {
  return <Flow try="Move 50 GB to another place. Try each target." choose="Target" modes={[
    { label: 'Another AZ', nodes: [
      { id: 'v', at: [0, 0.4], label: 'Volume', icon: 'disk' }, { id: 's', at: [1.5, 0.4], label: 'Snapshot', icon: 'camerafilm' }, { id: 'n', at: [3, 0.4], label: 'New volume', icon: 'disk' },
    ], edges: [['v>s', 'photo'], ['s>n', 'rebuild']], groups: [{ label: 'AZ a', box: [0, -0.2, 1, 1.75] }, { label: 'AZ b', box: [3, -0.2, 1, 1.75] }], steps: [
      { text: 'The volume cannot leave AZ a. Take a snapshot. Detaching first is recommended, but not required.', on: ['v', 's', 'v>s'] },
      { text: 'The snapshot belongs to the whole Region, not to one AZ.', on: ['s'] },
      { text: 'Create a volume from it in AZ b and attach it to a server there.', on: ['s', 'n', 's>n'], tone: 'ok' },
    ] },
    { label: 'Another Region', nodes: [
      { id: 'v', at: [0, 0.4], label: 'Volume', icon: 'disk' }, { id: 's', at: [1, 0.4], label: 'Snapshot', icon: 'camerafilm' }, { id: 'c', at: [2.05, 0.4], label: 'Copy', icon: 'camerafilm' }, { id: 'n', at: [3, 0.4], label: 'New volume', icon: 'disk' },
    ], edges: [['v>s'], ['s>c'], ['c>n']], groups: [{ label: 'Ireland', box: [0, -0.2, 1.95, 1.75] }, { label: 'Virginia', box: [2.0, -0.2, 2, 1.75] }], steps: [
      { text: 'Take a snapshot in Ireland.', on: ['v', 's', 'v>s'] },
      { text: 'Copy the snapshot to Virginia. A snapshot never crosses a Region by itself.', on: ['s', 'c', 's>c'] },
      { text: 'Create the volume in any AZ of Virginia. This is also a simple disaster recovery plan.', on: ['c', 'n', 'c>n'], tone: 'ok' },
    ] },
  ]} />
}

export function SnapshotExtras() {
  return <RuleOut try="Three extras for snapshots, and the plain one. What does the question need?" needs={[
    { id: 'cheap', label: 'Cheapest for years' },
    { id: 'undo', label: 'Undo a deletion' },
    { id: 'fast', label: 'Full speed at once' },
    { id: 'hour', label: 'Restore within an hour' },
  ]} options={[
    { name: 'Standard snapshot', note: 'Restores at once, slow first reads', fails: { cheap: 'the archive is about 75% cheaper', undo: 'deleted means gone', fast: 'blocks load when first read' } },
    { name: 'Archive tier', note: 'Restore takes 24 to 72 hours', fails: { undo: 'deleted means gone', fast: 'it is the slowest option', hour: 'it needs 1 to 3 days' } },
    { name: 'Recycle Bin', note: 'Holds deleted ones, 1 day to 1 year', fails: { cheap: 'normal storage price', fast: 'it does not speed up volumes' } },
    { name: 'Fast Snapshot Restore', note: 'No slow first reads, high price', fails: { cheap: 'the most expensive option', undo: 'deleted means gone' } },
  ]} />
}

const NAMES = { gp3: 'gp3', gp2: 'gp2', io2: 'io2 Block Express', st1: 'st1', sc1: 'sc1' }
const IOPS_STEPS = [100, 200, 400, 1000, 3000, 6000, 10000, 16000, 40000, 80000, 150000, 256000]
/** Order a volume by size and speed. */
export function OrderAVolume() {
  const [gib, setGib] = useState(200)
  const [i, setI] = useState(5)
  const [boot, setBoot] = useState(false)
  const list = fits(gib, IOPS_STEPS[i], boot)
  const best = bestVolume(list)
  const gp2 = list.find((f) => f.type === 'gp2')!
  return (
    <>
      <p className="try">Order a disk. Find out how large gp2 must be for 6,000 IOPS, and where gp3 ends.</p>
      <label className="slider"><span>Size: {gib.toLocaleString('en')} GiB</span><input id="vol-size" type="range" min="100" max="6000" step="100" value={gib} onChange={(e) => setGib(Number(e.target.value))} /></label>
      <label className="slider"><span>Speed: {IOPS_STEPS[i].toLocaleString('en')} IOPS, all the time</span><input id="vol-iops" type="range" min="0" max={IOPS_STEPS.length - 1} value={i} onChange={(e) => setI(Number(e.target.value))} /></label>
      <label className="check"><input id="vol-boot" type="checkbox" checked={boot} onChange={(e) => setBoot(e.target.checked)} /> The server starts from this disk (boot volume)</label>
      <ul className="regions" aria-live="polite">
        {list.map((f) => <li key={f.type} className={f.type === best ? 'win' : f.ok ? '' : 'out'}><b>{NAMES[f.type]}</b><span className="rule-why">{f.ok ? f.why : `Out: ${f.why}`}</span></li>)}
      </ul>
      <p className={`result ${best ? 'ok' : 'bad'}`}>
        {!best ? <><b>No EBS type can do this at this size. </b>Take a larger io2 volume, or an instance store if the data may be lost.</>
          : best === 'gp3' && IOPS_STEPS[i] > 16000 ? <><b>gp3 today. </b>Until September 2025 gp3 ended at 16,000 IOPS, just like gp2. Older questions expect io2 here.</>
          : best === 'gp3' && !gp2.ok ? <><b>gp3. </b>With gp2 you would pay for empty space to get speed. In an exam story, this is the reason to change to gp3.</>
            : best === 'io2' ? <><b>io2. </b>Sustained speed above the limits of gp3, for critical databases.</>
              : best === 'gp3' ? <><b>gp3. </b>The normal choice, about 20 percent cheaper per GB than gp2.</>
                : <><b>{best}. </b>So few operations fit on a cheap HDD, if the data is read in long streams. For small random reads take gp3.</>}
      </p>
    </>
  )
}

export function DiskNumbers() {
  return <Bars try="Compare the limits. Notice how the winner changes with the question." metrics={[
    { id: 'iops', label: 'IOPS (small reads)', log: true },
    { id: 'mib', label: 'Throughput (long streams)', format: (v) => `${v.toLocaleString('en')} MiB/s` },
    { id: 'price', label: 'Price per GB', format: (v) => `$${v.toFixed(3)}`, note: 'Rough prices per GB and month in N. Virginia, without extra IOPS.' },
  ]} items={[
    { name: 'gp3', values: { iops: 80000, mib: 2000, price: 0.08 }, note: 'Older questions: 16,000 IOPS and 1,000 MiB/s' },
    { name: 'gp2', values: { iops: 16000, mib: 250, price: 0.1 }, note: 'Speed grows with size' },
    { name: 'io1', values: { iops: 64000, mib: 1000, price: 0.125 } },
    { name: 'io2 Block Express', values: { iops: 256000, mib: 4000, price: 0.125 } },
    { name: 'st1', values: { iops: 500, mib: 500, price: 0.045 }, note: 'Few operations, but long streams' },
    { name: 'sc1', values: { iops: 250, mib: 250, price: 0.015 }, note: 'Cheapest' },
  ]} />
}

/** Connect more servers to one volume until something breaks. */
export function ManyCables() {
  const [type, setType] = useState<'gp3' | 'io2'>('gp3')
  const [servers, setServers] = useState(1)
  const [zones, setZones] = useState<'1' | '2'>('1')
  const [fs, setFs] = useState<'normal' | 'cluster'>('normal')
  const problem = canShare({ type, zones: zones === '2' ? 2 : 1, servers, clusterFs: fs === 'cluster' })
  // With two AZs the last server stands in the other one.
  const near = zones === '2' && servers > 1 ? servers - 1 : servers
  const width = zones === '2' ? 420 : 592
  const step = Math.min(120, (width - 24) / near)
  const w = Math.min(24, step - 4)
  return (
    <>
      <p className="try">Connect 4 servers to one volume. Fix the problems one after another.</p>
      <label className="slider"><span>{servers} {servers === 1 ? 'server' : 'servers'}</span><input id="cables" type="range" min="1" max="18" value={servers} onChange={(e) => setServers(Number(e.target.value))} /></label>
      <Choice label="Volume type" value={type} onChange={setType} options={[{ value: 'gp3', label: 'gp3' }, { value: 'io2', label: 'io2' }]} />
      <Choice label="Servers stand in" value={zones} onChange={setZones} options={[{ value: '1', label: 'One AZ' }, { value: '2', label: 'Two AZs' }]} />
      <Choice label="File system" value={fs} onChange={setFs} options={[{ value: 'normal', label: 'XFS or EXT4' }, { value: 'cluster', label: 'Cluster-aware' }]} />
      <svg className="role-art" viewBox="0 0 600 200" role="img" aria-label={problem ?? 'All servers share the volume'}>
        <rect className="s-room" x="4" y="4" width={zones === '2' ? 420 : 592} height="192" rx="8" />
        {zones === '2' && <rect className="s-room" x="434" y="4" width="162" height="192" rx="8" />}
        {Array.from({ length: servers }, (_, k) => {
          const x = k < near ? 4 + width / 2 + (k - (near - 1) / 2) * step - w / 2 : 515 - w / 2
          return (
            <g key={k}>
              <path className="s-cord" style={{ strokeWidth: 4, stroke: problem ? '#e2483a' : undefined }} d={`M300 78C300 116 ${x + w / 2} 100 ${x + w / 2} 140`} />
              <rect className="s-steel" x={x} y="138" width={w} height="44" rx="3" />
              {[144, 156, 168].map((y) => <rect key={y} className="s-ink" x={x + 4} y={y} width={w - 8} height="6" />)}
            </g>
          )
        })}
        <Locker x={270} y={14} w={60} h={66} className={problem ? 's-red' : 's-orange'} />
        <text className="s-text" x="380" y="52">{type}</text>
      </svg>
      <p className={`result ${problem ? 'bad' : 'ok'}`} aria-live="polite">{problem ? <><b>Problem. </b>{problem}</> : servers === 1 ? <><b>Normal use. </b>One volume, one server. Now add more.</> : <><b>It works. </b>{servers} servers in one AZ share one io2 volume, and the file system keeps order.</>}</p>
    </>
  )
}

const MOVES = ['Take a snapshot of the volume', 'Copy the snapshot, with encryption on', 'Create a new volume from the copy', 'Attach the new volume to the server']
const SHUFFLED = [2, 0, 3, 1]
/** Put the four moves in order. */
export function LockTheLocker() {
  const [done, setDone] = useState<number[]>([])
  const [wrong, setWrong] = useState<number | null>(null)
  const press = (m: number) => { if (m === done.length) { setDone([...done, m]); setWrong(null) } else setWrong(m) }
  const n = done.length
  const HINT = ['You need a photo of the data first.', 'The photo exists but is still open. Where does the lock go on?', 'The locked photo is ready. Build something from it.', 'The new locker is full and locked. Now it needs a cable.']
  return (
    <>
      <p className="try">This volume is not encrypted, and there is no switch for it. Press the moves in the right order.</p>
      <svg className="role-art" viewBox="0 0 600 170" role="img" aria-label={`${n} of 4 moves done`}>
        <rect className="s-room" x="4" y="4" width="592" height="162" rx="8" />
        <Locker x={24} y={34} w={76} h={92} /><text className="s-text s-small" x="62" y="152">Open</text>
        {[1, 2, 3].map((s) => {
          const on = n >= s
          const x = 24 + s * 150
          return (
            <g key={s} className={on ? undefined : 'dim'}>
              <path className={`s-arrow${on ? ' on' : ''}`} d={`M${x - 62} 80h48m-12-9l12 9-12 9`} />
              {s < 3 ? <><rect className="s-paper s-edge" x={x} y="30" width="80" height="100" /><rect className="s-window" x={x + 7} y="37" width="66" height="70" /><Locker x={x + 22} y={44} w={36} h={54} /></> : <Locker x={x} y={34} w={76} h={92} className="s-orange" />}
              {s === 2 && <Padlock x={x + 24} y={56} />}
              {s === 3 && <Padlock x={x + 21} y={58} />}
              <text className="s-text s-small" x={x + 39} y="152">{['', 'Snapshot', 'Locked copy', 'Encrypted'][s]}</text>
            </g>
          )
        })}
        {n === 4 && <path className="s-cord" style={{ strokeWidth: 6 }} d="M552 80c20 0 26 30 44 30" />}
      </svg>
      <div className="choice stack">
        {SHUFFLED.map((m) => <button key={m} type="button" disabled={done.includes(m)} onClick={() => press(m)}>{done.includes(m) ? `${m + 1}. ` : ''}{MOVES[m]}</button>)}
      </div>
      <p className={`result ${wrong !== null ? 'bad' : n === 4 ? 'ok' : ''}`} aria-live="polite">{wrong !== null ? <><b>Not yet. </b>{HINT[n]}</> : n === 4 ? <><b>Done. </b>Everything made from this volume is now encrypted too. Delete the old one after a check.</> : HINT[n]}</p>
      {n > 0 && <div className="row-buttons"><button type="button" onClick={() => { setDone([]); setWrong(null) }}>Start again</button></div>}
    </>
  )
}

/** Files grow old in EFS. */
export function OldBoxes() {
  const [days, setDays] = useState(0)
  const [policy, setPolicy] = useState(false)
  const shelf = shelfAfter(days, policy)
  const cost = 1000 * SHELF_PRICE[shelf]
  const shelves = ['Standard', 'Infrequent Access', 'Archive'] as const
  return (
    <>
      <p className="try">1,000 GB of files that nobody opens. Let time pass, first without the policy and then with it.</p>
      <label className="check"><input id="policy" type="checkbox" checked={policy} onChange={(e) => setPolicy(e.target.checked)} /> Lifecycle policy: Infrequent Access after 30 days, Archive after 90</label>
      <label className="slider"><span>Last opened {days} days ago</span><input id="days" type="range" min="0" max="120" step="5" value={days} onChange={(e) => setDays(Number(e.target.value))} /></label>
      <svg className="role-art" viewBox="0 0 600 160" role="img" aria-label={`The files are in ${shelf}`}>
        {shelves.map((s, i) => (
          <g key={s} transform={`translate(${6 + i * 198} 0)`}>
            <rect className="s-room" y="4" width="192" height="152" rx="8" />
            <path className="s-wood" d="M20 116h152v8H20zM20 40h7v84h-7zM165 40h7v84h-7z" />
            {s === shelf && <path className="s-orange" d="M40 72h34v44H40zM80 60h38v56H80zM124 80h32v36h-32z" />}
            <text className="s-text s-small" x="96" y="28">{s}</text>
            <text className="s-text s-small" x="96" y="146">${SHELF_PRICE[s].toFixed(s === 'Standard' ? 2 : 3)} per GB</text>
          </g>
        ))}
      </svg>
      <div className="readout"><div><b>${cost.toFixed(0)}</b> per month now</div><div><b>${(1000 * SHELF_PRICE.Standard).toFixed(0)}</b> without the policy</div><div><b>{Math.round((1 - SHELF_PRICE[shelf] / SHELF_PRICE.Standard) * 100)}%</b> saved</div></div>
      <p className={`result ${policy && shelf !== 'Standard' ? 'ok' : ''}`} aria-live="polite">{!policy ? 'Without a policy the files stay in the most expensive place for ever.' : shelf === 'Standard' ? 'Still fresh. The files stay in Standard.' : <><b>Moved to {shelf}. </b>The path of the files is the same, so programs notice nothing. Reading them now costs a small fee.</>}</p>
      <p className="note">Rough prices in N. Virginia, per GB and month.</p>
    </>
  )
}

export function EfsSettings() {
  return <Chooser try="EFS has only a few settings. Find the right one." start="a" tree={{
    a: { ask: 'What is the question about?', options: [{ label: 'Can these servers use EFS at all?', go: 'os' }, { label: 'How fast must it be?', go: 'load' }, { label: 'Cost and durability', go: 'az' }] },
    os: { ask: 'Which system do the servers run?', options: [{ label: 'Linux', go: 'yes' }, { label: 'Windows', go: 'fsx' }] },
    load: { ask: 'What is the load like?', options: [{ label: 'Unpredictable, with peaks', go: 'elastic' }, { label: 'Known and constant, but few files', go: 'prov' }, { label: 'Grows with the stored data', go: 'burst' }, { label: 'Thousands of parallel readers, delay is fine', go: 'max' }] },
    az: { ask: 'Can the files be made again if an AZ is lost?', options: [{ label: 'Yes, it is a test system', go: 'one' }, { label: 'No, it is production', go: 'reg' }] },
    yes: { answer: 'EFS fits', why: 'Mount it on hundreds of servers in all AZs. Allow NFS (port 2049) in its security group.', clue: 'shared, Linux, POSIX, NFS, WordPress' },
    fsx: { answer: 'FSx for Windows File Server', why: 'EFS speaks NFS, which is for Linux. Windows shares use SMB.', clue: 'Windows, SMB, Active Directory' },
    elastic: { answer: 'Elastic throughput', why: 'It follows the load up and down, and you pay for what you transfer.', clue: 'spiky, unpredictable' },
    prov: { answer: 'Provisioned throughput', why: 'You fix the value, whatever the size of the stored data.', clue: 'high throughput, little data' },
    burst: { answer: 'Bursting throughput', why: '50 MiB/s for each TB, with bursts to 100.', clue: 'throughput scales with storage' },
    max: { answer: 'Max I/O performance mode', why: 'The exam answer for highly parallel big data and media work. Each request takes a little longer. AWS today recommends General Purpose.', clue: 'big data, media processing, highly parallel' },
    one: { answer: 'EFS One Zone', why: 'Everything in one AZ at a lower price.', clue: 'development, can be recreated, lower cost' },
    reg: { answer: 'EFS Regional (Standard)', why: 'Copies in several AZs. Add a lifecycle policy to save money.', clue: 'production, Multi-AZ, durable' },
  }} />
}
