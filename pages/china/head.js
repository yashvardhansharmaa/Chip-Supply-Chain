/* before the first paint: the saved theme, and whether the picture follows the scroll. Without it the picture is a still */
(function () {
  var h = document.documentElement, c = navigator.connection; h.classList.add('js');
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches && !/[?&]still/.test(location.search) && CSS.supports('position', 'sticky') && window.createImageBitmap && !(c && c.saveData)) {
    h.classList.add('scene'); setTimeout(function () { if (!window.__cxo) h.classList.remove('scene'); }, 4000);
  }
})();
