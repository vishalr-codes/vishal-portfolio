import crypto from 'node:crypto'
import bcrypt from 'bcryptjs'
import { db, plain } from './db.mjs'

export const COOKIE_NAME = 'vishal_admin_session'
const SESSION_DAYS = 7

export function ensureAdminBootstrap() {
  const email = (process.env.ADMIN_EMAIL || '').trim().toLowerCase()
  const password = process.env.ADMIN_PASSWORD || ''
  const existing = db.prepare('SELECT COUNT(*) AS c FROM admins').get().c
  if (existing === 0) {
    if (!email || password.length < 8) {
      console.warn('[auth] No admin account and ADMIN_EMAIL/ADMIN_PASSWORD (min 8 chars) not set. Admin login unavailable until configured.')
      return
    }
    const hash = bcrypt.hashSync(password, 12)
    db.prepare('INSERT INTO admins (email, password_hash, name) VALUES (?, ?, ?)').run(email, hash, 'Portfolio Administrator')
    console.log('[auth] Bootstrap admin account created.')
  } else if (email && password.length >= 8) {
    const admin = db.prepare('SELECT * FROM admins WHERE email = ?').get(email)
    if (admin && bcrypt.compareSync(password, admin.password_hash)) {
      // Credentials unchanged; no action needed.
    }
  }
}

export function createSession(res, adminId) {
  const token = crypto.randomBytes(32).toString('hex')
  const expires = new Date(Date.now() + SESSION_DAYS * 86400_000).toISOString()
  db.prepare('INSERT INTO sessions (token, admin_id, expires_at) VALUES (?, ?, ?)').run(token, adminId, expires)
  res.cookie(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.COOKIE_SECURE === 'true',
    path: '/',
    maxAge: SESSION_DAYS * 86400_000,
  })
  return token
}

export function destroySession(req, res) {
  const token = req.cookies?.[COOKIE_NAME]
  if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
  res.clearCookie(COOKIE_NAME, { path: '/' })
}

export function getAdmin(req) {
  const token = req.cookies?.[COOKIE_NAME]
  if (!token) return null
  const row = db.prepare(`SELECT a.id, a.email, a.name, s.expires_at
    FROM sessions s JOIN admins a ON a.id = s.admin_id WHERE s.token = ?`).get(token)
  if (!row) return null
  if (new Date(row.expires_at).getTime() < Date.now()) {
    db.prepare('DELETE FROM sessions WHERE token = ?').run(token)
    return null
  }
  return plain({ id: row.id, email: row.email, name: row.name })
}

export function attachAdmin(req, _res, next) {
  req.admin = getAdmin(req)
  next()
}

export function requireAdmin(req, res, next) {
  const admin = req.admin ?? getAdmin(req)
  if (!admin) return res.status(401).json({ error: 'Authentication required.' })
  req.admin = admin
  next()
}

export function verifyCredentials(email, password) {
  const row = db.prepare('SELECT * FROM admins WHERE email = ?').get(String(email || '').trim().toLowerCase())
  if (!row || !bcrypt.compareSync(String(password || ''), row.password_hash)) return null
  return plain({ id: row.id, email: row.email, name: row.name })
}
