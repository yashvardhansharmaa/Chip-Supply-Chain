#!/usr/bin/env node
/* Smoke tour of the built site in headless Chrome (PLAN item 11). It serves dist/ on 127.0.0.1 itself, opens each route
 * at 320, 390 and 1440 pixels wide, and fails (exit 1) on:
 *   - any console error, uncaught exception, "module ... failed" or "specimen ... failed" warning, or a request to the
 *     local server that finds nothing (404), on every route;
 *   - a page that scrolls sideways at 320 or 390 (document wider than the screen);
 *   - a route that is missing its key part (the home's drawing with its sixteen objects and callouts (the fourteen stages and the
 *     two chapters across the chain, since 24 Nov 2026) and no walk under it (the
 *     Introduction's page holds the walk since 23 Nov 2026, and an old /#/walk/<chapter> link lands there), AI Chips' own page with its
 *     pair drawn and its rows (old links to a chip land on it), Suppliers' own page
 *     with its countries and a firm's screen (old /#/suppliers links land there), The Chain's contents with a row per chapter and no chapter held in the home page, a
 *     chapter's own page, /<id>/, showing that chapter alone with its card, its live drawing and its door, an old /#<chapter>
 *     link landing there, the print-only book holding every chapter, a row per flow on the board, and so on);
 *   - a page that follows the device's dark setting: with prefers-color-scheme: dark and no saved choice, the main page,
 *     a chapter page and the summary must keep the light ground; with ?theme=dark they must turn dark.
 * Nothing leaves this machine: Chrome resolves every host other than 127.0.0.1 to nothing, so the fonts and the counter
 * fail quietly, and those failures are ignored. No packages: Chrome is driven over its DevTools pipe.
 *
 * usage: node qa/scripts/smoke.js [--dist dist] [--port 10361] [--only walk,chain] [--widths 320,390,1440] [--verbose]
 *        CHROME=/path/to/chrome overrides the browser (default: Google Chrome on macOS, google-chrome on Linux) */
'use strict';
const fs = require('fs');
const path = require('path');
const http = require('http');
const os = require('os');
const { spawn } = require('child_process');

const args = process.argv.slice(2);
const opt = (name, dflt) => { const i = args.indexOf('--' + name); return i >= 0 && args[i + 1] ? args[i + 1] : dflt; };
const root = path.resolve(__dirname, '..', '..');
const DIST = path.resolve(root, opt('dist', 'dist'));
const PORT = +opt('port', process.env.SMOKE_PORT || 10361);
const ONLY = opt('only', '').split(',').filter(Boolean);
const WIDTHS = opt('widths', '320,390,1440').split(',').map(Number);
const VERBOSE = args.includes('--verbose');
const LIGHT_GROUND = 'rgb(252, 252, 250)'; // --bg in src/styles.css, build/assets/chapter-page.css and the summary's sheet (#fcfcfa, a barely off-white, since 27 Oct 2026)

