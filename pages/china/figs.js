/* The drawings of the page. Plain functions from numbers to HTML and SVG. Colors are CSS variables, so both themes share a drawing. */
'use strict';
const K = require('./lib.js'), path = K.path, { SER, f1, f2, f3, pc, esc, smart, day, inline, T, L, R, marks, name, plain, gw } = K;
const C30 = Math.cos(Math.PI / 6), at = (c, a, b) => [(a + b) * C30 * c, (a - b) * 0.5 * c], xy = (q) => f1(q[0]) + ' ' + f1(q[1]), poly = (p) => 'M' + p.map(xy).join('L') + 'Z';

/* ---------- tiles: one block of silicon in one light, used wherever computing power is counted ---------- */
const TH = 0.2, PAD = 0.075;
function tiles(list, c, o) { // list of [a, b]. a runs down to the right, b up to the right
  const p = (o && o.pad) || PAD, th = ((o && o.th) || TH) * c, s = { t: '', l: '', r: '' };
  list.slice().sort((q, w) => (q[0] - q[1]) - (w[0] - w[1])).forEach(([a, b]) => {
    const P = [at(c, a + p, b + p), at(c, a + 1 - p, b + p), at(c, a + 1 - p, b + 1 - p), at(c, a + p, b + 1 - p)], dn = (q) => [q[0], q[1] + th];
    s.t += poly(P); s.l += poly([P[0], P[1], dn(P[1]), dn(P[0])]); s.r += poly([P[1], P[2], dn(P[2]), dn(P[1])]);
  });
  return s;
}
const faces = (s, cls, id) => `<g${cls ? ` class="${cls}"` : ''}${id ? ` id="${id}"` : ''}><path class="tl-l" d="${s.l}"/><path class="tl-r" d="${s.r}"/><path class="tl-t" d="${s.t}"/></g>`;
const grid = (A, B, a0, b0) => { const o = []; for (let a = 0; a < A; a++) for (let b = 0; b < B; b++) o.push([a + (a0 || 0), b + (b0 || 0)]); return o; };
const ground = (c, A, B, dx, dy) => { const m = (q) => [q[0] + (dx || 0), q[1] + (dy || 0)]; return `<path class="gr" d="${poly([at(c, 0, 0), at(c, A, 0), at(c, A, B), at(c, 0, B)].map(m))}"/>`; };

