/* Opens modules in Chrome and looks for broken layout, unreadable pictures and script errors.
   node scripts/check-ui.mjs [m02 m03 ...] [--shots folder]
   Without names it checks every module, plus the home page and mock exam. */
import { mkdirSync } from 'node:fs'
import { allModules, pool, start } from './browser.mjs'

const args = process.argv.slice(2)
const shotsAt = args.indexOf('--shots')
const shots = shotsAt >= 0 ? args.splice(shotsAt, 2)[1] : null
if (shots) mkdirSync(shots, { recursive: true })
const ids = args.length ? args : allModules
const { browser, base, stop } = await start()
const problems = []

/** Runs in the page. Everything the checks need, kept on window.check. */
function install() {
  const box = (e) => e.getBoundingClientRect()
  const hit = (a, b, slack) => Math.min(a.right, b.right) - Math.max(a.left, b.left) > slack && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > slack
  /** The letters of a drawn word. Its box also holds the space between two lines. */
  const ink = (e) => { const b = box(e); return { left: b.left, right: b.right, top: b.top + b.height * 0.2, bottom: b.bottom - b.height * 0.2 } }
  const short = (t) => t.trim().replace(/\s+/g, ' ').slice(0, 50)

  function scenes() {
    const out = []
    for (const half of document.querySelectorAll('.hero .scene-half')) {
      const svg = box(half.querySelector('svg'))
      const words = [...half.querySelectorAll('svg text')]
      const spots = [...half.querySelectorAll('.spot span')]
      for (const w of words) {
        const b = box(w)
        if (b.left < svg.left - 1 || b.right > svg.right + 1 || b.top < svg.top - 1 || b.bottom > svg.bottom + 1) out.push(`scene: "${w.textContent}" leaves the picture`)
        for (const s of spots) if (hit(b, box(s), 3)) out.push(`scene: dot ${s.textContent} covers "${w.textContent}"`)
      }
      words.forEach((a, i) => words.slice(i + 1).forEach((b) => { if (hit(box(a), box(b), 4)) out.push(`scene: "${a.textContent}" and "${b.textContent}" overlap`) }))
      spots.forEach((a, i) => spots.slice(i + 1).forEach((b) => { if (hit(box(a), box(b), 0)) out.push(`scene: dots ${a.textContent} and ${b.textContent} overlap`) }))
    }
    return out
  }

  /** Words in a drawing: cut off, too small, on a tile or on other words. */
  function drawing(svg) {
    const out = []
    const frame = box(svg)
    if (!svg.viewBox.baseVal || !svg.viewBox.baseVal.width || !frame.width) return out
    const scale = frame.width / svg.viewBox.baseVal.width
    const slack = 4 * scale
    const texts = [...svg.querySelectorAll('text')].filter((t) => t.textContent.trim() && getComputedStyle(t).visibility !== 'hidden' && getComputedStyle(t).opacity !== '0')
    for (const t of texts) {
      const b = box(t)
      if (b.left < frame.left - 1 || b.right > frame.right + 1 || b.top < frame.top - 4 || b.bottom > frame.bottom + 4) out.push(`drawing: "${short(t.textContent)}" leaves the picture`)
      for (const r of svg.querySelectorAll('.flow-node rect')) if (t.parentElement !== r.parentElement && hit(b, box(r), slack)) out.push(`drawing: "${t.textContent}" lies on the tile "${r.parentElement.querySelector('text').textContent}"`)
      const px = parseFloat(getComputedStyle(t).fontSize) * scale
      if (px < 9) out.push(`drawing: words only ${px.toFixed(1)} px high`)
    }
    texts.forEach((a, i) => texts.slice(i + 1).forEach((b) => { if ((a.parentElement !== b.parentElement || !a.closest('.flow-node')) && hit(ink(a), ink(b), slack / 2)) out.push(`drawing: "${short(a.textContent)}" and "${short(b.textContent)}" overlap`) }))
    return out
  }

  /** Text that sticks out of its box or lies on other text. */
  function words(visual) {
    const out = []
    const lines = []
    const walker = document.createTreeWalker(visual, NodeFilter.SHOW_TEXT)
    const range = document.createRange()
    while (walker.nextNode()) {
      const node = walker.currentNode
      if (!node.textContent.trim() || node.parentElement.closest('svg, .sr, option, .scroll')) continue
      range.selectNodeContents(node)
      const rects = [...range.getClientRects()].filter((r) => r.width > 1)
      if (!rects.length) continue
      let block = node.parentElement
      while (block !== visual && getComputedStyle(block).display === 'inline') block = block.parentElement
      const b = box(block)
      if (rects.some((r) => r.right > b.right + 2 || r.left < b.left - 2)) out.push(`text sticks out of its box: "${short(node.textContent)}"`)
      lines.push({ node, block, rects })
    }
    lines.forEach((a, i) => lines.slice(i + 1).forEach((b) => {
      if (a.block !== b.block && a.rects.some((x) => b.rects.some((y) => hit(x, y, 4)))) out.push(`text on text: "${short(a.node.textContent)}" and "${short(b.node.textContent)}"`)
    }))
    return out
  }

  /** Press everything in a visual once, and look at each state on the way. */
  async function play(visual) {
    const out = new Set()
    const look = () => { visual.querySelectorAll('svg').forEach((s) => drawing(s).forEach((p) => out.add(p))); words(visual).forEach((p) => out.add(p)) }
    const wait = () => new Promise((r) => setTimeout(r, 0))
    look()
    for (let i = 0; i < 40; i++) {
      const next = [...visual.querySelectorAll('button.primary')].find((b) => !b.disabled)
      if (!next) break
      next.click(); await wait(); look()
    }
    const count = visual.querySelectorAll('button, input').length
    for (let i = 0; i < count; i++) { const b = visual.querySelectorAll('button, input')[i]; if (b && !b.disabled) { b.click(); await wait(); look() } }
    if (!visual.querySelector('button, input')) out.add('visual has nothing to press')
    return [...out]
  }

  const wide = () => [...document.querySelectorAll('header *, main *')].filter((e) => !e.closest('svg') && !e.closest('.scroll') && !e.classList.contains('sr') && box(e).right > innerWidth + 1).slice(0, 3).map((e) => `${e.tagName}.${e.className}`)
  window.check = { scenes, words, play, wide }
}

