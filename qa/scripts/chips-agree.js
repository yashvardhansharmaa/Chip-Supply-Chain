#!/usr/bin/env node
/* Every figure the AI Chips page prints for a chip is the one in data/landscape.json. It reads what was built (the page, the
   comparison, the plates, the download), not the code that built it. node qa/scripts/chips-agree.js, after the build. Written by
   pages/chips/import.js. */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..'), P = require(path.join(root, 'pages/chips/data.js'));
const FILES = { 'index.html': 'dist/chips/index.html', 'plates.json': 'dist/assets/chips-plates.json', 'rest.js': 'dist/assets/chips.js' }, read = (f) => fs.readFileSync(path.join(root, FILES[f] || 'dist/chips/' + f), 'utf8');
const chips = JSON.parse(/PAIR_CHIPS = (\[[\s\S]*\]);/.exec(read('../assets/chips-data.js'))[1]), W = require(path.join(root, 'pages/chips/client/words.js'))(chips), V = require(path.join(root, 'pages/chips/client/view.js'))(W), html = read('index.html'), plates = JSON.parse(read('plates.json'));
const L = JSON.parse(fs.readFileSync(path.join(root, 'data/landscape.json'), 'utf8')), N = {}; L.forEach((c) => { N[c.id] = c; });
const MORE = {};
const bad = []; let seen = 0; const same = (where, page, data) => { seen++; if (String(page) !== String(data)) bad.push(where + ': page ' + page + ', data ' + data); };
const nf = (v) => { const p = String(v).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); }, text = (h) => h.replace(/<sup>.*?<\/sup>/g, '').replace(/<span class="nb">(<button[^>]*class="gl-term"[^>]*>[^<]*<\/button>[^<]*)<\/span>/g, '$1').replace(/<(button|span)[^>]*class="gl-term"[^>]*>([^<]*)<\/\1>/g, '$2').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const by = (s) => N[chips.find((c) => c.slug === s).id];

/* 1. what the page knows about each chip */
chips.forEach((c) => {
  const d = N[c.id], q = d.compute, m = d.memory; [['f16', q.fp16TFLOPS], ['f8', q.fp8TFLOPS], ['f4', q.fp4TFLOPS], ['i8', q.int8TOPS], ['gb', m.capacityGB], ['bw', m.bandwidthTBs], ['watts', d.tdpW], ['stacks', MORE[c.id] || m.stacks]].forEach((x) => same(c.slug + ' ' + x[0], c[x[0]] == null ? 'none' : c[x[0]], x[1] == null ? 'none' : x[1]));
  // dates: the year, and the word that goes with it
  const y = /(\d{4})/.exec(d.shipping || ''), WORD = { undefined: /^first shipped/, 'shipped-by': /^first shipped/, service: /^in service since/, 'service-by': /^in service by/, sale: /^on sale since/, 'sale-by': /^on sale by/, available: /^available since/, expected: /expected/, china: /^first shipped to China/ }; if (d.shippingChina) { seen++; if (!c.when.endsWith(', and first shipped to China in ' + d.shippingChina)) bad.push(c.slug + ' first shipment to China: ' + c.when); } same(c.slug + ' year', (/(\d{4})/.exec(c.short) || ['', 'none'])[1], y ? y[1] : 'none');
  if (d.shippingAlso) { seen++; if (!c.when.endsWith(', and ' + d.shippingAlso)) bad.push(c.slug + ' second date: ' + c.when); }
  if (y) { seen++; if (!WORD[d.shippingKind].test(c.short) || !WORD[d.shippingKind].test(c.when)) bad.push(c.slug + ' word for the date: ' + c.short + ' / ' + d.shippingKind); }
  // links: every figure printed stands in the data's own sentence
  const link = ((d.interconnect || {}).chipToChip || '').replace(/,(\d{3})/g, '$1'), nums = (c.lkt + ' ' + (/^nvidia-vr200|950pr$/.test(c.id) ? c.lks : '')).replace(/,(\d{3})/g, '$1').match(/\d+(?:\.\d+)?/g) || [];
  const each = /^(\d+) [A-Za-z ]*links.*?(\d+) GB\/s/.exec(link), all = c.lkb && each ? +each[1] * +each[2] : null; if (c.lkb) same(c.slug + ' links in all', c.lk, all);
  nums.filter((x) => +x !== all).forEach((x) => { seen++; if (!new RegExp('(^|[^\\d.])' + x.replace('.', '\\.') + '([^\\d.]|\\.\\D|\\.?$)').test(link)) bad.push(c.slug + ' links: ' + x + ' is not in "' + link + '"'); });
  if (c.lk != null) { const u = /TB\/s/.test(c.lkt) ? parseFloat(c.lkt.replace(/[^\d.]/g, '')) * 1000 : parseFloat(c.lkt.replace(/,/g, '').replace(/[^\d.]/g, '')); same(c.slug + ' links drawn', c.lk, u); }
});

