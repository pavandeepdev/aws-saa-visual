/** Rules behind the interactive visuals. Kept free of React so they can be tested. */

/** CPU per minute for one hour. Two short peaks. Sample data. */
export const CPU = Array.from({ length: 60 }, (_, i) => (i === 22 || i === 23 ? 96 : i === 47 ? 92 : 34 + Math.round(Math.sin(i / 6) * 9 + Math.sin(i * 2.1) * 4)))
export function perPeriod(values: number[], size: number, stat: 'avg' | 'max') {
  return Array.from({ length: Math.ceil(values.length / size) }, (_, i) => {
    const part = values.slice(i * size, (i + 1) * size)
    return stat === 'max' ? Math.max(...part) : part.reduce((a, b) => a + b, 0) / part.length
  })
}

export type Agent = 'none' | 'logs' | 'unified'
export const SIGNALS: { name: string; needs: 'nothing' | 'agent' | 'any-agent' }[] = [
  { name: 'CPU use', needs: 'nothing' }, { name: 'Network traffic', needs: 'nothing' }, { name: 'Status checks', needs: 'nothing' },
  { name: 'Memory (RAM)', needs: 'agent' }, { name: 'Free disk space', needs: 'agent' }, { name: 'Processes', needs: 'agent' },
  { name: 'Log files', needs: 'any-agent' },
]
export function seen(needs: (typeof SIGNALS)[number]['needs'], agent: Agent, role: boolean) {
  if (needs === 'nothing') return true
  if (!role) return false
  return needs === 'agent' ? agent === 'unified' : agent !== 'none'
}

export type AlarmState = 'OK' | 'ALARM' | 'INSUFFICIENT_DATA'
/** M of the last N periods must be above the line. */
export function alarmStates(values: (number | null)[], line: number, m: number, n: number): AlarmState[] {
  return values.map((_, i) => {
    const last = values.slice(Math.max(0, i - n + 1), i + 1).filter((v): v is number => v !== null)
    if (!last.length || (i < n - 1 && last.filter((v) => v > line).length < m)) return last.length ? 'OK' : 'INSUFFICIENT_DATA'
    return last.filter((v) => v > line).length >= m ? 'ALARM' : 'OK'
  })
}
export const composite = (a: boolean, b: boolean, how: 'and' | 'or') => (how === 'and' ? a && b : a || b)

export interface Happening { source: string; detail: string; what: string }
export const HAPPENINGS: Happening[] = [
  { source: 'ec2', detail: 'stopped', what: 'EC2 instance stopped' },
  { source: 'ec2', detail: 'running', what: 'EC2 instance started' },
  { source: 's3', detail: 'created', what: 'File arrived in S3' },
  { source: 'signin', detail: 'root', what: 'Root user signed in' },
  { source: 'codebuild', detail: 'failed', what: 'Build failed' },
]
export const matches = (h: Happening, source: string, detail: string) => (source === 'any' || h.source === source) && (detail === 'any' || h.detail === detail)

/** Where can an event of this age still be found? */
export function whereFound(days: number, kind: 'management' | 'data', trail: boolean) {
  const history = kind === 'management' && days <= 90
  return { history, bucket: trail, any: history || trail }
}

/** A security group over six days. Port 22 open to the world breaks the rule. */
export const TIMELINE = [
  { day: 'Mon', change: 'Created', who: 'Ana', open: ['443'] },
  { day: 'Tue', change: 'No change', who: '', open: ['443'] },
  { day: 'Wed', change: 'Port 22 opened to 0.0.0.0/0', who: 'Ben', open: ['443', '22'] },
  { day: 'Thu', change: 'No change', who: '', open: ['443', '22'] },
  { day: 'Fri', change: 'Port 22 closed', who: 'Repair robot', open: ['443'] },
]
export const compliant = (open: string[]) => !open.includes('22')