/* ---------- the routes and the part each must show ---------- */
// ready(): a script that returns { ok, detail } once the route has drawn its key part; it is polled until ok or timeout
const view = (v) => `(document.querySelector('.view[data-view="${v}"]') && !document.querySelector('.view[data-view="${v}"]').hidden)`;
const count = (sel) => `document.querySelectorAll(${JSON.stringify(sel)}).length`;
const shown = (sel) => `!!(document.querySelector(${JSON.stringify(sel)}) && document.querySelector(${JSON.stringify(sel)}).getClientRects().length)`; // laid out on screen
const shownCount = (sel) => `[].filter.call(document.querySelectorAll(${JSON.stringify(sel)}), (e) => e.getClientRects().length).length`;
// The Chain's contents, measured against CP_DATA.chapters (design round eight, "clean", 28 Oct 2026): a row for every chapter
// in order (shown, with its drawing and its link to the chapter's own page, ../<id>/; the book's copy keeps #<id>, which its PDF
// reads), on the contents page's own address, /supply-chain/, to which /#/chain forwards, every drawing fetched and decoded (they
// load lazily, so the check asks for them all at once), each chokepoint with the chokepoint mark's dot in ink beside its
// number and every other stage and the chapters across the chain with none (22 Nov 2026; until then each band's mark, Extreme
// a wine bar and High an outline), under their label, the drawing's box on the page's ground (no tint), two columns from
// 1300 px and one below, the standfirst holding both counts and what "chokepoint" means, its key the one mark with no band
// word, the downloads, and How to read a chapter gone
// the chapters, as the build's data file holds them (the contents page, /supply-chain/ since 28 Oct 2026, loads no data)
const CHAPTERS = (() => { try { const w = {}; new Function('window', fs.readFileSync(path.join(DIST, 'assets', 'data.js'), 'utf8'))(w); return w.CP_DATA.chapters.map((c) => ({ id: c.id, stage: c.stage, concentration: c.concentration })); } catch (e) { return []; } })();
const CHAIN_STATE = `(function () {
  var D = ${JSON.stringify(CHAPTERS)}, st = D.filter(function (c) { return c.stage; }), x = D.filter(function (c) { return !c.stage; });
  var vis = function (el) { return !!(el && el.getClientRects().length); }, ids = function (l) { return l.map(function (r) { return r.getAttribute('data-ch'); }).join(); };
  var rows = [].slice.call(document.querySelectorAll('#contents .ct-col > li.item'));
  rows.forEach(function (r) { var i = r.querySelector('.ct-tile img'); if (i && i.loading === 'lazy') i.loading = 'eager'; });
  var row = function (r) { var a = r.querySelector('a.t'), i = r.querySelector('.ct-tile img'); return a && vis(a) && vis(i) && i.getAttribute('src') === '../media/plate-' + r.getAttribute('data-ch') + '-line.webp' ? a.getAttribute('href') : 'none'; };
  var shownRows = rows.map(row);
  var drawn = rows.filter(function (r) { var i = r.querySelector('.ct-tile img'); return i && i.complete && i.naturalWidth > 0; }).length;
  var stRows = [].slice.call(document.querySelectorAll('#contents > .ct-st .item')), xRows = [].slice.call(document.querySelectorAll('#contents .ct-x .item'));
  var mark = function (r) { var m = r.querySelectorAll('.n .cpk, .n .ct-bmk, .n .meter'); return m.length > 1 ? 'two' : !m.length ? '' : m[0].classList.contains('cpk') && !m[0].textContent.trim() ? 'cp' : 'other'; };
  var inkC = getComputedStyle(document.body).color;
  var inked = stRows.filter(function (r) { var d = r.querySelector('.n .cpk > i'); return d && getComputedStyle(d).backgroundColor === inkC && getComputedStyle(d).borderRadius === '50%'; }).map(function (r) { return r.getAttribute('data-ch'); });
  var wantMarks = st.filter(function (c) { return c.concentration === 'Extreme'; }).map(function (c) { return c.id; });
  var ground = getComputedStyle(document.body).backgroundColor;
  var flat = rows.filter(function (r) { return getComputedStyle(r.querySelector('.ct-tile')).backgroundColor === ground; }).length;
  var lefts = stRows.filter(vis).map(function (r) { return Math.round(r.getBoundingClientRect().left); }).filter(function (v, i, a) { return a.indexOf(v) === i; }).length;
  var sf = document.querySelector('#howto .howto-std'), sfText = sf ? sf.textContent.replace(/\\s+/g, ' ') : '';
  // the finding under the title, its count in words and what the word means, and under it the key to the rows' one mark (the
  // owner's option 2 of 28 Oct 2026; one mark since 22 Nov 2026), with no band word in either
  var W = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen'], key = document.querySelector('#howto .howto-key');
  var standfirst = vis(sf) && sfText.toLowerCase() === W[wantMarks.length] + ' of the ' + W[st.length] + ' stages are chokepoints: three or fewer firms can supply each, or one firm holds more than 65 percent.'
    && vis(key) && key.querySelectorAll('.cpk').length === 1 && key.textContent.trim() === 'Chokepoint' && !/Extreme|High|concentration/.test(sfText + key.textContent);
  var list = [].map.call(document.querySelectorAll('#contents .contents-grid .item a.t'), function (a) { return a.getAttribute('href'); });
  var dl = [].filter.call(document.querySelectorAll('#howto .howto-dl a'), vis).map(function (a) { return a.getAttribute('href'); });
  return { at: location.pathname, rows: shownRows.join() === D.map(function (c) { return '../' + c.id + '/'; }).join(), chapters: D.length, rowsShown: shownRows.filter(function (v) { return v !== 'none'; }).length, drawn: drawn,
    groups: ids(stRows) === st.map(function (c) { return c.id; }).join() && ids(xRows) === x.map(function (c) { return c.id; }).join(), stages: st.length, across: xRows.length,
    marks: stRows.map(mark).join() === st.map(function (c) { return c.concentration === 'Extreme' ? 'cp' : ''; }).join() && xRows.every(function (r) { return mark(r) === ''; }),
    ink: inked.join() === wantMarks.join(), chokes: wantMarks.length, flat: flat === rows.length, cols: lefts === (innerWidth >= 1300 ? 2 : 1), columns: lefts,
    label: !x.length || vis(document.querySelector('#contents .ct-xk')), standfirst: standfirst,
    list: list.join() === D.map(function (c) { return '../' + c.id + '/'; }).join(), listed: list.length,
    downloads: dl.join() === '../pdf/how-ai-chips-are-made.pdf,../pdf/summary.pdf', howToRead: !!document.querySelector('.howto-read, #howto-read') };
})()`;
const CHAIN_OK = `(function (s) { return s.at === '/supply-chain/' && s.stages >= 14 && s.rows && s.drawn === s.chapters && s.groups && s.across >= 2 && s.marks && s.ink && s.chokes > 0 && s.flat && s.cols && s.label && s.standfirst && s.list && s.downloads && !s.howToRead; })(${CHAIN_STATE})`;
// the 24 firms' China revenue on the China page: its part open with its link on the screen, or one firm's chart
const FIRMS_AT = (hash) => `location.pathname === '/china/' && location.hash === '#${hash}' && document.getElementById('all-24-firms').open && ${count('#all-24-firms .sh[id^="ex-"]')} === 24`;
const inView = (id) => `((r) => r.height > 0 && r.top >= 40 && r.top < innerHeight)(document.getElementById('${id}').getBoundingClientRect())`;
const FIRMS_OK = `${FIRMS_AT('all-24-firms')} && ${inView('all-24-firms')}`;
const firmOk = (f) => `${FIRMS_AT('ex-' + f)} && ${inView('ex-' + f)} && document.getElementById('ex-${f}').getBoundingClientRect().bottom <= innerHeight`;
const FIRMS_SAY = `'at ' + location.pathname + location.hash + ((e) => (e ? ', top ' + Math.round(e.getBoundingClientRect().top) : ''))(document.getElementById(location.hash.slice(1)))`;
// the counts below follow the chain since the merge of chapters 8 and 9 (27 Oct 2026): 14 stages, 16 chapters
const ROUTES = [
  // the home is the drawing alone (23 Nov 2026): fourteen objects drawn, a callout per stage and one for final test, and no walk
  // under it; the walk is the Introduction's page, which an old link to a step of the home's walk reaches
  { name: 'home', url: '/#/', ready: `${view('walk')} && ${count('.fx-objs canvas.fx-o')} === 16 && ${count('.fx-cos .fx-co')} === 17 && ${count('.wk-step')} === 0 && ${shown('.fx-key')}`, detail: `'objects: ' + ${count('.fx-objs canvas.fx-o')} + ', callouts: ' + ${count('.fx-cos .fx-co')} + ', steps: ' + ${count('.wk-step')}` },
  { name: 'walk', url: '/introduction/', ready: `${view('walk')} && ${count('.view[data-view="walk"] .wk-step')} >= 14 && !!document.getElementById('intro--flashcards')`, detail: `'walk view shown: ' + ${view('walk')} + ', steps: ' + ${count('.view[data-view="walk"] .wk-step')}` },
  { name: 'walk-old', url: '/#/walk/lithography', ready: `location.pathname === '/introduction/' && location.hash === '#/walk/lithography' && ${view('walk')}`, detail: `'at ' + location.pathname + location.hash` },
  // The Chain's contents are on the home page (#/chain) and each chapter on a page of its own (28 Oct 2026): the home page holds
  // no chapter; a chapter's page shows that chapter alone, and an old link to a chapter on the home page lands there
  // The contents page is option 3 "clean" (design round eight, 28 Oct 2026): a row per chapter with its drawing, its number with
  // a chokepoint's dot, its title (href="#<id>", the list the book PDF reads) and its one line; the two chapters across
  // the chain under their label; the standfirst that is also the key; the three downloads; and no How to read a chapter.
  // The counts come from the page's own data (CP_DATA.chapters), never typed here
  { name: 'chain', url: '/#/chain', ready: `${view('stack')} && ${count('article.chapter')} === 0 && ${shown('#contents')} && ${CHAIN_OK}`, detail: `'chapters held: ' + ${count('article.chapter')} + ', contents: ' + JSON.stringify(${CHAIN_STATE})` },
  { name: 'chain-stub', url: '/chain/', ready: `location.pathname === '/supply-chain/' && ${shown('#contents')} && /Supply Chain/.test((document.querySelector('.tabs a[aria-current="page"]') || {}).textContent || '')`, detail: `'at ' + location.pathname + ', current tab ' + ((document.querySelector('.tabs a[aria-current="page"]') || {}).textContent || 'none')` },
  { name: 'chapter', url: '/#lithography--who-makes-it', ready: `location.pathname === '/lithography/' && location.hash === '#lithography--who-makes-it' && ${view('stack')} && ${count('article.chapter')} === 1 && ${shown('#lithography .plate')} && ${shown('#lithography .prevnext .next')} && !document.getElementById('contents')`, detail: `'at ' + location.pathname + location.hash + ', chapters: ' + [].map.call(document.querySelectorAll('article.chapter'), (a) => a.id).join(', ') + ', card: ' + ${shown('#lithography .plate')} + ', door: ' + ${shown('#lithography .prevnext .next')}` },
  // AI Chips is a page of its own that does not load the app (22 Dec 2026; pages/chips/): the first pair drawn, a stack of paper per chip in
  // the figure under it, and a row for every chip. An old link to a chip or a pair on the home page lands on that chip or pair
  { name: 'chips', url: '/chips/', ready: `!!(window.PAGE && PAGE.ready) && ${count('.pic .ch')} === 2 && ${count('#stacks .sk-c')} === 2 && ${count('.six tbody td')} === 12 && ${count('#ref tr[id^="chip-"]')} === PAIR_CHIPS.length`, detail: `'chips drawn: ' + ${count('.pic .ch')} + ', stacks: ' + ${count('#stacks .sk-c')} + ', rows: ' + ${count('#ref tr[id^="chip-"]')}` },
  // how each one works is always on the page: four buttons, one part open, an address for each, and a press on a button opens its part
  { name: 'chips-how', url: '/chips/', ready: `(() => { const v = (n) => n.offsetHeight > 0, P = [].filter.call(document.querySelectorAll('#how .hw'), v), T = document.querySelectorAll('#how [data-how]'); if (!(window.PAGE && PAGE.ready) || T.length !== 4 || ![].every.call(T, v) || P.length !== 1) return false; if (!window.__how) { if (P[0].id !== 'how-arithmetic') return false; window.__how = 1; T[3].click(); return false; } return P[0].id === 'how-software' && location.hash === '#job/how/software' && T[3].getAttribute('aria-selected') === 'true' && P[0].querySelectorAll('.hd').length === 1; })()`, detail: `'open: ' + [].filter.call(document.querySelectorAll('#how .hw'), (n) => n.offsetHeight > 0).map((n) => n.id).join() + ', at ' + location.hash` },
  { name: 'chips-how-address', url: '/chips/#job/how/memory', ready: `!!(window.PAGE && PAGE.ready) && document.getElementById('how-memory').offsetHeight > 200 && document.getElementById('how-arithmetic').offsetHeight === 0 && Math.abs(document.getElementById('how').getBoundingClientRect().top - 90) < 60`, detail: `'section at ' + Math.round(document.getElementById('how').getBoundingClientRect().top)` },
  // a third chip, added from the table: a third column, a third pile of paper, and away again
  { name: 'chips-third', url: '/chips/#h100-and-h200', ready: `(() => { if (!(window.PAGE && PAGE.ready)) return false; if (!window.__third) { const a = document.querySelector('.six .ad'); if (!a) return false; a.click(); const o = document.querySelector('.op[data-id="rubin"]'); if (!o) return false; o.click(); window.__third = 1; return false; } return ${count('.six tbody td')} === 18 && ${count('#stacks .sk-c')} === 3 && document.querySelector('.sk-n [data-for="training"]').textContent.includes('17,500') && !!document.querySelector('.six [data-drop]'); })()`, detail: `'figures: ' + ${count('.six tbody td')} + ', stacks: ' + ${count('#stacks .sk-c')}` },
  // the chips answer part by part (pages/chips/client/parts.js, fetched after the page is up): point at a stack of the second chip's memory, and
  // both chips say how much memory they have, in how many stacks, by the page's own data
  { name: 'chips-parts', url: '/chips/', ready: `(() => { const at = [].findIndex.call(document.querySelectorAll('.ch.b .pt-l path'), (p) => p.matches('.l-hbm')), h = document.querySelectorAll('.ch.b .pt-h .hit')[at]; if (!h) return false; const r = h.getBoundingClientRect(); if (document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 3) !== h) return false; h.dispatchEvent(new PointerEvent('pointerover', { bubbles: true, pointerType: 'mouse' })); return document.querySelectorAll('.ch.b .pt-l .is-p').length === 1 && ['a', 'b'].every((z) => { const c = PAIR_CHIPS.find((x) => x.id === document.querySelector('.ch.' + z).getAttribute('data-id')), n = document.querySelector('.pic .d-pt.' + z + '.on'); return !!n && n.textContent.replace(/\\s/g, ' ').includes(c.stacks + ' stacks, ' + c.gb + ' GB'); }); })()`, detail: `'labels: ' + [].map.call(document.querySelectorAll('.pic .d-pt.on'), (n) => n.innerText.replace(/\\s+/g, ' ')).join(' | ')` },
  // a chip's plate, whose parts lead to the chapters that explain them (approved 30 Nov 2026)
  { name: 'chips-plate', url: '/chips/#all/b200', ready: `(document.querySelector('.plr h3') || {}).textContent === 'B200' && ['foundries-and-fabs', 'advanced-packaging', 'substrates-and-pcbs'].every((c) => document.querySelector('.pl-p a[href="../' + c + '/"]')) && !!document.querySelector('.pl-p span > [data-term="hbm"]')`, detail: `'parts that open a chapter: ' + document.querySelectorAll('.pl-p a[href^="../"][href$="/"]').length` },
  // a term of the field in the answer, dotted, opens the site's own definition of it (22 Dec 2026)
  { name: 'chips-term', url: '/chips/#910c-and-h100', ready: `(() => { const l = document.querySelectorAll('.ansb .gl-term'), t = document.getElementById('tip'); if (!(window.PAGE && PAGE.ready) || !l.length || l.length > 3) return false; return [].every.call(l, (b) => { b.click(); return !t.hidden && t.querySelector('span').textContent.length > 40; }); })()`, detail: `'terms in the answer: ' + [].map.call(document.querySelectorAll('.ansb .gl-term'), (b) => b.textContent).join(', ')` },
  { name: 'chips-old', url: '/#/landscape?pick=nvidia-h20', ready: `location.pathname === '/chips/' && location.hash === '#all/h20' && (document.querySelector('.plr h3') || {}).textContent === 'H20'`, detail: `'at ' + location.pathname + location.hash` },
  { name: 'chips-pair', url: '/#/landscape?pick=nvidia-h100,nvidia-h200-china', ready: `location.pathname === '/chips/' && location.hash === '#h100-and-h200' && /H100/.test(document.title) && ${shown('.yes')}`, detail: `'at ' + location.pathname + location.hash + ', title ' + document.title` },
  // Suppliers is a page of its own that does not load the app either (22 Dec 2026; pages/suppliers/): the search box and every country on
  // its first screen, and a firm's own screen at its address. Old links to the page, a country, a segment and a firm land on theirs
  { name: 'suppliers', url: '/suppliers/', ready: `!!window.SUP && ${shown('#v-home h1')} && ${shown('#q')} && ['US', 'JP', 'TW', 'KR', 'CN', 'NL', 'DE'].every((c) => [].some.call(document.querySelectorAll('#v-home a[href="#' + SUPDATA.L['c:' + c] + '"]'), (a) => a.getClientRects().length)) && Object.keys(SUPDATA.C).every((c) => document.querySelector('#v-list a[href="#' + SUPDATA.L['c:' + c] + '"]')) && ${count('#v-list .azl li')} >= Object.keys(SUPDATA.F).length`, detail: `'countries: ' + new Set([].filter.call(document.querySelectorAll('#v-home a[data-c]'), (a) => a.getClientRects().length).map((a) => a.hash)).size + ', lines in A to Z: ' + ${count('#v-list .azl li')}` },
  { name: 'suppliers-firm', url: '/suppliers/#tsmc', ready: `${shown('#an h1')} && document.querySelector('#an h1').textContent === 'TSMC' && [].every.call(document.querySelectorAll('#an img'), (i) => !i.getClientRects().length || i.complete && i.naturalWidth > 0)`, detail: `'screen: ' + (document.querySelector('#an h1') || {}).textContent` },
  { name: 'suppliers-old', url: '/#/suppliers', ready: `location.pathname === '/suppliers/' && !location.hash && ${shown('#v-home h1')}`, detail: `'at ' + location.pathname + location.hash` },
  { name: 'suppliers-old-country', url: '/#/suppliers?country=JP', ready: `location.pathname === '/suppliers/' && location.hash === '#japan' && document.querySelector('#an h1').textContent === 'Japan'`, detail: `'at ' + location.pathname + location.hash` },
  // China, once pages/index.js lists it (22 Dec 2026; pages/china/): its opening's picture, its sections, and an address inside a folded part, which opens it
  ...(require('../../pages/index.js').PAGES.includes('china') ? [
    { name: 'china', url: '/china/', ready: `!!window.CXDATA && ${shown('#opening h1')} && ${count('section.s')} > 5 && ${count('section.s')} === ${count('#bar-l a')} && [].some.call(document.querySelectorAll('.cxo-i img, img.cxo-i'), (i) => i.getClientRects().length && i.complete && i.naturalWidth > 0)`, detail: `'sections: ' + ${count('section.s')}` },
    { name: 'china-fold', url: '/china/#all-24-firms', ready: FIRMS_OK, detail: FIRMS_SAY },
    // each of the 24 firms has an address of its own, which opens the part and lands on the firm's chart, whole and clear of the bars
    { name: 'china-firm', url: '/china/#ex-asml', ready: firmOk('asml'), detail: FIRMS_SAY },
    // the firms' China revenue was a tab of Export Controls and a section of /export-controls/ until 22 Dec 2026: their addresses land here
    { name: 'exposure-old', url: '/#/exposure', ready: FIRMS_OK, detail: FIRMS_SAY },
    { name: 'exposure-old-firm', url: '/#/exposure/asml', ready: firmOk('asml'), detail: FIRMS_SAY },
    { name: 'china-revenue-old', url: '/export-controls/#china-revenue', ready: FIRMS_OK, detail: FIRMS_SAY },
    { name: 'china-revenue-old-firm', url: '/export-controls/#ex-asml', ready: firmOk('asml'), detail: FIRMS_SAY },
  ] : []),
  { name: 'controls', url: '/#/controls', ready: `${view('controls')} && ${count('.cf-row')} >= (window.CP_DATA && CP_DATA.flows && CP_DATA.flows.flows ? CP_DATA.flows.flows.length : 1)`, detail: `'board rows: ' + ${count('.cf-row')}` },
  // the Glossary is a page of its own (30 Oct 2026), its rows in its HTML; an old link to it on the home page lands there, in place
  { name: 'glossary', url: '/glossary/', ready: `${view('glossary')} && ${count('#lk-items li.gl-r')} === +(/\\d+/.exec(document.getElementById('gl-search').placeholder) || [0])[0] && document.querySelector('.view[data-view="glossary"]').getAttribute('data-gl') === 'ready'`, detail: `'entries: ' + ${count('#lk-items li.gl-r')}` },
  { name: 'glossary-old', url: '/#gl-euv', ready: `location.pathname === '/glossary/' && location.hash === '#gl-euv' && ${view('glossary')} && (document.getElementById('gl-hw') || {}).textContent === 'EUV'`, detail: `'at ' + location.pathname + location.hash + ', entry: ' + (document.getElementById('gl-hw') || {}).textContent` },
  { name: 'chapter-page', url: '/lithography/', ready: `/Lithography/.test((document.querySelector('h1.ch-title') || {}).textContent || '') && ${shownCount('article.chapter')} === 1 && ${shown('#lithography .plate')} && ${count('#lithography--sources li')} >= 10 && (innerWidth < 900 || !!document.querySelector('#lithography .ch-spec-draw canvas'))`, detail: `'title: ' + ((document.querySelector('h1.ch-title') || {}).textContent || 'none') + ', card: ' + !!document.querySelector('.plate') + ', sources: ' + ${count('#lithography--sources li')} + ', drawing in its slot: ' + !!document.querySelector('#lithography .ch-spec-draw canvas')` },
  { name: 'essay-page', url: '/#/geopolitics', ready: `location.pathname === '/geopolitics/' && ${shownCount('article.chapter')} === 1 && ${shown('#geopolitics .prevnext .next')}`, detail: `'at ' + location.pathname + ', chapters shown: ' + ${shownCount('article.chapter')}` },
  // the book, for print only: the cover, the contents (each row's link #<id>, which its PDF numbers) and every chapter
  { name: 'book', url: '/book/#/chain', ready: `${count('article.chapter')} === 16 && ${count('#contents .item a.t[href^="#"]')} === 16 && ${shown('#contents')} && ${shownCount('article.chapter')} === 0`, detail: `'chapters: ' + ${count('article.chapter')} + ', contents rows: ' + ${count('#contents .item a.t[href^="#"]')}` },
  { name: 'summary', url: '/summary/?print', ready: `${count('.ladder li')} === 14 && ${count('.grid .card')} >= 14`, detail: `'ladder rows: ' + ${count('.ladder li')} + ', cards: ' + ${count('.grid .card')}` },
];
// the theme default: these three page types, with the device set to dark
const THEMED = [['main page', '/#/', '/?theme=dark#/'], ['Introduction page', '/introduction/', '/introduction/?theme=dark'], ['contents page', '/supply-chain/', '/supply-chain/?theme=dark'], ['chapter page', '/lithography/', '/lithography/?theme=dark'], ['AI Chips page', '/chips/', '/chips/?theme=dark'], ['Suppliers page', '/suppliers/', '/suppliers/?theme=dark'], ...(require('../../pages/index.js').PAGES.includes('china') ? [['China page', '/china/', '/china/?theme=dark']] : []), ['summary', '/summary/?print', '/summary/?print&theme=dark']];

