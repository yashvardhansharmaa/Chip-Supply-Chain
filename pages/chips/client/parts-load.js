/* parts.js is fetched once the page has loaded, has been painted and has nothing left to do, so it cannot slow the first paint. */
(function () {
  'use strict';
  var WN = window, src = (WN.CP_ASSETS || {})['chips-parts.js'], get = function () { var s = document.createElement('script'); s.src = src; document.head.appendChild(s); }, soon = function () { WN.requestAnimationFrame(function () { WN.requestAnimationFrame(function () { (WN.requestIdleCallback || function (f) { WN.setTimeout(f, 200); })(get, { timeout: 1500 }); }); }); };
  if (!src) return; if (document.readyState === 'complete') soon(); else WN.addEventListener('load', soon);
})();
