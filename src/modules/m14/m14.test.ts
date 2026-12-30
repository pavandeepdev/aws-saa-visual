import assert from 'node:assert/strict'
import { test } from 'node:test'
import { cellsRead, emrAfterSpotLoss, filesReadInTotal, lakeAllows, placesVisited, queryCost, SAMPLE, scannedTb } from './logic.ts'

const raw = { columnar: false, compressed: false, partitioned: false, columns: 2, days: 1 }

test('Athena: raw files are read completely, whatever the query needs', () => {
  assert.equal(scannedTb(raw), SAMPLE.tb)
  assert.equal(queryCost(raw), 60)
})
test('Athena: each saving multiplies with the others', () => {
  assert.equal(scannedTb({ ...raw, compressed: true }), 4)
  assert.ok(Math.abs(scannedTb({ ...raw, columnar: true }) - 1.2) < 1e-9)
  const all = scannedTb({ ...raw, columnar: true, compressed: true, partitioned: true })
  assert.ok(Math.abs(all - 12 / 3 / 10 / 365) < 1e-9)
})
test('Column storage wins for reports, row storage wins for one order', () => {
  assert.equal(cellsRead('row', 'average', 5, 5).length, 25)
  assert.equal(cellsRead('column', 'average', 5, 5).length, 5)
  assert.equal(placesVisited('row', 'order', 5, 5), 1)
  assert.equal(placesVisited('column', 'order', 5, 5), 5)
})
test('EMR: only task nodes are safe on Spot', () => {
  assert.equal(emrAfterSpotLoss(['task']), 'slower')
  assert.equal(emrAfterSpotLoss(['task', 'core']), 'data')
  assert.equal(emrAfterSpotLoss(['master', 'task']), 'ended')
  assert.equal(emrAfterSpotLoss([]), 'safe')
})
test('Glue bookmarks and Lake Formation', () => {
  assert.equal(filesReadInTotal(10, false), 55)
  assert.equal(filesReadInTotal(10, true), 10)
  assert.equal(lakeAllows('marketing', 0, 2), false)
  assert.equal(lakeAllows('spain', 1, 0), false)
  assert.equal(lakeAllows('hr', 1, 2), true)
})
