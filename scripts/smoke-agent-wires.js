/**
 * Agent wire freshness — local snapshot builders + optional live Render check.
 * Usage: node scripts/smoke-agent-wires.js
 *        SMOKE_BASE=https://energy-calc-backend.onrender.com node scripts/smoke-agent-wires.js
 */
const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const BASE = process.env.SMOKE_BASE || '';

const builders = [
  { agent: 'Andrieus', path: '/api/grants-wire/snapshot', build: 'buildGrantsWireSnapshot', mod: '../services/grants-wire-snapshot' },
  { agent: 'Vincent', path: '/api/finance-wire/snapshot', build: 'buildFinanceWireSnapshot', mod: '../services/finance-wire-snapshot' },
  { agent: 'Artemis', path: '/api/equipment-wire/snapshot', build: 'buildEquipmentWireSnapshot', mod: '../services/equipment-wire-snapshot' },
  { agent: 'Zara', path: '/api/deals-wire/snapshot', build: 'buildDealsWireSnapshot', mod: '../services/deals-wire-snapshot' },
  { agent: 'Cheryce', path: '/api/media-wire/snapshot', build: 'buildMediaWireSnapshot', mod: '../services/media-wire-snapshot' },
  { agent: 'Zyanne', path: '/api/products-wire/snapshot', build: 'buildProductsWireSnapshot', mod: '../services/products-wire-snapshot' }
];

const DATA_CHECKS = [
  { file: 'data/deals-feed.json', key: 'meta.generatedAt' },
  { file: 'data/grants-daily-brief.json', key: 'meta.briefDate' },
  { file: 'data/media-daily-brief.json', key: 'meta.editionDate' },
  { file: 'data/finance-daily-review.json', key: 'meta.reviewDate' },
  { file: 'data/finance-news-feed.json', key: 'meta.generatedAt' },
  { file: 'data/sustainable-products-catalog.json', key: 'meta.updatedAt' },
  { file: 'products-with-grants-and-collection.json', key: 'metadata.exportDate' }
];

function getByPath(obj, dotPath) {
  return dotPath.split('.').reduce((o, k) => (o && o[k] != null ? o[k] : null), obj);
}

function readJson(rel) {
  try {
    return JSON.parse(fs.readFileSync(path.join(ROOT, rel), 'utf8'));
  } catch {
    return null;
  }
}

function fileMtime(rel) {
  try {
    return fs.statSync(path.join(ROOT, rel)).mtime.toISOString().slice(0, 10);
  } catch {
    return null;
  }
}

async function main() {
  console.log('Agent wire freshness audit\n');
  console.log('--- Tier-2 files (repo) ---');
  for (const row of DATA_CHECKS) {
    const j = readJson(row.file);
    const meta = j ? getByPath(j, row.key) : null;
    const exists = fs.existsSync(path.join(ROOT, row.file));
    console.log(
      `${exists ? 'OK' : 'MISSING'}  ${row.file.padEnd(48)} ${row.key}=${meta || '—'}  mtime=${fileMtime(row.file) || '—'}`
    );
  }
  const drivers = fileMtime('data/vincent-market-drivers.json');
  console.log(
    `${drivers ? 'OK' : 'WIP'}  ${'data/vincent-market-drivers.json'.padEnd(48)} tracked=${fs.existsSync(path.join(ROOT, 'data/vincent-market-drivers.json')) ? 'yes' : 'untracked?'}  mtime=${drivers || '—'}`
  );

  console.log('\n--- Local /api/* snapshot builders ---');
  for (const row of builders) {
    const mod = require(path.join(__dirname, row.mod));
    const fn = mod[row.build];
    try {
      const snap = await fn();
      const trust = snap.meta && (snap.meta.trustLine || snap.meta.spotlightsTrustLine);
      const brief = snap.brief && snap.brief.meta && snap.brief.meta.briefDate;
      const review = snap.dailyReview && snap.dailyReview.meta;
      console.log(
        `${row.agent} (${row.slug})`,
        `ok=${snap.ok !== false}`,
        `total=${snap.totalSchemes ?? snap.totalProducts ?? snap.totalDeals ?? snap.totalCatalogItems ?? '—'}`,
        `generated=${(snap.generatedAt || '').slice(0, 10)}`,
        brief ? `brief=${brief}` : '',
        review ? `financeReview=${review.reviewDate || review.generatedAt || '—'}` : '',
        trust ? `| ${String(trust).slice(0, 72)}` : ''
      );
    } catch (e) {
      console.log(`${row.agent}: FAIL local build — ${e.message}`);
    }
  }

  if (!BASE) {
    console.log('\n(Set SMOKE_BASE=https://energy-calc-backend.onrender.com to compare Render.)');
    return;
  }

  console.log(`\n--- Render ${BASE} ---`);
  for (const row of builders) {
    try {
      const r = await fetch(BASE + row.path);
      const j = await r.json();
      const brief = j.brief && j.brief.meta && j.brief.meta.briefDate;
      console.log(
        `${row.agent} HTTP ${r.status}`,
        `total=${j.totalSchemes ?? j.totalProducts ?? j.totalDeals ?? j.totalCatalogItems ?? '—'}`,
        brief ? `brief=${brief}` : '',
        (j.meta && j.meta.trustLine) || ''
      );
    } catch (e) {
      console.log(`${row.agent}: FAIL fetch — ${e.message}`);
    }
  }
}

main();