/* Saves learning progress in a SQLite database (Turso). Runs as a Vercel Function; `npm run dev` runs the same code on a local file.
   Plain JavaScript on purpose: Vercel runs it as it is, without a TypeScript build. */
import { createHash } from 'node:crypto'

const KEY = /^m(0[1-9]|1\d|2[01]):(done|cards|best)$/
const CODE = /^[0-9A-HJKMNP-TV-Z]{20}$/
const MAX_BODY = 200_000
const MAX_VALUE = 8_000

let opening
/** One connection and one table check per running function. A failed start is tried again on the next request. */
function database() {
  opening ??= open().catch((e) => { opening = undefined; throw e })
  return opening
}

async function open() {
  const url = process.env.TURSO_DATABASE_URL
  if (!url) throw new Error('TURSO_DATABASE_URL is not set')
  const { createClient } = url.startsWith('file:') ? await import('@libsql/client') : await import('@libsql/client/web')
  const db = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN })
  await db.batch([
    'CREATE TABLE IF NOT EXISTS learners (id TEXT PRIMARY KEY, created_at INTEGER NOT NULL)',
    `CREATE TABLE IF NOT EXISTS progress (
      learner_id TEXT NOT NULL REFERENCES learners (id),
      key TEXT NOT NULL,
      value TEXT NOT NULL,
      version INTEGER NOT NULL,
      updated_at INTEGER NOT NULL,
      PRIMARY KEY (learner_id, key)
    )`,
  ], 'write')
  return db
}

const isObject = (v) => typeof v === 'object' && v !== null && !Array.isArray(v)

function validValue(key, raw) {
  if (typeof raw !== 'string' || raw.length > MAX_VALUE) return false
  let v
  try { v = JSON.parse(raw) } catch { return false }
  if (key.endsWith(':done')) return Array.isArray(v) && v.every((x) => typeof x === 'string')
  if (key.endsWith(':cards')) return isObject(v) && Object.values(v).every((c) => isObject(c) && Number.isInteger(c.level) && typeof c.due === 'string')
  return isObject(v) && Number.isInteger(v.right) && Number.isInteger(v.total) && v.total > 0
}

function validChanges(changes) {
  return isObject(changes) && Object.entries(changes).every(([key, c]) =>
    KEY.test(key) && isObject(c) && Number.isInteger(c.base) && c.base >= 0 && validValue(key, c.value))
}

const answer = (status, body) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } })

/** Body: { code, create?, changes: { [key]: { value, base } } }
    `base` is the version the browser last saw. A change made on an older version is not saved;
    the browser sees the newer one in the answer, merges, and sends again. */
export async function POST(request) {
  const text = await request.text()
  if (text.length > MAX_BODY) return answer(413, { error: 'too-large' })
  let body
  try { body = JSON.parse(text) } catch { return answer(400, { error: 'bad-request' }) }
  if (!isObject(body) || typeof body.code !== 'string' || !CODE.test(body.code) || !validChanges(body.changes)) return answer(400, { error: 'bad-request' })

  try {
    const db = await database()
    // Only a hash is stored, so reading the database does not reveal anyone's code.
    const id = createHash('sha256').update(body.code).digest('hex')
    const now = Date.now()
    if (body.create === true) {
      await db.execute({ sql: 'INSERT INTO learners (id, created_at) VALUES (?, ?) ON CONFLICT DO NOTHING', args: [id, now] })
    } else {
      const known = await db.execute({ sql: 'SELECT 1 FROM learners WHERE id = ?', args: [id] })
      if (known.rows.length === 0) return answer(404, { error: 'unknown-code' })
    }
    const results = await db.batch([
      ...Object.entries(body.changes).map(([key, c]) => ({
        sql: `INSERT INTO progress (learner_id, key, value, version, updated_at) VALUES (?, ?, ?, 1, ?)
              ON CONFLICT (learner_id, key) DO UPDATE SET value = excluded.value, version = version + 1, updated_at = excluded.updated_at
              WHERE version = ?`,
        args: [id, key, c.value, now, c.base],
      })),
      { sql: 'SELECT key, value, version FROM progress WHERE learner_id = ?', args: [id] },
    ], 'write')
    const items = {}
    for (const row of results.at(-1).rows) items[row.key] = { value: row.value, version: Number(row.version) }
    return answer(200, { items })
  } catch (e) {
    console.error('progress:', e)
    return answer(503, { error: 'unavailable' })
  }
}
