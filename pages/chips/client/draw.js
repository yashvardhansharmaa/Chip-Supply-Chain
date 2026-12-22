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