/* ---------- 1. the gap, model by model ---------- */
const ms = (s) => Date.parse(s + 'T00:00:00Z'), I0 = '2024-01-01', I1 = '2027-01-01', END = '2026-12-21', Y0 = 106, Y1 = 178;
const ix = (s) => (ms(s) - ms(I0)) / (ms(I1) - ms(I0)) * 1000, iy = (v) => (1 - (v - Y0) / (Y1 - Y0)) * 1000;
const NAMES = { 'Qwen3-235B-A22B-Thinking (Jul 2025)': 'Qwen3-235B-Thinking', 'GPT-4 Turbo (Nov 2023)': 'GPT-4 Turbo of January 2024', 'GPT-4 Turbo (Apr 2024)': 'GPT-4 Turbo of April 2024' };
const short = (s) => NAMES[s] || s.replace(/\s*\([^)]*20\d\d\)$/, '');
// the expert's table (rulings-v2.md, 2). The build stops if the series ever says otherwise
const TABLE = [['GPT-4 Turbo of January 2024', 8], ['Claude 3 Opus', 7], ['GPT-4 Turbo of April 2024', 5], ['GPT-4o', 7], ['Claude 3.5 Sonnet', 6], ['o1-mini', 4], ['o1', 7], ['Claude 3.7 Sonnet', 5], ['Gemini 2.5 Pro', 6], ['o3', 9], ['o3-pro', 8], ['GPT-5', 8], ['Gemini 3 Pro', 6], ['GPT-5.2 Pro', 7], ['GPT-5.4 Pro', 8], ['GPT-5.5 Pro', 8]];
const MON = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' '), dmy = (s) => `${+s.slice(8)} ${MON[+s.slice(5, 7) - 1]} ${s.slice(0, 4)}`;
function gap() {
  const US = SER['index-us'].points, CNP = SER['index-china'].points;
  const steps = (l) => { let first = null, d = ''; l.forEach((p) => { if (p.x <= I0) { first = p; return; } if (!d) d = `M0 ${f1(iy(first.y))}`; d += `H${f1(ix(p.x))}V${f1(iy(p.y))}`; }); return d + `H${f1(ix(END))}`; };
  const stops = TABLE.map(([n, months]) => {
    const u = US.find((q) => short(q.label) === n), z = CNP.find((q) => q.y >= u.y), end = z ? z.x : END, m = Math.round((ms(end) - ms(u.x)) / 864e5 / 30.4375);
    if (m !== months) throw new Error(`${n}: ${m} months, and the expert has ${months}`);
    return { u: n, d: u.x, z: z ? short(z.label) : null, m: m, x: f1(ix(u.x)), e: f1(ix(end)), y: f1(iy(u.y)), a: dmy(u.x), b: dmy(end), say: z ? `${short(z.label)} matched ${n}.` : null };
  });
  // it rests on the newest pair, and moves only under a hand. Where no Chinese model has matched yet, the number is time so far
  T('"About 8 months so far."', 'so far."'); if (stops.filter((s) => !s.z).length !== 1 || stops[stops.length - 1].z) throw new Error('more than one US model is unmatched');
  stops[stops.length - 1].say = plain(T('GPT-5.5 Pro, of 23 April 2026', 'by 21 December.')); const at0 = stops.length - 2, rest = stops[at0]; T('At rest: "About 8 months."', 'months.'); if (rest.m !== 8 || rest.say !== plain(T('Kimi K3.1 Pro matched GPT-5.4 Pro.', 'GPT-5.4 Pro.'))) throw new Error('figure 1 at rest: ' + rest.say);
  // the scale: a tick for every month, a name for every third, the year in January's place. A name gives way to the two dates of the pair,
  // which the script also sees to (wide: 1 percent is about 9.5 px, on a phone about 3.9 px)
  const months = [2024, 2025, 2026].flatMap((y) => MON.map((n, i) => ({ y, n, i, x: ix(`${y}-${String(i + 1).padStart(2, '0')}-01`) })));
  const ticks = `<svg viewBox="0 0 1000 10" preserveAspectRatio="none"><path d="${months.map((q) => `M${f1(q.x)} 0V${q.i ? (q.i % 3 ? 4 : 7) : 10}`).join('')}"/></svg>`;
  const hid = (x, half) => [rest.x, rest.e].some((q) => Math.abs(q - x) < half);
  const scale = ticks + months.filter((q) => q.i % 3 === 0).map((q) => { const c = [q.i ? 'mo' : 'yr', q.i === 3 || q.i === 9 ? 'q' : '', !q.i && q.y === 2024 ? 'first' : '', hid(q.x, 72) ? 'off' : '', hid(q.x, 150) ? 'offp' : ''].filter(Boolean).join(' '); return `<span class="${c}" style="left:${pc(q.x / 10)}">${q.i ? q.n : q.y}</span>`; }).join('') + `<b class="gap-d0" style="left:${pc(rest.x / 10)}">${rest.a}</b><b class="gap-d1" style="left:${pc(rest.e / 10)}">${rest.b}</b>`;
  const html = `<figure class="gap" id="figure-1" aria-labelledby="fig-n-1">${name(1, inline(T('The gap, model by model.', 'model.')).replace(/\.$/, ''), plain(T('The best Chinese AI models trail the best US ones', 'seven months.')) + ' ' + plain(T("Epoch AI's average from 2023 to January 2026.", '2026.')), 'capabilities-01')}
<div class="gap-t"><p class="gap-b1">${L('About')} <b class="gap-m"><span>${rest.m}</span></b> ${L('months')}<span class="gap-f" hidden> ${L('so far')}</span></p><p class="gap-s" aria-live="polite">${rest.say.replace(/-(?=\d)/g, '-\u2060')}</p><p class="gap-a">${inline(T("Epoch AI's average, 2023 to January 2026: seven months.", 'seven months.'))}</p></div>
<div class="gap-w"><div class="gap-p">
<svg viewBox="0 0 1000 1000" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="gap-g" x1="0" y1="0" x2="0" y2="1"><stop class="ga" offset="0"/><stop class="gb" offset="1"/></linearGradient></defs>
<rect class="gap-c" x="${rest.x}" y="${rest.y}" width="${f1(rest.e - rest.x)}" height="${f1(1000 - rest.y)}" fill="url(#gap-g)"/><path class="gap-w1" d="M${rest.e} ${rest.y}V1000"/><path class="gap-l" d="${steps(US)}"/><path class="gap-l" d="${steps(CNP)}"/><path class="gap-v" d="M${rest.x} ${rest.y}V1000"/><path class="gap-b" d="M${rest.x} ${rest.y}H${rest.e}"/></svg>
<p class="gap-n us" style="top:${pc(iy(US[US.length - 1].y) / 10)}">${L('Best US model')}</p><p class="gap-n cn" style="left:${pc(ix('2024-06-05') / 10)};top:${pc(iy(122.8) / 10)}">${L('Best Chinese model')}</p></div>
<p class="gap-y" aria-hidden="true">${scale}</p><span class="gap-h" style="left:${pc(rest.x / 10)}" aria-hidden="true"><svg viewBox="0 0 44 44"><path d="M17 15l-7 7 7 7M27 15l7 7-7 7"/></svg></span>
<input class="gap-i" type="range" min="0" max="${stops.length - 1}" step="1" value="${at0}" aria-label="US model" aria-valuetext="${esc('About ' + rest.m + ' months. ' + rest.say + ' ' + rest.a + ' to ' + rest.b + '.')}"></div>
<p class="under">${inline(T("Counted from Epoch AI's scores", 'scored as high.'))}</p></figure>`;
  return { html, stops };
}

