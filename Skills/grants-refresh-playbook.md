# Grants refresh playbook (staff)

**Skill type:** Administrator — schemes catalogue + per-product grants overlay  
**Orchestrator:** *“grants refresh”*, *“refresh schemes”*, *“product grants integrator”*, *“marketplace grants check”* → this file  
**Parent:** `Skills/agents-data-refresh-playbook.md`  
**Last updated:** 30 Nov 2026

---

## Which docs are current (use these)

| Priority | Document | Use for |
|----------|----------|---------|
| ⭐ **1** | **`AGENTS.md`** → Grants & schemes section | Canonical repo rules (2026) |
| ⭐ **2** | **`Skills/product-addition-workflow.md`** | Adding marketplace products — **mandatory** integrator step |
| ⭐ **3** | **`Skills/grants-schemes-finder.md`** | Research new schemes → edit `schemes.json` |
| ⭐ **4** | **`SCHEMES_ADMIN_GUIDE.md`** | Wix schemes **portal** via Mongo + `schemes-admin.html` |
| ⭐ **5** | **`GRANTS_REVIEW_2026-11-30.md`** | Latest scheme review queue (Q4 2026) · older: `GRANTS_REVIEW_2026-05-11.md` |
| ⭐ **6** | This file | End-to-end refresh order + interface map |

### Legacy / do not follow as primary

| Document | Why stale |
|----------|-----------|
| `GRANTS_PORTAL_CURRENT_STATUS.md` (Nov 2025) | Says 16+24 schemes; repo now has **81** rows in `schemes.json` |
| `HOW-TO-ADD-MORE-GRANTS.md` | Embeds schemes in old HTML — use **`schemes.json`** instead |
| `GRANTS_OVERLAY_SYSTEM_DOCUMENTATION.md` | Client-side overlay pattern; production uses **JSON exports** |
| `grants-to-add.json` | Legacy helper — new rows go in **`schemes.json`** |
| `comprehensive-grants-system.js` | Old portal merge; **Andrieus** + portals use **`schemes.json`** / API |
| `hardcoded-grants-system.js` | Still used **inside** `combined-grants-loader.js` for category mapping only — do not edit schemes there |

---

## Two layers (do not confuse)

### Layer A — Scheme catalogue (policies)

**Source of truth (git):** `schemes.json`  
**Optional live DB:** MongoDB via `schemes-admin.html` → `/api/schemes` (Wix EU schemes portal)

**Consumers:**
- Andrieus (`services/grants-agent-knowledge.js`) — reads `schemes.json`
- Full Schemes Portals — `/api/schemes` then fallback `schemes.json`
- `combined-grants-loader.js` — all schemes for product matching
- Finance finder / EU portals / water finder (subset)

**Refresh:** edit schemes → export/sync Mongo if you use admin → run product integrator (Layer B).

### Layer B — Per-product grants (marketplace)

**Generator:** `node product-grants-integrator.js`  
**Uses:** `combined-grants-loader.js` (`schemes.json` + hardcoded category maps)  
**Output:** `products-with-grants.json` (repo root)

**Consumers:**
- Marketplace product widget (`routes/product-widget.js`) — **but see gap below**
- Equipment deep dive / intelligence (`services/equipment-intelligence-service.js`)
- Andrieus product samples (with merge fallback)
- Hover cache, deep-dive builder (when bundle fresh)

**New product workflow:** `Skills/product-addition-workflow.md` — product must exist in DB/`FULL-DATABASE-5554.json`, then **always** run integrator.

### Layer C — Andrieus **Grants Wire** brief (editorial)

**Generator:** `npm run build:grants-daily-brief` (`scripts/build-grants-daily-brief.js`)  
**Output:** `data/grants-daily-brief.json`  
**Merged at runtime with:** live `schemes.json` in `services/grants-wire-snapshot.js` → `GET /api/grants-wire/snapshot`

| Wire region | Live from API (deploy / `schemes.json`) | Needs brief rebuild + commit |
|-------------|----------------------------------------|------------------------------|
| KPIs (total / active / region counts) | ✅ | — |
| Deadline ticker (120d horizon) | ✅ | — |
| Trust line (`schemes.json` mtime) | ✅ | — |
| **“As of” date**, headline, closing-soon cards, bullets | ✅ uses regenerated `closingSoon` | **`briefDate`**, headline text, bullets, `comingSoon` watches |

**Consumers:** `greenways-grants-wire-main.html`, grants desk embed, Andrieus wire intent (`buildGrantsWireAnswer`).

Until a daily cron ships, **run the builder after every `schemes.json` edit** you expect demos to show (same rhythm as Vincent’s `build:finance-daily-review`, but **git-backed** today).

