#!/usr/bin/env node
/* The ways between the chapters and the data pages, and the term help on the data pages' codes (owner, 30 Nov 2026), checked
 * on the built site in headless Chrome. It serves dist/ on 127.0.0.1 itself and fails (exit 1) when:
 *   1. a linked sentence (LINKS, the hand list the owner approved: 4 in Lithography, 13 in chapter 16) is not found exactly
 *      once in its chapter, does not carry its link on the approved words, holds a second solid link in its paragraph, or
 *      a linked date breaks across lines on a phone; or a chapter holds a link to a data page that is not on the list;
 *   2. a sentence link does not land where the list says: a rule's entry opened and in view on the Export Controls
 *      timeline, a firm's chart in view, a chip's card open;
 *   3. a chip card's three part labels do not open their chapters (every card: Foundries and Fabs, Memory and HBM, Advanced
 *      Packaging), or a Suppliers segment's name does not link to its chapter while a firm's card is open (18 segments), links
 *      at rest or in the two segments with no one chapter, or links By country. Every link is opened and its landing read;
 *   4. the term help is wrong: a code's mark that opens no panel or another entry's, an entry marked twice in one view, an
 *      expected code with no mark, a panel that opens over its word, under the masthead or outside the window, a word in a
 *      page's head whose panel opens above it, a mark in a link whose touch target is under 44 px or whose tap follows the
 *      link, marks that change under an open panel, or the Glossary's old address #gl-fp8-and-fp4 not opening the entry.
 * Nothing leaves this machine: Chrome resolves every host but 127.0.0.1 and the font hosts to nothing (qa/redesign/cdp.js).
 *
 * usage: node qa/scripts/check-crosslinks.js [--dist dist] [--port 8859] [--only links,cards,segments,terms] [--verbose] */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const { launch, open, sleep } = require('../redesign/cdp.js');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : dflt; };
const root = path.resolve(__dirname, '..', '..');
const DIST = path.resolve(root, opt('dist', 'dist'));
const PORT = +opt('port', 8859);
const ONLY = opt('only', '').split(',').filter(Boolean);
const VERBOSE = args.includes('--verbose');
const B = `http://127.0.0.1:${PORT}`;
const want = (part) => !ONLY.length || ONLY.includes(part);

/* ---------- the approved links: [chapter, the sentence as it reads (its citations left out), the linked words, the address] ---------- */
const LINKS = [
  ['lithography', 'Dutch national licensing of advanced DUV took effect on 1 September 2023.', '1 September 2023', '#/controls/2023-09-01-dutch-licence'],
  ['lithography', 'lithography equipment from 7 September 2024.', '7 September 2024', '#/controls/2024-09-06-dutch-extension'],
  ['lithography', 'listed entities from 29 September 2025.', '29 September 2025', '#/controls/2025-09-29-affiliates-rule'],
  ['lithography', "The Export Controls page measures China's share against total net sales.", 'Export Controls page', '#/exposure/asml'],
  ['geopolitics', 'The export rules of October 2022 were the first', 'The export rules of October 2022', '#/controls/2022-10-07-october-rules'],
  ['geopolitics', "sales of Nvidia's H20 chip to China", "Nvidia's H20 chip", '#/landscape?pick=nvidia-h20'],
  ['geopolitics', 'A license under the 15 January 2026 rule for H200-class chips', 'the 15 January 2026 rule', '#/controls/2026-01-15-h200-case-by-case'],
  ['geopolitics', 'deep-ultraviolet tools on 1 September 2023 and widened', '1 September 2023', '#/controls/2023-09-01-dutch-licence'],
  ['geopolitics', 'took effect on 23 July 2023, apply', '23 July 2023', '#/controls/2023-07-23-japan-tools'],
  ['geopolitics', 'without individual licenses, effective 31 December 2025.', '31 December 2025', '#/controls/2025-08-29-veu-revoked'],
  ['geopolitics', 'A BIS rule effective 29 September 2025 extended', '29 September 2025', '#/controls/2025-09-29-affiliates-rule'],
  ['geopolitics', '3 December 2024. MOFCOM banned exports of gallium', '3 December 2024', '#/controls/2024-12-03-minerals-ban'],
  ['geopolitics', '4 April 2025. It required export licenses for seven medium and heavy rare earths.', '4 April 2025', '#/controls/2025-04-04-rare-earths'],
  ['geopolitics', '9 October 2025. It announced that from 1 December 2025', '9 October 2025', '#/controls/2025-10-09-rare-earth-reach'],
  ['geopolitics', '9 November 2025. MOFCOM suspended its ban', '9 November 2025', '#/controls/2025-11-09-us-ban-suspended'],
  ['geopolitics', 'enough for about 1.6 million Ascend 910C packages.', 'Ascend 910C', '#/landscape?pick=huawei-ascend-910c'],
  ['geopolitics', 'Against total net sales, the measure in the chart, it fell from 36.1 percent to 29.1 percent.', 'total net sales', '#/exposure/asml'],
];
// the chapter each part of a chip card opens, in the card's order, and each Suppliers segment's chapter (src/app.js
// PART_CHAPTER and Suppliers.SEG_CHAPTER; the two segments with none span several stages)
const PARTS = [['Logic die', 'foundries-and-fabs'], ['Memory', 'memory-and-hbm'], ['Package', 'advanced-packaging']];
const SEGMENTS = {
  'Design and EDA': 'design-and-eda', 'IP and architecture': 'design-and-eda', 'AI accelerator vendors': 'design-and-eda',
  'Silicon and wafers': 'silicon-and-wafers', 'Photoresist and materials': 'chemicals-gases-and-photoresist', 'Chemicals and gases': 'chemicals-gases-and-photoresist',
  'Lithography': 'lithography', 'Photomasks': 'photomasks-and-pellicles', 'Metrology and inspection': 'metrology-and-inspection',
  'Deposition and etch': 'deposition-and-etch', 'Foundry': 'foundries-and-fabs', 'Memory': 'memory-and-hbm',
  'Advanced packaging and OSAT': 'advanced-packaging', 'Substrates and PCBs': 'substrates-and-pcbs', 'Test': 'test-and-assembly',
  'Interconnect and networking': 'systems-and-networking', 'Systems and servers': 'systems-and-networking', 'Power and cooling': 'data-centers-and-power',
};
const PLAIN_SEGMENTS = ['Equipment subsystems and components', 'Optics and photonics'];
// the codes and the Glossary entry each opens (src/app.js Codes); every one must show a mark somewhere in the walk below
const CODE_ENTRY = { 'country groups': 'Country Groups', 'foreign direct product rule': 'foreign direct product rule', 'entity list': 'Entity List', tpp: 'TPP', veu: 'VEU', '3a090': '3A090', hbm: 'HBM', 'fp16, fp8 and fp4': 'FP16, FP8 and FP4', flops: 'FLOPS' };

