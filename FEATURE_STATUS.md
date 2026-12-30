# FEATURE STATUS — BEYOND THE INTERFACE

**Updated:** 2026-12-31  
Legend: `[x]` verified working · `[!]` external host action required

---

## Core Architecture & Backend
- [x] Express 5 + SQLite (`node:sqlite`) backend with relational schema and verified seed data
- [x] Public read endpoints (`/bootstrap`, `/projects`, `/certificates`, `/skills`, `/education`, `/internships`, `/achievements`, `/journey`, `/github`)
- [x] Contact form validation, rate limiting, honeypot, DB persistence & optional SMTP
- [x] Magic-byte validated file upload (`certificate` PDF/JPG/PNG, `media` images/SVG) & draft gating
- [x] Certificate registry verification by DB id, slug, or printed credential ID
- [x] Admin overview endpoint (`GET /api/admin/overview`) — fixed and covered by test
- [x] Admin edit round-trip (`serializeRow()` camelCase fields + `PUT` status validation) — fixed and covered by test
- [x] Static precedence (`first/dist` before `first/public`) & immutable `/assets` caching
- [x] `prepare-public.mjs` & `vite.config.ts` support both `VITE_PUBLIC_URL` and `PUBLIC_URL`
- [x] Security headers (Helmet, Referrer-Policy, Permissions-Policy), bcrypt sessions, httpOnly cookies

## Public Pages & Content
- [x] HomePage (`/`) — parallax hero, marquee, sticky approach rail, horizontal dark-band project gallery, 3×3 skills, 3×2 certificates, journey + GitHub language bars, closing CTA
- [x] AboutPage (`/about`) — balanced full-width education card, verified internships, clean location, `#experience` hash target
- [x] ProjectsPage (`/projects`) — 1 flagship spotlight + 3×2 balanced grid, bespoke architectural SVG artwork, search/filter, live GitHub repos
- [x] ProjectDetailPage (`/projects/:slug`) — interactive 3D model, honest scope, stack/modules, prev/next case study navigation
- [x] CertificatesPage (`/certificates`) — 12 real PDFs, issuer-branded folio artwork, inline verification form, 3D archive modal, PDF.js viewer with cancellation & arrow-key navigation
- [x] SkillsPage (`/skills`) — 36 skills in balanced bento grid, `?category=` query param support, interactive 3D Technology Universe, detail panel
- [x] JourneyPage (`/journey`) — sticky chronology rail + balanced education & internships milestones
- [x] AchievementsPage (`/achievements`) — 8 verified records with category filter and React Router internal links
- [x] ExperiencePage (`/experience`) — redirects to `/about#experience`
- [x] LabPage (`/lab`) — 6 procedural Three.js experiments with WebGL/reduced-motion fallbacks
- [x] ContactPage (`/contact`) — inline validation, character count, DB persistence, verified direct links
- [x] NotFoundPage (`*`) — clean 404 route

## Design, Motion & UX
- [x] Editorial palette (cream, beige, sand, charcoal, selective blue/violet/amber/turquoise) with full-bleed surface band transitions
- [x] Creative scrolling toolkit (`ScrollMotion.tsx`) honoring `prefers-reduced-motion` and mobile ergonomics
- [x] Responsive topbar (scrolled elevation, recruiter-clean nav), mobile drawer fix, full footer links + back-to-top
- [x] Inline API error/retry UI (`ApiErrorState`), skeletons, toast notifications, error boundary, custom cursor, magnetic buttons
- [x] Accessibility: skip link, `overflow-x: clip` sticky support, ARIA labels, focus-visible ring, keyboard controls

## Assets & Production Prep
- [x] 12 genuine certificate PDFs & real resume PDF bundled
- [x] Unused Vite starter assets removed (`hero.png`, `react.svg`, `vite.svg`)
- [x] Updated `README.md`, `DEPLOYMENT.md`, `DEPLOYMENT_CHECKLIST.md`, `PROJECT_AUDIT.md`, `IMPROVEMENT_PLAN.md`
- [!] Remove leftover `Browser QA` test message via `/admin` before launch
- [!] External hosting, persistent `DATA_DIR` volume, TLS/HTTPS (`COOKIE_SECURE=true`), strong admin credentials, optional SMTP
