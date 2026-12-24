/* What every part of the China page is built with. The words come from data/words.md, cut by their first and last words, so the page
   cannot drift from the checked text. Written by import.js. */
'use strict';
const fs = require('fs'), path = require('path');
const DATA = path.join(__dirname, 'data'), SITE = path.resolve(__dirname, '../..');
const json = (f) => JSON.parse(fs.readFileSync(f, 'utf8'));
const MD = fs.readFileSync(path.join(DATA, 'words.md'), 'utf8');
const LED = {}; json(path.join(DATA, 'claims.json')).forEach((x) => { LED[x.id] = x; });
const SER = {}; json(path.join(DATA, 'series.json')).forEach((x) => { SER[x.id] = x; });
const GLO = json(path.join(SITE, 'data/glossary.json')), TL = json(path.join(SITE, 'data/export-controls-timeline.json'));
const f1 = (v) => Math.round(v * 10) / 10, f2 = (v) => Math.round(v * 100) / 100, f3 = (v) => Math.round(v * 1000) / 1000, pc = (v) => f3(v) + '%';
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const smart = (s) => s.replace(/(^|[\s(])'(?=\w)/g, '$1‘').replace(/(^|[\s(])"/g, '$1“').replace(/"/g, '”').replace(/'/g, '’');
const NB = '\u00a0', tie = (s) => s.replace(/\b(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)\b/g, '$1' + NB + '$2').replace(/(\d) (percent|million|billion|nm|months?|years?|EFLOPS)\b/g, '$1' + NB + '$2').replace(/\b(Ascend) (\d)/g, '$1' + NB + '$2');
const tieHtml = (h) => h.split(/(<script[\s\S]*?<\/script>|<[^>]+>)/).map((p) => (p[0] === '<' ? p : tie(p))).join('');
const IDS = '[a-z][^\\]]*(?:\\d|lead)[^\\]]*', words = [], cuts = [], used = {};

/* ---------- sources ---------- */
const MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
const day = (d) => { const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(d); return m ? `${+m[3]} ${MONTH[m[2] - 1]} ${m[1]}` : d; };
const REFUSED = ['ascend-61'];
// pages without a date of their own: the ledger's date is the day they were read
const READ = ['tools-materials-21', 'capabilities-04', 'v2-06', 'compute-x12', 'd6-18', 'd6-16'];
// Chinese titles in English. The ledger keeps the original
const ZH = {
  'compute-55': ['China’s intelligent computing power reaches 2,592 EFLOPS', 'Chinese government portal, carrying Xinhua'],
  'capabilities-x09': ['Ministry spokesperson on the US advisory about distillation by Chinese AI companies', 'China’s Ministry of Commerce'],
  'perf-70': ['DeepSeek opens its production inference code for Ascend', 'DeepSeek'],
  'v2-19': ['Ministry spokesperson on the Export Controls Modernization Act of 2026', 'China’s Ministry of Commerce'],
  'revenue-chinese-x47': ['CXMT half-year report, 2026', 'CXMT'],
  'v2-02': ['Ministry spokesperson on the final US rules on chip exports to China', 'China’s Ministry of Commerce'],
  'tools-materials-x02': ['Chaochun’s reply to the Shenzhen Stock Exchange’s inquiry on its listing', 'Chengdu Chaochun Applied Materials'],
  'out-01': ['SJ Semiconductor listing prospectus', 'SJ Semiconductor'],
  'revenue-chinese-46': ['CXMT third-quarter report, 2026', 'CXMT'], 'tools-materials-16': ['AMEC annual report, 2025', 'AMEC'], 'tools-materials-21': ['SSX600 series scanners, product page', 'Shanghai Micro Electronics Equipment'], 'tools-materials-x04': ['Tuolunsi’s reply to the Shenzhen Stock Exchange’s inquiry on its listing', 'Tuolunsi Precision Manufacturing'],
  'revenue-chinese-30': ['Cambricon annual report, 2025', 'Cambricon'], 'revenue-chinese-20': ['Naura annual report, 2025', 'Naura Technology Group'], 'revenue-chinese-x16': ['Enflame listing prospectus', 'Enflame Technology']
};
const PAGES = { 'tools-materials-x02': 'pages 29 and 30', 'out-01': 'page 43', 'out-02': 'pages 18 and 19', 'v2-18': 'section 2', 'v2-20': 'section 3' }; // the makers' names stand on both
const NOTES = { 'ascend-29': 'Epoch AI calls the photograph of the 950PR “purported”.' }; // a word of the source on what it rests on
const docs = [], byKey = {}, SRC = [], srcOf = {};
/* who wrote a document that the ledger files under its publisher alone, from the document's own byline, read 24 December 2026 */
const BY = {
  'https://epoch.ai/data-insights/us-vs-china-eci': 'Luke Emberson',
  'https://epoch.ai/data-insights/open-closed-eci-gap': 'Jack Edwards and Luke Emberson',
  'https://epoch.ai/publications/evidence-of-distillation': 'Samuel Prieto and Vanessa Bates Ramirez',
  'https://ifp.org/how-to-increase-americas-ai-lead-over-china/': 'Tim Fist, Georgia Adamson and Konstantin Pilz',
  'https://techstatecraft.org/duv/': 'Nicholas Brown and Saif M. Khan',
  'https://cset.georgetown.edu/article/inside-beijings-chipmaking-offensive/': 'Jacob Feldgoise and Hanna Dohmen',
  'https://www.aei.org/wp-content/uploads/2026/07/Voltcraft-Industrial-Competition-in-the-Age-of-AI-Working-Paper.pdf': 'Ryan Fedasiuk and Satvik Pendyala',
};
function src(id) {
  if (REFUSED.includes(id)) throw new Error('refused source ' + id);
  if (srcOf[id]) return srcOf[id];
  const c = LED[id]; if (!c) throw new Error('no claim ' + id);
  const urls = c.source.split(/\s*;\s*/), key = urls.map((u) => u.replace(/#.*$/, '')).join('|');
  if (!byKey[key]) { const z = Object.keys(ZH).find((k) => LED[k].source.replace(/#.*$/, '') === key); docs.push(byKey[key] = { n: docs.length + 1, pub: (z ? ZH[z][1] : BY[key] ? c.publisher.replace(/ \(CTS\)$/, '') : c.publisher) + (/\(Venkat Somala\)$/.test(c.title) ? ' (Venkat Somala)' : BY[key] && !c.publisher.includes(BY[key]) ? ' (' + BY[key] + ')' : ''), title: (z ? ZH[z][0] : c.title).replace(/ \(Venkat Somala\)$/, '').replace(/\.$/, ''), zh: !!z, read: READ.some((r) => LED[r].source.replace(/#.*$/, '') === key), dates: [], urls: urls, pubs: c.publisher.split(/,\s*/) }); }
  const d = byKey[key]; if (!d.dates.includes(c.date)) d.dates.push(c.date);
  const at = urls.length > 1 ? '' : (/#page=(\d+)/.exec(c.source) || [])[1]; // the page inside the document, where the ledger has it
  SRC.push({ d: d, urls: urls, at: PAGES[id] || (at ? 'page ' + at : ''), note: NOTES[id] || '' }); used[id] = 1; return (srcOf[id] = { n: d.n, i: SRC.length - 1 });
}
const whenOf = (d) => { const s = d.dates.slice().sort(); return d.read ? 'Read on ' + day(s[s.length - 1]) : s.length > 1 ? `${day(s[0])}, updated ${day(s[s.length - 1])}` : day(s[0]); };
function ids(list) { let last = null; return list.split(/[,;]/).map((s) => s.trim()).filter((p) => p && !/^series|^index-/.test(p)).map((p) => { if (LED[p]) { last = p.replace(/-[^-]+$/, ''); return p; } return last + '-' + p; }); }
function marks(list, exact) {
  const seen = {}, out = []; ids(list).forEach((id) => { const s = src(id); if (seen[s.n]) return; seen[s.n] = 1; out.push(s); });
  out.sort((a, b) => a.n - b.n); return '<span class="cm">' + out.map((s) => `<sup class="cite"><a href="#s${s.n}" data-s="${s.i}"${exact ? ` data-x="${esc(exact)}"` : ''} aria-label="Source ${s.n}">${s.n}</a></sup>`).join('<sup class="cite-sep">,</sup>') + '</span>';
}

/* ---------- a control that is mentioned leads to its entry ---------- */
const CONTROLS = [
  ['A US rule of 17 October 2023 says', 'US rule of 17 October 2023', '2023-10-17-density-test'], ['The United States licenses sales of Nvidia’s H200 to China case by case', 'licenses sales of Nvidia’s H200', '2026-01-15-h200-case-by-case'],
  ['Nvidia says China’s government has restricted them', 'China’s government has restricted them', '2026-08-26-h200-unused'], ['A bill that Congress passed on 21 December', 'bill that Congress passed', '2026-12-21-export-controls-act-passed'],
  ['before a US license requirement took effect', 'US license requirement', '2025-04-09-h20-licence'], ['In May 2019 the United States put Huawei on the', 'put Huawei on', '2019-05-16-huawei-listed'],
  ['In 2020 it widened its foreign', 'cover chips made for Huawei abroad', '2020-08-17-fdpr-broadened'], ['The United States has restricted its sale to China since December 2024', 'restricted its sale to China', '2024-12-02-hbm-package'],
  ['The United States put SMIC on the', 'put SMIC on', '2020-12-18-smic-listed']
];
CONTROLS.forEach((c) => { if (!TL.some((e) => e.id === c[2])) throw new Error('no control ' + c[2]); });
const ctlUsed = {};
function controls(h) { CONTROLS.forEach(([ctx, ph, id]) => { const i = h.indexOf(ctx); if (i < 0) return; const j = h.indexOf(ph, i); if (j < 0) throw new Error('control phrase: ' + ph); h = h.slice(0, j) + `<a class="ctl" href="../#/controls/${id}">${ph}</a>` + h.slice(j + ph.length); ctlUsed[ctx] = 1; }); return h; }
const inline = (s) => controls(smart(esc(s).replace(/&quot;/g, '"')).replace(/\*\*(.+?)\*\*/g, '<b>$1</b>').replace(/\b(\d+)-bit\b/g, '<span class="nb">$1-bit</span>').replace(new RegExp('\\s*\\[(' + IDS + ')\\]', 'g'), (m, l) => marks(l.replace(/&amp;/g, '&'))));

/* ---------- the words, cut from the draft ---------- */
const cut = [];
function T(a, b) { // from the words a to the words b, both included, with the marks that follow b
  const i = MD.indexOf(a); if (i < 0) throw new Error('not in the draft: ' + a);
  let j = MD.indexOf(b, i); if (j < 0) throw new Error('not in the draft: ' + b);
  j += b.length; const m = new RegExp('^[*"]*\\s*\\[' + IDS + '\\]').exec(MD.slice(j)); if (m) j += m[0].length;
  cut.push([i, j]); let t = MD.slice(i, j).replace(/\*\*(\s*\[)/, '$1'); return ((t.match(/"/g) || []).length % 2 ? t.replace(/"(\s*\[)/, '$1') : t).trim();
}
const noMarks = (s) => s.replace(new RegExp('\\s*\\[' + IDS + '\\]', 'g'), '');
const plain = (s) => smart(noMarks(s).replace(/\*\*/g, ''));
const P = (a, b, c) => `<p${c ? ` class="${c}"` : ''}>${inline(T(a, b))}</p>`, R = (s) => inline(T(s, s));
const L = (s) => { words.push(s); return inline(s); };
const leave = (a, b, why) => { cuts.push([noMarks(T(a, b)), why]); };

/* a detail one step deeper: the link carries the draft's words */
const fold = (id, label, body, cls) => `<details class="more${cls ? ' ' + cls : ''}" id="${id}"><summary><span>${label}</span></summary><div class="more-b">${body}</div></details>`;
function more(id, name, body, cls) { T('More (' + name + '):', ':'); return fold(id, inline(name.charAt(0).toUpperCase() + name.slice(1)), body, cls); }

/* the name of a figure, with the one thing to do with it: copy its sentence and its source */
const copies = [];
function name(n, title, say, id, from) { // from: the sources in words, for a figure that rests on several
  // written when the page is whole, from the same record as the source card, so the two give one title and one date
  copies.push(() => { if (from) return `${smart(say)} ${smart(from)}`; const d = SRC[src(id).i].d; return `${smart(say)} ${smart(d.pub)}, “${smart(d.title)}”, ${whenOf(d).replace(/^Read/, 'read')}. ${LED[id].source.split(/\s*;\s*/)[0]}`; });
  return `<p class="fig-n" id="fig-n-${n}"><span class="no">Figure ${n}</span> <b>${title}</b><button type="button" class="copy" aria-label="Copy figure ${n}’s sentence and source" data-copy="${copies.length - 1}">${L('Copy')}</button></p>`;
}
const next = (to, label) => `<a class="on" href="#${to}">${L('Next: ' + label)}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v11M3.5 9l4.5 4.5L12.5 9"/></svg></a>`;

/* ---------- glossary words: marked once on the page, where a reader first meets them ---------- */
const slug = (t) => t.toLowerCase().replace(/[^a-z0-9]+/g, '-'), TERMS = [['FLOPS', /TFLOPS/], ['FP16, FP8 and FP4', /FP(?:8|16)/], ['benchmark', /\bbenchmarks\b/], ['model weights', /open-weight/], ['sparse attention', /Sparse Attention/], ['foundry', /\bfoundry\b/], ['nm-class', /7 nm-class/], ['EUV', /\bEUV\b/], ['transistor density', /transistor density/], ['die', /\bdies?\b/], ['scale-up network', /scale-up/], ['H100 equivalent', /H100 equivalents/], ['H100 equivalent', /B300 equivalents/], ['Entity List', /Entity List/], ['foreign direct product rule', /foreign direct product rule/], ['HBM', /\bHBM(?:3E)?\b/], ['wafer', /\bwafers\b/], ['lithography', /[Ll]ithography/], ['immersion lithography', /immersion scanners?/], ['yield', /\byield\b/], ['advanced packaging', /\bpackaging\b/]];
// words marked by hand, because they first stand in a heading or a figure
const HAND = ['AI model', 'accelerator', 'compute', 'algorithmic efficiency', 'distillation', 'logic chip', 'token', 'etch', 'deposition'];
const GL = {}; TERMS.concat(HAND.map((t) => [t])).forEach(([t]) => { const e = GLO.find((g) => g.term === t); if (!e) throw new Error('glossary ' + t); GL[slug(t)] = [e.term, smart(e.plain).split(/(?<=\.)\s+/).filter((_, i) => (t === 'immersion lithography' ? i === 0 || i === 2 : i < 2)).join(' '), '../glossary/#gl-' + slug(t)]; });
// the box shows an entry's first two sentences, which for this rule would stop after the first of its two tests
GL[slug('foreign direct product rule')][1] = 'A US rule that puts a foreign-made item under American control when it was made with specified US technology and is going to a place or a firm that the rule names.';
const gw = (t, w) => { if (!GL[slug(t)]) throw new Error('glossary ' + t); return `<a class="gl" href="${GL[slug(t)][2]}" data-g="${slug(t)}">${w}</a>`; };
function gloss(html) {
  const todo = TERMS.slice(), skip = /^(a|h1|h2|h3|summary|svg|button|sup|nav|script|figure)$/;
  const pass = (open) => { let depth = 0, det = 0; html = html.split(/(<[^>]+>)/).map((s) => {
    const m = /^<(\/?)([a-z0-9]+)[^>]*?(\/?)>$/i.exec(s); if (m) { if (m[2] === 'details') det += m[1] ? -1 : 1; if (skip.test(m[2]) && !m[3]) depth += m[1] ? -1 : 1; return s; }
    if (depth || !s.trim() || (!open && det)) return s;
    let out = s; todo.slice().forEach((t) => { const q = t[1].exec(out); if (!q) return; const b = out.slice(0, q.index); if (b.lastIndexOf('<a ') > b.lastIndexOf('</a>')) return; out = b + `<a class="gl" href="${GL[slug(t[0])][2]}" data-g="${slug(t[0])}">${q[0]}</a>` + out.slice(q.index + q[0].length); todo.splice(todo.indexOf(t), 1); });
    return out; }).join(''); };
  pass(false); pass(true); return html;
}

/* ---------- the checks that stop a build ---------- */
function check(html) {
  CONTROLS.forEach((c) => { if (!ctlUsed[c[0]]) throw new Error('control not linked: ' + c[0]); });
  if (/&lt;\/?(span|sup|a|b|p)\b/.test(html)) throw new Error('markup in the text');
  if (/\[(?:capabilities|compute|ascend|perf|d6|v2|frames|memory|smic|tools|revenue)-/.test(html.replace(/<script[\s\S]*?<\/script>/g, ''))) throw new Error('an id in the text');
  { const t = html.replace(/<script[\s\S]*?<\/script>/g, '').replace(/<sup[\s\S]*?<\/sup>/g, '').replace(/<\/(?:p|li|h\d|td|th|figcaption|summary|small)>/g, '\n').replace(/<[^>]+>/g, ''); t.split('\n').forEach((l) => { if ((l.match(/“/g) || []).length !== (l.match(/”/g) || []).length) throw new Error('a quote without its pair: ' + l.trim().slice(0, 90)); }); }
  const seen = {}; (html.match(/ id="[^"]+"/g) || []).forEach((s) => { if (seen[s]) throw new Error('twice:' + s); seen[s] = 1; });
  (html.match(/href="#([^"]+)"/g) || []).forEach((h) => { const id = h.slice(7, -1); if (!html.includes(` id="${id}"`)) throw new Error('no place for ' + h); });
}
module.exports = { MD, tie, tieHtml, fs, path, SITE, DATA, json, LED, SER, f1, f2, f3, pc, esc, smart, day, MONTH, docs, SRC, src, marks, whenOf, inline, T, P, R, L, leave, plain, noMarks, fold, more, name, next, copies, gloss, gw, GL, check, used, words };