/* ---------- the built data ---------- */
const DATA = (() => { const w = {}; new Function('window', fs.readFileSync(path.join(DIST, 'assets', 'data.js'), 'utf8'))(w); return w.CP_DATA; })();
const GLOSSARY = JSON.parse(fs.readFileSync(path.join(root, 'data', 'glossary.json'), 'utf8'));
const TITLE = Object.fromEntries(DATA.chapters.map((c) => [c.id, c.title]));
const EVENT = Object.fromEntries(DATA.timeline.map((e) => [e.id, e]));
const CHIP = Object.fromEntries(DATA.landscape.map((c) => [c.id, c]));
const MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const fails = [], notes = [];
const fail = (s) => { fails.push(s); console.log('FAIL ' + s); };
const ok = (s) => { notes.push(s); if (VERBOSE) console.log('ok   ' + s); };

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.webp': 'image/webp', '.woff2': 'font/woff2', '.ico': 'image/x-icon', '.mp4': 'video/mp4' };
function serve() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(DIST, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
      if (!file.startsWith(DIST) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    server.on('error', reject);
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}
// wait until an expression in the page is truthy (its value is returned), or give up
async function until(p, expr, ms = 8000) {
  for (let t = 0; t < ms; t += 120) { const v = await p.ev(expr).catch(() => null); if (v) return v; await sleep(120); }
  return null;
}
// go to an address in the same tab and wait for the page's own h1 or view
async function go(p, url, ready) {
  await p.s('Page.navigate', { url });
  return until(p, `(document.readyState === 'complete' && (${ready}))`);
}
const J = (v) => JSON.stringify(v);

/* ---------- 1 and 2: the links in the sentence ---------- */
// the paragraphs (and list items, and figure notes) of a chapter's page, each with its text as it reads and its solid links
const BLOCKS = `(() => {
  const art = document.querySelector('article.chapter') || document.body;
  const els = [].filter.call(art.querySelectorAll('p, li, .fs-note'), (el) => el.matches('.fs-note') || !el.closest('figure, .gl-tip, nav, .ch-rail, .fc, .chapter-sources'));
  const plain = (el) => { const c = el.cloneNode(true); [].forEach.call(c.querySelectorAll('sup, .sr-only'), (x) => x.remove()); return c.textContent.replace(/[\\u2018\\u2019]/g, "'").replace(/\\s+/g, ' ').trim(); };
  return JSON.stringify(els.map((el) => ({ text: plain(el), links: [].filter.call(el.querySelectorAll('a[href]'), (a) => !a.closest('sup')).map((a) => ({ words: a.textContent.replace(/[\\u2018\\u2019]/g, "'"), href: a.getAttribute('href'), cls: a.className, lines: a.getClientRects().length })) })));
})()`;
const DATA_LINK = /#\/(controls\/|exposure\/|landscape\?pick=)/;
async function checkSentences(chrome) {
  for (const w of [1440, 390]) {
    for (const ch of DATA.chapters.map((c) => c.id)) {
      const p = await open(chrome, `${B}/${ch}/`, { width: w, wait: 700 });
      const blocks = JSON.parse(await p.ev(BLOCKS)), mine = LINKS.filter((l) => l[0] === ch), used = new Set();
      for (const [, sentence, words, href] of mine) {
        const hits = blocks.filter((b) => b.text.includes(sentence));
        if (hits.length !== 1) { fail(`${ch} ${w}: the sentence "${sentence}" is found ${hits.length} times, not once`); continue; }
        const b = hits[0], a = b.links.find((l) => l.words === words);
        if (!a) { fail(`${ch} ${w}: "${sentence}" has no link on "${words}"`); continue; }
        used.add(a);
        if (a.href !== '../' + href) fail(`${ch} ${w}: the link on "${words}" goes to ${a.href}, not ../${href}`);
        if (b.links.length !== 1) fail(`${ch} ${w}: the paragraph of "${sentence}" holds ${b.links.length} solid links (${b.links.map((l) => l.words).join(' | ')}), not one`);
        const isDate = /^\d{1,2} [A-Z][a-z]+ \d{4}$/.test(words);
        if (isDate && !/\bnw\b/.test(a.cls)) fail(`${ch} ${w}: the linked date "${words}" is not kept on one line (no class nw)`);
        if (isDate && a.lines !== 1) fail(`${ch} ${w}: the linked date "${words}" breaks across ${a.lines} lines`);
        ok(`${ch} ${w}: "${words}" → ${href}${a.lines > 1 ? ' (wraps, ' + a.lines + ' lines)' : ''}`);
      }
      // no link to a data page's entry, chart or card that is not on the list
      const extra = [].concat(...blocks.map((b) => b.links)).filter((l) => DATA_LINK.test(l.href) && !used.has(l));
      const all = JSON.parse(await p.ev(`JSON.stringify([].filter.call((document.querySelector('article.chapter') || document.body).querySelectorAll('a[href]'), (a) => ${DATA_LINK}.test(a.getAttribute('href'))).length)`));
      if (extra.length || all !== mine.length) fail(`${ch} ${w}: ${all} links to a data page's entry, chart or card, where the approved list has ${mine.length}${extra.length ? ' (' + extra.map((l) => l.words + ' → ' + l.href).join(' | ') + ')' : ''}`);
      const sw = await p.ev('document.documentElement.scrollWidth');
      if (sw > w + 1) fail(`${ch} ${w}: the page scrolls sideways (${sw} px)`);
      if (p.errors.length) fail(`${ch} ${w}: ${p.errors.join(' | ')}`);
      await p.close();
    }
  }
}
const isoOf = (words) => { const m = /(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(words); return m ? `${m[3]}-${String(MON.indexOf(m[2]) + 1).padStart(2, '0')}-${String(m[1]).padStart(2, '0')}` : ''; };
async function checkLandings(chrome) {
  // followed from the chapter itself: the link is clicked, as a reader would
  for (const [ch, sentence, words, href] of LINKS) {
    const p = await open(chrome, `${B}/${ch}/`, { width: 1440, wait: 500 });
    const clicked = await p.ev(`(() => { const a = [].find.call(document.querySelectorAll('article.chapter a[href]'), (a) => a.getAttribute('href') === ${J('../' + href)} && a.textContent.replace(/[\\u2018\\u2019]/g, "'") === ${J(words)}); if (!a) return false; a.click(); return true; })()`);
    if (!clicked) { fail(`landing: no link on "${words}" in ${ch} to click`); await p.close(); continue; }
    let m, land = null;
    if ((m = /^#\/controls\/(.+)$/.exec(href))) {
      const id = m[1], e = EVENT[id];
      land = await until(p, `(() => { const li = document.querySelector('.view[data-view="controls"]:not([hidden]) .tl-e[data-ev="${id}"]'); if (!li || !document.documentElement.classList.contains('booted')) return null; const r = li.getBoundingClientRect(), pn = li.querySelector('.tl-panel'); return JSON.stringify({ hash: location.hash, path: location.pathname, inView: r.top >= 0 && r.top < innerHeight, target: li.classList.contains('is-target'), open: !!pn && !pn.hidden, d: li.querySelector('.d').innerText.replace(/\\s+/g, ' '), title: li.querySelector('h4').textContent }); })()`);
      if (!land) { fail(`landing: "${words}" (${ch}) → ${href}: no such entry on the timeline`); await p.close(); continue; }
      await sleep(900); // the page settles on the entry
      land = JSON.parse(await p.ev(`(() => { const li = document.querySelector('.tl-e[data-ev="${id}"]'), r = li.getBoundingClientRect(), pn = li.querySelector('.tl-panel'); return JSON.stringify({ hash: location.hash, path: location.pathname, inView: r.top >= 0 && r.top < innerHeight, target: li.classList.contains('is-target'), open: !!pn && !pn.hidden, d: li.querySelector('.d').innerText.replace(/\\s+/g, ' '), title: li.querySelector('h4').textContent }); })()`));
      const iso = isoOf(words), days = [e.date, e.effectiveDate, e.complianceDate].concat(e.effectiveDates || []).filter(Boolean);
      const dated = iso ? days.includes(iso) : /October 2022/.test(words) ? e.date.slice(0, 7) === '2022-10' : true;
      if (land.path !== '/' || land.hash !== href) fail(`landing: "${words}" (${ch}) lands on ${land.path}${land.hash}, not /${href}`);
      if (!land.inView || !land.target || !land.open) fail(`landing: "${words}" (${ch}) → ${id}: in view ${land.inView}, marked ${land.target}, opened ${land.open}`);
      if (land.title !== e.title) fail(`landing: "${words}" (${ch}) → the entry reads "${land.title}", the data "${e.title}"`);
      if (!dated) fail(`landing: "${words}" (${ch}) → ${id} is dated ${days.join(', ')}, which does not hold the linked date`);
      ok(`"${words}" (${ch}) → ${land.d} · ${land.title}`);
    } else if ((m = /^#\/exposure\/(.+)$/.exec(href))) {
      land = await until(p, `(() => { const f = document.getElementById('ex-${m[1]}'); if (!f || !f.getClientRects().length || !document.documentElement.classList.contains('booted')) return null; return '1'; })()`);
      if (!land) { fail(`landing: "${words}" (${ch}) → ${href}: no such chart showing`); await p.close(); continue; }
      await sleep(900);
      land = JSON.parse(await p.ev(`(() => { const f = document.getElementById('ex-${m[1]}'), r = f.getBoundingClientRect(); return JSON.stringify({ hash: location.hash, path: location.pathname, inView: r.top >= 0 && r.top < innerHeight, text: f.innerText.replace(/\\s+/g, ' ').slice(0, 160) }); })()`));
      if (land.path !== '/' || land.hash !== href) fail(`landing: "${words}" (${ch}) lands on ${land.path}${land.hash}, not /${href}`);
      if (!land.inView || !/ASML/.test(land.text)) fail(`landing: "${words}" (${ch}) → the chart is ${land.inView ? '' : 'not '}in view and reads "${land.text}"`);
      if (/36\.1 percent to 29\.1 percent/.test(sentence) && !(/\b36(\.1)?%/.test(land.text) && /\b29(\.1)?%/.test(land.text))) fail(`landing: "${words}" (${ch}) → the chart does not show 36 and 29 percent: "${land.text}"`);
      ok(`"${words}" (${ch}) → ${land.text.slice(0, 90)}`);
    } else if ((m = /pick=(.+)$/.exec(href))) {
      const c = CHIP[m[1]];
      land = await until(p, `(() => { const h = document.querySelector('.view[data-view="landscape"]:not([hidden]) #aic-card h2'); return h ? JSON.stringify({ hash: location.hash, path: location.pathname, name: h.textContent, parts: document.querySelectorAll('#aic-card .parts > li').length }) : null; })()`, 12000);
      if (!land) { fail(`landing: "${words}" (${ch}) → ${href}: no card opened`); await p.close(); continue; }
      land = JSON.parse(land);
      const nameIn = String(c.name).split(/\s+/).some((x) => x.length > 2 && words.includes(x)) || words.includes(c.name);
      if (land.path !== '/' || !land.hash.startsWith(href)) fail(`landing: "${words}" (${ch}) lands on ${land.path}${land.hash}, not /${href}`);
      if (!nameIn || !land.name.includes(c.name.split(' (')[0])) fail(`landing: "${words}" (${ch}) → the card is "${land.name}" (${c.vendor} ${c.name})`);
      ok(`"${words}" (${ch}) → card ${land.name}`);
    }
    if (p.errors.length) fail(`landing "${words}" (${ch}): ${p.errors.join(' | ')}`);
    await p.close();
  }
}

/* ---------- 3: the way back from cards ---------- */
// the chapter landed on: its address and its title (the h1 says "Chapter 4: " first, for a screen reader)
const landed = `(() => { const h = document.querySelector('article.chapter h1'); return h && document.documentElement.classList.contains('booted') ? JSON.stringify({ path: location.pathname, h1: h.textContent.replace(/\\s+/g, ' ').trim().replace(/^Chapter \\d+: /, '') }) : null; })()`;
async function checkCards(chrome) {
  const p = await open(chrome, `${B}/#/landscape`, { width: 1440, wait: 2500 });
  const cards = [];
  for (const c of DATA.landscape) { // every card's three labels, read on the card
    await p.ev(`(location.hash = '#/landscape?pick=${c.id}', 1)`);
    const got = await until(p, `(() => { const card = document.getElementById('aic-card'), h = card && card.querySelector('h2'); if (!h || !/[?&]pick=${c.id}$/.test(location.hash) || card.getAttribute('data-seen') === '1') return null; card.setAttribute('data-seen', '1'); return JSON.stringify([].map.call(card.querySelectorAll('.parts > li'), (li) => { const k = li.querySelector('.k'), a = k && k.querySelector('a'); return { k: k ? k.textContent : '', href: a ? a.href : '', only: !!a && a.textContent === k.textContent, lines: a ? a.getClientRects().length : 0 }; })); })()`);
    if (!got) { fail(`cards: ${c.id}: no card opened`); continue; }
    const rows = JSON.parse(got);
    if (rows.length !== 3) fail(`cards: ${c.id}: ${rows.length} part rows, not three`);
    rows.forEach((r, i) => {
      const [label, chap] = PARTS[i] || [];
      if (!label || !r.k.startsWith(label)) fail(`cards: ${c.id}: row ${i + 1} is labelled "${r.k}", not ${label}`);
      else if (r.href !== `${B}/${chap}/` || !r.only) fail(`cards: ${c.id}: "${r.k}" links to ${r.href || 'nothing'}, not /${chap}/`);
      else cards.push({ id: c.id, k: r.k, href: r.href, chap });
    });
  }
  // one card's labels are clicked, as a reader would
  for (let i = 0; i < 3; i++) {
    await go(p, `${B}/#/landscape?pick=nvidia-b200`, `document.querySelectorAll('#aic-card .parts .k a').length === 3`);
    await p.ev(`(document.querySelectorAll('#aic-card .parts .k a')[${i}].click(), 1)`);
    const l = JSON.parse(await until(p, `(location.pathname !== '/' ? ${landed} : null)`) || 'null');
    if (!l || l.path !== `/${PARTS[i][1]}/` || l.h1 !== TITLE[PARTS[i][1]]) fail(`cards: a click on ${PARTS[i][0]} (B200) lands on ${l ? l.path + ' "' + l.h1 + '"' : 'nothing'}`);
    else ok(`cards: a click on ${PARTS[i][0]} (B200) → ${l.path} "${l.h1}"`);
  }
  // and every card's every link is opened
  let opened = 0;
  for (const c of cards) {
    const l = JSON.parse(await go(p, c.href, landed) || 'null');
    if (!l || l.path !== `/${c.chap}/` || l.h1 !== TITLE[c.chap]) fail(`cards: ${c.id} "${c.k}" → ${c.href} lands on ${l ? l.path + ' "' + l.h1 + '"' : 'nothing'}`);
    else opened++;
  }
  ok(`cards: ${DATA.landscape.length} cards, ${cards.length} label links read, ${opened} opened and landed on their chapter`);
  if (cards.length !== DATA.landscape.length * 3) fail(`cards: ${cards.length} label links, where ${DATA.landscape.length} cards should hold ${DATA.landscape.length * 3}`);
  if (p.errors.length) fail(`cards: ${p.errors.join(' | ')}`);
  await p.close();
}
async function checkSegments(chrome) {
  const ready = `document.querySelectorAll('#sup-ladder .sup-rung').length > 0 && document.documentElement.classList.contains('booted')`;
  const p = await open(chrome, `${B}/suppliers/`, { width: 1440, wait: 1500 });
  await until(p, ready);
  const names = JSON.parse(await p.ev(`JSON.stringify([].map.call(document.querySelectorAll('#sup-ladder .sup-rung-name'), (h) => h.textContent))`));
  const atRest = await p.ev(`document.querySelectorAll('#sup-ladder .sup-rung-name a, #sup-ladder-cc .sup-rung-name a').length`);
  if (atRest) fail(`segments: ${atRest} segment names are links with no card open`);
  const known = Object.keys(SEGMENTS).concat(PLAIN_SEGMENTS);
  names.forEach((n) => { if (!known.includes(n)) fail(`segments: the segment "${n}" is on the page and in no list here`); });
  known.forEach((n) => { if (!names.includes(n)) fail(`segments: the segment "${n}" is not on the page`); });
  let linked = 0;
  for (let i = 0; i < names.length; i++) {
    const name = names[i], chap = SEGMENTS[name];
    await go(p, `${B}/suppliers/`, ready);
    // a firm's card opened: the first name in the segment
    const st = JSON.parse(await p.ev(`(() => { const rung = document.querySelectorAll('#sup-ladder .sup-rung')[${i}], b = rung.querySelector('.sup-name'); b.click(); const h = rung.querySelector('.sup-rung-name'), a = h.querySelector('a'); const open = { firm: b.textContent, card: !!rung.querySelector('.sup-panel[data-open="1"]'), text: h.textContent, href: a ? a.href : '', all: document.querySelectorAll('#sup-ladder .sup-rung-name a').length }; b.click(); open.shut = !h.querySelector('a') && h.textContent === open.text && !rung.querySelector('.sup-panel[data-open="1"]'); b.click(); return JSON.stringify(open); })()`));
    if (!st.card) { fail(`segments: ${name}: no card opened`); continue; }
    if (st.text !== name) fail(`segments: ${name}: the name reads "${st.text}" while a card is open`);
    if (!st.shut) fail(`segments: ${name}: the name keeps its link after the card shuts`);
    if (!chap) { if (st.href) fail(`segments: ${name} spans several chapters and links to ${st.href}`); else ok(`segments: ${name} stays plain`); continue; }
    if (st.href !== `${B}/${chap}/` || st.all !== 1) { fail(`segments: ${name}: links to ${st.href || 'nothing'}, not /${chap}/ (${st.all} names linked)`); continue; }
    await p.ev(`(document.querySelectorAll('#sup-ladder .sup-rung')[${i}].querySelector('.sup-rung-name a').click(), 1)`);
    const l = JSON.parse(await until(p, `(location.pathname !== '/suppliers/' ? ${landed} : null)`) || 'null');
    if (!l || l.path !== `/${chap}/` || l.h1 !== TITLE[chap]) fail(`segments: ${name} → lands on ${l ? l.path + ' "' + l.h1 + '"' : 'nothing'}, not ${TITLE[chap]}`);
    else { linked++; ok(`segments: ${name} (card: ${st.firm.trim().slice(0, 30)}) → ${l.path} "${l.h1}"`); }
  }
  if (linked !== Object.keys(SEGMENTS).length) fail(`segments: ${linked} segment links land on their chapter, not ${Object.keys(SEGMENTS).length}`);
  // By country: the name beside the card is the country, and stays plain
  await go(p, `${B}/suppliers/#/suppliers?tab=country`, ready);
  const cc = await until(p, `(() => { const b = document.querySelector('#sup-ladder-cc .sup-name'); if (!b || !b.getClientRects().length) return null; b.click(); return JSON.stringify({ open: !!document.querySelector('#sup-ladder-cc .sup-panel[data-open="1"]'), links: document.querySelectorAll('.sup-rung-name a').length }); })()`);
  if (!cc) fail('segments: By country did not open'); else if (!JSON.parse(cc).open || JSON.parse(cc).links) fail(`segments: By country: card open ${JSON.parse(cc).open}, ${JSON.parse(cc).links} names linked`);
  if (p.errors.length) fail(`segments: ${p.errors.join(' | ')}`);
  await p.close();
}

/* ---------- 4: term help on the codes ---------- */
// every mark that shows in the view, with its view (the strip, the dated list as it reads closed, an opened entry, the board and its key, the AI Chips sentence)
const MARKS = `(() => {
  const shown = (el) => !!(el && el.getClientRects().length && !el.closest('[hidden]'));
  const v = document.querySelector('.view:not([hidden])');
  return JSON.stringify([].filter.call(v.querySelectorAll('.gl-term'), shown).map((m, i) => { m.setAttribute('data-ck', i); const li = m.closest('.tl-e'), pn = m.closest('.tl-panel');
    const view = m.closest('.ec-a') ? 'strip' : m.closest('#cf-side') ? (m.closest('.cf-hist') ? 'drawer' : 'board') : pn ? 'entry ' + li.getAttribute('data-ev') : li ? 'list' : m.closest('.aic .head') ? 'chips' : 'other';
    return { i, view, term: m.getAttribute('data-term'), text: m.textContent, code: m.hasAttribute('data-code'), tag: m.tagName, inLink: !!m.closest('a') }; }));
})()`;
const family = (m) => (m.term === 'country groups' ? (/A:\d/.test(m.text) && !/D:\d/.test(m.text) ? 'A' : 'D') : '');
// (stay: the page is not scrolled to the mark first. By date the board follows the list as the page scrolls and redraws its rows, so its marks are read where they stand)
const panelOf = (i, stay) => `(() => { const m = document.querySelector('[data-ck="${i}"]'); if (!m) return 'MARK GONE'; ${stay ? '' : "m.scrollIntoView({ block: 'center' });"} return new Promise((res) => setTimeout(() => { m.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
  setTimeout(() => { const t = document.getElementById('gl-tip'); if (!t || t.hidden) return res('NO PANEL'); const b = m.getBoundingClientRect(), r = t.getBoundingClientRect(), mast = document.querySelector('.masthead').getBoundingClientRect().bottom, a = t.querySelector('a');
    res(JSON.stringify({ head: t.querySelector('b').textContent, text: t.querySelector('p').textContent, link: a ? a.getAttribute('href') : '', sheet: t.classList.contains('is-sheet'), below: r.top >= b.bottom, above: r.bottom <= b.top, clearOfMast: r.top >= mast, inWindow: r.top >= 0 && r.bottom <= innerHeight + 1 && r.left >= 0 && r.right <= innerWidth + 1, scrolls: t.scrollHeight > t.clientHeight + 1 }));
    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })); }, 120); }, 350)); })()`;
const slug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
async function readMarks(p, where, w, seen, o = {}) {
  const all = JSON.parse(await p.ev(MARKS)), once = {};
  // the board's marks first, where they stand, while the board is as it was read
  const marks = o.board === 'stay' ? all.filter((m) => m.view === 'board').concat(all.filter((m) => m.view !== 'board')) : all;
  for (const m of marks) {
    if (m.view === 'other' || m.view === 'drawer') continue;
    if (o.only && m.view !== o.only) continue;
    const key = m.view + ' | ' + m.term + family(m);
    if (once[key] && (m.code || once[key].code)) fail(`terms ${where} ${w}: "${m.text}" and "${once[key].text}" both mark ${m.term} in one view (${m.view})`);
    once[key] = m;
    if (!m.code) continue;
    const entry = GLOSSARY.find((g) => g.term.toLowerCase() === m.term);
    if (!entry || CODE_ENTRY[m.term] !== entry.term) { fail(`terms ${where} ${w}: "${m.text}" names the entry "${m.term}", which ${entry ? 'is not one of the codes\' entries' : 'the Glossary does not hold'}`); continue; }
    seen[m.term + family(m)] = 1; if (/^FP(8|4)$/.test(m.text)) seen[m.text] = 1;
    const stay = o.board === 'stay' && m.view === 'board';
    if (stay && !(await p.ev(`(() => { const r = document.querySelector('[data-ck="${m.i}"]').getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; })()`))) { ok(`terms ${where} ${w}: board · "${m.text}" is below the window here, read further down the list`); continue; }
    const raw = await p.ev(panelOf(m.i, stay));
    if (/^(MARK GONE|NO PANEL)$/.test(raw)) { fail(`terms ${where} ${w}: "${m.text}" (${m.view}): ${raw}`); continue; }
    const t = JSON.parse(raw);
    if (t.head !== entry.term || t.text !== entry.plain) fail(`terms ${where} ${w}: "${m.text}" opens "${t.head}", whose text is ${t.text === entry.plain ? 'the entry\'s' : 'not the entry\'s'}; expected ${entry.term}`);
    if (!/#gl-/.test(t.link) || t.link.split('#gl-')[1] !== slug(entry.term)) fail(`terms ${where} ${w}: "${m.text}": Look it up goes to ${t.link}`);
    if (w < 900 ? !t.sheet : t.sheet) fail(`terms ${where} ${w}: "${m.text}": the panel is ${t.sheet ? 'a sheet' : 'not a sheet'}`);
    if (!t.sheet) {
      if (!t.below && !t.above) fail(`terms ${where} ${w}: "${m.text}" (${m.view}): the panel covers its word`);
      if (!t.clearOfMast || !t.inWindow) fail(`terms ${where} ${w}: "${m.text}" (${m.view}): the panel is ${t.clearOfMast ? '' : 'under the masthead '}${t.inWindow ? '' : 'outside the window'}`);
      if ((m.view === 'strip' || m.view === 'chips') && !t.below) fail(`terms ${where} ${w}: "${m.text}" stands in the page's head and its panel opens above it`);
    }
    ok(`terms ${where} ${w}: ${m.view} · "${m.text}" → ${t.head}${t.sheet ? ' (sheet)' : t.below ? ' (below)' : ' (above)'}${t.scrolls ? ' (scrolls inside)' : ''}`);
  }
  return marks;
}
async function checkTerms(chrome) {
  const seen = {};
  for (const w of [1440, 390]) {
    // Export Controls, in a browser with nothing remembered: By date
    let p = await open(chrome, `${B}/#/controls`, { width: w, wait: 2200 });
    let marks = await readMarks(p, 'By date', w, seen, { board: 'stay' });
    const count = (ms, view) => ms.filter((m) => m.code && m.view === view).length;
    ok(`terms By date ${w}: ${count(marks, 'strip')} on the strip, ${count(marks, 'list')} in the dated list, ${count(marks, 'board')} on the board and its key`);
    if (!count(marks, 'strip') || !count(marks, 'list')) fail(`terms By date ${w}: ${count(marks, 'strip')} marks on the strip and ${count(marks, 'list')} in the dated list`);
    // the first TPP in the dated list is in a US entry
    const tpp = await p.ev(`(() => { const m = document.querySelector('#timeline > .tl-e > .d .gl-term[data-term="tpp"], #timeline > .tl-e > .tl-body > h4 .gl-term[data-term="tpp"], #timeline > .tl-e > .tl-body > .tl-gist .gl-term[data-term="tpp"]'); return m ? m.closest('.tl-e').querySelector('.d').textContent : ''; })()`);
    if (!/US \(/.test(tpp)) fail(`terms By date ${w}: the dated list's TPP mark stands in "${tpp}", not in a US entry`);
    // the board beside the list, as the list reaches four entries: its marks are read where they stand
    if (w === 1440) for (const id of ['2019-05-16-huawei-listed', '2022-10-07-october-rules', '2025-01-13-diffusion-rule', '2026-11-19-remote-access-rule']) {
      await p.ev(`(() => { const li = document.querySelector('.tl-e[data-ev="${id}"]'); document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, li.getBoundingClientRect().top + scrollY - 300); return 1; })()`);
      await sleep(500);
      marks = await readMarks(p, 'board at ' + id, w, seen, { board: 'stay', only: 'board' });
      ok(`terms board at ${id} ${w} (as of ${await p.ev(`document.getElementById('cf-asof').textContent`)}): ${marks.filter((m) => m.view === 'board').map((m) => m.text + (m.code ? '' : ' (the label\'s own)')).join(', ') || 'no mark'}`);
    }
    // two opened entries: each is a view of its own
    for (const id of ['2022-10-07-october-rules', '2026-11-19-remote-access-rule']) {
      await p.ev(`(() => { const b = document.querySelector('.tl-e[data-ev="${id}"] button.tl-more'); if (b && b.getAttribute('aria-expanded') !== 'true') b.click(); return 1; })()`);
      await sleep(300);
      marks = await readMarks(p, 'entry ' + id, w, seen, { only: 'entry ' + id });
      if (!count(marks, 'entry ' + id)) fail(`terms ${w}: the opened entry ${id} has no mark`);
    }
    // a code in a legal citation is left alone
    const inCite = await p.ev(`document.querySelectorAll('.cf-cite .gl-term, .cf-ev-cite .gl-term').length`);
    if (inCite) fail(`terms ${w}: ${inCite} marks inside a legal citation`);
    if (p.errors.length) fail(`terms controls ${w}: ${p.errors.join(' | ')}`);
    await p.close();
    if (w === 1440) { // By subject, the board's full rows
      p = await open(chrome, `${B}/#/controls`, { width: w, wait: 2200 });
      await p.ev(`(document.querySelector('.cf-mode[data-mode="subject"]').click(), 1)`); await sleep(700);
      marks = await readMarks(p, 'By subject', w, seen);
      if (!count(marks, 'board')) fail(`terms By subject ${w}: no mark on the board`);
      // back to By date: the dated list has its marks again
      await p.ev(`(document.querySelector('.cf-mode[data-mode="date"]').click(), 1)`); await sleep(700);
      marks = JSON.parse(await p.ev(MARKS));
      if (!count(marks, 'list')) fail('terms: back in By date the dated list has no marks');
      /* the marks wait while a panel is open: the key's Entity List panel open, the page scrolled so the board redraws
         its rows; the mark under the panel stays, and the board is marked again once the panel shuts */
      const held = JSON.parse(await p.ev(`(() => new Promise((res) => {
        const m = document.querySelector('.cf-legend .gl-term[data-code]'); if (!m) return res(JSON.stringify({ none: true }));
        m.dispatchEvent(new MouseEvent('mouseover', { bubbles: true }));
        const first = document.querySelector('#timeline > .tl-e'); document.documentElement.style.scrollBehavior = 'auto';
        window.scrollTo(0, first.getBoundingClientRect().top + scrollY - 200);
        setTimeout(() => { const t = document.getElementById('gl-tip'), still = document.body.contains(m) && m.getAttribute('aria-describedby') === 'gl-tip' && t && !t.hidden;
          const asOf = document.getElementById('cf-asof').textContent, during = document.querySelectorAll('#cf-board .cf-rowh .gl-term[data-code]').length;
          document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
          setTimeout(() => res(JSON.stringify({ still, asOf, during, after: document.querySelectorAll('#cf-side .gl-term[data-code]').length, shut: t.hidden })), 150); }, 900);
      }))()`));
      if (held.none) fail('terms: no mark in the board\'s key to hold a panel open on');
      else if (!held.still || !held.shut) fail(`terms: with a panel open and the board redrawn (as of ${held.asOf}), the mark under the panel ${held.still ? 'stayed' : 'was lost'}; panel shut after Escape: ${held.shut}`);
      else ok(`terms: a panel open on the key while the board went to ${held.asOf}: its mark stayed; ${held.after} marks on the board and key once it shut`);
      if (p.errors.length) fail(`terms controls By subject: ${p.errors.join(' | ')}`);
      await p.close();
    }
    // AI Chips: the head's sentence, and the chart changed to FP8 and FP4
    p = await open(chrome, `${B}/#/landscape`, { width: w, wait: 2500 });
    await until(p, `document.querySelector('.aic .head .finding')`);
    marks = await readMarks(p, 'AI Chips', w, seen);
    if (count(marks, 'chips') !== 2) fail(`terms AI Chips ${w}: ${count(marks, 'chips')} marks in the head's sentence, not two`);
    const others = marks.filter((m) => m.code && m.view !== 'chips').length;
    if (others) fail(`terms AI Chips ${w}: ${others} marks outside the head's sentence`);
    for (const fp of ['fp8', 'fp4']) {
      const has = await p.ev(`(() => { const s = document.querySelector('#aic-m-head, .aic .head select.mselect'); if (!s || ![].some.call(s.options, (o) => o.value === '${fp}')) return false; s.value = '${fp}'; s.dispatchEvent(new Event('change', { bubbles: true })); return true; })()`);
      if (!has) { fail(`terms AI Chips ${w}: the chart has no ${fp} choice`); continue; }
      await sleep(500);
      await readMarks(p, 'AI Chips ' + fp, w, seen);
    }
    if (p.errors.length) fail(`terms AI Chips ${w}: ${p.errors.join(' | ')}`);
    await p.close();
  }
  Object.keys(CODE_ENTRY).forEach((t) => { (t === 'country groups' ? ['country groupsA', 'country groupsD'] : [t]).forEach((k) => { if (!seen[k]) fail(`terms: no mark anywhere for ${k}`); }); });
  ['FP8', 'FP4'].forEach((k) => { if (!seen[k]) fail(`terms: ${k} is not marked when the chart shows it`); });

  /* a touch screen, the strip as a list: a mark inside a row's link takes a 44 px target, a tap on it opens the sheet and
     leaves the address alone, and a tap on the rest of the row opens the rule */
  {
    const p = await open(chrome, `${B}/#/controls`, { width: 390, wait: 2200 });
    const touch = await p.ev(`matchMedia('(hover: none)').matches`);
    const tap = async (x, y) => { await p.s('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] }); await p.s('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] }); await sleep(450); };
    const at = JSON.parse(await p.ev(`(() => { const m = document.querySelector('.ec-a .gl-term[data-code]'); if (!m) return 'null'; m.scrollIntoView({ block: 'center' }); const r = m.getBoundingClientRect(), d = m.closest('a').querySelector('.ec-md').getBoundingClientRect(); const hit = document.elementFromPoint(r.left + r.width / 2, r.top + 4); return JSON.stringify({ text: m.textContent, w: r.width, h: r.height, x: r.left + r.width / 2, y: r.top + r.height / 2, topHit: hit === m, dx: d.left + d.width / 2, dy: d.top + d.height / 2, href: m.closest('a').getAttribute('href') }); })()`));
    if (!touch) fail('terms touch: the emulated phone does not report a touch screen (hover: none), so the tap was not tested');
    else if (!at) fail('terms touch: no mark in the strip\'s list on a phone');
    else {
      if (at.w < 44 || at.h < 44) fail(`terms touch: the target of "${at.text}" measures ${Math.round(at.w)} by ${Math.round(at.h)} px`);
      await tap(at.x, at.y - 14); // inside the target, above the word itself
      const a1 = JSON.parse(await p.ev(`(() => { const t = document.getElementById('gl-tip'); return JSON.stringify({ hash: location.hash, sheet: !!t && !t.hidden && t.classList.contains('is-sheet'), head: t ? t.querySelector('b').textContent : '' }); })()`));
      if (a1.hash !== '#/controls' || !a1.sheet) fail(`terms touch: a tap on "${at.text}" left the address at ${a1.hash} and the sheet ${a1.sheet ? 'open' : 'shut'}`);
      await p.ev(`(document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true })), 1)`);
      const d = JSON.parse(await p.ev(`(() => { const m = document.querySelector('.ec-a .gl-term[data-code]'), r = m.closest('a').querySelector('.ec-md').getBoundingClientRect(); return JSON.stringify({ x: r.left + r.width / 2, y: r.top + r.height / 2 }); })()`));
      await tap(d.x, d.y);
      const a2 = await p.ev('location.hash');
      if (a2 !== at.href) fail(`terms touch: a tap on the row's date went to ${a2}, not ${at.href}`);
      ok(`terms touch: "${at.text}" target ${Math.round(at.w)} by ${Math.round(at.h)} px; a tap opens the sheet (${a1.head}) at ${a1.hash}; a tap on the date opens ${a2}`);
    }
    if (p.errors.length) fail(`terms touch: ${p.errors.join(' | ')}`);
    await p.close();
  }
  // the retitled entry's old addresses still open it
  for (const [from, label] of [['/glossary/#gl-fp8-and-fp4', 'the old Glossary address'], ['/#gl-fp8-and-fp4', 'the old address on the home page'], ['/glossary/#lk-term-fp8-and-fp4', 'the old index address'], ['/glossary/#gl-fp16-fp8-and-fp4', 'the new address']]) {
    const p = await open(chrome, B + from, { width: 1440, wait: 1800 });
    const got = JSON.parse(await until(p, `(() => { const h = document.getElementById('gl-hw'); return h && h.getClientRects().length ? JSON.stringify({ path: location.pathname, hash: location.hash, head: h.textContent }) : null; })()`) || 'null');
    if (!got || got.head !== 'FP16, FP8 and FP4' || got.path !== '/glossary/' || got.hash !== '#gl-fp16-fp8-and-fp4') fail(`glossary: ${label} (${from}) opens ${got ? got.path + got.hash + ' "' + got.head + '"' : 'no entry'}`);
    else ok(`glossary: ${label} (${from}) → ${got.path}${got.hash} "${got.head}"`);
    await p.close();
  }
}

(async () => {
  const server = await serve(), chrome = launch(), t0 = Date.now();
  try {
    if (want('links')) { await checkSentences(chrome); await checkLandings(chrome); }
    if (want('cards')) await checkCards(chrome);
    if (want('segments')) await checkSegments(chrome);
    if (want('terms')) await checkTerms(chrome);
  } catch (e) { fail('the check stopped: ' + (e && e.stack ? e.stack.split('\n').slice(0, 3).join(' ') : e)); }
  await chrome.close(); server.close();
  const secs = Math.round((Date.now() - t0) / 1000);
  if (fails.length) { console.error(`check-crosslinks: ${fails.length} problem${fails.length === 1 ? '' : 's'} (${notes.length} checks passed, ${secs} s)`); process.exit(1); }
  console.log(`check-crosslinks: ${LINKS.length} sentence links, ${DATA.landscape.length} chip cards, ${Object.keys(SEGMENTS).length} segments and the term marks: ${notes.length} checks, no problems (${secs} s)`);
})();
