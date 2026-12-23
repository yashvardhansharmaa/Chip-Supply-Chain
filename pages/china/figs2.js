/* Figures 5 to 10, and the dated list. Figure 5 and the thirty machines are the designers' own markup, lifted at every build. */
'use strict';
const K = require('./lib.js'), F = require('./figs.js'), { MD, fs, path, SITE, DATA, SER, json, f1, f2, f3, pc, esc, smart, MONTH, T, P, L, R, inline, marks, name, plain, fold, gw } = K, { at, xy, poly, TH } = F;
const SIZE = json(path.join(DATA, 'sizes.json'));
const dot = (s) => s.replace(/\.(<\/|$)/, '$1').replace(/\.$/, '');
// a small drawing in its two themes, cut to its edges. Its soft shadow hangs outside
const img = (n, cls) => { const [w, h] = SIZE[n], Q = 30, st = `left:${pc(-Q / w * 100)};top:${pc(-Q / h * 100)};width:${pc((w + 2 * Q) / w * 100)};height:${pc((h + 2 * Q) / h * 100)}`; return `<span class="im${cls ? ' ' + cls : ''}" style="--w:${w};--h:${h}"><img class="lt" src="img/${n}.webp" style="${st}" alt="" loading="lazy" draggable="false"><img class="dk" src="img/${n}-d.webp" style="${st}" alt="" loading="lazy" draggable="false"></span>`; };

// the three drawings beside memory, wafers and machines. The light's own, from Suppliers, as soon as they may be used (light.py). Their captions are the expert's
const SOFT = json(path.join(DATA, 'light.json')), CAP = { memory: 'A stack of high-bandwidth memory, cut open and drawn about eleven times too tall.', machines: "An immersion machine's lens, drawn after a published design by Zeiss, of Germany. The circle shows the light crossing the water to the wafer." };
const limit = (id) => { const w = SOFT[id]; if (!w) return img({ memory: 'memory', wafers: 'wafer', machines: 'scanner' }[id]); const one = (c, d) => `<img class="${c}" src="img/l-${id}${d}.webp" width="${w[0]}" height="${w[1]}" alt="" loading="lazy" decoding="async">`; return `<figure class="soft s-${id}">${one('lt', '')}${one('dk', '-d')}${CAP[id] ? `<figcaption>${L(CAP[id])}</figcaption>` : ''}</figure>`; };

