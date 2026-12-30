import assert from 'node:assert/strict'
import { test } from 'node:test'
import { bestVolume, canShare, fits, park, publicIp, shelfAfter, survives, survivors } from './logic.ts'

test('address: only an Elastic IP survives a stop and start', () => {
  assert.notEqual(publicIp(0, false), publicIp(1, false))
  assert.equal(publicIp(0, true), publicIp(3, true))
})

test('placement: a rack hurts the cluster most, an AZ kills it', () => {
  assert.deepEqual(survivors(park('cluster'), 'zone'), { all: 12, left: 0 })
  assert.deepEqual(survivors(park('cluster'), 'rack'), { all: 12, left: 6 })
  assert.deepEqual(survivors(park('spread'), 'rack'), { all: 12, left: 11 })
  assert.deepEqual(survivors(park('partition'), 'rack'), { all: 24, left: 22 })
  assert.deepEqual(survivors(park('spread'), 'zone'), { all: 12, left: 6 })
})

test('disks: the instance store survives only a reboot', () => {
  assert.equal(survives('reboot', false).boot, true)
  assert.equal(survives('stop', false).boot, false)
  assert.equal(survives('stop', false).root, true)
  assert.equal(survives('terminate', false).root, false)
  assert.equal(survives('terminate', true).root, true)
})

test('volumes: the exam cases', () => {
  assert.equal(bestVolume(fits(200, 6000, false)), 'gp3')
  assert.equal(fits(200, 6000, false).find((f) => f.type === 'gp2')!.ok, false)
  assert.ok(fits(2000, 6000, false).find((f) => f.type === 'gp2')!.ok)
  assert.equal(bestVolume(fits(1000, 150000, false)), 'io2')
  assert.equal(bestVolume(fits(500, 200, false)), 'sc1')
  assert.equal(bestVolume(fits(500, 400, false)), 'st1')
  assert.equal(bestVolume(fits(500, 200, true)), 'gp3')
})

test('multi-attach: io2, one AZ, sixteen, cluster file system', () => {
  assert.equal(canShare({ type: 'io2', zones: 1, servers: 4, clusterFs: true }), null)
  assert.ok(canShare({ type: 'gp3', zones: 1, servers: 4, clusterFs: true }))
  assert.ok(canShare({ type: 'io2', zones: 2, servers: 4, clusterFs: true }))
  assert.ok(canShare({ type: 'io2', zones: 1, servers: 17, clusterFs: true }))
  assert.ok(canShare({ type: 'io2', zones: 1, servers: 4, clusterFs: false }))
})

test('efs: files move by days without access', () => {
  assert.equal(shelfAfter(10, true), 'Standard')
  assert.equal(shelfAfter(30, true), 'Infrequent Access')
  assert.equal(shelfAfter(200, true), 'Archive')
  assert.equal(shelfAfter(200, false), 'Standard')
})
