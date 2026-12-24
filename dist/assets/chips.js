/* AI Chips' old addresses (until 22 December 2026): the home page's view (#/landscape?pick=a,b&measure=mem, sent here by
   src/preroute.js) and the static page that stood at this address (#nvidia-h100, #nvidia-h100-sources, #specs). Each becomes the
   new page's own before anything reads it, so a link or a bookmark made then still lands on its chip, its pair or the list. */
(function (WN) {
  'use strict';
  var by = {}, SORT = { fp16: 'arithmetic', bw: 'memory-speed', mem: 'memory' }; WN.PAIR_CHIPS.forEach(function (c) { by[c.id] = c.slug; });
  // the new address, '' for the top of the page, or null for an address that is not an old one
  var now = function (h) {
    var m = /^\/(?:landscape|ai-chips)\/?(?:\?(.*))?$/.exec(h), q = {}, l;
    if (m) {
      (m[1] || '').split('&').forEach(function (x) { var i = x.indexOf('='); if (i > 0) q[x.slice(0, i)] = x.slice(i + 1); });
      l = (q.pick || '').split(',').map(function (x) { return by[x]; }).filter(Boolean);
      return l.length > 1 && l[0] !== l[1] ? l[0] + '-and-' + l[1] : l.length ? 'all/' + l[0] : SORT[q.measure] ? 'all/by-' + SORT[q.measure] + '-down' : '';
    }
    m = /^(.+?)(?:-sources|-s\d+)?$/.exec(h); if (m && by[m[1]]) return 'all/' + by[m[1]];
    return h === 'specs' || h === 'fp16-timeline' ? 'all' : h === 'chip-sources' ? 'sources' : null;
  };
  var read = function () { var h = WN.location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { } return now(h); }, a = read();
  if (a !== null) WN.history.replaceState(null, '', WN.location.pathname + WN.location.search + (a ? '#' + a : ''));
  WN.addEventListener('hashchange', function () { var b = read(); if (b !== null) WN.location.replace('#' + b); });
})(window);

/* chips6: where the two chips of the first screen stand, and how large the question is set. make.js prints this file inside the
   page, right after the first screen, so the first paint at any width is the finished one. pair.js uses it after every change. */
(function (WN) {
  'use strict';
  var KX = Math.SQRT1_2, KY = Math.sqrt(1 / 6), GAP = 11;
  // f: { a, b, wafer } in millimetres, or null where the maker has not published the package
  var box = function (f, cx, cy) { var x = KX * (cx - cy), y = KY * (cx + cy), R = f.a / 2 * 1.02, w = f.wafer ? R : KX * (f.a + f.b) / 2, h = f.wafer ? R * KY / KX : KY * (f.a + f.b) / 2; return { x: x, y: y, l: x - w, r: x + w, t: y - h, b: y + h }; };
  /* One table, seen from above at an angle: back edges on one line, GAP apart, the first chip at the upper left. A wafer is a
     circle 300 mm across. o: { phone, wa, wb, lh, eh, most } the widths of the two names, their height, the height of the estimate line, the most pixels to a millimeter */
  WN.LAY = function (A, B, w, h, o) {
    var both = A && B, p = o.phone, one = p ? 92 : 122, res = {}, top = 7, foot = 5, a = A && box(A, A.a / 2, A.b / 2), b = B && box(B, (both ? A.a + GAP : 0) + B.a / 2, B.b / 2), l = Math.min(a ? a.l : 1e9, b ? b.l : 1e9), r = Math.max(a ? a.r : -1e9, b ? b.r : -1e9), t = Math.min(a ? a.t : 1e9, b ? b.t : 1e9), d = Math.max(a ? a.b : -1e9, b ? b.b : -1e9);
    // a chip with no drawing takes a line of its own, above or below the other
    var bare = !A && !B, y0 = 0, est = bare ? 0 : o.eh; if (bare) { res.h = p ? 2 * one + 40 : h; res.na = [0, p ? 12 : 40]; res.nb = p ? [0, one + 32] : [Math.round(w / 2) + 10, 40]; return res; }
    var room = p ? 1e9 : h - est - 10 - (both ? 0 : one + 20), k = Math.min(w / (r - l), room / (d - t + top + foot), p ? (both ? 3.6 : 2.9) : o.most || 6); if (!both && !A) y0 = one + 20;
    var ox, oy, less = 0, put = function () { ox = p && !less ? (w - (l + r) * k) / 2 : both || !A ? w - r * k : -l * k; oy = y0 + (top - t) * k; res.k = k; }; put();
    // how low a chip reaches on the page at x: along its two front edges, or along the wafer's rim. The left edge can be run on past the corner
    var low = function (q, f, x, on) { x = (x - ox) / k; var hw = q.r - q.x, hh = q.b - q.y, fx = q.x + KX * (f.a - f.b) / 2, y; if (x < q.l || x > q.r) return -1e9; if (f.wafer) y = on && x > q.x ? q.b : q.y + hh * Math.sqrt(1 - Math.pow((x - q.x) / hw, 2)); else y = x < fx ? q.b - (fx - x) * KY / KX : on ? q.b : q.b - (x - fx) * KY / KX; return oy + (y + 2.2) * k; };
    // and how high it reaches there
    var high = function (q, f, x) { x = (x - ox) / k; if (x < q.l || x > q.r) return 1e9; var hw = q.r - q.x, bx = q.x - KX * (f.a - f.b) / 2; return oy + (f.wafer ? q.y - (q.b - q.y) * Math.sqrt(1 - Math.pow((x - q.x) / hw, 2)) : q.t + Math.abs(x - bx) * KY / KX) * k; };
    // a name stands under the middle of its chip's front left edge, 8 px from it, set to the right. It never crosses the margin, and
    // where it would run into the first chip it slides along its own chip's edge until it is clear
    var name = function (q, f, wd, first) {
      var x = Math.max(wd, ox + (q.x - KX * f.b / 2) * k), y, left, i, hit = function () { for (i = 0; i <= 8; i++) if (first && y < low(a, A, x - wd * i / 8) + 5) return true; var n = first && res.la, s = n && (n[2] ? 0 : n[0] - o.wa); return !!n && x - wd < s + o.wa + 8 && x > s - 8 && y < n[1] + o.lh && y + o.lh > n[1]; };
      left = x === wd; for (y = low(q, f, x, true) + 8; hit() && x < ox + q.x * k + wd / 2; y = low(q, f, x, true) + 8) x += 3; return left && x === wd ? [0, y, 1] : [x, y, 0]; };
    // a small first chip can leave its own name no room at the margin. Both chips are then drawn a little smaller
    var tight = function () { var n = name(a, A, o.wa), i; for (i = 0; i <= 8; i++) if (n[1] + o.lh > high(b, B, (n[2] ? 0 : n[0] - o.wa) + (o.wa + 8) * i / 8) - 4) return true; return false; };
    var k0 = k, side = false; while (both && less < 14 && tight()) { less++; k *= 0.97; put(); }
    if (both && tight()) { side = true; k = k0; put(); for (less = 1; less < 20 && ox + a.l * k - 8 < o.wa; less++) { k *= 0.97; put(); } } // still no room beside a wafer on a small phone: the name goes to the left of its chip
    if (a) { res.a = [ox + a.x * k, oy + a.y * k]; res.la = side ? [Math.max(o.wa, ox + a.l * k - 8), oy + (a.y + 1) * k - o.lh / 2, 0] : name(a, A, o.wa); } if (b) { res.b = [ox + b.x * k, oy + b.y * k]; res.lb = name(b, B, o.wb, both); }
    var end = oy + (d + foot) * k, names = Math.max(res.la ? res.la[1] : 0, res.lb ? res.lb[1] : 0) + o.lh; if (!A) res.na = [0, p ? 8 : 24]; if (!B) { res.nb = p ? [0, Math.max(end, names) + 6] : [Math.max(0, w - 420), Math.max(end + 14, h - est - 10 - one)]; end = res.nb[1] + one; }
    // on a phone the estimate line stands at the left, beside the second chip's front corner when there is room
    if (p) { var i, at = names + 4; for (i = 0; i <= 180; i += 12) { if (a) at = Math.max(at, low(a, A, i) + 6); if (b) at = Math.max(at, low(b, B, i) + 6); } if (!B) at = Math.max(at, end); res.h = Math.max(end, at + est); } else res.h = Math.min(h, Math.max(end, names) + 10 + est); return res;
  };
  // reads the first screen, puts its chips, names and estimate line where they belong, and sets the height of the picture
  WN.SET = function (pic) {
    var q = function (s) { return pic.querySelector(s); }, A = q('.ch.a:not(.out)'), B = q('.ch.b:not(.out)'), na = q('.d-lab.a'), nb = q('.d-lab.b'), est = q('.est'), p = WN.innerWidth < 900, paper = document.documentElement.classList.contains('paper'), big = WN.innerWidth >= 1280 && !paper, foot = function (n) { if (!n) return null; var f = n.getAttribute('data-f').split(','); return { a: +f[0], b: +f[1], wafer: +f[2] }; };
    var wide = function (n) { var b = n.querySelector('b'); return b ? b.offsetWidth : 0; }, mv = function (x, y) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)'; };
    // from 1280 px the picture is as high as what the section has left under the question (page.css), and lower in a window too short for it. On paper it has its first height
    var css = function (n, k) { return parseFloat(WN.getComputedStyle(n)[k]) || 0; }, d = pic.parentNode, high = big ? Math.min(WN.innerHeight * 1.25 - 455, WN.innerHeight - 64 - css(d, 'paddingTop') - css(d, 'paddingBottom') - d.querySelector('.d-q').offsetHeight - css(pic, 'marginTop') - 1) : paper ? 515 : Math.min(515, (WN.innerHeight - 296) * 0.92);
    var g = WN.LAY(foot(A), foot(B), pic.clientWidth, Math.max(386, high), { phone: p, wa: wide(na), wb: wide(nb), lh: p ? 38 : big && na.querySelector('b') ? 2 * css(na.querySelector('b'), 'fontSize') : 48, most: big ? Math.min(7, 6 * Math.max(1, pic.clientWidth / 723)) : 6 /* past 7 the pictures of small chips turn soft on a sharp screen */, eh: est.textContent ? est.offsetHeight : 0 });
    [[A, g.a], [B, g.b]].forEach(function (z) { if (!z[0]) return; var s = g.k / +z[0].getAttribute('data-ref'), o = z[0].getAttribute('data-o').split(','); z[0].style.transform = mv(z[1][0] - o[0] * s, z[1][1] - o[1] * s) + ' scale(' + s.toFixed(4) + ')'; });
    [[na, g.la, g.na], [nb, g.lb, g.nb]].forEach(function (z) { var bare = !z[1], at = z[1] || z[2]; z[0].classList.toggle('bare', bare); z[0].style.width = !A && !B && !p ? Math.floor(pic.clientWidth / 2 - 20) + 'px' : ''; z[0].classList.toggle('left', bare || !!at[2]); z[0].style.transform = mv(at[0], at[1]); });
    pic.style.height = Math.ceil(g.h) + 'px'; return g;
  };
  // the question on one line from 1280 px up, in the largest of these sizes that fits, each larger by what the page's own size is larger than
  // the first (page.css). The line keeps its height. On paper the question wraps
  WN.ASK = function (n) { var l = [47, 42, 40, 37, 34], i, z; n.style.fontSize = ''; n.style.whiteSpace = ''; if (WN.innerWidth < 1280 || document.documentElement.classList.contains('paper')) return; z = parseFloat(WN.getComputedStyle(n).fontSize) / 47; n.style.whiteSpace = 'nowrap'; for (i = 0; i < l.length; i++) { n.style.fontSize = (l[i] * z).toFixed(2) + 'px'; if (n.scrollWidth <= n.clientWidth) return l[i]; } n.style.whiteSpace = ''; return 0; };
})(typeof window === 'undefined' ? module.exports : window);

/* chips6: the chips, drawn by the chapters' own plate kit (/assets/kit.js) from data/landscape-layouts.json, as round four's
   kit2.js draws them. The model is cut into four layers (the board with its interposer, the memory behind, the logic, the
   memory in front) so a part can lift off the package while the rest stays. One mark has one meaning: memory drawn pale with
   a dotted edge has no published number of stacks. A site a maker leaves unused is left empty, and an interposer whose
   material is not published is a plain gray. Every position and size is an estimate unless the plate says otherwise. A site that is filled and
   does not work is an empty outline. */
