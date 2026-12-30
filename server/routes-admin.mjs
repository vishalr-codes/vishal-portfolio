import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import { db, plain, parseJson, parseList, uniqueSlug } from './db.mjs'
import { createSession, destroySession, getAdmin, requireAdmin, verifyCredentials } from './auth.mjs'
import { uploadHandler } from './upload.mjs'
import { mapProfile } from './routes-public.mjs'

export const adminRouter = Router()

const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 8,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many login attempts. Please try again in 15 minutes.' },
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

adminRouter.post('/login', loginLimiter, (req, res) => {
  const parsed = loginSchema.safeParse(req.body)
  if (!parsed.success) return res.status(400).json({ error: 'Enter a valid email and password.' })
  const admin = verifyCredentials(parsed.data.email, parsed.data.password)
  if (!admin) return res.status(401).json({ error: 'Invalid credentials.' })
  createSession(res, admin.id)
  res.json({ admin })
})

adminRouter.post('/logout', (req, res) => {
  destroySession(req, res)
  res.json({ ok: true })
})

adminRouter.get('/me', (req, res) => {
  res.json({ admin: getAdmin(req) })
})

adminRouter.use(requireAdmin)

const RESOURCES = {
  projects: {
    table: 'projects',
    slug: true,
    fields: ['slug', 'title', 'category', 'summary', 'problem', 'solution', 'features', 'stack', 'architecture', 'challenges', 'learnings', 'githubUrl', 'demoUrl', 'accent', 'visual', 'status', 'featured', 'sortOrder'],
    json: ['features', 'stack', 'architecture'],
    bool: ['featured'],
    required: ['title', 'category', 'summary'],
  },
  certificates: {
    table: 'certificates',
    slug: true,
    fields: ['slug', 'title', 'issuer', 'issueDate', 'credentialId', 'credentialUrl', 'category', 'skills', 'description', 'fileUrl', 'fileName', 'fileType', 'fileSize', 'featured', 'status', 'sortOrder'],
    json: ['skills'],
    bool: ['featured'],
    required: ['title', 'issuer', 'category'],
  },
  skills: {
    table: 'skills',
    fields: ['name', 'category', 'level', 'description', 'relatedProjects', 'sortOrder', 'status'],
    json: ['relatedProjects'],
    required: ['name', 'category'],
  },
  education: {
    table: 'education',
    fields: ['type', 'title', 'organization', 'period', 'description', 'technologies', 'responsibilities', 'skills', 'mediaUrl', 'status', 'sortOrder'],
    json: ['technologies', 'responsibilities', 'skills'],
    required: ['title', 'organization'],
  },
  internships: {
    table: 'internships',
    fields: ['type', 'title', 'organization', 'location', 'period', 'description', 'responsibilities', 'skills', 'mediaUrl', 'status', 'sortOrder'],
    json: ['responsibilities', 'skills'],
    required: ['title', 'organization'],
  },
  achievements: {
    table: 'achievements',
    fields: ['title', 'category', 'date', 'description', 'issuer', 'link', 'featured', 'status', 'sortOrder'],
    bool: ['featured'],
    required: ['title', 'category'],
  },
  journey: {
    table: 'journey',
    fields: ['label', 'title', 'description', 'period', 'status', 'sortOrder'],
    required: ['label', 'title'],
  },
}

const DB_COLUMN = {
  issueDate: 'issue_date', credentialId: 'credential_id', credentialUrl: 'credential_url',
  fileUrl: 'file_url', fileName: 'file_name', fileType: 'file_type', fileSize: 'file_size',
  sortOrder: 'sort_order', githubUrl: 'github_url', demoUrl: 'demo_url',
  relatedProjects: 'related_projects_json', mediaUrl: 'media_url',
}

function columnFor(field, cfg) {
  if (DB_COLUMN[field]) return DB_COLUMN[field]
  if (cfg.json.includes(field)) return `${field}_json`
  return field
}

const COL_TO_CAMEL = {
  issue_date: 'issueDate',
  credential_id: 'credentialId',
  credential_url: 'credentialUrl',
  file_url: 'fileUrl',
  file_name: 'fileName',
  file_type: 'fileType',
  file_size: 'fileSize',
  sort_order: 'sortOrder',
  github_url: 'githubUrl',
  demo_url: 'demoUrl',
  media_url: 'mediaUrl',
  created_at: 'createdAt',
  updated_at: 'updatedAt',
}

