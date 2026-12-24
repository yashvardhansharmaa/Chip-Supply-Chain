/* The first screen: twenty-one parts down, each with its drawing, and the countries where firms are based across. It took the place of the dies
   by country on 23 December 2026, after the owner asked for a screen that shows the suppliers themselves. A first version stood each drawing
   beside its leading firm: three readers of five took Nvidia's chip for a European one, since the drawings ran into the next column.
     1. A part is here because it goes into an AI chip, its memory, its package, its rack, or a machine that makes those.
     2. The first firm of a row leads, by the row's own source. Its share, year and measure are that source's, and nothing is rounded here.
     3. wine: a published source puts more than 65 percent with one firm (the line the site draws for a chokepoint).
     4. The others are the source's next firms. Machine makers under 5 percent are left out, so an empty cell does not mean that no firm there makes the part. Firms based in China, for example, took 6.2 percent of world sales of chip testers in 2025. A firm the source gives no share for has none.
     5. A share that is not of a market stands in plain words, with no line and no red (packaging counts chips that use a method, and
        Ibiden's is of new generations, at launch).
   A row: id of the part, name, what it does, drawing, what the share measures, sources, firms.
   A firm: [firm, share as printed, number for the line (negative: the source gives words, and the end of the line is soft), words after it].
   qa/scripts/suppliers-agree.js, check 13, holds the numbers against records.js and CSET's table. */
