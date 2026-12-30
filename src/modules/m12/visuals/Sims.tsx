import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { dayCost, fits, pack, ROOM, SERVER_GB, type Duty } from '../logic.ts'

const COLORS = ['#1f6fae', '#b04600', '#0b6b4f', '#6b3fa0']
const tile = (bg: string) => ({ background: bg, color: '#fff', borderRadius: 4, fontWeight: 700, fontSize: 14, display: 'grid', placeItems: 'center', minHeight: 44, padding: '4px 6px' } as const)

export function ImageLab() {
  const [code, setCode] = useState(1)
  const [image, setImage] = useState<number | null>(null)
  const [running, setRunning] = useState<number[]>([])
  const stale = image !== null && image < code
  const old = running.some((v) => v < code)
  return (
    <>
      <p className="try">Build an image, start some containers, then change the code. What do the running boxes show?</p>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(min(100%, 132px), 1fr))', gap: 10 }}>
        <div className="group" style={{ border: '2px solid var(--ink)', background: 'var(--panel)' }}><b>Dockerfile and code</b><span style={tile(COLORS[(code - 1) % 4])}>Version {code}</span></div>
        <div className="group" style={{ border: '2px solid var(--ink)', background: 'var(--panel)' }}><b>Image</b>{image ? <span style={tile(COLORS[(image - 1) % 4])}>Version {image}</span> : <span>Not built yet</span>}</div>
        <div className="group" style={{ border: '2px solid var(--ink)', background: 'var(--panel)' }}>
          <b>Running containers</b>
          <span style={{ display: 'flex', flexWrap: 'wrap', gap: 4 }}>{running.length ? running.map((v, i) => <span key={i} style={{ ...tile(COLORS[(v - 1) % 4]), minWidth: 36, minHeight: 34 }}>v{v}</span>) : 'None'}</span>
        </div>
      </div>
      <div className="row-buttons">
        <button type="button" onClick={() => setImage(code)}>Build the image</button>
        <button type="button" disabled={!image || running.length >= 6} onClick={() => setRunning([...running, image!])}>Start a container</button>
        <button type="button" onClick={() => setCode(code + 1)}>Change the code</button>
        <button type="button" disabled={!running.length || !image} onClick={() => setRunning(running.map(() => image!))}>Replace all containers</button>
      </div>
      <p className={`result ${old ? 'bad' : running.length ? 'ok' : ''}`} aria-live="polite">
        {!image
          ? <><b>There is no blueprint yet. </b>Without an image, no container can start.</>
          : stale
            ? <><b>The image is old. </b>New code does not change an image. Build it again.</>
            : old
              ? <><b>The image is new, but some boxes are old. </b>A running container never updates itself. Replace it.</>
              : running.length
                ? <><b>{running.length} equal {running.length === 1 ? 'box' : 'boxes'} from one image. </b>Each has the same program and the same libraries.</>
                : <><b>The image is ready. </b>It does nothing until you start a container from it.</>}
      </p>
    </>
  )
}

