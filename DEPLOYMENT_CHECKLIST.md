# DEPLOYMENT CHECKLIST — VISHAL R. PORTFOLIO

Use this checklist before and immediately after publishing the portfolio URL on your resume.

## 1. Hosting Architecture Recommendation
Because this app uses **Express 5 + SQLite (`node:sqlite`) + persistent disk uploads**, deploy it as a **single Node.js 22.5+ web service** with a persistent disk volume attached.
- **Recommended hosts:** Render (Web Service + Persistent Disk), Railway (Service + Volume), Fly.io (App + Volume), or a Linux VPS with Nginx/Caddy TLS.
- **Why not static-only Netlify/Vercel?** Those hosts cannot persist SQLite writes or disk uploads without migrating the backend to an external database/object store.

## 2. Environment Variables (Required)
- [ ] `NODE_ENV=production`
- [ ] `PORT` (provided automatically by most platforms, default `3001`)
- [ ] `PUBLIC_URL=https://your-live-domain.example` (no trailing slash)
- [ ] `VITE_PUBLIC_URL=https://your-live-domain.example` (matches `PUBLIC_URL` during build)
- [ ] `ADMIN_EMAIL=your-real-admin-email@domain.com`
- [ ] `ADMIN_PASSWORD=<strong unique 16+ char password>`
- [ ] `DATA_DIR=/path/to/persistent/volume`
- [ ] `COOKIE_SECURE=true` (mandatory behind HTTPS)

## 3. Environment Variables (Optional)
- [ ] `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, `CONTACT_NOTIFY_TO=vishalr0585@gmail.com` (contact form always saves to SQLite even without SMTP)
- [ ] `GITHUB_TOKEN` (raises GitHub API rate limit; app works without it using server-side caching)

## 4. Pre-Deploy Verification
- [ ] `npm test` passes (all backend & serving integration tests green)
- [ ] `npm run lint` passes (ESLint + server syntax check clean)
- [ ] `npm run build` succeeds with zero TypeScript or bundler errors
- [ ] `.env` is NOT committed or exposed; `.env.example` contains only placeholder values
- [ ] Clean out any QA test messages from `contact_messages` via `/admin` before going live
- [ ] Verify `first/public/resume/Vishal_Resume.pdf` is your latest resume version
- [ ] Verify no placeholder text, fake links, or `(per resume)` notes appear anywhere

## 5. Persistent Storage & Backup
- [ ] Mount persistent volume at `DATA_DIR` before first start
- [ ] Confirm read/write permissions for the Node process
- [ ] Schedule periodic backups of:
  - `DATA_DIR/portfolio.sqlite`
  - `DATA_DIR/storage/certificate/`
  - `DATA_DIR/storage/media/`

## 6. Post-Deploy Live Smoke Checks
- [ ] `GET /api/health` returns `200 { ok: true }`
- [ ] `GET /robots.txt` and `GET /sitemap.xml` show your real HTTPS domain (NOT `__SITE_ORIGIN__` or `localhost`)
- [ ] Direct browser load and hard refresh work on every nested route: `/`, `/about`, `/projects`, `/projects/recallmap`, `/skills`, `/certificates`, `/journey`, `/achievements`, `/lab`, `/contact`, `/admin`
- [ ] Resume download (`/resume/Vishal_Resume.pdf`) works and opens cleanly
- [ ] Certificate PDF modal renders real PDF pages, zooms, and downloads cleanly
- [ ] Contact form submits, shows success message, and persists inside `/admin` → Messages
- [ ] `/admin` login succeeds, Overview loads counts without error, editing an existing certificate preserves all fields, and unpublished drafts stay hidden from public endpoints
- [ ] Check mobile (375px), tablet (768px), laptop (1280px), and desktop (1440px+) viewports
- [ ] Test social sharing preview metadata using Open Graph debugger (consider adding a PNG copy of `og-image` if LinkedIn/WhatsApp preview skips SVG)
- [ ] Confirm browser console has zero critical errors and zero failed network requests
