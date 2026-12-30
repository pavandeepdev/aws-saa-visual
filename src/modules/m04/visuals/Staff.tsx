import { useState } from 'react'
import { Choice } from '../../../engine/Choice.tsx'
import { Chooser, Flow, Sorter } from '../../../engine/kit/index.ts'
import { Jacket } from '../art.tsx'
import { calm, judge, plan, staff, TODAY, type Policy } from '../logic.ts'

/** One day with a minimum and a maximum. */
export function BusyDay() {
  const [min, setMin] = useState(2)
  const [max, setMax] = useState(8)
  const day = staff(min, max)
  const short = day.filter((s) => s.short > 0).length
  const idle = day.reduce((n, s) => n + s.idle, 0) * 2
  const paid = day.reduce((n, s) => n + s.run, 0) * 2
  return (
    <>
      <p className="try">The group follows the guests, but only between your two limits. Find limits without red.</p>
      <svg className="role-art" viewBox="0 0 600 84" role="img" aria-label={`Minimum ${min}, maximum ${max}`}>
        <path className="s-wood" d="M6 8h588v8H6z" />
        {Array.from({ length: 14 }, (_, i) => <g key={i} opacity={i < max ? 1 : 0.15}><Jacket x={30 + i * 41} y={22} size={0.95} className={i < min ? 's-shirt' : i < max ? 's-orange' : 's-steel'} /></g>)}
      </svg>
      <p className="note">Blue jackets: always here (minimum). Orange: can be called. Grey: not allowed (above the maximum).</p>
      <div className="bars" role="img" aria-label={`${short} busy periods without enough servers`}>
        {day.map((s, i) => (
          <div className="bar" key={i}>
            <div className="bar-short" style={{ height: `${(s.short / 14) * 100}%` }} />
            <div className="bar-idle" style={{ height: `${(s.idle / 14) * 100}%` }} />
            <div className="bar-used" style={{ height: `${((s.run - s.idle) / 14) * 100}%` }} />
            <span>{i % 3 === 0 ? `${i * 2}:00` : ''}</span>
          </div>
        ))}
      </div>
      <p className="note">Blue: working. Striped: running without work. Red: needed, but above the maximum.</p>
      <label className="slider"><span>Minimum: {min}</span><input id="min" type="range" min="1" max="14" value={min} onChange={(e) => { const v = Number(e.target.value); setMin(v); if (v > max) setMax(v) }} /></label>
      <label className="slider"><span>Maximum: {max}</span><input id="max" type="range" min="1" max="14" value={max} onChange={(e) => { const v = Number(e.target.value); setMax(v); if (v < min) setMin(v) }} /></label>
      <div className="readout">
        <div className={short ? 'k-short' : undefined}><b>{short * 2} h</b> with too few servers</div>
        <div className="k-idle"><b>{idle} h</b> of server time wasted</div>
        <div><b>{paid} h</b> of server time paid</div>
      </div>
      <p className={`result ${short ? 'bad' : 'ok'}`} aria-live="polite">
        {short ? <><b>The maximum is too low. </b>CPU is high, the alarm rings, and nothing happens. Look for this in exam stories.</>
          : idle > 60 ? <><b>Safe, but expensive. </b>A high minimum pays for empty tables at night.</>
            : <><b>Good limits. </b>The number of servers follows the guests all day.</>}
      </p>
      <p className="note">Sample day. In a real group the desired capacity moves between the limits, by policy or by hand.</p>
    </>
  )
}

export function ReplaceTheSick() {
  const nodes = [
    { id: 'lb', at: [0, 0.7] as [number, number], label: 'Balancer', icon: 'balancer' },
    { id: 'a', at: [1.05, 0] as [number, number], label: 'Server 1', icon: 'server' },
    { id: 'b', at: [1.05, 1.4] as [number, number], label: 'Server 2', icon: 'server' },
    { id: 'asg', at: [2.1, 0.7] as [number, number], label: 'ASG', icon: 'robot' },
    { id: 'lt', at: [3, 0.7] as [number, number], label: 'Launch\ntemplate', icon: 'file' },
  ]
  const edges: [string, string?][] = [['lb>a'], ['lb>b'], ['asg>a'], ['asg>b'], ['lt>asg']]
  return <Flow try="The program on server 2 crashes, but the machine still runs. Does the Auto Scaling group (ASG) notice?" choose="The group checks" modes={[
    { label: 'EC2 status only (default)', nodes, edges, steps: [
      { text: 'Desired capacity is 2. Both servers work.', on: ['lb', 'a', 'b', 'asg', 'lb>a', 'lb>b'] },
      { text: 'The program on server 2 crashes. The load balancer notices it and sends no more visitors.', on: ['lb', 'a', 'lb>a'], off: ['b', 'lb>b'] },
      { text: 'The group asks EC2: is the machine running? Yes, it is. So the group is satisfied, and server 1 does all the work alone.', on: ['asg', 'asg>a', 'asg>b', 'a'], off: ['b'], tone: 'bad' },
    ] },
    { label: 'ELB health checks on', nodes, edges, steps: [
      { text: 'The same crash. The load balancer marks server 2 as unhealthy.', on: ['lb', 'a', 'lb>a'], off: ['b', 'lb>b'] },
      { text: 'This time the group listens to the load balancer. It terminates server 2.', on: ['asg', 'asg>b'], off: ['b'] },
      { text: 'One server is left, but desired is 2. The group reads the recipe in the launch template.', on: ['asg', 'lt', 'lt>asg', 'a'] },
      { text: 'A new server 2 starts, registers at the load balancer and gets visitors. Nobody was woken up at night.', on: ['lb', 'a', 'b', 'asg', 'lb>a', 'lb>b', 'asg>b'], tone: 'ok' },
    ] },
  ]} />
}

