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
