/* Figure 5, two Ascends turned together: 28 rendered views of each chip, two degrees apart. The labels stand still, and their
   lines follow the parts. Without this file each chip is a still picture with its labels. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement, tw = D.querySelector('.as'); if (!tw) return;
    var N = 28, Y0 = -58, STEP = 2, REST = 13, base = tw.dataset.dir, at = REST, goal = REST, view = REST, raf = 0, drag = null, sets = {}, asked = false, turned = false;
  var cells = [].map.call(tw.querySelectorAll('.tw-c'), function (c) { return { k: c.dataset.c, box: c.querySelector('.tw-d'), cv: c.querySelector('canvas'), im: c.querySelectorAll('img'), sv: c.querySelector('.as-g'), up: c.querySelector('.l1'), dn: c.querySelector('.l2') }; });
  /* the camera of the pictures (build/render/asc.py): 640 by 440, 5.1 px to a millimeter, 30 degrees up, 1400 mm away, aimed 9 mm above the table */
  var EL = Math.PI / 6, DIST = 1400, TH = 640 / 5.1 / 2 / DIST;
  function proj(i, x, y, z) {
    var az = (Y0 + STEP * i) * Math.PI / 180, sa = Math.sin(az), ca = Math.cos(az), se = Math.sin(EL), ce = Math.cos(EL), B = [sa * ce, se, ca * ce], R = [ca, 0, -sa], U = [-sa * se, ce, -ca * se], p = [x, y - 9, z], dot = function (a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }, d = DIST - dot(p, B);
    return [320 + dot(p, R) / d / TH * 320, 220 - dot(p, U) / d / TH * 320];
  }
  // which part each line ends on, in millimeters from the middle of the chip: x, height, z
  var ENDS = { a: { up: [[11.6, 27, -15.7], [27, 24.5, 1]], dn: [[10, 3.6, 30]] }, b: { up: [[15.8, 18.9, 4]], dn: [[6.7, 18.9, 23.5], [24, 3.6, 30]] } };
  var TIGHT = { a: { up: [[23.7, 27, -15.7], [30, 24.5, 2]], dn: [[0, 3.6, 30]] }, b: { up: [[15.8, 18.9, 4]], dn: [[-6.7, 18.9, 23.5], [-20, 3.6, 30]] } };
  var f1 = function (v) { return Math.round(v * 10) / 10; };
  function place(c) { var w = c.box.clientWidth, h = c.box.clientHeight, k = w < 400 ? w / 640 * 1.1 : w / 640; return { w: w, h: h, k: k, x: (w - 640 * k) / 2, y: (h - 440 * k) * (w < 400 ? 0.86 : 0.62) }; } // the picture inside its panel: the same numbers as in ascends.css
  function lines(c) {
    var g = place(c), E = (g.w < 400 ? TIGHT : ENDS)[c.k], halo = '', line = '', dots = '', b = c.box.getBoundingClientRect(), side = function (list, lab, up) {
      var t = lab.querySelector('b'), r = D.createRange(); r.selectNodeContents(t); r = r.getBoundingClientRect(); var q = D.createRange(); q.selectNodeContents(lab); q = q.getBoundingClientRect(); var words = up ? q.right - b.left + 5 : q.left - b.left - 5, L = lab.getBoundingClientRect(), y = f1(r.top - b.top + r.height / 2), edge = up ? r.right - b.left + 4 : r.left - b.left - 4, from = up ? edge + 8 : edge - 8;
      var P = list.map(function (p) { var q = proj(view, p[0], p[1], p[2]); return [f1(g.x + q[0] * g.k), f1(g.y + q[1] * g.k)]; });
      P.forEach(function (p) { if (up ? p[0] >= edge : p[0] <= edge) from = up ? Math.min(from, p[0]) : Math.max(from, p[0]); });
      P.forEach(function (p) { // a part that stands under or over its label gets a line straight from it
        var d = (up ? p[0] < words : p[0] > words) ? 'M' + p[0] + ' ' + f1(up ? L.bottom - b.top + 4 : L.top - b.top - 4) + 'V' + p[1] : 'M' + f1(from) + ' ' + y + 'H' + p[0] + 'V' + p[1];
        halo += '<path class="as-h" d="' + d + '"/>'; line += '<path class="as-l" d="' + d + '"/>'; dots += '<circle cx="' + p[0] + '" cy="' + p[1] + '" r="4"/>';
      });
    };
    side(E.up, c.up, true); side(E.dn, c.dn, false); c.sv.setAttribute('viewBox', '0 0 ' + g.w + ' ' + g.h); c.sv.innerHTML = halo + line + dots;
  }
  var th = function () { return H.getAttribute('data-theme') === 'dark' ? 'd' : 'l'; };
  // a phone, or a browser that saves data, gets every second view and a smaller picture
  var lean = W.matchMedia('(max-width: 719px)').matches || !!(navigator.connection && navigator.connection.saveData);
  function set(k) { // the views of one chip, those near the rest first
    var id = k + th(); if (sets[id]) return sets[id]; var s = sets[id] = [], order = []; for (var i = lean ? 1 : 0; i < N; i += lean ? 2 : 1) order.push(i); order.sort(function (a, b) { return Math.abs(a - REST) - Math.abs(b - REST); });
    cells.forEach(function (c) { if (c.k === k) [].forEach.call(c.im, function (m) { if (m.complete && m.naturalWidth && getComputedStyle(m).display !== 'none') s[REST] = m; }); }); // the still is the first of them
    var n = 0, next = function () { if (n >= order.length) return; var i = order[n++], m = new Image(); m.onload = function () { s[i] = m; if (turned) go(); next(); }; m.onerror = next; m.src = base + id + (lean ? '/s/' : '/') + (i < 10 ? '0' : '') + i + '.webp'; }; next(); next(); next(); return s;
  }
  function paint() {
    cells.forEach(function (c) {
      var i = Math.round(at), s = turned ? set(c.k) : [], m = s[i]; for (var d = 1; d < N && turned && !m; d++) { m = s[i - d] || s[i + d]; if (m) i = s[i - d] ? i - d : i + d; }
      view = turned && m ? i : REST; lines(c); if (!m) return; // the lines go with the view that is shown
      var q = Math.min(2, W.devicePixelRatio || 1), w = Math.round(c.cv.clientWidth * q), h = Math.round(c.cv.clientHeight * q); if (c.cv.width !== w || c.cv.height !== h) { c.cv.width = w; c.cv.height = h; }
      var x = c.cv.getContext('2d'); x.clearRect(0, 0, w, h); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, w, h); c.box.classList.add('go');
    });
  }
  function go() { if (!raf) raf = requestAnimationFrame(function () { raf = 0; var d = goal - at; at = Math.abs(d) < 0.05 ? goal : at + d * 0.35; paint(); if (at !== goal) go(); }); }
  var lim = function (v) { return Math.max(0, Math.min(N - 1, v)); };
  function ask() { if (asked) return; asked = true; cells.forEach(function (c) { set(c.k); }); }
  tw.addEventListener('pointerdown', function (e) { if (e.button || e.target.closest('a')) return; ask(); drag = { x: e.clientX, at: goal, go: false, id: e.pointerId }; });
  tw.addEventListener('pointermove', function (e) { if (!drag) return; var dx = e.clientX - drag.x; if (!drag.go && Math.abs(dx) > 5) { drag.go = turned = true; tw.classList.add('drag'); try { tw.setPointerCapture(drag.id); } catch (x) { } } if (drag.go) { goal = lim(drag.at - dx * 0.075); go(); } });
  var up = function () { if (!drag) return; drag = null; tw.classList.remove('drag'); goal = Math.round(goal); go(); }; tw.addEventListener('pointerup', up); tw.addEventListener('pointercancel', up);
  tw.addEventListener('keydown', function (e) { if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return; e.preventDefault(); ask(); turned = true; goal = lim(Math.round(goal) + (e.key === 'ArrowLeft' ? 1 : -1)); go(); });
  W.addEventListener('resize', paint); new MutationObserver(function () { if (asked) cells.forEach(function (c) { set(c.k); }); if (turned) cells.forEach(function (c) { c.box.classList.remove('go'); }); paint(); }).observe(H, { attributes: true, attributeFilter: ['data-theme'] });
  // the views load when a mouse comes to the figure, or at the first touch
  if (!lean) tw.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse') ask(); }); tw.addEventListener('focus', ask);
  paint(); if (D.fonts) D.fonts.ready.then(paint);
  W.__as = { to: function (i) { ask(); turned = true; goal = at = lim(i); paint(); }, have: function () { return cells.map(function (c) { return (sets[c.k + th()] || []).filter(Boolean).length; }); }, all: lean ? 14 : 28 }; // for the page's own pictures
})();
