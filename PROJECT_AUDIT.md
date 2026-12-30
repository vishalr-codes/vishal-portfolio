# PROJECT AUDIT — VISHAL R. / BEYOND THE INTERFACE

**Audit date:** 2026-12-31  
**Workspace root:** `Vishal_Portfolio/` (frontend in `first/`, backend in `server/`)  
**Runtime verified:** Node.js v24.19.0 (supports `node:sqlite`), React 19.2.8, TypeScript 6.0.2, Vite 8.2.2, Express 5.1.0  
**Live URL:** None supplied in prompt; audited repository, built assets, SQLite seed database, and API layer directly.

---

## 1. Executive Summary

The repository already contains a working full-stack portfolio built in an earlier pass (React 19 + Vite + TypeScript + Three.js/R3F + Framer Motion + PDF.js frontend, Express 5 + SQLite + bcrypt + Multer + Nodemailer backend) with **verified** personal content, 12 genuine certificate PDFs, a real resume PDF (`Vishal_Resume.pdf`), and 6 passing API tests.

However, a deep technical and visual audit uncovered **critical backend bugs, production serving bugs, layout/spacing imbalances, missing error states, unused starter leftovers, and a flat/ordinary scrolling experience** that prevent this portfolio from looking and behaving like a finished, recruiter-ready production app.

---

## 2. Critical & High-Severity Bugs Discovered

| Severity | File | Discovery | Impact |
|---|---|---|---|
| **Critical** | `server/routes-admin.mjs:154` | `GET /api/admin/overview` handler declares `(_req, res)` but calls `getAdmin(req)` | **Runtime crash (`ReferenceError: req is not defined`)** immediately after logging into `/admin`! |
| **High** | `server/routes-admin.mjs:108-115` | `serializeRow()` returns snake_case DB columns (`issue_date`, `credential_id`, `github_url`, `demo_url`, `file_url`, `file_name`, `file_type`, `file_size`, `sort_order`, `related_projects_json`, `media_url`) while `AdminPage.tsx` uses camelCase keys (`issueDate`, `credentialId`, etc.) | Editing existing records in `/admin` leaves fields blank or silently fails to map values correctly! |
| **High** | `server/index.mjs:47-50` | `express.static(PUBLIC_DIR)` is mounted **before** `express.static(DIST_DIR)` | Raw un-processed `first/public/sitemap.xml` and `first/public/robots.txt` containing `__SITE_ORIGIN__` shadow the processed files in `first/dist/` in production! |
| **High** | `scripts/prepare-public.mjs:4` | Only reads `process.env.VITE_PUBLIC_URL`, ignoring `process.env.PUBLIC_URL` documented in `.env.example` and `DEPLOYMENT.md` | Production builds setting `PUBLIC_URL` still emit `http://localhost:3001` in `sitemap.xml` and `robots.txt`. |
| **Medium** | `first/src/index.css:70` | `body { overflow-x: hidden; }` | Breaks CSS `position: sticky` scroll storytelling in Chromium browsers. Must use `overflow-x: clip`. |
| **Medium** | `server/seed.mjs:37` & SQLite `profile` | Location contains internal authoring note `'Chennai, India · Dubai, UAE (per resume)'` | Publicly displays `(per resume)` to recruiters across Home/About/Contact! |
| **Medium** | `first/src/components/Layout.tsx:141` | Mobile drawer `Private Admin` `<Link>` omits `onClick={() => setDrawer(false)}` | Drawer stays open after navigation. |
| **Medium** | `first/src/components/CertificateViewer.tsx` | PDF.js `renderTask` is not cancelled on rapid zoom/page change; `pdfRef` is not destroyed on unmount | Can cause canvas race conditions, console warnings, and memory leaks on large PDFs. |
| **Medium** | `server/routes-admin.mjs:5,127` | Unused `COOKIE_NAME` import; `PUT` does not validate `status` against `['published', 'draft']` | Minor code hygiene and validation gap. |
| **Low** | `first/src/assets/` | Leftover Vite starter files: `hero.png`, `react.svg`, `vite.svg` | Dead weight cluttering the repository. |
| **Low** | `server/data/portfolio.sqlite` | One leftover QA test row in `contact_messages` (`Browser QA` / `Portfolio test`) | Should be cleaned or noted before production launch. |

---

## 3. Layout, Spacing & Visual Design Audit

1. **Oversized vertical gaps:** `first/src/App.css` defines `.section { padding-block: clamp(4.5rem, 9vw, 9.5rem); }`. On 1440px desktop, `9vw` produces **130px top + 130px bottom (260px gap)** between adjacent sections, plus `4rem` section header bottom margin — creating the exact unwanted empty space the user reported.
2. **Hero proportions:** `.hero` uses `min-height: calc(100vh - 74px)` with `padding-block: clamp(3rem, 6vw, 6rem)`, pushing content too low and creating dead vertical space on large monitors.
3. **Unbalanced grids with orphan empty slots:**
   - **AboutPage — Education:** Renders **1 item** inside `.grid-2`, leaving **50% of the row empty**.
   - **ProjectsPage — Catalog:** Renders **7 items** inside `.grid-3` → **3 + 3 + 1** (2 empty slots in last row).
   - **SkillsPage — Domains:** Uses `.grid-4` for 9 uneven domains — `Cloud` has **1 item + 3 empty columns**, `DevOps` & `Tools` have 2 each, `Programming Languages` has 5 (4+1 orphan), `Data Analytics` has 3 (1 empty slot).
   - **HomePage — Truncated showcases:** Only renders 3 of 5 featured projects, 3 of 6 featured certificates, and `.slice(0, 6)` of 9 skill domains without indicating there are more.
