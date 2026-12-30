import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bill, capacity, connections, downloads, find, gate, kitchen, onlyToday, opens, rescue, setups, TICKETS, TRAFFIC, verdict, workflow } from './logic.ts'

test('the free tier covers a million short requests', () => {
  const b = bill(1_000_000, 200, 128)
  assert.equal(b.gbSeconds, 25_000)
  assert.equal(b.lambda, 0)
})

test('400,000 GB-seconds are 3.2 million seconds at 128 MB', () => {
  assert.equal(bill(3_200_000, 1000, 128).gbSeconds, 400_000)
  assert.ok(Math.abs(bill(1_000_000, 460, 1024).forTime - 1) < 1e-9, '60,000 GB-seconds above the free tier cost one dollar')
})

test('Lambda wins for rare work, a server wins for work all day', () => {
  const rare = bill(100_000, 500, 512)
  assert.ok(rare.lambda < rare.server)
  const busy = bill(100_000_000, 200, 512)
  assert.ok(busy.lambda > busy.server)
})

const small = { minutes: 1, memory: 1, disk: 0.5, code: 50, image: false }
test('jobs at the limit fit, jobs above it do not', () => {
  assert.equal(verdict({ ...small, minutes: 15, memory: 10, disk: 10, code: 250 }), 'lambda')
  assert.equal(verdict({ ...small, minutes: 60 }), 'fargate')
  assert.equal(verdict({ ...small, memory: 16 }), 'fargate')
  assert.equal(verdict({ ...small, code: 3000 }), 'image')
  assert.equal(verdict({ ...small, code: 3000, image: true }), 'lambda')
  assert.equal(verdict({ ...small, code: 3000, minutes: 60 }), 'fargate')
})
test('15 to 30 minutes: out in the exam, with a remark that AWS allows it today', () => {
  for (const minutes of [20, 30]) {
    assert.equal(verdict({ ...small, minutes }), 'fargate')
    assert.ok(onlyToday({ ...small, minutes }))
  }
  assert.ok(!onlyToday({ ...small, minutes: 15 }), 'fits anyway')
  assert.ok(!onlyToday({ ...small, minutes: 31 }), 'too long today as well')
  assert.ok(!onlyToday({ ...small, minutes: 20, memory: 16 }), 'another limit is broken too')
})

test('without a reservation, a wave also hits the payment function', () => {
  const r = kitchen(1000, 2, 'none')
  assert.equal(r.wave, 2000)
  assert.equal(r.run + r.pay, 1000)
  assert.ok(r.payRefused > 0)
  assert.equal(kitchen(300, 2, 'none').payRefused, 0)
})
test('both reservations protect payments, and never more than 1,000 run', () => {
  assert.deepEqual([kitchen(1000, 2, 'guard').run, kitchen(1000, 2, 'guard').payRefused], [900, 0])
  assert.deepEqual([kitchen(1000, 2, 'cap').run, kitchen(1000, 2, 'cap').payRefused], [600, 0])
  assert.equal(kitchen(1000, 2, 'cap').free, 300)
})

test('cold starts: provisioned covers its number, extra guests still wait', () => {
  assert.deepEqual(setups('none', 2, 0), [4, 4])
  assert.deepEqual(setups('provisioned', 5, 0), [0, 0, 0, 4, 4])
  assert.deepEqual(setups('snapstart', 2, 0), [0.4, 0.4])
  assert.deepEqual(setups('none', 3, 2), [0, 0, 4])
})

test('CloudFront takes the load from the servers', () => {
  assert.equal(downloads(1000, false).servers, 10)
  assert.deepEqual(downloads(1000, true), { origin: 20, edge: 980, servers: 1 })
})

test('the proxy keeps connections below the limit', () => {
  assert.equal(connections(300, false).refused, 200)
  assert.deepEqual(connections(300, true), { open: 20, refused: 0 })
})

test('workflow: retry, catch and approval', () => {
  assert.equal(workflow({ trouble: 'once', amount: 100, approved: true }).end, 'shipped')
  const broken = workflow({ trouble: 'always', amount: 9000, approved: true })
  assert.equal(broken.end, 'cancelled')
  assert.equal(broken.path.boss, undefined, 'nobody asks the manager after a failed payment')
  assert.equal(workflow({ trouble: 'none', amount: 5000, approved: false }).end, 'shipped')
  assert.equal(workflow({ trouble: 'none', amount: 5001, approved: false }).end, 'cancelled')
})

test('a key reads only what it needs, a scan reads the whole table', () => {
  assert.deepEqual([find('item').reads, find('customer').reads], [1, 3])
  assert.equal(find('late').reads, TICKETS.length)
  assert.equal(find('index').reads, find('late').hits)
  assert.ok(find('late').hits > 0 && find('late').hits < 6)
})

test('capacity: on-demand never refuses, and is cheap only for wild traffic', () => {
  for (const t of Object.keys(TRAFFIC) as (keyof typeof TRAFFIC)[]) assert.equal(capacity(t, 'demand').refused, 0)
  assert.ok(capacity('steady', 'fixed').cost < capacity('steady', 'demand').cost)
  assert.ok(capacity('wild', 'demand').cost < capacity('wild', 'fixed', 100).cost)
  assert.ok(capacity('wild', 'auto').refused > 0, 'auto scaling is too slow for a sudden jump')
  assert.equal(capacity('daily', 'auto').refused, 0)
})

test('point-in-time recovery reaches back 35 days, then only a backup helps', () => {
  assert.deepEqual(rescue(35, { pitr: true, backup: true }), { by: 'pitr', lost: 0, from: 35 })
  assert.deepEqual(rescue(36, { pitr: true, backup: true }), { by: 'backup', lost: 4, from: 40 })
  assert.equal(rescue(36, { pitr: true, backup: false }).by, 'none')
  assert.equal(rescue(5, { pitr: false, backup: true }).lost, 5)
})

test('API Gateway: every request ends in exactly one place', () => {
  const g = gate(2000, { limit: 1000, login: true, cache: true })
  assert.deepEqual(g, { throttled: 1000, rejected: 100, cached: 720, lambda: 180 })
  assert.equal(gate(2000, { limit: 10_000, login: false, cache: false }).lambda, 2000)
})

test('a key opens only its own folder', () => {
  assert.ok(opens('ana', 'ana/photo.jpg') && opens('guest', 'menu.pdf'))
  assert.ok(!opens('ana', 'ben/photo.jpg') && !opens('guest', 'ana/photo.jpg'))
})
