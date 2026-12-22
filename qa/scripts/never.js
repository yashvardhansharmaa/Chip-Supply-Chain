/* The hosts no script here may open (the owner's rule). They are cited, and a person reads them. Every script that fetches a page wraps fetch
 * with this first: require('./never.js').guard(). A refused address is reported as refused, never tried another way. */
'use strict';
const NEVER = [/(^|\.)sec\.gov$/, /^doc\.twse\.com\.tw$/, /(^|\.)nikkei\.com$/, /(^|\.)chipsupplychain\.org$/];
const barred = (u) => { try { const h = new URL(u).hostname; return NEVER.some((r) => r.test(h)); } catch (e) { return false; } };
function guard() {
  const real = globalThis.fetch; if (real.guarded) return;
  const f = async (u, o) => {
    let at = typeof u === 'string' ? u : u.url || String(u); const want = (o && o.redirect) || 'follow';
    for (let n = 0; n < 12; n++) { // follows redirects itself, so that none of them ends at a barred host
      if (barred(at)) throw Object.assign(new Error('barred by the owner’s rule: ' + new URL(at).hostname), { code: 'BARRED' });
      const r = await real(at, Object.assign({}, o, { redirect: 'manual' })), to = r.status >= 300 && r.status < 400 && r.headers.get('location');
      if (want !== 'follow' || !to) { if (r.url !== at || n) Object.defineProperty(r, 'url', { value: at }); return r; }
      try { await r.arrayBuffer(); } catch (e) { /* its body is not needed */ } at = new URL(to, at).href;
    }
    throw new Error('too many redirects');
  };
  f.guarded = true; globalThis.fetch = f;
}
module.exports = { NEVER, barred, guard };