export function VmVsBox() {
  const [kind, setKind] = useState<'vm' | 'container'>('vm')
  const [n, setN] = useState(6)
  const max = fits(kind)
  const inside = Math.min(n, max)
  const os = kind === 'vm' ? inside * 3 : 3
  return (
    <>
      <p className="try">One server with {SERVER_GB} GB of memory. How many programs fit?</p>
      <Choice label="Pack each program in" value={kind} onChange={setKind} options={[{ value: 'vm', label: 'A virtual machine' }, { value: 'container', label: 'A container' }]} />
      <label className="slider"><span>You want to run {n} programs</span><input type="range" min="1" max="30" value={n} onChange={(e) => setN(Number(e.target.value))} /></label>
      <div style={{ border: '3px solid var(--ink)', borderRadius: 8, padding: 8, background: 'var(--panel)', display: 'grid', gridTemplateColumns: 'repeat(8, minmax(0,1fr))', gap: 4 }} role="img" aria-label={`${inside} programs fit, ${os} GB used by operating systems`}>
        {Array.from({ length: SERVER_GB }, (_, i) => {
          const osCell = kind === 'vm' ? i % 4 !== 0 && i < inside * 4 : i >= SERVER_GB - 3
          const app = kind === 'vm' ? i % 4 === 0 && i < inside * 4 : i < inside
          return <span key={i} style={{ height: 28, borderRadius: 3, background: app ? '#ff7a1a' : osCell ? '#5c6d80' : 'none', border: app || osCell ? 0 : '1.5px dashed var(--line)', marginRight: kind === 'vm' && i % 4 === 3 ? 6 : 0 }} />
        })}
      </div>
      <p className="note">Each square is 1 GB. Orange: a program. Grey: an operating system. Sample sizes.</p>
      <p className={`result ${n > max ? 'bad' : 'ok'}`} aria-live="polite">
        <b>{inside} of {n} programs run. </b>
        {kind === 'vm' ? `${os} GB go to ${inside} separate operating systems.` : 'All containers share one operating system, so only 3 GB go to it.'}
        {n > max && ' The rest needs another server.'}
      </p>
    </>
  )
}

export function KeepCount() {
  const [mode, setMode] = useState<'service' | 'task'>('service')
  const [want, setWant] = useState(3)
  const [alive, setAlive] = useState([1, 2, 3])
  const [next, setNext] = useState(4)
  const [note, setNote] = useState('')
  const start = (m: 'service' | 'task', count: number) => { setMode(m); setWant(count); setAlive(Array.from({ length: count }, (_, i) => i + 1)); setNext(count + 1); setNote('') }
  const crash = (id: number) => {
    const rest = alive.filter((a) => a !== id)
    if (mode === 'service') {
      setAlive([...rest, next]); setNext(next + 1)
      setNote(`Task ${id} crashed. The service counted ${rest.length}, wanted ${want}, and started task ${next}.`)
    } else {
      setAlive(rest); setNote(`Task ${id} crashed. Nobody replaces a task that was started alone.`)
    }
  }
  return (
    <>
      <p className="try">Select a box to crash it. Then try the same without a service.</p>
      <Choice label="Tasks were started" value={mode} onChange={(m) => start(m, want)} options={[{ value: 'service', label: 'By an ECS service' }, { value: 'task', label: 'One by one' }]} />
      <label className="slider"><span>{mode === 'service' ? 'Desired count' : 'Tasks started'}: {want}</span><input type="range" min="1" max="8" value={want} onChange={(e) => start(mode, Number(e.target.value))} /></label>
      <div className="region">
        <p className="region-name">ECS cluster</p>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0,1fr))', gap: 8, minHeight: 124, alignContent: 'start' }}>
          {alive.map((id) => <button key={id} type="button" onClick={() => crash(id)} aria-label={`Crash task ${id}`} style={{ background: '#ff7a1a', color: '#10223a', borderWidth: '3px 1.5px', borderColor: '#10223a', padding: '14px 4px' }}>Task {id}</button>)}
        </div>
      </div>
      <p className={`result ${alive.length === want ? 'ok' : 'bad'}`} aria-live="polite"><b>{alive.length} of {want} running. </b>{note || 'Nothing has crashed yet.'}</p>
      <div className="row-buttons"><button type="button" onClick={() => start(mode, want)}>Start again</button></div>
    </>
  )
}