(function () {
  'use strict';
  var P = window.PLATE, D = P.D, CK = window.CK = {}, chips = window.PAIR_CHIPS.map(function (c) { return { id: c.id, slug: c.slug, pic: c.pic, xp: c.xp, layout: c.layout, memory: { stacks: c.stacks }, package: { type: c.pkg }, die: {} }; });
  // the logic and the memory in two plain grays, as chapter 10's plate sets them, so a stack never reads as bare metal
  P.REAL.p5Die = { L: '#8b8f9b', D: '#8b8f9b', g: 0.5, cut: '#a9adb7', stopsC: [[0, 0.86], [0.42, 1.0], [0.6, 1.26], [0.74, 1.02], [1, 0.84]] };
  P.REAL.p6Quiet = { L: '#b9bcc6', D: '#b9bcc6', g: 0.1, cut: '#cdd0d7', stopsC: [[0, 0.98], [1, 1.03]] };
  P.REAL.p6Ip = { L: '#c3c2bd', D: '#c3c2bd', g: 0.08, cut: '#d2d1cc', stopsC: [[0, 1], [1, 1]] };
  P.REAL.p5Hbm = { L: '#6b6f7d', D: '#6b6f7d', g: 0.15, cut: '#8d929c', stopsC: [[0, 0.96], [1, 1.04]] };
  CK.byId = function (id) { for (var i = 0; i < chips.length; i++) if (chips[i].id === id) return chips[i]; return null; };
  /* ---- the drawings ---- */
  CK.ipKind = function (c) {
    var t = String((c.package || {}).type || ''), L = c.layout || {};
    if (L.waferScale) return 'wafer';
    if (!L.interposer && !(L.interposers || []).length) return 'none';
    if (/CoWoS-L/.test(t)) return 'cowosl';
    if (/CoWoS-S|silicon interposer/i.test(t)) return 'si';
    if (/CoWoS-R|thin-film|RDL/i.test(t)) return 'rdl';
    return 'unk';
  };
  // a layout whose own note says nothing in it is sourced: every part drawn dashed
  // a layout whose own note says none of it is sourced is drawn dashed throughout
  CK.sketch = function (c) { return /\b(?:nothing here|none of it) is sourced\b/i.test((c.layout || {}).note || ''); };
  // stacks drawn where the record publishes no count
  CK.stacksInferred = function (c) { return ((c.layout || {}).hbm || []).length > 0 && (c.memory || {}).stacks == null; };
  // stacks fitted but not active (the GA100 and GH100 packages carry six, and five are active): drawn in outline
  CK.inactive = function (c) { return ((c.layout || {}).hbm || []).filter(function (h) { return h.inactive; }).length; };
  CK.planBounds = function (L) {
    if (!L) return null;
    if (L.waferScale) { var d = L.diameterMm || 300; return [d, d]; }
    if (L.substrate) return [L.substrate[0], L.substrate[1]];
    if (L.interposer) return [L.interposer[0], L.interposer[1]];
    return null;
  };
  CK.drawable = function (c) { return !!(c.layout && CK.planBounds(c.layout)); };
  var HT = CK.HT = { sub: 3.0, ip: 1.1, base: 0.55, die: 1.35, hbm: 1.9 };
  var side4 = function (real, d) { var f = { d: d == null ? 0.3 : d, real: real }; return { px: f, nx: f, pz: f, nz: f }; };
  // the numbers the drawing and the parts list share: the four common parts as chapter 10 numbers them, then the rest
  CK.nums = function (c) {
    var L = c.layout || {}, n = 1, o = {};
    if (L.waferScale) { o.die = 1; return o; }
    if ((L.dies || []).length) o.die = n++;
    if ((L.hbm || []).length) o.hbm = n++;
    if (L.interposer || (L.interposers || []).length) o.ip = n++;
    if (L.substrate) o.sub = n++;
    if ((L.base || []).length) o.base = n++;
    if (CK.bridges(c).length) o.br = n++;
    return o;
  };
  // CoWoS-L's silicon bridges where chapter 10's plate sets them (plates/cowos-exploded.js): one under the seam between
  // the two dies, one under each memory joint. [x, z, width, depth] in mm
  CK.bridges = function (c) {
    var L = c.layout || {}; if (CK.ipKind(c) !== 'cowosl') return [];
    var ds = (L.dies || []).slice().sort(function (a, b) { return a.x - b.x; });
    if (ds.length !== 2) return [];
    var d0 = ds[0], d1 = ds[1], seam = ((d0.x + d0.w / 2) + (d1.x - d1.w / 2)) / 2;
    var BR = [[seam, -(d0.y + d1.y) / 2, 9, Math.min(d0.h, d1.h) * 0.82]];
    (L.hbm || []).forEach(function (h) {
      var sg = h.x < 0 ? -1 : 1, d = sg < 0 ? d0 : d1, edge = sg < 0 ? d.x - d.w / 2 : d.x + d.w / 2, up = h.y < 0 ? -1 : 1;
      // a stack along a long side is joined across that side, one at an end across the end
      if (Math.abs(h.y - d.y) - (h.h + d.h) / 2 >= Math.abs(h.x - d.x) - (h.w + d.w) / 2) BR.push([h.x, -(d.y + up * (d.h / 2 + 1.6)), 5, 6]); else BR.push([edge + sg * 1.6, -h.y * 0.8, 6, 5]);
    });
    return BR;
  };
  var ACC = { accent: [111, 139, 166], accentDark: [195, 211, 226], accent2: [176, 102, 44], accent2Dark: [224, 154, 92] };
  var spec0 = function (view, yaw) { var s = { elev: view === 'plan' ? Math.PI / 2 - 0.0001 : P.ISO.elev, yaw: yaw != null ? yaw : (view === 'plan' ? 0 : P.ISO.yaw), sortAxis: [0, 1, 0], rest: 1, calloutOpts: {} }; for (var k in ACC) s[k] = ACC[k]; return s; };
  /* o.ex: how far the layers stand apart (0 assembled, 1 the chapters' exploded spacing); o.labels: numbered leader labels;
     o.dims: the substrate's two sides as dimension lines; o.wafer false: the wafer-scale die without its dashed wafer */
  CK.model = function (c, o) {
    o = o || {};
    var view = o.view || 'iso', name = 'ck2|' + c.id + '|' + (o.ex || 0) + '|' + (o.labels ? 1 : 0) + '|' + (o.dims ? 1 : 0) + '|' + view + '|' + (o.wafer === false ? 0 : 1) + '|' + (o.only || '') + (o.dk ? '|dk' : '');
    if (P.specs[name]) return name;
    P.register(name, function (m) {
      var on = function (k) { return !o.only || o.only === k; };
      var L = c.layout || {}, ex = o.ex || 0, kind = CK.ipKind(c), Y = function (y) { return -y; }, N = CK.nums(c), sk = CK.sketch(c), inf = CK.stacksInferred(c) || !!L.pale;
      var spec = spec0(view, o.yaw);
      if (L.waferScale) {
        var s = L.squareMm || 215, dia = L.diameterMm || 300, gx = (L.dieGrid || [])[0] || 0, gz = (L.dieGrid || [])[1] || 0, lines = [], i;
        for (i = 1; i < gx; i++) lines.push(D.line([-s / 2 + s * i / gx, 0.6, -s / 2], [-s / 2 + s * i / gx, 0.6, s / 2], { lw: 0.5, alpha: 0.55 }));
        for (i = 1; i < gz; i++) lines.push(D.line([-s / 2, 0.6, -s / 2 + s * i / gz], [s / 2, 0.6, -s / 2 + s * i / gz], { lw: 0.5, alpha: 0.55 }));
        m.part('die', { ex: [0, 0, 0], seq: 0 });
        if (o.wafer !== false) { var circ = []; for (i = 0; i <= 96; i++) { var a = i / 96 * Math.PI * 2; circ.push([dia / 2 * Math.cos(a), 0, dia / 2 * Math.sin(a)]); } m.wire(circ, { lw: 0.8, dash: [5, 4], alpha: 0.75 }); }
        m.real('dpFace'); m.tag('logic');
        m.box({ c: [0, 0.6, 0], s: [s, 1.2, s], decals: { py: lines }, fmat: side4('dpEdge', 0.2) }, 'steel');
        m.tag(null);
        if (o.labels) { m.anchor(1, 'Wafer-scale die', [s * 0.22, 1.2, -s * 0.1]); spec.calloutOpts[1] = { tag: 'logic', side: 'r' }; }
        if (o.dims) m.dim([-s / 2, 0, s / 2], [s / 2, 0, s / 2], [0, 0, 14], s + ' mm');
        return spec;
      }
      var sub = L.substrate, ips = (L.interposers || []).slice();
      if (L.interposer) ips.push({ x: 0, y: 0, w: L.interposer[0], h: L.interposer[1] });
      var span = sub ? Math.max(sub[0], sub[1]) : 60, exI = ex * span * 0.36, exB = ex * span * 0.49, exC = ex * span * 0.62, BR = CK.bridges(c);
      // the substrate
      var pS = m.part('substrate', { ex: [0, 0, 0], seq: 0 }), yS = 0;
      if (sub && on('board')) {
        if (sk) { m.real(null); m.box({ c: [0, HT.sub / 2, 0], s: [sub[0], HT.sub, sub[1]] }, 'phantom'); }
        else {
          m.real('subMask'); m.tag('sub');
          m.box({ c: [0, HT.sub / 2, 0], s: [sub[0], HT.sub, sub[1]], fmat: side4('core', 0.11), decals: { py: [D.rect(-sub[0] / 2 + 2.2, -sub[1] / 2 + 2.2, sub[0] / 2 - 2.2, sub[1] / 2 - 2.2, HT.sub / 2, { lw: 0.45, alpha: 0.45 })] } }, 'steel');
          m.tag(null);
        }
      }
      if (sub) yS = HT.sub;
      // the interposer: silicon (its wiring face up), copper wiring with bridges (CoWoS-L), copper wiring (CoWoS-R),
      // or white where the record names no material
      var pI = m.part('interposer', { ex: [0, exI, 0], seq: 1 }), yI = yS;
      if (ips.length) { if (on('board')) {
        m.tag('ip');
        ips.forEach(function (r) {
          var cz = Y(r.y), box = { c: [r.x, yS + HT.ip / 2, cz], s: [r.w, HT.ip, r.h] };
          if (sk) { m.real(null); m.box(box, 'phantom'); }
          else if (kind === 'si') { m.real('siFace'); box.fmat = side4('siCut', 0.3); m.box(box, 'light'); }
          else if (kind === 'cowosl') { m.real('pi'); box.fmat = side4('mould', 0.3); box.decals = { py: wiring(L, BR, HT.ip / 2, r.x, cz) }; m.box(box, 'light'); }
          else if (kind === 'rdl') { m.real('pi'); box.fmat = side4('mould', 0.3); m.box(box, 'light'); }
          else { m.real('p6Ip'); box.fmat = side4('p6Ip', 0.3); m.box(box, 'light'); }
        });
        m.tag(null); } yI = yS + HT.ip;
      }
      // the silicon bridges, lifted between the interposer and the chips as chapter 10 lifts them
      var pB = null;
      if (BR.length && on('board') && ex) {
        pB = m.part('bridges', { ex: [0, exB, 0], seq: 2 });
        m.tag('bridge'); m.real('siFace');
        BR.forEach(function (b, i) {
          var top = [], xe = b[2] / 2 - 0.55;
          traces(b, i).forEach(function (z) { var zz = z - b[1]; top.push(D.line([-xe, 0.6, zz], [xe, 0.6, zz], { col: 'acc2', lw: 0.6, real: 'cu' })); top.push(pad(-xe, zz, 0.6, i ? 0.6 : 0.8), pad(xe, zz, 0.6, i ? 0.6 : 0.8)); });
          m.box({ c: [b[0], yI - 0.6, b[1]], s: [b[2], 1.2, b[3]], decals: { py: top } }, 'acc');
        });
        m.tag(null);
      }
      // which stacks stand behind the logic from where the reader looks
      var back = function (r) {
        var near = null, best = 1e9; (L.dies || []).concat(L.base || []).forEach(function (d) { var q = Math.max(0, Math.abs(r.x - d.x) - (r.w + d.w) / 2) + Math.max(0, Math.abs(r.y - d.y) - (r.h + d.h) / 2); if (q < best) { best = q; near = d; } });
        if (!near) return r.x < 0; return Math.abs(r.x - near.x) - (r.w + near.w) / 2 >= Math.abs(r.y - near.y) - (r.h + near.h) / 2 ? r.x < near.x : r.y > near.y;
      };
      // the chips: base (I/O) dies, logic dies, HBM stacks
      var pK = m.part('chips', { ex: [0, exC, 0], seq: BR.length ? 3 : 2, mode: 'fixed' }), yB = yI, base = L.base || [];
      // painted from the back to the front. The kit sorts by the depth of each box's middle, which hid small processors behind the long
      // base die they stand on. Here a box waits for every box it can cover: one farther to the left, farther back, or under it
      var line = [], put = function (c, s, draw) { line.push({ a: [0, 1, 2].map(function (i) { return c[i] - s[i] / 2; }), b: [0, 1, 2].map(function (i) { return c[i] + s[i] / 2; }), draw: draw }); };
      var first = function (p, q) { return [0, 1, 2].some(function (i) { return p.b[i] <= q.a[i] + 0.01; }); };
      var paint = function () { while (line.length) { var i = 0; for (; i < line.length; i++) if (!line.some(function (q) { return q !== line[i] && first(q, line[i]) && !first(line[i], q); })) break; if (i === line.length) throw new Error('no order for the parts of ' + c.id); line.splice(i, 1)[0].draw(); } };
      // a base die has processors on it. A link or input-output die stands beside them, on the same floor and as high
      var under = function (r) { return (L.dies || []).some(function (d) { return Math.abs(r.x - d.x) < (r.w + d.w) / 2 - 1 && Math.abs(r.y - d.y) < (r.h + d.h) / 2 - 1; }); }, floor = base.some(under);
      if (on('die')) base.forEach(function (r) { var h = under(r) ? HT.base : HT.die, b = { c: [r.x, yI + h / 2, Y(r.y)], s: [r.w, h, r.h] }; put(b.c, b.s, function () { m.real(sk ? null : 'siBase'); m.tag('base'); m.box(b, sk ? 'phantom' : 'steel'); }); });
      if (floor) yB = yI + HT.base;
      var dieH = floor ? HT.die - HT.base : HT.die;
      (on('die') ? L.dies || [] : []).forEach(function (r) { var b = { c: [r.x, yB + dieH / 2, Y(r.y)], s: [r.w, dieH, r.h] }; put(b.c, b.s, function () { m.real(sk ? null : 'p5Die'); m.tag('logic'); m.box(b, sk ? 'phantom' : 'steel'); }); });
      (L.hbm || []).filter(function (r) { return !o.only || (o.only === 'hbmb' && back(r)) || (o.only === 'hbmf' && !back(r)); }).forEach(function (r) {
        var b = { c: [r.x, yI + HT.hbm / 2, Y(r.y)], s: [r.w, HT.hbm, r.h] }; put(b.c, b.s, function () { m.tag('hbm');
        // a sixth site that is filled and does not work, drawn as an empty outline
        if (r.inactive) { m.real(null); m.box(b, 'ghost'); return; }
        if (inf) { m.real('p6Quiet'); b.fmat = side4('p6Quiet', 0.25); if (o.dk) { b.decals = { py: [D.rect(-r.w / 2 + 0.5, -r.h / 2 + 0.5, r.w / 2 - 0.5, r.h / 2 - 0.5, HT.hbm / 2, { lw: 1, dash: [3, 2], alpha: 1, col: 'bg' })] }; m.box(b, 'steel'); return; } m.box(b, 'steel'); m.real(null); m.box({ c: b.c.slice(), s: [b.s[0] + 0.1, b.s[1] + 0.1, b.s[2] + 0.1] }, 'phantom'); return; }
        if (sk) { m.real(null); m.box(b, 'phantom'); return; }
        
        m.real('p5Hbm'); b.fmat = side4('mould', 0.3); b.decals = { py: [D.rect(-r.w / 2 + 1.1, -r.h / 2 + 1.1, r.w / 2 - 1.1, r.h / 2 - 1.1, HT.hbm / 2, { lw: 0.4, alpha: 0.6 })] };
        m.box(b, 'steel'); });
      });
      paint(); m.tag(null); m.real(null);
      if (o.labels) {
        var dies = (L.dies || []).slice().sort(function (a, b) { return (b.x + b.w / 2 + b.y) - (a.x + a.w / 2 + a.y); }), d0 = dies[0];
        if (d0 && N.die) m.anchor(N.die, (c.die || {}).count > 1 || (L.dies || []).length > 1 ? 'Logic dies' : 'Logic die', [d0.x - d0.w * 0.15, yB + dieH, Y(d0.y) - d0.h * 0.18], pK.idx);
        var hb = (L.hbm || []).filter(function (h) { return !h.inactive; }).sort(function (a, b) { return (b.x + b.y) - (a.x + a.y); }), h0 = hb[0];
        if (h0 && N.hbm) m.anchor(N.hbm, c.id === 'huawei-ascend-950pr' ? 'Memory modules' : 'Memory stacks', [h0.x, yI + HT.hbm, Y(h0.y)], pK.idx);
        if (ips.length && N.ip) { var ri = ips.slice().sort(function (a, b) { return (b.x + b.w / 2) - (a.x + a.w / 2); })[0]; m.anchor(N.ip, ips.length > 1 ? 'Interposers' : 'Interposer', [ri.x + ri.w / 2 - 1.5, yS + HT.ip, Y(ri.y) + ri.h * 0.3], pI.idx); }
        if (sub && N.sub) m.anchor(N.sub, 'Substrate', [-sub[0] / 2 + sub[0] * 0.18, HT.sub * 0.5, sub[1] / 2], pS.idx);
        if (base.length && N.base) { var b0 = base.slice().sort(function (a, b) { return (a.x - b.x) || (a.y - b.y); })[0]; var on5 = under(b0); /* a base die is pointed at by its left corner, where a strip of it shows */ m.anchor(N.base, 'Input-output dies', on5 ? [b0.x - b0.w / 2 + 0.5, yI + HT.base, Y(b0.y) + b0.h / 2 - 0.5] : [b0.x - b0.w / 2, yI + HT.base * 0.5, Y(b0.y) + b0.h * 0.3], pK.idx); }
        if (BR.length && N.br) { var bq = BR.slice().sort(function (a, b) { return (a[0] - a[1]) - (b[0] - b[1]); })[0]; /* the one at the left, which nothing covers */ m.anchor(N.br, 'Silicon bridges', [bq[0] - bq[2] / 2, yI - 0.6, bq[1]], pB.idx); }
        spec.calloutOpts[N.die] = { tag: 'logic', side: 'r' };
        if (N.hbm) spec.calloutOpts[N.hbm] = { tag: 'hbm', side: 'r' };
        if (N.ip) spec.calloutOpts[N.ip] = { tag: 'ip', side: 'r' };
        if (N.sub) spec.calloutOpts[N.sub] = { side: 'l' };
        if (N.base) spec.calloutOpts[N.base] = { tag: 'base', side: 'l' };
        if (N.br) spec.calloutOpts[N.br] = { tag: 'bridge', side: 'l' };
        if (ex) m.guide([[0, -4, 0, pS.idx], [0, yB + dieH + 8, 0, pK.idx]], { style: 'axis', alpha: 0.9 });
        if (ex && sub && ips.length === 1) { var ip0 = ips[0]; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (q) { m.guide([[q[0] * ip0.w / 2, yS, q[1] * ip0.h / 2, pS.idx], [q[0] * ip0.w / 2, yS, q[1] * ip0.h / 2, pI.idx]], { alpha: 0.9 }); }); }
        if (ex && pB) BR.forEach(function (b) { [[-1, 1], [1, 1]].forEach(function (q) { var bx = b[0] + q[0] * b[2] / 2, bz = b[1] + q[1] * b[3] / 2; m.guide([[bx, yI, bz, pI.idx], [bx, yI - 1.2, bz, pB.idx]], { alpha: 0.9 }); }); });
      }
      if (o.dims && sub) {
        m.use(pS);
        m.dim([-sub[0] / 2, 0, sub[1] / 2], [sub[0] / 2, 0, sub[1] / 2], [0, 0, Math.max(6, span * 0.09)], sub[0] + ' mm');
        m.dim([sub[0] / 2, 0, -sub[1] / 2], [sub[0] / 2, 0, sub[1] / 2], [Math.max(6, span * 0.09), 0, 0], sub[1] + ' mm');
      }
      return spec;
    });
    return name;
  };
  // chapter 10's traces and pads (plates/cowos-exploded.js), in the interposer's own coordinates
  var traces = function (b, i) { var n = i ? 4 : 12, pt = i ? 1 : 2, out = []; for (var t = 0; t < n; t++) out.push(b[1] + (t - (n - 1) / 2) * pt); return out; };
  var pad = function (x, z, y, sz) { return D.rect(x - sz / 2, z - sz / 2, x + sz / 2, z + sz / 2, y, { fill: { d: 0.62, c: 'acc2', real: 'cu' }, col: 'acc2', lw: 0.3, real: 'cu' }); };
  var wiring = function (L, BR, yT, ox, oz) {
    var out = [], gp = P.H.gridPts;
    BR.forEach(function (b, i) {
      traces(b, i).forEach(function (z) {
        [-1, 1].forEach(function (sd) {
          var x0 = b[0] + sd * b[2] / 2, x1 = i ? x0 + sd * 1.2 : b[0] + sd * 11;
          out.push(D.line([x0 - ox, yT, z - oz], [x1 - ox, yT, z - oz], { col: 'acc2', lw: 0.6, real: 'cu' }));
          out.push(pad(x1 - ox, z - oz, yT, i ? 0.7 : 0.9));
        });
      });
    });
    var clear = function (x, z) { return !BR.some(function (b) { return Math.abs(x + ox - b[0]) < b[2] / 2 + 2 && Math.abs(z + oz - b[1]) < b[3] / 2 + 1.2; }) && !(Math.abs(x + ox) < 12.5 && Math.abs(z + oz) < 12.5); };
    (L.dies || []).forEach(function (d) { var x = d.x - ox, z = -d.y - oz; out.push(D.rect(x - d.w / 2, z - d.h / 2, x + d.w / 2, z + d.h / 2, yT, { lw: 0.5, alpha: 0.7, dash: [2, 1.6] })); out.push({ dots: gp(6, 8, 3.4, 3.6, yT, x, z, clear), r: 0.45, col: 'acc2', alpha: 0.8, tag: 'ubump', real: 'cu' }); });
    (L.hbm || []).forEach(function (h) { var x = h.x - ox, z = -h.y - oz; out.push(D.rect(x - h.w / 2, z - h.h / 2, x + h.w / 2, z + h.h / 2, yT, { lw: 0.5, alpha: 0.7, dash: [2, 1.6] })); out.push({ dots: gp(3, 3, 2.6, 2.6, yT, x + (x < 0 ? -1 : 1) * 1.2, z, clear), r: 0.45, col: 'acc2', alpha: 0.8, tag: 'ubump', real: 'cu' }); });
    BR.forEach(function (b) { out.push(D.rect(b[0] - b[2] / 2 - ox, b[1] - b[3] / 2 - oz, b[0] + b[2] / 2 - ox, b[1] + b[3] / 2 - oz, yT, { lw: 0.5, alpha: 0.5 })); });
    return out;
  };

  var cache = {}, mctx = null;
  CK.measure = function (s, f) { if (!mctx) mctx = document.createElement('canvas').getContext('2d'); f = f || {}; mctx.font = (f.weight || 500) + ' ' + (f.size || 13) + 'px "Hanken Grotesk", Arial, sans-serif'; return mctx.measureText(s).width; };
  /* one layer at k px per millimetre, trimmed to itself, with the package's centre on the ground at (ox, oy) */
  CK.layer = function (c, k, only) {
    var n = CK.model(c, { only: only }), pl = cache[n] || (cache[n] = new P.Plate(n, { maxScale: 1e9 })), e = pl.ext0 || (pl.ext0 = pl.extent());
    if (!isFinite(e.minx) || !(e.maxx - e.minx > 0.01)) return null;
    var w = Math.ceil((e.maxx - e.minx) * k + 4), h = Math.ceil((e.maxy - e.miny) * k + 4);
    pl.o.maxScale = k; pl.o.pad = 0; pl.o.noLabels = true; pl.o.noDims = true;
    var WW = Math.ceil(w / 0.9) + 24, H = h + 24, // a whole chip is drawn in the same colors on both grounds. Only a wafer's own outline takes the page's ink
        s = pl.svg(WW, H, { measure: CK.measure, noLabels: true, noDims: true, el: c.layout.waferScale ? document.documentElement : null }), f = pl.fit(WW, H, { measure: CK.measure });
    var x0 = f.cx + f.s * e.minx - 2, y0 = f.cy - f.s * e.maxy - 2;
    s = s.replace(/^<svg[^>]*>/, '<svg xmlns="http://www.w3.org/2000/svg" viewBox="' + x0.toFixed(2) + ' ' + y0.toFixed(2) + ' ' + w + ' ' + h + '" width="' + w + '" height="' + h + '" aria-hidden="true" focusable="false">');
    return { svg: s, w: w, h: h, ox: f.cx - x0, oy: f.cy - y0, s: f.s };
  };
  // the footprint on the ground, in mm, and the outline it makes on the page at 1 px per mm
  var KX = Math.SQRT1_2, KY = Math.sqrt(1 / 6);
  CK.foot = function (c) { var L = c.layout; if (!L) return null; return L.waferScale ? [L.diameterMm, L.diameterMm] : L.substrate ? L.substrate.slice() : L.interposer.slice(); };
  CK.spanMm = function (c) { var f = CK.foot(c); if (!f) return 0; return c.layout.waferScale ? f[0] : KX * (f[0] + f[1]); };
  CK.shape = function (c) { var f = CK.foot(c), hw = f[0] / 2, hh = f[1] / 2; if (c.layout.waferScale) { var o = []; for (var i = 0; i < 48; i++) { var t = i / 48 * Math.PI * 2; o.push([KX * hw * (Math.cos(t) + Math.sin(t)), KY * hw * (Math.sin(t) - Math.cos(t))]); } return o; } return [[-hw, -hh], [hw, -hh], [hw, hh], [-hw, hh]].map(function (q) { return [KX * (q[0] - q[1]), KY * (q[0] + q[1])]; }); };
  /* ---- the rendered chips (chips7/render), each once for a light page and once for a dark one. The page's own rule picks which
     (in the head), so a change of theme draws nothing again. k px to a millimeter, the middle of the base at (ox, oy) ---- */
  CK.url = function (c, th, small) { return 'chips/' + c.slug + '-' + th + (small ? '-s' : '') + '.webp'; };
  CK.pic = function (c, k, big) {
    if (!c || !c.pic) return null; var p = c.pic, s = k / p.ref, w = p.w * s, h = p.h * s, sm = !big && w * Math.min(2, window.devicePixelRatio || 1) <= 420, m = function (v) { return v.toFixed(1); };
    var html = '<i class="ci" style="width:' + m(w) + 'px;height:' + m(h) + 'px;--l:url(' + CK.url(c, 'l', sm) + ');--d:url(' + CK.url(c, 'd', sm) + ')"></i>'; return { svg: html, html: html, w: w, h: h, ox: p.ox * s, oy: p.oy * s, k: k };
  };
  CK.stack = function (id, k) { return CK.pic(CK.byId(id), k, true); }; // the first screen scales it after
  /* the whole chip as four stacked layers on its shadow; k px per mm, as chips6 draws it */
  CK.drawn = function (id, k) {
    var c = CK.byId(id); if (!c || !CK.drawable(c)) return null;
    var wafer = !!c.layout.waferScale, names = wafer ? [''] : ['board', 'hbmb', 'die', 'hbmf'], ls = [], x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    names.forEach(function (n) { var l = CK.layer(c, k, n); if (!l) return; l.n = n || 'board'; ls.push(l); x0 = Math.min(x0, -l.ox); y0 = Math.min(y0, -l.oy); x1 = Math.max(x1, l.w - l.ox); y1 = Math.max(y1, l.h - l.oy); });
    // a whole-wafer chip is a square cut from its wafer, and the square casts the shadow
    var rs = wafer ? c.layout.diameterMm / 2 : 0, sh = (wafer ? [[-rs, 0], [0, -rs * KY / KX], [rs, 0], [0, rs * KY / KX]] : CK.shape(c)).map(function (q) { return (q[0] * k).toFixed(1) + ',' + (q[1] * k + 5).toFixed(1); }).join(' ');
    var m = 60, html = '<svg class="ch-sh" style="left:' + -m + 'px;top:' + -m + 'px" width="' + Math.ceil(x1 - x0 + 2 * m) + '" height="' + Math.ceil(y1 - y0 + 2 * m) + '" aria-hidden="true"><polygon points="' + sh + '" transform="translate(' + (m - x0).toFixed(1) + ' ' + (m - y0).toFixed(1) + ')"/></svg>';
    ls.forEach(function (l) { html += '<div class="ch-l ch-' + l.n + '" style="left:' + (-l.ox - x0).toFixed(1) + 'px;top:' + (-l.oy - y0).toFixed(1) + 'px">' + l.svg + '</div>'; });
    return { html: html, w: x1 - x0, h: y1 - y0, ox: -x0, oy: -y0, k: k, wafer: wafer };
  };
  /* ---- the opened plate: the layers apart, numbered ---- */
  CK.WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
  CK.extent = function (c, o) { var pl = CK.plate(c, o); return pl.ext0 || (pl.ext0 = pl.extent()); };
  CK.plate = function (c, o) { var n = CK.model(c, o); return cache[n] || (cache[n] = new P.Plate(n, { maxScale: 1e9 })); };
  CK.dark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };
  /* an SVG of the chip at k css px per millimetre (o.k), with its label columns; returns { svg, w, h } */
  CK.svg = function (c, o) {
    o = o || {}; o.dk = CK.dark(); // on the dark ground the dotted edge of pale memory is drawn dark, on the memory itself
    if (!CK.drawable(c)) return null;
    var pl = CK.plate(c, o), e = CK.extent(c, o), ew = e.maxx - e.minx, eh = e.maxy - e.miny, w, h;
    pl.o.noLabels = !o.labels; pl.o.noDims = !o.dims; pl.o.numbersOnly = !!o.numbersOnly;
    pl.o.maxScale = o.k;
    var rooms = o.labels ? pl.rooms(4000, { measure: CK.measure }) : { l: 0, r: 0, t: 0, b: 0 };
    w = Math.ceil((ew * o.k + (rooms.l || 0) + (rooms.r || 0) + 24) / 0.95); h = Math.ceil(eh * o.k + 18 + (rooms.t || 0) + (rooms.b || 0));
    if (o.minW) w = Math.max(w, o.minW);
    var s = pl.svg(w, h, { measure: CK.measure, noLabels: !o.labels, noDims: !o.dims, numbersOnly: !!o.numbersOnly, el: document.documentElement, dark: CK.dark() });
    return { svg: s, w: w, h: h, k: o.k, pl: pl };
  };
  /* the opened plate: the kit's own guide lines, the rendered parts at the same scale and place, and the kit's numbers over them */
  CK.apart = function (c, s) {
    var x = c.xp; if (!x) return s.svg; var f = s.pl.fit(s.w, s.h, { measure: CK.measure }), r = f.s / x.ref, i = s.svg.search(/<g mask=|<polygon/), j = s.svg.search(new RegExp('<path [^>]*stroke="' + (CK.dark() ? 'rgb\\(18,18,17\\)' : 'rgb\\(252,252,250\\)') + '"[^>]*stroke-opacity="0\\.85"')), head = /^<svg[^>]*>/.exec(s.svg)[0], n = function (v) { return v.toFixed(1); };
    var under = head + s.svg.slice(0, i).replace(head, '').replace(/<defs>[\s\S]*?<\/defs>/, '') + '</svg>', over = j < 0 ? '' : head + s.svg.slice(j);
    return '<div class="xp" style="--w:' + s.w + ';aspect-ratio:' + s.w + '/' + s.h + '">' + under + '<i class="ci" style="left:' + n((f.cx - x.ox * r) / s.w * 100) + '%;top:' + n((f.cy - x.oy * r) / s.h * 100) + '%;width:' + n(x.w * r / s.w * 100) + '%;height:' + n(x.h * r / s.h * 100) + '%;--l:url(chips/' + c.slug + '-x-l.webp);--d:url(chips/' + c.slug + '-x-d.webp)"></i>' + over + '</div>';
  };
  CK.isoBar = function (k, mm) {
    var L = mm * k * Math.sqrt(2 / 3), dx = L * Math.cos(Math.PI / 6), dy = L * Math.sin(Math.PI / 6), W = Math.ceil(dx + 64), H = Math.ceil(dy + 16);
    var x0 = 2, y0 = H - 4, x1 = x0 + dx, y1 = y0 - dy;
    return '<svg class="isobar" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" aria-hidden="true"><path d="M' + x0 + ' ' + y0 + 'L' + x1.toFixed(1) + ' ' + y1.toFixed(1) + '" stroke="currentColor" stroke-width="1"/><path d="M' + x0 + ' ' + (y0 - 4) + 'v8M' + x1.toFixed(1) + ' ' + (y1 - 4).toFixed(1) + 'v8" stroke="currentColor" stroke-width="1"/><text x="' + (x1 + 6).toFixed(1) + '" y="' + (y1 + 4).toFixed(1) + '" font-family="Hanken Grotesk, sans-serif" font-size="13" font-weight="500" fill="currentColor">' + mm + ' mm</text></svg>';
  };
  // the assembled chip as one small still, for lists
  CK.mini = function (id, k) { return CK.pic(CK.byId(id), k); };
})();

/* chips6: every sentence the page says about a pair, and the list of sources. No drawing here, so the same file runs in the
   page, in the build that writes the first screen into the HTML, and in the script that reads all 703 pairs both ways round.
   Written pairs come from ANSWERS-AI-CHIPS-v2.md. A pair with no written sentence is built from published figures alone, in
   v2's words, and always names the measure. [[key]] is a source mark. */