/* ---------- 2. two flags cut from equal tiles, 1,200 and 150, exactly 8 to 1. China's is 2 to 3 as its law has it, the US flag 25 to 48 for 10 to 19. Rendered (data/flags.json says where the labels stand) ---------- */
function field() {
  const W = K.json(path.join(K.DATA, 'flags.json')); if (W.n.us !== 8 * W.n.cn) throw new Error('the flags are not 8 to 1');
  const pic = (c, d) => `<img class="${c}" src="img/flags${d}.webp" srcset="img/flags${d}-1x.webp 1080w, img/flags${d}.webp 2160w" sizes="(max-width: 1000px) 96vw, 1080px" width="1080" height="640" alt="" loading="lazy" decoding="async">`, pos = (q) => `left:${q[0]}%;top:${q[1]}%`;
  return `<figure class="fld" id="figure-2" aria-labelledby="fig-n-2">${name(2, inline(T('AI compute owned or rented, end of 2026, projected.', 'projected.')).replace(/\.$/, ''), 'At the end of 2026 US companies and institutions will own or rent about 8 times as much AI compute as Chinese ones, wherever the chips are, the Center for Technology & Statecraft (CTS) estimates. Range 5.2 to 12.1.', 'compute-07')}
<div class="fld-t"><p class="side">${inline(T('Wherever the chips are.', 'Estimated by CTS.'))}</p></div>
<div class="fld-w" role="img" aria-label="The flags of the United States and China, cut from equal tiles. The US flag has 8 times as many.">${pic('lt', '')}${pic('dk', '-d')}
<p class="fld-l" style="${pos(W.us)}">${L('US companies and institutions')}</p><p class="fld-l cn" style="${pos(W.cn)}">${L('Chinese companies and institutions')}</p></div></figure>`;
}

