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
