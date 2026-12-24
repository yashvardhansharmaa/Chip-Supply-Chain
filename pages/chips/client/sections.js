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
