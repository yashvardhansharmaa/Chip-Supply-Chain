/* The China page, from its words (data/words.md) and its figures (figs.js, figs2.js). It stops if a sentence has lost its place or its
   source, or if a designer's markup has changed. Written by import.js. */
'use strict';
const K = require('./lib.js'), F = require('./figs.js'), G = require('./figs2.js'), { fs, path, T, P, R, L, inline, plain, more, fold, name, next, marks, esc, smart, pc, DATA, docs, SRC, whenOf, gw } = K;
const PICS = path.join(__dirname, 'pictures/pic');
// every section opens the same way: a reader's question in gray, and its answer in black
// each sentence of an answer starts its own line
const lines = (html) => html.replace(/\*\*/g, '').split(/(?<=[a-z0-9]\.) (?=[A-Z])/).map((s) => `<span class="a">${s}</span>`).join(' ');
const dot1 = (h, ts) => (ts || []).reduce((t, w) => { const [g, s] = [].concat(w, w); if (!t.includes(s)) throw new Error('no ' + s); return t.replace(s, () => gw(g, s)); }, h);
const ask = (id, qs, a1, a2, ts, tq) => { T('## ' + qs, qs); return `<h2 class="two-l"><span class="q">${dot1(smart(qs), tq)}</span> ${dot1(lines(inline(T('**' + a1, a2))), ts)}</h2>`; };
const tx = (html, c) => `<div class="tx${c ? ' ' + c : ''}">${html}</div>`, folds = (html) => `<div class="tx folds">${html}</div>`;
const reason = (t, body, pic) => `<li><h3>${inline(T('**' + t + '**', t + '**')).replace(/<\/?b>/g, '').replace(/\.$/, '')}</h3><div>${body}${pic || ''}</div></li>`;
const NAV = [['models', 'Models', 'models'], ['computing-power', 'Compute', 'compute'], ['why-so-close', 'Why so close', 'why so close'], ['made-in-china', 'Made in China?', 'made in China?'], ['how-they-perform', 'How they perform', 'how they perform'], ['how-many', 'How many Huawei can ship', 'how many Huawei can ship'], ['suppliers', 'Suppliers outside China', 'suppliers outside China'], ['own-equipment', "China's own equipment", "China's own equipment"], ['next', 'What comes next', 'what comes next']];
NAV.forEach((n) => { n[1] = L(n[1]); });
const list = (c, id) => `<ol class="${c}" id="${id}" hidden>${NAV.map((n) => `<li><a href="#${n[0]}">${n[1]}</a></li>`).join('')}</ol>`;
const sec = (id, body, foot) => { const i = NAV.findIndex((n) => n[0] === id); return `<section class="s" id="${id}" data-name="${NAV[i][1]}">${body}<div class="foot">${foot ? `<div class="folds">${foot}</div>` : ''}</div></section>`; };
const S = [];

/* ---------- the opening: the light (design/v2/light). The picture part is the designer's own markup, lifted at every build, with the
   draft's words under the row of chips. The sentences and their source marks are this page's ---------- */
