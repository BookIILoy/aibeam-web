# Project Progress — aibeam-web

## Current State
Phase: 2 — UI Parity & Deploy Prep
Last completed step: KPI stats, item sort, tile order updated to match bot HTML output; pushed to GitHub
Next action: Deploy to Cloudflare Pages — connect GitHub repo, set `VITE_API_URL` to Railway backend URL
Last updated: 2026-05-22

## Phase Completion
✅ Phase 1 — Initial Vue 3 MVC (router, store, service, components)
✅ Phase 2 — UI Parity with Bot HTML (KPI stats, item sort, tile order, tsconfig fix)
⬜ Phase 3 — Cloud Deploy (Cloudflare Pages, production VITE_API_URL)

## Files Modified This Session
- src/views/ReportView.vue (KPI row: Total, Unresolved, Returned via Trade, Resolved Self)
- src/store/reportStore.ts (added tradeCount computed)
- src/components/PlayerCard.vue (item priority sort: missing > deposited > trade > death)
- src/components/ItemTile.vue (tile order: red first, then gray, blue, death — matches HTML)
- tsconfig.json (added vite/client to types — fixes import.meta.env TS error)
- .env (VITE_API_URL set to http://localhost:3001 for local dev)

## Decisions Made
- KPI stats match htmlBuilder.js exactly: split "Resolved" into "Returned via Trade" + "Resolved (Self)"
- Item tile order: red (missing) first — most important signal shown first
- Item sort by priority per card matches the HTML section ordering
