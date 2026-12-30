import express from 'express'
import cookieParser from 'cookie-parser'
import helmet from 'helmet'
import path from 'node:path'
import fs from 'node:fs'
import { fileURLToPath } from 'node:url'
import { DATA_DIR } from './db.mjs'
import { attachAdmin, ensureAdminBootstrap } from './auth.mjs'
import { publicRouter } from './routes-public.mjs'
import { adminRouter } from './routes-admin.mjs'
import { serveStoredFile } from './upload.mjs'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const ROOT = path.resolve(__dirname, '..')
const PUBLIC_DIR = path.join(ROOT, 'first', 'public')
const DIST_DIR = path.join(ROOT, 'first', 'dist')

ensureAdminBootstrap()

export function createApp() {
  const app = express()
  app.disable('x-powered-by')
  app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false,
    crossOriginResourcePolicy: { policy: 'same-origin' },
  }))
  app.use((_req, res, next) => {
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin')
    res.setHeader('Permissions-Policy', 'camera=(), microphone=(), geolocation=()')
    next()
  })
  app.use(express.json({ limit: '1mb' }))
  app.use(express.urlencoded({ extended: false, limit: '1mb' }))
  app.use(cookieParser())
  app.use(attachAdmin)

  app.get('/api/health', (_req, res) => {
    res.json({ ok: true, service: 'vishal-portfolio', time: new Date().toISOString() })
  })

  app.use('/api/files/:bucket/:filename', serveStoredFile)
  app.use('/api/public', publicRouter)
  app.use('/api/admin', adminRouter)

  app.use('/api', (_req, res) => res.status(404).json({ error: 'API endpoint not found.' }))

  // Immutable caching for hashed Vite assets, short cache for HTML/SEO files
  app.use('/assets', express.static(path.join(DIST_DIR, 'assets'), { maxAge: '1y', immutable: true }))
  app.use(express.static(DIST_DIR, { maxAge: '1h', index: false }))
  // Bundled real documents, resume, favicon and static fallbacks
  app.use(express.static(PUBLIC_DIR, { maxAge: '1h', index: false }))

  app.use((req, res, next) => {
    if (req.method !== 'GET' && req.method !== 'HEAD') return next()
    if (req.path.startsWith('/api/')) return res.status(404).json({ error: 'Not found.' })
    const index = path.join(DIST_DIR, 'index.html')
    if (fs.existsSync(index)) return res.sendFile(index)
    res.status(503).send('Frontend build not found. Run `npm run build` first, or use `npm run dev` for Vite HMR.')
  })

  // eslint-disable-next-line no-unused-vars
  app.use((err, _req, res, _next) => {
    console.error('[server]', err)
    res.status(err.status || 500).json({ error: err.message || 'Internal server error.' })
  })

  return app
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)
if (isMain) {
  const port = Number(process.env.PORT || 3001)
  createApp().listen(port, () => {
    console.log(`[server] Vishal portfolio API + app listening on http://localhost:${port}`)
    console.log(`[server] Persistent data directory: ${DATA_DIR}`)
  })
}