// the sentences come first, so that the sources are numbered in the order they are met
const say1 = inline(T("Epoch AI's average from 2023 to January 2026.", 'behind in April 2026.')), say2 = inline(T("Epoch AI's judgment, from TFLOPS on paper.", 'more than five.'));
const lift = (() => { const o = fs.readFileSync(path.join(DATA, 'opening.html'), 'utf8'), a = o.indexOf('<div class="cxo-k">'), b = o.indexOf('<nav class="cx-nav"'); let k = o.slice(a, b).trim(); if (a < 0 || b < 0 || !k.endsWith('</div>')) throw new Error('the opening has changed'); k = k.replace(/<\/div>$/, '').trim().replace(/<span class="cx-m">(?:(?!<\/span>)[\s\S])*<\/span>/g, '');
  // the designer places the words, in whatever element he likes. The build stops if one of them is not the draft's, and adds the sources
  // words the draft has changed since he drew. Once his page has them, these do nothing
  [['Parts drawn clear: maker not known.', 'Parts drawn clear: maker not confirmed.'], ['<span>Sizes are estimates.</span>', '<span>Sizes are estimates, and so is the 950DT’s layout.</span>'], ['drawn in glass because their makers are not known', 'drawn clear because their makers are not confirmed']].forEach(([a, b]) => { k = k.split(a).join(b); });
  const words = (h) => h.replace(/<[^>]+>/g, ' ').replace(/&nbsp;|\u00a0/g, ' ').replace(/\s+/g, ' ').replace(/ (?=[.,])/g, '').trim(), all = words(k), has = (want) => { if (!all.includes(want)) throw new Error('the opening does not say: ' + want); };
  has(plain(T("One Ascend 910C, Huawei's chip of 2025, taken apart.", 'maker not confirmed.'))); has(plain(T('Sizes are estimates, and so', 'layout.'))); T('"about four years"', 'about four years"'); has('about four years');
  [['Nvidia H100, late 2022'], ['Nvidia B200, late 2024'], ['Nvidia Rubin, August 2026'], ['Huawei Ascend 910C, early 2025'], ['Huawei Ascend 950DT, late 2026']].forEach(([t]) => { T(t, t); const [n, d] = t.split(', '); has(`${d} ${n}`); });
  const by = T("On paper, about half the H100's dense FP8 TFLOPS, though", 'interconnect bandwidth.'), small = ['small', 'i', 'em', 'p'].map((t) => new RegExp(`<(${t})( [^>]*)?>(?:(?!</?${t}[ >])[\\s\\S])*?about half the H100(?:(?!</${t}>)[\\s\\S])*</${t}>`).exec(k)).find((m) => m && words(m[0]) === plain(by)); has(plain(by)); if (!small) throw new Error('the sentence beside the 950DT stands in no element of its own'); k = k.replace(small[0], () => `<${small[1]}${small[2] || ''}>${inline(by)}</${small[1]}>`);
  has(plain(L('Next: models'))); { const n = (k.match(/href="#[^"]*"/g) || []).filter((h) => !/#s\d+"$/.test(h)); if (n.length !== 1) throw new Error('links in the opening: ' + n); k = k.replace(n[0], 'href="#models"'); }
  if (/[Gg]lass parts|not known/.test(k)) throw new Error('the opening still has old words'); return k; })();
S.push(`<div class="cxo" id="opening">
<div class="cxo-t"><h1>China</h1>
<div class="cxo-w"><h2>${plain(T('**The best Chinese AI models trail the best US ones by about seven months.**', 'seven months.')).replace('AI models', gw('AI model', 'AI models'))}</h2><p>${say1}</p></div>
<div class="cxo-s"><div class="cxo-w"><h2>${plain(T("**Huawei's AI chips trail Nvidia's by about four years.**", 'four years.')).replace('AI chips', gw('accelerator', 'AI chips')).replace('about four years', '<span class="cxo-y">about four years</span>')}</h2><p>${say2}</p></div>
<div class="cx-go"><a class="cx-next" href="#row-of-five">${L('Next: chips')}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M8 2.5v11M3.5 9l4.5 4.5L12.5 9"/></svg></a><button type="button" class="cx-all" aria-expanded="false" aria-controls="cxo-l">${L('All sections')}</button>${list('cxo-l', 'cxo-l')}</div></div></div>
${lift}

</div>`);
S.push(`<div class="bar" id="bar"><span class="bar-h">${NAV[0][1]}</span><button type="button" class="bar-b" aria-expanded="false" aria-controls="bar-l">${L('All sections')}<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 6l4.5 4.5L12.5 6"/></svg></button>${list('bar-l', 'bar-l')}</div>`);

/* ---------- 1. models ---------- */
const gap = F.gap();
S.push(sec('models', `${ask('models', "Are China's AI models catching up?", 'They keep pace,', 'months behind.')}
${tx(P('Since 2024 Chinese models have improved', "AI Index said in April 2026."))}
${gap.html}
${tx(P('Epoch AI, a research nonprofit', 'to January 2026.'))}`, more('other-estimates', 'other estimates of the gap', P('The Institute for Progress found about 6.5', 'in March 2026.')) + more('open-models', 'open-weight models, and a newer pair', P('Epoch AI found that from January to May 2026', 'score strictly higher.') + P('Nearly all leading Chinese models', 'the leading US ones were closed.') + P('CAISI judged in July 2026', 'of December 2025.'))));

/* ---------- 2. computing power ---------- */
S.push(sec('computing-power', `${ask('computing-power', 'Who has more AI compute?', 'US companies and institutions,', 'estimates.', 0, ['compute'])}
${F.field()}
${F.hundred()}
${tx(P("China's industry ministry publishes", "with CTS's.") + P('Chinese companies also use compute abroad.', 'without a named deal.') + P("The United States licenses sales of Nvidia's H200", 'the United States went ahead.'), 'duo tri')}`, more('amounts', 'amounts and ranges', F.amounts()) + more('chinas-count', "China's own count", P("The ministry's total was", 'September 2026.'))));

