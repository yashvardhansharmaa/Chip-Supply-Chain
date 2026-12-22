#!/usr/bin/env node
/* Reads the AI Chips page's answer to all 703 pairs, both ways round, and every panel, and says what is wrong with them. What a pair
   should say is worked out here a second time, from the data and from lists written out by hand, never from words.js.
   node qa/scripts/chips-pairs.js [print], after the build. Written by pages/chips/import.js. */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.resolve(__dirname, '../..');
const { chips } = require(path.join(root, 'pages/chips/data.js')), W = require(path.join(root, 'pages/chips/client/words.js'))(chips), V = require(path.join(root, 'pages/chips/client/view.js'))(W);
const LAND = JSON.parse(fs.readFileSync(path.join(root, 'data/landscape.json'), 'utf8')), D = {}; LAND.forEach((c) => { D[c.id] = { f16: c.compute.fp16TFLOPS, f8: c.compute.fp8TFLOPS, f4: c.compute.fp4TFLOPS, bw: c.memory.bandwidthTBs, gb: c.memory.capacityGB, on: /SRAM only/.test(c.memory.type || '') }; });
const GL = new Set(JSON.parse(fs.readFileSync(path.join(root, 'data/glossary.json'), 'utf8')).map((g) => g.term.toLowerCase()));
const by = {}; chips.forEach((c) => { by[c.slug] = c; });
const problems = [], fail = (r, what, more) => problems.push(r.address + ': ' + what + (more ? ' :: ' + String(more).slice(0, 220) : ''));
const nf = (v) => { const p = String(v).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); };
const K = (a, b) => [a, b].sort().join('|');

/* ---- by hand: the tests, as the claims file gives them ---- */
const MLPERF = [
  ['h100', 'h200', 31307, 34988, 1], ['h100', 'mi325x', 31307, 33928, 1], ['h200', 'mi325x', 34988, 33928, 1], ['b200', 'rubin', 12.36, 4.14, 0], ['b300', 'rubin', 8.03, 4.14, 0], ['b200', 'b300', 12.36, 8.03, 0], ['tpu-v7', 'b300', 1.702, 1.53, 0],
  ['h100', 'b200', 27.928, 12.958, 0], ['a100', 'h100', 16.882, 6.378, 0], ['mi300x', 'b200', 22.834, 7.845, 0], ['mi300x', 'mi355x', 22.834, 6.98, 0], ['mi300x', 'b300', 22.834, 6.499, 0], ['mi300x', 'rubin', 22.834, 2.763, 0], ['mi355x', 'b300', 6.98, 6.499, 0], ['mi355x', 'rubin', 6.98, 2.763, 0], ['b200', 'mi355x', 102703, 106517, 1]
];
/* ---- by hand, from the expert's review: pairs SemiAnalysis compares in public (W2), and Nvidia and AMD pairs it runs whole models on (W3) ---- */
const PUBLIC = { 'tpu-v7': 'a100 h100 h200 b200 mi300x mi325x mi355x rubin trainium3 jalapeno', jalapeno: 'h100 h200 b200 b300 rubin mi300x mi325x mi355x', trainium3: 'b200 b300 rubin mi325x mi355x', rubin: 'a100 h100 h200 mi325x', a100: 'h200 b200 b300 mi300x mi325x mi355x' };
const PUB = new Set(); Object.keys(PUBLIC).forEach((a) => PUBLIC[a].split(' ').forEach((b) => PUB.add(K(a, b)))); if (PUB.size !== 33) throw new Error('33 pairs expected, ' + PUB.size);
const WHOLE = new Set(['mi325x|h100', 'mi325x|h200', 'mi325x|b200', 'mi325x|b300', 'mi325x|mi300x', 'mi325x|mi355x', 'mi355x|h100', 'mi355x|h200', 'b300|h100', 'b300|h200', 'mi300x|h200'].map((s) => K(...s.split('|')))); if (WHOLE.size !== 11) throw new Error('11 pairs expected');
/* ---- by hand: on how many models SemiAnalysis's free pages, saved on 21 December 2026, put each chip ahead, for the 43 pairs
   whose answer rests on them (review-3.md). [first, second, models first ahead, models second ahead, software] ---- */
