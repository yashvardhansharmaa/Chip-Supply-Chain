/* the rows wait only if they are still below the screen, so nothing on the first screen ever changes */
(function () {
  var m = document.querySelector('.mt'); if (!m || !window.IntersectionObserver || matchMedia('(prefers-reduced-motion: reduce)').matches || /[?&]still/.test(location.search) || m.getBoundingClientRect().top < innerHeight) return;
  m.classList.add('wait'); var o = new IntersectionObserver(function (e) { if (!e.some(function (x) { return x.isIntersecting; })) return; o.disconnect(); m.classList.add('go'); requestAnimationFrame(function () { m.classList.remove('wait'); }); }, { threshold: 0.3 }); o.observe(m);
})();
