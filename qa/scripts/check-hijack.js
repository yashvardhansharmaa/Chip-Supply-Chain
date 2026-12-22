#!/usr/bin/env node
/* What stands at each source's address now (22 December 2026). check-links.js asks whether an address answers. A site that was hacked, sold
 * or parked answers too: Piotech's own address turned into a gambling advertisement and still said 200. This reads each cited page's title,
 * description and first words, and lists
 *   SPAM      words of gambling, pornography, pills or a parked domain
 *   MOVED     an address that now leads to another site
 *   OTHER     a home page whose title and text no longer name the publisher recorded for it (a person looks at these)
 * It reads every address in data/, content/ and pages/, one at a time for each host. .github/workflows/sources.yml runs it on the first of each month. It never opens the hosts in NEVER (the owner's rule), and
 * sends no name and no address of a person. Run it before a release and once a week.
 *
 * usage: node qa/scripts/check-hijack.js [--out qa/hijack.json] [--only host] [--hosts] (one page for each host, quick)
 * exit 1 when anything is SPAM */
'use strict';
const fs = require('fs'), path = require('path'), ROOT = path.join(__dirname, '../..'), arg = (n) => { const i = process.argv.indexOf(n); return i > 0 ? process.argv[i + 1] : ''; };
require('./never.js').guard();
const NEVER = require('./never.js').NEVER.concat([/(^|\.)googleapis\.com$/, /(^|\.)gstatic\.com$/, /^schema\.org$/, /(^|\.)w3\.org$/, /(^|\.)goatcounter\.com$/, /(^|\.)zgo\.at$/]);
const UA = 'Mozilla/5.0 (research; chipsupplychain.org)'; // a generic agent, never personal data in a header
const SPAM = /\b(casinos?|gambling|sportsbook|betting|slot ?gacor|togel|judi|situs (?:slot|resmi)|poker online|baccarat|roulette|porn|xxx videos|escorts?|viagra|cialis|payday loans?|this domain (?:is|may be) for sale|buy this domain|domain parking|parked (?:free|domain)|hugedomains|sedo)\b|博彩|赌场|赌博|娱乐城|百家乐|棋牌|彩票|上分|开户客服|体育投注|老虎机|成人视频|カジノ|카지노|토토사이트|바카라/i;
const files = []; (function walk(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((f) => { const p = path.join(d, f.name); if (f.isDirectory()) { if (!/^(pictures|node_modules)$/.test(f.name)) walk(p); } else if (/\.(json|md|js)$/.test(f.name)) files.push(p); }); }).call(null, path.join(ROOT, 'data')); ['content', 'pages'].forEach((d) => { const p = path.join(ROOT, d); if (fs.existsSync(p)) (function walk(q) { fs.readdirSync(q, { withFileTypes: true }).forEach((f) => { const r = path.join(q, f.name); if (f.isDirectory()) { if (!/^(pictures|node_modules)$/.test(f.name)) walk(r); } else if (/\.(json|md|js)$/.test(f.name)) files.push(r); }); })(p); });
const bib = JSON.parse(fs.readFileSync(path.join(ROOT, 'data/bibliography.json'), 'utf8')), urls = new Map();
files.forEach((f) => { if (/source-tiers\.json$/.test(f)) return; (fs.readFileSync(f, 'utf8').match(/https?:\/\/[^\s"'<>\\`|]+/g) || []).forEach((u) => { u = u.replace(/&amp;/g, '&').replace(/#.*$/, ''); while (/[),.;:\]}*]$/.test(u) && !(u.endsWith(')') && (u.match(/\(/g) || []).length >= (u.match(/\)/g) || []).length)) u = u.slice(0, -1); let h; try { h = new URL(u).hostname; } catch (e) { return; } if (/\$\{|\.\.\./.test(u) || !h.includes('.') || NEVER.some((r) => r.test(h)) || arg('--only') && !h.endsWith(arg('--only'))) return; if (!urls.has(u)) urls.set(u, path.relative(ROOT, f)); }); });
const site = (h) => { const p = h.replace(/^www\d?\./, '').split('.'); return p.slice(/^(co|com|net|org|gov|or|go|ac|edu|gob)$/.test(p[p.length - 2]) && p.length > 2 ? -3 : -2).join('.'); };
const hosts = new Map(); urls.forEach((f, u) => { const h = new URL(u).hostname; if (!hosts.has(h)) hosts.set(h, []); hosts.get(h).push(u); });
if (process.argv.includes('--hosts')) hosts.forEach((l, h) => { const w = l.filter((u) => !/\.(pdf|xlsx?|csv|zip|png|jpe?g)(\?|$)/i.test(u)).sort((a, b) => a.length - b.length); hosts.set(h, (w.length ? w : l).slice(0, 1)); });
const out = { read: 0, refused: [], dead: [], spam: [], moved: [], other: [] }, strip = (h) => h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
// Node 18's fetch can throw from outside the request when a page is left half read. Nothing is lost by it
process.on('uncaughtException', (e) => { if (e.code !== 'ERR_INVALID_STATE') { console.error(e); process.exit(2); } }); process.on('unhandledRejection', () => {});
async function look(u) {
  const c = new AbortController(), t = setTimeout(() => c.abort(), 15000);
  try {
    const r = await fetch(u, { redirect: 'follow', signal: c.signal, headers: { 'user-agent': UA, accept: 'text/html,application/pdf,*/*', 'accept-language': 'en' } }), type = r.headers.get('content-type') || '', a = site(new URL(u).hostname), b = site(new URL(r.url).hostname);
    if (r.status === 404 || r.status === 410) { out.dead.push([u, r.status]); c.abort(); return; } if (r.status >= 400) { out.refused.push([u, r.status]); c.abort(); return; }
    if (a !== b) out.moved.push([u, r.url]); out.read++; if (!/html|xml/.test(type)) { c.abort(); return; }
    const parts = []; let n = 0; const rd = r.body.getReader(); while (n < 90000) { const { done, value } = await rd.read(); if (done) break; parts.push(value); n += value.length; } c.abort();
    const buf = Buffer.concat(parts), cs = (/charset=["']?([\w-]+)/i.exec(type) || /charset=["']?([\w-]+)/i.exec(buf.toString('latin1').slice(0, 4000)) || [])[1] || 'utf-8'; let h; try { h = new TextDecoder(cs).decode(buf); } catch (e) { h = buf.toString('utf8'); }
    const title = strip((/<title[^>]*>([\s\S]*?)<\/title>/i.exec(h) || [])[1] || '').trim(), meta = (h.match(/<meta[^>]+name=["']?(?:description|keywords)["']?[^>]*>/gi) || []).join(' '), head = title + ' ' + meta + ' ' + strip(h).slice(0, 1500), s = SPAM.exec(head);
    if (s) out.spam.push([u, s[0], title.slice(0, 120)]);
    const pub = (bib[u] || {}).publisher, home = new URL(u).pathname.length < 5; if (home && pub && title) { const w = (pub.match(/[A-Za-z]{4,}/g) || []).concat(new URL(u).hostname.replace(/^www\./, '').split('.')[0]).map((x) => x.toLowerCase()), all = (h + ' ' + title).toLowerCase(); if (!w.some((x) => all.includes(x))) out.other.push([u, pub, title.slice(0, 120)]); }
  } catch (e) { out.refused.push([u, String((e.cause && e.cause.code) || e.name).slice(0, 40)]); } finally { clearTimeout(t); }
}
(async () => {
  const q = [...hosts.values()].sort((a, b) => b.length - a.length), total = q.reduce((n, l) => n + l.length, 0); console.log(`check-hijack: ${total} addresses on ${q.length} hosts`);
  let i = 0; const save = () => { if (arg('--out')) fs.writeFileSync(arg('--out'), JSON.stringify(out, null, 1)); };
  await Promise.all(Array.from({ length: 28 }, async () => { while (i < q.length) { const l = q[i++]; for (const u of l) { await look(u); await new Promise((r) => setTimeout(r, 250)); } save(); } })); save();
  out.spam.forEach((x) => console.log('SPAM  ', x.join(' | '))); out.moved.forEach((x) => console.log('MOVED ', x.join(' -> '))); out.other.forEach((x) => console.log('OTHER ', x.join(' | '))); out.dead.forEach((x) => console.log('DEAD  ', x.join(' ')));
  console.log(`check-hijack: read ${out.read}, spam ${out.spam.length}, moved ${out.moved.length}, to look at ${out.other.length}, dead ${out.dead.length}, refused or silent ${out.refused.length}`); process.exit(out.spam.length ? 1 : 0);
})();