'use strict';
const C = 'Share of world sales, 2025';
exports.ROWS = [['The chip', [
  ['ai-chips', 'AI chip design', 'the chips AI runs on', 'package', 'Share, by computing power, of the AI chips sold or shipped in the second quarter of 2026. An estimate. Microsoft’s and Meta’s own chips are not counted, so each share is slightly high. Broadcom, which develops Google’s chips with it, is not counted as a designer', ['EPD', 'm:advanced-packaging:0'], [['Nvidia', '63%', 63, 'of AI computing power shipped'], ['Google', '25%'], ['Annapurna Labs', '5%'], ['AMD', '4%'], ['HiSilicon', '3%']]],
  ['leading-edge-chips', 'Fabrication', 'makes the chips others design', 'design', 'Leading-edge AI chips, whoever designed them, 2026. Samsung is another foundry Nvidia uses. Intel makes chips of the 2 nm class too. Epoch AI says SMIC makes the logic of Huawei’s Ascend 950PR', ['EPO', 'c:Samsung Foundry:Nvidia', 'i18', 'XMC'], [['TSMC', 'nearly all', -98, 'leading-edge AI chips'], ['Intel Foundry'], ['Samsung Foundry'], ['SMIC']]],
  ['hbm', 'High-bandwidth memory (HBM)', 'feeds the chip its data', 'hbm', 'Share of world sales, first quarter of 2026. For all of 2025 SK hynix had 63.2 percent, Samsung 19.3 and Micron 17.4. CXMT of China had no share in the count. It began mass production of HBM3E in November 2026, Morgan Stanley said, according to Reuters', ['idc', 'REUC'], [['SK hynix', '56.4%', 56.4, 'in early 2026'], ['Micron Technology', '23.1%'], ['Samsung Memory', '20.5%'], ['CXMT']]],
  ['advanced-packaging', 'Packaging', 'joins chip and memory', 'pack', 'Virtually all high-end AI chips use CoWoS, TSMC’s method, Epoch AI says. That is not a share of a market. ASE and Amkor have done some of the work. Intel sells a rival method, EMIB, which some Google and Amazon chips are adopting, SemiAnalysis said in March 2026. JCET and Tongfu of China do advanced packaging too', ['m:advanced-packaging:0', 'm:advanced-packaging:2'], [['TSMC', 'CoWoS', 0, 'is its method, and the main one for AI chips'], ['ASE Technology Holding'], ['Amkor Technology'], ['Intel Foundry'], ['JCET Group'], ['Tongfu Microelectronics']]],
  ['package-substrates', 'Package substrates', 'the board under the chip', 'flip', 'Ibiden’s usual share of a new generation at launch, for substrates that go under an interposer, by its own account, May 2026. It says that is close to 100 percent, and may decline by 20 to 30 percent after about three to six months. It is not a share of all package substrates. Nvidia names Ibiden, Unimicron and Samsung Electro-Mechanics as its suppliers', ['IBQ0', 'c:Unimicron:Nvidia'], [['Ibiden', 'the main supplier', 0, 'of each new generation at launch, it says'], ['Shinko Electric Industries'], ['Unimicron'], ['Samsung Electro-Mechanics'], ['AT&S']]],
  ['build-up-film', 'Build-up film', 'insulates the substrate’s wiring', 'layers', 'Share of the film’s market since its launch, by its own account, June 2026', ['aji'], [['Ajinomoto', 'over 95%', -96, 'it says']]],
  ['chip-design-software', 'Design software', 'lays out and checks a chip', 'die', 'Share of world sales of chip design software, emulation hardware, simulation software and the silicon IP that design software firms sell, 2025. Arm’s silicon IP is not counted. Synopsys includes part of Ansys’s sales for the year. Siemens EDA is run from the United States and owned by Siemens of Germany', ['semieda'], [['Synopsys', '44%', 44], ['Cadence Design Systems', '30%'], ['Siemens EDA', '13%']]]]],
['The machines', [
  ['euv-scanners', 'EUV scanners', 'print the finest layers', 'euv-scanner', C, ['x:N20'], [['ASML', '100%', 100]]],
  ['immersion-scanners', 'Immersion scanners', 'print the next finest layers', 'duv', C, ['x:N22'], [['ASML', '99.3%', 99.3]]],
  ['euv-mirrors', 'EUV mirrors', 'guide the scanner’s light', 'euv-mirror', 'Lenses, mirrors and other critical optics for ASML, the only maker of EUV scanners. ASML, annual report 2025', ['asml68'], [['Carl Zeiss SMT', 'ASML’s only mirror supplier', 100]]],
  ['coating-tracks', 'Coater/developers', 'coat and develop the wafer', 'track', 'Share of world sales, 2025, by the firm’s own calculation from Gartner data', ['TL28'], [['Tokyo Electron', '91%', 91]]],
  ['etching-machines', 'Dry etch tools', 'cut patterns with plasma', 'chamber', C, ['x:N103'], [['Lam Research', '41.1%', 41.1], ['Tokyo Electron', '23.4%'], ['Applied Materials', '17.4%'], ['AMEC', '6.3%'], ['Naura Technology', '5.9%']]],
  ['sputtering-machines', 'PVD tools', 'lay metal from a target like this', 'target', C, ['x:N42'], [['Applied Materials', '82.4%', 82.4], ['Naura Technology', '14.7%']]],
  ['inspection-machines', 'Defect inspection tools', 'find flaws on wafers', 'scan', C, ['x:N67'], [['KLA', '85.9%', 85.9]]],
  ['dicing-and-grinding-machines', 'Saws and grinders', 'thin and cut the wafer', 'saw', C, ['x:N71'], [['Disco Corporation', '87%', 87], ['Tokyo Seimitsu (Accretech)', '8.1%']]],
  ['chip-testers', 'Chip testers', 'check every chip', 'atester', C, ['x:N120'], [['Advantest', '62.7%', 62.7], ['Teradyne', '21.8%']]]]],
['The materials', [
  ['silicon-wafers', 'Silicon wafers', 'what chips are built on', 'boule', 'Share of capacity for 300 mm wafers, end of 2024. An estimate by Eswin, a Chinese wafer maker, with the five largest firms counted as at the end of 2023. It puts GlobalWafers, Siltronic and SK Siltron at about 29 percent together, and prints about 10 percent for each of the first two', ['ESW4'], [['Shin-Etsu Chemical', '22.24%', 22.24, 'of capacity'], ['SUMCO', '20.31%'], ['GlobalWafers', 'about 10%'], ['Siltronic', 'about 10%'], ['SK Siltron'], ['Eswin Material', '6.87%'], ['@Zhonghuan Advanced', '6.77%', 0, 'CN'], ['National Silicon Industry Group', '6.29%']]],
  ['photoresist', 'Photoresist', 'the coating light prints in', 'drum', 'Share of world shipments by quantity, 2025, by the firm’s own count from Fuji Chimera data. Firms based in Japan took 78 percent of world sales in 2023, by Fuji Keizai’s count', ['TOKS', 'm:photoresist:0'], [['Tokyo Ohka Kogyo', '26.1%', 26.1, 'of shipments'], ['JSR Corporation'], ['Qnity Electronics'], ['Dongjin Semichem']]],
  ['euv-mask-blanks', 'EUV mask blanks', 'become the masks for EUV', 'blank', 'Read from a chart without numbers in Hoya’s 2026 report, its own estimate for the year to March 2026', ['hoya'], [['Hoya', 'about four-fifths', -80, 'by its own chart'], ['AGC Inc.']]]]],
['The system', [
  ['optical-transceivers', 'Optical transceivers', 'link racks with light', 'optic', 'Share of world sales of data center optics of 400G and faster, 2025. China Insights Consultancy, in Innolight’s own prospectus', ['INNO'], [['Innolight Technology', '28.1%', 28.1, 'of 400G and faster'], ['Eoptolink Technology'], ['Coherent Corp']]],
  ['ai-servers', 'AI servers', 'hold the chips in racks', 'rack', 'Foxconn’s chairman called it the world’s largest AI server provider in March 2026', ['m:ai-servers:0'], [['Hon Hai Precision', 'the largest', 0, 'it says'], ['Quanta Computer'], ['Dell Technologies'], ['Lenovo']]]]]];
