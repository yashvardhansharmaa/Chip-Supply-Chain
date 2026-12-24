/* the page itself: the first screen, and three lists behind their own addresses. Everything here is in the HTML that arrives */
'use strict';
const fs = require('fs');
module.exports = (B) => {
  const { data: D, esc, refs, segs, NAME, THE, SLUG } = B, V = require('./client/view.js')(D);
  const FIELD = require('./field.js'), field = FIELD.html(D, NAME, SLUG, esc, B.no, refs), hc = (c) => '#' + SLUG['c:' + c], hp = (p) => '#' + p, hf = (f) => '#' + SLUG['f:' + f];
  const LENS = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
  const say = (t) => V.seg(segs(t), 1); V.fresh(); // the numbers of the sources start anew on each of the three lists
  const cs = Object.keys(D.C).sort((a, b) => (NAME[a] < NAME[b] ? -1 : 1)), back = '<p class="back"><a href="#">Suppliers</a></p>';

  // the search box stands at the top right of the first screen and of the full list
  const find = (id) => `<form class="find" role="search"><label class="vh" for="${id}">Search the suppliers</label><div class="bx">${LENS}<input id="${id}" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" role="combobox" aria-expanded="false" aria-controls="${id}-l" aria-autocomplete="list" placeholder="Type a country, a part or a firm" aria-describedby="${id}-n"></div><div class="sug" id="${id}-l" role="listbox" aria-label="Matches" hidden></div><p class="vh" id="${id}-n">${cs.length} countries, ${Object.keys(D.P).length} parts and ${Object.keys(D.F).length} firms.</p></form>`;
  const home = `<div class="sf"><div class="sf-top"><div><h1 tabindex="-1">The suppliers behind AI chips</h1><p class="sf-d">Firms by the country where they are based. Red marks <a href="#few">a share above 65 percent</a>.</p><nav class="sf-to" aria-label="More on suppliers"><a href="#few">Dominant firms</a><a href="#where">Where things are made</a><a href="#list">All parts and firms</a></nav></div>
${find('q')}</div>
${field}</div>`;

  /* ---- Dominant firms: one list, from the only maker down to a share of 60 percent. A row is the firm, the part, what its share measures
     where that is not world sales in 2025, and the share, at the end of a line as long as it is. The share opens the box with the other
     makers, where the part is made and the sources. The same words stand in the row for paper and for a reader without scripts (.fw-x),
     and in the text to copy. Names, shares and makers come from records.js, the rest from SOLE, LEAD, FARS and FARM in content.js ---- */
  const { X, REC, word, up, short } = B, views = { sole: {}, far: {} }, COPY = [], id1 = (ks) => refs([].concat(ks)).flatMap((r) => r[0]);
  const cite = (i) => D.S[i][1] + (D.S[i][2] ? ', ' + D.S[i][2] : ''), more = (o) => (o.length > 4 ? o.slice(0, 3).join(', ') + ' and ' + word(o.length - 3) + ' more' : o.join(', '));
  const nameOf = (m) => (m[0][0] === '@' ? m[0].slice(1).split(', ')[0] : short(m[0])), CSET = fs.readFileSync(__dirname + '/data/provision-2025.csv', 'utf8').split('\n');
  // where "Open the source" lands: on the firm's line of CSET's table, or at the words the first screen goes to in the same document
  const lands = (id, i, v) => { const n = (D.S[i][2].match(/row (N\d+)/) || [])[1]; if (!n) { const q = FIELD.ROWS.flatMap((g) => g[1]).find((x) => x[0] === id); return q && id1(q[5])[0] === i && FIELD.AT[id] || ''; } const at = CSET.findIndex((l) => l.includes(',' + n + ',' + v.toFixed(1) + ',') && !/^(?!KLA)[A-Z]{3},/.test(l)); /* the rows of whole countries go by three letters */ if (at < 0) B.no('Dominant firms: not in CSET’s table', id, n, v); return FIELD.CSV + (at + 1); };
  /* r: p the part's record, t its name, a its address, f the firm, v the words at the end of the line, n how long the line is, soft where the
     source gives no exact figure, x words in place of a line, b what stands beside the part, m the box's first line, s its source, own 1
     where that line says more than the row, o the others, mk [where it is made, the source of that] */
  const line = (r) => {
    const s = id1(r.s), k = r.mk ? id1(r.mk[1]) : [], q = D.F[r.f], w = !r.x && lands(r.p, s[0], r.n), say = r.m + (r.o ? '\nOthers: ' + r.o + '.' : ''), made = r.mk ? r.mk[0] + '.' : ''; if (!s.length || r.mk && !k.length) B.no('Dominant firms: no source', r.t);
    const box = (t) => `<button type="button" class="sf-s" data-s="${s.join(',')}" data-m="${esc(say)}"${made ? ` data-s2="${k.join(',')}" data-m2="${esc(made)}"` : ''}${w ? ` data-w="${esc(w)}"` : ''} aria-haspopup="dialog"><b>${esc(t)}</b><span class="vh">: ${r.o ? 'the other makers and the source' : 'its source'}</span></button>`;
    const from = (l) => 'Source: ' + l.map((i) => `<a href="${esc(D.S[i][3])}">${esc(cite(i))}</a>`).join('; ') + '.';
    const who = short(r.f) + ' of ' + THE(q.c); COPY.push(r.t + ': ' + (say.startsWith(who) ? '' : who + '. ') + say.replace('\n', ' ') + ' Source: ' + s.map(cite).join('; ') + '.' + (made ? ' ' + made + ' Source: ' + k.map(cite).join('; ') + '.' : ''));
    return `<li class="fw-r${r.n > 65 && !r.x ? ' fw-h' : ''}${r.soft ? ' fw-o' : ''}${(r.v || '').length > 9 ? ' fw-q' : ''}${r.x ? ' fw-w' : ''}"${r.x ? '' : ` style="--v:${r.n}"`}><p class="fw-p"><a class="fw-n" href="${hf(r.f)}">${esc(short(r.f))}</a> <span>${esc(NAME[q.c])}</span></p><h3><a href="${r.a}">${esc(r.t)}</a></h3>`
      + (r.x ? `<p class="fw-b">${box(r.x)}${r.b[0] === ',' ? '' : ' '}${V.terms(esc(r.b))}</p>` : (r.b ? `<p class="fw-b">${V.terms(esc(r.b))}</p>` : '') + `<p class="fw-v">${box(r.v)}</p><i class="fw-l" aria-hidden="true"></i>`)
      + `<p class="fw-x">${esc((r.own ? r.m + ' ' : '') + (r.o ? 'Others: ' + r.o + '. ' : ''))}${from(s)}${made ? ' ' + esc(made) + ' ' + from(k) : ''}</p></li>`;
  };
  const sole = X.SOLE.map((q) => { const f = REC.M[q.p].m[0][0]; if (REC.M[q.p].m.length > 1 || !q.x && REC.M[q.p].n !== 1) B.no('Dominant firms: not the only maker', q.p); views.sole[q.p] = f; return Object.assign({ t: D.P[q.p].h, a: hp(q.p), f, n: 100, own: 1 }, q); });
  const lead = X.LEAD.map((q) => { const p = q.a.slice(1); return Object.assign({ p: D.P[p] ? p : 'leading-edge-chips', soft: 1, o: D.P[p] ? more(REC.M[p].m.slice(1).map(nameOf)) : '' }, q); });
  const far = REC.ahead().map(([p, f, n]) => {
    const ms = REC.M[p].m, ow = X.FARO[p], h = REC.how(p, f, 1), w = ow ? h.replace(/ of world sales of .*(?=, 20\d\d$)/, ' of world sales') : h, k = w.match(/^(over |about )?([\d.]+ percent|four-fifths) (of .*)$/); if (!k) B.no('Dominant firms: words without a share', p, w); views.far[p] = ms.map((m) => m[0]);
    const o = X.MORE[p] || more(ow ? ow[1] : ms.slice(1).filter((m) => (REC.YET[p] || {})[m[0]] === undefined).map(nameOf).filter((x, i, l) => l.indexOf(x) === i && x !== short(f)));
    return { p, t: ow ? ow[0] : D.P[p].h, a: hp(p), f, n, soft: k[1] ? 1 : 0, v: (k[1] || '') + k[2].replace(' percent', '%'), b: k[3] === 'of world sales, 2025' ? '' : k[3].replace(/^of world sales, (by .*), 2025$/, '$1'), m: up(w) + '.', s: X.FARS[p], o, mk: X.FARM[p] };
  });
  V.fresh(); const rows = sole.concat(lead.concat(far).sort((a, b) => (b.n || 96.5) - (a.n || 96.5))).map(line).join(''); // a method that others use has no share: it stands after "almost all"
  const text = (t, name) => { const q = segs(t); COPY.push((name ? name + ': ' : '') + q.map((x) => x[0] + ' Source: ' + x[1].flatMap((r) => r[0]).map(cite).join('; ') + '.').join(' ')); return V.seg(q); }, head = (t) => { COPY.push('', t); return `<h2>${t}</h2>`; };
  const why = `<section class="fw-why">${head('Why so few firms can make some parts')}<div>${X.SOFEW.map((t) => `<p>${text(t)}</p>`).join('')}</div></section>`, unclear = `<section class="fw-un">${head('Where the number of makers is unclear')}<ul>${X.UNCLEAR.map(([p, t]) => `<li><h3><a href="${hp(p)}">${esc(D.P[p].h)}</a></h3><p>${text(t, D.P[p].h)}</p></li>`).join('')}</ul></section>`;
  // the documents behind the numbers, for paper and for a reader without scripts, where a number opens nothing
  const told = V.fin(why + unclear), docs = []; [...told.matchAll(/class="src" data-s="([\d,]+)".*?<i aria-hidden="true">(\d+)</g)].forEach((m) => { docs[m[2] - 1] = `<li>${m[1].split(',').map((i) => `<a href="${esc(D.S[i][3])}">${esc(cite(i))}</a>`).join('; ')}</li>`; });
  const few = `${back}<h1 tabindex="-1">Dominant firms</h1><section class="fw-far"><h2 class="vh">The firms and their shares</h2><p class="fw-hd">Share of world sales, 2025</p><ul>${rows}</ul></section>${told}<p class="so"><button type="button" class="cp" data-t="${esc('Dominant firms\n' + COPY.join('\n') + '\n')}">Copy with sources</button></p><ol class="fw-so">${docs.join('')}</ol>`;

  /* ---- where things are made, a line for each firm ---- */
  const inn = (g) => X.WHERE.filter((w) => w[0] === g).sort((a, b) => a[1].localeCompare(b[1])), cnt = (g) => inn(g).length, N2 = (g) => up(word(cnt(g)));
  const grp = (t, g) => `<section class="wg"><h2>${t}</h2><ul>${inn(g).map((w) => `<li><a href="${hf(w[1])}">${esc(w[1])}</a><p>${say(w[2])}</p></li>`).join('')}</ul></section>`;
  V.fresh(); const where = `${back}<h1 tabindex="-1">Where things are made</h1>${grp('Made partly in another country', 'away')}${grp('The product named is made in the home country', 'home')}${grp(cnt('unsaid') === 1 ? 'One does not say' : N2('unsaid') + ' do not say', 'unsaid')}<p class="nt"><a href="${hf('Synopsys')}">Synopsys</a> and <a href="${hf('Siemens EDA')}">Siemens EDA</a> sell mainly software.</p>`;

  /* ---- every part, firm and country in one alphabet. Each line is the sentence its own screen opens with ---- */
  const key = (s) => s.toLowerCase().normalize('NFD').replace(/[^a-z0-9]/g, ''), EN = [];
  const cut = (f) => { const q = D.F[f], a = q.sh + ' of ' + THE(q.c) + ' '; const k = q.s.startsWith(a.trim() + ', ') && q.s.slice(a.length + 1).match(/^(an? [^,]+), (.*)$/); if (k) return 'Is ' + k[1] + ' that ' + k[2]; return q.s.startsWith(a) ? up(q.s.slice(a.length)) : q.s.startsWith(q.sh + ' ') && !/^(Siemens|Cymer|Micronics)/.test(q.sh) ? up(q.s.slice(q.sh.length + 1)) : q.s; };
  B.IX.parts.forEach((p) => EN.push([D.P[p.id].h, hp(p.id), '', D.P[p.id].s])); B.IX.firms.forEach((f) => EN.push([D.F[f.name].n, hf(f.name), ', ' + NAME[f.country], cut(f.name)]));
  cs.forEach((c) => { const q = D.C[c]; EN.push([NAME[c], hc(c), '', q.b.length ? up(word(q.b.length + q.i.length)) + (q.b.length + q.i.length === 1 ? ' firm.' : ' firms.') : (!q.i.length ? q.it[0].f[0].split(',')[0] + ' ' + 'makes ' + q.it[0].t.charAt(0).toLowerCase() + q.it[0].t.slice(1) + '.' : q.i.length > 2 ? q.i.slice(0, 2).map((f) => D.F[f].sh).join(', ') + ' and others build there.' : q.i.length === 2 ? q.i.map((f) => D.F[f].sh).join(' and ') + ' build there.' : D.F[q.i[0]].sh + ' ' + q.iw[q.i[0]][0].replace(/^[A-Z](?=[a-z])/, (x) => x.toLowerCase()) + '.')]); });
  EN.sort((a, b) => (key(a[0]) < key(b[0]) ? -1 : 1)); const LT = {}; EN.forEach((e) => { const l = e[0][0].toUpperCase(); (LT[l] = LT[l] || []).push(e); }); const LS = Object.keys(LT).sort();
  const list = `${back}<div class="sf-top"><h1 tabindex="-1">All parts and firms</h1>${find('ql')}</div><nav class="az" aria-label="Letters">${LS.map((l) => `<a href="#list" data-z="${l}">${l}</a>`).join('')}</nav>${LS.map((l) => `<section class="azl" id="z-${l}"><h2>${l}</h2><ul>${LT[l].map((e) => `<li><a href="${e[1]}">${esc(e[0])}</a>${e[2] ? `<i>${esc(e[2])}</i>` : ''}<span>${esc(e[3])}</span></li>`).join('')}</ul></section>`).join('')}<p class="nt">${Object.keys(D.F).length} firms, chosen to cover every stage. Others exist.<br>Map: Natural Earth.</p>`;

  return { main: `<section class="home" id="v-home">${home}</section>
<section class="an" id="v-an" hidden>${back}<div id="an"></div><div class="rest" id="rest" hidden></div></section>
<section class="pg few" id="v-few" hidden>${few}</section>
<section class="pg where" id="v-where" hidden>${where}</section>
<section class="pg list" id="v-list" hidden>${list}</section>`, after: '', views, pre: '' };
};