/* ---------- a static server for dist/ ---------- */
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.ico': 'image/x-icon', '.mp4': 'video/mp4', '.pdf': 'application/pdf', '.txt': 'text/plain', '.xml': 'application/xml', '.webmanifest': 'application/manifest+json' };
let missing = []; // local requests that found nothing, since the last load began
function serve() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
      if (p.endsWith('/')) p += 'index.html';
      const file = path.join(DIST, path.normalize(p).replace(/^(\.\.[/\\])+/, ''));
      if (!file.startsWith(DIST) || !fs.existsSync(file) || !fs.statSync(file).isFile()) { missing.push(p); res.writeHead(404); res.end('not found'); return; }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file).toLowerCase()] || 'application/octet-stream', 'Cache-Control': 'no-store' });
      fs.createReadStream(file).pipe(res);
    });
    server.on('error', reject);
    server.listen(PORT, '127.0.0.1', () => resolve(server));
  });
}

/* ---------- Chrome over the DevTools pipe ---------- */
function chromePath() {
  if (process.env.CHROME) return process.env.CHROME;
  if (process.platform === 'darwin') return '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
  for (const c of ['google-chrome', 'google-chrome-stable', 'chromium', 'chromium-browser']) {
    for (const dir of (process.env.PATH || '').split(':')) if (fs.existsSync(path.join(dir, c))) return path.join(dir, c);
  }
  throw new Error('no Chrome found; set CHROME=/path/to/chrome');
}
function launch() {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'cp-smoke-'));
  const flags = ['--headless=new', '--remote-debugging-pipe', `--user-data-dir=${profile}`, '--no-first-run', '--no-default-browser-check',
    '--disable-background-networking', '--disable-component-update', '--disable-sync', '--disable-extensions', '--disable-default-apps',
    '--mute-audio', '--hide-scrollbars', '--enable-unsafe-swiftshader', '--disable-features=Translate,MediaRouter,OptimizationHints',
    // every host but this machine resolves to nothing, so no request leaves it (fonts and the counter fail quietly)
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1'];
  // GitHub's Ubuntu runners block Chrome's sandbox (the pages are this repository's own build) and keep /dev/shm small
  if (process.env.CI) flags.push('--no-sandbox', '--disable-dev-shm-usage');
  if (process.env.SMOKE_CHROME_FLAGS) flags.push(...process.env.SMOKE_CHROME_FLAGS.split(/\s+/).filter(Boolean)); // e.g. --disable-3d-apis, a browser with no WebGL
  const proc = spawn(chromePath(), flags.concat('about:blank'), { stdio: ['ignore', 'ignore', VERBOSE ? 'inherit' : 'ignore', 'pipe', 'pipe'] });
  proc.on('error', (e) => { console.error(`smoke: could not start Chrome (${e.message}); set CHROME=/path/to/chrome`); process.exit(1); });
  const out = proc.stdio[3], inp = proc.stdio[4];
  inp.setEncoding('utf8'); // keeps a character split across two reads whole
  // a Chrome that dies at start closes its pipes; the start timeout reports it, so a write into a closed pipe must not crash the tour
  out.on('error', () => {}); inp.on('error', () => {});
  let id = 0, buf = '';
  const waiting = new Map(), listeners = new Set();
  inp.on('data', (chunk) => {
    buf += chunk;
    let at;
    while ((at = buf.indexOf('\0')) >= 0) {
      const msg = JSON.parse(buf.slice(0, at)); buf = buf.slice(at + 1);
      if (msg.id && waiting.has(msg.id)) { const w = waiting.get(msg.id); waiting.delete(msg.id); msg.error ? w.reject(new Error(`${w.method}: ${msg.error.message}`)) : w.resolve(msg.result); }
      else listeners.forEach((fn) => fn(msg));
    }
  });
  const send = (method, params = {}, sessionId) => new Promise((resolve, reject) => {
    const m = { id: ++id, method, params }; if (sessionId) m.sessionId = sessionId;
    waiting.set(m.id, { resolve, reject, method });
    out.write(JSON.stringify(m) + '\0');
  });
  // stop Chrome, wait for it to go, then remove its throwaway profile
  const close = () => new Promise((resolve) => {
    const done = () => { try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { /* left in the temp folder */ } resolve(); };
    if (proc.exitCode !== null) return done();
    proc.once('exit', done); try { proc.kill(); } catch (e) { done(); }
    setTimeout(done, 3000);
  });
  return { send, on: (fn) => listeners.add(fn), off: (fn) => listeners.delete(fn), close, proc };
}
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const withTimeout = (p, ms, what) => Promise.race([p, sleep(ms).then(() => { throw new Error(`${what}: no answer after ${ms / 1000} s`); })]);
// a cold runner sometimes leaves Chrome silent; start it afresh, up to three times, before calling the tour failed
async function startChrome() {
  for (let attempt = 1; ; attempt++) {
    const c = launch();
    try { return { chrome: c, version: await withTimeout(c.send('Browser.getVersion'), 30000, 'Chrome did not start') }; }
    catch (e) {
      await c.close();
      if (attempt >= 3) throw e;
      console.log(`smoke: ${e.message}, starting it again (attempt ${attempt + 1} of 3)`);
    }
  }
}