/* ---------- 5. two Ascends in the light of the opening ---------- */
function ascends(wa, wb) {
  const o = fs.readFileSync(path.join(DATA, 'opening.html'), 'utf8'), i = o.indexOf('<div class="tw-c" data-c="a">'), j = Math.min(...['<p class="fs tw-z">', '</figure>'].map((e) => o.indexOf(e, i)).filter((n) => n > 0)), s = o.slice(i, j); if (i < 0 || j < 0) throw new Error('figure 5 has changed');
  const cells = s.split('<div class="tw-c" data-c="').slice(1).map((c) => { const a = c.indexOf('<div class="tw-d">'); return c.slice(a).trim().replace(/<\/div>\s*$/, ''); }); if (cells.length !== 2) throw new Error('two chips');
  const pic = cells.map((c) => c.replace(/<span class="cx-m">(?:(?!<\/span>)[\s\S])*<\/span>/g, '').replace(/<img /g, '<img onerror="this.style.visibility=\'hidden\'" ')); // the text under each chip carries the sources
  // the labels: the part first, then where it was made. The designer's own words stand if they are the draft's. Older ones are put right here
  T('No line under it. On the 910C:', 'On the 910C:'); T('On the 950PR:', 'On the 950PR:');
  [[0, 'l1', 'Logic and memory', 'Made outside mainland China, Epoch AI says'], [0, 'l2', 'Base and packaging', 'Maker not confirmed'], [1, 'l1', 'Logic', 'SMIC, Epoch AI says'], [1, 'l2', 'Memory and other parts', 'Maker not stated by Huawei']].forEach(([k, l, a, b]) => { T(`"${a}. ${b}`, b); const re = new RegExp(`<p class="tw-l ${l}"([^>]*)>[\\s\\S]*?<\\/p>`), m = re.exec(pic[k]); if (!m) throw new Error('a label of figure 5: ' + a); if (m[0].replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim() !== `${a} ${b}`) pic[k] = pic[k].replace(re, (_, at) => `<p class="tw-l ${l}"${at}><b>${a}</b><span>${b}</span></p>`); });
  const [na, nb] = plain(T('One 910C, taken apart. The 950PR', 'and a photograph.')).split('. ').map((t) => t.replace(/\.$/, ''));
  // the sign that they turn: figure 1's handle, small. It stands in a theme only when every view of both chips is there in that theme
  const whole = (d) => { const p = path.join(__dirname, 'pictures/pic/as', d); return fs.existsSync(p) && fs.readdirSync(p).filter((x) => /webp$/.test(x)).length === 28; }, turns = ['l', 'd'].filter((t) => whole('a' + t) && whole('b' + t)).join(' ');
  if (turns) pic[0] = pic[0].replace(/<\/div>\s*$/, '').concat('<button type="button" class="tw-h" aria-label="Turn both chips"><svg viewBox="0 0 44 44" aria-hidden="true"><path d="M17 15l-7 7 7 7M27 15l7 7-7 7"/></svg></button></div>');
  // how the 910C's parts lie is said once his corrected picture is there: the first one had the memory beside the dies
  const laid = require('crypto').createHash('md5').update(fs.readFileSync(path.join(__dirname, 'pictures/pic/as/al/13.webp'))).digest('hex') === 'f26e757727ddaad57e168ebe7e5675e4' ? (console.log('figure 5 still shows the old arrangement of the 910C'), '') : ' In the 910C two wide dies lie side by side, each with two stacks of memory above it and two below.';
  const cell = (k, nm, p, w) => `<div class="tw-c" data-c="${k}"><p class="tw-n"><b>${nm}</b></p>${p}<div class="tw-w">${w}</div></div>`;
  return `<figure class="tw as" id="figure-5" data-dir="pic/as/"${turns ? ` data-turns="${turns}" tabindex="0"` : ' role="group"'} aria-label="${esc(smart("Two Huawei Ascend chips taken apart. In one 910C that was opened, the logic and memory were made outside mainland China, Epoch AI says. In the 950PR, drawn from Huawei's diagram and a photograph, SMIC makes the logic, Epoch AI says. The makers of the parts drawn clear are not confirmed." + laid + (turns ? ' The arrow keys turn both.' : '')))}">${name(5, dot(R('Two Ascends.')), "One Ascend 910C that was taken apart had logic and memory made outside mainland China, Epoch AI says.", 'memory-packaging-39')}
${cell('a', na, pic[0], wa)}${cell('b', nb, pic[1], wb)}</figure>`;
}

/* ---------- 6. the same text, written by two chips at once. One word drawn is 100 tokens ---------- */
function writing() {
  const A = 7409, B = 17840, N = Math.ceil(B / 100), w = []; let s = 7; const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647; for (let i = 0; i < 12; i++) rnd();
  for (let i = 0; i < N; i++) w.push(Math.round(7 + 27 * Math.pow(rnd(), 1.5)));
  const text = (n) => { const k = Math.floor(n / 100), part = n / 100 - k; const l = w.slice(0, k + 1).map((x, i) => (i < k ? x : Math.round(x * part))); if (l[k] < 6) { const r = l.pop(); l[k - 1] += r; } return l.map((x, i) => `<i style="--i:${i};width:${x}px"></i>`).join(''); }; // a last piece too short to be seen as a word lengthens the word before it
  const t = T('Huawei Ascend 950DT, 7,409.', '7,409.').replace(/\.$/, '').split(', '), u = T("A competitor's chip, 17,840.", '17,840.').replace(/\.$/, '').split(', ');
  const side = (nm, v, n) => `<div class="wr-c"><p class="wr-n">${smart(nm)}<b>${v}</b></p><p class="wr-t" style="--n:${f2(n / 100)}" aria-hidden="true">${text(n)}</p></div>`;
  return `<figure class="wr" id="figure-6" aria-labelledby="fig-n-6">${name(6, dot(inline(T('Tokens a second from each chip writing answers, for all its users together, 1 December 2026.', '2026.'))), plain(T("**In two hours of DeepSeek's own service", "a competitor's.")) + ' Tokens a second: 7,409 against 17,840.', 'perf-70')}
<div class="wr-w">${side(t[0], t[1], A)}${side(u[0], u[1], B)}</div><p class="under">${inline(T("DeepSeek did not name the competitor's chip.", 'of late 2024.'))}</p></figure>`;
}

