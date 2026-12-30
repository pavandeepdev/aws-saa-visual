import assert from 'node:assert/strict'
import { test } from 'node:test'
import { attempts, backlog, fifoRounds, flush, requestsPerHour, shardsNeeded, spike, survives } from './logic.ts'

test('spike: a queue loses nothing, a direct call loses the overflow', () => {
  assert.deepEqual(spike([10, 50, 10], 20, false), { done: 40, lost: 30, waiting: 0 })
  assert.deepEqual(spike([10, 50, 10], 20, true), { done: 50, lost: 0, waiting: 20 })
})

test('sqs: size and retention limits', () => {
  assert.equal(survives(1024, 4, 4), 'ok')
  assert.equal(survives(1025, 0, 14), 'too-big')
  assert.equal(survives(10, 6, 4), 'expired')
})

test('visibility: enough time means one worker', () => {
  assert.equal(attempts(20, 30, false).length, 1)
})

test('visibility: too little time means a second worker starts at the timeout', () => {
  const a = attempts(50, 30, false)
  assert.equal(a.length, 2)
  assert.equal(a[1].start, 30)
})

test('visibility: after a crash the message returns when the timeout ends, not earlier', () => {
  const a = attempts(20, 120, true)
  assert.equal(a.length, 2)
  assert.equal(a[1].start, 120)
  assert.equal(a[1].late, false)
})

test('polling: waiting longer means fewer requests', () => {
  assert.equal(requestsPerHour(0, 0).total, 3600)
  assert.equal(requestsPerHour(20, 0).total, 180)
  assert.ok(requestsPerHour(20, 10).total < requestsPerHour(5, 10).total)
})

test('backlog: scaling on the queue clears it, CPU and fixed do not', () => {
  assert.equal(backlog('queue').at(-1)!.waiting, 0)
  assert.ok(backlog('fixed').at(-1)!.waiting > 0)
  assert.deepEqual(backlog('cpu'), backlog('fixed'))
})

test('fifo: one group is one at a time, more groups run in parallel, order stays', () => {
  const one = [1, 2, 3].map((n) => ({ group: 'a', n }))
  assert.equal(fifoRounds(one, 3).length, 3)
  const mixed = [{ group: 'a', n: 1 }, { group: 'a', n: 2 }, { group: 'b', n: 1 }]
  assert.deepEqual(fifoRounds(mixed, 3), [[{ group: 'a', n: 1 }, { group: 'b', n: 1 }], [{ group: 'a', n: 2 }]])
})

test('kinesis: the tightest limit decides the shards', () => {
  assert.equal(shardsNeeded(6, 1000, 1, false).shards, 6)
  assert.equal(shardsNeeded(1, 5000, 1, false).reason, 'count')
  assert.equal(shardsNeeded(4, 1000, 4, false).shards, 8)
  assert.equal(shardsNeeded(4, 1000, 4, true).shards, 4)
})

test('firehose: whichever comes first', () => {
  assert.equal(flush(1024, 5, 300).by, 'size')
  assert.deepEqual(flush(1, 5, 300).after, 300)
})