async function open(tag, path, size, scheme = 'light') {
  const context = await browser.newContext({ viewport: size, colorScheme: scheme, reducedMotion: 'reduce' })
  const page = await context.newPage()
  page.setDefaultTimeout(15000)
  page.on('pageerror', (e) => problems.push(`${tag}: ${e.message.slice(0, 300)}`))
  page.on('console', (m) => m.type() === 'error' && problems.push(`${tag}: ${m.text().slice(0, 300)}`))
  await page.addInitScript(install)
  await page.goto(base + path)
  await page.waitForSelector('main h1')
  await page.evaluate(() => document.fonts.ready)
  return page
}

/** Every visual of a module on one screen size. */
async function visuals(id, page, screen) {
  const found = await page.evaluate(async () => {
    const out = []
    for (const concept of document.querySelectorAll('.concept')) {
      for (const part of concept.querySelectorAll('.concept-text, .clues, .hook, .trap')) for (const p of window.check.words(part)) out.push(`${concept.id}: ${p}`)
      const list = concept.querySelectorAll('.visual')
      if (!list.length) out.push(`${concept.id}: no visual`)
      for (const [n, visual] of [...list].entries()) for (const p of await window.check.play(visual)) out.push(`${concept.id} visual ${n + 1}: ${p}`)
    }
    return out
  })
  problems.push(...found.map((p) => `${id} ${screen}, ${p}`))
}

async function desktop(id) {
  const page = await open(id, `${id}/learn`, { width: 1440, height: 900 })
  problems.push(...(await page.evaluate(() => window.check.scenes())).map((p) => `${id} ${p}`))
  if (shots) {
    await page.addStyleTag({ content: '.top{position:static!important}' })
    await page.locator('.hero').screenshot({ path: `${shots}/${id}-scene.png` })
    for (const c of await page.$$eval('.concept', (e) => e.map((x) => x.id))) await page.locator(`#${c}`).screenshot({ path: `${shots}/${id}-${c}.png` })
    const night = await open(id, `${id}/learn`, { width: 1440, height: 900 }, 'dark')
    await night.locator('.hero').screenshot({ path: `${shots}/${id}-scene-dark.png` })
    await night.context().close()
  }
  await visuals(id, page, 'desktop')
  await page.context().close()
}

async function phone(id) {
  const page = await open(id, `${id}/learn`, { width: 360, height: 800 })
  problems.push(...(await page.evaluate(() => window.check.scenes())).map((p) => `${id} phone, ${p}`))
  if (shots) await page.screenshot({ path: `${shots}/${id}-phone.png`, fullPage: true })
  await visuals(id, page, 'phone')
  for (const width of [320, 360, 700, 1000]) {
    await page.setViewportSize({ width, height: 800 })
    for (const view of ['learn', 'recall', 'exam', 'sheet']) {
      await page.goto(`${base}${id}/${view}`)
      await page.waitForSelector('main h1')
      const over = await page.evaluate(() => window.check.wide())
      if (over.length) problems.push(`${id} ${view} at ${width}px: wider than the screen: ${over.join(', ')}`)
    }
  }
  await page.context().close()
}

async function plain(name, path) {
  for (const width of [320, 700, 1440]) {
    const page = await open(name, path, { width, height: 900 })
    const over = await page.evaluate(() => window.check.wide())
    if (over.length) problems.push(`${name} at ${width}px: wider than the screen: ${over.join(', ')}`)
    if (shots) await page.screenshot({ path: `${shots}/${name}-${width}.png`, fullPage: true })
    await page.context().close()
  }
}

const guard = (name, job) => () => job().catch((e) => problems.push(`${name}: ${e.message.slice(0, 400)}`))
const jobs = ids.flatMap((id) => [guard(id, () => desktop(id)), guard(id, () => phone(id))])
if (!args.length) jobs.push(guard('home', () => plain('home', '')), guard('mock', () => plain('mock', 'mock')))
await pool(jobs, 6)
await stop()
const unique = [...new Set(problems)].sort()
console.log(unique.length ? unique.join('\n') : `No problems in ${ids.join(', ')}`)
process.exit(unique.length ? 1 : 0)
