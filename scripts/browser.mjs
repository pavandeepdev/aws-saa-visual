/* Shared by the check scripts: a private copy of the app and a Chrome window without a screen. */
import { existsSync, mkdtempSync, readdirSync, rmSync } from 'node:fs'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { chromium } from 'playwright-core'
import { createServer } from 'vite'

export const allModules = readdirSync('src/modules').filter((d) => /^m\d\d$/.test(d) && existsSync(`src/modules/${d}/index.ts`)).sort()

export async function start() {
  // Never the developer's own progress, and never the real database.
  const folder = mkdtempSync(join(tmpdir(), 'aws-saa-visual-'))
  process.env.TURSO_DATABASE_URL = `file:${join(folder, 'test.db')}`
  const server = await createServer({ server: { port: 0, strictPort: false, hmr: false, watch: null }, logLevel: 'error' })
  await server.listen()
  const chrome = ['/usr/bin/google-chrome', '/usr/bin/chromium', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'].find(existsSync)
  const browser = await chromium.launch(chrome ? { executablePath: chrome } : { channel: 'chrome' })
  return {
    browser,
    base: `http://localhost:${server.httpServer.address().port}/#/`,
    stop: async () => { await browser.close(); await server.close(); rmSync(folder, { recursive: true, force: true }) },
  }
}

/** Run jobs a few at a time, so the computer stays usable. */
export async function pool(jobs, size = 4) {
  const left = [...jobs]
  await Promise.all(Array.from({ length: size }, async () => { while (left.length) await left.shift()() }))
}