---

## Known sync gap (Jun 2026) ⚠️

Runtime code **prefers** `products-with-grants-and-collection.json` over `products-with-grants.json`.

| File | Last export | Grants system |
|------|-------------|---------------|
| `products-with-grants.json` | **2026-06-02** | Combined (schemes.json + loader) ✅ |
| `products-with-grants-and-collection.json` | **2025-10-14** | Old hardcoded product grants ❌ |

**Impact:** Product widget and deep dive may show **October 2025** grant chips even after integrator runs, because they load the **collection bundle first**.

**Andrieus partial fix:** `loadProductsWithGrants()` merges grants from `products-with-grants.json` when the collection row has empty `grants[]` — marketplace widget **does not** do this merge today.

**Action after integrator (required for marketplace):**
1. Rebuild **`products-with-grants-and-collection.json`** — `npm run build:products-grants-bundle` (`scripts/build-products-grants-bundle.js`).
2. Mirror is written automatically to `energy-calculator/products-with-grants-and-collection.json`.
3. Edwardo **products** / **grants** checks warn when bundle `exportDate` is older than `products-with-grants.json` or still shows legacy hardcoded grants.

---

## Grants interfaces map

| Interface | What it reads | Updates when |
|-----------|---------------|--------------|
| **Andrieus** chat | `schemes.json` + product overlay files | schemes edit + integrator + bundle |
| **Schemes admin** | MongoDB (writes) | You save in admin UI |
| **`/api/schemes`** | Mongo if connected, else `schemes.json` | Admin or git deploy |
| **Restaurant / EU schemes portals** | `/api/schemes` → `schemes.json` | Same as API |
| **Product widget / marketplace** | `products-with-grants-and-collection.json` + `FULL-DATABASE-5554.json` | **Bundle rebuild** (not integrator alone) |
| **Equipment deep dive** | Same overlay preference as widget | Same |
| **`grants-portal-enhanced.html`** | Legacy JS merge | Not on agent path — avoid for agents |
| **Edwardo verify** | `schemes.json` mtime vs export `exportDate` | Read-only |
| **Grants Wire** (`/greenways/grants-wire-main`) | `/api/grants-wire/snapshot` = schemes + `grants-daily-brief.json` + feed | Deploy for counts; **brief JSON** for “As of” copy |
| **Grants wire spotlights** | `data/grants-wire-feed.json` | Staff edit / future feed builder |

---

## Standard grants refresh (checklist)

### 1. Reconcile scheme catalogue

- [ ] Review `schemes.json` (**81** rows today) against `GRANTS_REVIEW_2026-11-30.md` (and archive reviews)
- [ ] If using **schemes admin**: export from admin or run `database/import-schemes.js` / sync policy your team uses — **one** catalogue must be master
- [ ] `GET /api/schemes?limit=200` on Render ≈ row count in `schemes.json`

### 2. Regenerate product grants

```bash
node product-grants-integrator.js
```

- **Preserve curated Wix cutouts:** `imageUrl` overrides in `data/grants-agent-showcase-products.json` survive integrator; re-apply Wix cutouts into grants JSON for `etl_14_59333` after refresh or rely on the showcase override (`node scripts/patch-ecostore-wix-cutout.js`).

- Reads SQLite `database/energy_calculator_central.db`
- Writes `products-with-grants.json` with `metadata.exportDate` and combined grants stats
- Updates `database/energy_calculator_with_grants.db` (optional for SQLite API paths)

### 3. Rebuild collection bundle (required for marketplace)

```bash
npm run build:products-grants-bundle
```

Merges fresh grants from step 2 with collection agency fields (preserved from prior bundle / `products-with-collection.json`, or computed via `collection-agencies-system.js`).

### 4. Andrieus Grants Wire brief (headline + As-of)

```bash
npm run build:grants-daily-brief
```

- Regenerates **`closingSoon`** from current `schemes.json` (same open-scheme rules as wire KPIs).
- Sets **`meta.briefDate`**, headline, and catalogue bullets.
- Preserves **`comingSoon`** / **`notes`** from the previous brief (curated watch cards — edit `data/grants-daily-brief.json` or add `data/grants-daily-brief.static.json` when you want to change them).
- **Commit `data/grants-daily-brief.json`** with the schemes commit so Render embeds show the new “As of …” line.

### 5. Sustainable catalog (non-ETL `sust_*`)

```bash
npm run enrich:sustainable-products
```

Uses same `combined-grants-loader.js` + `schemes.json`.

### 6. QA

