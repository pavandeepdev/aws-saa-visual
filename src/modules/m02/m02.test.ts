import assert from 'node:assert/strict'
import { test } from 'node:test'
import { allocate, bills, cheapest, knock, meter, POOLS, promise, specs, spotRun, USAGE, type Rule } from './logic.ts'

test('names: size doubles, family sets the memory', () => {
  assert.deepEqual(specs('m', '2xlarge'), { cpu: 8, memory: 32 })
  assert.deepEqual(specs('c', 'large'), { cpu: 2, memory: 4 })
  assert.deepEqual(specs('r', '4xlarge'), { cpu: 16, memory: 128 })
})

test('security group: blocked is a timeout, a dead app is refused', () => {
  const rules: Rule[] = [{ port: 80, from: 'anywhere' }, { port: 22, from: 'office' }]
  assert.equal(knock(rules, { port: 80, from: 'internet' }, true), 'works')
  assert.equal(knock(rules, { port: 22, from: 'internet' }, true), 'timeout')
  assert.equal(knock(rules, { port: 22, from: 'office' }, true), 'works')
  assert.equal(knock(rules, { port: 80, from: 'internet' }, false), 'refused')
  assert.equal(knock([], { port: 80, from: 'internet' }, false), 'timeout')
})

test('deals: the right one wins in the typical exam cases', () => {
  assert.equal(cheapest(bills(24, 36, false)), 'year3')
  assert.equal(cheapest(bills(24, 12, false)), 'year1')
  assert.equal(cheapest(bills(8, 12, false)), 'demand')
  assert.equal(cheapest(bills(24, 2, false)), 'demand')
  assert.equal(cheapest(bills(8, 2, true)), 'spot')
})

test('meter: one minute at least, or whole hours', () => {
  assert.equal(meter(20, 'second'), 60)
  assert.equal(meter(600, 'second'), 600)
  assert.equal(meter(600, 'hour'), 3600)
  assert.equal(meter(3601, 'hour'), 7200)
})

test('savings plan: no promise costs the full price, a huge promise wastes money', () => {
  const none = promise(USAGE, 0)
  assert.equal(none.total, none.without)
  const base = promise(USAGE, 3.5)
  assert.ok(base.total < none.total && base.wasted < 1e-9)
  assert.ok(promise(USAGE, 14).total > none.total)
})

test('spot: price or recall ends the ride', () => {
  assert.equal(spotRun([1, 2, 3, 1], 2, null).ran, 3)
  assert.equal(spotRun([1, 2, 3, 1], 2, null).interruptions, 1)
  assert.equal(spotRun([1, 1, 1, 1], 5, 2).interruptions, 1)
})

test('fleet: every strategy fills the order from the expected pools', () => {
  assert.deepEqual(allocate(POOLS, 'lowestPrice', 12), { a: 12, b: 0, c: 0, d: 0 })
  assert.deepEqual(allocate(POOLS, 'diversified', 12), { a: 3, b: 3, c: 3, d: 3 })
  assert.deepEqual(allocate(POOLS, 'capacityOptimized', 12), { a: 0, b: 0, c: 12, d: 0 })
  assert.deepEqual(allocate(POOLS, 'priceCapacityOptimized', 12), { a: 0, b: 12, c: 0, d: 0 })
})