/* 2. the table of 38 */
const rows = {}; html.replace(/<tr id="chip-([\w-]+)">(.*?)<\/tr>/g, (m, s, h) => { rows[s] = h.split(/<\/td>\s*<td/).map((x) => text('<td' + x)); return m; }); same('rows in the table', Object.keys(rows).length, L.length);
chips.forEach((c) => { const d = N[c.id], r = rows[c.slug]; [[4, d.compute.fp16TFLOPS], [5, d.memory.capacityGB], [6, d.memory.bandwidthTBs]].forEach((x) => { if (x[1] != null) same('table ' + c.slug + ' column ' + x[0], r[x[0]], nf(x[1])); else { seen++; if (/\d{2,}/.test(r[x[0]])) bad.push('table ' + c.slug + ' prints ' + r[x[0]] + ' where the data has none'); } }); });

/* the six figures under the answer, for every chip: the number, its source mark, and a word where there is none */
chips.forEach((c) => { const d = N[c.id], o = chips.find((x) => x.slug === (c.slug === 'b200' ? 'h100' : 'b200')), h = V.six(W.answer(c, o)), r = h.split('<tr>').slice(2).map((x) => x.split('<td')[1]), lk = c.lk == null ? null : +(c.lk / 1000).toFixed(4);
  [d.compute.fp16TFLOPS, d.compute.fp8TFLOPS, d.memory.capacityGB, d.memory.bandwidthTBs, lk, d.tdpW].forEach((v, i) => { seen++; const b = /<b>([^<]*)<\/b>/.exec(r[i]); if (v == null ? b || !/class="no">[^<]+</.test(r[i]) : !b || b[1] !== nf(v) || !/<sup><a href="http/.test(r[i])) bad.push('six figures ' + c.slug + ' row ' + (i + 1) + ': ' + (b ? b[1] : 'none') + ', data ' + v); }); });

/* 3. the download */
const csv = read(P.csvName).trim().split('\n').slice(1); same('rows in the download', csv.length, L.length);
csv.forEach((l) => { const f = l.match(/("(?:[^"]|"")*"|[^,]*)(,|$)/g).map((x) => x.replace(/,$/, '').replace(/^"|"$/g, '')), c = chips.find((x) => f[0] === x.maker + ' ' + x.q), d = N[c.id]; [[3, d.compute.fp16TFLOPS], [4, d.compute.fp8TFLOPS], [5, d.compute.fp4TFLOPS], [6, d.compute.int8TOPS], [8, d.memory.capacityGB], [9, d.memory.bandwidthTBs], [11, d.tdpW]].forEach((x) => same('download ' + c.slug + ' ' + x[0], f[x[0]], x[1] == null ? '' : x[1])); if ((d.compute.fp16TFLOPS != null || d.compute.fp4TFLOPS != null) && !/^http/.test(f[7])) bad.push('download ' + c.slug + ' has no source for its arithmetic'); if (d.memory.capacityGB != null && !/^http/.test(f[10])) bad.push('download ' + c.slug + ' has no source for its memory'); });

/* 4. the comparison: the numbers over the pictures, for all 1,406 */
const FMT = { FP8: 'fp8TFLOPS', FP16: 'fp16TFLOPS', BF16: 'fp16TFLOPS', '16-bit': 'fp16TFLOPS', FP4: 'fp4TFLOPS' };
/* the 16-bit format of each figure, by hand from the notes in data/landscape.json: these makers give BF16 alone, these two FP16 alone */
const BF = ['tpu-v7', 'tpu-v6e', 'tpu-v5p', 'tpu-v5e', 'tpu-v4', 'maia-200', 'maia-100', 'mtia-400', 'gaudi-3', 'gaudi-2'], FP = ['lpu', '910b'];
chips.forEach((a) => chips.forEach((b) => {
  if (a === b) return; const r = W.answer(a, b), A = V.part(r, 'arithmetic').pic, M = V.part(r, 'memory').pic, big = (h) => { const o = []; h.replace(/<div class="d-n [^>]*>.*?<b>(.*?)<\/b>(?:<small>(.*?)<\/small>)?/g, (m, x, s) => { o.push([text(x), s ? text(s) : '']); return m; }); return o; };
  const f = /(\S+) TFLOPS/.exec(text(/class="d-cap">(.*?)<\/p>/.test(A) ? /class="d-cap">(.*?)<\/p>/.exec(A)[1] : '')); if (f) { if (FMT[f[1]] === 'fp16TFLOPS') { const z = [a.slug, b.slug], one = z.some((s) => BF.includes(s)), two = z.some((s) => FP.includes(s)); same(r.address + ' 16-bit format', f[1], one && two ? '16-bit' : one ? 'BF16' : 'FP16'); } const n = big(A); same(r.address + ' arithmetic', n[0][0] + ' ' + n[1][0], nf(N[a.id].compute[FMT[f[1]]]) + ' ' + nf(N[b.id].compute[FMT[f[1]]])); }
  if (/d-cap/.test(M)) { const n = big(M); same(r.address + ' memory', n[0][0] + ' ' + n[1][0], nf(N[a.id].memory.bandwidthTBs) + ' ' + nf(N[b.id].memory.bandwidthTBs)); [[a, 0], [b, 1]].forEach((z) => { const g = N[z[0].id].memory.capacityGB; if (g != null) same(r.address + ' size', n[z[1]][1].split(' GB')[0], nf(g)); }); }
}));

/* 5. figures inside sentences, each tied here by hand to its place in the data */
const page = text(html.replace(/<script[\s\S]*?<\/script>/g, '')).replace(/\u00a0/g, ' '), H = by('h100'), say = (re, data) => { const m = re.exec(page); seen++; if (!m) bad.push('not on the page: ' + re); else data.forEach((v, i) => same(String(re).slice(1, 60), m[i + 1], v)); }, share = (s, f) => Math.round(f(by(s)) / f(H) * 100), F16 = (c) => c.compute.fp16TFLOPS, F8 = (c) => c.compute.fp8TFLOPS, BW = (c) => c.memory.bandwidthTBs;
// the figure under the question: the numbers of the chips picked, for both jobs, with a third chip and without
chips.forEach((a, i) => chips.forEach((b, j) => { if (a === b) return; const c = chips[(i * 7 + j * 3) % chips.length], t = c === a || c === b ? null : c, r = W.answer(a, b); [null, t].forEach((x) => { const cs = [a, b].concat(x || []);
  const J = V.job(r, x, 'training'), f = { FP8: F8, FP16: F16, BF16: F16, '16-bit': F16, FP4: (d) => d.compute.fp4TFLOPS }[J.title.replace('Compute in ', '').split(/ |,/)[0]], want = cs.map((z) => f(N[z.id])); same(r.address + ' training', J.v.join(), want.map((v) => (v == null ? '' : v)).join()); if (cs.every((z) => F8(N[z.id]) != null) && f !== F8) bad.push(r.address + ' has FP8 for every chip and is not drawn in it');
  const I = V.job(r, x, 'answers'); same(r.address + ' inference', I.v.join(), cs.map((z) => BW(N[z.id])).map((v) => (v == null ? '' : v)).join()); [J, I].forEach((q) => q.v.forEach((v, n) => { if (v != null && !q.names.split('<div data-c')[n + 1].includes('<b>' + nf(v) + '<sup><a href="http')) bad.push(r.address + ' a number without its source: ' + v); })); }); }));
say(/It has about (\d+) percent of the H100’s FP16 TFLOPS, so it is far behind in training/, [share('h20', F16)]); if (!(BW(by('h20')) > BW(H))) bad.push('the H20 has no more memory bandwidth than the H100');
// how each one works: the figures beside the drawings are the ones in the tests, and each row has as many blocks as its figure says
{ const T = (x, y) => W.answer(chips.find((c) => c.slug === x), chips.find((c) => c.slug === y)).test.v, how = html.slice(html.indexOf('id="how"'), html.indexOf('id="asks"')), rows = [...how.matchAll(/<div class="ln[^]*?<div class="lt"[^>]*>([^]*?)<\/div><p><b>([^<]*)<\/b>/g)].map((m) => [m[2], m[1].split('<i ').length - 1]);
  const t = T('b200', 'rubin'), l = T('h100', 'h200'), id = (x) => by(x).id, want = [[t[id('b200')].toFixed(2), t[id('b200')] * 2], [t[id('rubin')].toFixed(2), t[id('rubin')] * 2], [nf(l[id('h100')]), l[id('h100')] / 1000], [nf(l[id('h200')]), l[id('h200')] / 1000], ['4,021', 4021 / 500], ['12,587', 12587 / 500], ['420,659', 420659 / 20000], ['679,740', 679740 / 20000]];
  same('rows of blocks', rows.length, want.length); want.forEach((w, i) => { same('row ' + (i + 1), rows[i][0], w[0]); same('blocks in row ' + (i + 1), rows[i][1], Math.round(w[1])); }); if (!(F8(by('rubin')) > 3 * 5000)) bad.push('Rubin has not three times a B200’s FP8 in a rack'); if (F8(by('h100')) !== F8(by('h200'))) bad.push('the H200 has other TFLOPS than the H100'); }
say(/got ([\d.]+) percent right with 8 billion parameters and ([\d.]+) percent with 405 billion/, ['32.8', '51.1']); say(/a Blackwell chip handled ([\d.]+) times as many tokens in a rack/, [(12587 / 4021).toFixed(2)]);
say(/The MI455X is rated at ([\d,]+) TFLOPS in FP16 to Rubin’s ([\d,]+), and at ([\d.]+) TB\/s of memory bandwidth to Rubin’s ([\d.]+)\./, [nf(F16(by('mi455x'))), nf(F16(by('rubin'))), BW(by('mi455x')), BW(by('rubin'))]);
say(/MI300X has ([\d.]+) TB\/s of memory bandwidth to the H100’s ([\d.]+)\./, [BW(by('mi300x')), BW(H)]);
say(/sold in servers of eight, rated at ([\d,]+) TFLOPS in FP16/, [nf(F16(by('b200')))]);
say(/from 22 TB\/s to ([\d.]+) for the rack that ships/, [BW(by('rubin'))]);
say(/The H100 is rated at (\d+) watts\. Rubin draws up to ([\d,]+)\./, [H.tdpW, nf(by('rubin').tdpW)]);
say(/The H100 and the H200 both have a TPP of ([\d,]+)\./, [nf(8 * F8(H))]); if (F8(H) !== F8(by('h200'))) bad.push('H100 and H200 differ in 8-bit');
{ const h8 = by('h800').interconnect.chipToChip; say(/NVLink bandwidth, from (\d+) GB\/s to (\d+)\./, [/against the H100’s 18 links and (\d+)/.exec(h8)[1], /8 links and (\d+) GB\/s/.exec(h8)[1]]); }
say(/(\d+) GB\/s for each H100, on (\d+) links/, [900, 18]); say(/(\d+) GB\/s for each H800, on (\d+) links/, [400, 8]);
{ const m = /Without them the 950DT has (\d+) percent/.exec(page); same('950DT without its vector units', m[1], Math.round(432 / F16(H) * 100)); }

const none = [];
/* 6. the plates: makers as the data names them, a source for each, and one known memory maker never printed as the only one */
Object.keys(plates).forEach((s) => { const p = plates[s], d = by(s); same('plate ' + s + ' memory makers', p.sup.map((x) => x[0]).join(), (d.memory.suppliers || []).join()); same('plate ' + s + ' sources', p.src.length, d.sources.length); p.sup.forEach((x) => { seen++; if (!x[2].length || x[2].some((n) => !p.src[n - 1])) bad.push('plate ' + s + ': no source for ' + x[0]); }); if (d.process.foundry && !p.cite.proc.length) { if ((d.cite || {}).process) bad.push('plate ' + s + ': no source for its foundry'); else none.push(s); } { const n = MORE[chips.find((c) => c.slug === s).id] || d.memory.stacks; if (n != null) same('plate ' + s + ' stacks', p.stacks, n); }; });
/* 7. what a part says when it is pointed at (pages/chips/parts.js): its memory, its makers, its process and its size are the data's */
{ const Q = JSON.parse(/^window\.CHIP_PARTS = (.*);\n/.exec(read('../assets/chips-parts.js'))[1]), LAY = JSON.parse(fs.readFileSync(path.join(root, 'data/landscape-layouts.json'), 'utf8')), firm = /SK hynix|Samsung|Micron/g, tell = (s, k) => (Q.c[s][k] || []).map((n) => Q.s[n].replace(/\[[\w -]+\|([^\]]+)\]/g, '$1')).join('. ');
  same('chips with parts', Object.keys(Q.c).length, Object.keys(LAY).length);
  chips.filter((c) => c.layout).forEach((c) => { const d = N[c.id], m = d.memory, h = tell(c.slug, 'hbm'), t = tell(c.slug, 'die'), n = /(\d+) (?:stacks|modules), ([\d.]+) GB/.exec(h), up = (x) => String(x).toUpperCase();
    if (m.stacks) same('part ' + c.slug + ' memory', n && n[1] + ' ' + n[2], m.stacks + ' ' + m.capacityGB); else { seen++; if (n || !new RegExp(m.capacityGB < 1 ? m.capacityGB * 1000 + ' MB' : '\\b' + m.capacityGB + ' GB').test(h)) bad.push('part ' + c.slug + ' memory: ' + h); }
    same('part ' + c.slug + ' memory makers', (h.match(firm) || []).sort().join(), (m.suppliers || []).slice().sort().join()); seen++; if (m.stacks && !up(m.type).startsWith(up(h.split(/[,. ]/)[0]))) bad.push('part ' + c.slug + ' memory type: ' + h);
    same('part ' + c.slug + ' foundries', (t.match(/TSMC|SMIC|Samsung Foundry|GlobalFoundries/g) || []).sort().join(), (String(d.process.foundry || '').match(/TSMC|SMIC|Samsung Foundry|GlobalFoundries/g) || []).sort().join());
    const z = /([\d.]+) × ([\d.]+) mm/.exec(tell(c.slug, 'sub')); if (z) same('part ' + c.slug + ' substrate', z[1] + ' ' + z[2], c.layout.substrate.join(' ')); seen++; if (/CoWoS/.test(d.package.type || '') !== /CoWoS/.test(tell(c.slug, 'ip'))) bad.push('part ' + c.slug + ' package: ' + tell(c.slug, 'ip')); }); }
console.log('no single source in the data for the foundry, so marked "all": ' + none.join(', '));
if (!/data-all/.test(read('rest.js'))) bad.push('a part with no source has no mark');
if (!/, and possibly others/.test(read('rest.js'))) bad.push('one known memory maker is printed as the only one');

console.log('figures checked against landscape.json: ' + seen + ', different: ' + bad.length); bad.slice(0, 30).forEach((b) => console.log('  ' + b)); if (bad.length) process.exitCode = 1;
