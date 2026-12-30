import assert from 'node:assert/strict'
import { test } from 'node:test'
import { blocks, cacheRun, canDelete, cheapest, intoAurora, lineDays, needsSct, oneServer, priceRun, queueRun, saves, SEES, TARGETS, timeline } from './logic.ts'

test('timeline: loss runs back to the last copy, downtime runs forward', () => {
  assert.deepEqual(timeline(6, 16, 3), { lastCopy: 12, lost: 4, back: 19 })
  assert.deepEqual(timeline(1, 16, 1), { lastCopy: 16, lost: 0, back: 17 })
})

test('strategies: the cheapest one that keeps both promises', () => {
  assert.equal(cheapest(24 * 60, 24 * 60)?.id, 'backup')
  assert.equal(cheapest(60, 24 * 60)?.id, 'pilot')
  assert.equal(cheapest(60, 15)?.id, 'warm')
  assert.equal(cheapest(1, 60)?.id, 'pilot')
  assert.equal(cheapest(1, 15)?.id, 'warm')
  assert.equal(cheapest(0, 24 * 60)?.id, 'hot')
  assert.equal(cheapest(0, 1)?.id, 'hot')
})

test('data transfer: the classic 200 TB example', () => {
  assert.equal(Math.round(lineDays(200, 100)), 185)
  assert.equal(Math.round(lineDays(200, 1000) * 10), 185)
})

test('vault lock: nobody passes compliance after the grace time', () => {
  assert.equal(canDelete('compliance', 'root', true).ok, false)
  assert.equal(canDelete('compliance', 'root', false).ok, true)
  assert.equal(canDelete('governance', 'admin', true).ok, true)
  assert.equal(canDelete('governance', 'user', true).ok, false)
})

test('backup copies: each incident needs its own kind of distance', () => {
  assert.equal(saves(['local'], 'mistake').ok, true)
  assert.equal(saves(['local', 'account'], 'region').ok, false)
  assert.equal(saves(['local', 'region'], 'hacked').ok, false)
  assert.equal(saves(['local', 'lock'], 'hacked').ok, true)
  assert.equal(saves(['lock'], 'hacked').ok, false)
})

test('blocking an address: the tool must see the real address', () => {
  assert.equal(blocks('cf', 'nacl').ok, false)
  assert.equal(blocks('cf', 'waf').ok, true)
  assert.equal(blocks('nlb', 'waf').ok, false)
  assert.equal(blocks('alb', 'software').ok, false)
  for (const d of ['ec2', 'alb', 'nlb', 'cf'] as const) assert.equal(blocks(d, 'sg').ok, false)
})

test('queue: a FIFO queue without a tray is stuck, a tray frees it', () => {
  assert.deepEqual(queueRun(true, false, 10).done, [1])
  assert.deepEqual(queueRun(true, true, 10), { waiting: [], done: [1, 3, 4, 5], tray: [2], tries: 3 })
  assert.deepEqual(queueRun(false, false, 5).done, [1, 3, 4, 5])
  assert.deepEqual(queueRun(false, false, 20).waiting, [2])
})

test('engines: only the engine decides about SCT, not RDS or Aurora', () => {
  for (const t of TARGETS) assert.equal(needsSct(t.engine, t.engine), false)
  assert.equal(needsSct('oracle', 'postgres'), true)
  assert.equal(needsSct('mysql', 'postgres'), true)
})

test('into Aurora: a snapshot misses later changes, a replica catches up', () => {
  assert.equal(intoAurora('snapshot', 10, true).ready, false)
  assert.equal(intoAurora('snapshot', 45, false).lost, 45)
  assert.deepEqual([intoAurora('snapshot', 45, true).lost, intoAurora('snapshot', 45, true).offline], [0, 45])
  assert.equal(intoAurora('replica', 25, false).lost, 15)
  assert.deepEqual([intoAurora('replica', 45, true).lost, intoAurora('replica', 45, true).offline], [0, 1])
  for (const m of [20, 30, 40, 60]) assert.equal(intoAurora('replica', m, false).rds - intoAurora('replica', m, false).lag, intoAurora('replica', m, false).aurora)
})

test('blocking an address: a network ACL works exactly where it sees the visitor', () => {
  for (const d of ['ec2', 'alb', 'nlb', 'cf'] as const) {
    assert.equal(blocks(d, 'nacl').ok, SEES[d].nacl === 'visitor')
    assert.equal(blocks(d, 'software').ok, SEES[d].ec2 === 'visitor')
  }
})

test('cache: every layer takes load from the database', () => {
  assert.equal(cacheRun([]).db, 1000)
  assert.equal(cacheRun(['edge']).db, 100)
  assert.ok(cacheRun(['edge', 'memory']).db < cacheRun(['edge']).db)
  assert.ok(cacheRun(['edge']).ms < cacheRun(['memory']).ms)
})

test('cache: the old price stays until the copy expires or is cleared', () => {
  assert.deepEqual(priceRun(20, 25, false), { times: [0, 20, 40], until: 40, old: 15 })
  assert.equal(priceRun(20, 40, false).old, 0)
  assert.equal(priceRun(60, 25, false).old, 35)
  assert.deepEqual(priceRun(20, 25, true), { times: [0, 20, 25, 45], until: 25, old: 0 })
})

test('one server: recovery keeps everything but cannot leave its zone', () => {
  assert.equal(oneServer('recovery', 'zone').works, false)
  assert.deepEqual(oneServer('recovery', 'host').kept, ['id', 'private', 'elastic', 'disk'])
  assert.deepEqual(oneServer('group', 'zone').kept, ['elastic'])
  assert.ok(oneServer('disk', 'zone').kept.includes('disk'))
  assert.equal(oneServer('spare', 'zone').servers, 2)
})
