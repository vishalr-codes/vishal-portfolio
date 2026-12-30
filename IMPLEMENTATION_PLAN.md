# IMPLEMENTATION PLAN — BEYOND THE INTERFACE

## Guiding constraints
- Preserve and upgrade `first/` (existing Vite + React + TS app); do not discard working routing or dependencies.
- Never invent employment, clients, awards, stats, credential IDs, or results. All content sourced from verified resume PDFs, certificate documents, `vishalr-codes` README, RECALLMAP README, and the live GitHub API.
- No dead buttons, no fake integrations, no localStorage-as-database.
- Every phase: run build/tests, fix issues, update `FEATURE_STATUS.md`.

---

## Architecture

```
Vishal_Portfolio/
├── first/                         # Existing Vite + React 19 + TS frontend (upgraded)
│   ├── public/
│   │   ├── certificates/          # Curated real certificate PDFs/PNGs
│   │   ├── resume/Vishal_Resume_New.pdf
│   │   ├── favicon.svg, icons.svg, og-image.svg, robots.txt, sitemap.xml
│   ├── src/
│   │   ├── components/            # Layout, Nav, Footer, Cursor, Magnetic, Reveal, ErrorBoundary, etc.
│   │   ├── three/                 # Lazy-loaded 3D scenes (DigitalCore, KnowledgeArchive, TechUniverse, Lab...)
│   │   ├── pages/                 # All required routes, lazy-loaded
│   │   ├── lib/                   # API client, SEO hook, capability detection
│   │   ├── data/                  # Verified seed content + GitHub snapshot
│   │   └── styles/                # Design tokens + modular stylesheets
├── server/                        # New Node/Express + SQLite backend
│   ├── index.mjs                  # App entry, static serving, SPA fallback
│   ├── db.mjs                     # Schema, migrations, seed from verified data
│   ├── auth.mjs                   # Sessions, bcrypt, cookies, RBAC
│   ├── routes/                    # public.mjs, admin.mjs, contact.mjs, github.mjs
│   ├── upload.mjs                 # Multer + magic-byte validation + storage
│   └── storage/                   # Persistent uploaded files (gitignored)
├── .env.example
├── README.md
├── DEPLOYMENT.md
├── PROJECT_AUDIT.md
├── FEATURE_STATUS.md
└── package.json                   # Root scripts: dev, build, start, test
```

## Phase breakdown

### Phase 1 — Repository audit & architecture (COMPLETE)
- Full source, dependency, route, content, asset, responsive, and deployment audit.
- Verified real data from resume PDFs, certificate ZIP, project READMEs, GitHub API.
- Deliverables: `PROJECT_AUDIT.md`, `IMPLEMENTATION_PLAN.md`, `FEATURE_STATUS.md`.

### Phase 2 — Design system & global UI/UX
- Color tokens (cream/beige/sand/charcoal/graphite + 5 selective accents), typography (Space Grotesk, Cormorant Garamond, Manrope), spacing, radii, elevation.
- Persistent navigation with active indicators, mobile drawer, breadcrumbs, footer, skip link, page transitions, custom cursor, magnetic buttons, scroll reveals, toast system, skeleton loaders, WebGL/reduced-motion guards, ErrorBoundary.
- Replace `siteData.ts` with verified content; add real resume & certificate assets.

### Phase 3 — Homepage & About
- Homepage: editorial hero with headline + role presentation, lazy-loaded signature **Digital Core** 3D sculpture with mouse/scroll responsiveness and graceful static fallback, intro, featured projects, expertise, featured certificates, education preview, GitHub showcase, contact CTA.
- About: storytelling layout, background, philosophy, interests, aspirations, interactive milestones, scroll animations.

### Phase 4 — Projects & case studies
- Data-driven from backend with verified seed; category/tech filters, search, preview modal, 3D hover tilt, screenshot/visual gallery, architecture diagram, prev/next navigation.
- Exceptional RECALLMAP case study reflecting its real, honestly documented development status.
- Real GitHub links for all projects; no fake live demos.

### Phase 5 — Certificate management & viewer
- **THE KNOWLEDGE ARCHIVE**: gallery with real bundled certificates + admin-uploaded certificates; search, category filter, sort, featured, full-screen viewer with zoom, PDF/image preview, download, credential info, verification route (`/certificates/verify/:id` or credential detail), prev/next.
- Backend-backed storage (`server/storage` + `/api/files/certificates/:filename`), published-only public access.

### Phase 6 — Admin dashboard & backend
- Express API + SQLite schema + seeded verified data.
- Auth: bcrypt + httpOnly signed session, login/logout/me, CSRF-safe same-site cookies, rate limiting, input validation (zod), server-side RBAC.
- CRUD modules: Overview, Certificates (with real upload), Projects, Skills, Education, Internships, Achievements, About/Profile, Media Library, Site Settings.
- Contact form persistence + optional SMTP; cached GitHub proxy.

### Phase 7 — Skills, Journey & Achievements
- Skills: interactive **Technology Universe** 3D/layered visualization, detail panels, category filter, search, learning status (honest proficiency), related project links, admin-editable.
- `/journey`: education + internships + academic milestones timeline (distinguishing types clearly).
- `/achievements`: verified milestones, category filters, featured, no fabricated counters.

### Phase 8 — 3D Lab & advanced interactions
- `/lab`: independently interactive experiments (neural network, particle field, technology galaxy, geometric sculpture, digital architecture, mouse-reactive shader-ish material), lazy-loaded with controls and performance guard.
- 3D Knowledge Archive and Project Worlds accents.

### Phase 9 — SEO, accessibility, performance
- Per-route titles/descriptions/OG/canonical, JSON-LD Person schema, sitemap, robots.txt, favicon, social preview image.
- Lazy routes + dynamic 3D imports, reduced-motion, keyboard navigation, ARIA, contrast, focus rings, error boundaries.

### Phase 10 — Testing & deployment prep
- TypeScript build, ESLint, backend API integration tests (auth, permissions, upload, CRUD, contact, public/private separation), production server smoke test, responsive checks, docs (`README.md`, `DEPLOYMENT.md`, `.env.example`).
- Honest status reporting: deployment to an external host is only claimed after actual deployment; local production build + server test is performed and documented.

---

## Data honesty policy
- **Verified & included:** B.Tech (Honors) CSBS, RMK Engineering College, 2022–2026, CGPA 7.72/10; NoviTech R&D Data Analytics Intern (Sep–Oct 2025); Nexgen Technology Cloud Computing Intern (Jun–Jul 2024); 3rd Place TEDx Technical Speech; 16 real GitHub repos; 12 real certificates with real IDs and bundled documents; `vishalr0585@gmail.com`; `linkedin.com/in/vishalr-codes`; `github.com/vishalr-codes`; Chennai / Dubai context per resume.
- **Excluded:** invented statistics, fake credential IDs, fake demo URLs, fake employers/clients/awards/testimonials.
- **Proficiency labels:** `Practiced` / `Working knowledge` / `Exploring` — never percentage bars.
