import assert from 'node:assert/strict'
import { test } from 'node:test'
import { dayCost, fits, pack } from './logic.ts'

test('more containers than VMs fit on the same server', () => {
  assert.equal(fits('vm'), 8)
  assert.equal(fits('container'), 29)
})

test('without a capacity provider, tasks that do not fit stay pending', () => {
  assert.deepEqual(pack(10, 2, 4, false), { hosts: [4, 4], pending: 2 })
  assert.deepEqual(pack(10, 2, 4, true), { hosts: [4, 4, 2], pending: 0 })
  assert.deepEqual(pack(0, 2, 4, true), { hosts: [0], pending: 0 })
})

test('cost: Fargate wins for a few hours, reserved instances win for a full day', () => {
  const short = dayCost(4, 3)
  assert.ok(short.fargate < short.reserved)
  const full = dayCost(8, 24)
  assert.ok(full.reserved < full.fargate)
})
