/* =====================================================================================================
   04 Lithography: an EUV scanner with the middle of its front and roof taken off (24 Dec 2026; the owner: "having that figure as
   the main figure would be great"). It is the machine of the former figure 04.6 (its picture left the site that day, scene
   qa/dominant-firms/euv/a/scanner.py in the main checkout, checked by two engineers on 23 Dec 2026), drawn anew in the plate kit
   at the same places. One unit is a hundredth of the machine's height; x runs along the front, y up, z toward the reader.
   WHAT IT WAS DRAWN AFTER: ASML's pictures of the NXE:3400, the closed machine from the corner and its front open
   (https://www.asml.com/en/products/euv-lithography-systems). Positions along the front and heights are read off ASML's front view
   (the mirrors' in refs/layout-nxe3400.json, scaled by the 1.65 m between wafer and mask that Zeiss prints for NA 0.33), the
   machine's depth from the perspective of the corner view; how deep each part stands is an estimate.
   TRUE: the order of the light, from the source over four mirrors to the mask and over six more to the wafer; which mirrors face up
   and which down; the illuminator's mirrors in metal, the projection's in brown glass-ceramic (Zeiss, slide 6 of
   https://euvlsymposium.lbl.gov/pdf/2012/pres/M.%20Lowisch.pdf); the light crosses no solid, and it is one flat line, a mark.
   DRAWN LARGER: the wafers 1.4 times (1.5 on the home page) and the mask 2.1 times, so that the mask is no wider than the wafer (the caption says both).
   DRAWN SMALLER: the mirrors. The largest of the projection's is about 0.7 of its real width, 450 mm on a Starlith 3400
   (Zeiss, slide 22 of https://www.euvlitho.com/2019/P24.pdf), and about 0.6 on the home page, so that the light between them stays open.
   LEFT OUT: the laser, most electronics, pipes and cables, the robot, whatever stands deeper in. The mask hangs under its stage; the
   lid of the optics' chamber is cut away in front of it, so it can be seen (on the home page along its whole front).
   No name and no logo stands on the machine.
   Order: a machine one looks into cannot be sorted by the depth of its parts' centres. spec.solve sorts it by the planes between its
   parts (arrange, below), so it holds at every turn. params.home is the home page's version, fewer and larger details.
   The home page's drawing also has a thinner light, and its outline on the ground stands spec.padOut further out than the machine
   (src/modules/frontispiece.js). Its colours are the chapter's.
   Its labels stand in rows at every width (spec.rows, plates/wafer-cost.js), and as numbers alone too, on a phone (spec.rowsNum, the
   gap between two numbers there), so the machine keeps the full width and no leader crosses the light. */
