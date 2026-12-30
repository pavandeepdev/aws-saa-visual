import assert from 'node:assert/strict'
import { test } from 'node:test'
import { canRestore, connections, growDisk, newShop, outcome, quorum, readPrice, writePrice } from './logic.ts'

test('failure: only a standby takes over by itself, only a replica helps readers', () => {
  assert.ok(outcome({ standby: true, replica: false }, 'zone').ok)
  assert.ok(!outcome({ standby: false, replica: true }, 'zone').ok)
  assert.ok(outcome({ standby: false, replica: true }, 'rush').ok)
  assert.ok(!outcome({ standby: true, replica: false }, 'rush').ok)
  assert.ok(!outcome({ standby: true, replica: true }, 'mistake').ok)
  assert.ok(!outcome({ standby: true, replica: true }, 'region').ok)
})

test('aurora: losing one AZ keeps writing, losing one more copy keeps reading', () => {
  assert.deepEqual(quorum(4), { write: true, read: true })
  assert.deepEqual(quorum(3), { write: false, read: true })
  assert.deepEqual(quorum(2), { write: false, read: false })
})

test('storage: grows under 10% free, waits 6 hours and respects the maximum', () => {
  const a = growDisk({ size: 100, used: 90, since: 9 }, 5, 200)
  assert.equal(a.size, 110)
  assert.equal(growDisk({ size: 110, used: 105, since: 2 }, 2, 200).size, 110)
  assert.equal(growDisk({ size: 110, used: 109, since: 9 }, 5, 110).full, true)
})

test('restore: inside the window only', () => {
  assert.equal(canRestore(60, 7), 'ok')
  assert.equal(canRestore(2, 7), 'too-new')
  assert.equal(canRestore(60, 0), 'off')
  assert.equal(canRestore(8 * 1440, 7), 'too-old')
})

test('proxy: nobody is refused', () => {
  assert.equal(connections(1000, false).refused, 900)
  assert.deepEqual(connections(1000, true), { open: 40, refused: 0, waiting: 960 })
})

test('cache: lazy loading can be stale, write-through cannot', () => {
  const lazy = readPrice(writePrice(readPrice(newShop()), 'lazy'))
  assert.equal(lazy.seen?.stale, true)
  const through = readPrice(writePrice(readPrice(newShop()), 'through'))
  assert.equal(through.seen?.stale, false)
  assert.equal(through.dbReads, 1)
})