/* ---------- 3. why so close ---------- */
S.push(sec('why-so-close', `${ask('why-so-close', 'How do the models stay so close?', 'Diminishing returns to compute, algorithmic', 'and distillation.', ['algorithmic efficiency', 'distillation'])}
${tx(P('US researchers give these three reasons.', 'not settled.'))}
${F.shares()}
${tx(P("China's compute has grown every year", 'has grown faster.'))}
<ol class="rs three">${reason('Diminishing returns to compute.', P('Researchers at Epoch AI and Google DeepMind', 'the same amount of ability.'), F.stair())}
${reason('Algorithmic efficiency.', P("DeepSeek's V3 took about ten times", 'than labs with more.'))}
${reason('Distillation.', P('Developers in many countries use distillation', 'use distillation too.'))}</ol>`, more('who-accused-whom', 'who accused whom, and which models write alike', P('In September 2026 the agencies,', 'December 2026 paper says.') + P('Epoch AI found that several Chinese models', 'have not yet reviewed it.') + P('Epoch AI compared the writing of 131', 'earlier Chinese ones.')) + more('trained-on', 'what the models were trained on', P('DeepSeek trained V3', 'on Kimi K3.')) + more('limits-of-less-computing', 'the limits of less compute', P('DeepSeek said in December 2025', 'argued in 2023.'))));

/* ---------- 4. made in China. Figure 5 comes from the designer of the light ---------- */
T('Under the 910C:', 'Under the 910C:'); T('Under the 950PR:', 'Under the 950PR:');
S.push(sec('made-in-china', `${ask('made-in-china', 'Can China make an AI chip by itself?', 'Only in part:', 'with imported machines.')}
${tx(P('Of the AI compute installed in China', 'memory made there.') + P('By number of chips, Chinese designers', 'uses logic made in China.'), 'duo')}
${G.makers()}
${G.ascends(P("Huawei's leading chip of 2025.", "the 910C's packaging."), P("The cheaper of Huawei's two", 'calls the memory its own.'))}`, more('what-tsmc-and-huawei-say', 'what TSMC and Huawei say', P('Since 2020 TSMC has needed', 'for Sophgo.')) + more('smics-process', "SMIC's leading process", P("SMIC's leading process, N+3", 'Reuters reported.')) + more('chips-shipped', 'chips shipped in China', P('Nvidia supplied 55 percent', 'Hygon 3.'))));

/* ---------- 5. how they perform ---------- */
S.push(sec('how-they-perform', `${ask('how-they-perform', "How well do Huawei's chips work?", "In two hours of DeepSeek's own service", "a competitor's.", [['token', 'tokens']])}
${G.writing()}
${tx(P('DeepSeek ran one model on both kinds of chip', 'kinds of chip.') + P('SemiAnalysis tested one 950PR', "Nvidia's CUDA.") + P('Huawei makes up for weaker chips', 'with Nvidia today".'), 'duo tri')}`, more('large-systems', "Huawei's large systems", P('SemiAnalysis put CloudMatrix', 'one of up to 8,192.')) + more('bits', 'the 950DT and the H100 on paper', P('The 950DT has about half', 'the H100 does not.'))));

/* ---------- 6. how many ---------- */
{ const m = K.SER['compute-made-2026'].points.map((p) => p.y); if (m.join() !== '880000,23000000') throw new Error('made in 2026: ' + m); }
const lim = (id, n, body) => { T(`**${n}.**`, `${n}.**`); return `<li id="${id}"><div class="lim">${G.limit(id)}</div><div><h3>${n}</h3>${body}</div></li>`; };
S.push(sec('how-many', `${ask('how-many', 'How many AI chips can Huawei ship?', 'More than 1 million in 2026,', '10 million in 2028.')}
${tx(P('Huawei did not say what it counts', '1.5 million in 2026.') + P("Epoch AI's estimate includes 430,000", 'Epoch AI forecasts.'), 'duo')}
${G.huawei()}
${G.compared()}
${folds(more('ranges-by-year', 'the ranges for each year', G.ranges()))}
<h3 class="sub two-l">${lines(inline(T('**Memory, wafers and machines set the limit.', 'all three.')))}</h3>
${tx(P('In May 2019 the United States put', 'with US equipment.') + P('A US rule of 17 October 2023 says', 'abuses export controls.'), 'duo')}
<ol class="rs">${lim('memory', 'Memory', P('The most capable Ascends need', 'that use it.'))}
${lim('wafers', 'Wafers', P('For the cheaper 950PR the limit', 'in December 2020.'))}
${lim('machines', 'Machines', P('In 2019, after pressure from the United States', 'would normally be refused.'))}</ol>`, more('the-memory-cxmt-makes', 'the memory CXMT makes', P('CXMT gave HBM about 5,000', 'class it as HBM.')) + more('smics-capacity', "SMIC's capacity", P('SMIC had capacity for 26,000', 'establish their capacity.')) + more('how-many-work', 'yields', P("In early 2025 SMIC's yield", 'above 40 percent, Reuters reported.'))));