const MODELS = [
  ['b200', 'tpu-v7', 0, 8, 'd'], ['h200', 'tpu-v7', 0, 6, 'd'], ['h100', 'tpu-v7', 0, 4, 'd'], ['mi300x', 'tpu-v7', 0, 3, 'd'], ['mi325x', 'tpu-v7', 0, 4, 'd'], ['mi355x', 'tpu-v7', 2, 6, 'd'], ['a100', 'tpu-v7', 0, 1, 'd'], ['rubin', 'tpu-v7', 5, 0, 'd'], ['tpu-v7', 'trainium3', 1, 0, 'd'],
  ['jalapeno', 'tpu-v7', 1, 0, 'd'], ['jalapeno', 'b200', 4, 0, 'd'], ['jalapeno', 'b300', 3, 0, 'd'], ['jalapeno', 'h100', 1, 0, 'd'], ['jalapeno', 'h200', 2, 0, 'd'], ['jalapeno', 'mi300x', 1, 0, 'd'], ['jalapeno', 'mi325x', 1, 0, 'd'], ['jalapeno', 'mi355x', 4, 0, 'd'], ['rubin', 'jalapeno', 1, 0, 'd'],
  ['trainium3', 'b200', 1, 0, 'd'], ['trainium3', 'b300', 1, 0, 'd'], ['trainium3', 'mi355x', 1, 0, 'd'], ['rubin', 'trainium3', 1, 0, 'd'], ['rubin', 'a100', 1, 0, 'd'], ['rubin', 'h100', 2, 0, 'd'], ['rubin', 'h200', 4, 0, 'd'], ['rubin', 'mi325x', 1, 0, 'd'],
  ['mi355x', 'a100', 1, 0, 'd'], ['mi325x', 'a100', 1, 0, 's'], ['mi300x', 'a100', 1, 0, 's'], ['h200', 'a100', 1, 0, 'd'], ['b200', 'a100', 1, 0, 'd'], ['b300', 'a100', 1, 0, 'd'],
  ['b300', 'h100', 9, 0, 'b'], ['b300', 'h200', 13, 0, 'b'], ['b300', 'mi325x', 9, 0, 'b'], ['b200', 'mi325x', 11, 0, 'b'], ['mi355x', 'h200', 15, 0, 'b'], ['mi355x', 'h100', 11, 0, 'b'], ['h200', 'mi300x', 10, 0, 'b'], ['mi355x', 'mi325x', 11, 0, 'b'], ['mi325x', 'mi300x', 7, 3, 'b'], ['h100', 'mi300x', 6, 2, 'b'], ['b200', 'h200', 15, 0, 'b']
];
if (MODELS.length !== 43) throw new Error('43 pairs expected, ' + MODELS.length); const MD = {}; MODELS.forEach((m) => { MD[K(m[0], m[1])] = m; });
PUB.forEach((k) => { if (!MD[k] && k !== 'mi325x|trainium3') throw new Error('SemiAnalysis compares ' + k + ' and the list has not'); });
const NUMW = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], SOFT = { d: 'The software differed.', s: 'The software was the same.', b: 'The software differed on some models.' }, SPLIT = new Set(['b200|tpu-v7', 'b300|jalapeno']);
/* ---- by hand, from review-3.md: who supplied the results of four chips. SemiAnalysis publishes them. The verdict names the maker where its
   own numbers put its chip ahead, and no answer may leave the supplier out ---- */
const OPENAI = { h100: 1, mi300x: 1, mi325x: 1, b200: 2, b300: 2, h200: 2, mi355x: 2 }; // 1: all of Jalapeño's numbers in the pair are OpenAI's. 2: all but Muse Spark's, whose supplier is not stated. Beside the TPU v7 and Rubin only Muse Spark was run
const V41 = new Set(['a100', 'mi325x', 'jalapeno']), ONE7 = new Set(['a100', 'trainium3', 'jalapeno']);
const SUPPLIED = { jalapeno: (o) => 'Jalapeño is not yet in service.' + (OPENAI[o] ? ' SemiAnalysis checked OpenAI’s runs in person.' : ''), trainium3: () => 'Amazon submitted Trainium3’s results, from racks of 144 chips.', 'tpu-v7': (o) => ONE7.has(o) ? '' : 'Some of the TPU v7’s results came from Google and its partners.', rubin: (o) => o === 'trainium3' ? 'Rubin ran in racks of 72, and its result is a preview.' : V41.has(o) ? 'Rubin ran in racks of 72.' : 'Rubin ran in racks of 72, and Nvidia supplied some of its results.' };
const byMaker = (w, l) => w === 'jalapeno' && OPENAI[l] ? (OPENAI[l] === 1 ? 'By OpenAI’s own results, ' : 'By results partly from OpenAI, ') : w === 'trainium3' ? 'By Amazon’s own results, ' : '';
/* ---- pairs answered from another test, where SemiAnalysis's many models say something else ---- */
const TESTED = [
  ['h200', 'mi325x', 'Yes, about level.', 'AMD and Nvidia each ran their own. In results SemiAnalysis publishes, as of December 2026, the H200 was ahead on most models.'],
  ['b300', 'tpu-v7', 'Yes, and a little faster.', '.*Results SemiAnalysis publishes for inference are mixed, as of December 2026.'],
  ['b300', 'mi355x', 'Yes, and a little faster.', '.*Results SemiAnalysis publishes for inference are mixed, as of December 2026.'],
];
const SAY = {}; TESTED.forEach((s) => { SAY[K(s[0], s[1])] = s; });
const swap = { 'Yes, about level.': 'Yes, about level.', 'Yes, and a little faster.': 'No, but it is close.' };
const SAMEBUT = new Set([K('h800', 'h100'), K('a800', 'a100')]);

