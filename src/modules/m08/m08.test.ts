import assert from 'node:assert/strict'
import { test } from 'node:test'
import { access, bills, cheapest, tier, upload, visible, type Plan } from './logic.ts'

const none = { iam: false, bucket: false, deny: false, blockPublic: false }
test('one account needs one allow, two accounts need both', () => {
  assert.equal(access('colleague', none), 'default-deny')
  assert.equal(access('colleague', { ...none, iam: true }), 'allow')
  assert.equal(access('colleague', { ...none, bucket: true, blockPublic: true }), 'allow')
  assert.equal(access('partner', { ...none, bucket: true }), 'needs-both')
  assert.equal(access('partner', { ...none, bucket: true, iam: true }), 'allow')
})
test('public access needs an open policy and no block, and a deny always wins', () => {
  assert.equal(access('stranger', { ...none, iam: true }), 'default-deny')
  assert.equal(access('stranger', { ...none, bucket: true }), 'allow')
  assert.equal(access('stranger', { ...none, bucket: true, blockPublic: true }), 'blocked')
  assert.equal(access('colleague', { ...none, iam: true, bucket: true, deny: true }), 'deny')
})

const plan: Plan = { gb: 1000, days: 365, readsPerMonth: 0, maxWait: 12, recreate: false }
test('the cheapest class follows the use', () => {
  assert.equal(cheapest(bills(plan)).id, 'gda')
  assert.equal(cheapest(bills({ ...plan, maxWait: 5 })).id, 'gfr')
  assert.equal(cheapest(bills({ ...plan, maxWait: 0 })).id, 'gir')
  assert.equal(cheapest(bills({ ...plan, maxWait: 0, readsPerMonth: 0.5 })).id, 'ia')
  assert.equal(cheapest(bills({ ...plan, maxWait: 0, readsPerMonth: 0.5, recreate: true })).id, 'oz')
  assert.equal(cheapest(bills({ ...plan, maxWait: 0, readsPerMonth: 3, recreate: true })).id, 'std')
})
test('a short stay is billed for the minimum', () => {
  const deep = bills({ ...plan, days: 30 }).find((b) => b.id === 'gda')!
  assert.ok(Math.abs(deep.storage - 1000 * 0.00099 * 6) < 1e-9)
  assert.ok(Math.abs(deep.early - 1000 * 0.00099 * 5) < 1e-9)
})
test('a delete marker hides the file, and the older copy is still there', () => {
  assert.equal(visible([{ id: '1' }, { id: 'd', marker: true }]), null)
  assert.equal(visible([{ id: '1' }, { id: '2' }])!.id, '2')
  assert.equal(visible([]), null)
})
test('tiers follow the idle days', () => {
  assert.equal(tier(29, false, false), 'Frequent Access')
  assert.equal(tier(30, false, false), 'Infrequent Access')
  assert.equal(tier(400, false, false), 'Archive Instant Access')
  assert.equal(tier(100, true, true), 'Archive Access')
  assert.equal(tier(180, true, true), 'Deep Archive Access')
})
test('parts share the lanes', () => {
  assert.equal(upload(1000, 5, 100).parts, 10)
  assert.equal(upload(1000, 5, 100).single, 80)
  assert.equal(upload(1000, 5, 100).multi, 16)
  assert.equal(upload(50, 5, 100).multi, upload(50, 5, 100).single)
})