(function (P) {
  var X = P && P.REAL; if (!X) return;
  // the machine's own materials. The white panels keep one tone a side (kMin), so the machine stays white on its shade sides
  var add = {
    scTop:   { L: '#f3f4f5', D: '#c3c5c8', g: 0.1, kMin: 1, noWarm: true, stopsC: [[0, 1.02], [1, 0.95]] },  // the roof
    scFront: { L: '#f0f1f3', D: '#aeb1b5', g: 0.1, kMin: 0.84 },                                             // the long sides
    scEnd:   { L: '#eceef1', D: '#9a9da2', g: 0.1, kMin: 0.62 },                                             // the ends
    scSeam:  { L: '#1f2740', D: '#14171f', g: 0.1, kMin: 0.9, noWarm: true, lineK: 1 },                      // the gaps between panels, the plinth
    scNavy:  { L: '#2c3756', D: '#2b3654', g: 0.1, kMin: 0.8, noWarm: true },                                // the frame
    scHollow:{ L: '#5a606d', D: '#474c58', g: 0.1, kMin: 0.62, noWarm: true },                               // the inside's walls
    scFloor: { L: '#39415a', D: '#2f364b', g: 0.1, kMin: 0.8, noWarm: true },
    scPale:  { L: '#dcdee1', D: '#a4a7ab', g: 0.1, kMin: 0.56 },                                             // machined, painted housings
    scGray:  { L: '#a9adb4', D: '#80848a', g: 0.1, kMin: 0.55 },
    scHouse: { L: '#cfd2d7', D: '#8d9096', g: 0.1, kMin: 0.74 },                                             // the two backs the mirrors hang on
    scStone: { L: '#33363d', D: '#3a3d44', g: 0.55, noWarm: true },
    scSteel: { L: '#c3c7cc', D: '#aaaeb4', g: 0.8, metal: true, studio: true, strip: 0.7 },
    scBrown: { L: '#8a5a3d', D: '#8f6146', g: 0.3, kMin: 0.7 },                                              // glass-ceramic
    scFace:  { L: '#e4e6e9', D: '#cfd2d6', g: 0.9, metal: true, strip: 0.7 },                                // a mirror's face
    scMask:  { L: '#b4cede', D: '#8fb0c4', g: 0.1, kMin: 0.9, noWarm: true },                                 // the mask's quartz
    scBlue:  { L: '#2f7fd0', D: '#3f8bd8', g: 0.3 },
    scRed:   { L: '#d0211c', D: '#cf2a26', g: 0.2, kMin: 1 }, scYellow: { L: '#f0c02a', D: '#dcb02a', g: 0.2, kMin: 1 },
    scLight: { L: '#6a48f2', D: '#9a86ff', g: 0 }                                                            // the way of the light, a mark
  };
  for (var a in add) X[a] = add[a];

  /* the painter's order of a model one looks into (spec.solve). Two parts that a plane parallel to the axes parts have a true order:
     the one on the reader's side of it is never hidden by the other. A slanted part needs planes of its own slant, which the model
     names by their normals (spec.planes). Where no plane parts two, the one built later stands in front. Turned past straight on, an
     item is painted over the parts in its list it.over, whatever the planes say. Which way each normal points settles most pairs, and the
     parts' depth at the angle settles the rest, so the order is worked out again every few degrees of a turn (PP.paint, key) */
  var PP = P.Plate.prototype;
  if (PP._solveFlag) return; PP._solveFlag = true;
  function normals(m) { return [[1, 0, 0], [0, 1, 0], [0, 0, 1]].concat(m.spec.planes || []); }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function boxes(m) {
    var N = normals(m);
    return m.S.map(function (it) {
      var lo = N.map(function () { return 1e9; }), hi = N.map(function () { return -1e9; }), put = function (x, y, z) { for (var i = 0; i < N.length; i++) { var p = N[i][0] * x + N[i][1] * y + N[i][2] * z; if (p < lo[i]) lo[i] = p; if (p > hi[i]) hi[i] = p; } };
      if (it.kind === 'solid') for (var f = it.f0; f < it.f1; f++) m.F[f].v.forEach(function (v) { put(m.V[v * 3], m.V[v * 3 + 1], m.V[v * 3 + 2]); });
      else it.pts.forEach(function (p) { put(p[0], p[1], p[2]); });
      return { it: it, lo: lo, hi: hi, part: it.part };
    });
  }
  // v: how each normal points to the reader, o: how far each part stands out along each normal
  function order(B, o, v) {
    var n = B.length, i, j, k, behind = [], left = [], out = [], TOL = 1.1, over = function (p, q) { return v[0] < 0 && !!p.over && p.over.indexOf(q) >= 0; };
    for (i = 0; i < n; i++) { behind.push([]); left.push(0); }
    for (i = 0; i < n; i++) for (j = i + 1; j < n; j++) {
      var a = B[i], b = B[j], oa = o[a.part], ob = o[b.part], fa = false, fb = false, parted = false;
      if (over(a.it, b.it)) { behind[j].push(i); left[i]++; continue; }
      if (over(b.it, a.it)) { behind[i].push(j); left[j]++; continue; }
      for (k = 0; k < v.length; k++) {
        var ab = a.hi[k] + oa[k] - b.lo[k] - ob[k], ba = b.hi[k] + ob[k] - a.lo[k] - oa[k];  // how far they run into each other
        if (Math.min(ab, ba) > TOL) continue;
        parted = true;
        if (Math.abs(v[k]) < 0.012) { fa = fb = true; continue; }
        if ((ab < ba) === (v[k] > 0)) fb = true; else fa = true;
      }
      if (parted && fa === fb) continue;
      if (!parted) fb = true;
      if (fb) { behind[i].push(j); left[j]++; } else { behind[j].push(i); left[i]++; }
    }
    var dep = B.map(function (b) { var d = 0; for (var q = 0; q < 3; q++) d += v[q] * ((b.lo[q] + b.hi[q]) / 2 + o[b.part][q]); return d; }), done = new Array(n);
    for (var r = 0; r < n; r++) {
      var best = -1;
      for (i = 0; i < n; i++) if (!done[i] && (best < 0 || left[i] < left[best] || (left[i] === left[best] && dep[i] < dep[best]))) best = i;
      done[best] = true; out.push(B[best].it); behind[best].forEach(function (q) { left[q]--; });
    }
    return out;
  }
  // numbers alone stand in the rows too where the model asks (spec.rowsNum): the kit would set them in columns, on leaders across the drawing
  // (they stand closer than words do, each over its own dot: the gap is set here, since the kit asks for the rows before it lays them out)
  var rowsOn = PP.rowsOn;
  PP.rowsOn = function (w) {
    var m = this.m, n = m.spec.rowsNum;
    if (n) m.spec.rowGap = { t: this.labelStyle(w).numbersOnly ? n : m.spec.rowsGap };
    return rowsOn.call(this, w) || !!(n && w < 560 && this.lod === 'full' && !this.o.noLabels && m.callouts.length);
  };
  var paint = PP.paint;
  PP.paint = function (st) {
    var m = this.m;
    if (m.spec.solve) {
      var bx = m._bx || (m._bx = boxes(m)), lod = st.lod || this.lod, O = this.offsets(st.k == null ? 1 : st.k, lod === 'thumb').o, R = P.viewM(m.yaw0 + (st.dyaw || 0), m.elev + (st.delev || 0));
      var N = m._nrm || (m._nrm = normals(m)), v = N.map(function (n) { return dot(n, [R[6], R[7], R[8]]); }), key = v.map(function (q) { return (Math.abs(q) < 0.012 ? 0 : q > 0 ? 1 : -1) + ':' + Math.round(q * 20); }).join() + '|' + O.map(function (o) { return o.map(function (q) { return Math.round(q * 4); }).join(); }).join(';');
      if (m._ordKey !== key) {
        m._ordKey = key;
        var all = order(bx, O.map(function (o) { return N.map(function (n) { return dot(n, o); }); }), v);
        m.parts.forEach(function (p, i) { p.items = i ? [] : all; }); m.parts[0].mode = 'fixed';
      }
    }
    return paint.apply(this, arguments);
  };
})(PLATE);