function Ship({ load, i }: { load: number; i: number }) {
  return (
    <svg viewBox="0 0 150 92" style={{ width: '100%', maxWidth: 170 }} role="img" aria-label={`Instance ${i + 1} carries ${load} of ${ROOM} tasks`}>
      <rect className="s-paper s-edge" x="8" y="26" width="24" height="36" /><rect className="s-window" x="13" y="32" width="14" height="9" />
      {Array.from({ length: ROOM }, (_, k) => {
        const [x, y] = [38 + (k % 2) * 50, 40 - Math.floor(k / 2) * 24]
        return k < load ? <g key={k}><rect className="s-orange s-edge" x={x} y={y} width="47" height="22" /><path className="s-shade" d={`M${x + 8} ${y + 3}h4v16h-4zM${x + 21} ${y + 3}h4v16h-4zM${x + 34} ${y + 3}h4v16h-4z`} /></g>
          : <rect key={k} className="s-group" x={x} y={y} width="47" height="22" />
      })}
      <path className="s-road" d="M2 62h146l-14 26H16z" /><text className="s-text s-small s-on-ink" x="75" y="81">EC2 {i + 1}</text>
    </svg>
  )
}

export function PackLab() {
  const [tasks, setTasks] = useState(6)
  const [ships, setShips] = useState(2)
  const [provider, setProvider] = useState(false)
  const p = pack(tasks, ships, ROOM, provider)
  const idle = p.hosts.length * ROOM - (tasks - p.pending)
  return (
    <>
      <p className="try">The service wants more and more tasks. Find the moment when boxes stay on the quay.</p>
      <label className="slider"><span>Tasks wanted by Service Auto Scaling: {tasks}</span><input type="range" min="1" max="20" value={tasks} onChange={(e) => setTasks(Number(e.target.value))} /></label>
      <label className="check"><input type="checkbox" checked={provider} onChange={(e) => setProvider(e.target.checked)} /> A capacity provider adds and removes instances</label>
      {!provider && <label className="slider"><span>EC2 instances, set by hand: {ships}</span><input type="range" min="1" max="5" value={ships} onChange={(e) => setShips(Number(e.target.value))} /></label>}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(96px, 1fr))', gap: 10 }}>{p.hosts.map((h, i) => <Ship key={i} load={h} i={i} />)}</div>
      <div className="readout">
        <div><b>{tasks - p.pending}</b> tasks running</div>
        <div className="k-short"><b>{p.pending}</b> pending, no room</div>
        <div className="k-idle"><b>{idle}</b> places paid but empty</div>
      </div>
      <p className={`result ${p.pending ? 'bad' : 'ok'}`} aria-live="polite">
        {p.pending
          ? <><b>{p.pending} {p.pending === 1 ? 'task waits' : 'tasks wait'} on the quay. </b>Service Auto Scaling only adds boxes. Something must add ships.</>
          : provider
            ? <><b>Everything fits. </b>The capacity provider keeps as many instances as the tasks need.</>
            : <><b>Everything fits. </b>{idle > 3 ? 'But at least one ship could go home.' : 'For now. Raise the number of tasks.'}</>}
      </p>
      <p className="note">Sample: {ROOM} tasks fit on one instance. New instances take some minutes to arrive.</p>
    </>
  )
}

