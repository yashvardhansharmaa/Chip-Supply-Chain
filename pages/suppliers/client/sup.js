/* Suppliers: which screen shows (its address is after the #), what a pick changes, the search box, the sources, the copy button */
(function () {
  'use strict';
  var D = document, TITLE = D.title, W = window, V = W.SUPVIEW(W.SUPDATA), $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var miss = function () { }, still = W.matchMedia('(prefers-reduced-motion: reduce)').matches, seen = {}, last = null, box = $('#an'), rest = $('#rest'), SCR = { home: $('#v-home'), an: $('#v-an'), few: $('#v-few'), where: $('#v-where'), list: $('#v-list') };
  var pop = D.createElement('div'); pop.className = 'pop'; pop.hidden = true; pop.tabIndex = -1; pop.setAttribute('role', 'dialog'); pop.setAttribute('aria-label', 'Source'); $('main').appendChild(pop);
  if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  var bar = function () { return $('.masthead').getBoundingClientRect().height + 16; }, to = function (el, smooth) { W.scrollTo({ top: el.getBoundingClientRect().top + W.scrollY - bar(), behavior: still || !smooth ? 'auto' : 'smooth' }); };
  function pick(n) { $$('.sx, .pn', box).forEach(function (e) { e.classList.toggle('on', +e.getAttribute('data-n') === n); }); $$('.l button[data-n]', box).forEach(function (b) { var on = +b.getAttribute('data-n') === n; b.setAttribute('aria-pressed', String(on)); b.closest('li').classList.toggle('on', on); }); }
  // what the reader opened on a screen, so that Back finds it open
  var opened = {}, keep = function () { var h = location.hash; return opened[h] = opened[h] || { g: {} }; };
  function group(b, on) { var u = D.getElementById(b.getAttribute('aria-controls')); u.hidden = !on; b.closest('.gp').classList.toggle('op', on); b.setAttribute('aria-expanded', String(on)); keep().g[u.id] = on; }
  function parts(go) { var li = $$('.pm li[hidden]', box), m = $('.pm .more', box); li.forEach(function (e) { e.hidden = false; }); if (m) m.hidden = true; if (go && li[0]) $('a', li[0]).focus({ preventScroll: true }); }
  function show(first, back) {
    var hash = location.hash.slice(1), st = V.state(hash), r, lost = hash && !st.k && !/^main$/.test(hash) ? decodeURIComponent(hash).replace(/[\/-]+/g, ' ') : '';
    if (lost) { var near = V.search(lost)[0]; if (near && near.s >= 82) { history.replaceState(history.state, '', '#' + near.to); return show(first, back); } } // #disco finds Disco Corporation
    pop.hidden = true; if (last && last.hash !== hash) seen[last.hash] = last.y === undefined ? W.scrollY : last.y;
    var scr = !st.k ? 'home' : /^(few|where|list)$/.test(st.k) ? st.k : 'an', id = (st.slug || st.at || st.k) + (st.all ? '/all' : ''), same = last && last.id === id && scr === 'an' && last.scr === 'an';
    if (scr === 'an' && !(same && last.all === st.all)) { r = V.render(st); if (!r) scr = 'home'; else { box.innerHTML = r.html; rest.innerHTML = r.rest; rest.hidden = !r.rest; } } else if (scr === 'an') pick(st.n || 0);
    Object.keys(SCR).forEach(function (k) { SCR[k].hidden = k !== scr; }); D.documentElement.classList.remove('su-in');
    var h1 = $('h1', SCR[scr]); D.title = scr === 'home' ? TITLE : h1.textContent + ' · Suppliers · Chip Supply Chain'; last = { hash: hash, id: id, all: st.all, scr: scr };
    if (scr !== 'home') way(scr, st);
    miss(lost); // or an empty search box
    if (back && opened[location.hash]) { $$('.gb', box).forEach(function (b) { if (opened[location.hash].g[b.getAttribute('aria-controls')]) group(b, true); }); if (opened[location.hash].all && $('.ab', box)) { $$('.sell li[hidden], .by li[hidden]', box).forEach(function (e) { e.hidden = false; }); $('.ab', box).parentNode.hidden = true; } if (opened[location.hash].pm) parts(); }
    if (back) { var was = left[hash] && links(left[hash][0], scr)[Math.max(0, left[hash][1])]; (was || h1).focus({ preventScroll: true }); W.scrollTo(0, seen[hash] || 0); }
    else if (st.all && st.k === 'f') { var t = $('.pm', box) || $('.l', box); to(t, !first); var f = $('h2', t); if (f) { f.setAttribute('tabindex', '-1'); f.focus({ preventScroll: true }); } }
    else if (!first && !same) { W.scrollTo(0, 0); h1.focus({ preventScroll: true }); }
  }
  /* the link back names the screen the reader came from, and goes there, to the same place. The history entry holds that address, so a
     reload keeps it. A full list goes back to its own screen. Someone who opened the address directly goes to the first screen */
  var up = null, from = function () { var s = history.state; return s && typeof s.from === 'string' ? s.from : null; };
  function way(scr, st) { var f = from(), own = st.all && /^[cp]$/.test(st.k) ? st.slug : null; up = own !== null ? { to: own, back: f === own || f !== null && f.split('/')[0] === own && !/\/all$/.test(f) } : { to: f || '', back: f !== null }; var a = $('.back a', SCR[scr]); if (a) { a.textContent = V.title(up.back && f !== null ? f : up.to); a.setAttribute('href', '#' + (up.back && f !== null ? f : up.to)); } }
  // the browser's own Back and Forward return the reader to the place they left. A click on a link starts at the top
  var clicked = false, left = {}, y = 0, links = function (to, scr) { return $$('a[href="' + to + '"]', SCR[scr]).filter(function (e) { return e.getClientRects().length; }); }; W.addEventListener('scroll', function () { y = W.scrollY; }, { passive: true });
  D.addEventListener('click', function (e) { var a = e.target.closest && e.target.closest('a[href*="#"], [data-to]'); if (a && (a.getAttribute('data-to') || a.getAttribute('href').charAt(0) === '#')) { clicked = true; if (last) { last.y = W.scrollY; if (a.getAttribute('href') && !a.closest('.back')) left[last.hash] = [a.getAttribute('href'), links(a.getAttribute('href'), last.scr).indexOf(a)]; } setTimeout(function () { clicked = false; }, 60); } }, true);
  W.addEventListener('hashchange', function () { if (last && last.hash === location.hash.slice(1)) return; var b = !clicked; clicked = false; if (!b && last) history.replaceState({ from: last.hash }, ''); show(false, b); });
  W.addEventListener('popstate', function () { if (!location.hash && last && last.hash) show(false, true); });
  D.addEventListener('click', function (ev) {
    var t = ev.target, q = function (s) { return t.closest && t.closest(s); }, b;
    if ((b = q('.l button[data-n]'))) { var n = +b.getAttribute('data-n'), st = V.state(location.hash); pick(n); history.replaceState(history.state, '', '#' + st.slug + (n ? '/' + (n + 1) : '')); last.hash = location.hash.slice(1); last.id = st.slug; if (getComputedStyle($('.g', box)).display === 'flex' || $('.st', box).getBoundingClientRect().top < bar() - 16) { /* the sentence has scrolled away */ W.scrollTo({ top: 0, behavior: still ? 'auto' : 'smooth' }); $('h1', box).focus({ preventScroll: true }); } pop.hidden = true; return; }
    if ((b = q('.back a'))) { ev.preventDefault(); if (up && up.back) { clicked = false; history.back(); return; } if (up && up.to) { clicked = true; location.hash = '#' + up.to; return; } }
    if ((b = q('.back a, .masthead .tabs a[aria-current="page"]'))) { ev.preventDefault(); clicked = false; if (location.hash) { history.pushState(null, '', location.pathname + location.search); show(false, true); $('h1', SCR.home).focus({ preventScroll: true }); } return; }
    if ((b = q('.yb'))) { var w = D.getElementById(b.getAttribute('aria-controls')), op = w.hidden; w.hidden = !op; b.setAttribute('aria-expanded', String(op)); return; }
    if ((b = q('.gn'))) b = $('.gb', b.parentNode); if (b || (b = q('.gb'))) { group(b, b.getAttribute('aria-expanded') !== 'true'); return; }
    // a leading firm's other parts open in place. The link's address (#asml/all) opens the same screen with all of them
    if ((b = q('.pm .more a')) && !ev.metaKey && !ev.ctrlKey && !ev.shiftKey) { ev.preventDefault(); clicked = false; keep().pm = 1; parts(true); return; }
    if ((b = q('.ab'))) { keep().all = 1; var li = $$('.sell li[hidden], .by li[hidden]', box); li.forEach(function (e) { e.hidden = false; }); b.parentNode.remove(); if (li[0]) { li[0].tabIndex = -1; li[0].focus({ preventScroll: true }); } return; }
    if ((b = q('.az a'))) { ev.preventDefault(); clicked = false; var z = D.getElementById('z-' + b.getAttribute('data-z')); W.scrollTo(0, z.getBoundingClientRect().top + W.scrollY - bar() - $('.az').offsetHeight); var h = $('a', z); if (h) h.focus({ preventScroll: true }); return; }
    if ((b = q('.cp'))) { b._w = b._w || b.textContent; var tx = b.getAttribute('data-t'), txt = tx + (/\n$/.test(tx) ? '' : ' ') + location.href.replace(/\?[^#]*/, ''), done = function () { var l = b._l || (b._l = D.createElement('span')); l.className = 'cpd'; l.setAttribute('role', 'status'); l.textContent = txt.replace(/\s+/g, ' '); b.parentNode.appendChild(l); b.textContent = 'Copied'; clearTimeout(b._t); b._t = setTimeout(function () { b.textContent = b._w; l.remove(); }, 6000); }, old = function () { var a = D.createElement('textarea'); a.value = txt; a.style.cssText = 'position:fixed;opacity:0'; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); } catch (e) { } a.remove(); done(); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).then(done, old); else old(); return; }
    if ((b = q('.tm'))) { if (!pop.hidden && pop._of === b && pop._by === 'tap') pop.hidden = true; else tell(b); return; }
    if ((b = q('.sf-s'))) { if (!pop.hidden && pop._of === b && pop._by === 'tap') pop.hidden = true; else open(b); return; }
    if ((b = q('.src'))) { if (!pop.hidden && pop._of === b) pop.hidden = true; else open(b); return; }
    if (!pop.hidden && !pop.contains(t)) pop.hidden = true;
  });
  // the glossary's short meaning of a term, in place. It opens under the pointer, and under a tap or the keyboard
  var hov = 0, off = function () { clearTimeout(hov); hov = setTimeout(function () { if (pop._by === 'hover') pop.hidden = true; }, 220); };
  if (W.matchMedia('(hover: hover)').matches) {
    D.addEventListener('mouseover', function (ev) { var b = ev.target.closest && ev.target.closest('.tm, .sf-s'), in1 = pop.contains(ev.target); if (b) { clearTimeout(hov); if (pop.hidden || pop._of !== b) hov = setTimeout(function () { if (pop.hidden || pop._by === 'hover') (b.matches('.tm') ? tell : open)(b, 1); }, 90); } else if (in1) clearTimeout(hov); });
    D.addEventListener('mouseout', function (ev) { if (ev.target.closest && (ev.target.closest('.tm, .sf-s') || pop.contains(ev.target))) off(); });
  }
  function tell(b, over) { var g = W.SUPDATA.T[+b.getAttribute('data-g')], d = D.createElement('div'), x = D.createElement('b'), s = D.createElement('span'), a = D.createElement('a'); pop.innerHTML = ''; x.textContent = g[1]; s.textContent = g[2]; a.href = g[3]; a.textContent = g[4] || 'More in the glossary'; if (/^http/.test(g[3])) { a.target = '_blank'; a.rel = 'noopener'; } d.appendChild(x); d.appendChild(s); d.appendChild(a); pop.appendChild(d); pop.setAttribute('aria-label', 'Meaning'); place(b, over); }
  function open(b, over) {
    var at = function (k) { return b.getAttribute('data-' + k) || ''; }, put = function (text, ids, wd) {
      text.split('\n').forEach(function (t) { if (!t) return; var me = D.createElement('p'); me.className = 'me'; me.textContent = t; pop.appendChild(me); });
      ids.split(',').forEach(function (i, nth) { var q = W.SUPDATA.S[+i], d = D.createElement('div'), x = D.createElement('b'), s = D.createElement('span'), a = D.createElement('a'); x.textContent = q[1]; s.textContent = q[2]; a.href = !wd || nth || q[3].indexOf('#') >= 0 ? q[3] : /^https:/.test(wd) ? wd : q[3] + '#:~:text=' + encodeURIComponent(wd).replace(/-/g, '%2D'); a.target = '_blank'; a.rel = 'noopener'; a.textContent = 'Open the source'; d.appendChild(x); if (q[2]) d.appendChild(s); if (q[4]) { var qt = D.createElement('span'); qt.className = 'qt'; qt.textContent = '“' + q[4] + '”'; d.appendChild(qt); } d.appendChild(a); pop.appendChild(d); });
    };
    pop.innerHTML = ''; put(at('m'), at('s'), at('w')); if (at('s2')) put(at('m2'), at('s2')); // on Dominant firms a second part says where it is made
    pop.setAttribute('aria-label', 'Source'); place(b, over);
  }
  function place(b, over) {
    clearTimeout(hov); pop.hidden = false; pop._of = b; pop._by = over ? 'hover' : 'tap'; var r = b.getBoundingClientRect(), w = pop.offsetWidth, h = pop.offsetHeight, up = r.bottom + h + 14 > W.innerHeight && r.top - h - 10 > bar(); pop.style.left = Math.max(16, Math.min(D.documentElement.clientWidth - w - 16, r.left)) + 'px'; pop.style.top = ((up ? r.top - h - 8 : r.bottom + 8) + W.scrollY) + 'px'; var cell = b.matches('.sf-s') && W.innerWidth > 1023 && b.closest('.sf-c'); // on the first screen, beside the firm it is about, and never over its name
    if (cell) { var q = $('.sf-t', cell).getBoundingClientRect(), z = cell.getBoundingClientRect(), east = /US|EU/.test(cell.getAttribute('data-c')), low = bar() + 34; pop.style.left = (east ? z.right + 2 : Math.max(16, z.left - w - 18)) + 'px'; pop.style.top = (Math.max(low, Math.min(q.top - 14, W.innerHeight - h - 16)) + W.scrollY) + 'px'; }
    var row = b.closest('.fw-v') && W.innerWidth > 899 && b.closest('.fw-r');
    if (row) { var nm = $('h3 a', row).getBoundingClientRect().right, x = r.right + 18 + w < D.documentElement.clientWidth - 16 ? r.right + 18 : r.left - w - 18; if (x > nm + 12) { pop.style.left = x + 'px'; pop.style.top = (Math.max(bar(), Math.min(r.top - 16, W.innerHeight - h - 16)) + W.scrollY) + 'px'; } }
    if (!over && b.closest('.fw-r')) { var hid = pop.getBoundingClientRect().bottom - W.innerHeight + 12; if (hid > 0) W.scrollBy({ top: Math.min(hid, Math.max(0, r.top - bar() - 8)), behavior: still ? 'auto' : 'smooth' }); } // a tapped box that ends below the screen: the page moves up just enough
    if (!over) $('a', pop).focus({ preventScroll: true });
  }
  D.addEventListener('keydown', function (ev) { if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.classList && ev.target.classList.contains('tm')) { ev.preventDefault(); ev.target.click(); return; } if (ev.key === 'Escape' && !pop.hidden) { pop.hidden = true; pop._of.focus(); } });
  pop.addEventListener('keydown', function (ev) { var l = $$('a', pop), e = ev.shiftKey ? l[0] : l[l.length - 1]; if (ev.key === 'Tab' && pop._of && (D.activeElement === e || D.activeElement === pop && ev.shiftKey)) { ev.preventDefault(); pop.hidden = true; pop._of.focus({ preventScroll: true }); } });
  pop.addEventListener('focusout', function (ev) { if (ev.relatedTarget && !pop.contains(ev.relatedTarget)) pop.hidden = true; });

  /* the first screen: a country in the row at the top lights its column, under the pointer and under the keyboard */
  (function () {
    var t = $('.sf-f'), h = t && $('.sf-h', t); if (!h) return; var lock = '', on = function (c) { t.classList.toggle('dim', !!c); $$('[data-c]', t).forEach(function (e) { e.classList.toggle('hi', !!c && e.getAttribute('data-c') === c); }); }, of = function (e) { var a = e.target.closest('[data-c]'); return a ? a.getAttribute('data-c') : ''; }, eu = $('button', h);
    h.addEventListener('mouseover', function (e) { on(of(e) || lock); }); h.addEventListener('mouseleave', function () { on(lock); }); h.addEventListener('focusin', function (e) { if (e.target.matches(':focus-visible')) on(of(e)); }); h.addEventListener('focusout', function () { on(lock); });
    eu.setAttribute('aria-pressed', 'false'); eu.addEventListener('click', function () { lock = lock ? '' : 'EU'; eu.setAttribute('aria-pressed', String(!!lock)); on(lock); });
  })();

  /* the search box */
  $$('.find').forEach(function (f) {
  var inp = $('input', f), sug = $('.sug', f), id = inp.id + '-', at = 0, rs = [], full = !!f.closest('#v-list');
  var shut = function () { sug.hidden = true; inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); };
  var go = function (e) { if (!e) return; shut(); inp.value = ''; inp.blur(); clicked = true; location.hash = '#' + e.to; };
  var light = function () { $$('button', sug).forEach(function (b, i) { b.classList.toggle('at', i === at); b.setAttribute('aria-selected', String(i === at)); }); if (rs.length) inp.setAttribute('aria-activedescendant', id + at); else inp.removeAttribute('aria-activedescendant'); };
  var draw = function () { var t = inp.value.trim(); rs = t ? V.search(t) : []; at = 0; sug.innerHTML = ''; if (!t) { shut(); return; }
    if (!rs.length) { var p = D.createElement('p'), nr = V.near(t), q = V.esc(t.slice(0, 40)); p.setAttribute('role', 'status'); p.innerHTML = nr ? 'No match for ' + q + '. Did you mean <a href="#' + V.esc(nr.to) + '">' + V.esc(nr.n + (/^Firm, /.test(nr.h) ? nr.h.slice(4) : '')) + '</a>?' : 'No match for ' + q + '. ' + (full ? '' : '<a href="#list">See all parts and firms</a>. ') + 'Is a firm missing? Write to <a href="mailto:contact@chipsupplychain.org">contact@chipsupplychain.org</a>.'; p.addEventListener('mousedown', function (ev) { ev.preventDefault(); }); sug.appendChild(p); }
    rs.forEach(function (e, i) { var b = D.createElement('button'), h = D.createElement('i'); b.type = 'button'; b.tabIndex = -1; b.setAttribute('role', 'option'); b.id = id + i; b.appendChild(D.createTextNode(e.n)); h.textContent = e.h; b.appendChild(h); b.addEventListener('mousedown', function (ev) { ev.preventDefault(); }); b.addEventListener('click', function () { go(e); }); sug.appendChild(b); }); sug.hidden = false; inp.setAttribute('aria-expanded', 'true'); light(); };
  // an address the page does not know: the search box says so, with what comes nearest
  if (!full) miss = function (t) { inp.value = t; draw(); };
  inp.addEventListener('input', draw); inp.addEventListener('focus', function () { if (inp.value.trim()) draw(); }); f.addEventListener('focusout', function () { setTimeout(function () { if (!f.contains(D.activeElement)) shut(); }, 120); });
  inp.addEventListener('keydown', function (ev) { if (ev.key === 'ArrowDown' && sug.hidden) { draw(); ev.preventDefault(); } else if (ev.key === 'ArrowDown') { at = Math.min(rs.length - 1, at + 1); light(); ev.preventDefault(); } else if (ev.key === 'ArrowUp') { at = Math.max(0, at - 1); light(); ev.preventDefault(); } else if (ev.key === 'Escape' && !sug.hidden) { ev.preventDefault(); shut(); } });
  f.addEventListener('submit', function (ev) { ev.preventDefault(); if (!inp.value.trim()) return; var k = at; draw(); go(rs[k] || rs[0] || V.near(inp.value.trim())); });
  });
  show(true); W.SUP = V;
})();
