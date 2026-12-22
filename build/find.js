/* The site's search, for the pages that do not load the app (pages/: AI Chips and those after it, 22 Dec 2026).
   The dialog, the ranking and the suggestions are src/app.js Tools, between its two marks; this lifts that text and gives it the few
   helpers it calls, so the search is written once. It becomes dist/assets/find.js, which the page's own small script fetches as a
   reader heads for the search (pages/shell.js), and it reads dist/assets/search.js as the app does. A result's address is worked
   out by src/preroute.js away(), from a page that serves none of the app's own addresses. */
'use strict';
module.exports = function (appSrc, preSrc, chapterIds) {
  const a = appSrc.indexOf('/*<find>*/'), b = appSrc.indexOf('/*</find>*/');
  if (a < 0 || b < a || appSrc.indexOf('/*<find>*/', a + 1) >= 0) throw new Error('src/app.js has lost the two marks around its search (/*<find>*/ and /*</find>*/)');
  const line = (re, what) => { const m = re.exec(appSrc); if (!m) throw new Error(`src/app.js has no ${what} for the search to use`); return m[0]; };
  const clip = line(/ {2}var clip = function[\s\S]*?\n {2}\};/, 'clip()'), safeUrl = line(/ {2}var safeUrl = .*$/m, 'safeUrl()'), esc = line(/ {2}var esc = .*$/m, 'esc()');
  return `/* the site's search on a page without the app: build/find.js makes this from src/app.js */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
${esc}
${safeUrl}
${clip}
  var PRE = (function () { var module = { exports: {} };
${preSrc}
  return module.exports; })();
  var PAGE = { kind: 'own', chapter: '', root: '../' }, CHAPTERS = ${JSON.stringify(chapterIds)}, OWNPAGE = /^[a-z][a-z0-9-]*\\/(#|$)/;
  var away = function (h) { return OWNPAGE.test(h) ? PAGE.root + h : PRE.away(h, '', PAGE, CHAPTERS); }, addr = function (h) { return away(h) || h; };
  var need = function (name, fn) {
    if (window.CP_SEARCH) { if (fn) fn(); return; }
    var on = need.on; if (on) { if (fn) on.push(fn); return; } on = need.on = fn ? [fn] : [];
    var sc = document.createElement('script'); sc.src = window.CP_ASSETS[name]; sc.onload = sc.onerror = function () { need.on = null; on.forEach(function (f) { f(); }); }; document.head.appendChild(sc);
  };
  // what a result does on the page it opens (a deck at one card, a heading to focus) waits there for the app, as src/app.js go() keeps it
  var go = function (href, act) { try { if (act && !OWNPAGE.test(href)) sessionStorage.setItem('cp-after', JSON.stringify(act)); } catch (e) { } location.href = away(href); };
  var Find = window.CP_FIND = {
    ${appSrc.slice(a, b).replace(/,\s*$/, '')}
  };
})();
`;
};