/* ---------- the four main makers, one for each step, with no figure number (23 December 2026) ---------- */
const MAKERS = [['Huawei', '华为', 'pic/as/bl/13.webp', 'pic/as/bd/13.webp', 'Designs chips.', 'AI chips too.', 'as'], ['SMIC', '中芯国际', 'img/wafer.webp', 'img/wafer-d.webp', 'Makes logic.', 'able to import.', 'wa'], ['CXMT', '长鑫存储', 'img/memory.webp', 'img/memory-d.webp', 'Makes memory.', 'in its 950PR.', 'me'], ['SJ Semiconductor', '盛合晶微', 'img/m-pack.webp', 'img/m-pack-d.webp', 'Does 2.5D packaging.', 'its largest customer.', 'pk']];
function makers() {
  T('A row of four makers,', 'no figure number:');
  return `<h3 class="sub mk-h">${R('Leading Chinese firms at four steps')}</h3><ol class="mk">${MAKERS.map(([n, zh, l, d, a, b, k]) => { T(`**${n}.**`, `${n}.**`); const [job, ...rest] = T(a, b).split(/(?<=\.) (?=[A-Z])/); return `<li class="mk-${k}"><span class="mk-p" aria-hidden="true"><img class="lt" src="${l}" alt="" loading="lazy" decoding="async"><img class="dk" src="${d}" alt="" loading="lazy" decoding="async"></span><p class="mk-j">${inline(job).replace(/\.$/, '')}</p><h3>${n} <span class="zh" lang="zh-Hans">${zh}</span></h3><p class="mk-t">${inline(rest.join(' '))}</p></li>`; }).join('')}</ol>`;
}

/* ---------- 7 and 8. what is forecast. Two figures, one under the other: side by side, readers compared bars of two different units (23 December 2026).
   Plain boxes, so that the words keep their size on a phone. Every bar is one published number ---------- */
