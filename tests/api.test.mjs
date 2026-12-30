import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'

const tempDir = fs.mkdtempSync(path.join(os.tmpdir(), 'vishal-portfolio-test-'))
process.env.DATA_DIR = tempDir
process.env.ADMIN_EMAIL = 'admin@example.test'
process.env.ADMIN_PASSWORD = 'Test-Password-2026!'

const { createApp } = await import('../server/index.mjs')
const { db } = await import('../server/db.mjs')
const app = createApp()
const server = await new Promise((resolve) => {
  const s = app.listen(0, '127.0.0.1', () => resolve(s))
})
const base = `http://127.0.0.1:${server.address().port}`

test.after(async () => {
  await new Promise((resolve) => server.close(resolve))
  db.close()
  fs.rmSync(tempDir, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })
})

async function json(url, options = {}) {
  const res = await fetch(`${base}${url}`, options)
  return { status: res.status, body: await res.json(), headers: res.headers }
}

test('health and public bootstrap expose verified seed content', async () => {
  const health = await json('/api/health')
  assert.equal(health.status, 200)
  assert.equal(health.body.ok, true)

  const boot = await json('/api/public/bootstrap')
  assert.equal(boot.status, 200)
  assert.equal(boot.body.profile.email, 'vishalr0585@gmail.com')
  assert.equal(boot.body.profile.location.includes('per resume'), false)
  assert.equal(boot.body.counts.certificates, 12)
  assert.equal(boot.body.counts.projects, 7)
  assert.equal(boot.body.counts.skills, 36)
})

test('published certificates include real PDF files and registry verification', async () => {
  const list = await json('/api/public/certificates')
  assert.equal(list.body.items.length, 12)
  const oracle = list.body.items.find((c) => c.credentialId === '322155009DB23AIOCP')
  assert.ok(oracle)
  assert.equal(oracle.fileType, 'application/pdf')
  const doc = await fetch(`${base}${oracle.fileUrl}`)
  assert.equal(doc.status, 200)
  assert.equal(doc.headers.get('content-type'), 'application/pdf')
  const bytes = Buffer.from(await doc.arrayBuffer())
  assert.equal(bytes.subarray(0, 4).toString('ascii'), '%PDF')

  const verify = await json(`/api/public/certificates/${oracle.id}/verify`)
  assert.equal(verify.body.valid, true)
  assert.equal(verify.body.credentialId, '322155009DB23AIOCP')

  const verifyByCredentialId = await json('/api/public/certificates/322155009DB23AIOCP/verify')
  assert.equal(verifyByCredentialId.status, 200)
  assert.equal(verifyByCredentialId.body.valid, true)

  const invalid = await json('/api/public/certificates/NOT-A-REAL-ID/verify')
  assert.equal(invalid.body.valid, false)
})

test('public endpoints reject unpublished records', async () => {
  const missing = await json('/api/public/projects/not-a-project')
  assert.equal(missing.status, 404)
})

test('contact form validates input and persists valid messages', async () => {
  const bad = await json('/api/public/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'A', email: 'invalid', subject: 'Hi', message: 'short' }),
  })
  assert.equal(bad.status, 400)

  const good = await json('/api/public/contact', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name: 'Recruiter Test', email: 'test@example.com', subject: 'Opportunity', message: 'Hello, I would like to discuss an engineering role.' }),
  })
  assert.equal(good.status, 201)
  assert.equal(good.body.ok, true)
})

