/* The rules behind the interactive pictures, kept apart from the drawing so they can be tested. */

// ---------- Virtual machines or containers on one server ----------
export const SERVER_GB = 32
/** Each program needs one GB. A VM also carries an operating system of 3 GB. Containers share one. */
export function fits(kind: 'vm' | 'container') {
  return kind === 'vm' ? Math.floor(SERVER_GB / 4) : SERVER_GB - 3
}

// ---------- Packing tasks onto instances ----------
export interface Packing { hosts: number[]; pending: number }
/** Each instance has room for `room` tasks. With a capacity provider, instances are added until everything fits. */
export function pack(tasks: number, instances: number, room: number, provider: boolean): Packing {
  const n = provider ? Math.max(1, Math.ceil(tasks / room)) : instances
  const hosts = Array.from({ length: n }, (_, i) => Math.max(0, Math.min(room, tasks - i * room)))
  return { hosts, pending: tasks - hosts.reduce((a, b) => a + b, 0) }
}

// ---------- What does it cost? ----------
/** Sample prices in dollars per hour. One task is 0.5 vCPU and 1 GB. */
export const PRICE = { task: 0.025, instance: 0.096, reserved: 0.06 }
export const ROOM = 4
export function dayCost(tasks: number, hours: number) {
  const instances = Math.ceil(tasks / ROOM)
  return {
    instances,
    // Ships stay in the harbour all day. That is the habit this visual wants to show.
    ec2: instances * 24 * PRICE.instance,
    reserved: instances * 24 * PRICE.reserved,
    fargate: tasks * hours * PRICE.task,
  }
}

// ---------- Who does the work? ----------
export type Duty = 'you' | 'aws' | 'none'
