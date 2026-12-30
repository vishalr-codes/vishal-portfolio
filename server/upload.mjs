import fs from 'node:fs'
import path from 'node:path'
import crypto from 'node:crypto'
import multer from 'multer'
import { db, STORAGE_DIR } from './db.mjs'

const MAX_CERT_BYTES = 10 * 1024 * 1024
const MAX_MEDIA_BYTES = 8 * 1024 * 1024

const ALLOWED = {
  certificate: new Set(['application/pdf', 'image/jpeg', 'image/png']),
  media: new Set(['image/jpeg', 'image/png', 'image/webp', 'image/svg+xml']),
}

export function detectMagic(buffer) {
  if (!Buffer.isBuffer(buffer) || buffer.length < 4) return null
  if (buffer.subarray(0, 4).toString('ascii') === '%PDF') return 'application/pdf'
  if (buffer[0] === 0x89 && buffer.subarray(1, 4).toString('ascii') === 'PNG') return 'image/png'
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'image/jpeg'
  if (buffer.subarray(0, 4).toString('ascii') === 'RIFF' && buffer.subarray(8, 12).toString('ascii') === 'WEBP') return 'image/webp'
  const head = buffer.subarray(0, 256).toString('utf8').trimStart()
  if (head.startsWith('<svg') || head.startsWith('<?xml')) return 'image/svg+xml'
  return null
}

function makeUploader(kind) {
  return multer({
    storage: multer.memoryStorage(),
    limits: { fileSize: kind === 'certificate' ? MAX_CERT_BYTES : MAX_MEDIA_BYTES, files: 1 },
    fileFilter: (_req, file, cb) => {
      if (!ALLOWED[kind]?.has(file.mimetype)) {
        return cb(new Error(`Unsupported file type. Allowed: ${[...ALLOWED[kind]].join(', ')}`))
      }
      cb(null, true)
    },
  }).single('file')
}

export function uploadHandler(kind) {
  const upload = makeUploader(kind)
  return (req, res, next) => {
    upload(req, res, (err) => {
      if (err) {
        const message = err.code === 'LIMIT_FILE_SIZE'
          ? `File too large. Maximum size is ${(kind === 'certificate' ? 10 : 8)} MB.`
          : err.message
        return res.status(400).json({ error: message })
      }
      if (!req.file) return res.status(400).json({ error: 'No file provided.' })
      const detected = detectMagic(req.file.buffer)
      if (!detected || !ALLOWED[kind].has(detected)) {
        return res.status(400).json({ error: 'File contents do not match an allowed format.' })
      }
      if (detected === 'image/svg+xml' && /<script|onload=|onerror=/i.test(req.file.buffer.toString('utf8'))) {
        return res.status(400).json({ error: 'SVG scripts are not permitted.' })
      }

      const ext = {
        'application/pdf': '.pdf',
        'image/png': '.png',
        'image/jpeg': '.jpg',
        'image/webp': '.webp',
        'image/svg+xml': '.svg',
      }[detected]
      const safeBase = path.basename(req.file.originalname || 'upload')
        .replace(/\.[^.]+$/, '')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/^-+|-+$/g, '')
        .slice(0, 48) || kind
      const filename = `${kind}-${safeBase}-${crypto.randomBytes(5).toString('hex')}${ext}`
      const targetDir = path.join(STORAGE_DIR, kind)
      fs.mkdirSync(targetDir, { recursive: true })
      fs.writeFileSync(path.join(targetDir, filename), req.file.buffer)

      const url = `/api/files/${kind}/${filename}`
      db.prepare('INSERT INTO media (filename, original_name, url, mime, size, kind) VALUES (?,?,?,?,?,?)')
        .run(filename, req.file.originalname || filename, url, detected, req.file.size, kind)

      res.status(201).json({
        file: {
          filename,
          originalName: req.file.originalname,
          url,
          mime: detected,
          size: req.file.size,
          kind,
        },
      })
    })
  }
}

export function serveStoredFile(req, res) {
  const { bucket, filename } = req.params
  if (!['certificate', 'media'].includes(bucket)) return res.status(404).end()
  if (!/^[a-z0-9][a-z0-9._-]{1,120}$/i.test(filename)) return res.status(400).end()

  // Draft certificate uploads stay private until their certificate record is published.
  if (bucket === 'certificate' && !req.admin) {
    const published = db.prepare("SELECT 1 FROM certificates WHERE status = 'published' AND file_url = ? LIMIT 1")
      .get(`/api/files/certificate/${filename}`)
    if (!published) return res.status(404).end()
  }

  const filePath = path.join(STORAGE_DIR, bucket, filename)
  if (!fs.existsSync(filePath)) return res.status(404).end()
  const ext = path.extname(filename).toLowerCase()
  const mime = { '.pdf': 'application/pdf', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml' }[ext]
  if (mime) res.setHeader('Content-Type', mime)
  res.setHeader('X-Content-Type-Options', 'nosniff')
  res.setHeader('Cache-Control', 'public, max-age=31536000, immutable')
  if (req.query.download === '1') {
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`)
  }
  res.sendFile(filePath)
}
