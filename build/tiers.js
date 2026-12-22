/* Which tier a cited address belongs to, by data/source-tiers.json. An entry is a host ("sec.gov", which takes its subdomains too;
   "www.gov.cn" is that one site and not every *.gov.cn), or, for a host that anyone can publish on, a place on it
   ("github.com/deepseek-ai", which takes everything under it; 22 Dec 2026).
   An archived page (web.archive.org/web/<stamp>/<original>) is rated by its original. */
'use strict';
const place = (url) => {
  const m = String(url).match(/^https?:\/\/web\.archive\.org\/web\/[^/]+\/(https?:\/\/.+)$/);
  try { const u = new URL(m ? m[1] : url); return [u.hostname.replace(/^www\./, ''), u.pathname, u.hostname]; } catch (e) { return [String(url), '', '']; }
};
module.exports = (tiers) => (url) => {
  const [h, p, raw] = place(url);
  const fits = (d) => { const i = d.indexOf('/'), host = i < 0 ? d : d.slice(0, i); if (h !== host && raw !== host && !h.endsWith('.' + host)) return false; const at = i < 0 ? '' : d.slice(i); return !at || p === at || p.startsWith(at.replace(/\/?$/, '/')); };
  for (const t of ['A', 'B', 'C', 'D']) if ((tiers[t] || []).some(fits)) return t;
  return '?';
};
