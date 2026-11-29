/* The history strip at the head of Export Controls (build/ec-strip.js writes it, src/modules/ec-strip.css sets it), on the
   interactive board and on /export-controls/. From 760 px the list is drawn as a line from 1 January
   2018 to the reader's today: each rule a dot on its true date, its label on the lowest tier where it covers no other label and
   no leader, wrapped narrower when that saves a tier, and the latest rule's dot ending the line with its name after it. Under
   760 px the list stays upright and nothing here runs. The strip is laid out again whenever its width changes, which includes
   the moment its view is first shown.
   Both pages inline this file right after the strip's markup (build/build.js, build/modules/reference-pages.js), and it draws
   the strip where it stands, before the page first paints (28 Nov 2026). Until then the list painted first and the line took
   its place when the scripts had come, half a second later on the board, and everything under it jumped up by 100 to 310 px
   (the line stands 148 to 304 px tall by width, so no height could be kept for it in CSS). The app's bundle no longer
   carries the file. If the drawing throws, the list stays. */
(function () {
  'use strict';
  var NARROW = 760, GAP = 14, BASE = 16, TG = 10, AXIS = 30, R = 5, LM = 3, BUDGET = 60000; // LM: a leader's clearance from a label, so rules weeks apart can each have one
  var KEY = 'cp-strip'; // the labels' measures in the site's face, kept on the reader's device (measures)
  var SLACK = 18; // one line of a label: what the tiers may rise into the strip's top margin (30 px and more) when the strip keeps its height (layout)
  var q = function (s, r) { return (r || document).querySelector(s); }, qa = function (s, r) { return [].slice.call((r || document).querySelectorAll(s)); };
  var day = function (iso) { var p = String(iso || '').split('-').map(Number); return p.length === 3 && p[0] ? new Date(p[0], p[1] - 1, p[2]) : null; };
  var today = function () { var t = new Date(); return new Date(t.getFullYear(), t.getMonth(), t.getDate()); };

  // back to the upright list
  function clear(fig) {
    var ol = q('.ec-strip', fig), axis = q('.ec-axis', fig);
    if (ol) ol.style.height = ''; if (axis) axis.innerHTML = ''; fig.classList.remove('is-drawn');
    qa('.ec-dot, .ec-lead, .ec-lab', fig).forEach(function (el) { el.removeAttribute('style'); });
  }

  // A scrollbar that takes room from the page (Windows, a Mac with a mouse) comes once the page has outgrown the window, which
  // is after the strip's first drawing, and it narrows the strip by its own width. So while the page loads the strip is drawn
  // for the width it will have then, and stays as drawn when the scrollbar comes (0 where scrollbars float over the page)
  function bar() {
    var h = document.documentElement;
    if (document.readyState === 'complete' || window.innerWidth > h.clientWidth || !document.body) return 0;
    var d = document.createElement('div'); d.style.cssText = 'position:absolute;top:-200px;width:100px;height:100px;overflow:scroll;visibility:hidden';
    document.body.appendChild(d); var w = d.offsetWidth - d.clientWidth; document.body.removeChild(d); return w;
  }

  // The labels' measures, [width, height] for each as it stands and then for each narrower width that costs it a line (the
  // search may wrap a label narrower to save a tier; the latest rule's label is never wrapped). They are taken in the face the
  // labels are set in, and the site's face is not in when the strip is first drawn, even on a return visit, when it comes
  // from the browser's cache some milliseconds later. So the measures taken in the site's face are kept (localStorage), and
  // while that face is on its way (fig._ecs is set once it has come or failed) the strip is drawn from them: the first paint
  // is then the final drawing. On a first visit nothing is kept yet, and the strip is drawn for the fallback face and again
  // when the site's face has come (wire)
  var face = function (fig) { var mt = q('.ec-mt', fig), cs = mt && window.getComputedStyle ? getComputedStyle(mt) : null; return cs ? cs.fontStyle + ' ' + cs.fontWeight + ' ' + cs.fontSize + ' ' + cs.fontFamily : ''; };
  function measures(fig, labs) {
    var F = document.fonts, font = face(fig), sig = [fig.textContent, font, window.devicePixelRatio || 1].join('|'), there = true, kept = null;
    try { there = !F || !F.check || F.check(font, fig.textContent); } catch (e) { }
    try { kept = JSON.parse(localStorage.getItem(KEY)); } catch (e) { }
    if (!kept || kept.sig !== sig || !kept.m || kept.m.length !== labs.length || !kept.m.every(function (o) { return o && o[0] && o[0][0] > 0 && o[0][1] > 0; })) kept = null;
    if (!there && kept && !fig._ecs) return kept.m;
    var m = labs.map(function (lab, i) {
      var r = lab.getBoundingClientRect(), w0 = Math.ceil(r.width) + 1, opts = [[w0, Math.ceil(r.height)]];
      if (i < labs.length - 1) [0.66, 0.5].forEach(function (f) {
        var w = Math.max(92, Math.round(w0 * f)); if (w >= opts[opts.length - 1][0] - 8) return;
        lab.style.width = w + 'px'; var h = Math.ceil(lab.getBoundingClientRect().height); lab.style.width = '';
        if (h > opts[opts.length - 1][1]) opts.push([w, h]);
      });
      return opts;
    });
    if (there && !(kept && JSON.stringify(kept.m) === JSON.stringify(m))) try { localStorage.setItem(KEY, JSON.stringify({ sig: sig, m: m })); } catch (e) { }
    return m;
  }

  // keep: the height the strip has on screen, which it keeps while the window keeps its width (see wire)
  function layout(fig, keep) {
    var ol = q('.ec-strip', fig), axis = q('.ec-axis', fig);
    if (!ol || !axis) return;
    var lis = qa('.ec-m', ol);
    clear(fig);
    if (!ol.offsetParent || !lis.length || (document.documentElement.clientWidth || window.innerWidth) < NARROW) return;
    fig.classList.add('is-drawn');
    var W = ol.clientWidth - bar(), t0 = day('2018-01-01'), lastLi = lis[lis.length - 1], last = day(lastLi.getAttribute('data-date'));
    var labs = lis.map(function (li) { return q('.ec-lab', li); }), M = measures(fig, labs);
    var latLab = labs[labs.length - 1], latW = M[M.length - 1][0][0], latH = M[M.length - 1][0][1];
    var t1 = Math.max(today(), last), span = t1 - t0, END = W - latW - 14;
    var X = function (d) { return R + (d - t0) / span * (END - R); };
    // each label may wrap narrower, at the cost of a line
    var items = lis.slice(0, -1).map(function (li, i) {
      return { li: li, lab: labs[i], x: X(day(li.getAttribute('data-date'))), opts: M[i].map(function (o) { return { w: o[0], h: o[1] }; }) };
    });
    var placed = [], best = null, bestCost = Infinity, steps = 0;
    var ok = function (it, t, a, b) {
      if (a < 0 || b > W) return false;
      for (var i = 0; i < placed.length; i++) {
        var p = placed[i];
        if (p.t === t && a < p.b + GAP && b > p.a - GAP) return false;        // two labels on one tier
        if (p.t < t && it.x >= p.a - LM && it.x <= p.b + LM) return false;    // this leader through a lower label
        if (p.t > t && p.it.x >= a - LM && p.it.x <= b + LM) return false;    // this label over a higher leader
      }
      return true;
    };
    // fewest tiers first; then labels low (short leaders), on as few lines as fit, reading rightward from their mark
    var search = function (k, c, maxT) {
      if (c >= bestCost || ++steps > BUDGET) return;
      if (k === items.length) { best = placed.slice(); bestCost = c; return; }
      var it = items[k];
      for (var t = 0; t < maxT; t++) for (var o = 0; o < it.opts.length; o++) for (var j = 0; j < 2; j++) {
        var w = it.opts[o].w, a = j === 0 ? it.x - 1 : it.x - w + 1, b = a + w;
        if (!ok(it, t, a, b)) continue;
        placed.push({ it: it, t: t, a: a, b: b, w: w, h: it.opts[o].h, r: j === 1 });
        search(k + 1, c + t * 10 + o * 4 + j * 2, maxT);
        placed.pop();
      }
    };
    // The search takes 30 to 80 ms on a laptop, and since 28 Nov 2026 the first one runs before the page paints. Its answer
    // depends only on what was just measured, so the last answer is kept with those measures and used again when they are
    // the same: when the view is shown again, and when a face arrives that the labels are not set in
    var key = [W, latW, latH].concat(items.map(function (it) { return it.x.toFixed(2) + ':' + it.opts.map(function (o) { return o.w + 'x' + o.h; }).join('/'); })).join('|');
    if (fig._eck === key) best = fig._ecb && fig._ecb.map(function (p, i) { return { it: items[i], t: p.t, a: p.a, b: p.b, w: p.w, h: p.h, r: p.r }; });
    else {
      for (var maxT = 1; maxT <= 6 && !best; maxT++) { placed = []; bestCost = Infinity; steps = 0; search(0, 0, maxT); }
      fig._eck = key; fig._ecb = best; // in the items' order, as the search places them
    }
    fig._ecn = !best;
    if (!best) { clear(fig); return; } // no clean layout at this width: the list stays upright
    var nT = 0, tierH = [];
    best.forEach(function (p) { nT = Math.max(nT, p.t + 1); tierH[p.t] = Math.max(tierH[p.t] || 0, p.h); });
    var bottom = [], acc = BASE;
    for (var t = 0; t < nT; t++) { bottom[t] = acc; acc += tierH[t] + TG; }
    // The line stays where it is on screen if the labels now need less room over it, or one line more (a label has gone onto
    // a second line in the face that has just come): the tiers then rise that one line into the margin over the strip
    var need = Math.max(acc - TG + 2, latH), held = (keep || 0) - AXIS, axisY = keep && need - held <= SLACK ? held : need;
    ol.style.height = (axisY + AXIS) + 'px';
    best.forEach(function (p) {
      var it = p.it, labTop = axisY - bottom[p.t] - p.h;
      it.lab.style.cssText = 'left:' + p.a + 'px;top:' + labTop + 'px;width:' + p.w + 'px;text-align:' + (p.r ? 'right' : 'left');
      q('.ec-lead', it.li).style.cssText = 'left:' + (it.x - 0.5) + 'px;top:' + (labTop + p.h + 3) + 'px;height:' + Math.max(0, axisY - (labTop + p.h + 3) - R) + 'px';
      q('.ec-dot', it.li).style.cssText = 'left:' + it.x + 'px;top:' + axisY + 'px';
    });
    var lx = X(last);
    latLab.style.cssText = 'left:' + (lx + 12) + 'px;top:' + (axisY - latH / 2 - 1) + 'px;width:' + latW + 'px';
    q('.ec-lead', lastLi).style.cssText = 'display:none';
    q('.ec-dot', lastLi).style.cssText = 'left:' + lx + 'px;top:' + axisY + 'px';
    // the line to the latest rule, and its years at 1 January
    var h = '<i class="ec-ax-line" style="top:' + axisY + 'px;width:' + lx + 'px"></i>';
    for (var y = 2018; y <= new Date(t1).getFullYear(); y++) {
      var x = X(new Date(y, 0, 1));
      h += '<i class="ec-ax-tick" style="left:' + x + 'px;top:' + axisY + 'px"></i><span class="ec-ax-y" style="left:' + x + 'px;top:' + (axisY + 8) + 'px">' + y + '</span>';
    }
    axis.innerHTML = h;
  }

  function wire(fig) {
    if (fig._ecw) return; fig._ecw = true;
    var w0 = -1, iw = -1;
    // Laid out again while the window keeps its width (a face has arrived, or the scrollbar), the strip keeps the height it
    // has on screen whenever it can (layout), so nothing under it moves, and a strip that found no clean layout stays the list
    // (at the few widths where the labels fit in the site's face and not in the fallback). A new window width starts afresh
    var redo = function () {
      var same = window.innerWidth === iw, ol = q('.ec-strip', fig), keep = ol && same && fig.classList.contains('is-drawn') ? ol.offsetHeight : 0;
      iw = window.innerWidth; w0 = fig.clientWidth;
      if (same && fig._ecn) return;
      try { layout(fig, keep); } catch (e) { clear(fig); if (window.console) console.warn('history strip not drawn', e); }
    };
    var run = fig._ecrun = function () { if (fig.clientWidth !== w0) redo(); };
    if (window.ResizeObserver) new ResizeObserver(function () { window.requestAnimationFrame(run); }).observe(fig);
    else window.addEventListener('resize', function () { clearTimeout(fig._ect); fig._ect = setTimeout(run, 120); }, { passive: true });
    run();
    // The labels are measured, so the strip is laid out again when their face has come: asked for by name, so that a face
    // already in the browser's cache is in before the first paint, without waiting for the page's other faces, and again
    // whenever any face arrives (on a first visit the faces come after the first paint)
    var F = document.fonts, came = function () { fig._ecs = true; redo(); };
    try { F.load(face(fig), fig.textContent).then(came, came); } catch (e) { fig._ecs = true; }
    if (F && F.addEventListener) F.addEventListener('loadingdone', redo);
  }
  var start = function () { qa('figure.ec-a').forEach(wire); };
  // the board's router calls this as it shows the view (src/app.js Router.route), so the strip is drawn in the frame the view
  // appears in, and not one frame later when the resize observer has reported
  window.CP_STRIP = function () { qa('figure.ec-a').forEach(function (fig) { if (fig._ecrun) fig._ecrun(); }); };
  start(); // at once: the strip stands before this script
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
})();