function serializeRow(row, cfg) {
  const raw = plain(row)
  const out = { ...raw }
  for (const [snake, camel] of Object.entries(COL_TO_CAMEL)) {
    if (snake in raw) out[camel] = raw[snake]
  }
  for (const field of cfg.json) {
    const col = columnFor(field, cfg)
    out[field] = field === 'features' ? parseList(raw[col]) : parseJson(raw[col])
  }
  for (const field of cfg.bool) out[field] = Boolean(raw[field])
  return out
}

function normalizeInput(body, cfg, creating) {
  const values = {}
  for (const field of cfg.fields) {
    if (!(field in body)) continue
    let value = body[field]
    if (cfg.json.includes(field)) {
      if (typeof value === 'string') {
        value = value.split('\n').map((s) => s.trim()).filter(Boolean)
      }
      if (!Array.isArray(value)) value = []
      value = JSON.stringify(value.slice(0, 60).map((v) => String(v).slice(0, 600)))
    } else if (cfg.bool.includes(field)) {
      value = value === true || value === 'true' || value === 1 || value === '1' ? 1 : 0
    } else if (field === 'sortOrder' || field === 'fileSize') {
      value = Number.parseInt(String(value), 10) || 0
    } else {
      value = String(value ?? '').trim().slice(0, field === 'summary' || field === 'description' ? 4000 : 600)
    }
    values[columnFor(field, cfg)] = value
  }
  if (creating) {
    for (const key of cfg.required) {
      if (!values[columnFor(key, cfg)]) throw new Error(`Missing required field: ${key}`)
    }
    if (cfg.slug && !values.slug) {
      const titleField = cfg.table === 'projects' || cfg.table === 'certificates' ? 'title' : 'name'
      values.slug = uniqueSlug(cfg.table, values[titleField] || 'item')
    }
    if ('status' in values && !['published', 'draft'].includes(values.status)) values.status = 'draft'
  } else if ('status' in values && !['published', 'draft'].includes(values.status)) {
    throw new Error('Status must be published or draft.')
  }
  return values
}

adminRouter.get('/overview', (req, res) => {
  const tables = ['projects', 'certificates', 'skills', 'education', 'internships', 'achievements', 'journey', 'contact_messages', 'media']
  const counts = {}
  for (const t of tables) counts[t] = db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get().c
  counts.publishedCertificates = db.prepare("SELECT COUNT(*) AS c FROM certificates WHERE status='published'").get().c
  counts.draftCertificates = db.prepare("SELECT COUNT(*) AS c FROM certificates WHERE status='draft'").get().c
  counts.unreadMessages = db.prepare('SELECT COUNT(*) AS c FROM contact_messages WHERE is_read = 0').get().c
  const recentMessages = db.prepare('SELECT * FROM contact_messages ORDER BY id DESC LIMIT 5').all()
  res.json({ counts, recentMessages: recentMessages.map(plain), admin: getAdmin(req) })
})

adminRouter.get('/profile', (_req, res) => {
  res.json({ item: mapProfile(db.prepare('SELECT * FROM profile WHERE id = 1').get()) })
})

adminRouter.put('/profile', (req, res) => {
  const allowed = ['name', 'headline', 'roles', 'intro', 'background', 'philosophy', 'interests', 'aspirations', 'email', 'linkedin', 'github', 'location', 'availability', 'resumeUrl']
  const sets = []
  const params = []
  for (const key of allowed) {
    if (!(key in req.body)) continue
    let value = req.body[key]
    if (key === 'roles' || key === 'interests') {
      if (typeof value === 'string') value = value.split('\n').map((s) => s.trim()).filter(Boolean)
      value = JSON.stringify(Array.isArray(value) ? value.map((v) => String(v).slice(0, 300)) : [])
    } else {
      value = String(value ?? '').slice(0, 4000)
    }
    const col = key === 'resumeUrl' ? 'resume_url' : key
    sets.push(`${col} = ?`)
    params.push(value)
  }
  if (!sets.length) return res.status(400).json({ error: 'No fields to update.' })
  sets.push("updated_at = datetime('now')")
  db.prepare(`UPDATE profile SET ${sets.join(', ')} WHERE id = 1`).run(...params)
  res.json({ item: mapProfile(db.prepare('SELECT * FROM profile WHERE id = 1').get()) })
})

adminRouter.get('/settings', (_req, res) => {
  const rows = db.prepare('SELECT key, value_json FROM site_settings').all()
  const out = {}
  for (const r of rows) {
    if (r.key === 'github_cache') continue
    out[r.key] = parseJson(r.value_json, null)
  }
  res.json({ settings: out })
})