test('admin requires authentication and supports CRUD with publish gating', async () => {
  const unauth = await json('/api/admin/certificates')
  assert.equal(unauth.status, 401)

  const badLogin = await json('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.test', password: 'wrong-password' }),
  })
  assert.equal(badLogin.status, 401)

  const login = await json('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.test', password: 'Test-Password-2026!' }),
  })
  assert.equal(login.status, 200)
  const cookie = login.headers.get('set-cookie').split(';')[0]

  const created = await json('/api/admin/certificates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ title: 'Draft Test Credential', issuer: 'Test', category: 'Programming', status: 'draft', credentialId: 'DRAFT-999' }),
  })
  assert.equal(created.status, 201)
  const id = created.body.item.id
  assert.equal(created.body.item.status, 'draft')

  const publicList = await json('/api/public/certificates')
  assert.equal(publicList.body.items.some((c) => c.id === id), false)

  const updated = await json(`/api/admin/certificates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ status: 'published' }),
  })
  assert.equal(updated.status, 200)
  assert.equal(updated.body.item.status, 'published')

  const publicAfter = await json('/api/public/certificates')
  assert.equal(publicAfter.body.items.some((c) => c.id === id), true)

  const deleted = await json(`/api/admin/certificates/${id}`, { method: 'DELETE', headers: { Cookie: cookie } })
  assert.equal(deleted.status, 200)
})

test('real certificate upload validates magic bytes and hides drafts', async () => {
  const login = await json('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.test', password: 'Test-Password-2026!' }),
  })
  const cookie = login.headers.get('set-cookie').split(';')[0]

  const fake = new FormData()
  fake.append('file', new Blob(['not a pdf at all'], { type: 'application/pdf' }), 'fake.pdf')
  const badUpload = await json('/api/admin/upload', { method: 'POST', headers: { Cookie: cookie }, body: fake })
  assert.equal(badUpload.status, 400)

  const realPdf = new FormData()
  realPdf.append('file', new Blob(['%PDF-1.4\n1 0 obj<</Type/Catalog>>endobj\n%%EOF'], { type: 'application/pdf' }), 'genuine.pdf')
  const upload = await json('/api/admin/upload', { method: 'POST', headers: { Cookie: cookie }, body: realPdf })
  assert.equal(upload.status, 201)
  const fileUrl = upload.body.file.url

  // Unpublished upload is not publicly accessible
  const hidden = await fetch(`${base}${fileUrl}`)
  assert.equal(hidden.status, 404)

  // Admin can preview it
  const adminView = await fetch(`${base}${fileUrl}`, { headers: { Cookie: cookie } })
  assert.equal(adminView.status, 200)

  // Publish a certificate referencing it, then it becomes public
  const created = await json('/api/admin/certificates', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({
      title: 'Uploaded PDF Test', issuer: 'Test Issuer', category: 'Programming',
      status: 'published', fileUrl, fileName: 'genuine.pdf', fileType: 'application/pdf', fileSize: 49,
    }),
  })
  assert.equal(created.status, 201)
  const publicView = await fetch(`${base}${fileUrl}`)
  assert.equal(publicView.status, 200)
})

test('admin overview succeeds and list serialization exposes camelCase fields', async () => {
  const login = await json('/api/admin/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'admin@example.test', password: 'Test-Password-2026!' }),
  })
  const cookie = login.headers.get('set-cookie').split(';')[0]

  const overview = await json('/api/admin/overview', { headers: { Cookie: cookie } })
  assert.equal(overview.status, 200)
  assert.equal(overview.body.admin.email, 'admin@example.test')
  assert.equal(overview.body.counts.certificates, 13)

  const certs = await json('/api/admin/certificates', { headers: { Cookie: cookie } })
  assert.equal(certs.status, 200)
  const oracle = certs.body.items.find((c) => c.credentialId === '322155009DB23AIOCP')
  assert.ok(oracle)
  assert.equal(oracle.issueDate, '2025-09-11')
  assert.equal(oracle.fileType, 'application/pdf')

  const projects = await json('/api/admin/projects', { headers: { Cookie: cookie } })
  const recallmap = projects.body.items.find((p) => p.slug === 'recallmap')
  assert.ok(recallmap)
  assert.equal(recallmap.githubUrl, 'https://github.com/vishalr-codes/recallmap')

  const invalidStatus = await json(`/api/admin/certificates/${oracle.id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', Cookie: cookie },
    body: JSON.stringify({ status: 'bogus' }),
  })
  assert.equal(invalidStatus.status, 400)
})
