import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { z } from 'zod'
import nodemailer from 'nodemailer'
import { db, plain, parseJson, parseList } from './db.mjs'
import { fetchGitHub } from './github.mjs'

export const publicRouter = Router()

const mapProject = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  category: r.category,
  summary: r.summary,
  problem: r.problem,
  solution: r.solution,
  features: parseList(r.features_json),
  stack: parseJson(r.stack_json),
  architecture: parseJson(r.architecture_json),
  challenges: r.challenges,
  learnings: r.learnings,
  githubUrl: r.github_url,
  demoUrl: r.demo_url,
  accent: r.accent,
  visual: r.visual,
  status: r.status,
  featured: Boolean(r.featured),
  sortOrder: r.sort_order,
  updatedAt: r.updated_at,
})

const mapCertificate = (r) => ({
  id: r.id,
  slug: r.slug,
  title: r.title,
  issuer: r.issuer,
  issueDate: r.issue_date,
  credentialId: r.credential_id,
  credentialUrl: r.credential_url,
  category: r.category,
  skills: parseJson(r.skills_json),
  description: r.description,
  fileUrl: r.file_url,
  fileName: r.file_name,
  fileType: r.file_type,
  fileSize: r.file_size,
  featured: Boolean(r.featured),
  status: r.status,
  sortOrder: r.sort_order,
  createdAt: r.created_at,
  updatedAt: r.updated_at,
})

const mapSkill = (r) => ({
  id: r.id,
  name: r.name,
  category: r.category,
  level: r.level,
  description: r.description,
  relatedProjects: parseJson(r.related_projects_json),
  sortOrder: r.sort_order,
  status: r.status,
})

const mapEducation = (r) => ({
  id: r.id,
  type: r.type,
  title: r.title,
  organization: r.organization,
  period: r.period,
  description: r.description,
  technologies: parseJson(r.technologies_json),
  responsibilities: parseJson(r.responsibilities_json),
  skills: parseJson(r.skills_json),
  mediaUrl: r.media_url,
  sortOrder: r.sort_order,
})

const mapInternship = (r) => ({
  id: r.id,
  type: r.type,
  title: r.title,
  organization: r.organization,
  location: r.location,
  period: r.period,
  description: r.description,
  responsibilities: parseJson(r.responsibilities_json),
  skills: parseJson(r.skills_json),
  mediaUrl: r.media_url,
  sortOrder: r.sort_order,
})

const mapAchievement = (r) => ({
  id: r.id,
  title: r.title,
  category: r.category,
  date: r.date,
  description: r.description,
  issuer: r.issuer,
  link: r.link,
  featured: Boolean(r.featured),
  sortOrder: r.sort_order,
})

const mapJourney = (r) => ({
  id: r.id,
  label: r.label,
  title: r.title,
  description: r.description,
  period: r.period,
  sortOrder: r.sort_order,
})

export function mapProfile(r) {
  if (!r) return null
  return {
    name: r.name,
    headline: r.headline,
    roles: parseJson(r.roles_json),
    intro: r.intro,
    background: r.background,
    philosophy: r.philosophy,
    interests: parseJson(r.interests_json),
    aspirations: r.aspirations,
    email: r.email,
    linkedin: r.linkedin,
    github: r.github,
    location: r.location,
    availability: r.availability,
    resumeUrl: r.resume_url,
  }
}

export function getSettings() {
  const rows = db.prepare('SELECT key, value_json FROM site_settings').all()
  const out = {}
  for (const row of rows) {
    if (row.key === 'github_cache') continue
    out[row.key] = parseJson(row.value_json, null)
  }
  return out
}

publicRouter.get('/bootstrap', (_req, res) => {
  const profile = mapProfile(db.prepare('SELECT * FROM profile WHERE id = 1').get())
  res.json({
    profile,
    settings: getSettings(),
    counts: {
      projects: db.prepare("SELECT COUNT(*) AS c FROM projects WHERE status='published'").get().c,
      certificates: db.prepare("SELECT COUNT(*) AS c FROM certificates WHERE status='published'").get().c,
      skills: db.prepare("SELECT COUNT(*) AS c FROM skills WHERE status='published'").get().c,
      achievements: db.prepare("SELECT COUNT(*) AS c FROM achievements WHERE status='published'").get().c,
    },
  })
})

publicRouter.get('/projects', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase()
  const category = String(req.query.category || '').trim()
  let rows = db.prepare("SELECT * FROM projects WHERE status = 'published' ORDER BY sort_order, id").all().map(mapProject)
  if (category) rows = rows.filter((p) => p.category === category)
  if (q) rows = rows.filter((p) => `${p.title} ${p.summary} ${p.category} ${p.stack.join(' ')}`.toLowerCase().includes(q))
  res.json({ items: rows })
})

publicRouter.get('/projects/:slug', (req, res) => {
  const row = db.prepare("SELECT * FROM projects WHERE slug = ? AND status = 'published'").get(req.params.slug)
  if (!row) return res.status(404).json({ error: 'Project not found.' })
  res.json({ item: mapProject(row) })
})

