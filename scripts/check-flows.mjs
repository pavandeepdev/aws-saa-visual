/* Uses the app like a learner: answers every question, walks every card and takes a mock exam.
   node scripts/check-flows.mjs [m02 m03 ... mock] */
import assert from 'node:assert/strict'
import { allModules, pool, start } from './browser.mjs'

const args = process.argv.slice(2)
const withMock = !args.length || args.includes('mock')
const ids = args.length ? args.filter((a) => a !== 'mock') : allModules
// Only the mock exam needs every module.
const content = Object.fromEntries(await Promise.all((withMock ? allModules : ids).map(async (id) => [id, await import(`../src/modules/${id}/content.ts`)])))
const { browser, base, stop } = await start()
const problems = []

async function open(tag, path) {
  const context = await browser.newContext({ viewport: { width: 1200, height: 900 }, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', (e) => problems.push(`${tag}: ${e.message.slice(0, 300)}`))
  page.on('console', (m) => m.type() === 'error' && !(tag.startsWith('sync') && m.text().includes('503')) && problems.push(`${tag}: ${m.text().slice(0, 300)}`))
  await page.goto(base + path)
  await page.waitForSelector('main h1')
  return page
}
const press = (page, name) => page.getByRole('button', { name, exact: true }).click()
const title = (page) => page.locator('main h1').first().innerText()

/** All right except the first question. */
async function exam(id) {
  const { questions } = content[id]
  const page = await open(id, `${id}/exam`)
  for (let n = 0; n < questions.length; n++) {
    const shown = await page.locator('.option input').first().getAttribute('name')
    const q = questions.find((x) => x.id === shown)
    assert.equal(await title(page), q.text, `${q.id}: text on screen`)
    const pick = n === 0 ? q.options.map((_, i) => i).filter((i) => !q.correct.includes(i)).slice(0, q.correct.length) : q.correct
    for (const i of pick) await page.locator(`[id="${shown}-${i}"]`).click()
    await press(page, 'Check the answer')
    assert.equal(await page.locator('.result.ok').count(), n === 0 ? 0 : 1, `${q.id}: graded`)
    assert.ok((await page.locator('mark').count()) >= 1, `${q.id}: nothing marked`)
    await press(page, n + 1 === questions.length ? 'See the result' : 'Next question')
  }
  assert.equal(await title(page), `${questions.length - 1} of ${questions.length} right`)
  await page.goto(base)
  await page.waitForSelector('.plot')
  const percent = Math.round(((questions.length - 1) / questions.length) * 100)
  assert.match(await page.locator(`.plot[href="#/${id}/learn"]`).innerText(), new RegExp(`Best ${percent}%`))
  await page.context().close()
}

async function recall(id) {
  const { cards } = content[id]
  const page = await open(id, `${id}/recall`)
  for (const c of cards) {
    assert.equal(await title(page), c.front, `${c.id}: front`)
    await press(page, 'Show the answer')
    assert.equal(await page.locator('.back').innerText(), c.back, `${c.id}: back`)
    await press(page, 'I knew it')
  }
  assert.match(await title(page), /walked the whole picture/)
  await page.context().close()
}

const find = (key) => { const [id, q] = key.split('/'); return content[id].questions.find((x) => x.id === q) }
async function mock(label, size) {
  const page = await open('mock', 'mock')
  await page.getByRole('button', { name: label }).click()
  const wrongOnes = 3
  for (let n = 0; n < size; n++) {
    const key = await page.locator('.option input').first().getAttribute('name')
    const q = find(key)
    const pick = n < wrongOnes ? q.options.map((_, i) => i).filter((i) => !q.correct.includes(i)).slice(0, q.correct.length) : q.correct
    for (const i of pick) await page.locator(`[id="${key}-${i}"]`).click()
    assert.equal(await page.locator('mark, .option.right').count(), 0, 'the mock exam must not show answers early')
    if (n === 1) await press(page, 'Flag')
    if (n === 4) {
      await page.reload()
      await page.waitForSelector('.question')
      assert.match(await page.locator('.mock-bar').innerText(), new RegExp(`Question 5 of ${size}`), 'a reload keeps the place')
      assert.equal(await page.locator('.mock-grid .has').count(), 5, 'a reload keeps the answers')
      assert.equal(await page.locator('.mock-grid .flag').count(), 1, 'a reload keeps the flag')
    }
    if (n < size - 1) await press(page, 'Next')
  }
  await press(page, 'End the exam')
  await press(page, 'Finish the exam')
  assert.match(await title(page), new RegExp(`^${size - wrongOnes} of ${size} right`))
  assert.equal(await page.locator('details.quick').count(), wrongOnes)
  await page.locator('details.quick summary').first().click()
  await page.locator('details.quick a').first().click()
  await page.waitForSelector('.concept')
  // When the time runs out, the exam ends by itself.
  await page.goto(`${base}mock`)
  await page.getByRole('button', { name: 'New exam' }).click()
  await page.getByRole('button', { name: label }).click()
  await page.waitForSelector('.mock-bar')
  await page.evaluate(() => { const run = JSON.parse(localStorage.mock); localStorage.mock = JSON.stringify({ ...run, endsAt: Date.now() - 1000 }) })
  await page.reload()
  await page.waitForSelector('main h1')
  await page.waitForFunction(() => /^0 of/.test(document.querySelector('main h1').innerText))
  await page.context().close()
}

/** Ticking a topic is saved, shown on the home page, and can be undone. */
async function progress(id) {
  const total = content[id].concepts.length
  const page = await open('progress', `${id}/learn`)
  await page.getByRole('button', { name: 'Mark this topic as done' }).first().click()
  await page.locator('.checklist input').nth(1).check()
  const shown = () => page.locator('.done-bar b').innerText()
  assert.equal(await shown(), `2 of ${total} topics done`)
  assert.equal(await page.locator('.spot.done').count(), 2, 'finished places get a tick in the picture')
  await page.reload()
  await page.waitForSelector('.checklist')
  assert.equal(await shown(), `2 of ${total} topics done`, 'a reload keeps the ticks')
  await page.goto(base)
  await page.waitForSelector('.home-progress')
  assert.match(await shown(), /^2 of \d+ topics done/)
  await page.goto(`${base}${id}/learn`)
  await page.waitForSelector('.checklist')
  await page.getByRole('button', { name: /Click to undo/ }).first().click()
  assert.equal(await shown(), `1 of ${total} topics done`)
  for (const box of await page.locator('.checklist input').all()) await box.check()
  assert.equal(await shown(), `All ${total} topics done`)
  await page.context().close()
}

/** Two devices share progress through a code. Each context has its own storage, like a separate browser. */
async function sync(id) {
  const ids = content[id].concepts.map((c) => c.id)
  const key = `${id}:done`
  const stored = (page) => page.evaluate((k) => JSON.parse(localStorage.getItem(k) ?? '[]').sort(), key)
  const same = async (page, want) => page.waitForFunction(([k, w]) => JSON.stringify(JSON.parse(localStorage.getItem(k) ?? '[]').sort()) === w, [key, JSON.stringify([...want].sort())])
  const tick = (page, n) => page.locator('.checklist input').nth(n).click()
  const saved = (page) => page.waitForFunction((k) => JSON.parse(localStorage.sync).seen[k]?.raw === localStorage.getItem(k), key)
  const go = async (page, path, wait) => { await page.goto(base + path); await page.waitForSelector(wait) }

  const a = await open('sync a', `${id}/learn`)
  await tick(a, 0)
  await go(a, '', '.sync')
  await press(a, 'Get a sync code')
  const code = await a.locator('#sync-code').innerText()
  await saved(a)

  const b = await open('sync b', `${id}/learn`)
  await tick(b, 1)
  await go(b, '', '.sync')
  await press(b, 'I have a code')
  await b.fill('#sync-input', 'abc')
  await press(b, 'Connect')
  await b.getByText('A code has 20 letters').waitFor()
  await b.fill('#sync-input', code.toLowerCase())
  await press(b, 'Connect')
  await same(b, [ids[0], ids[1]])
  assert.match(await b.locator('.done-bar b').innerText(), /^2 of/, 'the home page shows the joined progress at once')

  // Device A has the lesson open and gets both changes: one added, one cleared.
  await go(b, `${id}/learn`, '.checklist')
  await tick(b, 2)
  await tick(b, 0)
  await saved(b)
  await go(a, `${id}/learn`, '.checklist')
  await a.evaluate(() => document.dispatchEvent(new Event('visibilitychange')))
  await same(a, [ids[1], ids[2]])
  await a.waitForFunction(() => /^2 of/.test(document.querySelector('.done-bar b').innerText))

  // Offline changes are sent later.
  await a.route('**/api/progress', (r) => r.fulfill({ status: 503, body: '{}' }))
  await tick(a, 3)
  await go(a, '', '.sync')
  await a.getByRole('button', { name: 'Try again' }).waitFor()
  await a.unroute('**/api/progress')
  await press(a, 'Try again')
  await saved(a)
  await b.reload()
  await same(b, [ids[1], ids[2], ids[3]])

  // Stopping keeps the progress on this device.
  await go(b, '', '.sync')
  await press(b, 'Stop sync on this device')
  await b.getByRole('button', { name: 'Get a sync code' }).waitFor()
  assert.equal((await stored(b)).length, 3)
  await a.context().close()
  await b.context().close()
}

const guard = (name, job) => () => job().catch((e) => problems.push(`${name}: ${e.message.slice(0, 400)}`))
const jobs = ids.flatMap((id) => [guard(`${id} exam`, () => exam(id)), guard(`${id} recall`, () => recall(id))])
if (ids.length) jobs.unshift(guard('progress', () => progress(ids[0])), guard('sync', () => sync(ids[0])))
if (withMock) jobs.unshift(guard('mock 65', () => mock('Full exam', 65)), guard('mock 20', () => mock('Short exam', 20)))
await pool(jobs)
await stop()
console.log(problems.length ? [...new Set(problems)].join('\n') : `All flows work in ${[...ids, ...(withMock ? ['the mock exam'] : [])].join(', ')}`)
process.exit(problems.length ? 1 : 0)