export function RecipeOrRota() {
  return <Sorter try="Two papers hang in the office: the recipe for one server, and the rota for all of them. Where is each thing written?" items={[
    { name: 'Image (AMI) and instance type', bin: 'lt', why: 'Every new server is built from these.' },
    { name: 'Minimum, desired and maximum', bin: 'asg', why: 'The recipe describes one server. How many there are is a matter for the group.' },
    { name: 'User data script', bin: 'lt', why: 'It runs at the first start of every new server.' },
    { name: 'Which subnets and AZs to use', bin: 'asg', why: 'The group spreads the servers over the subnets that you list there.' },
    { name: 'Security groups and IAM role', bin: 'lt', why: 'Every server gets the same rules and the same permissions.' },
    { name: 'The target group of the load balancer', bin: 'asg', why: 'The group registers each new server there and removes it at the end.' },
    { name: 'Size and type of the disks', bin: 'lt', why: 'The EBS volumes are part of each server.' },
    { name: 'When to add a server', does: 'scaling policies', bin: 'asg', why: 'Policies, cooldown and health check type belong to the group.' },
  ]} bins={[{ id: 'lt', label: 'Launch template', hint: 'recipe for one server' }, { id: 'asg', label: 'Auto Scaling group', hint: 'rota for all servers' }]} />
}

const POLICY: Record<Policy, { label: string; says: string }> = {
  fixed: { label: 'No scaling, 6 servers', says: 'Too few at the peaks, too many in the evening.' },
  tracking: { label: 'Target tracking', says: 'It follows every change, also the surprise. But it starts only when the crowd is already there.' },
  scheduled: { label: 'Scheduled', says: 'Ready before 9:00, because you know the time. The surprise at 16:00 is not in the calendar, and quiet hours are paid too.' },
  predictive: { label: 'Predictive', says: 'It has learned the morning peak and is ready for it. It cannot know the surprise. On its own it never removes servers, so the quiet evening is paid too.' },
  both: { label: 'Predictive and tracking', says: 'The forecast handles the habit, tracking handles the surprise. The group takes the larger number of the two.' },
}
/** One day, five ways to plan. */
export function PlanTheDay() {
  const [policy, setPolicy] = useState<Policy>('tracking')
  const run = plan(policy)
  const j = judge(run)
  const x = (i: number) => 28 + i * 35.5
  const y = (n: number) => 206 - n * 14.5
  return (
    <>
      <p className="try">Orange line: servers you have. Bars: servers you need. A red bar means that guests wait. Try all policies.</p>
      <Choice label="Policy" value={policy} onChange={setPolicy} options={(Object.keys(POLICY) as Policy[]).map((k) => ({ value: k, label: POLICY[k].label }))} />
      <svg className="role-art" viewBox="0 0 600 246" role="img" aria-label={`${j.short} hours with too few servers`}>
        <rect className="s-room" x="4" y="4" width="592" height="238" rx="8" />
        {TODAY.map((n, i) => <rect key={i} className={run[i] < n ? 's-red' : 's-shirt'} x={x(i)} y={y(n)} width="28" height={206 - y(n)} />)}
        <path className="s-arrow on" d={`M${x(0) - 4} ${y(run[0])}${run.map((n, i) => `V${y(n)}H${x(i) + 32}`).join('')}`} />
        {TODAY.map((_, i) => i % 3 === 0 && <text key={i} className="s-text s-small" x={x(i) + 14} y="230">{i + 6}:00</text>)}
        <text className="s-text s-small" x={x(4)} y="26">Every day</text>
        <text className="s-text s-small" x={x(11)} y="26">Surprise</text>
      </svg>
      <div className="readout">
        <div className={j.short ? 'k-short' : undefined}><b>{j.short} h</b> guests wait</div>
        <div><b>{j.hours}</b> server hours paid</div>
        <div><b>{TODAY.reduce((a, b) => a + b, 0)}</b> would be perfect</div>
      </div>
      <p className={`result ${j.short > 1 ? 'bad' : 'ok'}`} aria-live="polite"><b>{POLICY[policy].label}. </b>{POLICY[policy].says}</p>
      <p className="note">Sample day. New servers need one hour here, so the delay is easy to see. In reality it is minutes.</p>
    </>
  )
}

