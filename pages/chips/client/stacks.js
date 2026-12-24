/* chips6: stacks of paper. Paper always means a figure on paper, the most a chip could do. One pile for each chip, with the
   chip on top, and a sheet to the amount printed under them. "What makes one better?" sets the two or three chips picked at the top. */
(function () {
  'use strict';
  var D = document, WN = window, CK = WN.CK, W = WN.PAIR_WORDS, st = D.getElementById('stacks');
  var $$ = function (s, r) { return Array.prototype.slice.call((r || D).querySelectorAll(s)); }, NS = 'http://www.w3.org/2000/svg';
  var STILL = WN.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var el = function (t, a, p) { var e = D.createElementNS(NS, t); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; };
  var P = function (x, y) { return x.toFixed(1) + ' ' + y.toFixed(1); };
  var rnd = function (n) { var v = Math.sin(n * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
  /* cols: [{ id, x, key }], g: { sheet: the pile's width, max: the largest value, step: what one sheet stands for }.
     Every sheet is one thin slab, in one of three close papers, up to 1 px out of line. The top stands at the exact value, and
     the last sheet is cut to fit. The colors are the page's, so they follow the theme */
  var Pile = function (host, cols, g) {
    var w = host.clientWidth, H = host.clientHeight, a = g.sheet / 2, b = a * Math.tan(Math.PI / 6), k = g.sheet / 146, G = H - b - 12, U = (G - b - 26 * k - 4) / g.max, small = w < 500; host.innerHTML = '';
    var svg = el('svg', { 'class': 'bk', width: w, height: H, 'aria-hidden': 'true' }, host), line = 'pa-e' + (small ? ' sm' : '') + ' e';
    var q = cols.map(function (o, n) {
      var e = el('g', {}, svg), z = { x: o.x, n: n, on: 0, sheets: [] }, c = CK.byId(o.id);
      el('path', { 'class': 'pa-s', d: 'M' + P(o.x - a - 3, G + 3) + 'L' + P(o.x, G - b) + 'L' + P(o.x + a + 3, G + 3) + 'L' + P(o.x, G + b + 7) + 'Z' }, e);
      z.f = el('g', {}, e); z.e = el('g', {}, e); z.l = el('path', {}, e); z.r = el('path', {}, e); z.t = el('path', { 'class': 'pa-t' + (o.key ? ' key' : '') }, e);
      z.st = c && c.layout ? CK.pic(c, (c.layout.waferScale ? k * 0.36 : k) * 0.86) : null; if (z.st) { z.ch = D.createElement('div'); z.ch.className = 'sk-c'; z.ch.innerHTML = z.st.svg; host.appendChild(z.ch); } return z;
    });
    var left = function (s, y1, y0) { return 'M' + P(s - a, y1) + 'L' + P(s, y1 + b) + 'V' + (y0 + b).toFixed(1) + 'L' + P(s - a, y0) + 'Z'; }, right = function (s, y1, y0) { return 'M' + P(s + a, y1) + 'L' + P(s, y1 + b) + 'V' + (y0 + b).toFixed(1) + 'L' + P(s + a, y0) + 'Z'; };
    // a whole sheet is drawn once and stays. When a pile moves, sheets are only shown or put away, and the last one is cut again
    var sheet = function (o, i) {
      var s = o.x + (rnd(o.n * 37.7 + i * 12.9) * 2 - 1) * (small ? 0.6 : 1), y0 = G - i * g.step * U, y1 = y0 - g.step * U, m = i % 3;
      return [el('path', { 'class': 'pa-l' + m, d: left(s, y1, y0) }, o.f), el('path', { 'class': 'pa-r' + m, d: right(s, y1, y0) }, o.f), el('path', { 'class': line + Math.floor(rnd(o.n * 5.3 + i * 3.7) * 3), d: 'M' + P(s - a, y1) + 'L' + P(s, y1 + b) + 'L' + P(s + a, y1) }, o.e)];
    };
    this.draw = function (vals) {
      q.forEach(function (o, n) {
        var v = vals[n], x = o.x, y = G - v * U, N = Math.max(0, Math.ceil(v / g.step - 1e-6) - 1), i, y0 = G - N * g.step * U;
        for (i = o.on; i < N; i++) { if (o.sheets[i]) o.sheets[i].forEach(function (p) { p.style.display = ''; }); else o.sheets[i] = sheet(o, i); }
        for (i = N; i < o.on; i++) o.sheets[i].forEach(function (p) { p.style.display = 'none'; });
        o.on = N; o.l.setAttribute('class', 'pa-l' + N % 3); o.r.setAttribute('class', 'pa-r' + N % 3); o.l.setAttribute('d', left(x, y, y0)); o.r.setAttribute('d', right(x, y, y0));
        o.t.setAttribute('d', 'M' + P(x - a, y) + 'L' + P(x, y - b) + 'L' + P(x + a, y) + 'L' + P(x, y + b) + 'Z');
        if (o.ch) o.ch.style.transform = 'translate(' + (x - o.st.ox).toFixed(1) + 'px,' + (y - o.st.oy).toFixed(1) + 'px)';
      });
    };
  };
  var wide = function () { return WN.innerWidth >= 900; };

  /* ---- any two chips, in the comparison ---- */
  var duo = function (host, r) {
    var a = r.a, b = r.b, f = host.getAttribute('data-duo'), p = W.prec(a, b), v = f === 'arith' ? [p.a, p.b] : [a.bw, b.bw], w = host.clientWidth, s = Math.min(wide() ? 190 : 132, w / 2 - 16), c2 = (w + (wide() ? 44 : 16)) / 2;
    new Pile(host, [{ id: a.id, x: s / 2 }, { id: b.id, x: c2 + s / 2 }], { sheet: s, max: Math.max(v[0], v[1]), step: W.sheet(Math.max(v[0], v[1])) }).draw(v);
  };

  /* ---- links: the chip, its lines and what they end at. A line for each 50 billion bytes a second, one spacing for both chips.
     Nvidia's end at a shared switch, AMD's at seven other chips, one link each, and the others fade out ---- */
  var KX = Math.SQRT1_2, KY = Math.sqrt(1 / 6), KZ = Math.sqrt(2 / 3), uid = 0;
  var links = function (host, r) {
    var w = host.clientWidth, H, col = (w - (wide() ? 44 : 16)) / 2, c2 = (w + (wide() ? 44 : 16)) / 2, RUN = 44, SW = 15; host.innerHTML = '';
    var two = [r.a, r.b].map(function (c) { var L = c.layout, s = L && !L.waferScale ? L.substrate : [66, 66]; return { c: c, a: s[0], b: s[1], drawn: !!(L && !L.waferScale), g: c.lkb ? Array.apply(null, Array(c.lkb[0])).map(function () { return c.lkb[1] / 50; }) : c.lk != null ? [c.lk / 50] : [], end: c.lkw === 'switch' || c.lkw === 'mesh' ? SW : 0 }; });
    var many = two.filter(function (z) { return z.g.length; }), p = Math.min.apply(null, many.map(function (z) { return z.g.length > 1 ? z.a / z.g.length * 0.78 / Math.ceil(z.g[0]) : (z.a - 5) / Math.ceil(z.g[0]); }).concat([3.4]));
    var k = Math.min.apply(null, many.map(function (z) { return col / (KX * (z.a + z.b + RUN + z.end) + 2); }).concat([2.7])), line = Math.min(1.3, p * k * KX * 0.5), svg; H = Math.ceil(Math.max.apply(null, many.map(function (z) { return KY * (z.a + z.b + RUN + z.end) + 8; })) * k) + 14; host.style.height = H + 'px'; svg = el('svg', { 'class': 'bk', width: w, height: H, 'aria-hidden': 'true' }, host);
    many.forEach(function (z) {
      var x0 = (z === two[0] ? 0 : c2) + KX * (z.a / 2 + z.b / 2 + RUN + z.end) * k + 1, y0 = H - 6 - KY * (z.a / 2 + z.b / 2 + RUN + z.end) * k, q = function (x, y, h) { return (x0 + KX * (x - y) * k).toFixed(1) + ' ' + (y0 + (KY * (x + y) - KZ * (h || 0)) * k).toFixed(1); };
      var slab = function (x, y, h0, wd, dp, h, cl) { var X = x + wd, Y = y + dp, T = h0 + h; el('path', { 'class': cl + '-t', d: 'M' + q(x, y, T) + 'L' + q(X, y, T) + 'L' + q(X, Y, T) + 'L' + q(x, Y, T) + 'Z' }, svg); el('path', { 'class': cl + '-l', d: 'M' + q(x, Y, h0) + 'L' + q(X, Y, h0) + 'L' + q(X, Y, T) + 'L' + q(x, Y, T) + 'Z' }, svg); el('path', { 'class': cl + '-r', d: 'M' + q(X, y, h0) + 'L' + q(X, Y, h0) + 'L' + q(X, Y, T) + 'L' + q(X, y, T) + 'Z' }, svg); };
      if (!z.drawn) el('path', { 'class': 'lk-n', d: 'M' + q(-z.a / 2, -z.b / 2) + 'L' + q(z.a / 2, -z.b / 2) + 'L' + q(z.a / 2, z.b / 2) + 'L' + q(-z.a / 2, z.b / 2) + 'Z' }, svg);
      var fade = ''; if (!z.end) { var e0 = q(0, z.b / 2).split(' '), e1 = q(0, z.b / 2 + RUN).split(' '), gd = 'lkf' + (++uid), lg = el('linearGradient', { id: gd, gradientUnits: 'userSpaceOnUse', x1: e0[0], y1: e0[1], x2: e1[0], y2: e1[1] }, svg); el('stop', { offset: '0.3', 'class': 'lk-g' }, lg); el('stop', { offset: '1', 'class': 'lk-g', 'stop-opacity': '0' }, lg); fade = 'stroke:url(#' + gd + ')'; }
      z.g.forEach(function (n, i) { var cx = z.g.length > 1 ? (i + 0.5 - z.g.length / 2) * z.a / z.g.length : 0, m = Math.ceil(n - 1e-6), j; for (j = 0; j < m; j++) { var x = cx + (j - (m - 1) / 2) * p; el('path', { 'class': 'lk-w' + (n - j < 1 ? ' part' : ''), 'stroke-width': line.toFixed(2), style: fade, d: 'M' + q(x, z.b / 2) + 'L' + q(x, z.b / 2 + RUN) }, svg); } });
      if (z.c.lkw === 'switch') { var half = Math.max(z.a / 2, 0); slab(-half, z.b / 2 + RUN, 0, half * 2, SW, 4, 'lk-s'); }
      if (z.c.lkw === 'mesh') z.g.forEach(function (n, i) { var u = z.a / z.g.length, s = u * 0.8, x = (i - z.g.length / 2) * u + (u - s) / 2, y = z.b / 2 + RUN; slab(x, y, 0, s, s, 1, 'lk-b'); slab(x + s * 0.22, y + s * 0.22, 1, s * 0.56, s * 0.56, 1, 'lk-d'); });
      if (z.drawn) { var l = CK.pic(CK.byId(z.c.id), k), n = D.createElement('div'); n.className = 'sk-c'; n.innerHTML = l.svg; n.style.transform = 'translate(' + (x0 - l.ox).toFixed(1) + 'px,' + (y0 - l.oy).toFixed(1) + 'px)'; host.appendChild(n); }
    });
  };

  /* ---- the chips picked above, for training and for inference. Each job has its own unit, so its paper is cut anew, and grows once ---- */
  var S = { job: 'training' }, V = WN.PAIR_VIEW, fig = st.parentNode, raf = 0, was = '';
  var ease = function (t) { return 1 - Math.pow(1 - t, 3); };
  var words = function () { $$('#job [data-for]').forEach(function (n) { n.hidden = n.getAttribute('data-for') !== S.job; }); $$('#job [data-job]').forEach(function (n) { n.setAttribute('aria-selected', n.getAttribute('data-job') === S.job); }); };
  var build = function () {
    var P = WN.PAIR && WN.PAIR.S; if (!P || !P.r) return; WN.cancelAnimationFrame(raf); var J = {}; ['training', 'answers'].forEach(function (j) { var d = J[j] = V.job(P.r, P.c, j), q = function (s) { return fig.querySelector(s + ' [data-for="' + j + '"]'); }; q('.sk-t').textContent = d.title; q('.sk-n').innerHTML = d.names; q('figcaption').textContent = d.note; });
    var d = J[S.job], n = d.cs.length, w = st.clientWidth, z = WN.innerWidth >= 1280 ? st.clientHeight / 540 : 1 /* the piles grow whole with the section (page.css) */, s = Math.min((wide() ? 176 : 118) * z, w / n - 12), gap = Math.min(w / n, 270 * z), v = d.v.map(function (x) { return x || 0; }), id = S.job + d.cs.map(function (c) { return c.slug; }).join(); if (!w || !d.max) { st.innerHTML = ''; return; }
    var pile = new Pile(st, d.cs.map(function (c, i) { return { id: c.id, key: i === d.top, x: w / 2 + (i - (n - 1) / 2) * gap }; }), { sheet: s, max: d.max * 1.1, step: d.step }), box = st.getBoundingClientRect(), seen = box.top < WN.innerHeight && box.bottom > 0;
    if (was === id || STILL || !seen) { was = id; pile.draw(v); return; } was = id;
    var t0 = null, step = function (m) { if (t0 === null) t0 = m; var t = Math.min(1, (m - t0) / 800), k = 0.35 + 0.65 * ease(t); pile.draw(v.map(function (x) { return x * k; })); if (t < 1) raf = WN.requestAnimationFrame(step); }; step(WN.performance.now()); raf = WN.requestAnimationFrame(step);
  };
  WN.STACKS = { S: S, build: build, duo: duo, links: links, set: function (job) { S.job = job; words(); build(); } };
})();
