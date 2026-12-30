import assert from 'node:assert/strict'
import { test } from 'node:test'
import { INPUTS, moderate, OUTPUTS, robotsFor, suggest } from './logic.ts'

test('One robot when the pair is simple, a chain when text must be made first', () => {
  assert.deepEqual(robotsFor('speech', 'text'), ['Transcribe'])
  assert.deepEqual(robotsFor('text', 'speech'), ['Polly'])
  assert.deepEqual(robotsFor('speech', 'meaning'), ['Transcribe', 'Comprehend'])
  assert.deepEqual(robotsFor('scan', 'meaning'), ['Textract', 'Comprehend'])
  assert.deepEqual(robotsFor('speech', 'speech'), ['Transcribe', 'Translate', 'Polly'])
  assert.deepEqual(robotsFor('docs', 'answer'), ['Kendra'])
  assert.deepEqual(robotsFor('image', 'speech'), [])
  assert.deepEqual(robotsFor('image', 'text'), ['Rekognition'])
  assert.deepEqual(robotsFor('scan', 'text'), ['Textract'])
  assert.deepEqual(robotsFor('text', 'labels'), ['Comprehend'])
})
test('Every input and every output is used at least once', () => {
  for (const i of INPUTS) assert.ok(OUTPUTS.some((o) => robotsFor(i.value, o.value).length), i.label)
  for (const o of OUTPUTS) assert.ok(INPUTS.some((i) => robotsFor(i.value, o.value).length), o.label)
})
test('Moderation splits by confidence', () => {
  assert.equal(moderate(93, 50, 80), 'block')
  assert.equal(moderate(55, 50, 80), 'review')
  assert.equal(moderate(38, 50, 80), 'publish')
})
test('Suggestions follow the basket, newest first', () => {
  assert.deepEqual(suggest(['Tent']), ['Sleeping bag', 'Lamp', 'Camping stove'])
  assert.equal(suggest(['Tent', 'Garden tools'])[0], 'Gloves')
  assert.equal(new Set(suggest(['Tent', 'Garden tools', 'Baby bottle'])).size, 3)
})