(function (root) {
  'use strict';
  var make = function (CHIPS) {
    var W = {}, by = {}, slug = {};
    CHIPS.forEach(function (c) { by[c.id] = c; slug[c.slug] = c; });
    W.chips = CHIPS; W.byId = function (id) { return by[id]; }; W.bySlug = function (s) { return slug[s] || null; };
    var nf = W.nf = function (v) { var p = String(v).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); };
    var cap = W.cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    var nm = W.nm = function (c) { return (c.the ? 'the ' : '') + c.s; }, ps = W.ps = function (c) { return nm(c) + '’s'; };
    W.join = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
    W.address = function (a, b) { return a.slug + '-and-' + b.slug; };
    W.question = function (a, b) { return 'Is ' + a.mk + ' ' + a.q + ' as good as ' + (a.mk === b.mk ? (b.the ? 'the ' : '') : b.mk + ' ') + b.q + '?'; };
    W.DATE = '21 December 2026';
    W.first = function (c) { return c.short; };

    /* ================= the sources, numbered in the order the page first needs them. n: what a careful reader asks next ================= */
    var RD = 'read 21 December 2026', TR = 'https://results.mlcommons.org/training', IX = 'https://inferencex.semianalysis.com/', GH = 'https://github.com/mlcommons/inference_results_';
    W.SRC = [
      { k: 'ds', p: 'DeepSeek', t: 'post in Chinese', d: '1 December 2026', u: 'https://mp.weixin.qq.com/s/8Y1J1SYx3F6qTCtIlD3pWg', n: 'Live service of its V4.1 Flash model, 16:00 to 18:00 Beijing time. The figures are for the chips that write answers. Other chips read the prompts, which averaged 98,440 tokens. DeepSeek does not say how many chips it used.' },
      { k: 'dslab', p: 'DeepSeek', t: 'DeepInfer, charts of V4.1 Flash on both chips', d: '28 November 2026', u: 'https://github.com/deepseek-ai/DeepInfer/blob/main/doc/images/decode_pareto_ascend.png', n: 'Read from two charts, so the figures are approximate. They are for 8 and 256 requests a chip, on 64 of each chip, with the same settings.' },
      { k: 'dssoft', p: 'DeepSeek', t: 'DeepInfer, read-me file', d: RD, u: 'https://github.com/deepseek-ai/DeepInfer', n: 'DeepSeek’s own software. It runs on Huawei’s Ascend 950 and on Nvidia’s SM100.' },
      { k: 'dsnotes', p: 'DeepSeek', t: 'DeepSeek V4.1 Flash Inference Deployment Q&A', d: '10 December 2026', u: 'https://github.com/deepseek-ai/DeepInfer/blob/main/doc/inference_deployment_qa.md', n: 'What one chip’s work is worth in an hour, at DeepSeek’s off-peak prices for its users: $47.50 for the unnamed chip in the post, and $47.50 for “SM100” in these notes. SM100 is Nvidia’s code for the B200 and its rack version, the GB200.' },
      { k: 'epoch', p: 'Epoch AI', t: 'Will Huawei catch up to Nvidia by 2030?', d: '24 September 2026', u: 'https://epoch.ai/publications/huaweis-roadmap-to-2031' },
      { k: 'train', p: 'Epoch AI', t: 'What did US export controls mean for China’s AI capabilities?', d: '6 December 2024', u: 'https://epoch.ai/gradient-updates/us-export-controls-china-ai' },
      { k: 'cts', p: 'Center for Technology & Statecraft', t: 'A US-China Net Assessment in AI Compute', d: '3 December 2026', u: 'https://techstatecraft.org/compute/' },
      { k: 'mi300', p: 'SemiAnalysis', t: 'InferenceX, H100 and MI300X on Llama 3.3 70B', d: '29 October 2025', u: IX + 'compare/llama-3-3-70b-h100-vs-mi300x', n: 'At 38 tokens a second for each user, each H100 handled 1,848 and each MI300X 1,787. At 78, 877 and 688. Same software on both. The count includes tokens read.' },
      { k: 'skip', p: 'Nvidia', t: 'NVIDIA H100 GPU, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/h100/', n: 'Its table carries the note “With sparsity.”' },
      { k: 'dgx', p: 'Nvidia', t: 'DGX B200, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/dgx-b200/', n: 'The B200 as sold in servers of eight. In racks the same chip is rated at 2,500, with 186 GB.' },
      { k: 'hwwp', p: 'Huawei', t: 'Ascend 950 NPU architecture white paper, in Chinese', d: 'November 2026', u: 'https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf', n: 'It adds up matrix units and vector units. The matrix units alone come to 432 of the 950DT’s 486 TFLOPS in FP16, and 865 of its 919 in FP8.' },
      { k: 'gb300', p: 'Nvidia', t: 'HGX Platform, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/hgx/', n: 'The eight-chip B300 board is rated at 13,500 TFLOPS a chip in FP4, against 15,000 in the rack.' },
      { k: 'vr', p: 'Nvidia', t: 'Vera Rubin NVL72, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/', n: 'Nvidia first gave Rubin 22 TB/s, in January 2026, and lowered it to 19.2 for the rack that ships.' },
      { k: 'hwdb', p: 'Epoch AI', t: 'Data on Machine Learning Hardware', d: RD, u: 'https://epoch.ai/data/machine-learning-hardware', n: 'Nvidia publishes no figures for the H20.' },
      { k: 'read', p: 'Nvidia', t: 'Mastering LLM Techniques: Inference Optimization', d: '17 November 2023', u: 'https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/' },
      { k: 'rack', p: 'SemiAnalysis', t: 'InferenceX, GB200 NVL72 on Kimi K2.5', d: '23 April 2026', u: IX + 'blog/gb200-nvl72-kimi-k2-5-vllm-wide-ep-3x-vs-b200', n: 'The count includes tokens read. The rack used separate chips for reading and writing, and the servers did not.' },
      { k: 'soft', p: 'MLCommons', t: 'MLPerf Inference v5.1 and v6.1 results', d: 'September 2025 and September 2026', u: GH + 'v6.1', n: 'Nvidia’s GB300 rack of 72 chips on the DeepSeek-R1 model, both times.' },
      { k: 'w700', p: 'Nvidia', t: 'NVIDIA H100 GPU, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/h100/' },
      { k: 'w2300', p: 'MLCommons', t: 'MLPerf Inference v6.1 results, Nvidia’s Vera Rubin entry', d: 'September 2026', u: 'https://raw.githubusercontent.com/mlcommons/inference_results_v6.1/main/summary.json' },
      { k: 'train61', p: 'MLCommons', t: 'MLPerf Training v6.1 results, entries 6.1-0045, 6.1-0030 and 6.1-0116', d: '16 November 2026', u: TR, n: 'The model is DeepSeek-V3. The test starts from a part-trained model and stops at a target quality.' },
      { k: 'since', p: 'MLCommons', t: 'MLPerf Training results explorer', d: RD, u: TR, n: 'The last Huawei entries are in round v1.0, June 2021.' },
      { k: 'sa', p: 'SemiAnalysis', t: 'The Huawei-DeepSeek Symbiosis', d: '21 October 2026', u: 'https://newsletter.semianalysis.com/p/huawei-deepseek', n: 'It counts the years from Nvidia’s A100 of 2020. The timed figures are medians over 1,055 matrix shapes, on the lower grade of the 950PR.' },
      { k: 'mi455', p: 'AMD', t: 'Instinct MI455X, data sheet', d: RD, u: 'https://www.amd.com/content/dam/amd/en/documents/products/accelerators/instinct/amd-instinct-mi455x_brochure.pdf' },
      { k: 'amd61', p: 'MLCommons', t: 'MLPerf Inference v6.1 results', d: '16 September 2026', u: GH + 'v6.1', n: 'AMD entered the MI355X and the cloud company CoreWeave the B200. Both ran in FP4, each on its own software.' },
      { k: 'ixi', p: 'SemiAnalysis', t: 'InferenceX, comparison pages', d: RD, u: IX + 'compare', n: 'SemiAnalysis publishes its own runs and results that makers and their partners submit. Each chip stands with its best results, so they compare chip and software together. Tokens read are counted with tokens written.' },
      { k: 'ixnews', p: 'SemiAnalysis', t: 'InferenceX, news', d: RD, u: IX + 'news', n: 'Amazon submitted Trainium3’s results on 25 November and 4 December 2026. Google submitted results for the TPU v7 on 13 October, and with the company Inferact on 17 October.' },
      { k: 'jal', p: 'SemiAnalysis', t: 'OpenAI Jalapeño: Better Than Nvidia Blackwell', d: '25 August 2026', u: 'https://newsletter.semianalysis.com/p/openai-jalapeno-better-than-nvidia', n: '“All numbers are provided to us by OpenAI,” SemiAnalysis wrote. It checked these runs in OpenAI’s lab. The chips were engineering samples.' },
      { k: 'tpuk', p: 'SemiAnalysis', t: 'TPU Strikes the King', d: '5 November 2026', u: 'https://newsletter.semianalysis.com/p/tpu-strikes-the-king', n: 'Of Nvidia’s newest chip it says, “Rubin’s results remain preview submissions.” SemiAnalysis was waiting for access to repeat them.' },
      { k: 'fr', p: 'Federal Register', t: 'Revision to License Review Policy for Advanced Computing Commodities', d: '15 January 2026', u: 'https://www.govinfo.gov/content/pkg/FR-2026-01-15/pdf/2026-00789.pdf' },
      { k: 'ecfr', p: 'eCFR', t: '15 CFR 742.6(b)(10)', d: RD, u: 'https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-742/section-742.6', n: 'The rule calls it a “presumption of denial.”' },
      { k: 'h20a', p: 'Nvidia', t: 'Form 8-K on the H20', d: '15 April 2025', u: 'https://www.sec.gov/Archives/edgar/data/1045810/000104581025000082/nvda-20250409.htm' },
      { k: 'h20b', p: 'Nvidia', t: 'Form 10-K for the year ended 25 January 2026', d: '', u: 'https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm' },
      { k: 'oct', p: 'Federal Register', t: 'the chip rule of 17 October 2023', d: '25 October 2023', u: 'https://www.govinfo.gov/content/pkg/FR-2023-10-25/pdf/2023-23055.pdf' },
      { k: 'ent', p: 'Federal Register', t: 'Addition of Entities to the Entity List, Huawei', d: '21 May 2019', u: 'https://www.govinfo.gov/content/pkg/FR-2019-05-21/html/2019-10616.htm' },
      { k: 'fdpr', p: 'Federal Register', t: 'Addition of Huawei Non-U.S. Affiliates to the Entity List', d: '20 August 2020', u: 'https://www.govinfo.gov/content/pkg/FR-2020-08-20/html/2020-18213.htm', n: 'It covers products made abroad in plants that use certain US equipment or technology, when Huawei is a party to the deal. The first step was the rule of 19 May 2020.' },
      { k: 'cond', p: 'eCFR', t: '15 CFR part 748, supplement no. 2, paragraph (dd)', d: RD, u: 'https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-748' },
      { k: 'q3', p: 'Nvidia', t: 'earnings call for the quarter ended 25 October 2026, transcript', d: '17 November 2026', u: 'https://s201.q4cdn.com/141608511/files/content_files/NVDA-3Q27-Earnings-Transcript.pdf' },
      { k: 'prc', p: 'Nvidia', t: 'Form 10-Q for the quarter ended 25 October 2026', d: '9 December 2026', u: 'https://s201.q4cdn.com/141608511/files/content_files/5ee35d28-005e-4c9f-81b8-f84d23cec374.pdf#page=31' },
      { k: 'bill', p: 'US Congress', t: 'S. 6088, and House roll call 382', d: '21 December 2026', u: 'https://www.govinfo.gov/content/pkg/BILLS-119s6088enr/html/BILLS-119s6088enr.htm' },
      { k: 'l2', p: 'MLCommons', t: 'MLPerf Inference v5.0 results, entries 5.0-0057, 5.0-0060 and 5.0-0001', d: '2 April 2025', u: GH + 'v5.0', n: 'Nvidia entered the H100 and H200, with the same software on both, in FP8. AMD entered the MI325X.' },
      { k: 'l33', p: 'SemiAnalysis', t: 'InferenceX, B200 and H200 on Llama 3.3 70B', d: '29 October 2025', u: IX + 'compare/llama-3-3-70b-b200-vs-h200', n: 'Both ran in FP8 on the same Nvidia software. The B200 handled 101, 106 and 104 percent more at 45, 76 and 108 tokens a second for each user. The count includes tokens read, with prompts eight times as long as answers.' },
      { k: 'hwp', p: 'Huawei and SiliconFlow', t: 'Serving Large Language Models on Huawei CloudMatrix384, table 3', d: '19 June 2025', u: 'https://arxiv.org/abs/2506.12708' },
      { k: 'cfr', p: 'Council on Foreign Relations', t: 'China’s AI Chip Deficit, where the claim is repeated', d: '15 December 2025', u: 'https://www.cfr.org/article/chinas-ai-chip-deficit-why-huawei-cant-catch-nvidia-and-us-export-controls-should-remain' },
      { k: 'fab', p: 'Nvidia', t: 'Fabric Manager User Guide', d: '7 October 2026', u: 'https://docs.nvidia.com/datacenter/tesla/fabric-manager-user-guide/index.html', n: 'Eight links on each H800, two to each of four switches.' },
      { k: 'hop', p: 'Nvidia', t: 'NVIDIA Hopper Architecture In-Depth', d: '22 March 2022', u: 'https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/', n: '18 links on each H100, each carrying 25 GB/s in each direction.' },
      { k: 'dsv3', p: 'DeepSeek', t: 'Insights into DeepSeek-V3', d: 'May 2025', u: 'https://arxiv.org/abs/2505.09343', n: 'It gives the H800’s NVLink bandwidth as cut from 900 GB/s to 400.' },
      { k: 'bert', p: 'MLCommons', t: 'MLPerf Training v2.1 results, entries 2.1-2062 and 2.1-2091', d: '9 November 2022', u: TR }, { k: 'ft41', p: 'MLCommons', t: 'MLPerf Training v4.1 results, entries 4.1-0050, 4.1-0047 and 4.1-0080', d: '13 November 2024', u: TR },
      { k: 'ft61', p: 'MLCommons', t: 'MLPerf Training v6.1 results, fine-tuning Llama 2 70B', d: '16 November 2026', u: TR }, { k: 't8192', p: 'MLCommons', t: 'MLPerf Training v6.1 results, entries 6.1-0026 and 6.1-0028', d: '16 November 2026', u: TR },
      { k: 'lab', p: 'Pengcheng Laboratory', t: 'Ascend to Science', d: '22 July 2026', u: 'https://arxiv.org/abs/2607.20120' },
      { k: 'a100', p: 'SemiAnalysis', t: 'InferenceX, A100 and H100 on DeepSeek V4.1 Flash', d: '16 December 2026', u: IX + 'compare/deepseek-v41-flash-a100-vs-h100' }, { k: 'csis', p: 'CSIS', t: 'Where the Chips Fall', d: '', u: 'https://www.csis.org/analysis/where-chips-fall-us-export-controls-under-biden-administration-2022-2024' },
      { k: 'llama', p: 'Meta', t: 'The Llama 3 Herd of Models, table 2 and section 6.1', d: '31 July 2024', u: 'https://arxiv.org/pdf/2407.21783', n: 'GPQA scores of the finished models. The three were trained by the same procedure.' },
      { k: 'scal', p: 'Epoch AI and Google DeepMind', t: 'A Rosetta Stone for AI Benchmarks', d: '28 November 2025', u: 'https://arxiv.org/pdf/2512.00193' }
    ];
    var SK = {}; W.SRC.forEach(function (s, i) { s.i = i + 1; SK[s.k] = s; }); W.src = function (k) { if (!SK[k]) throw new Error('no source ' + k); return SK[k]; };
    W.plain = function (t) { return t.replace(/\[\[\w+\]\]|@@/g, ''); };

    /* ---- a ratio in plain words. The same number gets the same words for every maker ---- */
    var PARTS = [[0.775, 0.825, 'about four fifths'], [0.735, 0.765, 'about three quarters'], [0.64, 0.69, 'about two thirds'], [0.475, 0.525, 'about half'], [0.435, 0.475, 'a little under half'], [0.32, 0.35, 'about a third'], [0.24, 0.265, 'about a quarter'], [0.19, 0.21, 'about a fifth'], [0.095, 0.105, 'about a tenth']];
    var INT = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    W.ratio = function (x, y) {
      var r = x / y, i, n;
      if (x === y) return { k: 'same' };
      if (r > 0.97 && r < 1.031) return { k: 'almost' };
      if (r > 0.935 && r < 1.07) return { k: 'similar' };
      if (r >= 0.83 && r <= 0.935) return { k: 'less' };
      if (r >= 1.07 && r <= 1.205) return { k: 'more' };
      if (r < 1) {
        if (r === 0.5) return { k: 'frac', t: 'half' };
        for (i = 0; i < PARTS.length; i++) if (r >= PARTS[i][0] && r <= PARTS[i][1]) return { k: 'frac', t: PARTS[i][2] };
        return { k: 'frac', t: r < 0.01 ? 'under 1 percent' : 'about ' + Math.round(r * 100) + ' percent' };
      }
      if (r === 2) return { k: 'times', t: 'twice' };
      if (r > 1.94 && r <= 2.06) return { k: 'times', t: 'about twice' };
      if (r > 2.06 && r <= 2.3) return { k: 'times', t: 'a little over twice' };
      if (r > 2.44 && r < 2.56) return { k: 'times', t: 'about two and a half times' };
      n = Math.round(r); if (n > 2 && n < 10) { if (r > n - 0.16 && r < n - 0.05) return { k: 'times', t: 'nearly ' + INT[n] + ' times' }; if (Math.abs(r - n) <= 0.05) return { k: 'times', t: 'about ' + INT[n] + ' times' }; }
      return { k: 'times', t: 'about ' + (r >= 9.95 ? n : String(Math.round(r * 10) / 10)) + ' times' };
    };
    // "about a fifth of the B200’s FP8 TFLOPS"
    var phrase = function (x, y, own, noun, less, more, than) {
      var q = W.ratio(x, y);
      if (q.k === 'same') return 'the same ' + noun + (than ? ' as ' + than : '');
      if (q.k === 'almost') return 'almost the same ' + noun + (than ? ' as ' + than : '');
      if (q.k === 'similar') return 'similar ' + noun + (than ? ' to ' + own : '');
      if (q.k === 'less') return less + (than ? ' than ' + than : '');
      if (q.k === 'more') return more + (than ? ' than ' + than : '');
      return q.t + (q.k === 'frac' && !/half$/.test(q.t) ? ' of ' : ' ') + own + ' ' + noun;
    };
    var PREC = [['f8', 'FP8'], ['f16', 'FP16'], ['f4', 'FP4']];
    // the 16-bit format both figures are in. A figure given for FP16 and BF16 alike stands beside either (data.js)
    var bits16 = function (a, b) { return a.n16 && b.n16 && a.n16 !== b.n16 ? '16-bit' : a.n16 || b.n16 || 'FP16'; };
    W.prec = function (a, b) { for (var i = 0; i < 3; i++) if (a[PREC[i][0]] != null && b[PREC[i][0]] != null) return { key: PREC[i][0], word: PREC[i][0] === 'f16' ? bits16(a, b) : PREC[i][1], a: a[PREC[i][0]], b: b[PREC[i][0]] }; return null; };
    W.arith = function (a, b) {
      var p = W.prec(a, b); if (!p) return null;
      return phrase(p.a, p.b, ps(b), p.word + ' TFLOPS', 'fewer ' + p.word + ' TFLOPS', 'more ' + p.word + ' TFLOPS', nm(b));
    };
    W.memory = function (a, b, full) {
      if (a.onchip || b.onchip || a.bw == null || b.bw == null) return null;
      return phrase(a.bw, b.bw, full ? ps(b) : 'its', 'memory bandwidth', 'less memory bandwidth', 'more memory bandwidth', full ? nm(b) : '');
    };
    /* ---- why a figure cannot be set beside the other ---- */
    var noFig = function (c) { return c.f16 == null && c.f8 == null && c.f4 == null; }, only4 = function (c) { return c.f4 != null && c.f16 == null && c.f8 == null; };
    var bare = function (c) { return noFig(c) && !c.onchip && c.bw == null; };
    var z0 = function (c) { return c.id === 'cerebras-wse3-turbo' ? 'Cerebras gives ' + ps(c) + ' FLOPS only with sparsity' : c.maker + ' publishes no FLOPS figure for ' + nm(c); };
    W.whyArith = function (a, b) {
      if (W.prec(a, b)) return '';
      var none = [a, b].filter(noFig);
      if (none.length === 2) return z0(a) + ', and ' + z0(b) + '.';
      if (none.length === 1) return z0(none[0]) + '.';
      var f = only4(a) ? a : b, g = f === a ? b : a, by4 = f.id === 'openai-jalapeno' ? 'The one FLOPS figure for Jalapeño, from SemiAnalysis, is in FP4' : f.maker + ' gives ' + ps(f) + ' FLOPS only in FP4';
      return by4 + (g.sup.fp4 === 'no' ? ', which ' + nm(g) + ' does not support.' : ', and ' + g.maker + ' publishes no FP4 figure for ' + nm(g) + '.');
    };
    var speed = function (c) { return c.gb == null ? ps(c) + ' memory sits beside the chip, at ' + nf(c.bw) : nm(c) + ' has ' + nf(c.gb) + ' GB beside the chip' + (c.bw == null ? ', with a bandwidth ' + c.maker + ' does not publish' : ' at ' + nf(c.bw)); };
    W.whyMemory = function (a, b) {
      if (W.memory(a, b)) return '';
      if (a.onchip && b.onchip) return 'Both keep their memory on the chip, as SRAM: ' + nf(a.gb) + ' GB at ' + nf(a.bw) + ' TB/s on ' + nm(a) + ', and ' + nf(b.gb) + ' GB at ' + nf(b.bw) + ' on ' + nm(b) + '.';
      if (a.onchip || b.onchip) { var o = a.onchip ? a : b, n = o === a ? b : a; return cap(nm(o)) + ' keeps its memory on the chip, ' + nf(o.gb) + ' GB of SRAM at ' + nf(o.bw) + ' TB/s. ' + cap(speed(n)) + '.'; }
      if (a.bw == null && b.bw == null) return 'Neither maker publishes a memory bandwidth.';
      var m = a.bw == null ? a : b; return m.maker + ' publishes no memory bandwidth for ' + nm(m) + '.';
    };
    // a pair with nothing published for one chip or for both
    W.paper = function (a, b) {
      if (bare(a) && bare(b)) return ['Neither maker publishes a figure for FLOPS or memory bandwidth.'].concat(a.gb === b.gb ? ['Each chip has ' + nf(a.gb) + ' GB of memory.'] : []);
      var x = bare(a) ? a : b, y = x === a ? b : a; return [x.maker + ' publishes no figure for ' + ps(x) + ' FLOPS or memory bandwidth.'].concat(noFig(y) ? [z0(y) + '.'] : []);
    };

    /* ================= tests: one tester, one job. Two chips are compared only inside one of these ================= */
    var OFF = 'Offline means that all the queries are given at the start.';
    var B2 = 'nvidia-b200', B3 = 'nvidia-b300', RU = 'nvidia-vr200', H1 = 'nvidia-h100', H2 = 'nvidia-h200-china', H8 = 'nvidia-h800', HN = 'nvidia-h20', A1 = 'nvidia-a100', A8 = 'nvidia-a800', M55 = 'amd-mi355x', M45 = 'amd-mi455x', M25 = 'amd-mi325x', M00 = 'amd-mi300x', DT = 'huawei-ascend-950dt', PR = 'huawei-ascend-950pr', C9 = 'huawei-ascend-910c', B9 = 'huawei-ascend-910b', T7 = 'google-tpu-v7-ironwood', T3 = 'aws-trainium3', JA = 'openai-jalapeno';
    var V = function () { var o = {}, i; for (i = 0; i < arguments.length; i += 2) o[arguments[i]] = arguments[i + 1]; return o; };
    var key = function (a, b) { return [a, b].sort().join('|'); };
    var pl = W.pl = function (c) { return /^(TPU|Trainium|Jala|Rubin|Maia|MTIA|Gaudi|WSE|LPU|MTT|Siyuan)/.test(c.s) ? c.s + ' chips' : c.s + 's'; };
    // the B200, B300 and Rubin trained in racks of 72. Only the B200 is also sold, and rated here, in servers of eight
    var racked = function (c) { return c.id === B2 ? 'B200s in racks' : pl(c); };
    W.TESTS = [
      { id: 'deepseek', kind: 'tokens', n: 1, who: 'DeepSeek, in its own service', when: 'December 2026', job: 'Inference for DeepSeek’s users', cap: 'Tokens written a second by each chip, in DeepSeek’s own service, 1 December 2026', v: V(DT, 7409, B2, 17840), src: ['ds', 'dsnotes'] },
      { id: 'llama-2026', kind: 'tokens', n: 8, who: 'AMD and CoreWeave, in MLPerf', when: 'September 2026', job: 'Inference with Llama 2 70B', cap: 'Tokens written a second by eight chips, with Meta’s Llama 2 70B model, in MLPerf’s offline test, September 2026', v: V(M55, 106517, B2, 102703), src: ['amd61'] },
      { id: 'llama-2025', kind: 'tokens', n: 8, who: 'Nvidia and AMD, in MLPerf', when: 'April 2025', job: 'Inference with Llama 2 70B', cap: 'Tokens written a second by eight chips, with Meta’s Llama 2 70B model, in MLPerf’s offline test, April 2025', v: V(H1, 31307, H2, 34988, M25, 33928),
        say: function (a, b, x, y) { return 'In MLPerf’s offline test in April 2025, eight ' + pl(a) + ' wrote ' + x + ' tokens a second with Llama 2 70B and eight ' + pl(b) + ' ' + y + '.'; }, lim: function (a, b) { return a.maker === b.maker ? 'Nvidia ran both itself.' : 'AMD and Nvidia each ran their own.'; }, def: OFF, src: ['l2'] },
      { id: 'llama33', kind: 'tokens', one: 1, n: 1, handled: 1, who: 'SemiAnalysis', when: 'October 2025', job: 'Inference with Llama 3.3 70B', cap: 'Tokens handled a second by each chip, read and written together, with Meta’s Llama 3.3 70B model, SemiAnalysis, October 2025', v: V(H2, 2978, B2, 5994),
        say: function (a, b, x, y) { return 'In SemiAnalysis’s test of Llama 3.3 70B in October 2025, each ' + a.s + ' handled ' + x + ' tokens a second and each ' + b.s + ' ' + y + '.'; }, lim: 'Tokens read and written are counted together.', more: 'Both chips gave each user 45 tokens a second. The gap was about the same at two higher speeds.', src: ['l33'] },
      { id: 'train-1024', kind: 'minutes', n: 1024, who: 'Nvidia, in MLPerf', when: 'November 2026', job: 'Training a part-trained DeepSeek-V3 to a target quality', cap: 'Minutes to finish the same test. 1,024 chips each, in MLPerf, November 2026', v: V(B2, 12.36, B3, 8.03, RU, 4.14),
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2026, 1,024 ' + racked(a) + ' took ' + x + ' minutes to bring a part-trained DeepSeek-V3 to a target quality and 1,024 ' + racked(b) + ' ' + y + '.'; }, lim: 'Nvidia ran both itself.', src: ['train61'] },
      { id: 'train-8192', kind: 'minutes', n: 8192, who: 'Google and Nvidia, in MLPerf', when: 'November 2026', job: 'Training a part-trained DeepSeek-V3 to a target quality', cap: 'Minutes to finish the same test. 8,192 chips each, in MLPerf, November 2026', v: V(T7, 1.702, B3, 1.53), f: function (x) { return x === 1.53 ? '1.530' : String(x); },
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2026, 8,192 ' + pl(a) + ' took ' + x + ' minutes to bring a part-trained DeepSeek-V3 to a target quality and 8,192 ' + pl(b) + ' ' + y + '.'; }, lim: 'Google and Nvidia each ran their own.', src: ['t8192'] },
      { id: 'tune-2024', kind: 'minutes', n: 8, who: 'Nvidia, in MLPerf', when: 'November 2024', job: 'Fine-tuning Llama 2 70B to a target quality', cap: 'Minutes to finish the same test. Eight chips each, with Meta’s Llama 2 70B model, in MLPerf, November 2024', v: V(H1, 27.928, H2, 24.116, B2, 12.958),
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2024, eight ' + pl(a) + ' took ' + x + ' minutes to fine-tune Llama 2 70B to a target quality and eight ' + pl(b) + ' ' + y + '.'; }, lim: 'Nvidia ran both itself.', src: ['ft41'] },
      { id: 'bert', kind: 'minutes', n: 8, who: 'Nvidia, in MLPerf', when: 'November 2022', job: 'Training the BERT language model', cap: 'Minutes to finish the same test. Eight chips each, with the BERT language model, in MLPerf, November 2022', v: V(A1, 16.882, H1, 6.378),
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2022, eight ' + pl(a) + ' took ' + x + ' minutes to train BERT, a small language model, to a target quality and eight ' + pl(b) + ' ' + y + '.'; }, lim: 'Nvidia ran both itself.', src: ['bert'] },
      { id: 'llama33-amd', kind: 'tokens', one: 1, n: 1, handled: 1, who: 'SemiAnalysis', when: 'October 2025', job: 'Inference with Llama 3.3 70B', cap: 'Tokens handled a second by each chip, read and written together, with Meta’s Llama 3.3 70B model, SemiAnalysis, October 2025', v: V(H1, 1848, M00, 1787), more: 'Both ran the same software and gave each user 38 tokens a second.', src: ['mi300'] },
      { id: 'tune-2026', kind: 'minutes', n: 8, who: 'several companies, in MLPerf', when: 'November 2026', job: 'Fine-tuning Llama 2 70B to a target quality', cap: 'Minutes to finish the same test. The fastest entry with eight chips, with Meta’s Llama 2 70B model, in MLPerf, November 2026', v: V(M00, 22.834, B2, 7.845, M55, 6.98, B3, 6.499, RU, 2.763), f: function (x) { return x === 6.98 ? '6.980' : String(x); },
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2026, the fastest eight ' + pl(a) + ' took ' + x + ' minutes to fine-tune Llama 2 70B to a target quality and the fastest eight ' + pl(b) + ' ' + y + '.'; }, lim: function (a, b) { return 'Different companies ran them' + (a.id === M00 || b.id === M00 ? ', and the MI300X entry used older software.' : ', each with its own software.'); }, src: ['ft61'] },
      { id: 'glm-325', kind: 'tokens', n: 1, handled: 1, who: 'SemiAnalysis', when: 'December 2026', job: 'Inference with GLM 5.2 and 5.3', cap: 'The most tokens each chip handled a second with GLM 5.2 and 5.3, read and written together, in results SemiAnalysis publishes, December 2026', v: V(M25, 1230, T3, 31041), src: ['ixi'] },
      { id: 'one-sum', kind: 'sums', n: 1, part: 1, who: 'SemiAnalysis', when: 'October 2026', job: 'BF16 matrix multiplication', cap: 'TFLOPS from each chip in BF16 matrix multiplication, SemiAnalysis, October 2026', v: V(B3, 1539, B2, 1472, M55, 1307, H1, 747, H2, 735, M25, 592, M00, 519, PR, 325),
        say: function (a, b, x, y) { return 'In October 2026 ' + nm(a) + ' reached ' + x + ' TFLOPS in BF16 matrix multiplication and ' + nm(b) + ' ' + y + '.'; }, lim: 'Matrix multiplication is only one part of running a model.', more: 'The research firm SemiAnalysis timed both in October 2026 at matrix multiplication, the main work of an AI model.', src: ['sa'] },
      { id: 'lab-sum', kind: 'sums', n: 1, part: 1, who: 'Pengcheng Laboratory', when: 'July 2026', job: 'FP16 matrix multiplication', cap: 'TFLOPS from each chip in FP16 matrix multiplication, Pengcheng Laboratory, July 2026', v: V(H8, 680, B9, 259, A8, 257),
        say: function (a, b, x, y) { return 'In 2026 ' + nm(a) + ' reached ' + x + ' TFLOPS in FP16 matrix multiplication and ' + nm(b) + ' ' + y + '.'; }, lim: 'Matrix multiplication is only one part of running a model.', more: 'The Pengcheng Laboratory in China, which runs Ascend computers, timed both in 2026 at matrix multiplication, the main work of an AI model.', src: ['lab'] }
    ];
    W.TESTS.forEach(function (t) { t.fmt = function (x) { return nf(t.f ? t.f(x) : x); }; });
    /* What SemiAnalysis's free comparison pages say of 43 pairs, counted from the pages saved on 21 and 22 December 2026. For each
       pair: the models on which the first chip was ahead, those on which the second was, and the software. A chip is ahead on a
       model when it handled more tokens at most of the three speeds a page prints. The B200 and the B300 are those in servers of
       eight. The last two numbers are the same count for their racks. SemiAnalysis groups versions of a model under one name, and
       the names here are the versions the two chips ran */
    var MOD = { v41: ['DeepSeek V4.1 Flash', 'deepseek-v41-flash'], v4: ['DeepSeek V4 Pro', 'deepseek-v4'], r1: ['DeepSeek R1', 'deepseek-r1'], g52: ['GLM 5.2', 'glm-5-3'], g53: ['GLM 5.3', 'glm-5-3'], g523: ['GLM 5.2 and 5.3', 'glm-5-3'], g53f: ['GLM 5.3 Flash', 'glm-5-3-flash'], g5: ['GLM 5', 'glm-5-1'], g51: ['GLM 5 and 5.1', 'glm-5-1'], k3: ['Kimi K3', 'kimi-k3'], k31: ['Kimi K3.1 Pro', 'kimi-k31-pro'], k25: ['Kimi K2.5', 'kimi-k26'], k256: ['Kimi K2.5 and K2.6', 'kimi-k26'], muse: ['Muse Spark 1.3', 'muse-spark-open'], q35: ['Qwen 3.5', 'qwen-3-5'], q38: ['Qwen 3.8 Flash Next', 'qwen-3-8-flash-next'], oss: ['gpt-oss 120B', 'gptoss-120b'], m3: ['MiniMax M3', 'minimax-m3'], m31: ['MiniMax M3.1 Flash', 'minimax-m31-flash'], m25: ['MiniMax M2.5', 'minimax-m27'], ergo: ['Amazon Ergo', 'amazon-ergo'], l33: ['Llama 3.3 70B', 'llama-3-3-70b'] };
    var IXT = {
      'b200|tpu-v7': ['', 'v41 g52 g53f k3 k31 muse q35 q38', 'diff', [2, 5]],
      'h200|tpu-v7': ['', 'v41 g53f k3 muse q35 q38', 'diff'],
      'h100|tpu-v7': ['', 'v41 g53f q35 q38', 'diff'],
      'mi300x|tpu-v7': ['', 'v41 g53f q35', 'diff'],
      'mi325x|tpu-v7': ['', 'v41 g53f g52 q35', 'diff'],
      'mi355x|tpu-v7': ['k3 k31', 'v41 g53f g523 muse q35 q38', 'diff'],
      'a100|tpu-v7': ['', 'v41', 'diff'],
      'tpu-v7|rubin': ['', 'v41 g523 k3 k31 muse', 'diff'],
      'tpu-v7|trainium3': ['g523', '', 'diff'],
      'jalapeno|tpu-v7': ['muse', '', 'diff'],
      'b200|jalapeno': ['', 'r1 oss k256 muse', 'diff', [0, 4]],
      'b300|jalapeno': ['', 'r1 k25 muse', 'diff', [1, 2]],
      'h100|jalapeno': ['', 'oss', 'diff'],
      'h200|jalapeno': ['', 'oss muse', 'diff'],
      'jalapeno|mi300x': ['oss', '', 'diff'],
      'jalapeno|mi325x': ['oss', '', 'diff'],
      'jalapeno|mi355x': ['r1 oss k25 muse', '', 'diff'],
      'jalapeno|rubin': ['', 'muse', 'diff'],
      'b200|trainium3': ['', 'g523', 'diff', [0, 1]],
      'b300|trainium3': ['', 'g523', 'diff', [1, 0]],
      'mi355x|trainium3': ['', 'g523', 'diff'],
      'trainium3|rubin': ['', 'g53', 'diff'],
      'a100|rubin': ['', 'v41', 'diff'],
      'h100|rubin': ['', 'v41 m31', 'diff'],
      'h200|rubin': ['', 'v41 k3 m31 muse', 'diff'],
      'mi325x|rubin': ['', 'v41', 'diff'],
      'a100|mi355x': ['', 'v41', 'diff'],
      'a100|mi325x': ['', 'v41', 'same'],
      'a100|mi300x': ['', 'v41', 'same'],
      'a100|h200': ['', 'v41', 'diff'],
      'a100|b200': ['', 'v41', 'diff', [0, 1]],
      'a100|b300': ['', 'v41', 'diff', [0, 1]],
      'b300|h100': ['ergo r1 v41 g53f m25 m3 m31 q35 q38', '', 'some', [8, 0]],
      'b300|h200': ['ergo r1 v41 g5 g53f k25 k3 m25 m3 m31 muse q35 q38', '', 'some', [11, 0]],
      'b300|mi325x': ['r1 v41 g5 g523 g53f k25 m25 m3 q35', '', 'some', [7, 0]],
      'b200|mi325x': ['r1 v41 g51 g52 g53f oss k256 l33 m25 m3 q35', '', 'some', [8, 0]],
      'h200|mi355x': ['', 'ergo r1 v41 g51 g53f oss k25 k3 l33 m25 m3 m31 muse q35 q38', 'some'],
      'h100|mi355x': ['', 'ergo r1 v41 g53f oss l33 m25 m3 m31 q35 q38', 'some'],
      'h200|mi300x': ['r1 v4 v41 g53f oss k25 l33 m25 m3 q35', '', 'some'],
      'mi325x|mi355x': ['', 'r1 v41 g51 g53f g523 oss k25 l33 m25 m3 q35', 'some'],
      'mi300x|mi325x': ['oss m3 q35', 'r1 v4 v41 g53f k25 l33 m25', 'some'],
      'h100|mi300x': ['r1 v41 oss l33 m25 m3', 'g53f q35', 'some'],
      'b200|h200': ['ergo r1 v41 g51 g53f oss k25 k3 l33 m25 m3 m31 muse q35 q38', '', 'some']
    };
    var SITE = { 'tpu-v7': 'tpuv7', trainium3: 'trn3', rubin: 'vr200' }, SOFTW = { diff: 'The software differed.', same: 'The software was the same.', some: 'The software differed on some models.' };
    // one pair's results, the right way round: { a, b: models with their pages, sw, ra, rb: racks }
    W.models = function (a, b) {
      var k = a.slug + '|' + b.slug, x = IXT[k], f = !x; if (f) { k = b.slug + '|' + a.slug; x = IXT[k]; } if (!x) return null;
      var at = k.split('|').map(function (s) { return SITE[s] || s; }).join('-vs-'), l = [x[0], x[1]].map(function (q) { return q ? q.split(' ').map(function (m) { return { m: m, t: MOD[m][0], u: IX + 'compare/' + MOD[m][1] + '-' + at }; }) : []; }), rk = x[3] || null;
      return { a: l[f ? 1 : 0], b: l[f ? 0 : 1], sw: x[2], rack: rk && (f ? [rk[1], rk[0]] : rk) };
    };
    var COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], cnt = W.cnt = function (n) { return COUNT[n] || String(n); };
    var kept = W.kept = function (c) { return nm(c) + (c.id === B2 || c.id === B3 ? ' in servers' : ''); };
    /* the answer such results give, and its limit: the software, racks where they went the other way, who supplied the results, then
       paper. SemiAnalysis publishes them, and did not run them all. Where the maker of the chip ahead supplied them, the verdict
       says so in its first words */
    var OAI = ['oss', 'r1', 'k25', 'k256'], own1 = function (x) { var l = x.a.concat(x.b), n = l.filter(function (q) { return OAI.indexOf(q.m) >= 0; }).length; return !n ? '' : n === l.length ? 'By OpenAI’s own results, ' : 'By results partly from OpenAI, '; };
    // beside a single model, "some of its results" would be read as being about that one, so what is known of that one is said
    var supplied = W.supplied = function (a, b, x) {
      var has = function (id) { return a.id === id || b.id === id; }, l = [], all = x.a.concat(x.b), one = all.length === 1;
      if (has(JA)) l.push('Jalapeño is not yet in service.' + (own1(x) ? ' SemiAnalysis checked OpenAI’s runs in person.[[jal]]' : ''));
      if (has(T3)) l.push('Amazon submitted Trainium3’s results, from racks of 144 chips.[[ixnews]]');
      if (has(T7) && !one) l.push('Some of the TPU v7’s results came from Google and its partners.[[tpuk]]');
      if (has(RU)) l.push(!one ? 'Rubin ran in racks of 72, and Nvidia supplied some of its results.[[tpuk]]' : has(T3) ? 'Rubin ran in racks of 72, and its result is a preview.[[tpuk]]' : 'Rubin ran in racks of 72.');
      if (has(RU) && has(JA)) l.push('In performance per watt, SemiAnalysis had Jalapeño far ahead on 14 December 2026, before Rubin’s latest result.[[ixnews]]');
      return l;
    };
    var models = function (a, b, x) {
      var n = x.a.length + x.b.length, up = x.a.length > x.b.length, m = Math.max(x.a.length, x.b.length), w = up ? a : b, l = up ? b : a, one = n === 1, V0 = up ? 'Yes' : 'No', R = x.rack, s = a.id === B2 || a.id === B3 ? a : b, si = s === a ? 0 : 1, split = R && R[0] && R[1]; // servers are named only where racks went another way
      var by = w.id === JA && own1(x) ? own1(x) : w.id === T3 ? 'By Amazon’s own results, ' : '', each = function (c) { return 'each ' + (split ? kept(c).replace(/^the /, '') : c.s) + (c.id === RU ? ' chip' : ''); };
      var yes = (by ? by + V0.toLowerCase() + '. ' : one ? V0 + ', on the one model tested. ' : m < n ? V0 + ', on most models. ' : up ? 'Yes, and faster. ' : 'No. ') + 'In results SemiAnalysis publishes' + (one ? ' for ' + (x.a[0] || x.b[0]).t : '') + ', as of December 2026, ' + each(w) + ' handled more tokens a second than ' + each(l) + ' at most speeds' + (one ? '' : ', on ' + (m < n ? cnt(m) + ' of ' + cnt(n) : n === 2 ? 'both' : 'all ' + cnt(n)) + ' models') + '.[[ixi]]';
      var turned = split ? pl(s) + ' in racks were ahead on ' + cnt(R[si]) + ' of ' + cnt(R[0] + R[1]) + '.' : '', A = W.arith(a, b), M = W.memory(a, b, !A), p = [A, M].filter(Boolean).join(' and '), how = [], J = a.id === JA || b.id === JA, given = x.a.concat(x.b).filter(function (q) { return q.m !== 'muse'; }).map(function (q) { return q.m === 'k256' ? 'Kimi K2.5' : q.t; });
      if (R && !split) how.push(pl(s) + ' in racks were ' + (R[si] ? 'ahead' : 'behind too') + (one ? '.' : ' on ' + (R[0] + R[1] === 2 ? 'both models.' : 'all ' + cnt(R[0] + R[1]) + '.')));
      if (J) how.push((given.length ? 'OpenAI supplied the results for ' + W.join(given) + '.[[jal]]' + (given.length < n ? ' For Muse Spark 1.3, SemiAnalysis’s page does not say who did.' : '') : 'SemiAnalysis’s page does not say who supplied Jalapeño’s result.'));
      if (one && (a.id === T7 || b.id === T7)) how.push('SemiAnalysis’s page does not say who supplied the TPU v7’s result.');
      return { yes: yes, lim: [SOFTW[x.sw], turned].concat(supplied(a, b, x), p ? ['On paper ' + nm(a) + ' has ' + p + '.'] : []).filter(Boolean).join(' '), how: how };
    };
    var NONE = 'No published test of both was found, as of ' + W.DATE + '.';

    /* ================= pairs with their own words ================= */
    var OWN = W.OWN = {}, own = function (a, b, o) { o.first = a; OWN[key(a, b)] = o; };
    var DSW = 'In DeepSeek’s own service on 1 December 2026, each ', DSN = 'DeepSeek did not name the Nvidia chip. Its notes point to the B200’s generation.[[dsnotes]]';
    own(DT, B2, { test: 'deepseek', yes: ['No. ' + DSW + '950DT wrote 7,409 tokens a second, less than half the 17,840 of each Nvidia chip.[[ds]]', 'Yes, and faster. ' + DSW + 'Nvidia chip wrote 17,840 tokens a second, more than twice the 7,409 of each 950DT.[[ds]]'], lim: DSN,
      how: ['For two hours DeepSeek served its V4.1 Flash model on both. These chips ran only decode, and other chips ran prefill.[[dsnotes]] Each user got 138 tokens a second from the 950DTs and 239 from the Nvidia chips.[[ds]] No independent repeat was found.',
        'DeepSeek also ran the model on both in its lab, on the same software. With few users the two were nearly level, at about 2,650 tokens a second for each 950DT and 2,800 for each Nvidia chip. With the most users they reached about 9,900 and 27,600.[[dslab]]'],
      extra: ['DeepSeek’s notes fit the B200 or its rack version, the GB200.[[dsnotes]] Its software supports both Huawei’s chips and Nvidia’s.[[dssoft]]'] });
    own(DT, C9, { about: 'The 910C has more silicon. Its two processors are about 665 square millimeters each, against about 400 in the 950DT.[[epoch]]' });
    own(C9, PR, { about: 'The 910C has more silicon. Its two processors are about 665 square millimeters each, against about 400 in the 950PR.[[epoch]]' });
    own(DT, PR, { about: 'The 950PR is the 950DT’s cheaper sister, with fewer cores and less memory bandwidth, built for prefill.[[sa]]' });
    own(C9, H1, { lim: 'No fair test of a whole 910C was found, as of ' + W.DATE + '.', about: 'Huawei’s own paper of June 2025 put a 910C at 1,943 tokens a second, against 2,172 that others had published for an H100.[[hwp]] The two were not run side by side. News reports of February 2025 said that DeepSeek’s researchers had found a 910C to be worth 60 percent of an H100. The reports gave no method, and no test published by DeepSeek was found.[[cfr]]' });
    own(HN, H1, { lim: 'It is far behind for training and useful for inference.[[train]] ' + NONE, lim2: 'The H20 is far behind for training and useful for inference.[[train]] ' + NONE });
    own(H8, H1, { yes: ['On paper, yes in compute and memory, which are the same, and no in NVLink bandwidth, cut from 900 GB/s to 400.[[fab]]', 'On paper, yes. The H800 has the same compute and memory, and less NVLink bandwidth, 400 GB/s against 900.[[fab]]'], lim: NONE, links: 1, extra: ['Nvidia made the H800 for China under the 2022 US limits. DeepSeek trained its V3 model on 2,048 of them.[[dsv3]] Epoch AI judged them about as good as H100s for training, and worse for short-context inference.[[train]]'], src: ['fab', 'dsv3'] });
    own(A8, A1, { yes: ['On paper, yes in compute and memory, which are the same, and no in NVLink bandwidth, cut from 600 GB/s to 400.[[csis]]', 'On paper, yes. The A800 has the same compute and memory, and less NVLink bandwidth, 400 GB/s against 600.[[csis]]'], lim: NONE, links: 1, extra: ['Nvidia made the A800 for China under the 2022 US limits.[[csis]]'], src: ['csis'] });
    own(M00, H1, { about: 'On Llama 3.3 70B in October 2025, with the same software, the two were level at 38 tokens a second for each user. At 78, each H100 handled 877 and each MI300X 688.[[mi300]]' });
    own(B2, M55, { test: 'llama-2026', yes: ['It depends on the test. In MLPerf’s offline test in September 2026 the two were level on Llama 2 70B, and the MI355X wrote a third more on gpt-oss 120B.[[amd61]] In results SemiAnalysis publishes, as of December 2026, the B200 was ahead on 11 of 18 models, that one included.[[ixi]]', 'It depends on the test. In MLPerf’s offline test in September 2026 the two were level on Llama 2 70B, and the MI355X wrote a third more on gpt-oss 120B.[[amd61]] In results SemiAnalysis publishes, as of December 2026, the B200 was ahead on 11 of 18 models, that one included.[[ixi]]'], lim: 'In MLPerf AMD ran its own chips and the cloud company CoreWeave the B200s. The software differed each time.',
      how: ['With Meta’s Llama 2 70B model the B200s wrote 102,703 tokens a second and the MI355Xs 106,517. With OpenAI’s gpt-oss 120B the B200s wrote 91,487 and the MI355Xs 121,818.[[amd61]]'], def: OFF, more: [{ l: 'Inference with gpt-oss 120B, tokens written a second by eight chips (AMD and CoreWeave, in MLPerf’s offline test, September 2026)', v: V(B2, '91,487', M55, '121,818'), k: 'amd61' }] });
    var ixs = function (s) { return s + '[[ixi]]'; }, R3 = 'In results SemiAnalysis publishes for GLM 5.2 and 5.3, as of December 2026, each B300 in racks handled far more tokens a second than each Trainium3, and each B300 in servers fewer.[[ixi]]';
    own(B3, T3, { yes: ['It depends on how the B300 is sold. ' + R3, 'It depends on how the B300 is sold. ' + R3] });
    // figures the page of this pair leaves out of its table, because the two chips ran in different number formats
    var paperOf = function (a, b) { return 'Published figures disagree. On paper ' + nm(a) + ' has ' + W.arith(a, b) + ' and ' + W.memory(a, b) + '.@@ In results SemiAnalysis publishes for GLM 5.2 and 5.3, as of December 2026, each Trainium3 handled far more tokens a second.[[ixi]]'; };
    own(M25, T3, { test: 'glm-325', sheets: 1, yes: [paperOf(by[M25], by[T3]), paperOf(by[T3], by[M25])], lim: 'The MI325X ran in FP8 and Trainium3 in FP4, with different software. Amazon submitted Trainium3’s results, from racks of 144 chips.[[ixnews]]',
      how: ['The MI325X’s figures reach speeds of 88 tokens a second for each user. Trainium3’s 31,041 was at 92.[[ixi]]'] });
    // where a later test, or many, say something else than the test that is printed
    own(H2, M25, { lim: ixs('AMD and Nvidia each ran their own. In results SemiAnalysis publishes, as of December 2026, the H200 was ahead on most models.') });
    own(B3, T7, { lim: ixs('Google and Nvidia each ran their own. Results SemiAnalysis publishes for inference are mixed, as of December 2026.') }); own(B3, M55, { lim: ixs('Different companies ran them, each with its own software. Results SemiAnalysis publishes for inference are mixed, as of December 2026.') });
    own(A1, H1, { about: 'In December 2026 SemiAnalysis found that an H100 handled 88 to 190 percent more tokens than an A100 on a newer model, DeepSeek V4.1 Flash.[[a100]]' });
    own(B9, A1, { about: 'In a 2026 laboratory test of FP16 matrix multiplication, a 910B reached 259 TFLOPS and an A800, which has the A100’s compute, 257.[[lab]]' });

    /* ---- what stands beside a figure on paper: how the chip was sold when it was rated, and what the maker counted ---- */
    W.basis = function (a, b) {
      // every pair with one of these notes on the B200 is compared in FP8
      var out = [], has = function (id) { return a.id === id || b.id === id; }, p = W.prec(a, b), B2R = 'The B200 here is the version sold in servers of eight. In a rack it is rated at 5,000 TFLOPS in FP8.[[dgx]]'; if (!p) return out;
      if (has(DT) && has(B2)) out.push('' + B2R + '');
      else if (has(B2) && (has(B3) || has(RU))) out.push(B2R);
      if (has(B3)) out.push('The B300 is rated here as sold in racks of 72. In servers of eight it is rated lower.[[gb300]]');
      if (has(RU)) out.push('Rubin is rated as sold in racks of 72.[[vr]]');
      if (has(DT)) out.push('Huawei’s figure adds vector units to the matrix units, and Nvidia’s does not. Without them the 950DT has 44 percent of an H100’s TFLOPS, in FP8 and in FP16.[[hwwp]]');
      else if (has(PR)) out.push('Huawei’s figure adds vector units to the matrix units, and Nvidia’s does not.[[hwwp]] It is for the card Huawei sells with the 950PR.');
      return out;
    };

    /* ================= the answer ================= */
    // how far one chip leads the other in a test: 1 is level, over 1 the first chip is ahead
    var lead = W.lead = function (t, a, b) { var x = t.v[a.id], y = t.v[b.id]; return t.kind === 'minutes' ? y / x : x / y; };
    var word = function (q) { return q >= 1.12 ? 'Yes, and faster.' : q > 1.05 ? 'Yes, and a little faster.' : q >= 0.95 ? 'Yes, about level.' : q > 0.88 ? 'No, but it is close.' : 'No.'; };
    // the figures both makers publish: FLOPS in one format, memory bandwidth, memory capacity
    var measures = W.measures = function (a, b) { var p = W.prec(a, b), M = !a.onchip && !b.onchip && a.bw != null && b.bw != null; return { ar: p ? p.a / p.b : null, bw: M ? a.bw / b.bw : null, gb: M && a.gb != null && b.gb != null ? a.gb / b.gb : null }; };
    var size = function (a, b) { return nf(a.gb) + ' GB against ' + nf(b.gb); };
    var onpaper = function (a, b) {
      var m = measures(a, b), up = function (r) { return r != null && r >= 1.07; }, dn = function (r) { return r != null && r <= 0.935; }, A = W.arith(a, b), M = W.memory(a, b), chip = a.onchip || b.onchip, o = a.onchip ? a : b, l = [m.ar, m.bw, m.gb], v;
      if (A && M) {
        // FLOPS and memory bandwidth decide. More memory lets a larger model fit and does not make a slower chip as good, so it is a clause
        l = [m.ar, m.bw]; v = l.some(up) ? (l.some(dn) ? 0 : 1) : l.some(dn) ? -1 : 2;
        var other = v === 1 && dn(m.gb) ? 'less' : v === -1 && up(m.gb) ? 'more' : v === 2 && (up(m.gb) || dn(m.gb)) ? (m.gb > 1 ? 'more' : 'less') : '', has = 'has ' + A + ' and ' + M + (other ? ', but ' + other + ' memory, ' + size(a, b) : '') + '.';
        return v === 0 ? { v: 'It depends on the workload. ', t: 'On paper it ' + has } : { v: v === 1 ? 'On paper, yes. ' : v === -1 ? 'On paper, no. ' : 'On paper, yes, about level. ', t: 'It ' + has, m: 'On paper it ' + has };
      }
      if (A && chip && !(a.onchip && b.onchip)) return { v: 'It depends on the workload. ', t: 'On paper it has ' + A + '. ' + cap(nm(o)) + ' keeps its memory on the chip, as SRAM.' + (o.gb < 1 ? ' It holds ' + o.gb + ' GB, so a large model needs hundreds of them.' : '') };
      return { v: 'Published figures cannot say. ', t: '', why: [bare(a) || bare(b) ? W.paper(a, b)[0] : W.whyArith(a, b) || W.whyMemory(a, b)] };
    };
    W.answer = function (a, b) {
      var o = OWN[key(a.id, b.id)] || {}, i = o.first === a.id || !o.first ? 0 : 1;
      var tests = W.TESTS.filter(function (t) { return t.v[a.id] != null && t.v[b.id] != null; });
      if (o.test) tests.sort(function (x, y) { return (y.id === o.test) - (x.id === o.test); });
      var t = tests[0] || null, r = { a: a, b: b, own: o, test: t, tests: tests, more: [], extra: [], how: [], src: [], address: W.address(a, b), question: W.question(a, b) };
      var x = W.models(a, b), mt = x && (!t || t.kind === 'sums' || t.one) ? { id: 'models', kind: 'models', ixt: x, src: ['ixi'], n: 1 } : null;
      if (mt) {
        // one rule for every pair: a test of a whole model decides, then a single calculation, then figures on paper
        var g = models(a, b, x); t = mt; tests = [mt].concat(tests); r.test = mt; r.tests = tests;
        r.yes = o.yes ? o.yes[i] : g.yes; r.lim = o.lim || g.lim; r.how = g.how; r.src = [W.src('ixi')]; r.sheets = /On paper/.test(r.lim) ? W.paperSrc(a, b) : []; r.def = 'A chip is ahead on a model when it handles more tokens, read and written, at most of the three speeds SemiAnalysis prints.';
      } else if (t) {
        var q = lead(t, a, b), say = t.say && t.say(a, b, t.fmt(t.v[a.id]), t.fmt(t.v[b.id])) + '[[' + t.src[0] + ']]', L = typeof t.lim === 'function' ? t.lim(a, b) : t.lim;
        r.yes = o.yes ? o.yes[i] : word(q) + ' ' + say;
        r.lim = o.lim || L; if (o.sheets) r.sheets = W.paperSrc(a, b);
        // who ran it stands in the answer, and is not said again beside the picture
        r.how = o.how || [typeof t.more === 'function' ? t.more(a, b) : t.more].filter(Boolean);
        r.def = o.def || (o.test === 'deepseek' ? '' : t.def || ''); r.src = t.src.map(W.src);
      } else {
        var p = onpaper(a, b), N = NONE, own3 = i ? o.lim2 || o.lim : o.lim;
        if (o.yes) { r.yes = o.yes[i]; r.lim = o.lim; r.src = o.src.map(W.src); }
        else { r.yes = p.t ? p.v + p.t : p.v.trim(); r.lim = p.t ? own3 || N : p.why[0] + ' ' + (own3 || N); r.src = W.paperSrc(a, b); }
      }
      if (o.extra) r.extra = o.extra; if (o.about) r.extra = r.extra.concat([o.about]);
            r.more = (o.more || []).map(function (x) { return { l: x.l, a: x.v[a.id], b: x.v[b.id], src: W.src(x.k) }; });
      tests.slice(1).forEach(function (q2) { r.more.push({ l: q2.job + (q2.kind === 'minutes' ? ', minutes on ' + nf(q2.n) + ' chips' : q2.kind === 'sums' ? ', TFLOPS' : ', tokens ' + (q2.handled ? 'handled' : 'written') + ' a second' + (q2.n > 1 ? ' by eight chips' : ' by each chip')) + ' (' + q2.who + ', ' + q2.when + ')', a: q2.fmt(q2.v[a.id]), b: q2.fmt(q2.v[b.id]), src: W.src(q2.src[0]) }); });
      r.part = t ? 'test' : o.links ? 'links' : 'arithmetic'; r.link = t ? (t.id === 'deepseek' ? 'About this service' : t.ixt || t.id === 'glm-325' ? 'About these results' : 'About the test') : 'Compare them on paper';
      return r;
    };
    W.brief = function (r) { return { yes: r.yes, lim: r.lim, part: r.part, link: r.link }; };
    W.paperSrc = function (a, b) {
      var p = W.prec(a, b), out = [], add = function (l) { (l || []).slice(0, 1).forEach(function (s) { if (!out.some(function (q) { return q.u === s.u; })) out.push(s); }); };
      [a, b].forEach(function (c) { if (p) add(c.src[p.key].length ? c.src[p.key] : c.src.f16); add(c.src.bw); });
      [a, b].forEach(function (c) { if (!p) add(c.src.f4.length ? c.src.f4 : c.src.f8.length ? c.src.f8 : c.src.f16); });
      return out;
    };
    // the two figures on paper, for a copied answer
    W.figures = function (a, b) { var p = W.prec(a, b), M = measures(a, b).bw != null, l = []; if (p) l.push(nf(p.a) + ' against ' + nf(p.b) + ' ' + p.word + ' TFLOPS'); if (M) l.push(nf(a.bw) + ' against ' + nf(b.bw) + ' TB/s of memory bandwidth'); return l.length ? cap(W.join(l)) + '.' : ''; };
    W.copy = function (r, url) { return r.question + ' ' + W.plain([r.yes, r.lim].concat(r.test || r.own.yes ? [] : [W.figures(r.a, r.b)]).filter(Boolean).join(' ')) + (r.src.length ? ' Source: ' + r.src.map(function (s) { return s.p + ', ' + s.t + (s.d ? ', ' + s.d : ''); }).join('. ') + '.' : '') + ' Chip Supply Chain, version of ' + W.DATE + ', ' + url; };

    /* ================= names people type ================= */
    W.ALIAS = [
      [/^(nvidia )?b100$/, 'b200', 'No test result for the B100 was found. The B200 is the Blackwell chip with test results.'],
      [/^(nvidia )?(blackwell|black well)$/, 'b200', 'Blackwell is the name of a generation. The B200 is its chip with the most test results.'],
      [/^gb200( nvl72)?$/, 'b200', 'The GB200 is the rack version of the B200.'],
      [/^(gb300( nvl72)?|blackwell ultra)$/, 'b300', 'The B300 is the chip in Nvidia’s GB300 racks.'],
      [/^(vera rubin|vr200|vr ?nvl72|r100)$/, 'rubin', ''],
      [/^(vera )?rubin ultra$/, 'rubin', 'The Rubin Ultra is not on this page. In November 2026 Nvidia said it was on track to launch in 2027. The Rubin is the nearest chip here.'],
      [/^(nvidia )?hopper$/, 'h100', 'Hopper is the name of a generation: the H100, H200, H20 and H800.'],
      [/^(huawei|ascend|huawei ascend|huawei chip|ascend 950|950)$/, '950dt', 'Huawei sells several Ascends. The 950DT is its newest in use.'],
      [/^(ascend )?910$/, '910c', 'The 910C is the newest of Huawei’s 910 chips here.'],
      [/^(ascend )?910d$/, '910c', 'The 910D is not on this page. The 910C is the nearest chip that is.'],
      [/^(ascend )?960$/, '950dt', 'The Ascend 960 is not on this page. The 950DT is Huawei’s newest in use.'],
      [/^b30a?$/, 'h20', 'The B30A is not on this page. Nvidia built it for China, as it built the H20.'],
      [/^rtx/, 'h20', 'The RTX Pro chips are not on this page. The H20 is the nearest chip here that Nvidia built for China.'],
      [/^nvidia$/, 'b200', ''], [/^amd$/, 'mi355x', ''], [/^(google|tpu|ironwood)$/, 'tpu-v7', ''], [/^trillium$/, 'tpu-v6e', ''], [/^zebrafish$/, 'tpu-8i', ''], [/^(amazon|aws|trainium)$/, 'trainium3', ''], [/^(microsoft|maia)$/, 'maia-200', ''], [/^(meta|mtia)$/, 'mtia-400', ''], [/^openai$/, 'jalapeno', ''], [/^(intel|gaudi)$/, 'gaudi-3', ''], [/^cerebras$/, 'wse-3-turbo', ''], [/^groq$/, 'lpu', ''], [/^cambricon$/, 'siyuan-590', ''], [/^moore ?threads$/, 'mtt-s5000', '']
    ];
    var norm = W.norm = function (s) { return String(s || '').toLowerCase().replace(/ñ/g, 'n').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
    W.find = function (q) {
      var n = norm(q), out = [], hit = null, tight = n.replace(/ /g, '');
      if (!n) return { list: CHIPS.slice(), note: '' };
      W.ALIAS.some(function (x) { if (x[0].test(n)) { hit = x; return true; } return false; });
      if (hit) out.push(slug[hit[1]]);
      CHIPS.forEach(function (c) { var s = norm(c.s).replace(/ /g, ''), f = norm(c.q).replace(/ /g, ''); if (out.indexOf(c) < 0 && (s === tight || f === tight)) out.push(c); });
      CHIPS.forEach(function (c) { if (out.indexOf(c) < 0 && norm(c.s).replace(/ /g, '').indexOf(tight) === 0) out.push(c); });
      CHIPS.forEach(function (c) { var h = norm([c.maker, c.q, c.s, c.fam, c.name].join(' ')); if (out.indexOf(c) < 0 && (h.indexOf(n) >= 0 || h.replace(/ /g, '').indexOf(tight) >= 0 || n.split(' ').every(function (w) { return h.indexOf(w) >= 0; }))) out.push(c); });
      return { list: out, note: hit ? hit[2] : '', to: hit ? slug[hit[1]] : null };
    };
    return W;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.PAIR_WORDS = make(root.PAIR_CHIPS);
})(this);

/* chips6: the page's markup for a pair, from words.js. Runs in the page and in the build, so the HTML that arrives already
   holds the first pair and nothing jumps when the scripts wake. */
(function (root) {
  'use strict';
  var make = function (W) {
    var V = {}, nf = W.nf;
    var esc = V.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    // a number format never breaks at its hyphen
    var bit = V.bit = function (h) { return h.replace(/gpt-oss 120B|DeepSeek-(?:R1|V3)|Llama (?:2|3\.3) 70B|TPU (?:v\d[a-z]?|8[ti])\b|Maia \d00\b|MTIA (?:v2|\d00)\b|Gaudi \d\b|WSE-3 Turbo|MTT S5000|Siyuan 590|GLM \d(?:\.\d)?|Kimi K[\d.]+\d|Muse Spark 1\.3|\b\d+ nm(?:-class)?/g, '<span class="nb">$&</span>').replace(/\b(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)\b/g, '$1\u00a0$2').replace(/\b(4|8|16)-bit\b/g, '<span class="nb">$1-bit</span>'); };
    // a source mark: [[key]] in the words, a number on the page, the document itself where the reader taps
    var sup = V.sup = function (keys) { return '<sup>' + keys.map(function (k) { var s = W.src(k); return '<a href="#s' + s.i + '" data-k="' + k + '" aria-label="Source ' + s.i + ': ' + esc(s.p) + '">' + s.i + '</a>'; }).join('<span>,</span>') + '</sup>'; };
    var txt = V.txt = function (t) { return bit(esc(t)).replace(/((?:\[\[\w+\]\])+)/g, function (m) { return sup(m.slice(2, -2).split(']][[')); }); };
    // a button cannot run from one line to the next, so a term of two words is a span that acts as one
    V.term = function (key, word) { var two = /[a-z] [a-z]/.test(word); return (two ? '<span role="button" tabindex="0"' : '<button type="button"') + ' class="gl-term" data-term="' + key + '">' + word + (two ? '</span>' : '</button>'); };
    /* the terms this page opens with the glossary's box (data/glossary.json), the ones a first screen needs most at the top.
       dot() marks each at its first place in a piece of the page: at most `max` of them, and none that `used` already holds */
    var TERMS = [['token', /\btokens?\b/], ['mlperf', /\bMLPerf\b/], ['nvlink', /\bNVLink\b/], ['flops', /\bT?FLOPS\b|\b[Cc]ompute\b/], ['memory bandwidth', /\b[Mm]emory bandwidth\b/], ['fp16, fp8 and fp4', /\b(?:FP16|BF16|FP8|FP4|16-bit|INT8)\b/], ['sparsity', /\bsparsity\b/],
      ['prefill and decode', /\b(?:prefill|decode)\b/], ['interconnect', /\b[Ii]nterconnect\b/], ['tpp', /\bTPP\b/], ['sram', /\bSRAM\b/], ['rack', /\bracks?\b/], ['training', /\b(?:training|fine-tune)\b/], ['inference', /\binference\b/], ['gb/s', /\b[GT]B\/s/]];
    var CLOSED = /^(?:a|sup|button|summary|h[1-6]|svg|b|strong|small|i|em|th|label)$/;
    V.dot = function (html, max, used) {
      var part = String(html).split(/(<[^>]+>)/), open = [], deep = 0, on; used = used || {};
      part.forEach(function (t, i) { var m = /^<(\/?)([a-z][a-z0-9]*)/.exec(t); if (i % 2) { if (m && CLOSED.test(m[2])) deep += m[1] ? -1 : 1; } else if (!deep && t) open.push(i); });
      on = TERMS.filter(function (q) { return !used[q[0]] && open.some(function (i) { return q[1].test(part[i]); }); }).slice(0, max);
      open.forEach(function (i) {
        var t = part[i], out = '', at, m; do { at = null; on.forEach(function (q) { if (used[q[0]]) return; m = q[1].exec(t); if (m && (!at || m.index < at[1].index)) at = [q[0], m]; });
          // the word keeps what follows it, a stop or an ’s, on its line
          if (at) { used[at[0]] = 1; m = at[1]; var end = /^[^\s<]*/.exec(t.slice(m.index + m[0].length))[0]; out += t.slice(0, m.index) + (/[a-z] [a-z]/.test(m[0]) ? V.term(at[0], m[0]) + end : '<span class="nb">' + V.term(at[0], m[0]) + end + '</span>'); t = t.slice(m.index + m[0].length + end.length); } } while (at);
        part[i] = out + t;
      });
      return part.join('');
    };
    // a data sheet, which has no number in the list of sources
    var sheet = V.sheet = function (s, label) { return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener" data-p="' + esc(s.p) + '" data-t="' + esc(s.t) + '" data-d="' + esc(s.d || '') + '">' + esc(label || s.p) + '</a>'; };
    var CHEV = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5"/></svg>';
    // a name in the question is a box that opens a list, and looks like one
    var pick = function (c, s, end) { return '<span class="nb"><button type="button" class="pk" data-pick="' + s + '" aria-haspopup="dialog" title="Choose another chip" aria-label="' + esc(c.q) + ', choose another chip">' + esc(c.q) + CHEV + '</button>' + (end || '') + '</span>'; };
    V.question = function (a, b) { return 'Is ' + esc(a.mk) + ' ' + pick(a, 'a') + ' <span class="nb">as good as</span> ' + (a.mk === b.mk ? (b.the ? 'the ' : '') : esc(b.mk) + ' ') + pick(b, 'b', '?'); };
    /* the first screen: an answer, its limit, and one plain link to the rest */
    V.answer = function (r, alias) {
      var l = r.sheets || (!r.test && /On paper/.test(r.yes) ? r.src : []), sheets = l.length ? '<sup>' + l.slice(0, 4).map(function (s, i) { return sheet(s, 'abcd'.charAt(i)); }).join('<span>,</span>') + '</sup>' : '';
      return (alias ? '<p class="al">' + esc(alias) + '</p>' : '') + V.dot('<p class="yes">' + txt(r.yes).replace('@@', sheets) + (r.sheets ? '' : sheets) + '</p><p class="lim">' + txt(r.lim) + (r.sheets && r.yes.indexOf('@@') < 0 ? sheets : '') + '</p>', 3, { 'gb/s': 1 }) + '<p class="lk"><a href="#' + r.address + '/' + r.part + '" data-part="' + r.part + '">' + r.link + '</a></p>';
    };
    var pale = function (c) { return c.layout && (c.id === 'huawei-ascend-950dt' || (c.layout.hbm || []).length && c.stacks == null); };
    /* under the drawings. Three makers publish their package's size, and a chip with no drawing has none to estimate */
    var shot = function (c) { return !pale(c); }; // its parts stand where a picture shows them
    V.est = function (a, b) {
      var S = /^Published figures cannot say/.test(W.answer(a, b).yes) ? 'Size is not speed.' : '', l = [a, b].filter(pale), e = [a, b].filter(function (c) { return c.layout && c.layout.estimated && !c.layout.publishedSize; }); if (!a.layout && !b.layout) return '';
      return !e.length ? S : (S ? S + ' ' : '') + (e.length > 1 ? (e.every(shot) ? 'Sizes are estimates.' : l.length ? 'Sizes are estimates, and so are the parts drawn clear.' : 'Sizes in the picture are estimates.') : shot(e[0]) ? W.cap(W.ps(e[0])) + ' size is an estimate.' : l.length ? W.cap(W.ps(e[0])) + ' size is an estimate, and so are the parts drawn clear.' : 'In the picture, ' + W.ps(e[0]) + ' size is an estimate.');
    };
    /* six figures side by side under the answer. The larger of two is garnet, but for power, where larger is not better. A figure's
       letter is its source, and carries on from the answer's own letters */
    var SIX = [['Compute, ', 'FP16', 'TFLOPS', 'f16'], ['Compute, ', 'FP8', 'TFLOPS', 'f8'], ['Memory', '', 'GB', 'gb'], ['', 'Memory bandwidth', 'TB/s', 'bw'], ['', 'Interconnect', 'TB/s', 'lk'], ['Power', '', 'watts', 'watts']];
    var TM = { FP16: 'fp16, fp8 and fp4', 'Memory bandwidth': 'memory bandwidth', Interconnect: 'interconnect' };
    var none = function (c, k) { return k === 'f16' ? (c.sparse ? 'With sparsity only' : c.f4 != null ? 'FP4 only' : 'Not published') : k === 'f8' && (c.sup || {}).fp8 === 'no' ? 'Not supported' : k === 'lk' && c.lkt ? c.lkt : 'Not published'; };
    // a source has one letter on the first screen and in the figure under it, given in the order of the table
    var letters = function (r, cs) {
      var url = (r.sheets || (!r.test && /On paper/.test(r.yes) ? r.src : []) || []).slice(0, 4).map(function (s) { return s.u; });
      SIX.forEach(function (q) { cs.forEach(function (c) { var s = (c.src[q[3]] || [])[0]; if (s && c[q[3]] != null && url.indexOf(s.u) < 0) url.push(s.u); }); });
      return function (c, k) { var s = (c.src[k] || [])[0]; if (!s) return ''; var i = url.indexOf(s.u); if (i < 0) i = url.push(s.u) - 1; return '<sup>' + sheet(s, 'abcdefghijklmnopqrstuvwxyz'.charAt(i)) + '</sup>'; };
    };
    // third: a chip added to the two of the question, or nothing
    V.six = function (r, third) {
      var cs = [r.a, r.b].concat(third || []), mark = letters(r, cs);
      return '<table class="six' + (third ? ' tri' : '') + '"><thead><tr><td>' + (third ? '' : '<button type="button" class="pk ad" data-pick="c" aria-haspopup="dialog">Add a chip</button>') + '</td>' + cs.map(function (c, i) { return '<th scope="col">' + esc(c.s) + (i === 2 ? '<button type="button" class="rm" data-drop aria-label="Remove ' + esc(c.s) + '">Remove</button>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' + SIX.map(function (q) {
        var k = q[3], v = cs.map(function (c) { return c[k] == null ? null : k === 'lk' ? +(c.lk / 1000).toFixed(4) : c[k]; }), has = v.filter(function (n) { return n != null; }), m = Math.max.apply(null, has.concat(0)), lead = has.length > 1 && has.filter(function (n) { return n === m; }).length === 1;
        return '<tr><th scope="row">' + q[0] + (TM[q[1]] ? V.term(TM[q[1]], q[1]) : q[1]) + '<small>' + q[2] + '</small></th>' + v.map(function (n, i) {
          return n == null ? '<td class="no">' + esc(none(cs[i], k)) + '</td>' : '<td' + (lead && n === m && k !== 'watts' ? ' class="top"' : '') + '><b>' + nf(n) + '</b>' + (k === 'f16' && cs[i].n16 === 'BF16' ? '<em>BF16</em>' : '') + mark(cs[i], k) + '<i style="--w:' + Math.max(1.5, n / m * 100).toFixed(1) + '%"></i></td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    };
    /* the chips above, for one job: what is drawn, in its own unit. Training is drawn in FP8 where every chip has a figure for it, or else in
       the first format all of them share */
    V.job = function (r, third, job) {
      var cs = [r.a, r.b].concat(third || []), F = [['f8', 'FP8'], ['f16', 'FP16'], ['f4', 'FP4']], n = function (k) { return cs.filter(function (c) { return c[k] != null; }).length; }, k = 'bw', word = 'Memory bandwidth', unit = 'TB/s';
      if (job === 'training') { var f = F.filter(function (q) { return n(q[0]) === cs.length; })[0] || F.slice().sort(function (x, y) { return n(y[0]) - n(x[0]); })[0], bf = cs.filter(function (c) { return c.f16 != null && c.n16; }).map(function (c) { return c.n16; }); k = f[0]; word = 'Compute in ' + (k !== 'f16' ? f[1] : bf.indexOf('BF16') >= 0 ? (bf.indexOf('FP16') >= 0 ? '16-bit formats' : 'BF16') : 'FP16'); unit = 'TFLOPS'; }
      var v = cs.map(function (c) { return c[k]; }), has = v.filter(function (x) { return x != null; }), m = Math.max.apply(null, has.concat(0)), top = has.length > 1 && has.filter(function (x) { return x === m; }).length === 1 ? v.indexOf(m) : -1, step = m ? W.sheet(m) : 1, mark = letters(r, cs);
      return { cs: cs, v: v, max: m, top: top, step: step, title: word + ', ' + unit, note: m ? 'Each sheet is ' + nf(step) + ' ' + unit + '.' : '', names: cs.map(function (c, i) {
        return '<div data-c' + (i === top ? ' class="is-key"' : '') + ' style="left:calc(50% + ' + (i - (cs.length - 1) / 2) + ' * min(' + (100 / cs.length).toFixed(2) + '%, var(--gap, 270px)))">' + (v[i] == null ? '<b class="nil6">Not published</b>' : '<b>' + nf(v[i]) + '<sup>' + mark(c, k).replace(/<\/?sup>/g, '') + '</sup></b>') + '<strong>' + esc(c.s) + '</strong><span>' + esc(c.maker) + '</span></div>'; }).join('') };
    };
    V.next = '<nav class="nx" aria-label="More on this page"><a href="#china">Can they be sold to China?</a> <a href="#ahead">How much faster is Nvidia’s newest chip?</a> <a href="#all">All 38 chips</a></nav>';
    var cell = function (s, who, v, sub, w) { return '<div class="d-n ' + (w ? 'd-w ' : '') + s + '"><span>' + who + '</span><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; };
    var num = function (r, x, y, ua, ub, la, lb) { return cell('a', esc(la || r.a.s), x, ua) + cell('b', esc(lb || r.b.s), y, ub); };
    var num2 = function (r, x, y, ua, ub) { return cell('a', esc(r.a.s), x, ua, 1) + cell('b', esc(r.b.s), y, ub, 1); };
    // a test is drawn as plain bars, one under the other from one edge, or as clocks where it counts minutes. Figures on paper are
    // drawn as stacks of paper. In every other picture the order is the picture, the name, the number
    var bars = function (l, v, x, y) { var m = Math.max(x, y); return '<div class="brs" style="--n:' + Math.max.apply(null, v.map(function (s) { return s.replace(/\D/g, '').length * 0.63 + s.replace(/\d/g, '').length * 0.28; })).toFixed(2) + '">' + [x, y].map(function (q, i) { return '<div class="br ' + 'ab'.charAt(i) + '"><span>' + esc(l[i]) + '</span><p><i style="width:calc((100% - var(--nw)) * ' + (q / m).toFixed(4) + ')"></i><b>' + v[i] + '</b></p></div>'; }).join('') + '</div>'; };
    var clocks = function (x, y) { return [x, y].map(function (v, i) { return '<div class="d-f ' + 'ab'.charAt(i) + '"><canvas data-dial="' + v + '"></canvas></div>'; }).join(''); };
    // how much one sheet of paper stands for, so that the taller stack has between 12 and 40
    W.sheet = function (m) { var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10) - 1), l = [0.5, 1, 2, 2.5, 5, 10, 20], i; for (i = 0; i < l.length; i++) if (m / (p * l[i]) <= 40) return +(p * l[i]).toPrecision(3); return p * 20; };
    var stacks = function (f) { return '<div class="duo" data-duo="' + f + '" aria-hidden="true"></div>'; };
    // whose number it is: each chip, or how many chips together
    V.who = function (t, c) {
      if (t.id === 'deepseek') return c.id === 'nvidia-b200' ? 'Nvidia, B200 generation, first shipped 2024' : 'Huawei Ascend 950DT, on sale since 2026';
      if (t.id === 'train-1024') return '1,024 ' + (c.id === 'nvidia-b200' ? 'B200s in racks' : W.pl(c));
      return t.n === 1 ? (t.kind === 'sums' ? '' : 'Each ') + c.s : (t.n === 8 ? 'Eight' : nf(t.n)) + ' ' + W.pl(c);
    };
    /* what each chip did in the test. The picture says what it shows, who ran it and when */
    V.proof = function (r) {
      if (r.test.ixt) {
        var m = r.test.ixt, side = function (l) { return l.map(function (q) { return '<a href="' + esc(q.u) + '" target="_blank" rel="noopener">' + bit(esc(q.t)) + '</a>'; }).join(', '); }, nm2 = function (c) { return W.cap(W.kept(c).replace(/^the /, '')); };
        return '<p class="d-cap">Models on which each chip was ahead, in results SemiAnalysis publishes, December 2026' + sup(['ixi']) + '</p>' + num(r, m.a.length, m.b.length, side(m.a), side(m.b), nm2(r.a), nm2(r.b));
      }
      var t = r.test, x = t.v[r.a.id], y = t.v[r.b.id], src = sup([t.src[0]]);
      return '<p class="d-cap">' + bit(esc(t.cap)) + src + '</p>' + (t.kind === 'minutes' && Math.max(x, y) >= 3 ? clocks(x, y) + num(r, t.fmt(x), t.fmt(y), '', '', V.who(t, r.a), V.who(t, r.b)) : bars([V.who(t, r.a), V.who(t, r.b)], [t.fmt(x), t.fmt(y)], x, y));
    };
    V.PARTS = [['test', 'The test'], ['arithmetic', 'Compute'], ['memory', 'Memory'], ['links', 'Interconnect']]; // the first word of each is its address
    V.parts = function (r) { return V.PARTS.filter(function (p) { return p[0] !== 'test' || r.test; }).map(function (p) { return p[0] !== 'test' ? p : r.test.id === 'deepseek' ? ['test', 'The service'] : r.link === 'About these results' ? ['test', 'The results'] : p; }); };
    var SKIP = { 'google-tpu-8t': 1, 'google-tpu-8i': 1, 'openai-jalapeno': 1, 'microsoft-maia-200': 1, 'meta-mtia-400': 1, 'meta-mtia-300': 1, 'intel-gaudi3': 1, 'intel-gaudi2': 1 };
    var nots = function (t) { return '<p class="nof">' + bit(esc(t)) + '</p>'; };
    var own = function (c) { return c.f8 != null ? nf(c.f8) + ' TFLOPS in FP8' : c.f16 != null ? nf(c.f16) + ' TFLOPS in ' + (c.n16 || 'FP16') : c.f4 != null ? nf(c.f4) + ' TFLOPS in FP4' : c.sparse ? 'Only with sparsity' : ''; };
    W.links = function (a, b) {
      var q = W.ratio(a.lk, b.lk), A = W.cap(W.ps(a)), B = W.ps(b);
      if (q.k === 'same') return A + ' interconnect is as fast as ' + B + '.';
      if (q.k === 'almost' || q.k === 'similar') return A + ' interconnect is about as fast as ' + B + '.';
      if (q.k === 'less') return A + ' interconnect is slower than ' + B + '.';
      if (q.k === 'more') return A + ' interconnect is faster than ' + B + '.';
      return A + ' interconnect carries ' + q.t + ' as much as ' + B + '.';
    };
    // one part of the comparison: what to say on the left, the picture on the right
    V.part = function (r, id) {
      var a = r.a, b = r.b, p = W.prec(a, b), say = [], pic = '', ds = r.test && r.test.id === 'deepseek', P = function (t) { return '<p>' + txt(t) + '</p>'; };
      // whose figures these are, each opening its data sheet
      var from = function (key) { var l = [a, b].map(function (c) { return (c.src[key] || [])[0]; }).filter(Boolean), u = []; l.forEach(function (s) { if (!u.some(function (q) { return q.u === s.u; })) u.push(s); }); return u.length ? ' Figures from ' + W.join(u.map(function (s) { return sheet(s, s.p + (u.filter(function (q) { return q.p === s.p; }).length > 1 ? ' on the ' + (s === l[0] ? a.s : b.s) : '')); })) + '.' : ''; };
      var note = function (l) { l.forEach(function (n) { say.push('<p class="df">' + txt(n) + '</p>'); }); }, more = function (label, h) { if (h) say.push('<details class="more"' + (say.length ? '' : ' open') + '><summary>' + label + '</summary>' + h + '</details>'); };
      if (id === 'test') {
        say = r.how.map(P); if (r.def) note([r.def]);
        more(r.more.length && !r.extra.length ? 'Other tests of the two' : 'More about these two', r.extra.map(P).join('') + (r.more.length ? '<table class="ts"><thead><tr><th></th><th>' + esc(a.s) + '</th><th>' + esc(b.s) + '</th></tr></thead><tbody>' + r.more.map(function (m) { return '<tr><td>' + bit(esc(m.l)) + sup([m.src.k]) + '</td><td>' + m.a + '</td><td>' + m.b + '</td></tr>'; }).join('') + '</tbody></table>' : ''));
        pic = V.proof(r);
      } else if (id === 'arithmetic') {
        say.push(P((p ? W.cap(W.nm(a)) + ' has ' + W.arith(a, b) + '. ' : '') + 'Compute matters most for training, and for the prefill stage of inference when prompts are long.[[read]][[train]]'));
        note(W.basis(a, b));
        var zero = p ? [a, b].filter(function (c) { return SKIP[c.id]; }).map(function (c) { return c.id === 'openai-jalapeno' ? 'SemiAnalysis' : c.maker; }).filter(function (m, i, l) { return l.indexOf(m) === i; }) : [];
        pic = p ? '<p class="d-cap">' + bit('On paper: ' + p.word + ' TFLOPS') + '</p>' + stacks('arith') + num(r, nf(p.a), nf(p.b)) + '<p class="ky">Each sheet is ' + nf(W.sheet(Math.max(p.a, p.b))) + ' TFLOPS.' + (zero.length ? ' ' + W.join(zero) + (zero.length > 1 ? ' do not say whether their figures include' : ' does not say whether its figure includes') + ' sparsity.' : '') + from(p.key) + '</p>'
          : nots(W.whyArith(a, b)) + (own(a) || own(b) ? num2(r, bit(own(a)) || 'No figure published', bit(own(b)) || 'No figure published') : '');
      } else if (id === 'memory') {
        var M = W.memory(a, b, true), gb = function (c) { return c.gb == null ? 'Size not published' : nf(c.gb) + ' GB beside the chip' + (c.gbNote ? ', ' + c.gbNote : ''); };
        say.push(P((M ? W.cap(W.nm(a)) + ' has ' + M + '. ' : '') + 'Memory bandwidth matters most for the decode stage of inference.[[read]][[cts]]'));
        say.push('<p class="df">Parts and memory makers of ' + W.nm(a).replace(/(\S+(?: \S+)?)$/, '<a href="#all/' + a.slug + '">$1</a>') + ' and ' + W.nm(b).replace(/(\S+(?: \S+)?)$/, '<a href="#all/' + b.slug + '">$1</a>') + '</p>');
        pic = M ? '<p class="d-cap">On paper: memory bandwidth in TB/s</p>' + stacks('mem') + num(r, nf(a.bw), nf(b.bw), gb(a), gb(b)) + '<p class="ky">Each sheet is ' + nf(W.sheet(Math.max(a.bw, b.bw))) + ' TB/s.' + from('bw') + '</p>' : nots(W.whyMemory(a, b));
      } else {
        var both = a.lk != null && b.lk != null, any = a.lk != null || b.lk != null || a.lkb || b.lkb, kinds = [a, b].map(function (c) { return c.lkw; }), mine = function (k) { return [a, b].filter(function (c) { return c.lkw === k; }); };
        say.push(P((both ? W.links(a, b) + ' ' : '') + 'Large models are split across many chips, which pass results to each other over the interconnect.'));
        note([].concat(kinds.indexOf('switch') >= 0 ? ['NVLink goes to shared switches, so two chips can use all of it.'] : [], mine('mesh').length ? [W.cap(W.join(mine('mesh').map(W.ps))) + ' links go to seven other chips, one each.'] : [], mine('near').length ? [W.cap(W.join(mine('near').map(W.ps))) + ' links go to the chips next to ' + (mine('near').length > 1 ? 'them.' : 'it.')] : []));
        if (r.own.links) r.extra.forEach(function (x) { say.push(P(x)); });
        pic = '<p class="d-cap">On paper: one chip’s interconnect bandwidth, in and out together</p>' + (any ? stacks('links') : '') + [a, b].map(function (c, i) { return cell('ab'.charAt(i), esc(c.s), esc(c.lkt).replace(/ at ([\d,.]+ [GT]b\/s|[\d,.]+ GB\/s)/, ' at <span class="nb">$1</span>'), esc(c.lks), !/^\d/.test(c.lkt)); }).join('') + '<p class="ky">' + (any ? 'Each line is 50 GB/s.' : '') + from('lk') + '</p>';
      }
      if (id !== 'test' && !r.test && id === 'arithmetic' && !r.own.links) { more('More about these two', r.extra.map(P).join('')); }
      return { say: say.join(''), pic: pic };
    };
    V.panel = function (r, id) {
      var q = V.part(r, id), used = {}; q.say = V.dot(q.say, 3, used); q.pic = V.dot(q.pic, 2, used);
      return '<div class="tabs5" role="tablist" aria-label="What to compare">' + V.parts(r).map(function (p) { return '<a role="tab" href="#' + r.address + '/' + p[0] + '" data-part="' + p[0] + '" aria-selected="' + (p[0] === id) + '">' + p[1] + '</a>'; }).join('') + '<a class="shut" href="#' + r.address + '" data-part="">Close</a></div><div class="two"><div class="sy">' + q.say + '<p class="sr"><button type="button" class="cp" data-copy="answer">Copy the answer with its source</button></p></div><div class="pc proof">' + q.pic + '</div></div>';
    };
    var est = function (c) { return c.layout && c.layout.estimated && !c.layout.publishedSize; };
    // when it came out: the year it first shipped or was in service, else what is known
    V.year = function (c) { return c.first ? (/ by \d/.test(c.short) ? 'by ' : '') + c.first : c.short === 'not yet out' ? c.short : 'announced ' + c.year; };
    // beside each drawing, its name and its year. Where there is no drawing, an empty outline, the name and the reason
    V.side = function (c) { return c.layout ? '<p class="d-cn"><b>' + esc(c.s) + '<i>' + V.year(c) + '</i></b></p>' : '<svg class="d-none" viewBox="0 0 74 42" aria-hidden="true"><path d="M37 1.5 72.500 21 37 40.500 1.500 21z" fill="none" stroke="#8c8a84" stroke-dasharray="4 3"/></svg><div><p class="d-cn"><b>' + esc(c.s) + '<i>' + V.year(c) + '</i></b></p><p class="cd">' + esc(c.maker) + ' has not published this package.</p></div>'; };
    return V;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.PAIR_VIEW = make(root.PAIR_WORDS);
})(this);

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

/* chips6: the page at work. Pictures are counted marks: one token, one gigabyte, a thousand sums, a line of 50 billion
   bytes a second. Both sides always fill over the same time, so the eye sees what each chip does in the same instant. */
(function () {
  'use strict';
  var D = document, WN = window, W = WN.PAIR_WORDS, V = WN.PAIR_VIEW, CK = WN.CK;
  var $ = function (q, r) { return (r || D).querySelector(q); }, $$ = function (q, r) { return Array.prototype.slice.call((r || D).querySelectorAll(q)); };
  var STILL = WN.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var phone = function () { return WN.innerWidth < 900; };
  // the canvases read their colors from the page, so that they follow the theme
  var ink = function (n) { return WN.getComputedStyle(D.documentElement).getPropertyValue(n).trim(); };
  var S = { a: null, b: null, r: null, alias: '' }, duel = $('#duel'), panel = $('#panel');

  /* ================= the pictures: paper (stacks.js) for figures on paper, clocks for minutes ================= */
  var size = function (cv, w, h) { var d = Math.min(3, WN.devicePixelRatio || 1); h = Math.max(1, Math.ceil(h)); if (cv.width !== Math.round(w * d) || cv.height !== Math.round(h * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } cv.style.height = h + 'px'; var c = cv.getContext('2d'); c.setTransform(d, 0, 0, d, 0, 0); return c; };
  // minutes: how far the minute hand went
  var dial = function (c, cx, cy, R, m, p) { var i, a, INK = ink('--ink'), DARK = ink('--p-dial'); c.strokeStyle = INK; for (i = 0; i < 60; i++) { a = i * Math.PI / 30 - Math.PI / 2; var q = i % 5 ? 0.94 : 0.88; c.lineWidth = i % 5 ? 0.8 : 1.4; c.globalAlpha = i % 5 ? 0.5 : 1; c.beginPath(); c.moveTo(cx + Math.cos(a) * R * q, cy + Math.sin(a) * R * q); c.lineTo(cx + Math.cos(a) * R, cy + Math.sin(a) * R); c.stroke(); } c.globalAlpha = 1; a = m * p * Math.PI / 30 - Math.PI / 2; c.fillStyle = DARK; c.beginPath(); c.moveTo(cx, cy); c.arc(cx, cy, R * 0.8, -Math.PI / 2, a); c.closePath(); c.fill(); c.strokeStyle = INK; c.lineWidth = 1.4; c.beginPath(); c.moveTo(cx, cy); c.lineTo(cx, cy - R * 0.8); c.moveTo(cx, cy); c.lineTo(cx + Math.cos(a) * R * 0.8, cy + Math.sin(a) * R * 0.8); c.stroke(); };
  var clocks = function (box) { $$('canvas[data-dial]', box).forEach(function (cv) { var w = Math.min(cv.parentNode.clientWidth, 200), c = size(cv, w, w); cv.style.width = w + 'px'; c.clearRect(0, 0, w, w); dial(c, w / 2, w / 2, w / 2 - 2, +cv.getAttribute('data-dial'), 1); }); };

  /* ================= the two chips, on one table and at one scale. lay.js says where ================= */
  // a picture is asked for once. warm says when it is there
  var got = {}, warm = function (c, th) { if (!c || !c.pic) return Promise.resolve(); var u = CK.url(c, th || (CK.dark() ? 'd' : 'l')); return got[u] || (got[u] = new Promise(function (ok) { var i = new Image(); i.onload = i.onerror = function () { ok(); }; i.src = u; })); };
  var pic = $('.pic');
  var chips = function (fade) {
    fade = fade && !STILL; pic.classList.toggle('now', !fade); var fresh = [];
    [['a', S.a], ['b', S.b]].forEach(function (z) {
      var c = z[1], lab = $('.d-lab.' + z[0], pic), old = $('.ch.' + z[0] + ':not(.out)', pic), id = c.id; if (lab.getAttribute('data-id') === id && (old || !c.layout)) return;
      if (old) { old.classList.add('out'); if (fade) { old.style.opacity = 0; WN.setTimeout(function () { old.remove(); }, 380); } else old.remove(); }
      lab.innerHTML = V.side(c); lab.setAttribute('data-id', id); fresh.push(lab); var L = c.layout, ref = L && L.waferScale ? 3 : 8, /* larger than it is ever shown, so that the picture is only ever made smaller */ st = L ? CK.stack(id, ref) : null; if (!st) return;
      var n = D.createElement('div'); n.className = 'ch ' + z[0]; n.setAttribute('data-id', id); n.setAttribute('data-ref', ref); n.setAttribute('data-f', L.waferScale ? L.squareMm + ',' + L.squareMm + ',0' : L.substrate[0] + ',' + L.substrate[1] + ',0');
      n.innerHTML = st.html; n.style.width = st.w + 'px'; n.style.height = st.h + 'px'; n.setAttribute('data-o', st.ox.toFixed(1) + ',' + st.oy.toFixed(1)); pic.insertBefore(n, $('.d-lab.a', pic)); fresh.push(n); n._c = c;
    });
    // what is new fades in where it stands. What stays glides there
    if (fade) fresh.forEach(function (n) { n.style.transition = 'none'; n.style.opacity = 0; });
    WN.SET(pic); if (fade) { pic.getBoundingClientRect(); fresh.forEach(function (n) { n.style.transition = ''; warm(n._c).then(function () { n.style.opacity = 1; }); }); }
  };

  /* ================= one pair, and the panel under it: one part of the comparison at a time ================= */
  var set = function (a, b, alias, still) {
    if (S.a === a && S.b === b && S.alias === (alias || '')) return; S.a = a; S.b = b; S.alias = alias || ''; S.r = W.answer(a, b); if (WN.PAGE && WN.PAGE.ready || !/^(950dt-and-b200)?$/.test(S.r.address)) D.title = S.r.question + ' · Chip Supply Chain';
    var ask = $('.d-q'), say = [ask, $('.say'), $('.sixw')], go = function () { ask.innerHTML = V.question(a, b); WN.ASK(ask); $('.ansb').innerHTML = V.answer(S.r, S.alias); $('.est').textContent = V.est(a, b); if (S.c === a || S.c === b) S.c = null; $('.sixw').innerHTML = V.six(S.r, S.c); if (WN.STACKS) WN.STACKS.build(); chips(!still); say.forEach(function (n) { n.style.opacity = 1; }); };
    if (still || STILL) go(); else { say.forEach(function (n) { n.style.transition = 'opacity 0.16s ease'; n.style.opacity = 0; }); WN.setTimeout(go, 170); }
  };
  var part = function (id, still) {
    S.part = id || ''; if (!id) { panel.hidden = true; panel.innerHTML = ''; return; }
    if (!V.parts(S.r).some(function (p) { return p[0] === id; })) id = S.part = V.parts(S.r)[0][0];
    panel.innerHTML = V.panel(S.r, id); panel.hidden = false; clocks(panel); $$('[data-duo]', panel).forEach(function (n) { WN.STACKS[n.getAttribute('data-duo') === 'links' ? 'links' : 'duo'](n, S.r); });
  };
  // a third chip stands beside the two, in the table and in the figure below, until it is taken away
  var third = function (c) { S.c = c && c !== S.a && c !== S.b ? c : null; $('.sixw').innerHTML = V.six(S.r, S.c); WN.STACKS.build(); };
  WN.PAIR = { set: set, third: third, part: part, S: S, W: W, clocks: clocks, warm: warm, redraw: function () { WN.ASK($('.d-q')); chips(false); if (S.part) part(S.part, true); var b = !pop.hidden && !phone() && $('.pk[data-pick="' + opener + '"]'); if (b) under(b); } };
  // the names' widths, once the faces are in
  if (D.fonts) D.fonts.ready.then(function () { if (S.a) { WN.ASK($('.d-q')); pic.classList.add('now'); WN.SET(pic); } });

  /* ================= changing a name ================= */
  var pop = $('#pop'), inp = $('input', pop), ls = $('.ls', pop), slot = 'a', at = 0, opener = null;
  var list = function () {
    var f = W.find(inp.value), cur = S[slot], h = '', n = 0, mk = '', L = f.list;
    $('.any', pop).hidden = !!inp.value.trim();
    if (f.note) h += '<p class="wh">' + V.esc(f.note) + '</p>';
    if (!L.length) h += '<p class="wh">' + 'No chip here is called “' + V.esc(inp.value.trim()) + '”.' + '</p>';
    L.forEach(function (c) { if (!inp.value.trim() && c.maker !== mk) { h += (mk ? '</div>' : '') + '<div role="group" aria-label="' + V.esc(c.maker) + '"><p class="mk">' + V.esc(c.maker) + '</p>'; mk = c.maker; } h += '<button type="button" class="op" role="option" data-id="' + c.slug + '"' + (c === cur ? ' aria-current="true"' : '') + '><span>' + V.esc(c.q) + '</span><small>' + (inp.value.trim() ? V.esc(c.maker) + ', ' : '') + c.short + '</small></button>'; n++; });
    ls.innerHTML = h + (mk ? '</div>' : ''); WN.requestAnimationFrame(near); at = 0; mark(); S.note = f.note && f.to && L[0] === f.to ? f.note : '';
  };
  // with the list open, the chips in sight fetch their pictures, so that the next pair is there before it is chosen
  var near = function () { if (pop.hidden) return; var r = ls.getBoundingClientRect(); $$('.op', ls).forEach(function (b) { var q = b.getBoundingClientRect(); if (q.bottom > r.top && q.top < r.bottom) warm(W.bySlug(b.getAttribute('data-id'))); }); }, late = 0; ls.addEventListener('scroll', function () { WN.clearTimeout(late); late = WN.setTimeout(near, 120); }, { passive: true });
  // and so do the chips of a link to another pair, when a finger or a pointer comes to it
  ['pointerover', 'touchstart', 'focusin'].forEach(function (e) { D.addEventListener(e, function (q) { var a = q.target.closest && q.target.closest('a[href*="-and-"]'), m = a && /#([\w-]+?)-and-([\w-]+)/.exec(a.getAttribute('href')); if (m) { warm(W.bySlug(m[1])); warm(W.bySlug(m[2])); } }, { passive: true }); });
  $('.theme-toggle').addEventListener('pointerenter', function () { var o = CK.dark() ? 'l' : 'd'; warm(S.a, o); warm(S.b, o); });
  var mark = function () { $$('.op', ls).forEach(function (b, i) { b.classList.toggle('d-on', i === at); }); };
  // the list stands under the box that opened it, and follows it when the window changes
  var under = function (btn) { var r = btn.getBoundingClientRect(), x = Math.max(16, Math.min(r.left, D.documentElement.clientWidth - pop.offsetWidth - 16)); pop.style.left = (x + WN.scrollX) + 'px'; pop.style.top = (r.bottom + WN.scrollY + 8) + 'px'; pop.style.maxHeight = Math.max(280, WN.innerHeight - r.bottom - 26) + 'px'; };
  var openPop = function (btn) {
    slot = btn.getAttribute('data-pick'); opener = slot; $$('.pk').forEach(function (b) { b.setAttribute('aria-expanded', b === btn ? 'true' : 'false'); });
    inp.value = ''; pop.hidden = false; list(); if (!phone()) under(btn); else { pop.style.maxHeight = ''; D.documentElement.style.overflow = 'hidden'; }
    // the list opens at the maker of the chip that is in the box, its name at the top. The names stay in sight as the list moves
    ls.style.height = ls.style.paddingBottom = ''; ls.scrollTop = 0; var c = $('[aria-current]', ls), g = c && c.parentNode; if (g) { var rest = ls.scrollHeight - g.offsetTop; if (!phone() && rest < ls.clientHeight) ls.style.height = Math.max(250, rest) + 'px'; ls.style.paddingBottom = Math.max(10, ls.clientHeight - rest + 10) + 'px'; ls.scrollTop = g.offsetTop; if (c.offsetTop + c.offsetHeight - ls.scrollTop > ls.clientHeight) ls.scrollTop = c.offsetTop - ls.clientHeight + c.offsetHeight + 12; } inp.focus({ preventScroll: true });
  };
  var closePop = function (back) { if (pop.hidden) return; pop.hidden = true; D.documentElement.style.overflow = ''; $$('.pk').forEach(function (b) { b.setAttribute('aria-expanded', 'false'); }); if (back) { var b = $('.pk[data-pick="' + opener + '"]'); if (b) b.focus({ preventScroll: true }); } };
  var choose = function (sl) {
    var c = W.bySlug(sl); if (!c) return; if (slot === 'c') { closePop(); third(c); var g = $('.six .rm'); if (g) g.focus({ preventScroll: true }); return; } var first = $('.op', ls).getAttribute('data-id'), note = S.note && first === sl ? S.note : '', o = slot === 'a' ? 'b' : 'a', p = { a: S.a, b: S.b }; if (c === p[o]) p[o] = p[slot]; p[slot] = c; var a = p.a, b = p.b; // the other box changes only when both would hold the same chip, and then the two change places
    closePop(); WN.PAGE.show({ a: a.slug, b: b.slug, alias: note, part: S.part }, W.address(a, b) + (S.part ? '/' + S.part : ''));
  };
  inp.addEventListener('input', function () { ls.style.height = ls.style.paddingBottom = ''; list(); ls.scrollTop = 0; });
  pop.addEventListener('keydown', function (e) { var n = $$('.op', ls); if (e.key === 'ArrowDown' || e.key === 'ArrowUp') { e.preventDefault(); at = (at + (e.key === 'ArrowDown' ? 1 : n.length - 1)) % n.length; mark(); n[at].scrollIntoView({ block: 'nearest' }); } else if (e.key === 'Enter' && n[at]) { e.preventDefault(); choose(n[at].getAttribute('data-id')); } else if (e.key === 'Escape') closePop(true); });

  D.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null, x; if (!t) return;
    if ((x = t.closest('.pk'))) { var open = !pop.hidden && slot === x.getAttribute('data-pick'); closePop(); if (!open) openPop(x); return; }
    if ((x = t.closest('.op'))) { choose(x.getAttribute('data-id')); return; }
    if (t.closest('[data-drop]')) { third(null); var ad = $('.six .ad'); if (ad) ad.focus({ preventScroll: true }); return; }
    if (t.closest('.pop .x')) { closePop(true); return; }
    if (!t.closest('.pop')) closePop();
  });
})();

/* chips6: what holds the page together. The addresses, a source shown where its mark stands, copying an answer with its
   source, the questions that open in place one at a time, the sortable list, and the plate a name in the list opens. */
(function () {
  'use strict';
  var D = document, WN = window, W = WN.PAIR_WORDS, V = WN.PAIR_VIEW, CK = WN.CK, PAGE = WN.PAGE = {};
  var $ = function (q, r) { return (r || D).querySelector(q); }, $$ = function (q, r) { return Array.prototype.slice.call((r || D).querySelectorAll(q)); };
  var STILL = WN.matchMedia('(prefers-reduced-motion: reduce)').matches, esc = V.esc, nf = W.nf, phone = function () { return WN.innerWidth < 900; };

  /* ================= a source, shown where the reader stands ================= */
  var tip = $('#tip'), mk = null, late = 0;
  var off = function () { if (mk) { mk.classList.remove('is-on'); mk.removeAttribute('aria-describedby'); } mk = null; };
  var show_ = function (a) {
    off(); mk = a; a.classList.add('is-on');
    var k = a.getAttribute('data-k'), s = k ? W.src(k) : { p: a.getAttribute('data-p'), t: a.getAttribute('data-t'), d: a.getAttribute('data-d'), u: a.getAttribute('href') };
    if (!k) W.SRC.some(function (q) { if (q.u === s.u && q.t === s.t) { s = q; return true; } return false; });
    tip.innerHTML = '<b>' + esc(s.p) + '</b><span>' + esc(W.cap(s.t)) + '</span>' + (s.d ? '<i>' + esc(W.cap(s.d)) + '</i>' : '') + (s.n ? '<p>' + V.bit(esc(s.n)) + '</p>' : '') + '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">Open the source</a>';
    seat(a, 'Source');
  };
  var seat = function (a, label) {
    tip.setAttribute('aria-label', label); a.setAttribute('aria-describedby', 'tip'); tip.hidden = false; var r = a.getClientRects()[0], w = Math.min(320, WN.innerWidth - 32), x = Math.max(16, Math.min(r.left - 14, WN.innerWidth - w - 16)); tip.style.width = w + 'px';
    var h = tip.offsetHeight, up = r.bottom + h + 16 > WN.innerHeight && r.top - h - 8 > 70; tip.style.left = (x + WN.scrollX) + 'px'; tip.style.top = ((up ? r.top - h - 8 : r.bottom + 8) + WN.scrollY) + 'px';
  };
  // a term of the site's glossary, with its entry's own words, as the site's other pages show it. A pointer, a tap or the Enter key opens it
  var term = function (b) {
    var d = ((WN.CP_TERMS || {}).defs || {})[b.getAttribute('data-term')]; if (!d) return; off(); mk = b; b.classList.add('is-on');
    tip.innerHTML = '<b>' + esc(d[0]) + '</b><span>' + esc(d[1].replace(/'/g, '’')) + '</span><a href="../glossary/#gl-' + d[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '">Look it up →</a>'; seat(b, 'Definition');
  };
  var hide = function () { WN.clearTimeout(late); if (tip.hidden) return; tip.hidden = true; off(); };
  D.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !e.target.closest) return; var a = e.target.closest('sup a, .gl-term');
    if (a) { WN.clearTimeout(late); if (a !== mk) (a.className.indexOf('gl-term') >= 0 ? term : show_)(a); } else if (!tip.hidden && !e.target.closest('.tip')) { WN.clearTimeout(late); late = WN.setTimeout(hide, 260); } else WN.clearTimeout(late);
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('span.gl-term')) { e.preventDefault(); term(e.target); } });

  /* ================= copying, with the source and the address ================= */
  var here = function () { return WN.location.href.split('#')[0]; };
  var bare = function (n) { var c = n.cloneNode(true); $$('.gl-term', c).forEach(function (x) { x.replaceWith(x.textContent); }); $$('sup, button, .cp', c).forEach(function (x) { x.remove(); }); $$('dt', c).forEach(function (x) { x.textContent += ': '; }); $$('dd', c).forEach(function (x) { x.textContent += ' '; }); return c.textContent.replace(/\s+/g, ' ').trim(); };
  var marks = function (l) { var ks = []; l.forEach(function (n) { $$('a[data-k]', n).forEach(function (a) { var k = a.getAttribute('data-k'); if (ks.indexOf(k) < 0) ks.push(k); }); }); return ks.map(W.src); };
  var cite = function (l) { return l.length ? ' Source: ' + l.map(function (s) { return s.p + ', ' + s.t + (s.d ? ', ' + s.d : ''); }).join('. ') + '.' : ''; };
  var copy = function (b, e) {
    var w = b.getAttribute('data-copy'), txt; if (w === 'answer') txt = W.copy(WN.PAIR.S.r, here() + '#' + WN.PAIR.S.r.address); else { var ps = $$('.lead', D.getElementById(w)).filter(function (n) { return !n.closest('[hidden]'); }); txt = ps.map(bare).join(' ') + cite(marks(ps)) + ' ' + here() + '#' + w; }
    PAGE.copied = txt; var done = function () { // said where the finger is, above it, for two seconds
      var q = b.getBoundingClientRect(), n = D.createElement('div'), x = e && e.clientX || q.left + 60, y = e && e.clientY || q.top; $$('.said').forEach(function (z) { z.remove(); }); n.className = 'said'; n.setAttribute('role', 'status'); n.textContent = 'Copied'; D.body.appendChild(n); n.style.left = Math.max(48, Math.min(WN.innerWidth - 48, x)) + 'px'; n.style.top = Math.max(60, y - 30) + 'px'; WN.setTimeout(function () { n.remove(); }, 2000); };
    var fall = function () { var a = D.createElement('textarea'); a.value = txt; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;font-size:16px;opacity:0'; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); } catch (e) { } a.remove(); done(); };
    if (WN.navigator.clipboard && WN.navigator.clipboard.writeText) WN.navigator.clipboard.writeText(txt).then(done, fall); else fall();
  };

  /* ================= the list of chips ================= */
  var ref = $('#ref'), KEYS = ['', 'name', 'maker', 'date', 'arithmetic', 'memory', 'memory-speed', 'china'], first = $$('tbody tr', ref);
  var order = function (s) {
    var m = /^by-(.+?)(-down)?$/.exec(s || ''), i = m ? KEYS.indexOf(m[1]) : -1, up = !(m && m[2]), rows = first.slice(), tb = $('tbody', ref); $$('.apart', ref).forEach(function (n) { n.remove(); });
    if (i > 0) rows.sort(function (x, y) { var p = x.children[i].getAttribute('data-k'), q = y.children[i].getAttribute('data-k'); if (p === '' || q === '') return (p === '' ? 1 : 0) - (q === '' ? 1 : 0); var c = isNaN(+p) || isNaN(+q) ? p.localeCompare(q, 'en', { numeric: true }) : p - q; return up ? c : -c; });
    $$('th', ref).forEach(function (h, j) { h.removeAttribute('aria-sort'); if (j === i) h.setAttribute('aria-sort', up ? 'ascending' : 'descending'); }); $('#sortby').value = i > 0 ? KEYS[i] : ''; S.by = i > 0 ? s : '';
    var apart = false; rows.forEach(function (r) {
      // a chip with nothing published in this column stands apart, after all the others
      if (i > 0 && !apart && r.children[i].getAttribute('data-k') === '') { apart = true; var d = D.createElement('tr'); d.className = 'apart'; d.innerHTML = '<td colspan="8">' + (KEYS[i] === 'date' ? 'Not yet out, or no date published' : KEYS[i] === 'arithmetic' ? 'No FP16 or BF16 figure published without sparsity' : 'No figure published') + '</td>'; tb.appendChild(d); }
      tb.appendChild(r);
    });
  };
  var sortTo = function (key) { var same = S.by === 'by-' + key || S.by === 'by-' + key + '-down', up = same ? /-down$/.test(S.by) : ['name', 'maker', 'china', 'date'].indexOf(key) >= 0; show({ q: 'all', sub: key ? 'by-' + key + (up ? '' : '-down') : '' }, 'all' + (key ? '/by-' + key + (up ? '' : '-down') : ''), { stay: true }); };
  $$('th [data-sort]', ref).forEach(function (b) { b.addEventListener('click', function () { sortTo(b.getAttribute('data-sort')); }); });
  $('#sortby').addEventListener('change', function () { S.by = ''; sortTo(this.value); });

  /* ================= a chip's plate: its layers apart, its parts, and who makes them ================= */
  var PL = null, loading = null, load = function () { return loading || (loading = WN.fetch(WN.CP_ASSETS['chips-plates.json']).then(function (r) { return r.json(); }).then(function (j) { PL = j; return j; })); };
  var ONE = { h100: 'The Nvidia chip the others are usually measured against.', h200: 'An H100 with more memory and more memory bandwidth. The compute is the same.', a800: 'Made for China under the 2022 US limits. An A100 with less NVLink bandwidth.', h800: 'Made for China under the 2022 US limits. An H100 with less NVLink bandwidth.', h20: 'Made for China under the 2023 US limits. About 15 percent of the H100’s FP16 TFLOPS, and more memory bandwidth.', b200: 'Blackwell, the generation after the H200’s. A little over twice the H200’s FP8 TFLOPS and 1.7 times its memory bandwidth.', rubin: 'The generation after Blackwell. Nearly four times the B200’s FP8 TFLOPS and 2.4 times its memory bandwidth.', '910c': 'Huawei’s leading chip of 2025. About three quarters of the H100’s FP16 TFLOPS and similar memory bandwidth. No fair test of a whole one was found.', '950dt': 'Huawei’s newest in use. A little under half the H100’s FP8 TFLOPS, and more memory bandwidth. It also supports FP4, which the H100 does not.', '950pr': 'The 950DT’s cheaper sister, with fewer cores and less memory bandwidth, built for prefill.' };
  // the marks carry the numbers of the plate's own list of sources
  var mark = function (p, l) { l = (l || []).filter(function (n) { return p.src[n - 1]; }).slice(0, 3); return !l.length ? '<sup><a href="#" data-all aria-label="No single source states this part. See the whole list">all</a></sup>' : '<sup>' + l.map(function (n) { var s = p.src[n - 1]; return '<a href="' + esc(s.u) + '" data-p="' + esc(s.p) + '" data-t="' + esc(s.t) + '" data-d="' + esc(s.d || '') + '" aria-label="Source ' + n + ': ' + esc(s.p) + '">' + n + '</a>'; }).join('<span>,</span>') + '</sup>'; };
  var parts = function (c, p) {
    var L = c.layout || {}, N = c.layout ? CK.nums(CK.byId(c.id)) : {}, li = [], WD = CK.WORD, cc = function (x) { return x ? ', ' + esc(x) : ''; }, np = function (t) { return '<em>' + t + '</em>'; }, K = p.cite;
    // a part's own name opens the chapter that explains it
    var CH = [[/^(Compute dies?)/, 'foundries-and-fabs'], [/^(Memory)$/, 'memory-and-hbm'], [/^(Interposer|Package)/, 'advanced-packaging'], [/^(Substrate)/, 'substrates-and-pcbs']], chap = function (h) { CH.some(function (q) { if (!q[0].test(h)) return false; h = h.replace(q[0], '<a href="../' + q[1] + '/">$1</a>'); return true; }); return h; };
    var row = function (n, head, body, det) { head = chap(head); li.push([n || 99, li.length, '<li>' + (n ? '<b>' + n + '</b>' : '<b class="d-none"></b>') + '<div><span>' + head + '</span><p>' + body + '</p>' + (det ? '<small>' + det + '</small>' : '') + '</div></li>']); }, cnt = function (n) { return n && WD[n] ? W.cap(WD[n]) : ''; };
    // the glossary has entries for HBM, for a node and for nm-class. The first of each on a plate opens it, as words do on the site's other pages
    var said = {}, gl = function (h, key, re) { return said[key] ? h : h.replace(re, function (m) { said[key] = 1; return V.term(key, m); }); }, proc = function (h) { return gl(gl(h, 'nm-class', /7 nm[- ]class/), 'node', /\b(?:3NP|4NP?|N\+?\d[EP]?|\d+ nm)\b(?![- ]class)/); };
    var node = p.node; if (p.foundry && node.indexOf(p.foundry + ' ') === 0) node = node.slice(p.foundry.length + 1);
    var who = p.foundry ? '<strong>' + esc(p.foundry) + '</strong>' + cc(p.foundryCc) + (p.foundryBy ? ', ' + esc(p.foundryBy) : '') : '', nd = (L.dies || []).length, dn = p.compute || p.die.count, pic = /^tpu-8/.test(c.slug) ? ', in Google’s diagram' : '', area = p.die.areaMm2Each ? nf(p.die.areaMm2Each) + ' square millimeters' + (dn > 1 ? ' each' : '') : '', tr = p.die.transistorsB ? nf(p.die.transistorsB) + ' billion transistors' + (dn > 1 ? ' in all' : '') : '';
    var one = (dn || nd) === 1; row(N.die, L.waferScale ? 'Compute die, a whole wafer' : one ? 'Compute die' : 'Compute dies', (who || np('Maker not published')) + (node ? ', ' + V.bit(proc(esc(node))) : '') + (who || node ? mark(p, K.proc) : ''), [[/^910/.test(c.slug) ? cnt(dn) + ', of about 666 square millimeters' + (dn > 1 ? ' each' : '') + ', as SemiAnalysis reports' + mark(p, K.table) : L.waferScale || c.slug === 'gaudi-2' || c.slug === 'tpu-v6e' ? '' : cnt(dn) + pic, area, tr].filter(Boolean).join(', '), c.slug !== '950dt' ? p.gone : ''].filter(Boolean).join('. '));
    var IOD = function (t) { return V.term('i/o die', t); }; if (N.base && c.slug === 'rubin') row(N.base, IOD('I/O dies'), 'Two strips of silicon for the interconnect', '');
    else if (N.base) {
      var IO = IOD('I/O dies'), q = { 'tpu-v7': ['A smaller die for links', 'One, in Google’s diagram'], 'tpu-8t': ['A smaller die for links', 'One, in Google’s diagram'], 'tpu-8i': ['A smaller die for links and collectives', 'One, in Google’s diagram. Collectives are operations in which chips share results.'], jalapeno: [IOD('I/O die'), 'One'], 'mtia-300': ['Network dies', 'Two'], 'mtia-400': ['Control and network dies', 'One for control and the link to the host, and two for networking'], mi455x: ['Fabric and cache dies, and ' + IOD('I/O dies'), 'Two fabric and cache dies under the compute dies, and two I/O dies at the ends'], mi355x: ['Base dies', 'Two, under the compute dies'], mi300x: ['Base dies', 'Four, under the compute dies'], mi325x: ['Base dies', 'Four, under the compute dies'] }[c.slug] || [IO, cnt(L.base.length)];
      row(N.base, q[0], /^950|^tpu|^mtia/.test(c.slug) || !who ? np('Maker not published') : who + mark(p, K.proc), q[1]);
    }
    // one known maker is never printed as the only one
    var makers = p.sup.map(function (s) { return '<strong>' + esc(s[0]) + '</strong>' + cc(s[1]) + mark(p, s[2]); }).join(' and ') + (p.sup.length === 1 ? ', and possibly others' : ''), un = p.unit || 'stacks';
    if ((L.hbm || []).length) row(N.hbm, /^HBM/.test(p.memType) ? gl('HBM', 'hbm', /HBM/) : 'Memory', (p.sup.length ? makers : np('Maker not published')) + (p.memType ? ', ' + gl(esc(p.memType), 'hbm', /HBM/) + mark(p, K.mem) : ''), (c.slug === 'maia-200' ? 'Microsoft gives no stack count, but its photograph shows six' + mark(p, [2]) : c.stacks != null ? cnt(c.stacks) + ' ' + un + pic + (K.table && K.table.length && c.slug !== '910c' ? ', as SemiAnalysis reports' + mark(p, K.table) + (c.slug === 'h20' ? '. Nvidia publishes no count' : '') : '') + (CK.inactive(CK.byId(c.id)) ? ' at work, and a sixth that is filled and does not work' : '') : 'Number of stacks not published') + (c.slug === '950dt' ? '. ' + p.gone : ''));
    else if (p.memType) row(null, 'Memory', gl(esc(p.memType), 'sram', /SRAM/) + mark(p, K.mem), '');
    var asm = p.asm ? '<strong>' + esc(p.asm) + '</strong>' + cc(p.asmCc) + (p.asmBy ? ', ' + esc(p.asmBy) : '') : np('Assembler not published'), pk = p.pkg; if (p.asm && pk.indexOf(p.asm + ' ') === 0) pk = pk.slice(p.asm.length + 1); var pm = p.asm || pk || p.ipNote ? mark(p, K.pkg) : '';
    if (N.ip) row(N.ip, 'Interposer', asm + (pk ? ', ' + esc(pk) : '') + pm, p.ipNote || (/, version not stated/.test(pk) || !pk ? 'Material not published' : ''));
    if (N.br) row(N.br, 'Silicon bridges', asm + pm, 'Number and placement not published');
    if (N.sub) row(N.sub, 'Substrate', np('Maker not published'), c.layout.noBoard ? 'Size not published' : c.layout.substrate[0] + ' × ' + c.layout.substrate[1] + ' mm' + (p.est ? ', estimated' : ''));
    else if (L.waferScale) row(null, 'Package', asm + (pk ? ', ' + esc(pk) : '') + pm, '');
    return li.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }).join('');
  };
  var plate = function (c, p) {
    var fig = '', col = Math.min(phone() ? WN.innerWidth - 40 : 700, 700), k = CK.byId(c.id), K = p.cite;
    if (c.layout) { var kk = c.layout.waferScale ? 2.2 : 7.8, s = null; for (; kk > 0.4; kk -= 0.1) { s = CK.svg(k, { ex: 1, labels: true, dims: false, numbersOnly: true, k: kk }); if (s.w <= col) break; } fig = '<figure class="pl-f">' + CK.apart(k, s) + '<figcaption>' + CK.isoBar(kk, c.layout.waferScale ? 100 : 20) + '<span>' + (p.est ? (!CK.bridges(CK.byId(c.id)).length && (CK.byId(c.id).memory.stacks != null && c.slug !== '950dt' || !(c.layout.hbm || []).length) ? 'Sizes are estimates.' : 'Sizes are estimates, and so are the parts drawn clear.') + ' Heights are drawn thicker than life.' : 'Heights are drawn thicker than life.') + '</span></figcaption></figure>'; }
    else fig = '<p class="pl-n">' + esc(c.maker) + ' has not published the layout of this package.</p>';
    var fact = function (b, u) { return '<div><b>' + b + '</b><span>' + V.bit(u) + '</span></div>'; }, soft = function (t) { return '<em>' + t + '</em>'; }, num = function (v, u, m) { return fact(v == null ? soft('Not published') : nf(v) + mark(p, m), u); };
    // a format the chip does not run, one it runs only as INT8, and one its maker gives only with sparsity, each said
    var rate = function (v, f, m) {
      var n = f === 16 && c.n16 || 'FP' + f, q = 'fp' + f; if (v != null) return num(v, 'TFLOPS, ' + n, m);
      if ((c.sparse || []).indexOf(q) >= 0) return fact(soft('Only with sparsity') + mark(p, m), 'TFLOPS, ' + n);
      if (f === 8 && c.i8 != null) return num(c.i8, 'TOPS, ' + V.term('fp16, fp8 and fp4', 'INT8') + ((c.sup || {})[q] === 'no' ? ' only' : ''), K.i8);
      return (c.sup || {})[q] === 'no' ? fact(soft('Not supported'), n) : fact(soft('Not published'), 'TFLOPS, ' + n);
    };
    // the list's heads stand above the plate and already open three of the terms, but not on a phone, where they are gone
    var used = phone() ? {} : { flops: 1, 'fp16, fp8 and fp4': 1, 'gb/s': 1 }, dot = function (h) { return V.dot(h, 9, used); };
    var other = c.slug === 'h100' ? 'h200' : 'h100';
    return '<div class="pl"><div class="pl-h"><div><h3>' + esc(c.q) + '</h3><p class="pl-k">' + esc(c.maker) + '. ' + W.cap(c.when) + '.' + mark(p, K.date) + '</p></div><button type="button" class="cp" data-shut>Close</button></div>' +
      dot('<p class="pl-d">' + V.bit(esc(ONE[c.slug] || p.target)) + '</p>') + '<div class="pl-b">' + fig + '<ol class="pl-p">' + parts(c, p) + '</ol></div>' +
      dot('<div class="pl-m">' + rate(c.f16, 16, K.f16) + rate(c.f8, 8, K.f8) + rate(c.f4, 4, K.f4) + num(c.gb, 'GB of memory', K.gb) + num(c.bw, 'TB/s of memory bandwidth', K.bw) + num(c.watts, 'watts', K.watts) + '</div>' +
      (p.basis ? '<p class="pl-o">' + V.bit(esc(p.basis.replace(/'/g, '’'))) + '</p>' : '')) + '<p class="pl-g"><a href="#' + c.slug + '-and-' + other + '">Set it beside the ' + (other === 'h100' ? 'H100' : 'H200') + '</a></p>' +
      '<details class="pl-s"><summary>Sources, ' + p.src.length + '</summary><ol>' + p.src.map(function (s) { return '<li>' + esc(s.p) + ', <a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>' + (s.d ? ', ' + esc(s.d) : '') + '</li>'; }).join('') + '</ol></details></div>';
  };
  var shut = function () { $$('.plr', ref).forEach(function (n) { n.remove(); }); $$('.is-open', ref).forEach(function (n) { n.classList.remove('is-open'); $('.nmb', n).setAttribute('aria-expanded', 'false'); }); };
  var openChip = PAGE.openChip = function (sl) {
    var c = W.bySlug(sl), tr = $('#chip-' + sl); shut(); if (!c || !tr) return Promise.resolve(null);
    return load().then(function (L) { tr.classList.add('is-open'); $('.nmb', tr).setAttribute('aria-expanded', 'true'); var r = D.createElement('tr'); r.className = 'plr'; r.innerHTML = '<td colspan="8">' + plate(c, L[sl]) + '</td>'; tr.after(r); return tr; });
  };

  /* ================= the questions: closed on arrival, open in place, one at a time ================= */
  // from 1280 px a chip beside a row of blocks is as large as page.css makes its place, which is 126 px wide at first
  var mini = function (n) { var k = phone() ? +n.getAttribute('data-kp') : +n.getAttribute('data-k'); if (WN.innerWidth >= 1280 && n.closest('.ln')) k *= parseFloat(WN.getComputedStyle(n).width) / 126 || 1; if (n._k === k) return; n._k = k; var c = CK.byId(n.getAttribute('data-id')), l = c.layout ? CK.mini(c.id, c.layout.waferScale ? k * 0.36 : k) : null; n.innerHTML = l ? l.svg : ''; };
  var eye = WN.IntersectionObserver ? new WN.IntersectionObserver(function (l) { l.forEach(function (q) { if (q.isIntersecting) { eye.unobserve(q.target); mini(q.target); } }); }, { rootMargin: '500px 0px' }) : null;
  // the list's pictures load as they come near
  var minis = function (box) { $$('.mini', box).forEach(function (n) { if (n._k || !eye) mini(n); else eye.observe(n); }); };
  var drawIn = function (box) {
    WN.PAIR.clocks(box);
    $$('canvas[data-m]', box).forEach(function (cv) { if (!cv.clientWidth) return; if (cv._size) { cv._size(); if (cv._play) cv._play(); } else WN.MECH.start(cv); }); minis(box);
  };
  var question = function (id, sub) {
    $$('details.q').forEach(function (n) { var on = n.id === id; if (n.open !== on) n.open = on; }); if (id !== 'all') { shut(); } if (!id) return;
    var box = D.getElementById(id);
    // the same choice of one part at a time as the comparison above
    var tabs = $$('.tabs5 a', box); if (tabs.length) { var on = tabs.some(function (a) { return a.getAttribute('data-sub') === sub; }) ? sub : tabs[0].getAttribute('data-sub'); tabs.forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('data-sub') === on); }); $$('[data-of]', box).forEach(function (n) { n.hidden = n.getAttribute('data-of') !== on; }); }
    var more = $('details.more', box); if (more && sub === 'more') more.open = true;
    drawIn(box);
  };

  /* ================= one state, one address. Back returns to the state before, at the place on the page it was left ================= */
  var S = PAGE.S = { a: '950dt', b: 'b200', alias: '', part: '', job: 'training', q: '', sub: '', chip: '', by: '', how: 'arithmetic' }, IDS = ['ahead', 'china', 'measured', 'two-h800s', 'all'];
  var HOW = ['arithmetic', 'memory', 'links', 'software'];
  // the four buttons of "How each one works". The part chosen shows, and its drawings play once
  var how = function (id) {
    var box = $('#how'), was = $('[data-how][aria-selected="true"]', box); if (was && was.getAttribute('data-how') === id) return;
    $$('[data-how]', box).forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('data-how') === id); }); $$('.hw', box).forEach(function (n) { n.hidden = n.id !== 'how-' + id; }); drawIn(box); if (WN.HOW) WN.HOW.play($('#how-' + id));
  };
  var parse = function (h) {
    var p = h.split('/'), m, o = {}; if (!h) return { a: '950dt', b: 'b200', part: '', q: '', sub: '', chip: '', job: 'training', how: 'arithmetic' };
    if (p[0].indexOf('-and-') > 0) { m = p[0].split('-and-'); if (W.bySlug(m[0]) && W.bySlug(m[1]) && m[0] !== m[1]) o = { a: m[0], b: m[1], part: p[1] || '' }; }
    else if (p[0] === 'good' || p[0] === 'job' && p[1] === 'how') { m = p[0] === 'good' ? p[1] : p[2]; o = { how: HOW.indexOf(m) >= 0 ? m : HOW[0], at: 'how' }; }
    else if (p[0] === 'job') o = { job: p[1] === 'answers' ? 'answers' : 'training', at: 'job' };
    else if (p[0] === 'all' && p[1] && W.bySlug(p[1])) o = { q: 'all', sub: '', chip: p[1] };
    else if (IDS.indexOf(p[0]) >= 0) o = { q: p[0], sub: p[1] || '', chip: '' };
    else if (p[0] === 'sources') { $('#sources').open = true; o = { at: 'sources' }; }
    return o;
  };
  var apply = function (still) {
    var a = W.bySlug(S.a), b = W.bySlug(S.b), P = WN.PAIR.S, pair = P.a !== a || P.b !== b; WN.PAIR.set(a, b, S.alias, still); if (pair || (P.part || '') !== S.part) WN.PAIR.part(S.part, still);
    if (WN.STACKS.S.job !== S.job) WN.STACKS.set(S.job, still); how(S.how); question(S.q, S.sub); if (S.q === 'all' && /^by-/.test(S.sub)) order(S.sub); if (S.q === 'all' && !S.chip) shut();
    return S.q === 'all' && S.chip ? openChip(S.chip) : Promise.resolve(null);
  };
  /* From 1280 px a section that fills the screen lands with the rule over it under the masthead's own, and the others 12 px below it.
     The page moves by its own steps. The browser's smooth scroll was dropped now and then on the first click of a visit, while the
     drawings below were still being made. The place is measured again at every step, a reader's own wheel, touch or key stops it,
     and after 0.7 seconds the page is put there if it has not arrived */
  var run = 0, top = function (n, smooth) {
    if (!n) return; var id = ++run, y0 = WN.scrollY, t0 = 0, at = function () { return Math.max(0, n.getBoundingClientRect().top + WN.scrollY - ($('.masthead').offsetHeight + (n.id === 'duel' || !$('.ix').offsetHeight ? 0 : $('.ix').offsetHeight - 1) + (n.tagName === 'TR' && !phone() ? $('thead', ref).offsetHeight : WN.innerWidth >= 1280 && /^(job|how)$/.test(n.id) ? -1 : 12))); }, go = function (y) { WN.scrollTo({ top: y, behavior: 'instant' }); };
    if (!smooth || STILL) { go(at()); return; }
    var step = function (t) { if (id !== run) return; t0 = t0 || t; var q = Math.min(1, (t - t0) / 460), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(2 - 2 * q, 3) / 2; go(y0 + (at() - y0) * e); if (q < 1) WN.requestAnimationFrame(step); else run++; }; WN.requestAnimationFrame(step);
    WN.setTimeout(function () { if (id === run) { run++; go(at()); } }, 700);
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (e) { WN.addEventListener(e, function () { run++; }, { passive: true }); });
  var show = PAGE.show = function (o, h, how) {
    how = how || {}; var from = how.keep, y0 = from ? from.getBoundingClientRect().top : 0, k;
    try { WN.history.replaceState({ s: Object.assign({}, S), y: WN.scrollY }, ''); } catch (e) { } if (!('alias' in o) && 'a' in o) o.alias = ''; for (k in o) S[k] = o[k];
    var p = apply(false); try { WN.history.pushState({ s: Object.assign({}, S), y: null }, '', h ? '#' + h : here()); } catch (e) { }
    if (from) WN.scrollBy({ top: from.getBoundingClientRect().top - y0, behavior: 'instant' });
    p.then(function (tr) { if (tr) top(tr, true); else if (how.to) top(typeof how.to === 'string' ? $(how.to) : how.to, true); });
  };
  WN.addEventListener('popstate', function (e) {
    var st = e.state, o = st && st.s ? st.s : parse(decodeURIComponent(WN.location.hash.slice(1))), k; for (k in o) if (k in S) S[k] = o[k];
    apply(true).then(function (tr) { if (st && st.y != null) WN.scrollTo({ top: st.y, behavior: 'instant' }); else land(o, tr); });
  });
  var land = function (o, tr) { if (tr) top(tr); else if (o.q) top(D.getElementById(o.q)); else if (o.at) top(D.getElementById(o.at)); else if (o.part) top($('#panel')); };

  D.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null, x, n, id; if (!t || t.closest('#cp-search')) return;
    if ((x = t.closest('a[data-k], a[data-t]')) && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); if (mk === x && !tip.hidden && e.detail && x.closest('sup') == null) hide(); else show_(x); return; }
    if ((x = t.closest('.gl-term'))) { term(x); return; }
    if (!t.closest('.tip')) hide();
    if ((x = t.closest('[data-all]'))) { e.preventDefault(); n = $('.pl-s', x.closest('.pl')); n.open = true; n.scrollIntoView({ block: 'center', behavior: STILL ? 'instant' : 'smooth' }); return; }
    if ((x = t.closest('[data-copy]'))) { copy(x, e); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // a question
    if ((x = t.closest('details.q > summary'))) { e.preventDefault(); n = x.parentNode; id = n.id; if (n.open) show({ q: '', sub: '', chip: '' }, '', { keep: x }); else show({ q: id, sub: '', chip: '' }, id, { keep: x, to: n }); return; }
    if ((x = t.closest('details.q .tabs5 a'))) { e.preventDefault(); show({ sub: x.getAttribute('data-sub') }, S.q + '/' + x.getAttribute('data-sub')); return; }
    // the comparison
    if ((x = t.closest('[data-part]'))) { e.preventDefault(); id = x.getAttribute('data-part'); var was = S.part; show({ part: id }, W.address(WN.PAIR.S.a, WN.PAIR.S.b) + (id ? '/' + id : ''), id ? (was ? {} : { to: '#panel' }) : { to: '#duel' }); return; }
    if ((x = t.closest('[data-how]'))) { e.preventDefault(); id = x.getAttribute('data-how'); show({ how: id }, 'job/how' + (id === HOW[0] ? '' : '/' + id)); return; }
    if ((x = t.closest('[data-job]'))) { e.preventDefault(); show({ job: x.getAttribute('data-job') }, 'job' + (x.getAttribute('data-job') === 'answers' ? '/answers' : '')); return; }
    // the list of chips
    if ((x = t.closest('.nmb'))) { e.preventDefault(); id = x.closest('tr').id.slice(5); if (S.chip === id) show({ chip: '' }, 'all'); else show({ q: 'all', chip: id }, 'all/' + id, { keep: x }); return; }
    if (t.closest('[data-shut]')) { n = D.getElementById('chip-' + S.chip); show({ chip: '' }, 'all', { to: n }); return; }
    if ((x = t.closest('a[href^="#"]')) && !x.closest('.src5, .skip')) { e.preventDefault(); var h = x.getAttribute('href').slice(1), o = parse(h); if (h === 'duel') { show({ part: '' }, '', { to: '#duel' }); return; } o.alias = ''; show(o, h, { to: o.a ? (o.part ? '#panel' : '#duel') : o.q && !o.chip ? '#' + o.q : o.at && o.at !== 'sources' ? '#' + o.at : null }); }
  });
  PAGE.start = function () {
    try { WN.history.scrollRestoration = 'manual'; } catch (e) { }
    var h = decodeURIComponent(WN.location.hash.slice(1)), o = parse(h), k, st = WN.history.state; if (st && st.s) o = st.s; for (k in o) if (k in S) S[k] = o[k];
    WN.STACKS.build(); drawIn($('#how')); apply(true).then(function (tr) { D.documentElement.classList.remove('wait'); PAGE.ready = true; if (st && st.y != null) { WN.scrollTo(0, st.y); return; }
      // the page's faces can come later than this and move what stands above, so the page lands once more when they are in, unless the reader has moved it
      land(o, tr); var r = run, y = WN.scrollY; if (y && D.fonts) D.fonts.ready.then(function () { WN.requestAnimationFrame(function () { if (run === r && Math.abs(WN.scrollY - y) < 2) land(o, tr); }); }); });
    var again = function () { WN.PAIR.redraw(); WN.STACKS.build(); drawIn($('#how')); if (S.q) drawIn(D.getElementById(S.q)); if (S.chip) openChip(S.chip); };
    // from 1280 px the sections follow the window's height. The one under the masthead, and how far into it the reader is, are kept, so that a
    // window made shorter or taller leaves the reader at the same place: at once, and again when the drawings have followed
    var parts = $$('#duel, #panel, #job, #how, #asks'), hold = null, vw = WN.innerWidth, vh = WN.innerHeight, note = function () { if (WN.innerWidth !== vw || WN.innerHeight !== vh) return; hold = null; parts.forEach(function (n) { var t = n.getBoundingClientRect(); if (t.height && (!hold || t.top < 78 + $('.ix').offsetHeight)) hold = [n, t.top]; }); };
    var stay = function () { var y = hold && WN.innerWidth >= 1280 && WN.scrollY > 0 ? hold[0].getBoundingClientRect().top - hold[1] : 0; if (Math.abs(y) >= 0.5) WN.scrollBy({ top: y, behavior: 'instant' }); };
    WN.addEventListener('scroll', note, { passive: true }); if (WN.ResizeObserver) new WN.ResizeObserver(note).observe($('#main') || D.body);
    // a phone's bars come and go and change the height alone, which moves nothing there. From 1280 px the drawings follow the height too
    var lw = WN.innerWidth, lh = WN.innerHeight, tm; WN.addEventListener('resize', function () { vw = WN.innerWidth; vh = WN.innerHeight; if (WN.innerWidth === lw && (lw < 1280 || WN.innerHeight === lh)) return; lw = WN.innerWidth; lh = WN.innerHeight; stay(); WN.clearTimeout(tm); tm = WN.setTimeout(function () { again(); stay(); }, 120); });
    // light or dark, by the site's own switch (build/masthead.js), which keeps the choice. Everything drawn is drawn again in the page's colors
    var html = D.documentElement;
    WN.CP_FLIP = function (flip) {
      var go = function () { flip(); hide(); again(); }; if (!D.startViewTransition || STILL) { go(); return; }
      html.classList.add('theme-fade'); var end = function () { html.classList.remove('theme-fade'); }; try { D.startViewTransition(go).finished.then(end, end); WN.setTimeout(end, 1500); } catch (e) { end(); go(); }
    };
  };
  PAGE.start();
})();

/* The drawings beside "How each one works" play once each, one after another, when a reader comes to them or picks their part, and then
   stand complete, with a button that plays one again. Nothing moves for a reader who has asked for less motion, or out of sight */
(function () {
  'use strict';
  var W = window, D = document, box = D.getElementById('how'); if (!box || !W.IntersectionObserver || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var line = [], busy = 0, each = function (r, f) { [].forEach.call(r.querySelectorAll('.hd'), f); };
  var next = function () {
    W.clearTimeout(busy); busy = 0; var n = line.shift(); if (!n) return; var r = n.getBoundingClientRect();
    if (!r.height || r.bottom < 0 || r.top > W.innerHeight) { n.classList.remove('wait'); next(); return; } // gone by, or its part put away, before its turn: it is simply there
    run(n); busy = W.setTimeout(next, +n.getAttribute('data-ms') + 500);
  };
  var run = function (n) { n.classList.remove('go', 'done'); n.classList.add('wait'); n.getBoundingClientRect(); n.classList.add('go'); n.classList.remove('wait'); W.clearTimeout(n._t); n._t = W.setTimeout(function () { n.classList.add('done'); }, +n.getAttribute('data-ms') + 400); };
  var eye = new W.IntersectionObserver(function (l) { l.forEach(function (q) { if (!q.isIntersecting) return; eye.unobserve(q.target); line.push(q.target); }); if (!busy) next(); }, { threshold: 0.6 });
  var play = function (part) { line.length = 0; W.clearTimeout(busy); busy = 0; each(part, function (n) { W.clearTimeout(n._t); n.classList.remove('go', 'done'); n.classList.add('wait'); eye.unobserve(n); eye.observe(n); }); };
  each(box, function (n) { var b = D.createElement('button'); b.type = 'button'; b.className = 'rp'; b.textContent = 'Replay'; b.setAttribute('aria-label', 'Replay the animation: ' + n.querySelector('.d-cap').textContent); b.addEventListener('click', function () { run(n); }); n.appendChild(b); n.classList.add('done'); });
  W.HOW = { play: play }; var first = box.querySelector('.hw:not([hidden])'); if (first && first.getBoundingClientRect().top > W.innerHeight * 0.4) play(first);
})();

/* The page's sections in a list, as on the China page: "All sections" beside the drawing on the first screen, and in the bar that stays
   under the masthead from the second section on. The list is one, and stands where it was asked for. The bar names the section the
   reader is in once that section's own heading has gone by. rest.js answers the links */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement, bar = D.querySelector('.ix'), list = D.getElementById('ix-l'), name = D.querySelector('.ix-h'), btns = [].slice.call(D.querySelectorAll('.ix-b')), duel = D.getElementById('duel'); if (!bar || !list) return;
  var links = [].slice.call(list.querySelectorAll('a')), secs = ['job', 'how', 'asks'].map(function (id) { return D.getElementById(id); }), from = null, phone = function () { return W.innerWidth < 720; };
  function shut(back) { if (!from) return; from.setAttribute('aria-expanded', 'false'); list.hidden = true; if (back) from.focus({ preventScroll: true }); from = null; }
  btns.forEach(function (b) { b.addEventListener('click', function () { if (from === b) return shut(); shut(); from = b; b.parentNode.appendChild(list); list.hidden = false; b.setAttribute('aria-expanded', 'true'); }); });
  // a click elsewhere, a chosen section, Escape, or the focus leaving the list closes it
  D.addEventListener('click', function (e) { if (from && !from.contains(e.target) && (!list.contains(e.target) || e.target.closest('a'))) shut(); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && from) shut(true); });
  D.addEventListener('focusin', function (e) { if (from && !from.parentNode.contains(e.target)) shut(); });
  function where() {
    var line = bar.offsetHeight + D.querySelector('.masthead').offsetHeight, c = null, q = D.querySelector('details.q[open]'), at = '#duel', h, say = '';
    secs.forEach(function (s) { if (s.getBoundingClientRect().top < W.innerHeight * 0.4) c = s; });
    if (c) { at = c.id === 'how' ? '#job/how' : '#' + c.id; h = c.querySelector('h2'); if (c.id === 'asks' && q && q.getBoundingClientRect().top < W.innerHeight * 0.4 && q.getBoundingClientRect().bottom > line) { at = '#' + q.id; h = q.querySelector('h3'); } if (h.getBoundingClientRect().bottom < line) say = h.textContent; }
    if (name.textContent !== say) name.textContent = say; links.forEach(function (a) { if (a.getAttribute('href') === at) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (from && from.closest('.duel') && duel.getBoundingClientRect().bottom < line) shut();
  }
  // on a phone the masthead steps aside on the way down, as on the China page. It is back on the way up, and after every jump
  var last = W.scrollY, hold = 0;
  function mast() {
    if (!phone()) { H.classList.remove('away'); return; } var y = W.scrollY; if (Math.abs(y - last) <= 6) return;
    H.classList.toggle('away', y > last && Date.now() > hold && bar.getBoundingClientRect().top < 80); last = y;
  }
  D.addEventListener('click', function (e) { if (e.target.closest && e.target.closest('a[href^="#"], summary')) { hold = Date.now() + 1400; H.classList.remove('away'); } }, true); W.addEventListener('popstate', function () { hold = Date.now() + 1400; H.classList.remove('away'); });
  var tick = 0, on = function () { if (!tick) tick = W.requestAnimationFrame(function () { tick = 0; mast(); where(); }); };
  W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); D.addEventListener('toggle', on, true); where();
})();

/* parts.js is fetched once the page has loaded, has been painted and has nothing left to do, so it cannot slow the first paint. */
(function () {
  'use strict';
  var WN = window, src = (WN.CP_ASSETS || {})['chips-parts.js'], get = function () { var s = document.createElement('script'); s.src = src; document.head.appendChild(s); }, soon = function () { WN.requestAnimationFrame(function () { WN.requestAnimationFrame(function () { (WN.requestIdleCallback || function (f) { WN.setTimeout(f, 200); })(get, { timeout: 1500 }); }); }); };
  if (!src) return; if (document.readyState === 'complete') soon(); else WN.addEventListener('load', soon);
})();

/* AI Chips on paper: every question opens and its clocks are drawn just before the browser prints, and all goes back after. The
   questions share a name, so that one closes another on screen; the name is off while they are all open. The pictures that grow with a
   laptop's window go back to their first size (page.css, .paper) */
(function (WN) {
  'use strict';
  var D = document, was = [], size = function (on) {
    if (!WN.PAIR || !WN.STACKS) return; var st = D.getElementById('stacks'); st.style.height = '';
    if (WN.innerWidth >= 1280) { D.documentElement.classList.toggle('paper', on); WN.PAIR.redraw(); WN.STACKS.build(); }
    if (on) st.style.height = st.clientHeight + 'px'; // a sheet is as narrow as a phone, and the piles were drawn at a window's height
  };
  WN.addEventListener('beforeprint', function () {
    if (was.length) return; size(true);
    [].forEach.call(D.querySelectorAll('.pp details:not([open])'), function (d) { was.push([d, d.getAttribute('name')]); d.removeAttribute('name'); });
    was.forEach(function (x) { x[0].open = true; }); if (WN.PAIR) WN.PAIR.clocks(D.getElementById('main'));
  });
  WN.addEventListener('afterprint', function () { was.forEach(function (x) { x[0].open = false; if (x[1]) x[0].setAttribute('name', x[1]); }); was = []; size(false); });
})(window);
