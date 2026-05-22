# Discovery Log — aibeam-web

## 2026-05-22 Phase 2 tsconfig
**What:** `import.meta.env` caused TS error — `Property 'env' does not exist on type 'ImportMeta'`
**Why it matters:** vue-tsc type check fails; CI would break on deploy
**Fix / Technique:** Added `"types": ["vite/client"]` to tsconfig.json compilerOptions

## 2026-05-22 Phase 2 PlayerCard
**What:** `player.items` arrives as `ItemLedger[]` (array) from backend — not a Map
**Why it matters:** Bot's `PlayerSummary.items` is a Map; serialized via `serializePlayers` to array before POST; frontend model must match
**Fix / Technique:** Frontend `report.ts` correctly types `items: ItemLedger[]`; `PlayerCard.vue` spreads array for sort: `[...props.player.items].sort(...)`
