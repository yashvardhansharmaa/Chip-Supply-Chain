/* two chips wired to a shared switch, a line for each link, 18 to an H100. One small isometric engine */
(function () {
  'use strict';
  var $$ = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // the colors are the page's, read again when the theme changes
  var WINE, INK, MUTED, FAINT, WIRE, THEME, html = document.documentElement;
  var hex = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  var mix = function (a, b, t) { a = hex(a); b = hex(b); return 'rgb(' + a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(',') + ')'; };
  var clamp = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var smooth = function (t) { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  var rnd = function (n) { var x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

  var Iso = function (c, ox, oy, s) {
    var o = { s: s };
    o.p = function (x, y, z) { return [ox + (x - z) * 0.8660254 * s, oy + (x + z) * 0.5 * s - y * s]; };
    var poly = function (pts, fill, stroke, lw) { c.beginPath(); pts.forEach(function (q, i) { if (i) c.lineTo(q[0], q[1]); else c.moveTo(q[0], q[1]); }); c.closePath(); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw || 1; c.lineJoin = 'round'; c.stroke(); } };
    o.poly = function (pts, f, st, lw) { poly(pts.map(function (q) { return o.p(q[0], q[1], q[2]); }), f, st, lw); };
    o.box = function (x, y, z, w, h, d, k) {
      var X = x + w, Y = y + h, Z = z + d;
      poly([o.p(x, y, Z), o.p(X, y, Z), o.p(X, Y, Z), o.p(x, Y, Z)], k.l, k.s, k.lw);
      poly([o.p(X, y, z), o.p(X, y, Z), o.p(X, Y, Z), o.p(X, Y, z)], k.r, k.s, k.lw);
      // silicon takes its run of color from the back corner to the front one, as in the pictures
      var top = k.t, a, b, g; if (k.g) { a = o.p(x, Y, z); b = o.p(X, Y, Z); g = c.createLinearGradient(a[0], a[1], b[0] + (b[1] - a[1]) * 0.35, b[1]); k.g.forEach(function (v, i) { g.addColorStop(i / (k.g.length - 1), v); }); top = g; }
      poly([o.p(x, Y, z), o.p(X, Y, z), o.p(X, Y, Z), o.p(x, Y, Z)], top, k.s, k.lw);
    };
    o.line = function (a, b, col, lw, dash) { var p = o.p.apply(0, a), q = o.p.apply(0, b); c.beginPath(); c.moveTo(p[0], p[1]); c.lineTo(q[0], q[1]); c.strokeStyle = col; c.lineWidth = lw || 1; c.setLineDash(dash || []); c.stroke(); c.setLineDash([]); };
    o.dot = function (x, y, z, r, col) { var p = o.p(x, y, z); c.beginPath(); c.arc(p[0], p[1], r, 0, 6.2832); c.fillStyle = col; c.fill(); };
    // an outline
    o.ghost = function (x, y, z, w, h, d) { var X = x + w, Y = y + h, Z = z + d; c.save(); c.globalAlpha = 0.75; [[[x, Y, z], [X, Y, z], [X, Y, Z], [x, Y, Z]], [[x, y, Z], [X, y, Z], [X, Y, Z], [x, Y, Z]], [[X, y, z], [X, y, Z], [X, Y, Z], [X, Y, z]]].forEach(function (f) { poly(f.map(function (q) { return o.p(q[0], q[1], q[2]); }), null, '#2b2e38', 0.8); }); c.restore(); };
    o.flat = function (x, y, z, w, d, f, st, lw) { o.poly([[x, y, z], [x + w, y, z], [x + w, y, z + d], [x, y, z + d]], f, st, lw); };
    return o;
  };
  var M = {
    slate: { t: '#8d929c', l: '#5d6170', r: '#474b58', s: '#33363f', lw: 0.8 },
    mem: { t: '#97999b', l: '#4c4d51', r: '#3d3e42', s: '#2f3034', lw: 0.8 }, // a stack of memory: its plain gray back
    idle: { t: '#57585a', l: '#3b3c3f', r: '#303134', s: '#232427', lw: 0.8 }, // a stack that does not work
    dark: { t: '#5a5e70', l: '#474c5c', r: '#373b49', s: '#2b2e38', lw: 0.8 },
    green: { t: '#c9cbcd', l: '#989b9f', r: '#85888c', s: '#74777b', lw: 0.8 }, // a base: brushed metal, as in the pictures
    die: { g: ['#9a6f6e', '#76529c', '#5f59c4', '#4a93f0'], t: '#6d58ad', l: '#4a4b52', r: '#3b3c42', s: '#2f2b45', lw: 0.8 }, // a processor: silicon
    paper: null, wine: null
  };
  var theme = function () {
    var d = html.getAttribute('data-theme') === 'dark' ? 1 : 2; if (THEME === d) return; THEME = d; var cs = window.getComputedStyle(html), v = function (n) { return cs.getPropertyValue(n).trim(); };
    WINE = v('--accent'); INK = v('--ink'); MUTED = v('--muted'); FAINT = v('--line-2'); WIRE = d === 1 ? '#7d5338' : '#dcb89f';
    M.paper = d === 1 ? { t: '#d8d5cb', l: '#bdb9ad', r: '#a5a195', s: '#5b5850', lw: 0.9 } : { t: '#faf9f6', l: '#edece6', r: '#dfddd5', s: '#77756e', lw: 0.9 };
    M.wine = d === 1 ? { t: '#c9606d', l: '#a8414b', r: '#85313b', s: '#4a1a21', lw: 0.8 } : { t: '#a5475a', l: '#7a1f2b', r: '#621722', s: '#4f121b', lw: 0.8 };
  };
  var tint = function (m, w, t) { return { t: mix(m.t, w.t, t), l: mix(m.l, w.l, t), r: mix(m.r, w.r, t), s: m.s, lw: m.lw }; };

  /* two chips and a shared switch: every one of a chip's links, one line each */
  var hub = function (c, W, H, t, cv) {
    var n = +cv.dataset.n, s = Math.min(W / 17.4, H / 11.6), I = Iso(c, W / 2 - 1.55 * 0.866 * s, H / 2 - 4.05 * s, s), xs = [0, 5.6], zb = 6.1, pt = 0.178, k;
    xs.forEach(function (x) {
      I.box(x, 0, 0, 3.6, 0.35, 3.6, M.green); I.box(x + 0.8, 0.35, 0.8, 2, 0.35, 2, M.die);
      [[0.14, 0.24], [0.14, 1.42], [0.14, 2.6], [2.92, 0.24], [2.92, 1.42], [2.92, 2.6]].forEach(function (m, n) { I.box(x + m[0], 0.35, m[1], 0.54, 0.42, 0.76, n === 5 ? M.idle : M.mem); });
      for (k = 0; k < n; k++) { var q = x + 1.8 + (k - (n - 1) / 2) * pt; I.line([q, 0.05, 3.6], [q, 0.05, zb], '#b0602a', W < 300 ? 0.9 : 1.2); }
    });
    I.box(-0.7, 0, zb, 10.6, 0.5, 1.7, { t: '#c0c3c6', l: '#8c9095', r: '#73777c', s: '#55585c', lw: 0.8 });
  };

  /* start(cv) sizes one canvas and draws it. Nothing here is drawn before its question is opened */
  window.MECH = { start: function (cv) {
    var c = cv.getContext('2d'), size = function () { if (!cv.isConnected || !cv.clientWidth) return; var d = Math.min(3, window.devicePixelRatio || 1), W = cv.clientWidth, H = cv.clientHeight; cv.width = Math.round(W * d); cv.height = Math.round(H * d); c.setTransform(d, 0, 0, d, 0, 0); theme(); c.clearRect(0, 0, W, H); hub(c, W, H, 0, cv); };
    cv._size = size; size(); if (document.fonts) document.fonts.ready.then(size);
  } };
})();
