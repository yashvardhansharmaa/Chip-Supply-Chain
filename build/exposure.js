// Joins the firms' China revenue (data/exposure.json) to the rest of the site. The Glossary's firm entries, the search and the
// checks use it to find a firm's latest China share and to link to that firm's chart on the China page, china/#ex-<slug>
// (pages/china/figs2.js draws the charts; until 22 Dec 2026 they were a tab of Export Controls, #/exposure/<slug>).
// Pure functions only: build.js, build/validate.js, pages/china/ and qa/scripts require this file.

// a name as a card or the supplier list prints it -> the firm's name in data/exposure.json
const ALIASES = {
  'Cadence Design Systems': 'Cadence',
  'Micron Technology': 'Micron',
  'Nova Ltd': 'Nova',
  'Disco Corporation': 'Disco',
  'AGC Inc.': 'AGC',
};
// a division or brand -> the company whose filings give the share. Its label names that company, so a share of the whole
// company is never read as the division's own.
const PARENTS = {
  'Samsung': 'Samsung Electronics',
  'Samsung Memory': 'Samsung Electronics',
  'Samsung Foundry': 'Samsung Electronics',
};

const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const slug = (name) => String(name || '').toLowerCase().replace(/&/g, 'and').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
// the same naming as the Glossary's small charts (chinaMinis in build.js): a year that ends in December keeps its label (FY2025);
// any other is named by its end month, so a year to March is never read as a calendar year
const fyName = (r) => { const [y, m] = String(r.fyEnd || '').split('-').map(Number); return m === 12 || !m ? r.fiscalYear : `year to ${MON[m - 1]} ${y}`; };
const sortKey = (r) => { const [y, m] = String(r.fyEnd || '').split('-').map(Number); return (y || 0) * 12 + (m || 0); };
// a share as every page prints it: to one decimal where it is computed from the filed amounts, and as filed where the filing
// gives only a percentage and no China amount (Nova's whole percentages), so no precision is added: "29.1%", "33%"
const shareText = (r) => (r.chinaRevenue != null ? Number(r.chinaShare).toFixed(1) : String(r.chinaShare)) + '%';

// how a filing counts China, read from the row's basis: ship (where the goods ship), bill (where the customer is billed), hq (the
// customer's headquarters), seats (license seats), use (where the product is used), own (the firm's own units) or customer (the
// customer's location, which Tokyo Electron's "by destination" is classified by)
const basisOf = (r) => {
  const b = String((r && r.basis) || '').toLowerCase();
  if (/classified by the customer's location/.test(b)) return 'customer';
  if (/ship-to|ship to|destination|fab\)/.test(b)) return 'ship';
  if (/bill|invoice/.test(b)) return 'bill';
  if (/headquarters/.test(b)) return 'hq';
  if (/seat|licen/.test(b)) return 'seats';
  if (/used|usage/.test(b)) return 'use';
  if (/own operating|operating units|own units/.test(b)) return 'own';
  return b ? 'customer' : '';
};
// the places in a firm's years, in order, where the way it counts changed (Nvidia, FY2024). Years counted two ways cannot be ranked
// against each other, so its peak is the highest year counted the way the firm counts now
const breaksOf = (rows) => rows.map((r, i) => i).filter((i) => i && basisOf(rows[i]) !== basisOf(rows[i - 1]));
const peakOf = (rows) => { const b = breaksOf(rows), same = rows.slice(b.length ? b[b.length - 1] : 0); return same.reduce((m, r) => (r.chinaShare > m.chinaShare ? r : m), same[0]); };

function exposureIndex(rows) {
  const byFirm = {};
  (rows || []).filter((r) => r && r.firm && r.chinaShare != null && r.fyEnd).forEach((r) => { (byFirm[r.firm] = byFirm[r.firm] || []).push(r); });
  Object.keys(byFirm).forEach((f) => byFirm[f].sort((a, b) => sortKey(a) - sortKey(b)));
  const firmOf = (name) => { const n = String(name || ''); if (byFirm[n]) return n; const a = ALIASES[n] || PARENTS[n]; return a && byFirm[a] ? a : null; };
  return {
    byFirm,
    firmOf,
    // the newest year on file for a name, or null
    latest(name) { const f = firmOf(name); return f ? byFirm[f][byFirm[f].length - 1] : null; },
    href(name) { const f = firmOf(name); return f ? '#/exposure/' + slug(f) : null; },
    // "China 29.1% of revenue, FY2025", or "China 24.0% of Samsung Electronics revenue, FY2025" for a division
    label(name) {
      const f = firmOf(name); if (!f) return '';
      const r = byFirm[f][byFirm[f].length - 1];
      return `China ${shareText(r)} of ${PARENTS[name] ? f + ' ' : ''}revenue, ${fyName(r)}`;
    },
  };
}

module.exports = { ALIASES, PARENTS, slug, fyName, shareText, basisOf, breaksOf, peakOf, exposureIndex };