const HUA = [['Epoch AI', 'ascend-51', [[2025, [0.8]], [2026, [1.5]]]], ['AEI', 'out-02', [[2026, [1.35]], [2027, [1.1, 2.1, 3.2]], [2028, [3.3, 6.7, 10]]]]], CNM = [[2026, 0.3], [2027, 1.1], [2028, 1.6], [2029, 5.4], [2030, 19]], USD = [17, 47, 76, 108, 150], SCEN = ['25%', '50%', '75%'];
const RANGE = [[2026, '0.31', '0.17 to 0.48', '17', ''], [2027, '1.1', '0.6 to 1.6', '47', '42 to 52'], [2028, '1.6', '0.8 to 3', '76', '66 to 89'], [2029, '5.4', '2.8 to 9.9', '108', '87 to 147'], [2030, '19', '9 to 37', '150', '100 to 240']];
const tall = (v, top) => `${f2(v / top * 100)}%`, says = (t) => { if (!MD.includes(t)) throw new Error('figures 7 and 8: ' + t); };
function huawei() {
  HUA.forEach(([by, , ys]) => { says(`"${by}", ${ys[0][0]}: ${ys[0][1][0]}.`); ys.forEach(([y, v]) => says(`${y}: ${v.length > 1 ? `${v[0]}, ${v[1]} and ${v[2]}` : v[0]}.`)); }); T('"Epoch AI", 2025', '2026: 1.5.'); T('"AEI", 2026', '6.7 and 10.'); T('Under each bar of 2027', 'China gets".'); T('Beside it: Two researchers', 'Two researchers');
  const year = ([y, v]) => `<li class="${v.length > 1 ? 'tri' : 'uno'}">${v.map((n, i) => `<div class="ob"><b>${n}</b><i style="height:${tall(n, 10)}"></i>${v.length > 1 ? `<small>${SCEN[i]}</small>` : ''}</div>`).join('')}<span>${y}</span></li>`;
  return `<figure class="out" id="figure-7" aria-labelledby="fig-n-7">${name(7, dot(inline(T("Huawei's AI chips a year, in millions, estimated and forecast.", 'and forecast.'))), 'Huawei made about 0.8 million AI chips in 2025, Epoch AI estimates, and it forecast about 1.5 million for 2026. The American Enterprise Institute projects 1.1 to 3.2 million in 2027 and 3.3 to 10 million in 2028, if China gets 25 to 75 percent of the memory and packaging it needs.', 'ascend-51', 'From Epoch AI and the American Enterprise Institute.')}
<div class="out-w"><p class="out-t">${inline(T('Two researchers at the American Enterprise Institute (AEI)', 'ecosystem in 2028.'))}</p><div class="hua">${HUA.map(([by, src, ys]) => `<div class="hg" style="--n:${ys.reduce((q, [, v]) => q + (v.length > 1 ? 2.7 : 1), 0)}"><ol class="oc">${ys.map(year).join('')}</ol><p class="hua-b">${L(by)}${marks(src)}${by === 'AEI' ? `<span class="by">${L('by share of the memory and packaging China gets')}</span>` : ''}</p></div>`).join('')}</div></div></figure>`;
}
function compared() {
  T('"Compute in US-designed chips" 2026', '2030: 150.'); T('"Compute in chips with logic made in China" 2026', '2030: 19.'); CNM.forEach(([y, v], i) => { says(`${y}: ${v}.`); says(`${y}: ${USD[i]}.`); }); T("Beside it: CTS's forecast", "CTS's forecast");
  const two = ([y, v], i) => `<li><div class="ob us"><b>${USD[i]}</b><i style="height:${tall(USD[i], 150)}"></i></div><div class="ob"><b>${v}</b><i style="height:${tall(v, 150)}"></i></div><span>${y}</span></li>`;
  return `<figure class="out" id="figure-8" aria-labelledby="fig-n-8">${name(8, dot(inline(T('Compute sold worldwide each year, in millions', 'Nvidia B300 equivalents.'))), 'US-designed AI chips sold in 2026 add up to the compute of 17 million Nvidia B300 chips, and chips with logic made in China to 0.3 million, CTS forecasts. For 2030 it forecasts 150 million and 19 million.', 'out-03')}
<div class="out-w"><div class="out-t"><p class="out-k"><span class="us">${L('Compute in US-designed chips')}</span><span class="cn">${L('Compute in chips with logic made in China')}</span></p><p>${inline(T("CTS's forecast assumes", 'percent in 2030.'))}</p></div><ol class="oc pair">${CNM.map(two).join('')}</ol></div></figure>`;
}
function ranges() {
  T('A table of the values above', 'their ranges.'); const c = (v, r) => `<td>${v}</td><td>${r || '–'}</td>`;
  return `<p class="under tb-h">${inline(T('8-bit compute sold each year,', '80 percent range.'))}</p><div class="tb"><table><thead><tr><th></th><th>${L('Logic made in China')}</th><th>${L('Range')}</th><th>${L('US-designed')}</th><th>${L('Range')}</th></tr></thead><tbody>${RANGE.map(([y, a, b, d, e]) => `<tr><th>${y}</th>${c(a, b)}${c(d, e)}</tr>`).join('')}</tbody></table></div>${P('By memory bandwidth the gap is narrower,', '19 and 39 times.')}`;
}