const money = (v: number) => `$${v.toFixed(2)}`
export function PriceLab() {
  const [tasks, setTasks] = useState(4)
  const [hours, setHours] = useState(6)
  const c = dayCost(tasks, hours)
  const rows = [
    { name: 'Fargate', v: c.fargate, note: `${tasks} tasks for ${hours} hours` },
    { name: 'EC2 On-Demand', v: c.ec2, note: `${c.instances} ${c.instances === 1 ? 'instance' : 'instances'} for 24 hours` },
    { name: 'EC2 Reserved', v: c.reserved, note: 'Same instances, with a one-year promise' },
  ]
  const best = rows.reduce((a, b) => (b.v < a.v ? b : a))
  const max = Math.max(...rows.map((r) => r.v))
  return (
    <>
      <p className="try">Your ships lie in the harbour all day. The Fargate meter runs only while boxes work.</p>
      <label className="slider"><span>Tasks: {tasks}</span><input type="range" min="1" max="16" value={tasks} onChange={(e) => setTasks(Number(e.target.value))} /></label>
      <label className="slider"><span>Hours of work a day: {hours}</span><input type="range" min="1" max="24" value={hours} onChange={(e) => setHours(Number(e.target.value))} /></label>
      <ul className="hbars" aria-live="polite">
        {rows.map((r) => <li key={r.name}><span><b>{r.name}</b> {money(r.v)} a day{r === best ? ', cheapest' : ''}</span><div className="track"><div style={{ width: `${(r.v / max) * 100}%`, background: r === best ? '#ff7a1a' : undefined }} /></div><small>{r.note}</small></li>)}
      </ul>
      <p className="result ok" aria-live="polite"><b>{best.name} wins. </b>{best.name === 'Fargate' ? 'Few hours or half-empty ships: pay for the box.' : 'Full ships, all day, for a year: owning pays off, if you accept the work.'}</p>
      <p className="note">Sample prices close to N. Virginia. A task has 0.5 vCPU and 1 GB, and {ROOM} fit on one instance.</p>
    </>
  )
}

const WORK: Record<'ecs' | 'eks', { modes: { id: string; label: string; say: string }[]; rows: { job: string; who: Duty[] }[] }> = {
  ecs: {
    modes: [
      { id: '0', label: 'EC2', say: 'Full control, and the full list of chores.' },
      { id: '1', label: 'Fargate', say: 'Only your program is left. No GPU and no host access.' },
    ],
    rows: [
      { job: 'Run the ECS manager', who: ['aws', 'aws'] },
      { job: 'Choose the instance type', who: ['you', 'none'] },
      { job: 'Patch the operating system', who: ['you', 'aws'] },
      { job: 'Add servers when full', who: ['you', 'none'] },
      { job: 'Write the task definition', who: ['you', 'you'] },
      { job: 'Set the task role', who: ['you', 'you'] },
    ],
  },
  eks: {
    modes: [
      { id: '0', label: 'Self-managed nodes', say: 'Most freedom, most work. Use it for special setups.' },
      { id: '1', label: 'Managed node group', say: 'AWS creates and updates the EC2 nodes. You say when.' },
      { id: '2', label: 'Fargate', say: 'No nodes. Storage means EFS, and there are no GPUs.' },
    ],
    rows: [
      { job: 'Run the Kubernetes control plane', who: ['aws', 'aws', 'aws'] },
      { job: 'Create nodes and register them', who: ['you', 'aws', 'none'] },
      { job: 'Set up the Auto Scaling group', who: ['you', 'aws', 'none'] },
      { job: 'Start node updates', who: ['you', 'you', 'none'] },
      { job: 'Choose instance type and Spot', who: ['you', 'you', 'none'] },
      { job: 'Write the pod files', who: ['you', 'you', 'you'] },
    ],
  },
}
function Duties({ kind, hint }: { kind: 'ecs' | 'eks'; hint: string }) {
  const { modes, rows } = WORK[kind]
  const [m, setM] = useState('0')
  const i = Number(m)
  const mine = rows.filter((r) => r.who[i] === 'you').length
  return (
    <>
      <p className="try">{hint}</p>
      <Choice label="Containers run on" value={m} onChange={setM} options={modes.map((x) => ({ value: x.id, label: x.label }))} />
      <ul style={{ listStyle: 'none', display: 'grid', gap: 6 }} aria-live="polite">
        {rows.map((r) => {
          const w = r.who[i]
          return (
            <li key={r.job} style={{ display: 'grid', gridTemplateColumns: 'minmax(0,1fr) 128px', gap: 8, alignItems: 'center', background: 'var(--panel)', borderRadius: 6, padding: '8px 12px', opacity: w === 'none' ? 0.7 : 1 }}>
              <span style={{ textDecoration: w === 'none' ? 'line-through' : undefined }}>{r.job}</span>
              <b style={{ background: w === 'you' ? '#ff7a1a' : w === 'aws' ? '#1f6fae' : 'none', color: w === 'you' ? '#10223a' : w === 'aws' ? '#fff' : 'inherit', borderRadius: 4, textAlign: 'center', padding: '4px 6px', fontSize: 14 }}>{w === 'you' ? 'You' : w === 'aws' ? 'AWS' : 'Not needed'}</b>
            </li>
          )
        })}
      </ul>
      <p className="result ok" aria-live="polite"><b>{mine} {mine === 1 ? 'job' : 'jobs'} for you. </b>{modes[i].say}</p>
    </>
  )
}
export const EcsDuties = () => <Duties kind="ecs" hint="Who does the work? Switch the launch type and watch your list shrink." />
export const EksDuties = () => <Duties kind="eks" hint="Three kinds of nodes. Compare who has to do what." />