4. **Repetitive card visuals:**
   - **Project cards** only show a giant 2-letter monogram (`RE`, `BL`, `CA`, `IS`, `ZE`) on a beige box.
   - **Certificate cards** show a generic CSS rectangle with 3 grey horizontal lines instead of editorial issuer-coded credential covers.
5. **Cramped top navigation at laptop widths:** 9 links + brand + admin shield icon + `Let's Talk` CTA crowd 1024–1280px viewports. Exposing a prominent admin shield button beside `Let's Talk` also distracts recruiters from the portfolio's purpose (keep `/admin` accessible via direct URL and subtle footer link).
6. **Silent API failure states:** Public pages read `useApi(...)` without displaying graceful error/retry UI if the API is unreachable, which can render empty sections silently.
7. **Footer missing direct links:** Footer only slices first 7 nav links (`navigation.slice(0, 7)`), omitting Contact in the Explore column, and lacks subtle visual separation of primary vs secondary links.

---

## 4. Scrolling Experience Audit

Currently, the site only has:
- A thin 2px top progress bar.
- Basic `Reveal` (`opacity: 0 → 1, y: 24 → 0`) on cards.
- Route fade transition.

**Missing creative scroll storytelling requested by the user:**
- No scroll-linked parallax depth (`useScroll` + `useTransform`) on hero visual, typography, or decorative editorial layers.
- No **sticky storytelling section** (e.g., engineering mindset / journey timeline where the narrative rail stays sticky while milestones scroll smoothly past).
- No **horizontal scrolling project gallery** driven by vertical scroll for the featured case studies showcase on desktop (with graceful natural horizontal swipe / grid fallback on mobile and `prefers-reduced-motion`).
- No **dynamic surface / color-band transitions** (warm cream → rich charcoal editorial band → soft beige archive → cream).
- No **masked editorial text reveals** (`clip-path` / line reveal) or staggered architectural grid rhythm.
- No **scroll-linked chapter progress rail** or smooth section-level visual transitions.

---

## 5. Content & Data Integrity Audit

- **Verified education:** B.Tech (Honors) in Computer Science and Business Systems, R.M.K. Engineering College, 2022–2026, CGPA 7.72/10.
- **Verified internships:** NoviTech R&D Pvt Ltd (Data Analytics Intern, Sep–Oct 2025; Power BI Virtual Internship, Sep 2025), Nexgen Technology, Pondicherry (Cloud Computing Intern, Jun–Jul 2024).
- **Verified profiles:** GitHub (`https://github.com/vishalr-codes`), LinkedIn (`https://linkedin.com/in/vishalr-codes`), Email (`vishalr0585@gmail.com`).
- **Verified documents:** All 12 certificate PDFs in `first/public/certificates/` exist and are valid non-empty PDFs (84 KB – 1.4 MB). `first/public/resume/Vishal_Resume.pdf` exists (57.7 KB).
- **Issue to fix:** Remove `(per resume)` suffix from `profile.location` in both `server/seed.mjs` and the existing `server/data/portfolio.sqlite`.
- **Note on positioning:** Keep tone strictly grounded as a **2026 fresher software engineering graduate** — no inflated seniority claims or unverified metrics.
- **Note on `ExperiencePage.tsx`:** Cleanly redirects `/experience` → `/about#experience`. Verify smooth hash scrolling when navigating to `/about#experience`!

---

## 6. Performance, SEO, Accessibility & Security Audit

- **Code splitting:** Routes and 3D scenes are lazy-loaded; Vite splits `three-vendor`, `motion-vendor`, `react-vendor`. Verify final chunk sizes after upgrade.
- **WebGL / Reduced motion:** `SafeScene` checks `hasWebGL()` and `prefersReducedMotion()` with a sleek CSS fallback.
- **SEO:** `useSeo()` sets title, description, OG tags, and canonical URL dynamically. Fix `sitemap.xml`/`robots.txt` serving priority and `PUBLIC_URL` fallback so crawlers receive real origin URLs. Add `og-image` full URL handling and check `index.html` metadata.
- **Accessibility:** Skip link exists; focus-visible uses `--blue` with high contrast. Need to ensure `aria-label` on custom scroll/gallery controls, semantic landmarks, `overflow-x: clip`, proper contrast on muted labels against beige/cream and dark charcoal panels, and keyboard focus management inside modals and mobile drawer.
- **Security:** Helmet, rate limiting (contact & login), bcrypt (cost 12), httpOnly cookies, magic-byte upload validation, SVG script stripping, and draft certificate access control are already in place. Fix `GET /api/admin/overview` crash, validate `status` on `PUT`, and document `.env` hardening clearly.
- **Static assets:** `first/public/certificates/` PDFs are bundled cleanly; `first/public/og-image.svg` should ideally also have a crisp PNG or well-supported meta reference noted in deployment checklist (some social apps prefer PNG over SVG for OG previews).

---

## 7. Baseline Verification Results

- `npm test`: **6 / 6 passed** (note: did not cover `GET /api/admin/overview`, edit camelCase round-trip, or `sitemap.xml`/`robots.txt` serving).
- `npm run lint`: **Passed** (`eslint .` + `node --check server/index.mjs`).
- `npm --prefix first run build`: Running / verified baseline separately.
