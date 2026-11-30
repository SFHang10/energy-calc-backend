# Grants and Schemes Review — 2026-11-30 (Q4)

## Applied status

**Catalogue pass** after ~3 months since last `schemes.json` git edit (2026-08-26):

| # | ID | Action | Status |
|---|-----|--------|--------|
| U1 | `eu-life-cet-2026` | Expire (call closed 2026-09-16) | ✅ `expired` |
| N1 | `eu-life-cet-programme` | Add ongoing CET programme row | ✅ Active, priority |
| N2 | `eu-cbam` | Add EU compliance (imports / supply chain) | ✅ Active, priority |
| N3 | `eu-circular-economy-act` | Add EU policy / compliance track | ✅ Active |
| U2 | `energy-labelling` | EPREL + Omnibus keywords / copy | ✅ Applied |
| U3 | `cee-france` | P6 2026–2030 + fixed ministerial URL | ✅ Applied |
| U4 | `be-wallonia-prime` | Oct 2026 Rénopack/Rénoprêt regime | ✅ Applied (deadline removed) |
| U5 | `nl-dtif` | Business.gov + Invest International; 2031 note | ✅ Applied |
| A1 | Agent ranking | `schemeIsActionable` in shared `rankSchemes` | ✅ Applied |
| A2 | Grants wire | `activeSchemes` excludes expired / past deadline | ✅ Applied |

**Counts:** 81 rows in catalogue (73 actionable for chat ranking as of 2026-11-30; 6 expired + 1 paused + 1 archive CET call excluded from ranking).

**Pipeline after this file:**

```bash
node product-grants-integrator.js
npm run build:products-grants-bundle
npm run build:grants-daily-brief
npm run smoke:agent-links
npm run smoke:agents-ask
```

**Andrieus Grants Wire:** KPIs are live from `schemes.json` via `/api/grants-wire/snapshot`; headline, “As of” date, and `closingSoon` cards refresh with **`npm run build:grants-daily-brief`** after catalogue edits (until an automated daily job exists).

---

## Organisation demo checklist (staff)

Use this order when showing grants to an organisation (restaurant, SME, property):

1. **Region context** — `site-energy-reading` or profile postcode → utilities lane (feeds agent answers).
2. **Andrieus** — “restaurant grants Netherlands” / “MIA Vamil” → live `schemes.json` + product overlay.
3. **Scheme Fit** — `/greenways/scheme-fit?region=nl&lane=fridge&demo=1` (shortlist, not eligibility).
4. **Grants wire + desk** — `/greenways/grants-wire-embed` → Scheme Fit tablet; compare two schemes in chat.
5. **Schemes portal** — Restaurant full portal (`Full Schemes Portal Restaurant.html`) filters same catalogue.
6. **Marketplace** — product widget grant chips (requires fresh `products-with-grants-and-collection.json`).
7. **Organisation Desk** — pin shortlisted schemes / upgrade cards for follow-up.

**This Q4 refresh is the canonical Tier-1 step** that keeps steps 2–6 aligned. Desk + site profile are the organisation-specific layer on top.

---

## Deferred / watch list (next cycle)

| Topic | Note |
|-------|------|
| LIFE CET 2027 call topics | Not published at review date — programme row only |
| Wallonia SWCS | Pre-registration only; full ops expected early 2027 |
| `be-brussels-prime` | Still `paused` — revisit when 2026 government decision published |
| Mongo `schemes-admin` | If Wix admin is master, re-import after git deploy |

---

## Link smoke (pre-deploy)

Re-run `npm run smoke:agent-links` — target **0 failures** on scheme primary URLs (`cee-france`, `nl-dtif` fixed in this pass).