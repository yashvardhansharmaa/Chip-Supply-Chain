/* =====================================================================================================
   10 Advanced Packaging: a CoWoS-L package as used for Nvidia's B200, pulled apart along its stacking axis, in millimetres.
   Footprints are the B200's in data/landscape-layouts.json, measured on Nvidia's own picture of the package (22 Dec 2026): logic
   dies 26 x 33 at x +-13.5, HBM stacks 11 x 11 in two rows of four along the pair's long sides, at x +-7 and +-18.7 and z +-22.3,
   interposer 57 x 59, substrate 86.8 x 75.5. The caption says they are not to scale. (Until then the stacks stood at the pair's
   two ends, which was this site's guess and wrong.) Thicknesses and gaps are exaggerated, as the caption says.
   22 Nov 2026 review:
   - the interposer of CoWoS-L is redistribution wiring with small silicon bridges set in it (chapter 10, TSMC's 2025 annual
     report), so it is drawn in ink with its copper wiring, and the bridges, the "L", are drawn in silicon slate and labelled;
   - no dots in mid-air: the microbumps are pad grids on the interposer's face under each chip, the C4 bumps a pad grid on the
     substrate's face under the interposer, and the solder balls one row of ring dots along the substrate's visible foot;
   - the footprints were 26 x 32, 11 x 12, 82 x 53 and 100 x 72 under "to scale".
   Colours (the set's legend): silicon slate (the bridges), copper (wiring and pads).
   22 Nov 2026 plates refine: the layers stand as far apart as the first plates had them (interposer 32, chips 56), so the
   package fills its slot; each bridge stands over its pocket, the pocket dashed in ink with trace lines from the bridge's
   corners down to it; the wiring is straight parallel bundles of copper traces, die to memory across each bridge and a dense
   bundle across the seam between the dies; the pad grids keep to the chips' footprints, thinner.
   Round two (expert FIX 1): the bridges carry the die-to-die and die-to-memory wiring, so the traces lie on each bridge's top
   face, a pad at each end (12 across the seam bridge at 2 mm, 4 across each memory bridge at 1 mm); the interposer's traces
   stop at each pocket's edge and run on to pads under the chips. The pockets are a plain hairline, so nothing reads as a cut
   face. The count is not a claim.
   24 Nov 2026 expert accuracy review (D2): the B200's 192 GB is eight stacks of 24 GB, Micron's eight-high HBM3E, so each
   stack is drawn eight layers high (it was twelve, the 36 GB part). */