/* ---------- 7. suppliers ---------- */
S.push(sec('suppliers', `${ask('suppliers', 'What do suppliers outside China sell there?', 'Five big toolmakers sell more there', 'since fiscal 2024.')}
${G.toolmakers()}
${folds(fold('amounts-by-year', L('The amounts for each year'), G.amountsAll()))}
${tx(P('Nvidia sold $4.6 billion of its H20', 'data center chips to China.'))}`, more('all-24-firms', '24 firms that report how much of their revenue comes from China', G.all24(), 'full')));

/* ---------- 8. China's own equipment, and what its firms earn. Their Chinese names are the ones on their own filings ---------- */
const HAN = { Naura: ['revenue-chinese-20', '北方华创'], SMIC: ['revenue-chinese-x01', '中芯国际'], CXMT: ['revenue-chinese-46', '长鑫科技'], Cambricon: ['revenue-chinese-30', '寒武纪'] };
const han = (h, ns) => ns.reduce((t, n) => { const [id, zh] = HAN[n]; if (!K.LED[id].title.startsWith(zh)) throw new Error('the name on the filing of ' + n); const re = new RegExp('(^|[>\\s])' + n + '(?=[\\s,’])'); if (!re.test(t)) throw new Error('no ' + n); return t.replace(re, `$1${n} <span class="zh" lang="zh-Hans">${zh}</span>`); }, h);
S.push(sec('own-equipment', `${ask('own-equipment', 'How much of its chipmaking equipment does China make itself?', 'Between 11 and 18 percent in 2024,', 'than in lithography.')}
${tx(P('TechInsights put it at 11.3 percent,', 'in another filing.'))}
${G.machines()}
<div class="own"><h3>${inline(T("**What China's own firms earn.**", 'earn.**')).replace(/<\/?b>/g, '').replace(/\.$/, '')}</h3><div class="tx">${han(P('Naura, which makes chip tools,', 'its Ascend chips.'), ['Naura', 'SMIC', 'CXMT'])}</div></div>`, more('smic-cambricon-cxmt', 'SMIC, Cambricon and CXMT', han(P("Customers in China provided 85.6 percent of SMIC's", 'share of its revenue.'), ['Cambricon']))));

/* ---------- 9. what comes next ---------- */
S.push(sec('next', `${ask('next', 'What comes next?', "Epoch AI expects Huawei's chips", 'at least 2030.')}
${G.coming()}
${tx(P('With only Chinese-made HBM', 'through 2028.') + P('The AEI researchers projected that Huawei', 'packaging it needs.'), 'duo')}
${G.doors()}`));

/* ---------- put together ---------- */
const list_ = docs.map((d) => `<li id="s${d.n}">${smart(esc(d.pub))}. ${d.urls.length > 1 ? `${smart(esc(d.title))}: ${d.urls.map((u, i) => `<a href="${esc(u)}" target="_blank" rel="noopener">${esc(d.pubs[i])}</a>`).join(', ')}` : `<a href="${esc(d.urls[0])}" target="_blank" rel="noopener">${smart(esc(d.title))}</a>`}${d.zh ? ', in Chinese.' : /[?!]$/.test(d.title) ? '' : '.'} ${whenOf(d)}.</li>`).join('');
const data = { src: SRC.map((s) => [s.d.n - 1, s.urls.join(' ') === s.d.urls.join(' ') ? 0 : s.urls, s.at].concat(s.note ? [s.note] : [])), docs: docs.map((d) => [smart(d.pub), smart(d.title), whenOf(d), d.urls, d.urls.length > 1 ? d.pubs : 0, d.zh ? 1 : 0]), gap: gap.stops.map((s) => Object.assign({}, s, { say: K.tie(s.say).replace(/-(?=\d)/g, '-\u2060') })), copy: K.copies.map((f) => f()), gl: K.GL, bars: G.bars };
const sources = K.tieHtml(`<section class="end cx" aria-label="Sources"><details class="more" id="sources"><summary><span>${L(`All ${docs.length} sources`)}</span></summary><ol class="src-list">${list_}</ol></details></section>`);
const main = K.tieHtml(K.gloss(S.join('\n')) + '\n' + sources);
K.check(main);
module.exports = { main, data, sources: docs.length, nav: NAV };
