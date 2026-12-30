<<<<<<< HEAD
# Vishal R. — Beyond the Interface

A production-ready interactive developer portfolio built with **React 19, TypeScript, Vite, Framer Motion, Three.js / React Three Fiber, PDF.js**, and an **Express 5 + SQLite (`node:sqlite`)** backend with a private content management system.

## Highlights

- **Creative Editorial Scrolling**: Scroll-linked parallax hero, masked typographic reveals, subtle velocity marquee, sticky storytelling rails, scroll-driven horizontal featured projects gallery (with mobile swipe & keyboard controls), chapter progress rail, and alternating cream / charcoal / beige surface bands.
- **Verified Content & Bespoke Artwork**: 7 project case studies with custom architectural SVG visuals and prev/next navigation, 12 genuine certificate PDFs with issuer-branded folio cards, 36 skills in a balanced 3×3 / bento universe, verified education & internships, achievements, and live cached GitHub repositories.
- **In-App PDF.js Viewer**: Renders real certificate PDFs with page navigation (buttons & arrow keys), zoom, task cancellation, download, and credential-ID registry verification.
- **Interactive 3D Lab**: Procedural Three.js scenes (Digital Core, Technology Universe, Project Worlds, Knowledge Archive, and 6 Lab experiments) with automatic WebGL and `prefers-reduced-motion` fallbacks.
- **Private CMS (`/admin`)**: bcrypt-hashed admin login, httpOnly session cookies, rate limiting, CRUD with publish/draft gating, magic-byte validated PDF/image uploads, and contact message inbox.

## Requirements

- **Node.js 22.5 or newer** (for built-in `node:sqlite`)
- **npm**

## Local Development

```powershell
Copy-Item .env.example .env
npm install
npm run dev
```

Set strong `ADMIN_EMAIL` and `ADMIN_PASSWORD` values in `.env` before signing into `/admin`.

## Production Build & Run

```powershell
npm run build
npm start
```

Open `http://localhost:3001`.

## Verification Commands

```powershell
npm test        # Express + SQLite API, auth, upload, publish gating & serialization tests
npm run lint    # ESLint (frontend) + Node syntax check (backend)
npm run build   # Frontend TypeScript check, Vite build & robots/sitemap origin substitution
```

## Documentation

- [PROJECT_AUDIT.md](./PROJECT_AUDIT.md) — Deep repository, bug, spacing, and visual audit
- [IMPROVEMENT_PLAN.md](./IMPROVEMENT_PLAN.md) — Prioritized improvement plan and completion log
- [FEATURE_STATUS.md](./FEATURE_STATUS.md) — Verified feature matrix
- [DEPLOYMENT.md](./DEPLOYMENT.md) — Hosting setup & operations guide
- [DEPLOYMENT_CHECKLIST.md](./DEPLOYMENT_CHECKLIST.md) — Pre-deploy and live smoke checklist

## Security Notes

- Never commit `.env` or production secrets.
- Use a unique 16+ character `ADMIN_PASSWORD` in production.
- Set `COOKIE_SECURE=true` behind HTTPS.
- Mount `DATA_DIR` on persistent disk storage so SQLite and uploads survive redeploys.
- Uploaded certificate files remain inaccessible to the public until linked to a published certificate.
=======
# vishal-portfolio
A modern, interactive developer portfolio showcasing my projects, technical skills, experience, certifications, and achievements through a creative UI/UX, immersive animations, and responsive design.
>>>>>>> d6d763630fb15c8f8f6d8cce9c531d25d06ad169