/* ---------- 9. five makers of tools, and the 24 firms (data/exposure.json; how a firm counts China, its peak and its address: build/exposure.js) ---------- */
const EXF = require('../../build/exposure.js');
const LANDS = { US: 'United States', NL: 'Netherlands', JP: 'Japan', IL: 'Israel', KR: 'South Korea', TW: 'Taiwan' }, EXP = json(path.join(SITE, 'data/exposure.json')), FIRMS = []; EXP.forEach((r) => { let f = FIRMS.find((x) => x.n === r.firm); if (!f) FIRMS.push(f = { n: r.firm, cat: r.category, at: LANDS[r.country], r: [] }); f.r.push(r); });
const CATS = ['Lithography', 'Metrology and inspection', 'Deposition and etch', 'Advanced packaging and OSAT', 'Test', 'Photomasks', 'Chemicals and gases', 'Foundry', 'Memory', 'AI accelerator vendors', 'Design and EDA']; FIRMS.sort((a, b) => CATS.indexOf(a.cat) - CATS.indexOf(b.cat));
const CATW = { 'Advanced packaging and OSAT': 'Advanced packaging', 'AI accelerator vendors': 'AI chip designers', 'Design and EDA': 'Chip design and EDA' };
if (FIRMS.length !== 24) throw new Error('data/exposure.json has ' + FIRMS.length + ' firms, and the words of the China page and the address #all-24-firms (src/preroute.js) say 24');
FIRMS.forEach((f) => { f.breaks = EXF.breaksOf(f.r); f.peak = EXF.peakOf(f.r); f.note = (f.r.find((r) => r.panelNote) || {}).panelNote || ''; });
const share = (r) => EXF.shareText(r).replace('%', ''), mon = (ym) => MONTH[+ym.slice(5) - 1].slice(0, 3) + ' ' + ym.slice(0, 4), monL = (ym) => MONTH[+ym.slice(5) - 1] + ' ' + ym.slice(0, 4);
// what a figure's card says under its amounts: how the filing counts China, and the row's note (or the firm's own, on what its share measures). Left out: that the
// share is computed, which stands under the table, a note on an amount the card does not print, a label the card's own title gives, and the Korean line a note quotes (it is in the download)
const basis = (r) => r.basis.replace(/ (Share computed from|The share is taken directly from)[\s\S]*$/, '');
const noteOf = (f, r) => (r.chinaRevenue == null ? '' : r.note || f.note).split(/(?<=\.)\s+(?=[A-Z])/).map((s) => s.replace(/백만원/g, ' million won')).filter((s) => !/[ㄱ-힣]|labels the year ended/.test(s)).join(' ').replace(/(\d)m\b/g, '$1 million').replace(/(\d)bn\b/g, '$1 billion').replace(/(\d)%/g, '$1 percent');
const bars = [], place = {}, bar = (f, r) => { const k = f.n + r.fyEnd; if (place[k] == null) place[k] = bars.push([f.n, r.fyEnd, share(r), r.chinaRevenue, r.totalRevenue, r.currency, smart(basis(r)), r.source, smart(noteOf(f, r))]) - 1; return place[k]; };
const FIVE = [['ASML', 'Netherlands', 'Lithography machines'], ['Applied Materials', 'United States', 'Deposition and etch tools'], ['Lam Research', 'United States', 'Deposition and etch tools'], ['KLA', 'United States', 'Inspection and metrology tools'], ['Tokyo Electron', 'Japan', 'Deposition and etch tools']];
const sum1 = (r) => { const b = r.chinaRevenue / 1000; return r.currency === 'JPY million' ? '¥' + F.fmt(Math.round(b)) : (r.currency === 'EUR million' ? '€' : '$') + b.toFixed(1); }, money = (r) => sum1(r) + ' billion';
function toolmakers() {
  T('For each: name, country', 'behind one plus sign.'); const YEARS = [2023, 2024, 2025, 2026], five = FIVE.map(([n, c, w]) => ({ f: FIRMS.find((x) => x.n === n), c, w }));
  const row = ({ f, c, w }) => { const last = f.r[f.r.length - 1]; return `<li><div class="sup-n"><h3>${f.n}</h3><p>${L(c)}</p><p class="mu">${L(w)}</p></div><p class="sup-s"><b>${money(last)}</b><span>${L('Year to ' + monL(last.fyEnd))}</span></p><div class="sup-b">${YEARS.map((y) => { const r = f.r.find((q) => q.fiscalYear === 'FY' + y); return r ? `<a href="${esc(r.source)}" target="_blank" rel="noopener" data-b="${bar(f, r)}"${r === last ? ' class="last"' : ''} style="--r:${f3(r.chinaShare / 44.4)}" aria-label="${esc(f.n)}, year to ${monL(r.fyEnd)}: ${share(r)} percent"><b>${share(r)}%</b><i></i><span>${mon(r.fyEnd)}</span></a>` : '<span class="none"></span>'; }).join('')}</div></li>`; };
  return `<figure class="sup" id="figure-9" aria-labelledby="fig-n-9">${name(9, dot(inline(T("Five makers of chipmaking tools: sales in China, and China's share of revenue.", 'share of revenue.'))), "China's share of revenue at five big makers of chipmaking tools was 27.1 to 34.1 percent in their latest fiscal years, against 36.1 to 44.4 percent in fiscal 2024.", 'revenue-foreign-lead', 'From the annual reports and results of ASML, Applied Materials, Lam Research, KLA and Tokyo Electron.')}
<p class="sup-h" aria-hidden="true"><span></span><span>${L('Sales in China')}</span><span>${L("China's share of revenue")}</span></p><ol>${five.map(row).join('')}</ol></figure>`;
}
function amountsAll() {
  const Y = [2026, 2025, 2024, 2023]; return `<div class="tb"><table><thead><tr><th>${L('Sales in China, billions, by fiscal year')}</th>${Y.map((y) => `<th>${y}</th>`).join('')}</tr></thead><tbody>${FIVE.map(([n]) => { const f = FIRMS.find((x) => x.n === n); return `<tr><th>${n}</th>${Y.map((y) => { const r = f.r.find((q) => q.fiscalYear === 'FY' + y); return `<td>${r ? `<a href="${esc(r.source)}" target="_blank" rel="noopener" data-b="${bar(f, r)}">${sum1(r)}</a>` : ''}</td>`; }).join('')}</tr>`; }).join('')}</tbody></table></div>`;
}
const ms = (s) => Date.parse(s + 'T00:00:00Z'), lastDay = (ym) => { const [y, m] = ym.split('-').map(Number); return new Date(Date.UTC(y, m, 1)).toISOString().slice(0, 10); };
function all24() {
  const SPAN = 6, TOP = 60, one = (f) => { const last = f.r[f.r.length - 1], near = f.r.length > 1 && f.r[f.r.length - 2] === f.peak, x0 = ms(lastDay(f.r[0].fyEnd)) - 365.25 * 864e5, X = (d) => (ms(d) - x0) / (SPAN * 365.25 * 864e5) * 100; let h = '', yr = '';
    f.r.forEach((r, i) => { const l = i / SPAN * 100, a = r === f.peak, z = r === last; if (f.breaks.includes(i)) h += `<i class="sh-b" style="left:${pc(l)}"></i>`; h += `<a class="sh-a${a || z ? ' hi' : ''}" href="${esc(r.source)}" target="_blank" rel="noopener" data-b="${bar(f, r)}" style="left:${pc(l)};width:${pc(100 / SPAN)};--h:${pc(r.chinaShare / TOP * 100)}" aria-label="${esc(f.n)}, year to ${monL(r.fyEnd)}: ${share(r)} percent">${a || z ? `<b${a && f.breaks.includes(i) ? ' class="nr"' : near ? (a ? ' class="nl"' : ' class="nr"') : z && i && f.r[i - 1].chinaShare > r.chinaShare && !a ? ' class="nr"' : ''}>${share(r)}%</b>` : ''}</a>`; if (!i || z) yr += `<span style="left:${pc(l + 50 / SPAN)}">${r.fiscalYear.replace('FY', '')}</span>`; });
    const ln = ['2022-10-07', '2023-10-17', '2024-12-02'].map(X).filter((v) => v > 0).map((v) => `<i class="sh-r" style="left:${pc(v)}"></i>`).join('');
    return `<div class="sh" id="ex-${EXF.slug(f.n)}" tabindex="-1"><p class="sh-n">${esc(f.n === 'BE Semiconductor Industries' ? 'Besi' : f.n)}</p><p class="sh-c"><b>${L(f.at)}</b>${L(f.n === 'SCREEN Holdings' ? 'Wafer cleaning' : CATW[f.cat] || f.cat)}</p><div class="sh-p">${h}${ln}</div><p class="sh-y">${yr}</p>${f.breaks.map((i) => `<p class="sh-x">${L('Counts China differently from fiscal ' + f.r[i].fiscalYear.slice(2))}</p>`).join('')}</div>`; };
  const Y = [2026, 2025, 2024, 2023, 2022, 2021], BY = { ship: 'Ship-to location', bill: 'Billing location', hq: 'Customer headquarters', seats: 'License seats', use: 'Place of use', own: 'Location of its own units', customer: 'Customer location' };
  const by = (f) => [0].concat(f.breaks).map((i, k, l) => BY[EXF.basisOf(f.r[i])] + (l.length > 1 ? (k ? ' from ' + f.r[i].fiscalYear.slice(2) : ' to ' + f.r[l[k + 1] - 1].fiscalYear.slice(2)) : '')).join(', ').replace(/, [A-Z]/g, (m) => m.toLowerCase());
  return `<p class="under wide">${L("China's share of each firm's whole revenue, by fiscal year. The ticks under the bars are the US export rules of October 2022, October 2023 and December 2024.")}</p><div class="sh-g">${FIRMS.map(one).join('')}</div>
<div class="tb sh-x-t"><table><thead><tr><th>${L('Percent, by fiscal year')}</th><th class="sh-by">${L('Counts China by')}</th>${Y.map((y) => `<th>${y}</th>`).join('')}</tr></thead><tbody>${FIRMS.map((f) => `<tr><th>${esc(f.n)}<small>${f.at}</small></th><td class="sh-by">${L(by(f))}</td>${Y.map((y) => { const r = f.r.find((q) => q.fiscalYear === 'FY' + y); return `<td>${r ? share(r) : ''}</td>`; }).join('')}</tr>`).join('')}</tbody></table></div>
<p class="under">${L("Each share is computed from the amounts the firm filed, except Nova's, filed only as a rounded percentage. Fiscal years are named for the year in which they end. Some other firms, such as Lasertec, AGC and Axcelis, give no figure for China.")}</p>
<p class="under">${L('Download as')} <a href="${CSV}" download>CSV</a> ${L('or')} <a href="../data/exposure.json" download="${CSV.replace('csv', 'json')}">JSON</a></p>`;
}
// the download: every row and field of data/exposure.json, with the notes in full
const CSV = 'china-share-of-revenue.csv', FIELDS = ['firm', 'ticker', 'country', 'category', 'fiscalYear', 'fyEnd', 'chinaRevenue', 'totalRevenue', 'currency', 'chinaShare', 'basis', 'note', 'panelNote', 'source'];
const csv = () => { EXP.forEach((r) => Object.keys(r).forEach((k) => { if (!FIELDS.includes(k)) throw new Error('data/exposure.json has a field the download leaves out: ' + k); })); return '\ufeff' + [FIELDS].concat(EXP.map((r) => FIELDS.map((k) => (r[k] == null ? '' : String(r[k]))))).map((l) => l.map((v) => (/[",\n]/.test(v) ? '"' + v.replace(/"/g, '""') + '"' : v)).join(',')).join('\n') + '\n'; };

/* ---------- 8. thirty machines (design/v2/object): lifted, with this page's name line and source ---------- */
function machines() {
  const o = fs.readFileSync(path.join(DATA, 'machines.html'), 'utf8'), i = o.indexOf('<ol>', o.indexOf('<figure class="mt"')), j = o.indexOf('</ol>', i) + 5, ol = o.slice(i, j); if (i < 0) throw new Error('the machines have changed');
  // each row: its share and what the tool does are the designer's, and must be the draft's. The makers' names come after
  const ROWS = [['Etching', 'etch', '"Etching, 30 to 40 percent.', 'AMEC and Naura.', 'tools-materials-04, 16'], ['Deposition', 'deposition', '"Deposition, 25 to 30 percent.', 'Naura and Piotech.', 'tools-materials-09'], ['Lithography', 'lithography', '"Lithography, less than 1 percent.', 'Shanghai Micro Electronics.', 'tools-materials-21']], parts = ol.split('</li>'); if (parts.length !== 4) throw new Error('three rows'); T('Ten small machines of each kind:', 'kind:');
  const dotted = parts.map((li, i) => { if (!ROWS[i]) return li; const [w, g, a, b, ids] = ROWS[i], [, share, who] = /^(.*?percent)\. (Chinese makers.*)$/.exec(plain(T(a, b)).replace(/^[“"]|[”"]$/g, '')), bare = li.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '), h3 = (/<h3>([\s\S]*?)<\/h3>/.exec(li) || [])[1] || ''; if (h3.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() !== share) throw new Error('machine row: ' + bare.slice(0, 120)); const p = /<\/h3>\s*<p([^>]*)>([\s\S]*?)<\/p>/.exec(li); if (!p) throw new Error('machine words: ' + li.slice(0, 200)); return li.replace(p[0], `</h3><p${p[1]}><span class="mt-w">${who.replace(/\.$/, '')}${marks(ids)}</span></p>`).replace(`<h3>${w}`, '<h3>' + (g ? gw(g, w) : w)); }).join('</li>');
  return `<figure class="mt" id="figure-10" aria-labelledby="fig-n-10">${name(10, dot(inline(T('Chinese-made share of the tools sold in China, 2024.', '2024.'))), 'Chinese-made share of the tools sold in China, 2024: etching, 30 to 40 percent, deposition, 25 to 30 percent, lithography, less than 1 percent. Frost & Sullivan\'s estimate.', 'tools-materials-x02')}
${dotted}
<p class="under">${inline(T("Frost & Sullivan's estimate, in a filing", 'parts maker.'))}</p></figure>`;
}

/* ---------- what is not made yet, in line. A dated list, without a figure number ---------- */
function coming() {
  const e = (a, b) => `<p>${inline(T(a, b).replace(/^"/, '').replace(/"(?=\s*\[|$)/, ''))}</p>`;
  const rows = [['2027', e('Huawei plans a new chip', 'Reuters reported.')], ['2028', e('"Huawei plans the Ascend 970."', '970.') + e("The government's goal is working chips", 'more realistic.')], ['2029', e('"Huawei plans the Ascend 980."', '980.')], ['Mid-2030s', e('A commercially viable Chinese immersion scanner', 'fit for advanced chips.'), 'n-duv'], ['Second half of the 2030s', e('China is unlikely to sell EUV machines', 'CTS estimates.'), 'n-euv']];
  T('What does not exist yet is drawn', 'no wafer.'); T(', a dated list without a figure number.', 'number.'); rows.forEach(([y]) => T(`- ${y}:`, `${y}:`));
  return `<div class="cm-f" id="plans"><p class="fig-n"><b>${inline(T('Plans, reported goals and forecasts', 'forecasts'))}</b></p><ol>${rows.map(([y, t, im]) => `<li><h3>${y}</h3><div>${t}</div>${im ? `<p class="cm-i" aria-hidden="true">${img(im, im)}</p>` : ''}</li>`).join('')}</ol></div>`;
}
function doors() { // the link that ends the site's chapters (build/build.js chapterDoor), twice: two chips from the opening's row, and one of the chapters' own plates
  T('Two ways on:', 'on:'); const d = (a, to, where, pl) => `<a class="pn next" href="${to}"><span class="label">${where}</span><span class="t">${smart(T(`"${a}" (${where})`, `${where})`).split('" (')[0].replace(/^"/, ''))}</span><span class="go">${L('Continue reading')}<span class="circ" aria-hidden="true">→</span></span><span class="ex${pl ? '' : ' two-c'}">${['', '-dark'].filter((k) => pl || !k || SOFT.doorDark).map((k) => `<img class="${k ? 'dk' : 'lt'}" src="${pl ? `../media/plate-${pl}-door${k}.webp` : `img/door-chips${k ? '-d' : ''}.webp`}" width="${pl ? 258 : SOFT.door[0]}" height="${pl ? 171 : SOFT.door[1]}" alt="" loading="lazy" decoding="async">`).join('')}</span></a>`;
  [['geopolitics']].forEach(([p]) => ['', '-dark'].forEach((k) => { if (!fs.existsSync(path.join(SITE, `build/assets/plates/${p}-door${k}.webp`))) throw new Error('no plate ' + p + k); }));
  return `<nav class="ways" aria-label="${L('Two ways on')}">${d("Compare Huawei's chips with Nvidia's", '../chips/#950dt-and-b200', 'AI Chips', '')}${d('The US rules, by date', '../#/controls', 'Export Controls', 'geopolitics')}</nav>`;
}
module.exports = { makers, huawei, compared, ranges, limit, img, ascends, writing, toolmakers, amountsAll, all24, machines, coming, doors, bars, files: () => ({ [CSV]: csv() }) };