/* ---------- 3. a hundred tiles ---------- */
function hundred() {
  const n = [38, 19, 23, 18, 2], lift = [0, 0.5, 1.5, 2, 3.15], sum = n.reduce((a, b) => a + b); if (sum !== 100) throw new Error('not a hundred');
  { const o = SER['china-compute-origin'].points.map((p) => p.y), all = o.reduce((a, b) => a + b), want = [o[4], o[3], o[2], o[1], o[0]].map((v) => Math.round(v / all * 100)); if (want.join() !== n.join()) throw new Error('shares: ' + want); }
  const c = 40, set = []; let s = 0;
  n.forEach((k, g) => { const l = []; for (let i = 0; i < k; i++, s++) l.push([g === 4 ? 4 + (s % 10) - 8 : s % 10, 9 - Math.floor(s / 10) - lift[g]]); set.push(l); });
  const T0 = at(c, 0, 10)[1] - 14, LX = at(c, 0, -2.3)[0], W = 1312, H = 612, ox = 40 - LX, big = { X: 900, y: [], w: W, h: H };
  const ends = set.map((l) => { const front = Math.max(...l.map((p) => p[0])), rows = l.filter((p) => p[0] === front).map((p) => p[1]), e = at(c, front + 1, (Math.max(...rows) + Math.min(...rows)) / 2 + 0.5); return [e[0] + ox, e[1] - T0 + 4]; });
  const ys = []; ends.forEach((e, i) => ys.push(i ? Math.max(e[1] + 10, ys[i - 1] + (i === 1 ? 88 : i === 4 ? 100 : 68)) : Math.max(e[1] - 6, 60)));
  const lead = ends.map((e, i) => { const x = e[0] + 9, d = ys[i] - e[1]; return `M${f1(x)} ${f1(e[1])}L${f1(x + Math.abs(d) * 1.732)} ${f1(ys[i])}H${big.X - 16}`; });
  const txt = [[inline(T('Brought in without the export license US rules require.', 'require.')), inline(T('Range 20 to 55.', 'publishes a count.'))], [inline(T('"Imported within US rules"', 'US rules').slice(1)), ''], [inline(T('"Logic made abroad"', 'made abroad').slice(1)).replace(/^Logic/, gw('logic chip', 'Logic')), ''], [inline(T('"Logic made in China, memory imported"', 'imported').slice(1)), ''], [inline(T('Logic and memory made in China. Mostly', 'China.')), inline(T('Mostly the Ascend 950PR', 'who makes the memory.'))]].map(([a, b]) => [a.replace(/\.$/, ''), b]);
  const grp = (p, a, b, k, cls) => `<p class="hun-g ${cls}" style="--x:${pc((at(c, p[0], p[1])[0] + ox) / W * 100)};--y:${pc((at(c, p[0], p[1])[1] - T0) / H * 100)}">${a}<b>${L(b)}</b></p>`;
  const all = [].concat(...set).flatMap(([a, b]) => [at(c, a, b), at(c, a + 1, b), at(c, a + 1, b + 1), at(c, a, b + 1)]), mx = all.map((p) => p[0] + ox), my = all.map((p) => p[1] - T0), mb = [Math.min(...mx), Math.min(...my), Math.max(...mx) - Math.min(...mx), Math.max(...my) + TH * c - Math.min(...my)];
  const hd = (a, b) => `<li class="hun-d">${a}, ${b}</li>`;
  T('Designed in the United States, 57', '57'); T('Designed in China, 43', '43');
  const say = 'AI compute in China by origin, end of 2026: 57 percent designed in the United States and 43 percent designed in China. About 2 percent has both logic and memory made in China. Projected by the Center for Technology & Statecraft (CTS), a Washington group that argues for tighter US export controls.';
  return `<figure class="hun" id="figure-3" aria-labelledby="fig-n-3">${name(3, inline(T('AI compute in China by origin, percent, end of 2026, projected', 'by CTS.')).replace(/\.$/, '') + marks('compute-10, compute-11'), say, 'compute-10')}
<div class="hun-w" style="--ar:${W}/${H}"><svg class="hun-s" viewBox="0 0 ${W} ${H}" role="img" aria-label="A hundred tiles: 38, 19, 23, 18 and 2."><g class="sh" id="hun-g"><path class="gr" d="${set.map((l) => poly([at(c, Math.min(...l.map((p) => p[0])), Math.min(...l.map((p) => p[1]))), at(c, Math.max(...l.map((p) => p[0])) + 1, Math.min(...l.map((p) => p[1]))), at(c, Math.max(...l.map((p) => p[0])) + 1, Math.max(...l.map((p) => p[1])) + 1), at(c, Math.min(...l.map((p) => p[0])), Math.max(...l.map((p) => p[1])) + 1)].map((q) => [q[0] + ox, q[1] - T0 + 26]))).join('')}"/></g>
${lead.map((d) => `<path class="ld" d="${d}"/>`).join('')}<g id="hun-t" transform="translate(${f1(ox)} ${f1(-T0)})">${set.map((l, g) => faces(tiles(l, c), 'h' + g)).join('')}</g></svg>
<svg class="hun-m" viewBox="${mb.map(f1).join(' ')}" aria-hidden="true"><use href="#hun-g"/><use href="#hun-t"/></svg>
${grp([0, 7], 'Designed in the United States', '57', 0, 'a')}${grp([0, 1], 'Designed in China', '43', 0, 'b')}
<ol class="hun-l">${txt.map(([a, b], i) => `${i === 0 ? hd('Designed in the United States', '57') : i === 2 ? hd('Designed in China', '43') : ''}<li style="--y:${pc(ys[i] / H * 100)}"><b>${n[i]}</b><span>${a}${b ? `<small>${b}</small>` : ''}</span><svg class="hun-k" viewBox="0 -11 38 27" aria-hidden="true">${faces(tiles([[0, 0]], 22, { pad: 0, th: 0.24 }), 'h' + i)}</svg></li>`).join('')}</ol></div></figure>`;
}

