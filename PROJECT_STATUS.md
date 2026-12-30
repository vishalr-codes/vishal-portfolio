# PROJECT STATUS

**Updated:** 2026-12-31

## Technology Stack
- **Frontend:** React 19, TypeScript 6, Vite 8, React Router 7, Framer Motion 13, Three.js / React Three Fiber / Drei, PDF.js 6, Lucide React
- **Backend:** Express 5, SQLite (`node:sqlite`), bcryptjs, Multer, Helmet, express-rate-limit, Zod, Nodemailer

## Implemented & Verified
- Creative editorial scrolling experience: scroll-linked parallax hero, masked typography reveals, velocity marquee, sticky storytelling rails, scroll-driven horizontal featured projects gallery (with mobile swipe & keyboard buttons), chapter progress rail, and alternating cream / charcoal / beige surface bands.
- Balanced layouts with zero orphan grid slots across Home (3×3 skills, 3×2 certificates), About (full-width balanced education card), Projects (1 flagship spotlight + 3×2 grid), Skills (bento domain cards + `?category=` deep linking), Journey (sticky chronology), Achievements, Lab, and Contact.
- Bespoke architectural SVG covers for all 7 verified projects and issuer-branded folio cards for all 12 real certificate PDFs.
- Fixed critical backend & production bugs: `GET /api/admin/overview` crash, `serializeRow()` camelCase edit round-trip, `PUT` status validation, `DIST_DIR` vs `PUBLIC_DIR` static precedence for `sitemap.xml`/`robots.txt`, and `PUBLIC_URL` env support in `prepare-public.mjs` & `vite.config.ts`.
- Cleaned `(per resume)` internal note from `profile.location` and removed unused Vite starter assets (`hero.png`, `react.svg`, `vite.svg`).
- Hardened `CertificateViewer.tsx` with PDF.js task cancellation, `loadingTask.destroy()` cleanup, and arrow-key pagination.
- Added inline `ApiErrorState` retry handling, prev/next project case study links, inline credential-ID verification form, contact validation & character counter, and mobile drawer close fix.

## Remaining External / Hosting Steps
- Provision Node.js 22.5+ host with a persistent volume mounted at `DATA_DIR`.
- Configure production `PUBLIC_URL`, `VITE_PUBLIC_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `COOKIE_SECURE=true`.
- Optionally configure SMTP credentials and remove the leftover `Browser QA` test contact message via `/admin`.
- Run final live smoke checks from `DEPLOYMENT_CHECKLIST.md` after deploying.