publicRouter.get('/certificates', (req, res) => {
  const q = String(req.query.q || '').trim().toLowerCase()
  const category = String(req.query.category || '').trim()
  const sort = String(req.query.sort || 'featured')
  let rows = db.prepare("SELECT * FROM certificates WHERE status = 'published' ORDER BY sort_order, id").all().map(mapCertificate)
  if (category) rows = rows.filter((c) => c.category === category)
  if (q) rows = rows.filter((c) => `${c.title} ${c.issuer} ${c.credentialId} ${c.category} ${c.skills.join(' ')}`.toLowerCase().includes(q))
  if (sort === 'newest') rows.sort((a, b) => (b.issueDate || '').localeCompare(a.issueDate || ''))
  else if (sort === 'oldest') rows.sort((a, b) => (a.issueDate || '').localeCompare(b.issueDate || ''))
  else if (sort === 'az') rows.sort((a, b) => a.title.localeCompare(b.title))
  else rows.sort((a, b) => Number(b.featured) - Number(a.featured) || a.sortOrder - b.sortOrder)
  res.json({ items: rows })
})

publicRouter.get('/certificates/:id', (req, res) => {
  const row = db.prepare('SELECT * FROM certificates WHERE status = ? AND (id = ? OR slug = ?)')
    .get('published', Number(req.params.id) || -1, req.params.id)
  if (!row) return res.status(404).json({ error: 'Certificate not found or unpublished.' })
  res.json({ item: mapCertificate(row) })
})

publicRouter.get('/certificates/:id/verify', (req, res) => {
  const identifier = decodeURIComponent(req.params.id)
  const numericId = Number(identifier)
  const row = db.prepare('SELECT * FROM certificates WHERE status = ? AND (id = ? OR slug = ?)')
    .get('published', Number.isInteger(numericId) ? numericId : -1, identifier)
    || db.prepare('SELECT * FROM certificates WHERE status = ? AND credential_id = ?')
      .get('published', identifier)
  if (!row) return res.status(404).json({ valid: false, error: 'No published credential matches this identifier.' })
  res.json({
    valid: true,
    id: row.id,
    slug: row.slug,
    title: row.title,
    issuer: row.issuer,
    issueDate: row.issue_date,
    credentialId: row.credential_id,
    credentialUrl: row.credential_url,
    verifiedBy: 'Vishal R. portfolio credential registry',
    checkedAt: new Date().toISOString(),
  })
})

publicRouter.get('/skills', (_req, res) => {
  const rows = db.prepare("SELECT * FROM skills WHERE status = 'published' ORDER BY category, sort_order, name").all().map(mapSkill)
  res.json({ items: rows })
})

publicRouter.get('/education', (_req, res) => {
  res.json({ items: db.prepare("SELECT * FROM education WHERE status = 'published' ORDER BY sort_order, id").all().map(mapEducation) })
})

publicRouter.get('/internships', (_req, res) => {
  res.json({ items: db.prepare("SELECT * FROM internships WHERE status = 'published' ORDER BY sort_order, id").all().map(mapInternship) })
})

publicRouter.get('/achievements', (_req, res) => {
  res.json({ items: db.prepare("SELECT * FROM achievements WHERE status = 'published' ORDER BY sort_order, id").all().map(mapAchievement) })
})

publicRouter.get('/journey', (_req, res) => {
  res.json({ items: db.prepare("SELECT * FROM journey WHERE status = 'published' ORDER BY sort_order, id").all().map(mapJourney) })
})

publicRouter.get('/github', async (req, res) => {
  const data = await fetchGitHub(req.query.refresh === '1')
  res.setHeader('Cache-Control', 'public, max-age=600')
  res.json(data)
})

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(160),
  subject: z.string().trim().min(2).max(160),
  message: z.string().trim().min(10).max(4000),
  website: z.string().max(0).optional().or(z.literal('')), // honeypot
})

const contactLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 5,
  standardHeaders: true,
  legacyHeaders: false,
  message: { error: 'Too many messages submitted. Please try again later.' },
})

publicRouter.post('/contact', contactLimiter, async (req, res) => {
  const parsed = contactSchema.safeParse(req.body)
  if (!parsed.success) {
    return res.status(400).json({ error: 'Please check all fields (name, valid email, subject, message of at least 10 characters).' })
  }
  const { name, email, subject, message } = parsed.data
  const result = db.prepare('INSERT INTO contact_messages (name, email, subject, message) VALUES (?,?,?,?)')
    .run(name, email, subject, message)

  if (process.env.SMTP_HOST && process.env.CONTACT_NOTIFY_TO) {
    try {
      const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT || 587),
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      })
      await transporter.sendMail({
        from: process.env.SMTP_USER || 'portfolio@no-reply.local',
        to: process.env.CONTACT_NOTIFY_TO,
        replyTo: email,
        subject: `[Portfolio] ${subject}`,
        text: `From: ${name} <${email}>\n\n${message}`,
      })
    } catch (error) {
      console.warn('[contact] Message saved to database; SMTP notification failed:', error.message)
    }
  }

  res.status(201).json({ ok: true, id: Number(result.lastInsertRowid), message: 'Thank you — your message has been received.' })
})

export { plain }