adminRouter.put('/settings', (req, res) => {
  const stmt = db.prepare(`INSERT INTO site_settings (key, value_json) VALUES (?, ?)
    ON CONFLICT(key) DO UPDATE SET value_json = excluded.value_json`)
  for (const [key, value] of Object.entries(req.body || {})) {
    if (!/^[a-zA-Z][a-zA-Z0-9_]{0,48}$/.test(key) || key === 'github_cache') continue
    stmt.run(key, JSON.stringify(value))
  }
  res.json({ ok: true })
})

adminRouter.get('/messages', (_req, res) => {
  res.json({ items: db.prepare('SELECT * FROM contact_messages ORDER BY id DESC').all().map(plain) })
})

adminRouter.patch('/messages/:id', (req, res) => {
  const isRead = req.body.isRead ? 1 : 0
  db.prepare('UPDATE contact_messages SET is_read = ? WHERE id = ?').run(isRead, Number(req.params.id))
  res.json({ ok: true })
})

adminRouter.delete('/messages/:id', (req, res) => {
  db.prepare('DELETE FROM contact_messages WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

adminRouter.get('/media', (_req, res) => {
  res.json({ items: db.prepare('SELECT * FROM media ORDER BY id DESC').all().map(plain) })
})

adminRouter.post('/upload', uploadHandler('certificate'))
adminRouter.post('/upload/media', uploadHandler('media'))

adminRouter.delete('/media/:id', (req, res) => {
  db.prepare('DELETE FROM media WHERE id = ?').run(Number(req.params.id))
  res.json({ ok: true })
})

// Generic CRUD for all content collections
adminRouter.get('/:resource', (req, res) => {
  const cfg = RESOURCES[req.params.resource]
  if (!cfg) return res.status(404).json({ error: 'Unknown resource.' })
  const rows = db.prepare(`SELECT * FROM ${cfg.table} ORDER BY sort_order, id`).all()
  res.json({ items: rows.map((r) => serializeRow(r, cfg)) })
})

adminRouter.post('/:resource', (req, res) => {
  const cfg = RESOURCES[req.params.resource]
  if (!cfg) return res.status(404).json({ error: 'Unknown resource.' })
  try {
    const values = normalizeInput(req.body, cfg, true)
    const cols = Object.keys(values)
    const stmt = db.prepare(`INSERT INTO ${cfg.table} (${cols.join(', ')}) VALUES (${cols.map(() => '?').join(', ')})`)
    const result = stmt.run(...Object.values(values))
    const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(Number(result.lastInsertRowid))
    res.status(201).json({ item: serializeRow(row, cfg) })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

adminRouter.put('/:resource/:id', (req, res) => {
  const cfg = RESOURCES[req.params.resource]
  if (!cfg) return res.status(404).json({ error: 'Unknown resource.' })
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid id.' })
  const existing = db.prepare(`SELECT id FROM ${cfg.table} WHERE id = ?`).get(id)
  if (!existing) return res.status(404).json({ error: 'Item not found.' })
  try {
    const values = normalizeInput(req.body, cfg, false)
    if (cfg.table === 'certificates' || cfg.table === 'projects') {
      values.updated_at = new Date().toISOString().replace('T', ' ').slice(0, 19)
    }
    const cols = Object.keys(values)
    if (!cols.length) return res.status(400).json({ error: 'No valid fields to update.' })
    db.prepare(`UPDATE ${cfg.table} SET ${cols.map((c) => `${c} = ?`).join(', ')} WHERE id = ?`)
      .run(...Object.values(values), id)
    const row = db.prepare(`SELECT * FROM ${cfg.table} WHERE id = ?`).get(id)
    res.json({ item: serializeRow(row, cfg) })
  } catch (error) {
    res.status(400).json({ error: error.message })
  }
})

adminRouter.delete('/:resource/:id', (req, res) => {
  const cfg = RESOURCES[req.params.resource]
  if (!cfg) return res.status(404).json({ error: 'Unknown resource.' })
  const id = Number(req.params.id)
  if (!Number.isInteger(id) || id < 1) return res.status(400).json({ error: 'Invalid id.' })
  const result = db.prepare(`DELETE FROM ${cfg.table} WHERE id = ?`).run(id)
  if (!result.changes) return res.status(404).json({ error: 'Item not found.' })
  res.json({ ok: true })
})