```bash
npm run validate:agent-data
npm run smoke:agent-links
# or at minimum:
npm run smoke:agents-ask
node check-product-grants.js   # compares bundle vs legacy portal (informational)
```

- **`npm run smoke:agent-links`** — HEAD/GET check on scheme primary links + agent reference URLs (80 URLs). Re-run after URL edits; helper map in `scripts/apply-scheme-link-fixes.js`.

- Edwardo → verify **grants** + **products** checks
- Spot-check: `/api/product-widget/etl_XX_XXXXX` grant chips vs Andrieus answer for same category
- Schemes portals: hard refresh, filter NL/UK
- Grants Wire: `GET /api/grants-wire/snapshot` — `totalSchemes` / `activeSchemes` match catalogue; `brief.meta.briefDate` matches today after step 4

### 7. Deploy

- Commit **`schemes.json`**, **`data/grants-daily-brief.json`**, `products-with-grants.json`, **`products-with-grants-and-collection.json`** together
- Push → `/health` → smokes on Render

---

## Automation (cron) — current vs planned

**Today (no extra cron required for counts):**

- **`/api/grants-wire/snapshot`** reads `schemes.json` on each request (5‑minute in-process cache). After git deploy, **81 / 73**-style KPIs and deadline lanes update automatically.
- **Headline / “As of …”** come from **`data/grants-daily-brief.json` in git** — they change only when you run **`npm run build:grants-daily-brief`** and push (Nov 2026 baseline).

**Same pattern as Vincent (reference):**

| Agent | Auto on Render today | Git / staff step |
|-------|----------------------|------------------|
| **Vincent** | `services/finance-daily-cron.js` → `npm run build:finance-daily` (prices + wire skim) | Newsletter publish for edition copy |
| **Zara** | `services/wire-refresh-cron.js` → `refresh:agents-weekly` (deals feed + highlights) | Seeds / weekly input in repo |
| **Andrieus** | KPIs live via API only | **`build:grants-daily-brief`** after scheme edits |

**Planned (backlog — pick one when automating):**

1. **Weekly Render cron** — extend `wire-refresh-cron.js` or `refresh:agents-weekly` with `npm run build:grants-daily-brief` so the **live disk** brief stays fresh between deploys (⚠️ redeploy still resets to git copy unless you also commit).
2. **CI weekly PR** — GitHub Action: rebuild brief from `schemes.json` on main, open PR for staff merge (matches deals/highlights discipline).
3. **Daily cron + staff queue** — like RVO headline candidates: only needed if you add external grant headline ingestion (not built yet).

**Do not automate yet:** `comingSoon` watch cards stay **staff-curated** until Andrieus has a news/scheme headline ingest; the builder keeps them across runs.

**Manifest:** `data/agents-data-pipeline.json` → step `build-grants-daily-brief` (after bundle).

---

## Orchestrator routing

| Staff question | Answer |
|----------------|--------|
| *“How do we refresh grants?”* | This checklist + `npm run refresh:agents-data` |
| *“Which grants doc is current?”* | Table at top of this file |
| *“New marketplace product?”* | `Skills/product-addition-workflow.md` |
| *“Add a scheme?”* | `schemes.json` + `Skills/grants-schemes-finder.md`; portal via `SCHEMES_ADMIN_GUIDE.md` |
| *“Are grants stale?”* | Edwardo verify or `agents-admin.html` data sources |
| *“Grants Wire still shows old As-of date?”* | Run `npm run build:grants-daily-brief` → commit → push |
| *“Auto-update Andrieus wire?”* | This section — KPIs already live; brief needs cron + git or weekly PR |

---

## Phase 2 (done Jun 2026)

1. **`scripts/build-products-grants-bundle.js`** — merge `products-with-grants.json` + collection fields → `products-with-grants-and-collection.json`
2. **`npm run build:products-grants-bundle`** in `data/agents-data-pipeline.json` after integrator
3. **systems-agent-health** — warns when bundle `exportDate` < `products-with-grants.json` or legacy hardcoded grants system string

**Optional belt-and-braces:** product-widget fallback merge like Andrieus if bundle grants empty (not implemented).

## Phase 3 (Nov 2026)

1. **`npm run build:grants-daily-brief`** — wire brief aligned with open-scheme counting (shared with snapshot KPIs).
2. **Pipeline manifest** — `build-grants-daily-brief` after `build:products-grants-bundle`.
3. **Automation** — documented above; cron hook still **backlog** (manual build + commit until enabled).

---

## After each grants cycle

- Update `GRANTS_REVIEW_*.md` or archive approved changes
- Note in commit: schemes count, export dates, bundle version
- Append **`AGENTS.md`** if behaviour or file preference changes
