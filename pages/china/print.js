/* China on paper: every folded part opens and every picture is fetched just before the browser prints, and the parts fold again after */
(function (W) {
  'use strict';
  var D = document, was = [];
  W.addEventListener('beforeprint', function () {
    [].forEach.call(D.querySelectorAll('.cx img[loading="lazy"]'), function (i) { i.loading = 'eager'; });
    [].forEach.call(D.querySelectorAll('.cx details:not([open])'), function (d) { was.push(d); d.open = true; });
    [].forEach.call(D.querySelectorAll('.wait'), function (e) { e.classList.remove('wait'); });
  });
  W.addEventListener('afterprint', function () { was.forEach(function (d) { d.open = false; }); was = []; });
})(window);