export function TankLab() {
  const [disk, setDisk] = useState<'own' | 'efs'>('own')
  const [files, setFiles] = useState<{ by: string; n: number }[]>([])
  const [count, setCount] = useState(1)
  const [last, setLast] = useState('Write a file with each task, then stop one of them.')
  const [lost, setLost] = useState(false)
  const TASKS = [{ id: 'A', az: 'AZ a' }, { id: 'B', az: 'AZ b' }]
  const reset = (d: 'own' | 'efs') => { setDisk(d); setFiles([]); setCount(1); setLost(false); setLast('Write a file with each task, then stop one of them.') }
  const sees = (id: string) => files.filter((f) => disk === 'efs' || f.by === id)
  return (
    <>
      <p className="try">Two copies of one task save files. What does each one see, and what survives?</p>
      <Choice label="Files are written to" value={disk} onChange={reset} options={[{ value: 'own', label: 'The task\'s own disk' }, { value: 'efs', label: 'Amazon EFS' }]} />
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0,1fr))', gap: 12 }}>
        {TASKS.map((t) => (
          <div key={t.id} className="group" style={{ border: '3px solid #ff7a1a', background: 'var(--panel)' }}>
            <b>Task {t.id} in {t.az}</b>
            <span style={{ minHeight: 44, display: 'flex', flexWrap: 'wrap', gap: 4, alignContent: 'start' }}>
              {sees(t.id).length ? sees(t.id).map((f) => <span key={f.n} style={{ background: f.by === 'A' ? '#1f6fae' : '#0b6b4f', color: '#fff', borderRadius: 3, padding: '2px 6px', fontWeight: 600 }}>{f.n}.txt</span>) : 'Sees no files'}
            </span>
            <button type="button" disabled={count > 8} onClick={() => { setFiles([...files, { by: t.id, n: count }]); setCount(count + 1); setLost(false); setLast(`Task ${t.id} wrote ${count}.txt. ${disk === 'efs' ? 'Both tasks see it.' : 'Only this task sees it.'}`) }}>Write a file</button>
            <button type="button" onClick={() => {
              const mine = files.filter((f) => f.by === t.id).length
              if (disk === 'own') { setFiles(files.filter((f) => f.by !== t.id)); setLost(mine > 0); setLast(mine ? `Task ${t.id} stopped and its ${mine === 1 ? 'file is' : `${mine} files are`} gone. The replacement starts empty.` : `Task ${t.id} stopped. It had no files.`) }
              else { setLost(false); setLast(`Task ${t.id} stopped. The replacement mounts EFS and sees all ${files.length} ${files.length === 1 ? 'file' : 'files'}.`) }
            }}>Stop and replace</button>
          </div>
        ))}
      </div>
      <p className={`result ${lost ? 'bad' : disk === 'efs' ? 'ok' : ''}`} aria-live="polite"><b>{lost ? 'Data lost. ' : disk === 'efs' ? 'One tank for all. ' : 'Two separate disks. '}</b>{last}</p>
    </>
  )
}