/* ---------- one page load ---------- */
const BASE = `http://127.0.0.1:${PORT}`;
const isLocal = (u) => !u || u.startsWith(BASE) || u.startsWith('about:') || u.startsWith('data:') || u.startsWith('blob:');
async function load(chrome, url, o) {
  const { targetId } = await chrome.send('Target.createTarget', { url: 'about:blank' });
  const { sessionId } = await chrome.send('Target.attachToTarget', { targetId, flatten: true });
  const s = (method, params) => chrome.send(method, params, sessionId);
  const errors = [];
  let loaded = false;
  const onMsg = (m) => {
    if (m.sessionId !== sessionId) return;
    const p = m.params || {};
    if (m.method === 'Page.loadEventFired') loaded = true;
    else if (m.method === 'Runtime.exceptionThrown') { const d = p.exceptionDetails || {}; errors.push(`uncaught: ${(d.exception && d.exception.description) || d.text}`.split('\n').slice(0, 3).join(' | ')); }
    else if (m.method === 'Runtime.consoleAPICalled') {
      const text = (p.args || []).map((a) => (a.value !== undefined ? String(a.value) : a.description || a.type)).join(' ');
      if (p.type === 'error' || p.type === 'assert') errors.push(`console.${p.type}: ${text}`);
      else if (p.type === 'warning' && /\b(module|specimen)\b.*\bfailed\b/i.test(text)) errors.push(`console.warn: ${text}`);
    } else if (m.method === 'Log.entryAdded') {
      const e = p.entry || {};
      if (e.level === 'error' && isLocal(e.url) && !/ERR_ABORTED/.test(e.text)) errors.push(`log: ${e.text}${e.url ? ' ' + e.url : ''}`);
    }
  };
  chrome.on(onMsg);
  try {
    await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Log.enable')]);
    const phone = o.width < 768;
    await s('Emulation.setDeviceMetricsOverride', { width: o.width, height: phone ? 844 : 900, deviceScaleFactor: phone ? 2 : 1, mobile: phone });
    if (phone) await s('Emulation.setTouchEmulationEnabled', { enabled: true, maxTouchPoints: 5 });
    await s('Emulation.setEmulatedMedia', { media: 'screen', features: [{ name: 'prefers-color-scheme', value: o.dark ? 'dark' : 'light' }, { name: 'prefers-reduced-motion', value: 'reduce' }] });
    missing = [];
    await s('Page.navigate', { url: BASE + url });
    for (let t = 0; !loaded && t < 300; t++) await sleep(100);
    if (!loaded) errors.push('the page did not finish loading in 30 s');
    const evaluate = async (expr) => {
      const r = await withTimeout(s('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true }), 15000, 'evaluate');
      if (r.exceptionDetails) throw new Error('check script failed: ' + ((r.exceptionDetails.exception || {}).description || r.exceptionDetails.text));
      return r.result.value;
    };
    const result = { errors };
    if (o.ready) {
      let ok = false;
      for (let t = 0; t < 50 && !ok; t++) { ok = await evaluate(`!!(${o.ready})`); if (!ok) await sleep(200); }
      result.keyOk = ok; result.key = await evaluate(o.detail);
    }
    await sleep(700); // late errors: lazy modules, the first animation frame
    if (o.overflow) {
      result.overflow = await evaluate(`(() => {
        const st = document.createElement('style'); st.textContent = '*{content-visibility:visible!important}'; document.head.appendChild(st);
        const de = document.documentElement, W = de.clientWidth, sw = Math.max(de.scrollWidth, document.body ? document.body.scrollWidth : 0);
        const out = { width: W, scrollWidth: sw, wide: [] };
        if (sw > W + 1) for (const el of document.querySelectorAll('body *')) {
          const r = el.getBoundingClientRect(); if (r.right <= W + 1 || !r.width) continue;
          let p = el.parentElement, clipped = false; while (p && p !== document.body) { if (getComputedStyle(p).overflowX !== 'visible') { clipped = true; break; } p = p.parentElement; }
          if (!clipped && getComputedStyle(el).position !== 'fixed') out.wide.push(el.tagName.toLowerCase() + (el.id ? '#' + el.id : '') + (el.className && typeof el.className === 'string' ? '.' + el.className.trim().split(/\\s+/).join('.') : '') + ' right ' + Math.round(r.right));
          if (out.wide.length >= 4) break;
        }
        st.remove(); return out;
      })()`);
    }
    if (o.ground) result.ground = await evaluate(`(() => { const t = (e) => getComputedStyle(e).backgroundColor; let bg = t(document.documentElement); if (/^(transparent|rgba\\(0, 0, 0, 0\\))$/.test(bg)) bg = t(document.body); return { bg, theme: document.documentElement.getAttribute('data-theme') || '' }; })()`);
    missing.forEach((p) => errors.push(`404 on the local server: ${p}`));
    return result;
  } finally {
    chrome.off(onMsg);
    await chrome.send('Target.closeTarget', { targetId }).catch(() => {});
  }
}

/* ---------- the tour ---------- */
(async () => {
  if (!fs.existsSync(path.join(DIST, 'index.html'))) { console.error(`smoke: ${path.relative(root, DIST) || DIST}/index.html is missing; run node build/build.js first`); process.exit(1); }
  const t0 = Date.now();
  const server = await serve();
  let chrome = null;
  const fails = [];
  let loads = 0;
  const fail = (where, what) => { fails.push(`${where}: ${what}`); console.log(`  FAIL ${what}`); };
  try {
    const started = await startChrome();
    chrome = started.chrome;
    console.log(`smoke: ${started.version.product}, serving ${path.relative(root, DIST) || DIST} on ${BASE}`);
    for (const r of ROUTES.filter((x) => !ONLY.length || ONLY.includes(x.name))) {
      for (const width of WIDTHS) {
        const where = `${r.name} at ${width}`;
        const res = await load(chrome, r.url, { width, ready: r.ready, detail: r.detail, overflow: width <= 390 });
        loads++;
        console.log(`${where}: ${res.key}${res.overflow ? `, page ${res.overflow.scrollWidth} px wide` : ''}`);
        res.errors.forEach((e) => fail(where, e));
        if (!res.keyOk) fail(where, `the key part is missing (${res.key})`);
        if (res.overflow && res.overflow.scrollWidth > res.overflow.width + 1) fail(where, `scrolls sideways: the page is ${res.overflow.scrollWidth} px wide on a ${res.overflow.width} px screen${res.overflow.wide.length ? ' (widest: ' + res.overflow.wide.join('; ') + ')' : ''}`);
      }
    }
    if (!ONLY.length || ONLY.includes('theme')) {
      for (const [name, plain, dark] of THEMED) {
        const a = await load(chrome, plain, { width: 1440, dark: true, ground: true }); loads++;
        console.log(`theme, ${name}, device dark, nothing saved: ground ${a.ground.bg}${a.ground.theme ? ', data-theme ' + a.ground.theme : ''}`);
        a.errors.forEach((e) => fail(`theme ${name}`, e));
        if (a.ground.bg !== LIGHT_GROUND) fail(`theme ${name}`, `follows the device's dark setting: ground ${a.ground.bg}, expected the light ${LIGHT_GROUND}`);
        const b = await load(chrome, dark, { width: 1440, dark: false, ground: true }); loads++;
        console.log(`theme, ${name}, ?theme=dark: ground ${b.ground.bg}`);
        b.errors.forEach((e) => fail(`theme ${name} ?theme=dark`, e));
        if (b.ground.bg === LIGHT_GROUND) fail(`theme ${name}`, `?theme=dark keeps the light ground ${b.ground.bg}`);
      }
    }
  } catch (e) {
    fails.push('smoke: ' + e.message); console.error('smoke: ' + e.message);
  } finally {
    if (chrome) await chrome.close();
    if (server.closeAllConnections) server.closeAllConnections();
    server.close();
  }
  const secs = ((Date.now() - t0) / 1000).toFixed(0);
  if (fails.length) { console.error(`\nsmoke: ${fails.length} failure${fails.length === 1 ? '' : 's'} in ${loads} page loads (${secs} s)`); fails.forEach((f) => console.error('  ' + f)); process.exit(1); }
  console.log(`\nsmoke: ${loads} page loads, no failures (${secs} s)`);
  process.exit(0);
})();