// where "Open the source" lands, since some of these pages are long: the source's own words beside a row's leading share, or its line in CSET's table as GitHub shows it.
// A page number does that for a PDF. Each kind was opened with a real click on 23 December 2026, apart from the HBM prospectus, whose words were read in a saved copy. A browser cannot go to words in a plain data file
const CSV = exports.CSV = 'https://github.com/georgetown-cset/eto-chip-explorer/blob/9b726243705f806ee9154d0aea2a01af39aad884/data/provision.csv#L';
exports.AT = { 'ai-chips': 'held the largest share of AI chip supply', 'leading-edge-chips': 'Nearly all leading-edge AI chips are fabricated by a single company', hbm: 'Global HBM Market Shares by Revenue', 'advanced-packaging': 'used for virtually all high-end AI accelerators', 'chip-design-software': 'Sizing, Share, and Structure', 'euv-scanners': CSV + 45, 'immersion-scanners': CSV + 48, 'etching-machines': CSV + 504, 'sputtering-machines': CSV + 85, 'inspection-machines': CSV + 422, 'dicing-and-grinding-machines': CSV + 231, 'chip-testers': CSV + 68, 'photoresist': 'based on actual shipment quantity', 'euv-mask-blanks': 'HOYA holds an exceptionally high market share', 'ai-servers': 'largest AI server provider' };
const COL = [['US'], ['EU'], ['JP'], ['TW'], ['KR'], ['CN']], EU = ['NL', 'DE', 'AT'];
// a name as this screen prints it, where the firm's short one is not what readers know it by here
const SAY = { 'Annapurna Labs': 'Amazon', HiSilicon: 'Huawei', 'Eswin Material': 'Eswin', 'National Silicon Industry Group': 'NSIG', 'Tokyo Ohka Kogyo': 'TOK', 'Tongfu Microelectronics': 'Tongfu', 'Qnity Electronics': 'Qnity', 'Dongjin Semichem': 'Dongjin' };
// where a part's name leads, when the part's own screen is about something wider than the row
const TO = { 'leading-edge-chips': 'c:TW' };
exports.AREA = 13200;
/* the pictures are small ones, under a name ending in -f. qa/scripts/suppliers-pictures.py makes them, and writes their sizes to field.json */
const SZ = require('./field.json');
exports.size = (im) => { const [w, h] = SZ[im], a = w / h; let x = Math.sqrt(exports.AREA * a); x = Math.min(x, 140, 114 * a); return [Math.round(x), Math.round(x / a)]; };
exports.html = (D, NAME, SLUG, esc, no, refs) => {
  const key = (f) => { const k = D.F[f] ? f : Object.keys(D.F).find((x) => D.F[x].sh === f); if (!k) no('the first screen: no such firm', f); return k; };
  const col = (c) => (EU.includes(c) ? 'EU' : c), hf = (f) => '#' + SLUG['f:' + key(f)], say = (f) => (f[0] === '@' ? f.slice(1) : SAY[f] || D.F[key(f)].sh), land = (f) => (f[0][0] === '@' ? f[3] : D.F[key(f[0])].c); // '@Name' is a firm the source names that has no page here
  const seen = {}, meas = [];
  const row = ([id, t, w, im, basis, src, fs]) => {
    if (!D.P[id]) no('the first screen: no such part', id); if (!SZ[im]) no('run qa/scripts/suppliers-pictures.py: no small picture for', im);
    const ids = src.flatMap((k) => refs([k])).flatMap((r) => r[0]).filter((x, i, l) => l.indexOf(x) === i); if (!ids.length) no('the first screen: no source', id);
    meas.push([t, basis, ids, exports.AT[id]]);
    const by = {}; fs.forEach((f) => { const c = land(f), k = col(c); if (!COL.some((q) => q[0] === k)) no('the first screen: no column for', f[0] + ', ' + c); (by[k] = by[k] || []).push([f, c]); });
    const lead = fs[0], lc = col(D.F[key(lead[0])].c), over = (n) => Math.abs(n) > 65;
    const [pw, ph] = exports.size(im);
    const img = ['', '-d'].map((d) => `<img class="${d ? 'dk' : 'lt'}" src="img/${im}-f${d}.webp" width="${pw}" height="${ph}" alt="" decoding="async"${d || Object.keys(seen).length > 4 ? ' loading="lazy"' : ''}>`).join(''); seen[id] = 1;
    const other = ([f]) => `<li>${f[0][0] === '@' ? esc(say(f[0])) : `<a href="${hf(f[0])}">${esc(say(f[0]))}</a>`}${f[1] ? `${/ /.test(f[1]) ? ' ' : '\u00a0'}<span>${esc(f[1])}</span>` : ''}</li>`;
    const cell = (k) => { const l = by[k], own = k === lc, rest = own ? l.slice(1) : l, cs = [...new Set(l.map((x) => x[1]))]; if (cs.length > 1) no('the first screen: two countries in one cell', id);
      const wine = over(lead[2] || 0), bar = own && lead[2] ? `<span class="sf-b${lead[2] < 0 ? ' soft' : ''}" aria-hidden="true"><i style="width:${Math.abs(lead[2])}%"></i></span>` : '';
      const head = own ? `<a class="sf-n" href="${hf(lead[0])}">${esc(say(lead[0]))}</a><button type="button" class="sf-s${lead[2] ? '' : ' sf-q'}" data-s="${ids.join(',')}" data-m="${esc(basis)}."${exports.AT[id] ? ` data-w="${esc(exports.AT[id])}"` : ''} aria-haspopup="dialog"><b>${esc(lead[1])}</b>${lead[3] ? ' ' + esc(lead[3]) : ''}<span class="vh">: what it measures, and its source</span></button>${bar}` : '';
      return `<div class="sf-c${own ? ' sf-l' + (wine ? ' sf-w' : '') : ''}" data-c="${k}"><div class="sf-t"><p class="sf-k${k === 'EU' ? ' sf-eu' : ''}"><a href="#${SLUG['c:' + cs[0]]}">${esc(NAME[cs[0]])}</a></p>${head}${rest.length ? `<ul>${rest.map(other).join('')}</ul>` : ''}</div></div>`; };
    const to = '#' + (TO[id] ? SLUG[TO[id]] : id); return `<div class="sf-r" data-p="${id}"><a class="sf-i" href="${to}" tabindex="-1" aria-hidden="true" style="--w:${pw}px">${img}</a><h3><a href="${to}">${esc(t)}</a><span>${esc(w)}</span></h3>${COL.filter((q) => by[q[0]]).map((q) => cell(q[0])).join('')}</div>`;
  };
  const body = exports.ROWS.map(([g, rs]) => `<section class="sf-g"><h2>${esc(g)}</h2>${rs.map(row).join('')}</section>`).join('');
  const head = `<div class="sf-h">${COL.map(([c]) => (c === 'EU' ? '<button type="button" data-c="EU">Europe</button>' : `<a href="#${SLUG['c:' + c]}" data-c="${c}">${esc(NAME[c])}</a>`)).join('')}</div>`;
  const goes = (u, w) => (!w || /#/.test(u) ? u : /^https:/.test(w) ? w : u + '#:~:text=' + encodeURIComponent(w).replace(/-/g, '%2D'));
  const link = (i, n, w) => { const s = D.S[i]; return `<a href="${esc(goes(s[3], !n && w))}" target="_blank" rel="noopener">${esc(s[1])}${s[2] ? ', ' + esc(s[2]) : ''}</a>`; };
  const fold = `<details class="sf-m"><summary>What each share measures</summary><p>Not every maker is shown. Machine makers under 5 percent are left out.</p><table><thead><tr><th scope="col">Part</th><th scope="col">Share</th><th scope="col">Source</th></tr></thead><tbody>${meas.map(([t, b, ids, w]) => `<tr><th scope="row">${esc(t)}</th><td>${esc(b)}.</td><td>${ids.map((i, n) => link(i, n, w)).join('<br>')}</td></tr>`).join('')}</tbody></table></details>`;
  return `<div class="sf-f">${head}${body}</div>${fold}`;
};
