/* The chips, part by part. Point at a compute die, a stack of memory, the interposer or the substrate, and the light falls on it: its fellows
   take a little of it, the same kind of part on the chip beside it too, and a label under each chip's name says what it is. The parts are the
   boxes the pictures were rendered from (chips7/render/iso.py and plates.py), seen in the same parallel projection, so an outline is the
   part's own edge. Fetched after the page is up (parts-load.js). What the labels say is made in ../parts.js. */
(function () {
  'use strict';
  var D = document, WN = window, CK = WN.CK, SAY = WN.CHIP_PARTS, KX = Math.SQRT1_2, KY = Math.sqrt(1 / 6), KZ = Math.sqrt(2 / 3), STILL = WN.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (q, r) { return (r || D).querySelector(q); }, $$ = function (q, r) { return Array.prototype.slice.call((r || D).querySelectorAll(q)); };

  /* ================= the parts as boxes, in millimeters ================= */
  // two parts that touch are rendered half a millimeter apart
  var slim = function (l) {
    var o = l.map(function (r) { return { x: r.x, y: r.y, w: r.w, h: r.h }; });
    o.forEach(function (p) { o.forEach(function (q) { [['x', 'w', 'y', 'h'], ['y', 'h', 'x', 'w']].forEach(function (d) {
      var gap = q[d[0]] - p[d[0]] - (p[d[1]] + q[d[1]]) / 2, cut = (0.5 - gap) / 2; if (p === q || gap < -1 || cut < 0.001 || Math.abs(p[d[2]] - q[d[2]]) >= (p[d[3]] + q[d[3]]) / 2) return;
      p[d[1]] -= cut; p[d[0]] -= cut / 2; q[d[1]] -= cut; q[d[0]] += cut / 2; }); }); });
    return o;
  };
  // open: the chip taken apart, as its plate shows it (draw.js CK.model, plates.py)
  var boxes = function (c, open) {
    var L = c.layout, o = [], T = open ? { sub: 3, ip: 1.1, base: 0.55, die: 1.35, hbm: 1.9, gap: 0 } : { sub: 3.6, ip: 0.6, base: 0.6, die: 2.3, hbm: 2.3, gap: 0.03 }, S = L.substrate, e = open && S ? Math.max(S[0], S[1]) : 0, y = 0, g = 0.02, kind = SAY.c[c.slug].base;
    var put = function (k, r, at, h) { o.push({ k: k, a: [r.x - r.w / 2, at + g, -r.y - r.h / 2], b: [r.x + r.w / 2, at + g + h, -r.y + r.h / 2] }); };
    if (L.waferScale) { put('die', { x: 0, y: 0, w: L.squareMm, h: L.squareMm }, 0, 4.6); return o; }
    if (S) { put('sub', { x: 0, y: 0, w: S[0], h: S[1] }, 0, T.sub); y = T.sub + T.gap; }
    var ips = (L.interposers || []).concat(L.interposer ? [{ x: 0, y: 0, w: L.interposer[0], h: L.interposer[1] }] : []); ips.forEach(function (r) { put('ip', r, y + e * 0.36, T.ip); }); if (ips.length) y += T.ip + T.gap;
    if (open) CK.bridges(CK.byId(c.id)).forEach(function (b) { put('br', { x: b[0], y: -b[1], w: b[2], h: b[3] }, y - 1.2 + e * 0.49, 1.2); });
    // a base die has compute dies on it. A link or input-output die stands beside them, as high as they are
    var dies = L.dies || [], up = y, z = e * 0.62, base = (L.base || []).map(function (r, i) { return { x: r.x, y: r.y, w: r.w, h: r.h, k: kind ? kind[i] : 'io', u: dies.some(function (d) { return Math.abs(r.x - d.x) < (r.w + d.w) / 2 - 1 && Math.abs(r.y - d.y) < (r.h + d.h) / 2 - 1; }) }; });
    var lo = base.filter(function (r) { return r.u; }), by = base.filter(function (r) { return !r.u; }), flat = slim(dies.concat(by)); if (lo.length) up = y + T.base + T.gap;
    slim(lo).forEach(function (r, i) { put(lo[i].k, r, y + z, T.base); });
    flat.forEach(function (r, i) { if (i < dies.length) put('die', r, up + z, open ? T.die - (up - y) : T.die); else put(by[i - dies.length].k, r, y + z, T.die); });
    (L.hbm || []).forEach(function (r) { put(r.inactive ? 'off' : 'hbm', r, y + z, T.hbm); });
    return o;
  };

  /* ================= and as they show in the picture ================= */
  // a box covers another in this view only where it reaches farther right, higher and nearer at once
  var hides = function (q, p) { return q !== p && [0, 1, 2].every(function (i) { return q.b[i] > p.a[i] + 0.001; }); };
  // the side of the line from u to v that s names
  var clip = function (l, u, v, s) { var o = [], d = l.map(function (p) { return s * ((v[0] - u[0]) * (p[1] - u[1]) - (v[1] - u[1]) * (p[0] - u[0])); }); l.forEach(function (p, i) { var j = (i + 1) % l.length, q = l[j], t; if (d[i] >= 0) o.push(p); if (d[i] * d[j] < 0) { t = d[i] / (d[i] - d[j]); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } }); return o; };
  var area = function (l) { var a = 0; l.forEach(function (p, i) { var q = l[(i + 1) % l.length]; a += p[0] * q[1] - q[0] * p[1]; }); return Math.abs(a / 2); };
  var path = function (l) { return 'M' + l.map(function (p) { return p[0].toFixed(1) + ' ' + p[1].toFixed(1); }).join('L') + 'Z'; };
  // the parts of the line from u to v that no box in l hides, as a path
  var line = function (u, v, l) {
    var o = [[0, 1]], at = function (t) { return (u[0] + (v[0] - u[0]) * t).toFixed(1) + ' ' + (u[1] + (v[1] - u[1]) * t).toFixed(1); };
    l.forEach(function (h) {
      var a = 0, b = 1; h.forEach(function (p, i) { var q = h[(i + 1) % 6], f = function (z) { return (q[0] - p[0]) * (z[1] - p[1]) - (q[1] - p[1]) * (z[0] - p[0]); }, x = f(u), y = f(v), t = x / (x - y); if (x < 0 && y < 0) b = -1; else if (x < 0) a = Math.max(a, t); else if (y < 0) b = Math.min(b, t); });
      if (b > a) o = [].concat.apply([], o.map(function (r) { return [[r[0], Math.min(r[1], a)], [Math.max(r[0], b), r[1]]].filter(function (z) { return z[1] - z[0] > 0.004; }); }));
    });
    return o.map(function (r) { return 'M' + at(r[0]) + 'L' + at(r[1]); }).join('');
  };
  // l without what the shapes of over hide of it
  var show = function (l, over) {
    var see = [l]; over.forEach(function (h) { var o = []; see.forEach(function (l) { var m = l, i; for (i = 0; i < 6 && m.length > 2; i++) m = clip(m, h[i], h[(i + 1) % 6], 1); if (m.length < 3 || area(m) < 0.5) { o.push(l); return; } for (i = 0; i < 6 && l.length > 2; i++) { var u = h[i], v = h[(i + 1) % 6], r = clip(l, u, v, -1); if (r.length > 2 && area(r) > 0.5) o.push(r); l = clip(l, u, v, 1); } }); see = o; }); return see;
  };
  // g: the picture's own scale and center, in its pixels. Each part gets its outline, what shows of it (see), the same just inside its edge,
  // where the light goes (lit), and the line the light draws along its top (rim)
  var draw = function (B, g, open) {
    var at = function (x, y, z) { return [g.ox + g.ref * KX * (x - z), g.oy + g.ref * (KY * (x + z) - KZ * y)]; }, e = 1.6 / g.ref;
    var six = function (p, e) { var a = p.a, b = p.b, x = a[0] + e, X = b[0] - e, y = a[1] + e, Y = b[1] - e / 2, z = a[2] + e, Z = b[2] - e; return [at(x, Y, z), at(X, Y, z), at(X, y, z), at(X, y, Z), at(x, y, Z), at(x, Y, Z)]; };
    B.forEach(function (p) { p.out = six(p, 0); });
    B.forEach(function (p) {
      var over = B.filter(function (q) { return hides(q, p); }).map(function (q) { return q.out; }), l = six(p, e), top = [l[0], l[1], at(p.b[0] - e, p.b[1] - e / 2, p.b[2] - e), l[5]];
      p.see = show(p.out, over); p.lit = show(open || p.k === 'sub' || B.length < 2 ? six(p, 1.6 * e) : l, over); /* a gray over the picture's soft outer edge would show as a dark line */ p.rim = top.map(function (u, i) { return line(u, top[(i + 1) % 4], over); }).join('');
    });
    return B;
  };

  /* ================= one chip on the page, ready to be pointed at ================= */
  var ORDER = ['die', 'io', 'fc', 'ct', 'hbm', 'off', 'br', 'ip', 'sub'], N = 0;
  // host holds the picture. Two drawings go over it: the light, which the page's style blends into the picture as a lamp would brighten it,
  // and the lines and places that answer the pointer. Returns null where the chip has no drawing
  var mount = function (host, c, open) {
    var ci = $('.ci', host), g = open ? c.xp : c.pic; if (!ci || !g || !SAY.c[c.slug]) return null;
    var B = draw(boxes(c, open), g, open).filter(function (p) { return p.see.length; }).sort(function (p, q) { return ORDER.indexOf(p.k) - ORDER.indexOf(q.k) || p.out[0][0] + p.out[3][0] - q.out[0][0] - q.out[3][0]; }), id = 'pt' + ++N, cs = WN.getComputedStyle(ci), k = parseFloat(cs.width) / g.w;
    var svg = function (cl, more, h) { host.insertAdjacentHTML('beforeend', '<svg class="pt ' + cl + '" style="width:' + g.w + 'px;height:' + g.h + 'px;left:' + (parseFloat(cs.left) || 0) + 'px;top:' + (parseFloat(cs.top) || 0) + 'px;transform:scale(' + k.toFixed(5) + ')" ' + more + '>' + h + '</svg>'); return host.lastChild; };
    var a = svg('pt-l', 'aria-hidden="true"', B.map(function (p) { return '<path class="l-' + (p.k === 'hbm' && (c.layout.pale || c.stacks == null) ? 'glass' : p.k) + '" d="' + p.lit.map(path).join('') + '"/>'; }).join(''));
    var b = svg('pt-h', 'tabindex="0" role="listbox" aria-label="Parts of the ' + c.q + '"', '<defs><linearGradient id="' + id + 'g" x1="0.2" y1="0" x2="0.8" y2="1"><stop stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0.15"/></linearGradient></defs>' + B.map(function (p, i) { return '<g role="option" id="' + id + '-' + i + '"><path class="rim" stroke="url(#' + id + 'g)" d="' + p.rim + '"/><path class="hit" data-i="' + i + '" fill="url(#' + id + 'g)" d="' + p.see.map(path).join('') + '"/></g>'; }).join(''));
    return { host: host, n: b, lamps: a.childNodes, spots: b.querySelectorAll('g'), c: c, g: g, B: B, on: -1 };
  };
  // the layer of light is there only while it is used, so that the page at rest is the page without it
  var awake = function (s, on) { var l = s.lamps[0].parentNode; WN.clearTimeout(l._t); if (on) { l.classList.add('live'); l.getBoundingClientRect(); } else l._t = WN.setTimeout(function () { l.classList.remove('live'); }, 300); };
  // light part i of kind k and, more quietly, its fellows. An i of -1 lights the whole kind evenly, and no k puts the light out. k can name two kinds
  var light = function (s, k, i) {
    var q = k.split(' '), of = function (p) { return q.indexOf(p.k) >= 0; }; if (k && !s.B.some(of)) q = k === 'off' ? ['hbm'] : k === 'hbm' && s.c.onchip ? ['die'] : []; // memory on the die itself is the die
    if (k) s.n.style.setProperty('--u', (s.g.w / s.n.getBoundingClientRect().width).toFixed(3) + 'px'); // one pixel of the screen
    awake(s, !!k); s.on = k ? i : -1; s.B.forEach(function (p, j) { var c = s.lamps[j].classList; c.remove('hint'); c.toggle('is-k', !!k && of(p) && j !== i); c.toggle('is-p', j === i); s.spots[j].classList.toggle('is-p', j === i); s.spots[j].setAttribute('aria-selected', j === i); });
    s.host.classList.toggle('lit', !!k);
  };
  var word = function (t) { return SAY.s[t].replace(/\[([\w -]+)\|([^\]]+)\]/g, '<button type="button" class="gl-term" data-term="$1">$2</button>').replace(/(\d) (?=(?:nm|mm|GB|MB)\b|× )|× /g, function (m) { return m.slice(0, -1) + '\u00a0'; }).replace(/\d+-high|\d+\Wnm-class/, '<span class="nb">$&</span>'); }, bare = function (h) { return h.replace(/<[^>]+>/g, ''); };
  // [the part, what is known of it], or null where the data says nothing
  var says = function (s, k, i) {
    var l = SAY.c[s.c.slug][k], n = s.B.filter(function (p) { return p.k === k; }).length; if (!l) return k === 'off' ? says(s, 'hbm', -1) : null;
    return [i >= 0 && l[1] ? word(l[0]) + ', one of ' + n : word(l[1] || l[0])].concat(l.slice(2).map(word));
  };
  // what a screen reader hears
  var name = function (s, i, m, more) { var n = s.spots[i]; n.setAttribute('aria-label', m.map(bare).join(', ') + more); s.n.setAttribute('aria-activedescendant', n.id); };
  var write = function (n, l) { l = l.map(function (t) { return t.replace(/<button[^<]*<.button>,/g, '<span class="nb">$&</span>'); }); n.innerHTML = '<b>' + l[0] + '</b>' + l.slice(1).map(function (t) { return '<span>' + t + '</span>'; }).join(''); };

  /* ================= pointer, finger and keys ================= */
  var t0 = 0, held = false, cur = null, wait = function (f, ms) { WN.clearTimeout(t0); t0 = WN.setTimeout(f, ms); };
  // s.go(i) shows part i, and s.go(-1) nothing. The pointer passes over the parts, a click or a tap holds one, the arrow keys walk
  var clear = function () { WN.clearTimeout(t0); held = false; var s = cur; cur = null; if (s) s.go(-1); };
  var go = function (s, i, hold) { WN.clearTimeout(t0); if (cur && cur !== s) clear(); cur = s; held = !!hold; s.go(i); };
  var listen = function (s) {
    var at = function (e) { var i = e.target.getAttribute('data-i'); return i == null ? -1 : +i; }, svg = s.n, keys = s.n.classList; s.B.forEach(function (p, i) { s.spots[i].setAttribute('aria-label', (says(s, p.k, i) || []).map(bare).join(', ')); });
    svg.addEventListener('pointerover', function (e) { var i = at(e); if (e.pointerType !== 'touch' && !held && i >= 0) wait(function () { go(s, i); }, cur ? 0 : 60); });
    svg.addEventListener('pointerout', function (e) { if (e.pointerType !== 'touch' && !held) wait(clear, 160); });
    svg.addEventListener('click', function (e) { var i = at(e); if (i < 0) return; keys.remove('keys'); if (held && cur === s && s.on === i) clear(); else go(s, i, true); });
    svg.addEventListener('focus', function () { if (svg.matches(':focus-visible')) { keys.add('keys'); go(s, 0, true); } });
    svg.addEventListener('blur', function (e) { if (keys.contains('keys') && !(e.relatedTarget && e.relatedTarget.closest('.d-pt'))) clear(); keys.remove('keys'); });
    // left and right go from part to part, up and down from kind to kind
    svg.addEventListener('keydown', function (e) {
      var d = { ArrowRight: 1, ArrowLeft: -1, ArrowDown: 2, ArrowUp: -2, Home: 3, End: 4 }[e.key], B = s.B, n = B.length, i = cur === s ? s.on : -1, k = i < 0 ? '' : B[i].k; if (!d || e.metaKey || e.ctrlKey || e.altKey) return; e.preventDefault(); keys.add('keys');
      if (i < 0 || d === 3) i = 0; else if (d === 4) i = n - 1; else if (d === 1 || d === -1) i = (i + d + n) % n;
      else { var j; for (j = 0; j < n && B[i].k === k; j++) i = (i + d / 2 + n) % n; k = B[i].k; while (i && B[i - 1].k === k) i--; }
      go(s, i, true);
    });
  };

  /* ================= the two chips of the first screen ================= */
  var pic = $('.pic'), duo = {};
  // A label stands under its chip's name, where the year is at rest, clear of both chips, of the other label and of the answer beside them. Where
  // there is no room, the second chip's goes beside its name, and the first chip's to the right of the chip, with the name over it. On a phone
  // the first chip's is always there
  var hull = function (s) { var r = s.n.getBoundingClientRect(), q = r.width / s.g.w; return s.B[s.B.length - 1].out.map(function (v) { return [r.left + v[0] * q, r.top + v[1] * q]; }); };
  var within = function (l, x, y) { return l.every(function (p, i) { var q = l[(i + 1) % l.length]; return (q[0] - p[0]) * (y - p[1]) - (q[1] - p[1]) * (x - p[0]) > 0; }); };
  var label = function (z, l) {
    var low = $('.d-lab.' + z, pic), n = $('.d-pt.' + z, pic), ph = WN.innerWidth < 900; low.classList.toggle('says', !!l); if (n) n.classList.toggle('on', !!l); if (!l) return true;
    if (!n) { n = D.createElement('div'); n.className = 'd-pt on ' + z; pic.appendChild(n); } write(n, l); n.insertAdjacentHTML('afterbegin', '<i>' + $('b', low).firstChild.textContent + '</i>');
    var P = pic.getBoundingClientRect(), B = $('b', low).getBoundingClientRect(), Y = $('i', low).getBoundingClientRect(), H = [duo.a, duo.b].filter(Boolean).map(hull), wide = WN.innerWidth >= 1280, left = P.left - (ph ? 4 : wide ? 40 : 22), q = D.createRange(), best = [1e9], st = n.style, O = z === 'b' ? [$('.d-pt.a.on', pic), $('.d-lab.a b', pic)] : [$('.d-lab.b b', pic)]; O = O.filter(Boolean).map(function (e) { return e.getBoundingClientRect(); });
    var clash = function (r) { if (r.width && (r.left < left || r.right > P.right + 2 || O.some(function (o) { return r.left < o.right + 10 && r.right > o.left - 10 && r.top < o.bottom + 2 && r.bottom > o.top - 2; }))) return true; for (var x = r.left - 5; x <= r.right + 5; x += 6) if (H.some(function (h) { return within(h, x, r.top) || within(h, x, r.bottom); })) return true; return false; };
    // x is the label's left edge, or its right one where it is set to the right. Says how badly it stands there
    var put = function (x, y, w, r, far) {
      st.left = x - P.left + 'px'; st.top = y - P.top + 'px'; st.maxWidth = w + 'px'; n.classList.toggle('r', r); n.classList.toggle('far', !!far); q.selectNodeContents(n);
      return 100 * [].filter.call(q.getClientRects(), clash).length + (ph ? 0 : Math.max(0, n.getBoundingClientRect().bottom - P.bottom - 6));
    };
    var ways = [], add = function (l, x, y, r, far) { l.forEach(function (w) { ways.push([x, y, w, r, far]); }); }, W = [250, 220, 195, 175, 155, 140, 125], to = low.classList.contains('left'), x;
    if (z === 'b' || !ph) add(ph ? W.slice(0, 5) : W, to ? B.left : B.right, Y.top, !to);
    if (z === 'b') { if (ph) add(W, P.left, Y.top, false); else add(W, B.left - 14, B.top + 5, true); }
    else if (ph) W.forEach(function (w) { [0, 10, 20, 28].forEach(function (u) { ways.push([P.right, P.top - u, w, true, true]); }); }); // it may rise beside the last of the links above, which is short
    else if (!wide) add(W, P.right, P.top, true, true); else for (x = 14; x < 240; x += 12) add([250, 195], Math.max.apply(0, H[0].map(function (p) { return p[0]; })) + x, P.top, false, true);
    ways.some(function (w) { var c = put.apply(0, w); if (c < best[0]) best = [c, w]; return !c; }); put.apply(0, best[1]); low.classList.toggle('says', !best[1][4]); return !best[0];
  };
  // the page makes room under the picture for a label that needs it
  // From 1280 px the section fills the screen and has that room, and only a label that hangs out of it moves what comes after
  var room = function () { var big = WN.innerWidth >= 1280, s = $('#duel').style; if (big) s.marginBottom = ''; var P = big ? $('#duel').getBoundingClientRect().bottom - 10 : pic.getBoundingClientRect().bottom, d = Math.max.apply(0, $$('.d-pt.on', pic).map(function (n) { return n.getBoundingClientRect().bottom - P; }).concat(0)); s[big ? 'marginBottom' : 'paddingBottom'] = d > 4 ? Math.ceil(d) + 6 + 'px' : ''; };
  var chips = function () {
    var was = [duo.a, duo.b].map(function (s) { return s && s.host; }), now = ['a', 'b'].map(function (z) { return $('.ch.' + z + ':not(.out)', pic); }); if (was[0] == now[0] && was[1] == now[1]) return; clear();
    ['a', 'b'].forEach(function (z, x) {
      var h = now[x], s; if (h && was[x] === h) return; s = duo[z] = h ? mount(h, WN.PAIR_WORDS.byId(h.getAttribute('data-id'))) : null; if (!s) return; listen(s);
      s.go = function (i) {
        var y = z === 'a' ? 'b' : 'a', o = duo[y], k = i < 0 ? '' : s.B[i].k, m = k && says(s, k, i), w = k && o ? says(o, k, -1) : null; pic.classList.toggle('says', !!k); light(s, k, i); if (o) light(o, k, -1);
        if (k) name(s, i, m, w ? '. ' + o.c.s + ': ' + w.map(bare).join(', ') : ''); label('a', z === 'a' ? m : w); label('b', z === 'a' ? w : m); room();
      };
    });
  };
  chips(); new WN.MutationObserver(chips).observe(pic, { childList: true });
  pic.addEventListener('focusout', function (e) { if (e.target.closest('.d-pt') && !(e.relatedTarget && e.relatedTarget.closest('.pt, .d-pt, .tip'))) clear(); }); // past the last word of a label
  // the pointer may cross from a chip to a word of its label that the glossary explains
  pic.addEventListener('pointerover', function (e) { if (e.target.closest('.d-pt')) WN.clearTimeout(t0); }); pic.addEventListener('pointerout', function (e) { if (cur && !held && e.pointerType !== 'touch' && e.target.closest('.d-pt')) wait(clear, 160); });

  /* ================= the plate a name in the list opens: its parts, its numbers and its list answer one another ================= */
  var ref = $('#ref');
  var plate = function () {
    if (cur && !cur.host.isConnected) clear(); var xp = $('.plr .xp', ref); if (!xp || $('.pt', xp)) return; var c = WN.PAIR_WORDS.bySlug(xp.closest('tr').previousElementSibling.id.slice(5)), s = mount(xp, c, true); if (!s) return;
    var L = $('.pl-p', xp.closest('.pl')), cap = $('figcaption', xp.parentNode), N = CK.nums(CK.byId(c.id)), num = function (k) { return N[k === 'off' ? 'hbm' : N[k] ? k : 'base']; }, of = function (n) { return ORDER.filter(function (k) { return num(k) === n && s.B.some(function (p) { return p.k === k; }); }).join(' '); }, says_ = D.createElement('div');
    says_.className = 'd-pt'; cap.appendChild(says_); listen(s);
    var mark = function (n) { L.classList.toggle('says', !!n); $$('li', L).forEach(function (l) { l.classList.toggle('on', !!n && +$('b', l).textContent === n); }); $$('text', xp).forEach(function (t) { var on = !!n && +t.textContent === n; t.classList.toggle('on', on); t.previousElementSibling.classList.toggle('on', on); }); };
    s.go = function (i) { var k = i < 0 ? '' : s.B[i].k, m = k && says(s, k, i); light(s, k, i); mark(k && num(k)); cap.classList.toggle('says', !!m); if (m) { write(says_, m); var c0 = $('span', cap); says_.style.left = c0.offsetLeft + 'px'; says_.style.bottom = cap.offsetHeight - c0.offsetTop - c0.offsetHeight + 'px'; name(s, i, m, ''); } };
    var row = function (n) { return function (e) { if (held || e.pointerType === 'touch' || !of(n)) return; wait(function () { if (cur !== s) clear(); cur = s; light(s, of(n), -1); mark(n); }, 40); }; }, off = function () { if (!held) wait(clear, 160); };
    $$('li', L).forEach(function (l) { var n = +$('b', l).textContent; if (n) { l.addEventListener('pointerenter', row(n)); l.addEventListener('pointerleave', off); } });
    $$('text', xp).forEach(function (t) { [t, t.previousElementSibling].forEach(function (q) { q.classList.add('nm'); q.addEventListener('pointerenter', row(+t.textContent)); q.addEventListener('pointerleave', off); }); });
  };
  plate(); new WN.MutationObserver(plate).observe($('tbody', ref), { childList: true });

  /* ================= a tap elsewhere lets go, and the sign that the chips answer ================= */
  D.addEventListener('pointerup', function (e) { if (held && !(e.target.closest && e.target.closest('.hit, .d-pt, .tip'))) clear(); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) clear(); }); var ww = WN.innerWidth, wh = WN.innerHeight; WN.addEventListener('resize', function () { if (cur && (WN.innerWidth !== ww || ww >= 1280 && WN.innerHeight !== wh)) clear(); ww = WN.innerWidth; wh = WN.innerHeight; });
  // once, when the chips are first in view and at rest, the memory of both takes the light and gives it back
  if (!STILL && WN.IntersectionObserver) { var eye = new WN.IntersectionObserver(function (l) { if (!l[0].isIntersecting) return; eye.disconnect(); WN.setTimeout(function () { if (cur) return; ['a', 'b'].forEach(function (z) { var s = duo[z], n = 0; if (!s) return; awake(s, true); WN.setTimeout(function () { if (cur !== s && !s.host.classList.contains('lit')) awake(s, false); }, 2600); s.B.forEach(function (p, i) { if (p.k !== 'hbm') return; s.lamps[i].style.animationDelay = n++ * 60 + 'ms'; s.lamps[i].classList.add('hint'); }); }); }, 500); }, { threshold: 0.6 }); eye.observe(pic); }
  WN.PARTS = { mount: mount, light: light, duo: duo, label: label, says: says };
})();
