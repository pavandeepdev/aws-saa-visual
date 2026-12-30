import assert from 'node:assert/strict'
import { test } from 'node:test'
import { corsAllows, kmsCalls, logLines, mayDelete, origin, passWorks, receive } from './logic.ts'

test('the policy is checked before default encryption', () => {
  const g = { needHttps: true, needKms: true, standard: 'aws:kms' as const }
  assert.deepEqual(receive({ https: false, header: 'aws:kms' }, g), { refused: 'http' })
  assert.deepEqual(receive({ https: true, header: 'none' }, g), { refused: 'header' })
  assert.deepEqual(receive({ https: true, header: 'aws:kms' }, g), { stored: 'aws:kms', by: 'header' })
  assert.deepEqual(receive({ https: true, header: 'none' }, { ...g, needKms: false }), { stored: 'aws:kms', by: 'default' })
  assert.deepEqual(receive({ https: false, header: 'none' }, { needHttps: false, needKms: false, standard: 'AES256' }), { stored: 'AES256', by: 'default' })
})
test('an origin is protocol, host and port', () => {
  assert.equal(origin('https://a.com/app1'), origin('https://a.com:443/app2'))
  assert.notEqual(origin('http://a.com'), origin('https://a.com'))
  assert.notEqual(origin('https://a.com'), origin('https://www.a.com'))
  assert.ok(corsAllows(['*'], 'http://x.org/p'))
  assert.ok(corsAllows(['https://*.shop.com'], 'https://www.shop.com/page'))
  assert.ok(!corsAllows(['https://*.shop.com'], 'https://shop.com'))
  assert.ok(!corsAllows(['https://www.shop.com/'], 'https://www.shop.com'))
  assert.ok(!corsAllows([], 'https://www.shop.com'))
})
test('compliance stops root, governance has a spare key, a hold stops everyone', () => {
  const l = { mode: 'compliance' as const, daysLeft: 10, hold: false }
  assert.ok(!mayDelete('root', l).ok)
  assert.ok(mayDelete('bypass', { ...l, mode: 'governance' }).ok)
  assert.ok(!mayDelete('user', { ...l, mode: 'governance' }).ok)
  assert.ok(mayDelete('user', { ...l, daysLeft: 0 }).ok)
  assert.ok(!mayDelete('root', { mode: 'none', daysLeft: 0, hold: true }).ok)
})
test('a link ends by time or with its signer', () => {
  const p = { minutes: 5, lasts: 60, signerAllowed: true, sameKey: true }
  assert.equal(passWorks(p), 'open')
  assert.equal(passWorks({ ...p, minutes: 60 }), 'expired')
  assert.equal(passWorks({ ...p, signerAllowed: false }), 'signer')
  assert.equal(passWorks({ ...p, sameKey: false }), 'other-key')
})
test('a loop grows, a separate bucket does not', () => {
  assert.deepEqual(logLines(3, 10, false), [10, 10, 10, 10])
  assert.deepEqual(logLines(3, 10, true), [10, 20, 30, 40])
  assert.equal(kmsCalls(5000, true), 50)
})