R('euv-scanner', function (m, params) {
  var HOME = !!(params && params.home);
  var L = 241, H0 = 100, F = 93, X0 = 0.254 * L, X1 = 0.911 * L, BAY0 = 0.065 * L, BAY1 = 0.197 * L, MID = 0.474 * H0, DEEP = F - 52;
  var d = function (k) { return F - k; }, S = 1 / 39.3, AT = function (x, y) { return [131.5 + x * S, 33.4 + y * S]; }, OPT = d(16), SRC = d(19);
  var cx = L / 2, cz = F / 2;                                        // the model stands on the middle of its own footprint
  var P3 = function (p) { return [p[0] - cx, p[1], p[2] - cz]; };
  var fm = function (r) { return { d: 0.1, real: r }; };
  // a box from corner to corner. o.skip: faces no one sees, left out, so no shadow is worked out for them; o.f: other materials by face; o.on: marks by face, in the machine's own coordinates
  function box(x0, y0, z0, x1, y1, z1, real, o) {
    o = o || {}; m.real(real);
    var c = [(x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2], dec = null, k;
    if (o.on) { dec = {}; for (k in o.on) dec[k] = o.on[k].map(function (it) { var q = {}; for (var j in it) q[j] = it[j]; q.pts = it.pts.map(function (p) { return [p[0] - c[0], p[1] - c[1], p[2] - c[2]]; }); return q; }); }
    var f = null; if (o.f) { f = {}; for (k in o.f) f[k] = fm(o.f[k]); }
    // (faceMats: build/plate-stills.js takes the colour off a copy for the line drawing, and finds it through the solid)
    var bs = m.box({ c: P3(c), s: [x1 - x0, y1 - y0, z1 - z0], fmat: f, decals: dec, inner: !!o.inner, lod: o.lod || 0, noCast: !!o.noCast, skip: o.skip || [] }, 'light');
    bs.faceMats = f; return bs;
  }
  var WHITE = { py: 'scTop', pz: 'scFront', nz: 'scFront', px: 'scEnd', nx: 'scEnd', ny: 'scSeam' };
  var SW = HOME ? 1.15 : 1.5;
  var seam = function (a, b) { return { pts: [a, b], real: 'scSeam', lw: SW }; };
  var mark = function (pts, real) { return { pts: pts, closed: true, lw: 0, real: real, fill: fm(real) }; };
  var slotZ = function (x, y, w, h, z, real) { return mark([[x - w / 2, y - h / 2, z], [x + w / 2, y - h / 2, z], [x + w / 2, y + h / 2, z], [x - w / 2, y + h / 2, z]], real || 'scSeam'); };
  var slotX = function (z, y, w, h, x, real) { return mark([[x, y - h / 2, z - w / 2], [x, y - h / 2, z + w / 2], [x, y + h / 2, z + w / 2], [x, y + h / 2, z - w / 2]], real || 'scSeam'); };
  // a solid given face by face, each a normal and its corners in the machine's own coordinates
  function form(faces, real) {
    var at = {}, v = function (p) { var k = p.join(); return at[k] == null ? (at[k] = m.v(P3(p))) : at[k]; };
    m.real(real); m.begin('light', { noCast: true });
    faces.forEach(function (f) { m.face(f[1].map(v), f[0]); });
    return m.end();
  }
  // a tube along a path, one solid
  function tube(path, r, real, n) {
    m.real(real); n = n || 12;
    var p = path.map(P3), s = m.begin('turned', { sortFaces: true }), rows = [], up = [0, 0, 1];
    p.forEach(function (q, i) {
      var a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], t = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(t[0], t[1], t[2]); t = t.map(function (v) { return v / l; });
      var u = [up[1] * t[2] - up[2] * t[1], up[2] * t[0] - up[0] * t[2], up[0] * t[1] - up[1] * t[0]], ul = Math.hypot(u[0], u[1], u[2]) || 1; u = u.map(function (v) { return v / ul; });
      var w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], row = [];
      for (var k = 0; k < n; k++) { var an = k * TAU / n, c = Math.cos(an), e = Math.sin(an), nn = [u[0] * c + w[0] * e, u[1] * c + w[1] * e, u[2] * c + w[2] * e]; row.push({ v: m.v([q[0] + nn[0] * r, q[1] + nn[1] * r, q[2] + nn[2] * r]), n: nn }); }
      rows.push(row);
    });
    for (var i = 0; i + 1 < rows.length; i++) for (var k = 0; k < n; k++) {
      var k2 = (k + 1) % n, A = rows[i][k], Bq = rows[i][k2], C = rows[i + 1][k2], E = rows[i + 1][k], nm = [A.n[0] + Bq.n[0], A.n[1] + Bq.n[1], A.n[2] + Bq.n[2]], nl = Math.hypot(nm[0], nm[1], nm[2]);
      m.face([A.v, Bq.v, C.v, E.v], nm.map(function (v) { return v / nl; }), { curve: true, mj: k });
      m.ecls(A.v, Bq.v, 0); m.ecls(E.v, C.v, 0); m.ecls(A.v, E.v, 0); m.ecls(Bq.v, C.v, 0);
    }
    void s; return m.end();
  }
  // a smooth way through points (Catmull-Rom)
  function way(q, n) { var o = []; for (var i = 0; i + 1 < q.length; i++) { var a = q[Math.max(0, i - 1)], b = q[i], c = q[i + 1], e = q[Math.min(q.length - 1, i + 2)]; for (var k = 0; k < n; k++) { var t = k / n, t2 = t * t, t3 = t2 * t; o.push([0, 1, 2].map(function (j) { return 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - e[j]) * t2 + (3 * b[j] - a[j] - 3 * c[j] + e[j]) * t3); })); } } o.push(q[q.length - 1]); return o; }
  // a plate standing in the plane of the front, its outline given in x and y, its corners rounded off by c
  function stand(poly, z0, z1, real, c) {
    var q = [], n = poly.length;
    poly.forEach(function (p, i) {
      var a = poly[(i + n - 1) % n], b = poly[(i + 1) % n], la = Math.hypot(a[0] - p[0], a[1] - p[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]), ca = Math.min(c, la * 0.4), cb = Math.min(c, lb * 0.4);
      var s = [p[0] + (a[0] - p[0]) * ca / la, p[1] + (a[1] - p[1]) * ca / la], e = [p[0] + (b[0] - p[0]) * cb / lb, p[1] + (b[1] - p[1]) * cb / lb];
      for (var k = 0; k <= 4; k++) { var t = k / 4; q.push([(1 - t) * (1 - t) * s[0] + 2 * t * (1 - t) * p[0] + t * t * e[0], (1 - t) * (1 - t) * s[1] + 2 * t * (1 - t) * p[1] + t * t * e[1], k > 0 && k < 4]); }
    });
    m.real(real); m.begin('light', { noCast: true });
    var ar = 0; q.forEach(function (p, i) { var b = q[(i + 1) % q.length]; ar += p[0] * b[1] - b[0] * p[1]; }); if (ar < 0) q.reverse();
    var f = q.map(function (p) { return m.v(P3([p[0], p[1], z1])); }), g = q.map(function (p) { return m.v(P3([p[0], p[1], z0])); });
    m.face(f.slice(), [0, 0, 1]); m.face(g.slice().reverse(), [0, 0, -1]);
    q.forEach(function (p, i) { var j = (i + 1) % q.length, b = q[j], dx = b[0] - p[0], dy = b[1] - p[1], l = Math.hypot(dx, dy) || 1; if (-dx / l < 0.9) m.face([f[i], g[i], g[j], f[j]], [dy / l, -dx / l, 0], { curve: false }); m.ecls(f[i], g[i], 0); });
    return m.end();
  }

  // ---- the shell: plinth, closed parts, the opening's frame and walls
  m.part('shell', { seq: 0 });
  box(0.4, 0, 0.4, L - 0.4, 3.2, F - 0.4, 'scSeam', { skip: ['py'] });
  box(X0, 3.2, DEEP, X1, 5, F - 0.4, 'scFloor');
  var top = H0, up = function (x, y0, y1, z) { return seam([x, y0, z], [x, y1, z]); }, back = function (x, z0, z1) { return seam([x, top, z0], [x, top, z1]); };
  // left of the opening: the end, the bay with its two wafer carriers, a closed part
  box(0, 3.2, 0, BAY0, top, F, 'scFront', { f: WHITE, on: { pz: [seam([0, MID, F], [BAY0, MID, F]), up(BAY0, 3.2, top, F)], py: [back(BAY0, 0, F)].concat(HOME ? [] : [seam([0, top, F * 0.5], [BAY0, top, F * 0.5])]), nx: [0.25, 0.5, 0.75].map(function (t) { return seam([0, 3.2, F * t], [0, top, F * t]); }) } });
  var bc = (BAY0 + BAY1) / 2;
  box(BAY0, 3.2, 0, BAY1, MID, F, 'scFront', { f: WHITE, on: { pz: [seam([bc, 3.2, F], [bc, MID, F]), up(BAY0, 3.2, MID, F), up(BAY1, 3.2, MID, F)] } });
  box(BAY0, MID, 0, BAY1, top, F - 20, 'scFront', { f: WHITE, on: { py: [back(BAY0, 0, F - 20), back(BAY1, 0, F - 20)].concat(HOME ? [] : [seam([BAY0, top, F * 0.4], [BAY1, top, F * 0.4])]) } });
  box(BAY1, 3.2, 0, X0, top, F, 'scFront', { f: WHITE, on: { pz: [seam([BAY1, MID, F], [X0, MID, F]), up(BAY1, 3.2, MID, F)].concat(HOME ? [] : [seam([BAY1, 39.7, F], [X0, 39.7, F])]), py: [back(BAY1, 0, F - 20), back(X0, 0, DEEP)].concat(HOME ? [] : [seam([BAY1, top, F * 0.5], [X0, top, F * 0.5])]) } });
  // the shelf, its lights, the carriers
  var dots = []; [0, 1].forEach(function (k) { var c = BAY0 + (BAY1 - BAY0) * (0.27 + 0.46 * k); ['scBlue', 'scYellow', 'scRed'].forEach(function (r, j) { dots.push(slotZ(c - 2.2 + 2.2 * j, MID + 1.2, 1.1, 1.1, F + 0.6, r)); }); });
  box(BAY0 + 0.2, MID, F - 20, BAY1 - 0.2, MID + 2.4, F + 0.6, 'scGray', { on: HOME ? null : { pz: dots } });
  [0, 1].forEach(function (k) {
    var c = BAY0 + (BAY1 - BAY0) * (0.27 + 0.46 * k), h = HOME ? 4.6 : 3.4;
    box(c - 6, MID + 2.4, F - 15.5, c + 6, MID + 2.4 + h, F - 2.5, 'black');
    if (!HOME) box(c - 4.6, MID + 2.4 + h, F - 14, c + 4.6, MID + 3.4 + h, F - 4, 'scStone');
  });
  // the back of the machine behind the opening, and its right end
  var nP = HOME ? 3 : 5, roof = [back(X0, 0, DEEP), back(X1, 0, DEEP)]; for (var i = 1; i < nP; i++) roof.push(seam([X0 + (X1 - X0) * i / nP, top, 0], [X0 + (X1 - X0) * i / nP, top, DEEP]));
  box(X0, 3.2, 0, X1, top, DEEP, 'scHollow', { f: { py: 'scTop', nz: 'scFront', pz: 'scHollow' }, on: { py: roof } });
  box(X1, 3.2, 0, L, top, F, 'scFront', { f: WHITE, on: { pz: [seam([X1, 69, F], [L, 69, F])], py: [back(X1, 0, DEEP)].concat(HOME ? [] : [seam([X1, top, F * 0.5], [L, top, F * 0.5])]), px: (HOME ? [0.5] : [0.25, 0.5, 0.75]).map(function (t) { return seam([L, 3.2, F * t], [L, top, F * t]); }).concat([seam([L, 69, 0], [L, 69, F])]) } });
  // the opening: its walls, dark, and a frame round it
  box(X0, 5, DEEP, X0 + 0.6, 95, F - 3.6, 'scHollow', { noCast: true }); box(X1 - 0.6, 5, DEEP, X1, 95, F - 3.6, 'scHollow', { noCast: true });
  box(X0 + 0.6, 5, DEEP, X1 - 0.6, 95, DEEP + 0.6, 'scHollow', { inner: true, noCast: true });
  box(X0 + 3, 95, DEEP, X1 - 3, 99.6, DEEP + 3, 'scNavy', { noCast: true });
  [[X0, X0 + 3], [X1 - 3, X1]].forEach(function (q) { box(q[0], 95, DEEP, q[1], 99.6, F - 3.6, 'scNavy', { noCast: true }); box(q[0], 5, F - 3.6, q[1], 99.6, F - 0.3, 'scNavy', { noCast: true }); });
  box(X0 + 3, 5, F - 3.6, X1 - 3, 7.4, F - 0.3, 'scNavy', { noCast: true });

  // ---- the stage base: a white chest with a stone on top, two stages on it, the measuring head over the left one
  m.part('stages', { ex: [0, 0, 70], seq: 1 });
  var b0 = 0.312 * L, b1 = 0.663 * L, bw = (b1 - b0) / 4, z5 = d(5), chest = [];
  for (i = 1; i < (HOME ? 2 : 4); i++) chest.push(seam([b0 + bw * i * (HOME ? 2 : 1), 8.6, z5], [b0 + bw * i * (HOME ? 2 : 1), 28.6, z5]));
  if (!HOME) { for (i = 0; i < 4; i++) chest.push(slotZ(b0 + bw * (i + 0.5), [24.4, 17.5, 24.4, 21][i], 3.6, 1.3, z5)); chest.push(slotZ(b0 + bw * 1.5, 24.2, 2.2, 2.6, z5, 'scYellow')); var btn = []; for (i = 0; i < 14; i++) btn.push([b0 + bw * 2.18 + 1.2 * Math.cos(i * TAU / 14), 24.4 + 1.2 * Math.sin(i * TAU / 14), z5]); chest.push(mark(btn, 'scRed')); }
  box(b0 + 1.2, 5, d(46), b1 - 1.2, 8.6, d(7), 'black', { skip: ['py'] });
  box(b0, 8.6, d(48), b1, 28.6, z5, 'scFront', { skip: ['py'], f: { px: 'scEnd', nx: 'scEnd' }, on: { pz: chest } });
  box(b0 - 0.5, 28.6, d(48.4), b1 + 0.5, 30.8, d(4.5), 'scStone');
  var WR = HOME ? 5.8 : 5.35;
  [0.42 * L, 131.5].forEach(function (x, j) {
    box(x - 7.6, 30.8, OPT - 7.6, x + 7.6, 32.1, OPT + 7.6, 'scGray'); box(x - 6.5, 32.1, OPT - 6.5, x + 6.5, 33.1, OPT + 6.5, 'scPale');
    if (j) m.tag('wafer');
    m.real('siProc'); m.cyl(P3([x, 33.25, OPT]), WR, 0.3, 'acc2Light', { seg: 32 });
    m.tag(null);
  });
  // the cabinets on the left, where wafers are handled
  if (HOME) box(X0 + 4, 5, d(48), X0 + 11, 84, d(9), 'scGray');
  else for (i = 2; i >= 0; i--) { var cz1 = d(9 + 13.6 * i), cz0 = cz1 - 13.1; box(X0 + 4, 5, cz0, X0 + 11, 84, cz1, 'scGray', { on: { px: [seam([X0 + 11, 44, cz0], [X0 + 11, 44, cz1])].concat([38, 78].map(function (y) { return slotX((cz0 + cz1) / 2, y, 3, 1.4, X0 + 11); })) } }); }
  var hx = 0.42 * L;
  m.real('scSteel'); m.revolve([[0, 36], [3.2, 36], [5.8, 38.2, 0], [6.4, 38.6], [6.4, 47], [0, 47]], 'turned', { seg: 32, pos: P3([hx, 0, OPT]) });
  box(hx - 12, 47, d(46), 107.2, 56, d(9), 'scPale');
  box(hx - 12, 56, d(46), 107.2, 82, d(12), 'scGray', { on: { pz: HOME ? [slotZ(hx - 3, 70, 13, 4, d(12))] : [slotZ(hx - 3, 74, 14.5, 3.6, d(12)), slotZ(hx - 3, 66, 14.5, 3.6, d(12))] } });

  // ---- the optics: the chamber, open in front, the two backs, ten mirrors
  var opt = m.part('optics', { ex: [0, 0, 80], seq: 2 });
  var c0 = 107.5, c1 = 182, cy = 82, cf = d(9), cb = d(48), MX = AT(113, 1650)[0], MY = AT(113, 1650)[1], n0 = MX - 13, n1 = MX + 13;
  var wall = box(c0 + 3.2, 36, cb, c1 - 7, cy - 5.6, d(43), 'scHollow', { noCast: true, skip: ['py'] });
  box(c0, 47, cb, c0 + 3.2, cy - 5.6, cf, 'scPale', { noCast: true, skip: HOME ? [] : ['py'] }); var post = rightPost();
  /* the right post stands against the back wall and on the sill in front of the source. Turned past straight on, the source stands
     behind the post, the wall behind the source, and the post, by its side, behind the wall: a ring that no order of whole parts can
     paint. So there the post is painted over the wall and the sill over the post, and neither has a face where the two touch */
  function rightPost() {
    var x0 = c1 - 7, yt = cy - 5.6, yw = 36, zw = d(43), f = [[[0, 0, 1], [[x0, 31, cf], [c1, 31, cf], [c1, yt, cf], [x0, yt, cf]]], [[0, 0, -1], [[x0, 31, cb], [x0, yt, cb], [c1, yt, cb], [c1, 31, cb]]],
      [[1, 0, 0], [[c1, 31, cb], [c1, yt, cb], [c1, yt, cf], [c1, 31, cf]]], [[0, -1, 0], [[x0, 31, cb], [c1, 31, cb], [c1, 31, cf], [x0, 31, cf]]],
      [[-1, 0, 0], [[x0, yw, zw], [x0, yw, cb], [x0, 31, cb], [x0, 31, cf], [x0, yt, cf], [x0, yt, zw]]]];
    if (HOME) f.push([[0, 1, 0], [[x0, yt, cb], [x0, yt, cf], [c1, yt, cf], [c1, yt, cb]]]);
    var it = form(f, 'scPale'); it.over = [wall]; return it;
  }
  // the lid, cut away over the mask
  box(n0, cy - 5.6, cb, n1, cy, d(26), 'scPale'); var lf = HOME ? d(26) : cf; box(c0, cy - 5.6, cb, n0, cy, lf, 'scPale'); box(n1, cy - 5.6, cb, c1, cy, lf, 'scPale', { on: { py: HOME ? [] : [0.36, 0.7].map(function (t) { var x = n1 + (c1 - n1) * t; return { pts: [[x, cy, cb + 3], [x, cy, cf - 3]], lw: 0.8 }; }) } });
  var hull = function (q) { return q.map(function (p) { var o = AT(p[0], p[1]); return [o[0], Math.min(o[1], cy - 5.7)]; }); };
  stand(hull([[-800, 330], [-420, 180], [-250, 60], [190, 60], [225, 760], [170, 1800], [-800, 1800]]), d(42), d(25), 'scHouse', 5);
  stand(hull([[330, 260], [560, 90], [930, 170], [1000, 620], [960, 1800], [235, 1800], [270, 900]]), d(42), d(25), 'scHouse', 5);
  var LAY = { M1: [-89, 907, 168, 19.3, 1], M2: [-325, 1153, 172, 22.6, -1], M3: [-234, 795, 93, 16.6, 1], M4: [-605, 1213, 103, 30.8, -1], M5: [-149, 388, 113, 0, 1], M6: [-1, 698, 270, -7.6, -1],
    I1: [696, 1286, 228, 15.5, -1], I2: [721, 325, 274, 16.9, 1], I3: [421, 1289, 189, 18.4, -1], I4: [533, 449, 117, 15.1, 1] };
  // a mirror: a bright, slightly hollow face on a block, turned in the plane of the front, on an arm from the back
  function mirror(k) {
    var q = LAY[k], at = AT(q[0], q[1]), ill = k[0] === 'I', r = q[2] * S / 2 * (!HOME ? 1.2 : ill ? 1.2 : 0.95), th = r * (HOME ? 0.26 : 0.5), an = -q[3] * Math.PI / 180, up = q[4];
    var ax = [Math.sin(an) * up, Math.cos(an) * up], bx0 = at[0] - ax[0] * th * 0.7, by0 = at[1] - ax[1] * th * 0.7;
    if (!HOME) box(bx0 - r * 0.45, by0 - th * 0.28, d(25), bx0 + r * 0.45, by0 + th * 0.28, OPT - r * 0.55, 'scGray', { noCast: true });
    var sag = r * 0.08, prof = [[0, -th], [r, -th], [r, sag], [r * 0.93, sag, 2], [0, 0, 0]];
    m.tag('mirror'); m.real(ill ? 'scSteel' : 'scBrown');
    var fc = fm('scFace'), ms = m.revolve(prof, 'turned', { seg: 22, rot: [0, 0, Math.atan2(-ax[0], ax[1])], pos: P3([at[0], at[1], OPT]), sortFaces: true, noCast: true, capMat: fc }); ms.faceMats = [fc];
    m.tag(null);
  }
  ['M1', 'M3', 'M5', 'I2', 'I4'].forEach(mirror);
  // the way of the light: from the source over the illuminator's four mirrors to the mask, over six more to the wafer. The mirrors that
  // look up are built before it and those that look down after it, so that each end of the line lies on a face
  // (the source stands d(3) deeper in than the mirrors, so the first leg starts in the middle of its exit and runs forward to the first mirror)
  var path = [[1073, 338]].concat(['I1', 'I2', 'I3', 'I4'].map(function (k) { return LAY[k]; }), [[113, 1650]], ['M1', 'M2', 'M3', 'M4', 'M5', 'M6'].map(function (k) { return LAY[k]; }), [[0, 0]]).map(function (p, i) { var o = AT(p[0], p[1]); return [o[0], o[1], i ? OPT : SRC]; });
  for (i = 0; i + 1 < path.length; i++) for (var j = 0; j < 4; j++) {
    var at = function (t) { return P3([0, 1, 2].map(function (q) { return path[i][q] + (path[i + 1][q] - path[i][q]) * t; })); };
    m.wire([at(j / 4), at((j + 1) / 4)], { real: 'scLight', col: 'acc', lw: HOME ? 1.3 : 2.4, dash: [4000, 0] });
  }
  ['M2', 'M4', 'M6', 'I1', 'I3'].forEach(mirror);
  // the row of electronics over the chamber, with its cables
  (HOME ? [[112, 132, 0], [134, 154, 1], [156, 176, 0]] : [[112, 126, 0], [127, 135, 1], [136, 146, 0], [147, 160, 1], [161, 176, 0]]).forEach(function (q, k, all) {
    box(q[0], cy + 0.1, d(51), q[1], 95.5, d(44), q[2] ? 'scGray' : 'scPale', { noCast: true, on: { pz: [slotZ((q[0] + q[1]) / 2, 92, q[1] - q[0] - 2.6, 3, d(44))] } });
    if (HOME) return;
    for (var c = 0; c < 3; c++) m.wire(way([[q[0] + 2 + 1.5 * c, 88.5, d(43.8)], [q[0] + 3 + 1.5 * c, 86.6, d(41)], [q[0] + 6 + 1.5 * c, 83, d(38.8)], [q[0] + 11 + 1.5 * c, 82.5, d(38 - 0.9 * c)]], 6).map(P3), { real: k === 2 || k === 3 ? 'scBlue' : 'black', lw: 1.7, lod: 1 });
  });

  // ---- the mask, hanging under its stage, the pattern down
  var ret = m.part('mask', { ex: [0, 46, 0], seq: 3 }), MW = 4.1, MF = HOME ? 3.5 : 4.8;
  m.tag('mask');
  box(MX - MW, MY, OPT - MW, MX + MW, MY + 1.1, OPT + MW, 'scMask', { f: { ny: 'mlm' } });
  m.tag(null);
  box(MX - MW + 1, MY + 1.1, OPT - MW, MX + MW - 1, cy - 1.6, OPT + MW - 1, 'granite', { noCast: true, skip: ['py'] });
  var mw = HOME ? 9.4 : 11.4; box(MX - mw, cy - 1.6, d(37), MX + mw, cy + (HOME ? 5 : 6.4), OPT + MF, 'scGray');

  // ---- the light source: a drum with its ports, a cone that narrows to the exit
  var src = m.part('source', { ex: [0, 0, 90], seq: 4 });
  var E = AT(1073, 338), t0 = 33 * Math.PI / 180, sax = [-Math.sin(t0), Math.cos(t0)], ssd = [Math.cos(t0), Math.sin(t0)], sz = SRC;
  var on = function (s, r, z) { return P3([E[0] + sax[0] * s + ssd[0] * r, E[1] + sax[1] * s + ssd[1] * r, sz + (z || 0)]); };
  var turn = function (prof, seg) { return m.revolve(prof, 'turned', { seg: seg || 30, rot: [0, 0, t0], pos: on(0, 0), sortFaces: true }); };
  m.real('scSteel');
  var port = function (a, o) {
    o = o || 16.2;
    var u = Math.cos(a), w = Math.sin(a), rot = Math.abs(w) > 0.7 ? [Math.PI / 2 * (w > 0 ? 1 : -1), 0, 0] : [0, 0, t0 - Math.PI / 2 * (u > 0 ? 1 : -1)];
    m.revolve([[0, 10], [3.6, 10], [3.6, o - 2.2], [4.6, o - 2.2], [4.6, o], [2.9, o], [2.9, o - 0.8], [0, o - 0.8]], 'turned', { seg: 20, rot: rot, pos: on(-30, 0), sortFaces: true });
  };
  port(-Math.PI / 2); if (!HOME) port(Math.PI, 14.3);
  turn([[0, -37], [10.6, -37], [11.6, -36], [11.6, -34.8], [12.4, -34.8], [12.4, -25.2], [11.2, -24.2], [0, -24.2]]);
  turn([[0, -24.2], [9.2, -24.2], [8.4, -22], [3.7, -5], [0, -5]]);
  turn([[0, -5], [4.7, -5], [4.7, -3.2], [2.2, -3], [2.2, 0], [0, 0]], 24);
  port(0); port(Math.PI / 2);
  var cc = [E[0] - sax[0] * 30, E[1] - sax[1] * 30, sz];
  tube(way([[cc[0] + ssd[0] * 16, cc[1] + ssd[1] * 16, sz], [cc[0] + ssd[0] * 21, cc[1] + ssd[1] * 21 + 1.5, sz], [cc[0] + ssd[0] * 24.5, cc[1] + ssd[1] * 24.5 + 9, sz - 3], [cc[0] + ssd[0] * 25, cc[1] + ssd[1] * 25 + 25, sz - 7]], 5), 2.9, 'scSteel');

  // ---- right: the sill in front of the source, a cabinet on its stand, blue cables
  m.part('right', { ex: [0, 0, 70], seq: 2 });
  var x0s = b1 + 0.5, xp = c1 - 7, zs = d(12);
  form([[[0, 0, 1], [[x0s, 27.2, cf], [c1, 27.2, cf], [c1, 31, cf], [xp, 31, cf], [x0s, 31, cf]]], [[0, 0, -1], [[x0s, 27.2, zs], [x0s, 31, zs], [xp, 31, zs], [c1, 31, zs], [c1, 27.2, zs]]],
    [[0, 1, 0], [[x0s, 31, zs], [x0s, 31, cf], [xp, 31, cf], [xp, 31, zs]]], [[0, -1, 0], [[x0s, 27.2, zs], [c1, 27.2, zs], [c1, 27.2, cf], [x0s, 27.2, cf]]],
    [[1, 0, 0], [[c1, 27.2, zs], [c1, 31, zs], [c1, 31, cf], [c1, 27.2, cf]]], [[-1, 0, 0], [[x0s, 27.2, zs], [x0s, 27.2, cf], [x0s, 31, cf], [x0s, 31, zs]]]], 'scPale').over = [post];
  box(190, 5, d(47), 203, 56, d(35), 'scGray', { skip: ['py'] });
  box(189, 56, d(46), 204, 86, d(16), 'scPale', { noCast: true, on: { pz: HOME ? [] : [slotZ(198, 78, 3.4, 1.4, d(16)), slotZ(196, 63, 2.4, 3, d(16), 'scYellow')] } });
  for (i = 0; i < (HOME ? 3 : 5); i++) { var kk = HOME ? i * 2 : i; m.wire(way([[c1, 66 - 2 * kk, d(11 + 0.6 * kk)], [c1 + 5, 65 - 2.2 * kk, d(9 + 0.5 * kk)], [196, 50 - kk, d(8 + 0.5 * kk)], [207, 46 + 1.5 * kk, d(9 + 0.8 * kk)], [217, 56 + 2 * kk, d(14 + 0.8 * kk)]], 8).map(P3), { real: 'scBlue', col: 'acc2', lw: HOME ? 1.5 : 2.3, lod: 1 }); }

  m.anchor(1, 'Light source', on(-28, 0, 12.4), src.idx);
  var M = function (k, up) { var o = AT(LAY[k][0], LAY[k][1]); return P3([o[0] + 2.2, o[1] + up, OPT + 1]); }; // (beside the spot the light falls on, and far enough from the mask's for two balloons)
  m.anchor(2, 'Mirrors', M('I1', 1), opt.idx);
  m.anchor(3, 'Mask', P3([MX - 3, MY + 0.8, OPT + MW]), ret.idx);
  m.anchor(4, 'Wafer', P3([131.5 - 2, 33.4, OPT + 2]), 2);
  // planes that part the source from what stands round it: square to its axis, and along its cone's two sides (0.289 the cone's slope)
  var slant = function (k) { var x = ssd[0] * k + sax[0] * 0.289, y = ssd[1] * k + sax[1] * 0.289, l = Math.hypot(x, y); return [x / l, y / l, 0]; };
  return { solve: true, padOut: 9, rowsNum: 8, rowsGap: 16, planes: [[sax[0], sax[1], 0], slant(1), slant(-1)], rest: 0, start: 1, rows: true, elev: PLATE.DIM.elev, yaw: PLATE.DIM.yaw, calloutOpts: { 2: { tag: 'mirror', row: 't' }, 3: { tag: 'mask', row: 't' }, 4: { tag: 'wafer', row: 'b' }, 1: { row: 'b' } },
    accent: [106, 72, 242], accentDark: [154, 134, 255], accent2: [111, 139, 166], accent2Dark: [195, 211, 226] };
});