export function WhichPolicy() {
  return <Chooser try="Take a question about scaling and walk through it." start="when" tree={{
    when: { ask: 'Does the question tell you when the load comes?', options: [{ label: 'Yes, an exact time or date', go: 'sched' }, { label: 'A pattern that repeats', go: 'lead' }, { label: 'No, it changes at any time', go: 'what' }] },
    lead: { ask: 'Do new servers come too late today?', options: [{ label: 'Yes, they must be ready before', go: 'pred' }, { label: 'No', go: 'what' }] },
    what: { ask: 'What does the question want to control?', options: [{ label: 'Keep a value, such as CPU at 50 percent', go: 'track' }, { label: 'Different steps for different alarms', go: 'step' }, { label: 'Jobs that wait in a queue', go: 'queue' }] },
    sched: { answer: 'Scheduled scaling', why: 'Raise the minimum or desired capacity before the known time, and lower it again after.', clue: 'every Monday at 8:30, end of the month, planned sale' },
    pred: { answer: 'Predictive scaling', why: 'It learns from the history and starts servers in advance. Add target tracking for surprises and for scaling in.', clue: 'recurring daily or weekly cycles, long start time' },
    track: { answer: 'Target tracking', why: 'You give one number. The group makes the alarms. It is the default answer when nothing special is said.', clue: 'maintain, keep at, simplest' },
    step: { answer: 'Step scaling', why: 'The higher the alarm, the more servers are added at once.', clue: 'add 1 above 60 percent, add 3 above 80 percent' },
    queue: { answer: 'Target tracking on messages per instance', why: 'Divide the messages in the queue by the number of servers and publish the result as a custom metric.', clue: 'SQS, workers, backlog, low CPU' },
  }} />
}

/** Cooldown against start time. */
export function EggTimerLab() {
  const [cooldown, setCooldown] = useState(1)
  const [ami, setAmi] = useState<'no' | 'yes'>('no')
  const boot = ami === 'yes' ? 1 : 5
  const r = calm(cooldown, boot)
  const x = (t: number) => 30 + t * 14
  const y = (n: number) => 196 - n * 11
  const over = r.peak > 6
  return (
    <>
      <p className="try">The work needs 6 servers, and 2 are running. The rule adds 2 as long as the CPU is over 65 percent. Set the egg timer.</p>
      <Choice label="A new server needs" value={ami} onChange={setAmi} options={[{ value: 'no', label: '5 minutes, installs at start' }, { value: 'yes', label: '1 minute, ready AMI' }]} />
      <svg className="role-art" viewBox="0 0 600 236" role="img" aria-label={`Peak ${r.peak} servers, ${r.hot} minutes overloaded`}>
        <rect className="s-room" x="4" y="4" width="592" height="228" rx="8" />
        {r.minutes.map((m, t) => (
          <g key={t}>
            <rect className="s-orange" x={x(t)} y={y(m.total)} width="11" height={196 - y(m.total)} opacity="0.55" />
            <rect className={m.hot ? 's-red' : 's-shirt'} x={x(t)} y={y(m.active)} width="11" height={196 - y(m.active)} />
          </g>
        ))}
        <path className="s-line" strokeDasharray="8 6" d={`M26 ${y(6)}H594`} />
        <path className="s-line" strokeDasharray="8 6" d="M432 23h42" /><text className="s-text s-small s-left" x="482" y="29">6 are needed</text>
        {[0, 10, 20, 30].map((t) => <text key={t} className="s-text s-small s-left" x={x(t)} y="220">{t} min</text>)}
      </svg>
      <p className="note">Red: working, overloaded. Blue: working. Pale orange: started, but not ready yet.</p>
      <label className="slider"><span>Cooldown: {cooldown} {cooldown === 1 ? 'minute' : 'minutes'}{cooldown === 5 && ', the default of 300 seconds'}</span><input id="cooldown" type="range" min="1" max="15" value={cooldown} onChange={(e) => setCooldown(Number(e.target.value))} /></label>
      <div className="readout">
        <div className={over ? 'k-short' : undefined}><b>{r.peak}</b> servers at the peak</div>
        <div><b>{r.hot} min</b> overloaded</div>
        <div><b>{r.changes}</b> scaling steps</div>
      </div>
      <p className={`result ${over || r.hot > 14 ? 'bad' : 'ok'}`} aria-live="polite">
        {over ? <><b>Too impatient. </b>The first new servers are not ready, so the group thinks it needs more and more. Later it has to send some home.</>
          : r.hot > 14 ? <><b>Too patient. </b>The right number comes in the end, but guests wait for {r.hot} minutes.</>
            : boot === 1 ? <><b>Quick and calm. </b>A ready AMI lets you use a short cooldown.</>
              : <><b>Calm. </b>The timer is about as long as a server needs to start, so each step sees the effect of the last one.</>}
      </p>
      <p className="note">A simple model of simple scaling. Target tracking and step scaling use the warm-up time for the same purpose.</p>
    </>
  )
}
