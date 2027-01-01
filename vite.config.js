import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

/** Runs the Vercel Function in the dev server, with a SQLite file instead of Turso. */
const localApi = {
  name: 'local-api',
  apply: 'serve',
  configureServer(server) {
    process.env.TURSO_DATABASE_URL ??= 'file:local.db'
    server.middlewares.use('/api/progress', async (req, res) => {
      try {
        const { POST } = await import('./api/progress.js')
        const chunks = []
        for await (const c of req) chunks.push(c)
        const answer = req.method === 'POST'
          ? await POST(new Request('http://localhost/api/progress', { method: 'POST', body: Buffer.concat(chunks) }))
          : new Response(null, { status: 405 })
        res.writeHead(answer.status, Object.fromEntries(answer.headers))
        res.end(await answer.text())
      } catch (e) {
        console.error(e)
        res.writeHead(500).end()
      }
    })
  },
}

export default defineConfig(({ command }) => ({
  // Relative paths, so the built site works in any folder, such as /aws-saa-visual/ on GitHub Pages.
  base: './',
  plugins: [react(), localApi],
  // Sync needs the function in api/. GitHub Pages cannot run it, so the sync controls are left out there.
  define: { __SYNC__: JSON.stringify(command === 'serve' || process.env.VERCEL === '1') },
  server: { port: 5180, strictPort: true },
  preview: { port: 5180, strictPort: true },
}))
