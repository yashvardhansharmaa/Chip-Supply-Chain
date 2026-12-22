/* AI Chips' old addresses (until 22 December 2026): the home page's view (#/landscape?pick=a,b&measure=mem, sent here by
   src/preroute.js) and the static page that stood at this address (#nvidia-h100, #nvidia-h100-sources, #specs). Each becomes the
   new page's own before anything reads it, so a link or a bookmark made then still lands on its chip, its pair or the list. */
(function (WN) {
  'use strict';
  var by = {}, SORT = { fp16: 'arithmetic', bw: 'memory-speed', mem: 'memory' }; WN.PAIR_CHIPS.forEach(function (c) { by[c.id] = c.slug; });
  // the new address, '' for the top of the page, or null for an address that is not an old one
  var now = function (h) {
    var m = /^\/(?:landscape|ai-chips)\/?(?:\?(.*))?$/.exec(h), q = {}, l;
    if (m) {
      (m[1] || '').split('&').forEach(function (x) { var i = x.indexOf('='); if (i > 0) q[x.slice(0, i)] = x.slice(i + 1); });
      l = (q.pick || '').split(',').map(function (x) { return by[x]; }).filter(Boolean);
      return l.length > 1 && l[0] !== l[1] ? l[0] + '-and-' + l[1] : l.length ? 'all/' + l[0] : SORT[q.measure] ? 'all/by-' + SORT[q.measure] + '-down' : '';
    }
    m = /^(.+?)(?:-sources|-s\d+)?$/.exec(h); if (m && by[m[1]]) return 'all/' + by[m[1]];
    return h === 'specs' || h === 'fp16-timeline' ? 'all' : h === 'chip-sources' ? 'sources' : null;
  };
  var read = function () { var h = WN.location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { } return now(h); }, a = read();
  if (a !== null) WN.history.replaceState(null, '', WN.location.pathname + WN.location.search + (a ? '#' + a : ''));
  WN.addEventListener('hashchange', function () { var b = read(); if (b !== null) WN.location.replace('#' + b); });
})(window);