/* the amounts, one step deeper: today's table */
const fmt = (v) => String(v).replace(/\B(?=(\d{3})+$)/g, ',');
function amounts() {
  const p = SER['china-compute-origin'].points, rows = [[p[4], 'US chips brought in without the export license US rules require'], [p[3], 'US chips, imported within US rules'], [p[2], 'Chinese-designed chips, logic made abroad'], [p[1], 'Chinese-designed chips, logic made in China, memory imported'], [p[0], 'Chinese-designed chips, logic and memory made in China'], [{ y: 670000, low: 340000, high: 1040000 }, 'Rented or owned by Chinese companies, in data centers abroad']];
  return `<p class="under tb-h">${inline(T("8-bit compute, in B300 equivalents.", 'about 2.5 H100s.'))}</p><div class="tb tb-a"><table><thead><tr><th></th><th>${L('CTS estimate')}</th><th>${L('80 percent range')}</th></tr></thead><tbody>${rows.map(([q, n]) => `<tr><th>${L(n)}</th><td>${fmt(q.y)}</td><td>${fmt(q.low)} to ${fmt(q.high)}</td></tr>`).join('')}</tbody></table></div>`;
}

/* ---------- 4. three slabs at one scale. One tile is the computing power of 10,000 of Nvidia's B300 ---------- */
function shares() {
  const c = 7.3, S = [[15, 14, [5, 5], 1, 26], [30, 24, [10, 7], 0, 70], [50, 42, [15, 10], 0, 150]], lab = [['12 percent', 'End of 2024'], ['10 percent', 'End of 2025'], ['7 percent', 'End of 2026, projected']], th = 0.45 * c, W = 1312;
  const g = S.map(([A, B, q, one, n], i) => {
    if (q[0] * q[1] + one !== n) throw new Error('dark tiles');
    const w = (A + B) * C30 * c, top = at(c, 0, B)[1], h = (A + B) * 0.5 * c + th, e = (a, b) => at(c, a, b), dn = (p) => [p[0], p[1] + th], quad = (a0, a1, b0, b1) => poly([e(a0, b0), e(a1, b0), e(a1, b1), e(a0, b1)]), line = (p, r) => `M${xy(p)}L${xy(r)}`; let gl = '', gd = '', sl = '';
    for (let a = 1; a < A; a++) gl += line(e(a, 0), e(a, B)); for (let b = 1; b < B; b++) gl += line(e(0, b), e(A, b));
    for (let a = 0; a <= q[0]; a++) gd += line(e(A - a, 0), e(A - a, q[1])); for (let b = 0; b <= q[1]; b++) gd += line(e(A - q[0], b), e(A, b));
    for (let a = 1; a < A; a++) sl += line(e(a, 0), dn(e(a, 0))); for (let b = 1; b < B; b++) sl += line(e(A, b), dn(e(A, b)));
    const dk = quad(A - q[0], A, 0, q[1]) + (one ? quad(A - q[0] - 1, A - q[0], 0, 1) : ''), dl = A - q[0] - one, front = e(A, 0)[0] / w * 100;
    return `<li style="--w:${pc(w / W * 100)};--x:${pc(front)}"><svg viewBox="0 ${f1(top)} ${f1(w)} ${f1(h)}" aria-hidden="true"><path class="gr" d="${poly([e(0, 0), e(A, 0), e(A, B), e(0, B)].map((p) => [p[0], p[1] + 12]))}"/><path class="w-l" d="${poly([e(0, 0), e(dl, 0), dn(e(dl, 0)), dn(e(0, 0))])}"/><path class="k-l" d="${poly([e(dl, 0), e(A, 0), dn(e(A, 0)), dn(e(dl, 0))])}"/><path class="k-r" d="${poly([e(A, 0), e(A, q[1]), dn(e(A, q[1])), dn(e(A, 0))])}"/><path class="w-r" d="${poly([e(A, q[1]), e(A, B), dn(e(A, B)), dn(e(A, q[1]))])}"/><path class="w-t" d="${quad(0, A, 0, B)}"/><path class="gt" d="${gl}${sl}"/><path class="k-t" d="${dk}"/><path class="gt k" d="${gd}"/></svg><p><b>${L(lab[i][0])}</b><span>${L(lab[i][1])}</span></p></li>`;
  }).join('');
  T('Three slabs, end of 2024', 'under the last.');
  return `<figure class="shr" id="figure-4" aria-labelledby="fig-n-4">${name(4, inline(T("Share of the world's AI compute in place in China, CTS estimates.", 'estimates.')).replace(/\.$/, '') + marks('compute-03, compute-04'), "Share of the world's AI compute in place in China, CTS estimates: 12 percent at the end of 2024, 10 percent at the end of 2025 and a projected 7 percent at the end of 2026.", 'compute-04')}
<div class="shr-w"><p class="shr-s">${inline(T('Since 2024 the best Chinese models', 'CTS says.'))}</p><ol>${g}</ol></div></figure>`;
}
/* ---------- beside the first reason: ten times the tiles, one equal step up. Three levels, two rises, and no ground ---------- */
function stair() {
  const c = 8.4, A = 12, H = 27, B0 = 5, st = [[0, 4, grid(1, 1, 5.5, 1.5)], [4, 10, grid(5, 2, 3.5, 6)], [10, 22, grid(10, 10, 1, 11)]], P = (a, b, z) => { const q = at(c, a, b); return [q[0], q[1] - z]; }; let o = '', t = '';
  if (st.map((s) => s[2].length).join() !== '1,10,100') throw new Error('one, ten, a hundred');
  st.slice().reverse().forEach(([b0, b1, l], k) => { const i = 2 - k, z = i * H, z0 = i ? z - H : -B0; o += `<path class="st-r" d="${poly([P(A, b0, z), P(A, b1, z), P(A, b1, -B0), P(A, b0, -B0)])}"/><path class="st-l" d="${poly([P(0, b0, z), P(A, b0, z), P(A, b0, z0), P(0, b0, z0)])}"/><path class="st-t" d="${poly([P(0, b0, z), P(A, b0, z), P(A, b1, z), P(0, b1, z)])}"/>`; t += `<g transform="translate(0 ${f1(-z - TH * c)})">${faces(tiles(l, c), 'h0')}</g>`; });
  const x1 = at(c, A, 22)[0], y0 = at(c, 0, 22)[1] - 2 * H - TH * c - 2, y1 = at(c, A, 0)[1] + B0 + 2;
  return `<svg class="stair" viewBox="0 ${f1(y0)} ${f1(x1)} ${f1(y1 - y0)}" role="img" aria-label="1, 10 and 100 tiles of computing power. Each tenfold increase raises ability by about the same step."><defs><linearGradient id="st-g" gradientUnits="userSpaceOnUse" x1="0" y1="${f1(at(c, A, 11)[1] - 1.3 * H)}" x2="${f1(0.577 * 60)}" y2="${f1(at(c, A, 11)[1] - 1.3 * H + 60)}"><stop class="sg0" offset="0"/><stop class="sg1" offset="1"/></linearGradient></defs>${o}${t}</svg>`;
}
module.exports = { stair, TH, gap, field, hundred, amounts, shares, tiles, faces, grid, at, poly, ground, fmt, xy };
