/* Suppliers' old addresses (until 22 December 2026): the home page's view and this page's own tabs (#/suppliers?tab=table,
   ?country=JP), and the anchors of its firm list and of the static page before it (#tsmc, #stage-lithography, #country-jp, #pos-k).
   A firm's anchor is still its address. Every other one becomes the new page's before anything reads it */
(function (W) {
  'use strict';
  var L = W.SUPDATA.L, GONE = { ansys: 'synopsys', 'zt-systems': 'amd', countries: '', 'pos-k': 'few' };
  // the list's twenty segments, each with the part that stands for it
  var SEG = { 'design-and-eda': 'chip-design-software', 'ip-and-architecture': 'licensed-circuit-designs', 'ai-accelerator-vendors': 'ai-chips', 'silicon-and-wafers': 'silicon-wafers', 'photoresist-and-materials': 'photoresist', 'chemicals-and-gases': 'bulk-gases', lithography: 'euv-scanners', 'equipment-subsystems-and-components': 'list', photomasks: 'photomasks', 'metrology-and-inspection': 'inspection-machines', 'deposition-and-etch': 'deposition-machines', foundry: 'leading-edge-chips', memory: 'hbm', 'advanced-packaging-and-osat': 'advanced-packaging', 'substrates-and-pcbs': 'package-substrates', test: 'chip-testers', 'interconnect-and-networking': 'network-switches', 'optics-and-photonics': 'optical-transceivers', 'systems-and-servers': 'ai-servers', 'power-and-cooling': 'rack-power' };
  var place = function (cc) { cc = String(cc).toUpperCase(); return L['c:' + cc] || L['w:' + cc] || ''; };
  // the new address, '' for the first screen, or null for an address that is not an old one
  var now = function (h) {
    var m = /^\/suppliers\/?(?:\?(.*))?$/.exec(h), q;
    if (m) { q = m[1] || ''; return /(^|&)country=([a-z]{2})\b/i.test(q) ? place(RegExp.$2) : /(^|&)tab=table\b/.test(q) ? 'list' : ''; }
    q = h.replace(/^sup-x-/, ''); if (q !== h) { m = now(q); return m === null ? q : m; } if (Object.prototype.hasOwnProperty.call(GONE, h)) return GONE[h];
    if ((m = /^country-([a-z]{2})$/.exec(h))) return place(m[1]);
    if ((m = /^stage-(.+)$/.exec(h))) return SEG[m[1]] || 'list';
    return /^(sup-|atlas|the-route)/.test(h) ? '' : null;
  };
  var read = function () { var h = W.location.hash.slice(1); try { h = decodeURIComponent(h); } catch (e) { } return now(h); }, a = read();
  if (a !== null) W.history.replaceState(null, '', W.location.pathname + W.location.search + (a ? '#' + a : ''));
  W.addEventListener('hashchange', function () { var b = read(); if (b !== null) W.location.replace('#' + b); });
})(window);