R('cowos-exploded', function (m) {
  var dieW = 26, dieD = 33, dieX = 13.5, hbmW = 11, hbmD = 11, hbmZ = 22.3, hbmX = [-18.7, -7, 7, 18.7];
  var ipW = 57, ipD = 59, subW = 86.8, subD = 75.5;
  var subH = 5, ipH = 3, dieH = 2.2, hbmH = 2.8;
  var dies = [[-dieX, 0], [dieX, 0]], hbm = [];
  hbmX.forEach(function (x) { hbm.push([x, -hbmZ]); hbm.push([x, hbmZ]); });

  // 1 the substrate, with the capacitors round the interposer's seat, the C4 pads on the seat, and a row of solder balls along
  // its two near edges, underneath
  var pS = m.part('substrate', { ex: [0, 0, 0], seq: 0 });
  var capItems = [];
  for (var q = 0; q < 30; q++) {
    var cu = (q - 14.5) * (subW * 0.94 / 30);
    if (Math.abs(cu) > ipW / 2 + 2) continue;
    [-1, 1].forEach(function (sg) { capItems.push(D.rect(cu - 0.9, sg * (ipD / 2 + 3.2) - 1.1, cu + 0.9, sg * (ipD / 2 + 3.2) + 1.1, subH / 2, { fill: 'dark', lw: 0.4, real: 'mlcc' })); [-1, 1].forEach(function (e) { capItems.push(D.rect(cu - 0.9, sg * (ipD / 2 + 3.2) + e * 1.1 - (e > 0 ? 0.42 : 0), cu + 0.9, sg * (ipD / 2 + 3.2) + e * 1.1 + (e < 0 ? 0.42 : 0), subH / 2, { fill: 'light', lw: 0.25, real: 'sac' })); }); });
  }
  for (q = 0; q < 18; q++) {
    var cv = (q - 8.5) * (subD * 0.92 / 18);
    if (Math.abs(cv) > ipD / 2 + 2) continue;
    [-1, 1].forEach(function (sg) { capItems.push(D.rect(sg * (ipW / 2 + 3.2) - 1.1, cv - 0.9, sg * (ipW / 2 + 3.2) + 1.1, cv + 0.9, subH / 2, { fill: 'dark', lw: 0.4, real: 'mlcc' })); [-1, 1].forEach(function (e) { capItems.push(D.rect(sg * (ipW / 2 + 3.2) + e * 1.1 - (e > 0 ? 0.42 : 0), cv - 0.9, sg * (ipW / 2 + 3.2) + e * 1.1 + (e < 0 ? 0.42 : 0), cv + 0.9, subH / 2, { fill: 'light', lw: 0.25, real: 'sac' })); }); });
  }
  capItems.push(D.rect(-ipW / 2, -ipD / 2, ipW / 2, ipD / 2, subH / 2, { dash: [3, 2], lw: 0.6, alpha: 0.8 }));
  capItems.push({ dots: gridPts(13, 13, 3.8, 3.8, subH / 2, 0, 0), r: 0.5, col: 'acc2', alpha: 0.75, tag: 'c4', real: 'sac' });
  capItems.push(D.rect(-subW / 2 + 2.5, -subD / 2 + 2.5, subW / 2 - 2.5, subD / 2 - 2.5, subH / 2, { lw: 0.45, alpha: 0.5 }));
  m.real('subMask');
  m.box({ c: [0, subH / 2, 0], s: [subW, subH, subD], decals: { py: capItems }, fmat: { px: { d: 0.11, real: 'core' }, nx: { d: 0.11, real: 'core' }, pz: { d: 0.11, real: 'core' }, nz: { d: 0.11, real: 'core' } } }, 'steel');
  var balls = [];
  for (var bx = -subW / 2 + 2; bx <= subW / 2 - 1.9; bx += 2.5) balls.push([bx, -0.75, subD / 2 - 1.5]);
  for (var bz = -subD / 2 + 2; bz <= subD / 2 - 3.9; bz += 2.5) balls.push([subW / 2 - 1.5, -0.75, bz]);
  m.dots(balls, { r: 1.0, ring: true, alpha: 0.75, front: true, c: [subW / 2, -0.75, subD / 2], real: 'sac' });
  m.anchor(4, 'Substrate', [-subW / 2 + 16, subH * 0.15, subD / 2]);
  // 2 the interposer: redistribution wiring in ink, its copper lines, the microbump pads under each chip and, set into it, the
  // silicon bridges
  var pI = m.part('interposer', { ex: [0, 32, 0], seq: 1 });
  var y0 = subH, yT = ipH / 2, wiring = [];
  // the bridges: one under the seam between the dies, its traces running along x, and one under each memory joint, across a die's
  // long edge, its traces running along z
  var BR = [[0, 0, 9, dieD * 0.82]];
  hbm.forEach(function (h) { var sg = h[1] < 0 ? -1 : 1; BR.push([h[0], sg * (dieD / 2 + 0.3), 5, 6]); });
  // each bridge's traces, side by side across it: 12 on the seam bridge at 2 mm (their z), 4 on each memory bridge at 1 mm (their x)
  var traces = function (b, i) { var n = i ? 4 : 12, pt = i ? 1 : 2, out = []; for (var t = 0; t < n; t++) out.push(b[i ? 0 : 1] + (t - (n - 1) / 2) * pt); return out; };
  var at = function (i, along, across, y) { return i ? [across, y, along] : [along, y, across]; }; // a point by its place along the trace and across it
  var pad = function (x, z, y, sz) { return D.rect(x - sz / 2, z - sz / 2, x + sz / 2, z + sz / 2, y, { fill: { d: 0.62, c: 'acc2', real: 'cu' }, col: 'acc2', lw: 0.3, real: 'cu' }); };
  // the interposer's traces stop at each pocket's edge and run on to a pad under the chip: from the seam bridge out to 11 mm, from
  // each memory bridge 1 mm on either side
  BR.forEach(function (b, i) {
    traces(b, i).forEach(function (q) {
      [-1, 1].forEach(function (sd) {
        var a0 = b[i ? 1 : 0] + sd * b[i ? 3 : 2] / 2, a1 = i ? a0 + sd * 1.2 : sd * 11, e = at(i, a1, q, yT);
        wiring.push(D.line(at(i, a0, q, yT), e, { col: 'acc2', lw: 0.6, real: 'cu' }));
        wiring.push(pad(e[0], e[2], yT, i ? 0.7 : 0.9));
      });
    });
  });
  // (the pad grids keep inside each chip's footprint, clear of the bridges' pockets and the bundles, and thinner)
  var clear = function (x, z) { return !BR.some(function (b, i) { return Math.abs(x - b[0]) < b[2] / 2 + (i ? 1.2 : 2) && Math.abs(z - b[1]) < b[3] / 2 + (i ? 2 : 1.2); }) && !(Math.abs(x) < 12.5 && Math.abs(z) < 12.5); };
  dies.forEach(function (d) { wiring.push(D.rect(d[0] - dieW / 2, d[1] - dieD / 2, d[0] + dieW / 2, d[1] + dieD / 2, yT, { lw: 0.5, alpha: 0.7, dash: [2, 1.6] })); wiring.push({ dots: gridPts(6, 8, 3.4, 3.6, yT, d[0], d[1], clear), r: 0.45, col: 'acc2', alpha: 0.8, tag: 'ubump', real: 'cu' }); });
  hbm.forEach(function (h) { wiring.push(D.rect(h[0] - hbmW / 2, h[1] - hbmD / 2, h[0] + hbmW / 2, h[1] + hbmD / 2, yT, { lw: 0.5, alpha: 0.7, dash: [2, 1.6] })); wiring.push({ dots: gridPts(3, 3, 2.6, 2.6, yT, h[0], h[1] + (h[1] < 0 ? -1 : 1) * 1.2, clear), r: 0.45, col: 'acc2', alpha: 0.8, tag: 'ubump', real: 'cu' }); });
  // each bridge's pocket in the interposer's face, a plain hairline
  BR.forEach(function (b) { wiring.push(D.rect(b[0] - b[2] / 2, b[1] - b[3] / 2, b[0] + b[2] / 2, b[1] + b[3] / 2, yT, { lw: 0.5, alpha: 0.5 })); });
  m.tag('ip'); m.real('pi');
  m.box({ c: [0, y0 + ipH / 2, 0], s: [ipW, ipH, ipD], decals: { py: wiring }, fmat: { px: { d: 0.3, real: 'mould' }, nx: { d: 0.3, real: 'mould' }, pz: { d: 0.3, real: 'mould' }, nz: { d: 0.3, real: 'mould' } } }, 'light');
  m.tag(null);
  m.anchor(3, 'Interposer', [ipW / 2, y0 + ipH, ipD / 4]);
  var pB = m.part('bridges', { ex: [0, 44, 0], seq: 2 });
  m.tag('bridge'); m.real('siFace');
  // each bridge with its traces across its top face, a pad at each end
  BR.forEach(function (b, i) {
    var top = [];
    traces(b, i).forEach(function (q) { var qq = q - b[i ? 0 : 1], e = b[i ? 3 : 2] / 2 - 0.55, p0 = at(i, -e, qq, 0.6), p1 = at(i, e, qq, 0.6); top.push(D.line(p0, p1, { col: 'acc2', lw: 0.6, real: 'cu' })); top.push(pad(p0[0], p0[2], 0.6, i ? 0.6 : 0.8), pad(p1[0], p1[2], 0.6, i ? 0.6 : 0.8)); });
    m.box({ c: [b[0], y0 + ipH - 0.6, b[1]], s: [b[2], 1.2, b[3]], decals: { py: top } }, 'acc');
  });
  m.tag(null);
  m.anchor(5, 'Silicon bridges', [BR[2][0], y0 + ipH - 0.6, BR[2][1] + BR[2][3] / 2], pB.idx); // the near row's first, by its front face
  // 3 the chips: two logic dies (their ground silicon backs, plain), eight HBM stacks with their eight layers
  var pK = m.part('chips', { ex: [0, 56, 0], seq: 3 });
  var yK = y0 + ipH;
  m.tag('logic'); m.real('siBack');
  dies.forEach(function (d) {
    m.box({ c: [d[0], yK + dieH / 2, d[1]], s: [dieW, dieH, dieD] }, 'steel');
  });
  // the stacks' tops: the dies' silicon at one even tone, as they had while they stood at the pair's ends, so the band of light runs
  // over the two dies alone and all eight read as one kind of part
  PLATE.REAL.siStack = PLATE.REAL.siStack || { L: '#8d929c', D: '#868b95', g: 0.9, mstrip: 0.68, cut: '#b4bac6', stopsC: [[0, 0.72], [1, 0.72]] };
  m.tag('hbm'); m.real('siStack');
  hbm.forEach(function (h) {
    var side = [];
    for (var k = 1; k < 8; k++) {
      var yy = -hbmH / 2 + hbmH * (k + 0.6) / 8.6;
      side.push(D.line([-hbmW / 2, yy, hbmD / 2], [hbmW / 2, yy, hbmD / 2], { lw: 0.35, alpha: 0.75 }));
    }
    var sideX = side.map(function (it) { return { pts: [[hbmW / 2, it.pts[0][1], -hbmD / 2], [hbmW / 2, it.pts[0][1], hbmD / 2]], lw: 0.35, alpha: 0.75 }; });
    var sideNX = side.map(function (it) { return { pts: [[-hbmW / 2, it.pts[0][1], -hbmD / 2], [-hbmW / 2, it.pts[0][1], hbmD / 2]], lw: 0.35, alpha: 0.75 }; });
    var sideNZ = side.map(function (it) { return { pts: [[-hbmW / 2, it.pts[0][1], -hbmD / 2], [hbmW / 2, it.pts[0][1], -hbmD / 2]], lw: 0.35, alpha: 0.75 }; });
    m.box({ c: [h[0], yK + hbmH / 2, h[1]], s: [hbmW, hbmH, hbmD], fmat: { px: { d: 0.3, real: 'mould' }, nx: { d: 0.3, real: 'mould' }, pz: { d: 0.3, real: 'mould' }, nz: { d: 0.3, real: 'mould' } }, decals: { pz: side, px: sideX, nx: sideNX, nz: sideNZ, py: [D.rect(-hbmW / 2 + 1.2, -hbmD / 2 + 1.2, hbmW / 2 - 1.2, hbmD / 2 - 1.2, hbmH / 2, { lw: 0.4, alpha: 0.6 })] } }, 'steel');
  });
  m.tag(null);
  m.anchor(1, 'Logic dies', [-dieX - dieW * 0.3, yK + dieH, -dieD * 0.2]); // on the left: a leader to the right would cross the far row of memory
  m.anchor(2, 'HBM stacks', [hbmX[3], yK + hbmH, -hbmZ]); // the far row's last, the nearest to the label
  // guides between the layers: the chips' corners down to their seats, the interposer's down to its seat
  [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
    m.guide([[c[0] * (dieX + dieW / 2), y0 + ipH, c[1] * dieD / 2, pI.idx], [c[0] * (dieX + dieW / 2), yK, c[1] * dieD / 2, pK.idx]], { alpha: 0.9 });
    m.guide([[c[0] * ipW / 2, subH, c[1] * ipD / 2, pS.idx], [c[0] * ipW / 2, y0, c[1] * ipD / 2, pI.idx]], { alpha: 0.9 });
  });
  // and each bridge's two front corners down to its pocket
  BR.forEach(function (b) { [[-1, 1], [1, 1]].forEach(function (c) { var bx2 = b[0] + c[0] * b[2] / 2, bz2 = b[1] + c[1] * b[3] / 2; m.guide([[bx2, y0 + ipH, bz2, pI.idx], [bx2, y0 + ipH - 1.2, bz2, pB.idx]], { alpha: 0.9 }); }); });
  m.guide([[0, -6, 0, pS.idx], [0, yK + 12, 0, pK.idx]], { style: 'axis', alpha: 0.9 });
  return {
    elev: PLATE.ISO.elev, yaw: PLATE.ISO.yaw, sortAxis: [0, 1, 0], thumbX: 0.75,
    calloutOpts: { 1: { tag: 'logic', side: 'l' }, 2: { tag: 'hbm', side: 'r' }, 3: { tag: 'ip', side: 'r' }, 4: { side: 'l' }, 5: { tag: 'bridge', side: 'l' } },
    accent: [111, 139, 166], accentDark: [195, 211, 226], accent2: [176, 102, 44], accent2Dark: [224, 154, 92]
  };
});
