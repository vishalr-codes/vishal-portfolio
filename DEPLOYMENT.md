# Deployment Guide — Vishal R. Portfolio

## Architecture & Recommended Hosting

The Express 5 server serves both the REST API (`/api/*`), persistent uploads, and the built Vite SPA (`first/dist`). Because it persists data using SQLite (`node:sqlite`) and disk storage, deploy it as a **single Node.js 22.5+ web service** with a **persistent volume** attached:

- **Render** — Web Service + Persistent Disk mounted at `/var/data`
- **Railway** — Node Service + Volume mounted at `/data`
- **Fly.io** — App + Volume mounted at `/data`
- **VPS (Ubuntu + Nginx/Caddy)** — PM2 or systemd service behind TLS reverse proxy

## Required Environment Variables

Copy `.env.example` to `.env` (or configure in your hosting dashboard):

```env
NODE_ENV=production
PORT=3001
PUBLIC_URL=https://your-domain.example
VITE_PUBLIC_URL=https://your-domain.example
ADMIN_EMAIL=your-real-admin@domain.com
ADMIN_PASSWORD=replace-with-strong-unique-password
DATA_DIR=/path/to/persistent/volume
COOKIE_SECURE=true
```

## Optional Environment Variables

```env
SMTP_HOST=smtp.example.com
SMTP_PORT=587
SMTP_USER=your-smtp-user
SMTP_PASS=your-smtp-password
CONTACT_NOTIFY_TO=vishalr0585@gmail.com
GITHUB_TOKEN=ghp_optional_token_for_higher_rate_limit
```

> Contact form submissions are **always** persisted to SQLite (`contact_messages`) even when SMTP is not configured.

## Build & Start Commands

- **Build command:** `npm install && npm run build`
- **Start command:** `npm start`
- **Health check path:** `/api/health`

`npm run build` installs frontend deps, runs TypeScript (`tsc -b`), builds `first/dist`, and substitutes `PUBLIC_URL` / `VITE_PUBLIC_URL` into `first/dist/robots.txt` and `first/dist/sitemap.xml`. The Express server serves `first/dist` before `first/public` so processed SEO files take precedence.

## Persistence & Backups

Back up these paths from `DATA_DIR`:

- `portfolio.sqlite` (and WAL files if backed up hot; prefer SQLite `.backup` command)
- `storage/certificate/`
- `storage/media/`

## Post-Deploy Verification

Run every item in [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md), including nested route refreshes, `/robots.txt`, `/sitemap.xml`, `/resume/Vishal_Resume.pdf`, PDF certificate viewing, contact form persistence, and `/admin` login + overview + edit round-trip.
