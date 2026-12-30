# REMAINING TASKS

**Updated:** 2026-12-31

## Completed in this pass
- Fixed `GET /api/admin/overview` `ReferenceError` (`req` vs `_req`).
- Fixed `serializeRow()` camelCase mapping for `/admin` edit forms and added `PUT` status validation.
- Fixed `server/index.mjs` static precedence so processed `first/dist/sitemap.xml` and `robots.txt` override raw `first/public/` templates.
- Updated `scripts/prepare-public.mjs` and `first/vite.config.ts` to support `PUBLIC_URL` as well as `VITE_PUBLIC_URL`.
- Removed `(per resume)` from `server/seed.mjs` and `server/data/portfolio.sqlite`.
- Deleted unused template leftovers (`first/src/assets/hero.png`, `react.svg`, `vite.svg`).
- Implemented creative scrolling toolkit (`ScrollMotion.tsx`): masked reveals, parallax layer, velocity marquee, sticky storytelling rail, scroll-driven horizontal showcase, and chapter progress rail.
- Added bespoke SVG artwork (`Artwork.tsx`) for all 7 projects and issuer-branded folio covers for all 12 certificates.
- Tightened vertical rhythm, changed `body { overflow-x: clip }`, added cream/charcoal/beige editorial bands, and fixed unbalanced grids across Home, About, Projects, and Skills.
- Hardened `CertificateViewer.tsx` (render-task cancellation, `loadingTask.destroy()` cleanup, keyboard navigation), `Layout.tsx` (scrolled topbar, removed admin shield from recruiter nav, mobile drawer close, full footer Explore links), `ProjectsPage.tsx` (1+6 spotlight), `ProjectDetailPage.tsx` (prev/next links), `CertificatesPage.tsx` (inline verify form), `SkillsPage.tsx` (bento + `?category=`), `ContactPage.tsx` (inline validation + char count), and `seo.ts` (Twitter tags).
- Expanded `tests/api.test.mjs` to 7 passing tests covering `/api/admin/overview`, camelCase serialization, status validation, and location cleanliness.
- Updated `PROJECT_AUDIT.md`, `IMPROVEMENT_PLAN.md`, `FEATURE_STATUS.md`, `DEPLOYMENT_CHECKLIST.md`, `DEPLOYMENT.md`, `README.md`, and `PROJECT_STATUS.md`.

## Remaining (external hosting only)
1. Deploy to a Node.js 22.5+ host (Render, Railway, Fly.io, or VPS) with a persistent volume at `DATA_DIR`.
2. Configure production `PUBLIC_URL`, `VITE_PUBLIC_URL`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `COOKIE_SECURE=true`, and optional SMTP / `GITHUB_TOKEN`.
3. Remove the leftover `Browser QA` test contact message in `/admin` → Messages before sharing publicly.
4. Consider exporting `og-image.svg` to a 1200×630 PNG for maximum social-preview compatibility.
5. Run the post-deploy smoke checks in `DEPLOYMENT_CHECKLIST.md`.