/* ---- a share or a multiple in words, read back as a number ---- */
const NUM = { 'a little under half': 0.46, half: 0.5, 'a third': 1 / 3, 'two thirds': 2 / 3, 'a quarter': 0.25, 'three quarters': 0.75, 'a fifth': 0.2, 'four fifths': 0.8, 'a tenth': 0.1, 'a little over twice': 2.18, twice: 2, 'two and a half times': 2.5 }, INTS = { three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9 };
const said = (s) => { let m = /(\d+) percent/.exec(s); if (m) return /under 1 percent/.test(s) ? 0.005 : +m[1] / 100; m = /about ([\d.]+) times/.exec(s); if (m) return +m[1]; m = /(nearly|about) (three|four|five|six|seven|eight|nine) times/.exec(s); if (m) return INTS[m[2]] * (m[1] === 'nearly' ? 0.97 : 1); const k = Object.keys(NUM).sort((x, y) => y.length - x.length).find((q) => s.indexOf(q) >= 0); return k ? NUM[k] : null; };
const off = (s, x) => Math.abs(s - x) > 0.0055 && Math.abs(s / x - 1) > 0.06;
const prec = (a, b) => ['f8', 'f16', 'f4'].find((k) => D[a.id][k] != null && D[b.id][k] != null);

/* ---- by hand, from the notes in data/landscape.json: the makers that rate their chips in BF16 alone, and the two rated in FP16 alone ---- */
const BF = ['tpu-v7', 'tpu-v6e', 'tpu-v5p', 'tpu-v5e', 'tpu-v4', 'maia-200', 'maia-100', 'mtia-400', 'gaudi-3', 'gaudi-2'], FP = ['lpu', '910b'], sixteen = (a, b) => { const x = BF.includes(a) || BF.includes(b), y = FP.includes(a) || FP.includes(b); return x && y ? '16-bit' : x ? 'BF16' : 'FP16'; };
const counts = [], shapes = new Set(); let panels = 0, tested = 0, yesno = {};
const n = (s) => W.plain(s).split(/\s+/).filter((x) => /[A-Za-z0-9]/.test(x)).length;
chips.forEach((a) => chips.forEach((b) => {
  if (a === b) return; const r = W.answer(a, b), yes = W.plain(r.yes), lim = W.plain(r.lim), txt = yes + ' ' + lim, k = K(a.slug, b.slug), A = D[a.id], B = D[b.id];
  counts.push([n(r.question) + n(yes) + n(lim) + n(r.link) + n(a.s) + n(b.s) + n(V.est(a, b)), r.address]); shapes.add(txt.replace(/[\d.,]+/g, '#').replace(/the [A-Z][\w ]*?(?=’s| )/g, 'X'));
  /* the form: yes or no first, plain words, no loose ends */
  const first = /^(Yes|No|On paper, yes|On paper, no|It depends on|Published figures cannot say|Published figures disagree|By (?:OpenAI’s own results|Amazon’s own results|results partly from OpenAI), (?:yes|no))/.exec(yes); if (!first) fail(r, 'does not start with an answer', yes); yesno[first && first[1]] = (yesno[first && first[1]] || 0) + 1;
  const all = [r.yes, r.lim, r.def || ''].concat(r.how, r.extra, W.basis(a, b)); all.forEach((t) => { (t.match(/\[\[(\w+)\]\]/g) || []).forEach((m) => { try { W.src(m.slice(2, -2)); } catch (e) { fail(r, 'source mark ' + m); } }); const s = W.plain(t); if (/\b(we|We|our|Our|you|You|your|us|best|winner|beats?|superior|inferior)\b/.test(s) || /[\u2013\u2014;]|undefined|NaN|\[\[/.test(s)) fail(r, 'words', s); if (/decimal|only (published )?results found|shared test/.test(s)) fail(r, 'a phrase the expert ruled out', s); if (/trillion|billion|sums|pieces of words|memory speed|\d-bit numbers|INT8 TFLOPS/.test(s)) fail(r, 'a paraphrase where the field has a term', s); });
  // a term opens the glossary's box once in an answer, and at most three do
  { const t = (V.answer(r, '').match(/data-term="[^"]+"/g) || []); if (new Set(t).size !== t.length || t.length > 3) fail(r, 'terms in the answer', t.join(' ')); t.forEach((q) => { if (!GL.has(q.slice(11, -1))) fail(r, 'no glossary entry', q); }); }
  if (!/[.”]$/.test(yes) || !/[.]$/.test(lim)) fail(r, 'no full stop', txt);
  /* a test decides, where there is one */
  const ml = MLPERF.find((m) => K(m[0], m[1]) === k);
  if (ml && (!r.test || /sum/.test(r.test.id))) fail(r, 'has an MLPerf result and does not lead with a whole-model test', yes);
  if (!r.test && /^(Yes|No)/.test(yes)) fail(r, 'rests on paper and opens as if it did not', yes); if (r.test && /^On paper/.test(yes)) fail(r, 'rests on a test and opens on paper', yes);
  /* one rule: a test of a whole model decides, then a single calculation, then paper */
  if (MD[k]) {
    const m = MD[k], up = m[2] > m[3] === (m[0] === a.slug), n1 = m[2] + m[3], hi = Math.max(m[2], m[3]), w = up ? a : b, l = up ? b : a, srv = (c) => (c.the ? 'the ' : '') + c.s + (/^b[23]00$/.test(c.slug) && SPLIT.has(k) ? ' in servers' : ''), num = (x) => NUMW[x] || String(x);
    if (!r.test || r.test.kind !== 'models') fail(r, 'has a test of whole models and does not lead with it', yes);
    else if (k === 'b300|trainium3') { if (!/^It depends on how the B300 is sold\. In results SemiAnalysis publishes for GLM 5\.2 and 5\.3, as of December 2026, each B300 in racks handled far more tokens a second than each Trainium3, and each B300 in servers fewer\.$/.test(yes)) fail(r, 'B300 and Trainium3', yes); }
    else {
      const own = byMaker(w.slug, l.slug), each = (c) => 'each ' + srv(c).replace(/^the /, '') + (c.slug === 'rubin' ? ' chip' : '');
      const open = own ? own + (up ? 'yes. ' : 'no. ') : n1 === 1 ? (up ? 'Yes' : 'No') + ', on the one model tested. ' : hi < n1 ? (up ? 'Yes' : 'No') + ', on most models. ' : up ? 'Yes, and faster. ' : 'No. ';
      const want = open + 'In results SemiAnalysis publishes' + (n1 === 1 ? ' for MODEL' : '') + ', as of December 2026, ' + each(w) + ' handled more tokens a second than ' + each(l) + ' at most speeds' + (n1 === 1 ? '' : ', on ' + (hi < n1 ? num(hi) + ' of ' + num(n1) : n1 === 2 ? 'both' : 'all ' + num(n1)) + ' models') + '.';
      if (yes.replace(/publishes for (.+?), as of/, 'publishes for MODEL, as of') !== want) fail(r, 'not what SemiAnalysis’s pages say', yes + ' / ' + want);
    }
    // whose results: said for each of the four, and nowhere is a maker's figure called SemiAnalysis's own test
    [[a, b], [b, a]].forEach((q) => { const s = SUPPLIED[q[0].slug]; if (s && lim.indexOf(s(q[1].slug)) < 0) fail(r, 'does not say who supplied the results of ' + q[0].s, lim); }); if (/SemiAnalysis’s tests?|SemiAnalysis (?:ran|tested|found)/.test(yes + lim)) fail(r, 'calls them SemiAnalysis’s own tests', yes + lim);
    if ((a.slug === 'tpu-v7' && ONE7.has(b.slug) || b.slug === 'tpu-v7' && ONE7.has(a.slug)) && (/Google and its partners/.test(lim) || !/does not say who supplied the TPU v7’s result/.test(r.how.join(' ')))) fail(r, 'the supplier of the TPU v7’s one result', lim);
    if (k === 'jalapeno|rubin' && !/In performance per watt, SemiAnalysis had Jalapeño far ahead on 14 December 2026, before Rubin’s latest result\./.test(lim)) fail(r, 'the same power', lim);
    if ((a.slug === 'jalapeno' || b.slug === 'jalapeno') && !/OpenAI supplied the results for|does not say who supplied/.test(r.how.join(' '))) fail(r, 'the panel does not say which results are OpenAI’s', r.how.join(' '));
    if ((a.slug === 'trainium3' || b.slug === 'trainium3') && !/GLM 5\.2 and 5\.3/.test(yes) && k !== 'rubin|trainium3') fail(r, 'the two versions of GLM', yes);
    if (lim.indexOf(SOFT[m[4]]) !== 0) fail(r, 'does not say whose software', lim);
    // paper comes second, and its words are the figures'
    const p = prec(a, b), z = (/ On paper (.*)$/.exec(lim) || [])[1]; if (p && !z) fail(r, 'the figures on paper are not said', lim); if (z && !z.startsWith((a.the ? 'the ' : '') + a.s + ' has ')) fail(r, 'paper names another chip', lim);
    if (p) { const s1 = said((/ has (.*?) TFLOPS/.exec(z) || ['', ''])[1].replace(/ (?:FP|BF)?\d+(?:-bit)?$/, '')); if (s1 != null && off(s1, A[p] / B[p])) fail(r, 'FLOPS in words', lim); const s2 = said((/TFLOPS(?: as .*?| than .*?| to .*?)? and (.*?)\.$/.exec(z) || ['', ''])[1]); if (s2 != null && off(s2, A.bw / B.bw)) fail(r, 'memory in words ' + (A.bw / B.bw).toFixed(3), lim); }
    const pic = V.part(r, 'test').pic, cn = (pic.match(/<b>(\d+)<\/b>/g) || []).map((q) => +q.replace(/\D/g, '')), ln = (pic.match(/inferencex\.semianalysis\.com\/compare\//g) || []).length; if (cn[0] + cn[1] !== n1 || cn[a.slug === m[0] ? 0 : 1] !== m[2]) fail(r, 'the count in the picture', cn.join(' ')); if (ln !== n1) fail(r, 'models without their page', ln);
  } else if (r.test && r.test.kind === 'models') fail(r, 'leads with models no list has');
  if (k === 'mi325x|trainium3') { const m = a.slug === 'mi325x', w = 'Published figures disagree. On paper ' + (m ? 'the MI325X has similar FP8 TFLOPS to Trainium3’s and about 1.2 times its memory bandwidth.' : 'Trainium3 has similar FP8 TFLOPS to the MI325X’s and about four fifths of its memory bandwidth.') + ' In results SemiAnalysis publishes for GLM 5.2 and 5.3, as of December 2026, each Trainium3 handled far more tokens a second.'; if (yes !== w) fail(r, 'MI325X and Trainium3', yes); if (lim !== 'The MI325X ran in FP8 and Trainium3 in FP4, with different software. Amazon submitted Trainium3’s results, from racks of 144 chips.') fail(r, 'MI325X and Trainium3, second line', lim); if (r.link !== 'About these results') fail(r, 'calls Amazon’s results a test', r.link); }
  if (k === 'b200|mi355x' && !/In results SemiAnalysis publishes, as of December 2026, the B200 was ahead on 11 of 18 models, that one included\.$/.test(yes)) fail(r, 'eleven of eighteen', yes);
  if (/may have differed/.test(txt + r.how.join(' '))) fail(r, 'may have differed', txt);
  if (SAY[k]) { const s = SAY[k], ord = s[0] === a.slug, open = ord ? s[2] : swap[s[2]] || s[2]; if (open && yes.indexOf(open + ' ') !== 0 && yes !== open) fail(r, 'should open "' + open + '"', yes); if (!new RegExp('^' + s[3].replace(/\.$/, '\\.').replace(/^\.\*/, '.*') + '$').test(lim)) fail(r, 'second line is not the expert’s', lim); if (/different software/.test(lim + r.extra.join(' ')) && /^(a100\|mi3(00|25)x)$/.test(k)) fail(r, 'says the software was different', lim); }
  if (r.test && r.test.kind === 'models') tested++;
  else if (r.test) {
    tested++; const x = r.test.v[a.id], y = r.test.v[b.id], q = r.test.kind === 'minutes' ? y / x : x / y;
    if (!r.own.yes) {
      const fx = r.test.fmt(x), fy = r.test.fmt(y), i = yes.indexOf(fx), j = yes.lastIndexOf(fy); if (i < 0 || j < 0 || (fx !== fy && i > j)) fail(r, 'the two results are not printed in order', yes);
      const m = ml && r.test.id !== 'deepseek' && !/llama33/.test(r.test.id); if (m) { const h = ml[0] === a.slug ? [ml[2], ml[3]] : [ml[3], ml[2]]; if (Math.abs(h[0] - x) > 1e-9 || Math.abs(h[1] - y) > 1e-9) fail(r, 'differs from the claims file', h + ' / ' + x + ' ' + y); }
      const want = q >= 1.12 ? /^Yes, and faster\. / : q > 1.05 ? /^Yes, and a little faster\. / : q >= 0.95 ? /^Yes, about level\. / : q > 0.88 ? /^No, but it is close\. / : /^No\. /;
      if (!want.test(yes)) fail(r, 'verdict does not match ' + q.toFixed(3), yes);
      // one calculation that points against both figures on paper needs its second line
      const p = prec(a, b), ar = p && A[p] / B[p], bw = A.bw / B.bw; if (/sum/.test(r.test.id) && (q > 1.05 ? ar <= 0.935 && bw <= 0.935 : q < 0.95 && ar >= 1.07 && bw >= 1.07) && !/On paper .* leads/.test(lim)) fail(r, 'the figures on paper point the other way and it does not say so', txt);
    }
    if (/sum/.test(r.test.id)) { if (/written|wrote/.test(yes)) fail(r, 'sums are not tokens', yes); if (!(r.test.id === 'one-sum' ? /TFLOPS in BF16 matrix multiplication/ : /TFLOPS in FP16 matrix multiplication/).test(yes)) fail(r, 'number format not named', yes); if (!(r.test.id === 'one-sum' ? /^(Yes|No)[^.]*\. In October 2026 /.test(yes) : /^(Yes|No)[^.]*\. In 2026 /.test(yes))) fail(r, 'the calculation has no date', yes); if ((WHOLE.has(k) || PUB.has(k)) && k !== 'mi325x|trainium3') fail(r, 'a single calculation stands before tests of whole models', yes); }
    if (/MLPerf/.test(yes) && !/DeepSeek-V3|Llama 2 70B|BERT|gpt-oss 120B/.test(yes)) fail(r, 'an MLPerf result without its model', yes); if (/MLPerf/.test(yes) && /wrote/.test(yes) && !/offline test/.test(yes)) fail(r, 'an MLPerf result without its kind', yes);
    if (/\bran\b/.test(lim) && r.how.some((h) => W.plain(h) === lim)) fail(r, 'said twice', lim);
    // SemiAnalysis counts words read as well as written
    if (/llama33/.test(r.test.id) && (/wrote|written/.test(yes.replace('read and written', '')) || !/handled/.test(yes))) fail(r, 'says wrote where tokens were handled', yes);
    if (/^1,024 B200/.test(V.who(r.test, a)) && !/in racks/.test(V.who(r.test, a))) fail(r, 'rack version not named');
  } else {
    if (!/No published test of both was found, as of 21 December 2026|No fair test of a whole 910C was found, as of 21 December 2026/.test(txt)) fail(r, 'does not say there is no fair test, with its date', txt);
    /* on paper: a chip that leads on every measure gets Yes, one that trails on every measure No, and a mixed pair neither */
    const p = prec(a, b), M = !A.on && !B.on && A.bw != null && B.bw != null;
    if (p && M && !SAMEBUT.has(k)) {
      // arithmetic and memory speed decide. The size of the memory never does: where it points the other way it is a clause
      const l = [A[p] / B[p], A.bw / B.bw], g = A.gb != null && B.gb != null ? A.gb / B.gb : 1, up = l.some((x) => x >= 1.07), dn = l.some((x) => x <= 0.935), v = up && !dn ? 'On paper, yes. It has ' : dn && !up ? 'On paper, no. It has ' : up ? 'It depends on the workload. On paper it has ' : 'On paper, yes, about level. It has ';
      if (yes.indexOf(v) !== 0) fail(r, 'should start ' + v, yes);
      const want = up && !dn && g <= 0.935 ? ', but less memory, ' : dn && !up && g >= 1.07 ? ', but more memory, ' : ''; if (want && !/^It depends/.test(yes) && yes.indexOf(want + nf(A.gb) + ' GB against ' + nf(B.gb) + '.') < 0) fail(r, 'the size of the memory points the other way and is not said', yes);
      const bit = { f8: 'FP8', f16: sixteen(a.slug, b.slug), f4: 'FP4' }[p]; if (yes.indexOf(bit + ' TFLOPS') < 0) fail(r, 'number format not named', yes);
      const s = said((/ has (.*?) TFLOPS/.exec(yes) || ['', ''])[1].replace(/ (?:FP|BF)?\d+(?:-bit)?$/, '')); if (s != null && off(s, l[0])) fail(r, 'FLOPS in words, ' + l[0].toFixed(3), yes);
      const z = said((/TFLOPS and (.*?)(?:, but|\.$)/.exec(yes.replace(/ than [\w’ -]+? and /, ' and ')) || ['', ''])[1]); if (z != null && off(z, l[1])) fail(r, 'memory in words, ' + l[1].toFixed(3), yes);
      if (/fewer \S+ TFLOPS/.test(yes) !== (l[0] >= 0.83 && l[0] <= 0.935)) fail(r, 'fewer', yes); if (/more \S+ TFLOPS/.test(yes) !== (l[0] >= 1.07 && l[0] <= 1.205)) fail(r, 'more', yes); if (/less memory bandwidth/.test(yes) !== (l[1] >= 0.83 && l[1] <= 0.935)) fail(r, 'less bandwidth', yes); if (/more memory bandwidth/.test(yes) !== (l[1] >= 1.07 && l[1] <= 1.205)) fail(r, 'more bandwidth', yes);
    }
  }
  /* rack figures beside server figures, and Huawei's count, are said on the arithmetic panel */
  const ar = prec(a, b) ? V.part(r, 'arithmetic').say.replace(/<[^>]+>/g, '') : '', has = (s) => a.slug === s || b.slug === s;
  if (prec(a, b)) {
    if (has('b300') && !/The B300 is rated here as sold in racks of 72/.test(ar)) fail(r, 'B300 rack figure has no note'); if (has('rubin') && !/Rubin is rated as sold in racks of 72/.test(ar)) fail(r, 'Rubin rack figure has no note');
    if (has('b200') && (has('b300') || has('rubin') || has('950dt')) && (prec(a, b) !== 'f8' || !/The B200 here is the version sold in servers of eight\. In a rack it is rated at 5,000 TFLOPS in FP8\./.test(ar))) fail(r, 'B200 server figure has no note'); if ((has('950dt') || has('950pr')) && !/Huawei’s figure adds vector units to the matrix units, and Nvidia’s does not\./.test(ar)) fail(r, 'Huawei’s count has no note'); if (has('950dt') && !/Without them the 950DT has 44 percent of an H100’s TFLOPS, in FP8 and in FP16\./.test(ar)) fail(r, '44 percent does not say in which formats');
  }
  V.parts(r).forEach((p) => {
    const h = V.panel(r, p[0]), s = h.replace(/<span class="nb">(<button[^>]*class="gl-term"[^>]*>[^<]*<\/button>[^<]*)<\/span>/g, '$1').replace(/<(button|span)[^>]*class="gl-term"[^>]*>([^<]*)<\/\1>/g, '$2').replace(/<[^>]+>/g, ' '); panels++; { const t = h.match(/data-term="[^"]+"/g) || []; if (new Set(t).size !== t.length) fail(r, 'a term marked twice in panel ' + p[0], t.join(' ')); t.forEach((q) => { if (!GL.has(q.slice(11, -1))) fail(r, 'no glossary entry', q); }); } if (/trillion|billion|sums|pieces of words|memory speed|\d-bit numbers/.test(s)) fail(r, 'a paraphrase in panel ' + p[0], (/.{0,30}(trillion|billion|sums|pieces of words|memory speed|\d-bit numbers).{0,30}/.exec(s) || [''])[0]); if (/undefined|NaN|null|\[\[/.test(s)) fail(r, 'panel ' + p[0], (/.{0,30}(undefined|NaN|null|\[\[).{0,30}/.exec(s) || [''])[0]); if (/\b(We|we|our|you|your)\b|[\u2013\u2014;]|decimal| of as much/.test(s.replace(/&\w+;/g, ''))) fail(r, 'panel words ' + p[0], (/.{0,30}(\b(We|we|our|you|your)\b|[\u2013\u2014;]|decimal| of as much).{0,20}/.exec(s) || [''])[0]);
    if (p[0] === 'arithmetic' && prec(a, b) && !/(FP8|FP16|BF16|16-bit|FP4) TFLOPS/.test(/class="d-cap">(.*?)<\/p>/.exec(h)[1].replace(/<[^>]+>/g, ''))) fail(r, 'the arithmetic picture does not name its format');
    if (p[0] === 'links') {
      if (/(MI300X|MI325X)/.test(a.s + b.s) && /8 links at 128/.test(s)) fail(r, 'eight links');
      // the links sentences name the chips they are true for, and open ends are said (lists by hand, from the expert's last look)
      const q = s.replace(/\s+/g, ' '), MESH = ['MI300X', 'MI325X', 'MI355X'], NEAR = ['TPU v7', 'TPU v6e', 'TPU v5p', 'TPU v5e', 'TPU v4'], got = (l) => [a.s, b.s].filter((x) => l.indexOf(x) >= 0);
      if (/AMD’s go to|A TPU’s links go/.test(q)) fail(r, 'names the maker for a chip');
      const m = got(MESH), z = got(NEAR); if (!!m.length !== /links go to seven other chips, one each\./.test(q) || m.some((x) => q.indexOf(x + '’s') < 0)) fail(r, 'seven other chips', q.slice(0, 300)); if (!!z.length !== /links go to the chips next to/.test(q)) fail(r, 'chips next to it', q.slice(0, 300));
      if (/open lines|not shown/.test(q)) fail(r, 'speaks of the drawing', q.slice(-300));
    }
  });
  { const NONE = ['siyuan-590', 'mtt-s5000'], KNOWN = ['wse-3-turbo', 'mtia-300', 'mtia-v2'], PALE = ['950dt', 'tpu-v5p', 'tpu-v5e'], d = [a, b].filter((c) => NONE.indexOf(c.slug) < 0), g = d.filter((c) => KNOWN.indexOf(c.slug) < 0), l = g.filter((c) => PALE.indexOf(c.slug) >= 0), w = (c) => (/^(Rubin|Jalape|Trainium|Maia|MTIA|Gaudi|Siyuan)/.test(c.s) && !c.the ? '' : c.the ? 'the ' : '') + c.s + '’s';
    const all = g.length && !l.length; const e = !d.length ? '' : ((yes === 'Published figures cannot say.' ? 'Size is not speed.' : '') + (!g.length ? '' : all ? (g.length === 1 ? ' ' + w(g[0]).replace(/^./, (q) => q.toUpperCase()) + ' size is an estimate.' : ' Sizes are estimates.') : g.length === 1 ? (l.length ? ' ' + w(g[0]).replace(/^./, (q) => q.toUpperCase()) + ' size is an estimate, and so are the parts drawn clear.' : ' In the picture, ' + w(g[0]) + ' size is an estimate.') : l.length ? ' Sizes are estimates, and so are the parts drawn clear.' : ' Sizes in the picture are estimates.')).trim();
    if (V.est(a, b) !== e) fail(r, 'the estimate line', V.est(a, b) + ' / ' + e); }
  if (!/^(by )?20[12]\d$|^not yet out$|^announced 20[12]\d$/.test(V.year(a))) fail(r, 'the year beside the name', V.year(a));
}));
if (process.env.COUNTS) fs.writeFileSync(process.env.COUNTS, JSON.stringify(counts));
counts.sort((x, y) => x[0] - y[0]);
console.log('answers ' + counts.length + ', panels ' + panels + ', from a test ' + tested + ', first words ' + JSON.stringify(yesno));
console.log('words on the first screen: arrival ' + counts.find((x) => x[1] === '950dt-and-b200')[0] + ', middle ' + counts[counts.length >> 1][0] + ', most ' + counts[counts.length - 1].join(' ') + ', over 60: ' + counts.filter((x) => x[0] > 60).length);
['[[dslab]]'].forEach(() => { if (W.src('dslab').d !== '28 November 2026' || W.src('ds').d !== '1 December 2026') problems.push('the dates of DeepSeek’s charts and service'); });
// the coordinator's example, word for word, and the LPU's own limit
const EX = W.plain(W.answer(by['910c'], by.h100).yes); if (EX !== 'On paper, no. It has about three quarters of the H100’s FP16 TFLOPS and similar memory bandwidth, but more memory, 128 GB against 80.') problems.push('910C and H100: ' + EX);
chips.forEach((c) => { if (c.slug !== 'lpu' && !c.onchip && prec(by.lpu, c)) [[by.lpu, c], [c, by.lpu]].forEach((q) => { const y = W.plain(W.answer(q[0], q[1]).yes); if (!/It holds 0\.23 GB, so a large model needs hundreds of them\.$/.test(y)) problems.push('LPU size: ' + y); }); });
console.log('pairs answered from SemiAnalysis’s models: ' + MODELS.length + ', and ' + TESTED.length + ' answered from another test that its models qualify');
console.log('problems ' + problems.length); problems.slice(0, process.argv[2] === 'print' ? 400 : 12).forEach((p) => console.log('  ' + p));
if (problems.length) process.exitCode = 1;
