/* The China page, version 2: what follows the reader and what opens. The page is complete without this file. */
(function () {
  'use strict';
  var D = document, W = window, H = D.documentElement, X = W.CXDATA, calm = W.matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search);
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); }, cl = function (v, a, b) { return Math.max(a, Math.min(b, v)); };
  var esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;'); }, phone = function () { return W.innerWidth < 720; };

  /* ---------- the site's own menu ---------- */
  var tabs = $('.masthead .tabs'); if (tabs) { var cur = $('[aria-current="page"]', tabs), end = function () { tabs.setAttribute('data-end', tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 2 ? '1' : '0'); }; if (cur && tabs.scrollWidth > tabs.clientWidth + 2) tabs.scrollLeft = cur.offsetLeft - tabs.clientWidth / 2; end(); tabs.addEventListener('scroll', end, { passive: true }); }

  /* ---------- sources and meanings open where they are clicked ---------- */
  var tip = $('#tip'), from = null;
  function shut(back) { if (!from) return; from.setAttribute('aria-expanded', 'false'); if (back && from.focus) from.focus(); from = null; tip.hidden = true; }
  function place() { var r = from.getBoundingClientRect(), h = tip.offsetHeight, y = r.bottom + 8; if (y + h > W.innerHeight - 10) y = Math.max(8, r.top - h - 8); tip.style.top = y + 'px'; return r; }
  function show(a, html, label) {
    if (from === a) return shut(); shut(); from = a; a.setAttribute('aria-expanded', 'true'); tip.setAttribute('aria-label', label); tip.innerHTML = html; tip.hidden = false;
    var r = place(), w = tip.offsetWidth, vw = H.clientWidth; tip.style.left = cl(r.left - 18, 12, Math.max(12, vw - w - 12)) + 'px'; var l = $('a', tip); if (l) l.focus({ preventScroll: true });
  }
  function srcHtml(i) {
    var s = X.src[i], d = X.docs[s[0]], u = s[1] || d[3], meta = [d[2], s[2], d[5] ? 'in Chinese' : ''].filter(Boolean).join(', ');
    return '<b>' + esc(d[1]) + '</b><p>' + esc(d[0]) + '<br>' + esc(meta) + (s[3] ? '<br>' + esc(s[3]) : '') + '</p>' + (u.length > 1 ? u.map(function (q, k) { return '<a href="' + esc(q) + '" target="_blank" rel="noopener">' + esc(d[4] ? d[4][k] : 'Open') + '</a>'; }).join(' ') : '<a href="' + esc(u[0]) + '" target="_blank" rel="noopener">Open the source</a>');
  }
  var MO = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'], nf = function (v) { return String(Math.round(v)).replace(/\B(?=(\d{3})+$)/g, ','); };
  var CUR = { EUR: 'euros', USD: 'dollars', JPY: 'yen', TWD: 'Taiwan dollars', KRW: 'won' };
  function barHtml(i) { var b = X.bars[i], p = b[1].split('-'); return '<b>' + esc(b[0]) + ', year to ' + MO[p[1] - 1] + ' ' + p[0] + '</b><p>' + b[2] + ' percent' + (b[3] != null && b[4] ? ', ' + nf(b[3]) + ' of ' + nf(b[4]) + ' ' + b[5].split(' ')[1] + ' ' + (CUR[b[5].slice(0, 3)] || b[5].slice(0, 3)) : '') + '<br>' + esc(b[6]) + '</p>' + (b[8] ? '<p>' + esc(b[8]) + '</p>' : '') + '<a href="' + esc(b[7]) + '" target="_blank" rel="noopener">Open the filing</a>'; }
  function glHtml(k) { var g = X.gl[k]; return '<b>' + esc(g[0].charAt(0).toUpperCase() + g[0].slice(1)) + '</b><p>' + esc(g[1]) + '</p><a href="' + esc(g[2]) + '">In the glossary</a>'; }
  D.addEventListener('click', function (e) {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return; var a = e.target.closest ? e.target.closest('a[data-s], a[data-g], a[data-b]') : null;
    if (a) { e.preventDefault(); return a.dataset.s != null ? show(a, srcHtml(+a.dataset.s), 'Source') : a.dataset.g ? show(a, glHtml(a.dataset.g), 'Meaning') : show(a, barHtml(+a.dataset.b), 'Filing'); }
    var c = e.target.closest ? e.target.closest('.copy') : null; if (c) copy(c);
    if (from && !tip.contains(e.target)) shut();
  });
  // figure 5 stands still in a theme until every view of both chips is there: with some missing, the lines would turn and the picture would not
  ['pointerdown', 'keydown'].forEach(function (n) { D.addEventListener(n, function (e) { var f = e.target.closest && e.target.closest('.as'); if (f && (f.getAttribute('data-turns') || '').indexOf(document.documentElement.getAttribute('data-theme') === 'dark' ? 'd' : 'l') < 0) e.stopPropagation(); }, true); });
  // a tap on the sign turns both chips, there and back. The turning itself is ascends.js, which listens to the arrow keys
  (function () { var b = $('.tw-h'), f = $('.as'), way = 0; if (!b) return; ['pointerdown', 'keydown'].forEach(function (n) { b.addEventListener(n, function (e) { if (n === 'pointerdown' || e.key === 'Enter' || e.key === ' ') e.stopPropagation(); }); }); b.addEventListener('click', function () { var k = ['ArrowRight', 'ArrowLeft', 'ArrowLeft', 'ArrowRight'][way], n = 10; way = (way + 1) % 4; while (n--) f.dispatchEvent(new KeyboardEvent('keydown', { key: k })); }); })();
  function copy(b) { // the figure's sentence, its source, and where it stands
    var f = b.closest('figure'), t = X.copy[+b.dataset.copy] + '\nChip Supply Chain, ' + location.origin + location.pathname + '#' + f.id, done = function () { b.textContent = 'Copied'; b.classList.add('done'); setTimeout(function () { b.textContent = 'Copy'; b.classList.remove('done'); }, 2600); };
    var old = function () { var x = D.createElement('textarea'); x.value = t; x.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(x); x.select(); try { D.execCommand('copy'); done(); } catch (e) { } x.remove(); b.focus(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(done, old); else old();
  }

  /* ---------- one bar: where the reader is, and the list ---------- */
  var op = $('.cxo'), bar = $('.bar'), bb = $('.bar-b'), bl = $('.bar-l'), bh = $('.bar-h'), secs = $$('.s'), links = $$('.bar-l a');
  function menu(o) { bl.hidden = !o; bb.setAttribute('aria-expanded', o ? 'true' : 'false'); }
  bb.addEventListener('click', function (e) { e.stopPropagation(); menu(bl.hidden); });
  D.addEventListener('click', function (e) { if (!bl.hidden && (!bar.contains(e.target) || e.target.closest('.bar-l a'))) menu(false); });
  D.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; shut(true); if (!bl.hidden) { menu(false); bb.focus(); } });
  function where() {
    var c = secs[0]; secs.forEach(function (s) { if (s.getBoundingClientRect().top < W.innerHeight * 0.4) c = s; }); if (bh.textContent !== c.dataset.name) bh.textContent = c.dataset.name;
    links.forEach(function (a) { if (a.getAttribute('href') === '#' + c.id) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
    if (from) { var r = from.getBoundingClientRect(); if (r.bottom < 0 || r.top > W.innerHeight) shut(); else place(); }
  }
  // on a phone the site's menu steps aside on the way down. It is back on the way up, and after every jump
  var lastY = W.scrollY, hold = 0;
  function mast() {
    var y = W.scrollY, past = y > op.offsetTop + op.offsetHeight - W.innerHeight * 0.6; if (!phone()) { H.classList.remove('away', 'shown'); return; }
    if (!past || Date.now() < hold || y < lastY - 6) { H.classList.remove('away'); H.classList.add('shown'); } else if (y > lastY + 6) { H.classList.add('away'); H.classList.remove('shown'); }
    if (Math.abs(y - lastY) > 6) lastY = y;
  }
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href^="#"]'); if (a && a.dataset.s == null) hold = Date.now() + 1400; }, true); W.addEventListener('popstate', function () { hold = Date.now() + 1400; });
  var tick = 0, on = function () { if (!tick) tick = requestAnimationFrame(function () { tick = 0; mast(); where(); }); };
  W.addEventListener('scroll', on, { passive: true }); W.addEventListener('resize', on); mast(); where();

  // an address inside a closed detail opens it, and an opened detail has the page's address. A detail lands with its link on top, a firm where site.css puts it, any other
  // place inside a detail in the middle of the screen, and stays there while the page settles, until the reader moves. One of the 24 firms (#ex-asml) is also marked for a moment, and takes the focus if a link on
  // this page led there. A firm that is not among them opens the 24
  var moved = 0, flash = 0; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (n) { W.addEventListener(n, function () { moved++; }, { passive: true, capture: true }); });
  function open(id, here) {
    var t = id && (D.getElementById(id) || (/^ex-/.test(id) && D.getElementById('all-24-firms'))); if (!t) return; for (var q = t; q; q = q.parentElement) if (q.tagName === 'DETAILS') q.open = true; if (!t.closest('details')) return;
    var m = moved, go = function () { if (m === moved) t.scrollIntoView({ block: t.matches('details, .sh') ? 'start' : 'center', behavior: 'instant' }); };
    go(); setTimeout(go, 0); if (!here) { if (D.readyState !== 'complete') W.addEventListener('load', function () { setTimeout(go, 60); }, { once: true }); if (D.fonts && D.fonts.ready) D.fonts.ready.then(go); }
    if (!t.classList.contains('sh')) return; if (here) t.focus({ preventScroll: true }); if (calm) return;
    var mark = function () { $$('.sh.mark').forEach(function (e) { e.classList.remove('mark'); }); clearTimeout(flash); setTimeout(function () { t.classList.add('mark'); flash = setTimeout(function () { t.classList.remove('mark'); }, 2000); }, 250); }; if (D.readyState === 'complete') mark(); else W.addEventListener('load', mark, { once: true });
  }
  W.addEventListener('hashchange', function () { open(location.hash.slice(1), true); }); if (location.hash) open(location.hash.slice(1));
  $$('details[id]').forEach(function (d) { $('summary', d).addEventListener('click', function () { setTimeout(function () { try { history.replaceState(history.state, '', d.open ? '#' + d.id : location.pathname + location.search); } catch (e) { } }, 0); }); });

  // the words under each chip can be read and marked. Only the picture turns
  $$('.tw-w, .tw .fig-n, .tw .under').forEach(function (e) { ['pointerdown'].forEach(function (k) { e.addEventListener(k, function (q) { q.stopPropagation(); }); }); });

  /* ---------- 6. both chips write the same text, once, as the reader arrives ---------- */
  (function () { var w = $('.wr'); if (!w || calm || !W.IntersectionObserver || w.getBoundingClientRect().top < W.innerHeight) return; w.classList.add('wait'); var o = new IntersectionObserver(function (es) { if (!es.some(function (q) { return q.isIntersecting; }) || W.CXhold) return; o.disconnect(); w.classList.remove('wait'); w.classList.add('go'); }, { threshold: phone() ? 0.35 : 0.6 }); o.observe(w); })();

  /* ---------- 1. the gap: the handle stays under the hand, and the red length springs from one US model to the next ---------- */
  (function () {
    var f = $('.gap'); if (!f) return; var S = X.gap, w = $('.gap-w', f), h = $('.gap-h', f), i = $('.gap-i', f), num = $('.gap-m', f), say = $('.gap-s', f), far = $('.gap-f', f), line = $('.gap-b', f), v = $('.gap-v', f), c = $('.gap-c', f), v1 = $('.gap-w1', f), d0 = $('.gap-d0', f), d1 = $('.gap-d1', f), names = $$('.gap-y span', f), pw = 0, K = ['x', 'e', 'y', 'h'], nm = $('.gap-n.cn', f), nx = 0, nw = 0, size = function () { var b = $('.gap-p', f).clientWidth; nx = nm.offsetLeft / b * 1000; nw = nm.offsetWidth / b * 1000; pw = b; names.forEach(function (q) { q.classList.remove('offp'); q._w = q.offsetWidth; q._x = q.classList.contains('first') ? q.offsetLeft + q._w / 2 : parseFloat(q.style.left) / 100 * b; }); wide(); if (at) dates(); }; W.addEventListener('resize', size); if (D.fonts && D.fonts.ready) D.fonts.ready.then(size);
    var now = +i.value, at = { x: S[now].x, e: S[now].e, y: S[now].y, h: S[now].x }, vel = { x: 0, e: 0, y: 0, h: 0 }, to = { x: at.x, e: at.e, y: at.y, h: at.h }, raf = 0, drag = false, last = 0;
    // the two dates of the pair stand under the ends of the bar, side by side where the bar is short, and the scale makes room for them
    function wide() { d0._w = d0.offsetWidth; d1._w = d1.offsetWidth; }
    function dates() {
      var a = at.x / 1000 * pw, b = at.e / 1000 * pw, p = (d0._w + d1._w) / 2 + 12, s = Math.max(0, p - (b - a)) / 2, m = pw < 700 ? 10 : 0; a -= s; b += s;
      var l = m + d0._w / 2 - a, r = b - (pw - m - d1._w / 2); if (l > 0) { a += l; b = Math.max(b, a + p); } if (r > 0) { b -= r; a = Math.min(a, b - p); }
      d0.style.left = a + 'px'; d1.style.left = b + 'px'; names.forEach(function (q) { var h = q._w / 2 + 9; q.classList.toggle('off', Math.abs(q._x - a) < h + d0._w / 2 || Math.abs(q._x - b) < h + d1._w / 2); });
    }
    size();
    function draw() { v1.setAttribute('d', 'M' + at.e + ' ' + at.y + 'V1000'); dates(); line.setAttribute('d', 'M' + at.x + ' ' + at.y + 'H' + at.e); v.setAttribute('d', 'M' + at.x + ' ' + at.y + 'V1000'); c.setAttribute('x', at.x); c.setAttribute('width', Math.max(0, at.e - at.x)); c.setAttribute('y', at.y); c.setAttribute('height', 1000 - at.y); h.style.left = at.h / 10 + '%'; nm.classList.toggle('off', at.x > nx - 8 && at.x < nx + nw + 8); }
    function step(t) { // a spring, a little under its critical damping. The handle under a finger has none
      raf = 0; var dt = Math.min(0.032, (t - (last || t - 16)) / 1000), rest = true; last = t;
      K.forEach(function (k) { if (k === 'h' && drag) { at.h = to.h; vel.h = 0; return; } var n = 3, s = dt / n; while (n--) { vel[k] += (420 * (to[k] - at[k]) - 36 * vel[k]) * s; at[k] += vel[k] * s; } if (Math.abs(to[k] - at[k]) > 0.15 || Math.abs(vel[k]) > 2) rest = false; else { at[k] = to[k]; vel[k] = 0; } });
      draw(); if (!rest) go(); else last = 0;
    }
    function go() { if (calm) { K.forEach(function (k) { at[k] = to[k]; }); draw(); return; } if (!raf) raf = requestAnimationFrame(step); }
    function digit(m, up) {
      var o = num.lastElementChild; if (+o.textContent === m) return; $$('.out', num).forEach(function (q) { q.remove(); }); if (calm || !o.animate) { o.textContent = m; return; }
      var n = D.createElement('span'); n.textContent = m; o.className = 'out'; num.appendChild(n);
      n.animate([{ transform: 'translateY(' + (up ? 70 : -70) + '%)', opacity: 0 }, { transform: 'none', opacity: 1 }], { duration: 230, easing: 'cubic-bezier(.22,1,.36,1)' }); o.animate([{ transform: 'none', opacity: 1 }, { transform: 'translateY(' + (up ? -70 : 70) + '%)', opacity: 0 }], { duration: 160, easing: 'ease-out', fill: 'forwards' }).onfinish = function () { o.remove(); };
    }
    function pick(k) {
      if (k !== now) { digit(S[k].m, S[k].m > S[now].m); now = k; say.textContent = S[k].say; d0.textContent = S[k].a; d1.textContent = S[k].b; wide(); far.hidden = !!S[k].z; i.value = k; i.setAttribute('aria-valuetext', 'About ' + S[k].m + ' months' + (S[k].z ? '. ' : ' so far. ') + S[k].say + ' ' + S[k].a + ' to ' + S[k].b + '.'); if (drag && navigator.vibrate) navigator.vibrate(6); }
      to.x = S[k].x; to.e = S[k].e; to.y = S[k].y; if (!drag) to.h = S[k].x; go();
    }
    function near(x) { var k = 0, d = 1e9; S.forEach(function (s, j) { var q = Math.abs(s.x - x); if (q < d) { d = q; k = j; } }); return k; }
    var X0 = S[0].x, X1 = S[S.length - 1].x, off = 0, start = null;
    function pos(e) { var b = $('.gap-p', f).getBoundingClientRect(); return (e.clientX - b.left) / b.width * 1000; }
    function begin(e, x) { drag = true; w.classList.add('on-drag'); try { w.setPointerCapture(e.pointerId); } catch (q) { } to.h = cl(x + off, X0, X1); pick(near(to.h)); }
    w.addEventListener('pointerdown', function (e) { if (e.button) return; var x = pos(e), g = h.getBoundingClientRect(), held = Math.abs(e.clientX - (g.left + g.width / 2)) < 34; off = held ? at.h - x : 0; start = { x: e.clientX, y: e.clientY }; if (e.pointerType === 'mouse') begin(e, x); });
    w.addEventListener('pointermove', function (e) { if (!start) return; if (!drag) { var dx = Math.abs(e.clientX - start.x); if (dx > 5 && dx > Math.abs(e.clientY - start.y)) begin(e, pos(e)); return; } to.h = cl(pos(e) + off, X0, X1); pick(near(to.h)); });
    var up = function (e) { if (!start) return; var tapped = !drag && e.type === 'pointerup'; start = null; drag = false; w.classList.remove('on-drag'); pick(tapped ? near(pos(e)) : now); }; w.addEventListener('pointerup', up); w.addEventListener('pointercancel', up);
    i.addEventListener('input', function () { pick(+i.value); });
    f._set = pick;
  })();
})();
