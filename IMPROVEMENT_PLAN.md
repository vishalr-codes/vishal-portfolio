# IMPROVEMENT PLAN — VISHAL R. / BEYOND THE INTERFACE

**Updated:** 2026-12-31  
**Approach:** Enhance, fix, and elevate the existing full-stack portfolio without rebuilding from scratch.

---

## Priority Matrix

| Priority | Phase | Scope | Status |
|---|---|---|---|
| **P0** | Phase 1 | Deep repository audit & documentation (`PROJECT_AUDIT.md`, `IMPROVEMENT_PLAN.md`, `FEATURE_STATUS.md`, `DEPLOYMENT_CHECKLIST.md`) | Done |
| **P0** | Phase 2 | Backend & production bugs: `/api/admin/overview` crash, `serializeRow()` camelCase mapping, `DIST_DIR` vs `PUBLIC_DIR` static precedence, `PUBLIC_URL` in `prepare-public.mjs`, clean `(per resume)` from seed + SQLite, remove unused assets, add `PUT` status validation | Done |
| **P0** | Phase 2 | Layout, spacing & empty-slot fixes: tightened vertical section rhythm, `overflow-x: clip` sticky support, About education full-width card, Projects 1+6 spotlight layout, Skills balanced bento clusters, `#experience` hash scroll, inline API error/retry states | Done |
| **P1** | Phase 3 | Creative scrolling experience: hero parallax, velocity marquee, sticky storytelling rails, scroll-driven horizontal projects gallery (with mobile swipe & keyboard controls), alternating cream/charcoal/beige surface bands, masked editorial text reveals, desktop chapter progress rail | Done |
| **P1** | Phase 3 | Visual & bespoke graphic upgrades: architectural SVG artwork for all 7 projects, issuer-branded folio cards for all 12 certificates, cleaner recruiter-focused topbar, complete footer with back-to-top | Done |
| **P1** | Phase 4 | Functional & interactive hardening: PDF.js task cancellation & `loadingTask.destroy()`, mobile drawer close fix, prev/next project navigation, inline credential verification form, Skills `?category=` deep link, Contact inline validation & char counter, GitHub language bars | Done |
| **P2** | Phase 5 | Testing, SEO, accessibility & production build verification | Done |
| **P2** | Phase 6 | Production readiness docs & live server smoke check | Done |

---

## Exact Next Step
Deploy to a Node.js 22.5+ host with a persistent volume at `DATA_DIR`, configure production environment variables, delete the leftover `Browser QA` test message from `/admin`, and complete the post-deploy checks in `DEPLOYMENT_CHECKLIST.md`.
