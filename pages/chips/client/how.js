/* The drawings beside "How each one works" play once each, one after another, when a reader comes to them or picks their part, and then
   stand complete, with a button that plays one again. Nothing moves for a reader who has asked for less motion, or out of sight */
(function () {
  'use strict';
  var W = window, D = document, box = D.getElementById('how'); if (!box || !W.IntersectionObserver || W.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  var line = [], busy = 0, each = function (r, f) { [].forEach.call(r.querySelectorAll('.hd'), f); };
  var next = function () {
    W.clearTimeout(busy); busy = 0; var n = line.shift(); if (!n) return; var r = n.getBoundingClientRect();
    if (!r.height || r.bottom < 0 || r.top > W.innerHeight) { n.classList.remove('wait'); next(); return; } // gone by, or its part put away, before its turn: it is simply there
    run(n); busy = W.setTimeout(next, +n.getAttribute('data-ms') + 500);
  };
  var run = function (n) { n.classList.remove('go', 'done'); n.classList.add('wait'); n.getBoundingClientRect(); n.classList.add('go'); n.classList.remove('wait'); W.clearTimeout(n._t); n._t = W.setTimeout(function () { n.classList.add('done'); }, +n.getAttribute('data-ms') + 400); };
  var eye = new W.IntersectionObserver(function (l) { l.forEach(function (q) { if (!q.isIntersecting) return; eye.unobserve(q.target); line.push(q.target); }); if (!busy) next(); }, { threshold: 0.6 });
  var play = function (part) { line.length = 0; W.clearTimeout(busy); busy = 0; each(part, function (n) { W.clearTimeout(n._t); n.classList.remove('go', 'done'); n.classList.add('wait'); eye.unobserve(n); eye.observe(n); }); };
  each(box, function (n) { var b = D.createElement('button'); b.type = 'button'; b.className = 'rp'; b.textContent = 'Replay'; b.setAttribute('aria-label', 'Replay the animation: ' + n.querySelector('.d-cap').textContent); b.addEventListener('click', function () { run(n); }); n.appendChild(b); n.classList.add('done'); });
  W.HOW = { play: play }; var first = box.querySelector('.hw:not([hidden])'); if (first && first.getBoundingClientRect().top > W.innerHeight * 0.4) play(first);
})();
