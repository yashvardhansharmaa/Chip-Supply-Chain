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
