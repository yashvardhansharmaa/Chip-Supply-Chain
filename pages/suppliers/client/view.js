/* Suppliers: the answer screens, one template for every country, part and firm. It runs in the page, and in build.js and check.js */
(function (root) {
  'use strict';
  var make = function (D) {
    var V = {}, REV = V.REV = {}, S = D.S, N = D.N, met = {};
    Object.keys(D.L).forEach(function (k) { REV[D.L[k]] = [k.charAt(0), k.slice(2)]; });
    var esc = V.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    var THE = /^(United|Netherlands|Philippines|Bahamas|Comoros|Maldives|Seychelles|Democratic|Republic of|Central African|Dominican Rep|Marshall|Solomon|Cook|Faroe|Falkland|Cayman|British|Northern Mariana|Turks|Åland|Isle|Federated|Kingdom|Pitcairn|Wallis|Russian|Dem\.)/;
    var the = V.the = function (c) { return (THE.test(N[c]) ? 'the ' : '') + N[c].replace(/^The /, 'the '); };
    var word = function (n) { return ['none', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'][n] || String(n); }, up = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); }, low = function (t) { return /^[A-Z][a-z]+(?![A-Za-z])/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
    var list = function (a) { return a.length < 2 ? a.join('') : a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1]; }, join = function (a) { return a.filter(Boolean).join(', '); }, uniq = function (a) { return a.filter(function (x, i, l) { return l.indexOf(x) === i; }); };
    var hc = function (c) { return '#' + D.L['c:' + c]; }, hp = function (p) { return '#' + p; }, hf = function (f) { return '#' + D.L['f:' + f]; }, ho = function (m) { return '#firm/' + encodeURIComponent(m.split(', ')[0]); };
    /* a source is a small number right after the words it carries, and opens in place. The numbers run through a screen in reading order,
       and one document keeps one number. r: [[documents], its name, where in the sentence], ...] */
    var num = {}, seq = 0, docs = [], fresh = V.fresh = function () { num = {}; seq = 0; docs = []; met = {}; late = []; };
    var doc = function (i) { var s = S[i], m = String(s[2]).match(/\brow (N\d+)/); return m ? 'CSET ' + m[1] : s[3].split('#')[0] + '|' + s[2]; };
    var one = function (x) { var k = x[0].map(doc).join(' '), n = num[k] || (num[k] = ++seq); docs[n] = docs[n] || x[0]; return '<button type="button" class="src" data-s="' + x[0].join(',') + '" title="' + esc(x[1]) + '" aria-haspopup="dialog"><span class="vh">Source ' + n + ': ' + esc(x[1]) + '</span><i aria-hidden="true">' + n + '</i></button>'; };
    var src = V.src = function (r) { return (r || []).map(one).join(''); };
    // text with its numbers in place: marks go in as single characters, so that links and terms do not see them
    var put = function (s, r, html) { var a = (r || []).map(function (x, k) { return [x[2] === undefined ? s.length : x[2], k]; }).sort(function (x, y) { return y[0] - x[0] || y[1] - x[1]; }); a.forEach(function (x) { s = s.slice(0, x[0]) + String.fromCharCode(57344 + x[1]) + s.slice(x[0]); }); return html(s).replace(/[\uE000-\uE0FF]/g, function (m) { return one(r[m.charCodeAt(0) - 57344]); }); };
    // a number never starts a line, and what a tap brings is numbered after what the screen shows
    var late = [], fin = V.fin = function (h) { h = h.replace(/(\d) nm(?=[^<>]*<)/g, '$1\u00a0nm').replace(/\b(EUR|CHF|RMB) (?=\d[^<>]*<)/g, '$1\u00a0'); late.forEach(function (f, k) { h = h.split('\uF8F0' + k + ';').join(f()); }); return h.replace(/((?:<a [^>]*>[^<]{1,40}<\/a>)|[^\s<>]+)((?:<button type="button" class="src"[^>]*>(?:<span[^>]*>[^<]*<\/span><i[^>]*>\d+<\/i>)<\/button>)+)/g, '<span class="nb">$1$2</span>'); };
    // words with their sources in place
    var seg = V.seg = function (a, plain) { return a.map(function (x) { var t = esc(x[0]); return (plain ? t : terms(t)) + src(x[1]); }).join(' '); };
    var img = V.img = function (n, lazy, say) { return ['', '-d'].map(function (d) { return '<img class="' + (d ? 'dk' : 'lt') + '" src="img/' + n + d + '.webp" width="' + D.I[n][0] + '" height="' + D.I[n][1] + '" alt="' + (say ? 'Drawing: ' + esc(D.I[n][3] || '') : '') + '" decoding="' + (lazy ? 'async' : 'sync') + '"' + (lazy || d ? ' loading="lazy"' : '') + '>'; }).join(''); };
    /* a term from the glossary is dotted the first time a screen uses it, and its box says what it means. html: text already escaped, tags
       and all. max: no more than so many. A term never stands inside a link, or inside another */
    var tm = function (i, w) { return '<span role="button" tabindex="0" class="tm" data-g="' + i + '">' + w + '</span>'; }, RT = D.T.map(function (t) { return new RegExp('(^|[^A-Za-z-])(' + t[0] + ')(?![A-Za-z-])'); });
    var terms = V.terms = function (html, fresh, max) { if (fresh) met = {}; var n = 0; D.T.forEach(function (t, i) { if (met[t[3]] || max && n >= max) return; var out = '', done = 0, inA = 0; html.split(/(<[^>]+>)/).forEach(function (x) { if (x.charAt(0) === '<') { if (/^<(a|button|span)\b/.test(x)) inA++; else if (/^<\/(a|button|span)>/.test(x)) inA--; out += x; return; } if (!done && !inA) { var m = x.match(RT[i]); if (m) { var a = m.index + m[1].length; x = x.slice(0, a) + tm(i, m[2]) + x.slice(a + m[2].length); done = 1; } } out += x; }); if (done) { met[t[3]] = 1; n++; html = out; } }); return html; };
    /* a part's name. The words of the field in it are dotted, or the whole name opens the box that says what the part is */
    var pname = function (id) { var p = D.P[id], i = p.g; if (i >= 0) { met[D.T[i][3]] = 1; return tm(i, esc(p.h)); } return terms(esc(p.h)); };
    /* every firm a sentence names, linked once each. Two firms can share a short name (Samsung): the one the sentence is about goes first,
       then a maker of the same part */
    var SH = {}; Object.keys(D.F).forEach(function (f) { (SH[D.F[f].sh] = SH[D.F[f].sh] || []).push(f); }); var NS = Object.keys(SH).sort(function (a, b) { return b.length - a.length; });
    var link = function (s, fs, p, seen) { var at = [], own = fs.concat(p ? D.P[p].f : []), free = function (i, j) { return !at.some(function (x) { return i < x[1] && j > x[0]; }); };
      var find = function (n, to) { var i = -1; while ((i = s.indexOf(n, i + 1)) >= 0) { if (!/[A-Za-z]/.test(s.charAt(i - 1)) && !/[A-Za-z0-9]/.test(s.charAt(i + n.length)) && free(i, i + n.length)) { at.push([i, i + n.length, to]); if (seen) seen[n] = 1; return; } } };
      fs.forEach(function (f) { if (!D.F[f]) find(f.split(',')[0], ho(f)); }); NS.forEach(function (n) { if (s.indexOf(n) >= 0 && !(seen && seen[n])) find(n, hf(own.filter(function (f) { return SH[n].indexOf(f) >= 0; })[0] || SH[n][0])); });
      at.sort(function (a, b) { return a[0] - b[0]; }); var o = '', k = 0; at.forEach(function (x) { o += esc(s.slice(k, x[0])) + '<a href="' + x[2] + '">' + esc(s.slice(x[0], x[1])) + '</a>'; k = x[1]; }); return o + esc(s.slice(k)); };
    /* the sentence, its source, and what is one tap away from it. o: s sentence, r sources, p part, f the firms a country's sentence is
       about, why 0 to leave the question out, all a link to a country's full list, [words, address] */
    var say = function (o) {
      var p = o.p && D.P[o.p], y = p && o.why !== 0 && p.y, uid = 'w' + (o.u || ''), ask = o.all ? '<a class="fl" href="' + o.all[1] + '">' + esc(o.all[0]) + '</a>' : '', docs = []; o.r.forEach(function (x) { x[0].forEach(function (i) { docs.push(S[i][1] + (S[i][2] ? ', ' + S[i][2] : '')); }); });
      if (y) ask += '<button type="button" class="yb" aria-expanded="false" aria-controls="' + uid + '">' + (p.n === 1 ? 'Why only one?' : p.n ? 'Why so few?' : 'What makes it hard?') + '</button>';
      var e = o.e !== undefined ? o.e : p && p.e; if (e) ask += '<a href="../export-controls/' + (e[0] ? '#' + e[0] : '') + '">' + e[1] + ' export controls</a>';
      return '<p class="s">' + put(o.s, o.r, function (x) { return terms(o.f ? link(x, o.f, o.lp) : esc(x), 0, 3); }) + '</p><p class="so">' + ask + '<button type="button" class="cp" data-t="' + esc(o.s + ' Source: ' + uniq(docs).join('; ') + '.') + '">Copy with source</button></p>'
        + (y ? '<div class="why" id="' + uid + '" hidden><p>' + '\uF8F0' + (late.push(function () { return seg(y.q, 1); }) - 1) + ';' + '</p><p><a href="' + esc(y.l) + '">Read it in the chapter</a></p></div>' : '');
    };
    /* a picture, trimmed to its drawing, and under it what it shows. --a its shape, --u the empty corner its caption may use. A drawing with
       words on it has them as text, each with a line to the thing it names. They show where the drawing is large (page.css, .lb) */
    var labels = function (w, h, l) {
      var at = function (x, y) { return 'left:' + +(x / w * 100).toFixed(2) + '%;top:' + +(y / h * 100).toFixed(2) + '%'; }, way = function (c) { return l.map(function (x) { return '<path class="' + c + '" d="M' + x[2].join(' ') + 'L' + x[3].join(' ') + '"/>'; }).join(''); };
      return '<svg class="lb" viewBox="0 0 ' + w + ' ' + h + '" aria-hidden="true">' + way('lh') + way('ld') + l.map(function (x) { return '<circle cx="' + x[3][0] + '" cy="' + x[3][1] + '" r="9"/>'; }).join('') + '</svg><ul class="lb">' + l.map(function (x) { return '<li style="' + at(x[1][0], x[1][1]) + '">' + x[0].map(esc).join('<br>') + '</li>'; }).join('') + '</ul>';
    };
    var pic = function (d, lazy) { var q = D.I[d]; return '<div class="p' + (q[5] ? ' lw' : '') + '">' + img(d, lazy, 1) + (q[4] ? labels(q[0], q[1], q[4]) : '') + '</div>'; }, pan = function (d, on, n, cap, lazy) { return '<div class="pn' + (on ? ' on' : '') + '"' + (n === null ? '' : ' data-n="' + n + '"') + ' style="--a:' + (D.I[d][0] / D.I[d][1]).toFixed(3) + ';--u:' + D.I[d][2] + '">' + pic(d, lazy) + (cap ? '<figcaption>' + cap + '</figcaption>' : '') + '</div>'; };
    var row = function (href, a, b, c) { return '<li><a class="rw" href="' + href + '"><b>' + esc(a) + '</b>' + (b ? '<span>' + esc(b) + '</span>' : '') + (c ? '<span class="ot">' + esc(c) + '</span>' : '') + '</a></li>'; };
    var h1 = function (t, html) { return '<h1 tabindex="-1"' + (t.length > 18 ? ' class="lg"' : '') + '>' + (html || esc(t)) + '</h1>'; };
    var fnames = function (a) { return a.map(function (f) { return D.F[f] ? D.F[f].sh : f.split(',')[0]; }); };
    /* who else makes a part a firm makes, in one line. Left out: a firm whose record says it does not make the part yet, and a firm
       that only designs, where the part is something that is built */
    var kind = function (p, f) { var m = D.P[p].m.filter(function (x) { return x[0] === f; })[0]; return m ? m[7] : ''; }; // the name of what a firm makes, where the part's own name does not cover it
    var others = V.others = function (p, f) {
      var q = D.P[p], own = kind(p, f), n = uniq(fnames(q.m.filter(function (m) { return m[0] !== f && m[7] === own && !m[5] && !(q.vb === 'make' && D.G.indexOf(m[0]) >= 0); }).map(function (m) { return m[0]; }))).filter(function (x) { return x !== D.F[f].sh; }), k = n.length;
      var yet = q.ye.filter(function (y) { return y[0] !== f; }).map(function (y) { return y[1]; }).join(' ');
      if (k < 4 && (!q.fu || own)) return yet; // the record is known to leave makers out, and a short line would read as all of them
      if (!k || n.every(function (x) { return D.F[f].s.indexOf(x) >= 0; })) return yet || (k ? '' : q.no); // the sentence has just named them
      return 'Others: ' + (k > 3 ? n[0] + ' and ' + word(k - 1) + ' more' : list(n)) + '.' + (yet ? ' ' + yet : '');
    };
    /* one of a firm's parts: a card that leads to the part, with the share and its source on it */
    var card = function (href, t, how, r, more) { return '<li class="r cd"><a href="' + href + '"><b>' + esc(t) + '</b></a>' + (how ? '<span>' + esc(how) + src(r) + '</span>' : '') + (more ? '<span class="ot">' + esc(more) + '</span>' : '') + '</li>'; };

    V.country = function (c, n, all, q0) {
      if (all) return { h1: N[c], html: '<div class="g al"><div class="t">' + h1(N[c]) + '</div></div>', rest: V.crest(c) };
      var q = q0 || D.C[c], it = q.it, sx = [], cp = [], rows = [], l = ''; n = Math.min(n || 0, it.length - 1);
      var one = function (k) { var i = it[k]; met = {}; sx[k] = '<div class="sx' + (k === n ? ' on' : '') + '" data-n="' + k + '">' + say({ s: i.s, r: i.r, p: i.q ? '' : i.p, lp: i.p, f: i.f, u: k, all: q.all ? [q.all, hc(c) + '/all'] : 0, why: 0 }) + '</div>'; cp[k] = (i.c ? '<p>' + terms(esc(i.c)) + '</p>' : '') + (i.x.length ? '<p>' + seg(i.x) + '</p>' : ''); };
      one(n); // the shown item first, then the rows, then the items a tap brings: that is the order of the numbers
      it.forEach(function (i, k) { rows[k] = '<li class="r' + (k === n ? ' on' : '') + '"><button type="button" class="pk" data-n="' + k + '" aria-pressed="' + (k === n) + '"><b>' + esc(i.t) + '</b></button><span>' + esc(i.w || join([list(fnames(i.f)), i.h])) + src(i.hr) + '</span>' + (i.g ? '<a class="tolink" href="' + hp(i.p) + '" aria-label="' + esc(D.P[i.p].h) + '"></a>' : '') + '</li>'; }); // the name of the row on show opens the part
      it.forEach(function (i, k) { if (k !== n) one(k); });
      var h = '<div class="t">' + h1(q.n) + '<div class="st" aria-live="polite">' + sx.join('') + '</div></div>', fig = '<figure>' + it.map(function (i, k) { return pan(i.d, k === n, k, cp[k], k !== n); }).join('') + '</figure>';
      // what firms based here make, and what others make here, under the same two headings on every country
      if (it.length > 1) (q.hd ? [0, 1, 3, 2] : [0, 1].sort(function (a, b) { return (a === it[0].e ? -1 : 0) - (b === it[0].e ? -1 : 0); })).forEach(function (e) { var g = rows.filter(function (x, k) { return it[k].e === e; }); if (g.length) l += '<section><h2>' + (q.hd ? q.hd[e] : e ? 'Made here by firms based elsewhere' : (q.ds ? 'Made or designed' : 'Made') + ' by firms based here') + '</h2><ul>' + g.join('') + '</ul></section>'; });
      if (q.lk.length) l += '<p class="more lk">' + q.lk.map(function (k) { return '<a href="#' + k[1] + '">' + esc(k[0]) + '</a>'; }).join('') + '</p>';
      return { h1: q.n, html: wrap(h, fig, l, 'ct'), rest: '' };
    };
    // the rest of a country: its firms, some of who else builds there, and its shares in two measures that never sit together
    V.crest = function (c) {
      var q = D.C[c], names = function (a, w) { return '<ul class="nm' + (w ? ' wd' : '') + '">' + a.map(function (f) { var k = w && q.iw[f]; return '<li><a href="' + hf(f) + '">' + esc(D.F[f].n) + '</a>' + (w ? ' <i>' + esc(N[D.F[f].c]) + '</i>' : '') + (k ? (k[0] ? '<span>' + put(k[0] + '.', k[1], function (x) { return terms(esc(x)); }) + '</span>' : src(k[1])) : w ? '' : '<span>' + esc(D.F[f].w) + '</span>') + '</li>'; }).join('') + '</ul>'; }, h = '';
      // one year for every row stands in the heading. Where they differ, each row has its own
      var tab = function (t, a) { var y = uniq(a.map(function (r) { return r[2]; })), t2 = t.split(', '); return a.length ? '<div class="half"><h2>' + t2[0] + (y.length === 1 ? ' in ' + y[0] : '') + ', ' + t2[1] + '</h2><table><tbody>' + a.map(function (r) { return '<tr><th scope="row">' + terms(esc(r[0])) + (y.length > 1 ? ' <i>' + r[2] + '</i>' : '') + src(r[3]) + '</th><td>' + (r[5] ? 'about ' : '') + esc(r[1]) + '%</td></tr>'; }).join('') + '</tbody></table></div>' : ''; };
      if (q.b.length) h += '<div class="full"><h2 tabindex="-1">' + up(word(q.b.length)) + (q.b.length === 1 ? ' firm' : ' firms') + ' based here' + '</h2>' + names(q.b) + '</div>';
      if (q.also.length) h += '<div class="full"><h2 tabindex="-1">Based here</h2>' + q.also.map(function (a) { return '<p class="nx"><b>' + esc(a[0]) + ':</b> ' + put(a[1], a[2], function (x) { return terms(link(x, [])); }) + '</p>'; }).join('') + '</div>';
      if (q.i.length) h += '<div class="full"><h2 tabindex="-1">Some of the firms from elsewhere that build here</h2>' + names(q.i, 1) + '</div>';
      h += tab('Share of world sales, by firms based here', q.s) + tab('Share of world capacity, by factories here', q.cp);
      if (q.n2) h += '<div class="half"><p>' + esc(q.n2[0]) + src(q.n2[1]) + '</p></div>';
      return h;
    };
    // the long answer on China's machines for printing chips, on a screen of its own
    V.litho = function () { var t = 'Can China make its own lithography tools?'; return { h1: t, html: wrap('<div class="t">' + h1(t) + '<p class="s">' + terms('SMEE of Shanghai makes older kinds of lithography tool, and CSET counts sales of its i-line tools alone. Reuters reported in July 2026 that another Shanghai firm, Aishengna, had started making ArF immersion scanners, a far finer kind.', 0, 3) + '</p>' + D.Q.map(function (r) { return '<p class="wh"><b>' + terms(esc(r[0])) + '.</b> ' + seg(r[1]) + '</p>'; }).join('') + '</div>', '', '<p class="more"><a href="' + hc('CN') + '">More about China</a></p>', 'tx'), rest: '' }; };
    // a country with no answer of its own: the rest of the world
    V.world = function (c) { var pl = D.PL[c]; if (pl) return { h1: N[c], html: wrap('<div class="t">' + h1(N[c]) + '<div class="st"><div class="sx on">' + say({ s: pl[0], r: pl[1], f: pl[2] ? [pl[2]] : [], u: 'w' }) + '</div></div></div>', pl[3] ? '<figure>' + pan(pl[3], 1, null, '<p>' + esc(pl[4]) + '</p>') + '</figure>' : '', '', pl[3] ? 'ct' : 'tx'), rest: '' }; return { h1: N[c], html: wrap('<div class="t">' + h1(N[c]) + '<p class="s">None of the ' + Object.keys(D.F).length + ' firms is based in ' + esc(the(c)) + '.</p></div>', '', '', 'tx'), rest: '' }; };

    /* how a part works (HOW in content.js): steps with a small picture each, then what makes it hard. The words on a small picture show at every width */
    var works = function (w) {
      return '<section class="pw hw"><h2>How it works</h2><div class="n' + w.st.length + '">' + w.st.map(function (x) { var q = D.I[x[0]]; return '<div><div class="hp">' + img(x[0], 1, 1) + (q[4] ? labels(q[0], q[1], q[4]) : '') + '</div><h3>' + esc(x[1]) + '</h3><p>' + seg(x[2]) + '</p></div>'; }).join('') + '</div><p class="hn">' + esc(w.no) + '</p></section>'
        + '<section class="pl hd"><h2>' + esc(w.hd[0]) + '</h2><p>' + seg(w.hd[1]) + '</p><p class="so"><a href="' + esc(w.lk[1]) + '">' + esc(w.lk[0]) + '</a></p></section>';
    };
    V.part = function (id, all) {
      met[hp(id)] = 1; // a term whose box leads to this very screen needs no box here
      var p = D.P[id], m = p.m, few = m.length <= 4, fig = ''; if (few) all = 0; // a short list has no second screen
      var h = all ? '' : '<div class="t">' + h1(p.h, pname(id)) + '<div class="st"><div class="sx on">' + say({ s: p.s, r: p.r, p: id, u: 'p', why: p.hw ? 0 : 1 }) + '</div></div>', w = all ? '' : seg(p.w);
      if (!all) { if (p.hw) { h = h.split('<p class="so">').join('<p class="wh">' + w + '</p><p class="so">'); w = ''; } else if (!p.d) h += '<p class="wh">' + w + '</p>'; h += '</div>'; if (p.d) fig = '<figure>' + pan(p.d, 1, null, (w ? '<p>' + w + '</p>' : '') + (p.c ? '<p>' + terms(esc(p.c)) + '</p>' : '')) + '</figure>'; }
      // where every figure shown has the same source, it stands once, beside the heading
      var lab = function (l) { return uniq(l.filter(function (x) { return x[3].length; }).map(function (x) { return x[3][0][1]; })); }, shown = few ? m : m.slice(0, 3);
      // the only figure in the list, and the sentence above has just given it with its source
      var figs = shown.filter(function (x) { return x[3].length; }), num = figs.length === 1 && (figs[0][2].match(/[\d.]+/) || [''])[0]; if (num && p.s.indexOf(num + ' percent') >= 0) shown = shown.map(function (x) { return x === figs[0] ? [x[0], x[1], '', [], x[4], x[5], x[6]] : x; });
      shown = shown.map(function (x) { return x[3].length && !(!/percent/.test(x[2]) && p.s.indexOf(x[2]) >= 0) || x[5] || !(p.n || x[2] === 'the leader' && / leads/.test(p.s) || p.s.toLowerCase().indexOf(x[2].toLowerCase()) >= 0) ? x : [x[0], x[1], '', [], x[4], x[5], x[6]]; }); // the sentence has just said it
      var single = lab(shown).length === 1 && shown.filter(function (x) { return x[3].length; }).length > 1, lone = lab(m).length === 1;
      var mark = function (l) { var x = l.filter(function (y) { return y[3].length; })[0], ids = uniq([].concat.apply([], l.map(function (y) { return y[3].length ? y[3][0][0] : []; }))); return x ? src(ids.length > 1 && lab(l).length > 1 ? x[3] : ids.map(function (i) { return [[i], x[3][0][1]]; })) : ''; };
      var nm = function (x) { return x[1] ? D.F[x[0]].n + ', ' + N[D.F[x[0]].c] : x[0]; };
      var ks = uniq(m.map(function (x) { return x[7]; }).filter(Boolean)), m0 = m.filter(function (x) { return !x[7]; });
      var every = p.hd || up(word(m0.length)) + (p.vb === 'design' ? ' designers' : p.vb === 'make' ? ' makers' : ' firms') + ' listed';
      var roll = function (t, a) { return '<div class="full"><h2 tabindex="-1">' + t + (lone ? mark(a) : '') + '</h2><ul class="mk">' + a.map(function (x) { return '<li>' + (x[1] ? '<a href="' + hf(x[0]) + '">' + esc(D.F[x[0]].n) + '</a>, ' + esc(N[D.F[x[0]].c]) : '<a href="' + ho(x[0]) + '">' + esc(x[0].split(', ')[0]) + '</a>, ' + esc(x[0].split(', ')[1])) + (x[2] ? '<span>' + esc(up(x[2])) + (lone || !x[3].length ? '' : src(x[3])) + '</span>' : '') + (x[4] ? '<span>' + esc(up(x[4])) + src(x[6]) + '</span>' : '') + '</li>'; }).join('') + '</ul></div>'; };
      if (all) return { h1: p.h, html: '<div class="g al"><div class="t">' + h1(p.h, pname(id)) + '</div></div>', rest: roll(every, m0) + ks.map(function (k) { return roll(esc(k), m.filter(function (x) { return x[7] === k; })); }).join('') };
      var it = function (x) { var o = (x[2] ? '<span>' + esc(up(x[2])) + (single || !x[3].length ? '' : src(x[3])) + '</span>' : '') + (x[4] ? '<span>' + esc(up(x[4])) + src(x[6]) + '</span>' : ''); return '<li class="r cd"><a href="' + (x[1] ? hf(x[0]) : ho(x[0])) + '"><b>' + esc(nm(x)) + '</b></a>' + o + '</li>'; };
      var hd = p.vb === 'design' ? 'Designers' : { do: 'Firms that do it', develop: 'Firms that make or develop them', work: 'Firms working on them' }[p.vb] || 'Makers', l = m.length ? '<h2>' + hd + (single ? mark(shown) : '') + '</h2><ul>' + shown.map(it).join('') + '</ul>' : '';
      if (p.no) l += '<p class="nn">' + esc(p.no) + '</p>'; if (!few) l += '<p class="more"><a href="' + hp(id) + '/all">' + every + ks.map(function (k) { return ', and ' + word(m.filter(function (x) { return x[7] === k; }).length) + ' of ' + esc(low(k)); }).join('') + '</a></p>';
      // the shares of the countries, where a report gives them
      var sh = p.sh ? '<div class="full sh"><h2>' + esc(p.sh[0]) + src(p.sh[2]) + '</h2><table><tbody>' + p.sh[1].map(function (r) { return '<tr><th scope="row">' + (r[2] ? '<a href="#' + r[2] + '">' + esc(r[0]) + '</a>' : esc(r[0])) + '</th><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</tbody></table></div>' : '';
      return { h1: p.h, html: wrap(h, fig, l, p.d ? 'pt' + (p.hw ? ' ex' : '') : 'tx', p.hw && !all ? works(p.hw) : ''), rest: sh };
    };

    /* a leading firm (profiles.js): who it is, what it does, why it leads, what limits it, then its parts and its buyers. A firm that a sentence
       names is a link the first time. The documents behind the numbers stand at the end for paper, where a number opens nothing (site.css) */
    var profile = function (id, all) {
      var f = D.F[id], q = f.pr, seen = {}, named = function (t) { seen[f.sh] = 1; return terms(link(t, [], '', seen)); }, para = function (a) { return '<p>' + a.map(function (x) { return named(x[0]) + src(x[1]); }).join(' ') + '</p>'; };
      var t = '<div class="t">' + h1(q.h || f.n) + '<p class="s">' + put(f.s, f.r, function (x) { return terms(esc(x), 0, 3); }) + '</p><p class="wh">' + seg(q.do) + '</p></div>';
      var fig = f.d ? '<figure>' + pan(f.d, 1, null, f.cap ? '<p>' + terms(esc(f.cap)) + src(f.cr) + '</p>' : '') + '</figure>' : '';
      var fa = '<dl class="pf">' + q.fa.map(function (x) { return '<div><dt>' + esc(x[0]) + '</dt><dd>' + named(x[1]) + src(x[2]) + '</dd></div>'; }).join('') + '</dl>';
      var why = '<section class="pw"><h2>Why ' + esc(f.sh) + ' leads</h2><div class="n' + q.why.length + '">' + q.why.map(function (w) { return '<div><h3>' + esc(w[0]) + '</h3>' + para(w[1]) + '</div>'; }).join('') + '</div>' + (q.ch ? '<p class="so"><a href="' + esc(q.ch[1]) + '">More in the ' + esc(q.ch[0]) + ' chapter</a></p>' : '') + '</section>';
      var lim = '<section class="pl"><h2>What limits it</h2>' + para(q.li) + (q.lk.length ? '<p class="so">' + q.lk.map(function (l) { return '<a href="' + esc(l[1]) + '">' + esc(l[0]) + '</a>'; }).join('') + '</p>' : '') + '</section>' + (q.mo ? '<section class="pl"><h2>' + esc(q.mo[0]) + '</h2>' + para(q.mo[1]) + '</section>' : ''), buy = '', own = function () { return q.by && q.by.t.some(function (x) { return x[3]; }) ? '' : '<section class="pm">' + makes(id, f.p, all ? f.p.length : 2) + '</section>'; }, pm = q.wd || q.bs ? '' : own(); buy = q.bs ? '<div class="l rt">' + own() + sells(f) + '</div>' : q.by ? bought(q.by, para) : sells(f); if (q.wd) buy += '<div class="l wp">' + own() + '</div>'; // in reading order, for the numbers
      late.push(function () { return docs.slice(1).map(function (k, n) { return '<span>' + (n + 1) + ' ' + k.map(function (i) { return '<a href="' + esc(S[i][3]) + '">' + esc(S[i][1] + (S[i][2] ? ', ' + S[i][2] : '')) + '</a>'; }).join('; ') + '</span>'; }).join(''); });
      return { h1: f.n, html: '<div class="g pr' + (buy ? '' : ' ns') + '">' + t + fig + fa + why + '<div class="l">' + lim + pm + '</div>' + buy + '<p class="so pc"><button type="button" class="cp" data-t="' + esc(q.tx) + '">Copy with sources</button></p><div class="pr-so">' + '\uF8F0' + (late.length - 1) + ';</div></div>', rest: '' };
    };
    /* its businesses with their sales, by the firm's own figures, then who buys. A row leads to the firm's part, where the site has it */
    function bought(b, para) { return '<section class="sell bu"><h2>' + esc(b.h) + src(b.r) + '</h2><table><caption>' + esc(b.c) + '</caption><tbody>' + b.t.map(function (x) { return '<tr><th scope="row">' + (x[3] ? '<a href="' + esc(x[3]) + '">' + esc(x[0]) + '</a>' : terms(esc(x[0]))) + src(x[2]) + '</th><td>' + esc(x[1]) + '</td></tr>'; }).join('') + '</tbody></table>' + para(b.x) + '</section>'; }
    V.firm = function (id, all) {
      if (D.F[id].pr) return profile(id, all);
      var f = D.F[id], p0 = f.p[0], q0 = D.P[p0],  counted = q0.n && q0.m.slice(0, q0.n).some(function (m) { return m[0] === id; }), about = q0.y && q0.y.q.some(function (x) { return x[0].indexOf(f.sh) >= 0; }) || id === 'Lasertec';
      var h = '<div class="t">' + h1(f.n) + '<div class="st"><div class="sx on">' + say({ s: f.s, r: f.r, p: f.p.length === 1 || counted || about ? p0 : '', u: 'f', e: f.e || '', why: counted || about ? 1 : 0 }) + '</div></div>';
      if (!f.d && f.cap) h += '<p class="wh">' + terms(esc(f.cap)) + src(f.cr) + '</p>';
      if (f.a.length) h += '<p class="fa">' + put(f.a.join('. ') + '.', f.ar, function (x) { return terms(esc(x)); }) + '</p>'; h += '</div>';
      var fig = f.d ? '<figure>' + pan(f.d, 1, null, f.cap ? '<p>' + terms(esc(f.cap)) + src(f.cr) + '</p>' : '') + '</figure>' : '';
      var l = makes(id, all || f.p.length <= 2 ? f.p : f.p.slice(0, 2));
      return { h1: f.n, html: '<div class="g ' + (f.d ? 'fm' : 'tx') + '">' + h + '<div class="l">' + l + '</div>' + fig + sells(f) + '</div>', rest: '' };
    };
    /* a firm's parts, each with its share. ps: those to show. cap: on a leading firm's screen, how many show before a tap on "Six parts" */
    function makes(id, ps, cap) {
      // a row with nothing under its name gets the other makers, though the record leaves some out
      var some = function (p) { var n = uniq(fnames(D.P[p].m.filter(function (m) { return m[0] !== id && !m[5] && m[7] === kind(p, id); }).map(function (m) { return m[0]; }))); return n.length ? 'Others include ' + list(n.slice(0, 3)) + '.' : ''; };
      var f = D.F[id], lead = function (p) { return D.P[p].fo && D.P[p].m[0][0] === id ? 'Others: ' + list(D.P[p].fo) + '.' : ''; };
      // a figure the sentence has just given is not said again. On a leading firm's screen it is, where other parts stand beside it: a list with shares on the lesser parts alone would point at the wrong line
      var again = cap && f.p.length > 1, named = f.pr ? f.pr.lb : {}, mine = function (p) { var m = D.P[p].m.filter(function (x) { return x[0] === id; })[0], n = m && (m[2].match(/[\d.]+/) || [''])[0]; if (again) return m && m[2] ? m : null; return m && !(n && f.s.indexOf(n + ' percent') >= 0) && !(cap && ['four-fifths', ' largest'].some(function (w) { return m[2].indexOf(w) >= 0 && f.s.indexOf(w) >= 0; })) && !(/^began /.test(m[2]) && / began /.test(f.s)) && !(m[2] && f.s.toLowerCase().indexOf(m[2].toLowerCase().replace(/, it says$/, '')) >= 0) && !(cap && /^makes it for /.test(m[2]) && f.s.indexOf(m[2].slice(13)) >= 0) ? m : null; };
      var ds = f.p.filter(function (p) { return D.P[p].vb === 'design'; }).length;
      return (cap || f.p.length + f.x.length > 1 ? '<h2>' + (ds === f.p.length ? 'What it designs' : ds ? 'What it makes or designs' : 'What it makes') + '</h2>' : '') + '<ul>' + f.x.map(function (x) { return card('#' + x[1], x[0], x[2], []); }).join('') + ps.map(function (p, i) { var it = function () { var m = mine(p), l = named[p] || [], o = l[2] ? l[2] : l[0] ? '' : others(p, id) || (cap ? lead(p) : ''); return card(hp(p), l[0] || kind(p, id) || D.P[p].h, l[1] || (m ? up(m[2]) : ''), m ? m[3] : [], o || (cap && !m && !l[1] ? some(p) : '')); }; return cap && i >= cap ? '\uF8F0' + (late.push(function () { return it().replace('<li ', '<li hidden '); }) - 1) + ';' : it(); }).join('') + '</ul>' + ((cap || ps.length) < f.p.length ? '<p class="more"><a href="' + hf(id) + '/all">' + up(word(f.p.length)) + ' parts</a></p>' : '');
    }
    /* who a firm sells to: the buyer, what it bought, and the source. A sale and an award stand apart. Where every line shown starts with
       the same words, they are left out, or one sentence says them. Nothing at all where no buyer is sourced */
    function sells(f) {
      var cu = f.cu; if (!cu.length) return ''; var k = 0, own = cu.length === 1 && /^Used (in|by)/.test(cu[0][1]);
      if (own) return '<div class="sell"><p>' + terms(esc(cu[0][1])) + src(cu[0][2]) + '</p></div>';
      var first = V.first, grp = function (t, a, cap) { if (!a.length) return ''; var w = first(a[0]), same = w && a.length > 1 && a.slice(0, 3).every(function (c) { return first(c) === w; });
        return '<h2>' + t + '</h2>' + (same && f.bt ? '<p class="sm">' + terms(esc(f.bt)) + '</p>' : '') + '<ul>' + a.map(function (c, i) { var r = same && first(c) === w ? c[1].slice(w.length).replace(/^\.? ?/, '') : c[1] || f.pr && c[4] || ''; if (i >= cap) k++; return '<li' + (i >= cap ? ' hidden' : '') + '><b>' + esc(c[0]) + (r ? '' : src(c[2])) + '</b>' + (r ? '<p>' + terms(esc(r)) + src(c[2]) + '</p>' : '') + '</li>'; }).join('') + '</ul>'; };
      var b = cu.filter(function (c) { return c[3]; }), n = cu.filter(function (c) { return !c[3]; }), g = grp('Customers named in public documents', b, 3) + grp('Named as a supplier by', n, b.length > 2 ? 1 : 3);
      return '<div class="sell">' + g + (k ? '<p class="more"><button type="button" class="ab" aria-expanded="false">' + up(word(cu.length)) + ' buyers</button></p>' : '') + '</div>';
    }
    V.first = function (c) { return c[1].split(/\. (?=[A-Z0-9])/)[0].replace(/\.$/, ''); };
    // a buyer's suppliers, each with what it sells and the document, in groups where there are many
    V.buyer = function (sl) { var q = D.B[sl]; if (!q) return null; var t = 'Who sells to ' + q[0], many = q[1].length > 1, cap = 5, k = 0;
      // many suppliers: each closed group shows its firms by country, and a tap opens what each sells
      var by = function (a) { var o = []; a.forEach(function (r) { var c = N[D.F[r[0]].c], x = o.filter(function (y) { return y[0] === c; })[0]; if (!x) o.push(x = [c, []]); x[1].push(D.F[r[0]].sh); }); return o.sort(function (x, y) { return y[1].length - x[1].length; }).map(function (x) { return '<span><i>' + esc(x[0]) + '</i> ' + esc(uniq(x[1]).join(', ')) + '</span>'; }).join(' '); };
      var h = q[1].map(function (g, n) { return '<section' + (many ? ' class="gp"' : '') + '>' + (many ? '<h2><button type="button" class="gb" aria-expanded="false" aria-controls="by' + n + '">' + esc(g[0]) + ' <span>' + g[1].length + (g[1].length === 1 ? ' firm' : ' firms') + '</span></button></h2><p class="gn">' + by(g[1]) + '</p>' : '') + '<ul' + (many ? ' id="by' + n + '" hidden' : '') + '>' + g[1].map(function (r, i) { var off = !many && i >= cap; if (off) k++; return '<li' + (off ? ' hidden' : '') + '><a href="' + hf(r[0]) + '">' + esc(D.F[r[0]].n) + '</a><i>' + esc(N[D.F[r[0]].c]) + '</i><p>' + terms(esc(r[1])) + src(r[2]) + '</p></li>'; }).join('') + '</ul></section>'; }).join('');
      return { h1: t, html: '<div class="g tx by"><div class="t">' + h1(t) + '<p class="s">Named in public documents.</p></div>' + h + (k ? '<p class="more"><button type="button" class="ab" aria-expanded="false">' + up(word(q[2])) + ' firms</button></p>' : '') + '</div>', rest: '' }; };
    V.off = function (name) { var o = D.OFF.filter(function (x) { return x[0] === name; })[0]; if (!o) return null; return { h1: o[0], html: wrap('<div class="t">' + h1(o[0]) + '<p class="s">' + put(o[1], o[4], function (x) { return terms(esc(x), 0, 3); }) + '</p>' + '</div>', o[6] ? '<figure>' + pan(o[6], 1, null, '<p>' + esc(o[7]) + '</p>') + '</figure>' : '', '<ul>' + row(/^(\.\.|#)/.test(o[2]) ? o[2] : '#' + o[2], o[3], '') + '</ul>', o[6] ? 'ct' : 'tx'), rest: '' }; };
    function wrap(t, fig, l, cls, more) { return '<div class="g' + (cls ? ' ' + cls : '') + '">' + t + fig + '<div class="l">' + l + '</div>' + (more || '') + '</div>'; }

    V.state = function (hash) {
      var h = String(hash || '').replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (e) { } var p = h.split('/'); p[0] = { 'gpu-link-chips': 'ai-chip-links', 'hon-hai-precision': 'foxconn', 'northern-cyprus': 'cyprus', somaliland: 'somalia', vatican: 'vatican-city', 'sells-to-foxconn-hon-hai': 'sells-to-foxconn', 'mks-instruments': 'mks', 'ferrotec-holdings': 'ferrotec', 'siemens-energy': 'omterra', 'sells-to-xai': 'sells-to-spacexsi-formerly-xai' }[p[0]] || p[0]; h = p.join('/'); var r = REV[p[0]]; if (!h) return { k: '' }; if (/^(few|where|list)$/.test(p[0])) return { k: p[0] }; if (p[0] === 'europe') return { k: 'e', id: 'EU', n: /^\d+$/.test(p[1] || '') ? +p[1] - 1 : 0, slug: 'europe' };
      if (/^sells-to-/.test(p[0])) return D.B[p[0]] ? { k: 'b', id: p[0], slug: p[0] } : { k: '' }; if (p[0] === 'firm' || p[0] === 'not-listed') return { k: 'o', id: p.slice(1).join('/'), at: h }; if (!r) return { k: '' }; if (h === 'china/lithography') return { k: 'l', slug: h };
      return { k: r[0], id: r[1], n: /^\d$/.test(p[1] || '') ? +p[1] - 1 : 0, all: p[1] === 'all', slug: p[0] };
    };
    /* the name of the screen an address opens, for the link back to it. A full list goes back to its own screen */
    V.title = function (hash) { var st = V.state(hash), t = { few: 'Dominant firms', where: 'Where things are made', list: 'All parts and firms' }[st.k]; return t || (st.k && (V.render(st) || {}).h1) || 'Suppliers'; };
    V.render = function (st) { fresh(); var r = view(st); if (r) { r.html = fin(r.html); r.rest = fin(r.rest); } return r; }; var view = function (st) { return st.k === 'e' ? V.country('EU', st.n, 0, D.E) : st.k === 'c' ? V.country(st.id, st.n, st.all) : st.k === 'p' ? V.part(st.id, st.all) : st.k === 'f' ? V.firm(st.id, st.all) : st.k === 'l' ? V.litho() : st.k === 'w' ? V.world(st.id) : st.k === 'o' ? V.off(st.id) : st.k === 'b' ? V.buyer(st.id) : null; };

    /* ---- the search ---- */
    var norm = function (s) { return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, ' ').trim(); }, stem = function (w) { return w.length > 3 ? w.replace(/([^s])s$/, '$1') : w; };
    var STOP = {}; 'who what why how where which can does do is are makes make made making the a an of in for and to so few only anyone else firm firms company companies machine machines chip chips supplier suppliers supply part parts sells sell buys buyer customers customer'.split(' ').forEach(function (w) { STOP[w] = 1; });
    var IX = D.FIND.map(function (e) { var b = e[5] || e[0].replace(/ \(.*\)$/, ''); return { n: e[0], h: e[1], to: e[3], nn: norm(b), nw: norm(b).split(' ').map(stem), sw: norm(e[2]).split(' ').map(stem), first: (e[4] || '').split('|'), buy: /^sells-to-/.test(e[3]) }; }).concat(D.OFF.map(function (o) { return { n: o[0], h: o[5], to: 'firm/' + encodeURIComponent(o[0]), nn: norm(o[0]), nw: norm(o[0]).split(' ').map(stem), sw: [], first: [] }; })).concat(D.TW.map(function (o) { return { n: o[0], h: o[1], to: o[2], nn: norm(o[3]), nw: norm(o[3]).split(' ').map(stem), sw: [], first: [], town: 1 }; }));
    var lev = function (a, b) { if (Math.abs(a.length - b.length) > 2) return 9; var p = [], pp = [], i, j; for (j = 0; j <= b.length; j++) p[j] = j; for (i = 1; i <= a.length; i++) { var q = [i]; for (j = 1; j <= b.length; j++) q[j] = Math.min(p[j] + 1, q[j - 1] + 1, p[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); if (i > 1) for (j = 2; j <= b.length; j++) if (a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) q[j] = Math.min(q[j], pp[j - 2] + 1); pp = p; p = q; } return p[b.length]; };
    /* one word of a question against an entry: its name, then its other words, and in a longer question its country */
    var word1 = function (e, w, long) { return e.nw.indexOf(w) >= 0 ? 1 : w.length > 1 && e.nw.some(function (x) { return x.indexOf(w) === 0; }) ? .9 : e.sw.indexOf(w) >= 0 ? .85 : w.length > 2 && e.sw.some(function (x) { return x.indexOf(w) === 0; }) ? .7 : long && /^Firm, /.test(e.h) && norm(e.h.slice(6)).split(' ').indexOf(w) >= 0 ? .6 : 0; };
    /* the one entry a question that matches nothing comes nearest to: a letter or two off, or right in its first word */
    V.near = function (t) {
      var ws = norm(t).split(' ').filter(function (w) { return w && !STOP[w]; }).map(stem), best = null; if (!ws.length || V.search(t).length) return null;
      // a country's other names count too (holand is Holland), and a country with firms goes before one without
      IX.forEach(function (e) { if (e.buy) return; var sc = 0, first = 0, all = 0, own = e.h === 'Country' && !/^(w:)/.test(REV[e.to] ? REV[e.to][0] + ':' : ''), al = e.h === 'Country' ? e.nw.concat(e.first, e.sw) : e.nw; ws.forEach(function (w, i) { var h = word1(e, w, 1) >= .9 ? 1 : 0; if (!h && w.length > 3) al.forEach(function (x) { if (x.length < 4) return; var d = lev(x, w), ok = d <= 1 || d === 2 && w.length > 6 && x.charAt(0) === w.charAt(0); if (ok) h = Math.max(h, 1 - d * .2); }); if (!i) first = h; if (h) all++; sc += h; }); if (e.h === 'Country' && all < ws.length) return; var v = sc / ws.length + (own ? .05 : 0); if (first && (!best || v > best.s)) best = { n: e.n.replace(/, the firm$/, ''), h: e.h, to: e.to, s: v }; });
      return best && best.s >= .5 ? best : null;
    };
    V.search = function (t) {
      var n = norm(t), out = D.ASK.filter(function (a) { return new RegExp(a[0]).test(n); }).map(function (a) { return { n: a[1], h: '', to: a[2], s: 90 }; }).slice(0, 1), ws = n.split(' ').filter(function (w) { return w && !STOP[w]; }).map(stem); if (!ws.length) ws = n.split(' ').filter(function (w) { return w && !/^(who|what|why|how|the|a|of|is|do|does)$/.test(w); }).map(stem); if (!ws.length || out.length && /^(few|where|list)$/.test(out[0].to) && !/firm|part/.test(n) && ws.length < 2) return out; var key = ws.join(' ');
      var r = IX.map(function (e) { var s = 0; if (e.nn === n || e.nw.join(' ') === key) s = 100; else if (e.first.some(function (x) { return x && (x === n || x.split(' ').map(stem).join(' ') === key); })) s = 96; else if (e.nn.indexOf(key) === 0) s = 82; else { var hit = 0, all = ws.every(function (w) { var h = word1(e, w, ws.length > 1); hit += h; return h; }); if (all) s = 62 * hit / ws.length; } if (e.buy) s *= /\bsells?\b|\bsuppl(y|ies|iers?) (of|to|for)\b/.test(n) ? 1.1 : .7; return { n: e.n, h: e.h, to: e.to, s: s }; })
        .filter(function (x) { return x.s > 30; }).sort(function (a, b) { return b.s - a.s; }); r = r.filter(function (x) { return x.s > r[0].s * .55; });
      return out.concat(r).slice(0, 6);
    };
    return V;
  };
  if (typeof module !== 'undefined') module.exports = make; else root.SUPVIEW = make;
})(this);
