import { useState } from 'react'
import { Choice } from '../../../engine/kit/index.ts'
import { anomalies, forecast, overBudget, SPEND, usual, weekHours } from '../logic.ts'

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
type Tool = 'explorer' | 'budgets' | 'anomaly'
const money = (n: number) => `$${n.toLocaleString('en')}`

/** One bill, three tools: look ahead, draw a line, notice the odd month. */
export function SpendChart() {
  const [tool, setTool] = useState<Tool>('explorer')
  const [ahead, setAhead] = useState(6)
  const [limit, setLimit] = useState(1050)
  const next = tool === 'explorer' ? forecast(ahead) : []
  const all = [...SPEND, ...next]
  const step = 560 / all.length
  const y = (v: number) => 210 - (v / 1800) * 190
  const over = overBudget(limit)
  const odd = anomalies()
  const bad = tool === 'budgets' ? over : tool === 'anomaly' ? odd : []
  return (
    <>
      <p className="try">The same bill, seen by three tools.</p>
      <Choice label="Tool" value={tool} onChange={setTool} options={[{ value: 'explorer', label: 'Cost Explorer' }, { value: 'budgets', label: 'AWS Budgets' }, { value: 'anomaly', label: 'Anomaly Detection' }]} />
      {tool === 'explorer' && <label className="slider"><span>Look {ahead} months ahead</span><input id="cost-ahead" type="range" min="0" max="18" value={ahead} onChange={(e) => setAhead(Number(e.target.value))} /></label>}
      {tool === 'budgets' && <label className="slider"><span>Your limit: {money(limit)} a month</span><input id="cost-limit" type="range" min="800" max="1700" step="50" value={limit} onChange={(e) => setLimit(Number(e.target.value))} /></label>}
      <svg className="flow" viewBox="0 0 600 240" role="img" aria-label={`Costs per month${bad.length ? `, marked: ${bad.map((i) => MONTHS[i]).join(', ')}` : ''}`}>
        {all.map((v, i) => {
          const future = i >= SPEND.length
          return (
            <g key={i}>
              <rect x={22 + i * step} y={y(v)} width={step - 5} height={210 - y(v)} rx="2" fill={future ? 'none' : bad.includes(i) ? '#e2483a' : '#1f6fae'} stroke={future ? 'var(--orange-text)' : 'none'} strokeWidth="2.5" strokeDasharray="5 3" />
              {!future && <text className="s-text" x={22 + i * step + (step - 5) / 2} y="232" style={{ fontSize: 21 }}>{MONTHS[i][0]}</text>}
            </g>
          )
        })}
        {next.length > 5 && <text className="s-text" x={22 + (SPEND.length + next.length / 2) * step} y="232" style={{ fontSize: 21 }}>Forecast</text>}
        {tool === 'budgets' && <path d={`M16 ${y(limit)}h568`} stroke="#e2483a" strokeWidth="4" />}
        {tool === 'anomaly' && SPEND.map((_, i) => i > 0 && <path key={i} d={`M${20 + i * step} ${y(usual(i))}h${step - 1}`} stroke="var(--orange-text)" strokeWidth="4" />)}
      </svg>
      <p className={`result ${bad.length ? 'bad' : ''}`} aria-live="polite">
        {tool === 'explorer' && <><b>{ahead ? `About ${money(next[ahead - 1])} in the last month of the forecast. ` : 'Twelve months at a glance. '}</b>Cost Explorer looks up to 18 months ahead. It sends no warning.</>}
        {tool === 'budgets' && <><b>{over.length ? `${over.length} ${over.length === 1 ? 'warning' : 'warnings'}: ${over.map((i) => MONTHS[i]).join(', ')}. ` : 'No warning. '}</b>{over.length > 1 ? 'Budgets knows only your line. Normal growth sets it off too.' : over.length ? 'The line is right for this year. Next year you must move it.' : 'The line is so high that even August passes unseen.'}</>}
        {tool === 'anomaly' && <><b>One strange month: August. </b>{money(SPEND[7])} instead of about {money(usual(7))}. Likely cause: EC2 in the account "test". You typed in no limit. The orange lines are what the tool learned to expect.</>}
      </p>
      <p className="note">Sample bill in dollars.</p>
    </>
  )
}

const DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']

/** The light switch in the office: a week of 168 hours. */
export function NightSwitch() {
  const [start, setStart] = useState(6)
  const [end, setEnd] = useState(22)
  const [days, setDays] = useState<'5' | '7'>('7')
  const { on, saved } = weekHours(start, end, Number(days))
  return (
    <>
      <p className="try">Set the switch for ten test servers. Yellow hours cost money, dark hours do not.</p>
      <label className="slider"><span>On at {start}:00</span><input id="sched-start" type="range" min="0" max="12" value={start} onChange={(e) => setStart(Number(e.target.value))} /></label>
      <label className="slider"><span>Off at {end}:00</span><input id="sched-end" type="range" min="13" max="24" value={end} onChange={(e) => setEnd(Number(e.target.value))} /></label>
      <Choice label="Days" value={days} onChange={setDays} options={[{ value: '5', label: 'Monday to Friday' }, { value: '7', label: 'Every day' }]} />
      <svg className="flow" viewBox="0 0 600 196" role="img" aria-label={`${on} of 168 hours are on`}>
        {DAYS.map((d, r) => (
          <g key={d}>
            <text className="s-text" x="24" y={20 + r * 24} style={{ fontSize: 20 }}>{d}</text>
            {Array.from({ length: 24 }, (_, h) => <rect key={h} x={52 + h * 22.5} y={r * 24 + 3} width="20" height="21" rx="2" fill={r < Number(days) && h >= start && h < end ? '#ffc84a' : '#10223a'} stroke="#7990a6" strokeWidth="1" />)}
          </g>
        ))}
        {[0, 6, 12, 18].map((h) => <text key={h} className="s-text" x={62 + h * 22.5} y="191" style={{ fontSize: 20 }}>{h}</text>)}
      </svg>
      <div className="readout">
        <div><b>{on}</b>of 168 hours on</div>
        <div><b>{saved}%</b>less to pay</div>
        <div><b>${Math.round((on * 52 * 10 * 0.1) / 12)}</b>instead of $728 a month</div>
      </div>
      <p className="note">Sample price of $0.10 an hour for a server. Disks still cost money while a server is stopped.</p>
    </>
  )
}
