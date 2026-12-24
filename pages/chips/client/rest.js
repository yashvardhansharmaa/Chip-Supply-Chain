/* chips6: what holds the page together. The addresses, a source shown where its mark stands, copying an answer with its
   source, the questions that open in place one at a time, the sortable list, and the plate a name in the list opens. */
(function () {
  'use strict';
  var D = document, WN = window, W = WN.PAIR_WORDS, V = WN.PAIR_VIEW, CK = WN.CK, PAGE = WN.PAGE = {};
  var $ = function (q, r) { return (r || D).querySelector(q); }, $$ = function (q, r) { return Array.prototype.slice.call((r || D).querySelectorAll(q)); };
  var STILL = WN.matchMedia('(prefers-reduced-motion: reduce)').matches, esc = V.esc, nf = W.nf, phone = function () { return WN.innerWidth < 900; };

  /* ================= a source, shown where the reader stands ================= */
  var tip = $('#tip'), mk = null, late = 0;
  var off = function () { if (mk) { mk.classList.remove('is-on'); mk.removeAttribute('aria-describedby'); } mk = null; };
  var show_ = function (a) {
    off(); mk = a; a.classList.add('is-on');
    var k = a.getAttribute('data-k'), s = k ? W.src(k) : { p: a.getAttribute('data-p'), t: a.getAttribute('data-t'), d: a.getAttribute('data-d'), u: a.getAttribute('href') };
    if (!k) W.SRC.some(function (q) { if (q.u === s.u && q.t === s.t) { s = q; return true; } return false; });
    tip.innerHTML = '<b>' + esc(s.p) + '</b><span>' + esc(W.cap(s.t)) + '</span>' + (s.d ? '<i>' + esc(W.cap(s.d)) + '</i>' : '') + (s.n ? '<p>' + V.bit(esc(s.n)) + '</p>' : '') + '<a href="' + esc(s.u) + '" target="_blank" rel="noopener">Open the source</a>';
    seat(a, 'Source');
  };
  var seat = function (a, label) {
    tip.setAttribute('aria-label', label); a.setAttribute('aria-describedby', 'tip'); tip.hidden = false; var r = a.getClientRects()[0], w = Math.min(320, WN.innerWidth - 32), x = Math.max(16, Math.min(r.left - 14, WN.innerWidth - w - 16)); tip.style.width = w + 'px';
    var h = tip.offsetHeight, up = r.bottom + h + 16 > WN.innerHeight && r.top - h - 8 > 70; tip.style.left = (x + WN.scrollX) + 'px'; tip.style.top = ((up ? r.top - h - 8 : r.bottom + 8) + WN.scrollY) + 'px';
  };
  // a term of the site's glossary, with its entry's own words, as the site's other pages show it. A pointer, a tap or the Enter key opens it
  var term = function (b) {
    var d = ((WN.CP_TERMS || {}).defs || {})[b.getAttribute('data-term')]; if (!d) return; off(); mk = b; b.classList.add('is-on');
    tip.innerHTML = '<b>' + esc(d[0]) + '</b><span>' + esc(d[1].replace(/'/g, '’')) + '</span><a href="../glossary/#gl-' + d[0].toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '') + '">Look it up →</a>'; seat(b, 'Definition');
  };
  var hide = function () { WN.clearTimeout(late); if (tip.hidden) return; tip.hidden = true; off(); };
  D.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse' || !e.target.closest) return; var a = e.target.closest('sup a, .gl-term');
    if (a) { WN.clearTimeout(late); if (a !== mk) (a.className.indexOf('gl-term') >= 0 ? term : show_)(a); } else if (!tip.hidden && !e.target.closest('.tip')) { WN.clearTimeout(late); late = WN.setTimeout(hide, 260); } else WN.clearTimeout(late);
  });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape') hide(); else if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('span.gl-term')) { e.preventDefault(); term(e.target); } });

  /* ================= copying, with the source and the address ================= */
  var here = function () { return WN.location.href.split('#')[0]; };
  var bare = function (n) { var c = n.cloneNode(true); $$('.gl-term', c).forEach(function (x) { x.replaceWith(x.textContent); }); $$('sup, button, .cp', c).forEach(function (x) { x.remove(); }); $$('dt', c).forEach(function (x) { x.textContent += ': '; }); $$('dd', c).forEach(function (x) { x.textContent += ' '; }); return c.textContent.replace(/\s+/g, ' ').trim(); };
  var marks = function (l) { var ks = []; l.forEach(function (n) { $$('a[data-k]', n).forEach(function (a) { var k = a.getAttribute('data-k'); if (ks.indexOf(k) < 0) ks.push(k); }); }); return ks.map(W.src); };
  var cite = function (l) { return l.length ? ' Source: ' + l.map(function (s) { return s.p + ', ' + s.t + (s.d ? ', ' + s.d : ''); }).join('. ') + '.' : ''; };
  var copy = function (b, e) {
    var w = b.getAttribute('data-copy'), txt; if (w === 'answer') txt = W.copy(WN.PAIR.S.r, here() + '#' + WN.PAIR.S.r.address); else { var ps = $$('.lead', D.getElementById(w)).filter(function (n) { return !n.closest('[hidden]'); }); txt = ps.map(bare).join(' ') + cite(marks(ps)) + ' ' + here() + '#' + w; }
    PAGE.copied = txt; var done = function () { // said where the finger is, above it, for two seconds
      var q = b.getBoundingClientRect(), n = D.createElement('div'), x = e && e.clientX || q.left + 60, y = e && e.clientY || q.top; $$('.said').forEach(function (z) { z.remove(); }); n.className = 'said'; n.setAttribute('role', 'status'); n.textContent = 'Copied'; D.body.appendChild(n); n.style.left = Math.max(48, Math.min(WN.innerWidth - 48, x)) + 'px'; n.style.top = Math.max(60, y - 30) + 'px'; WN.setTimeout(function () { n.remove(); }, 2000); };
    var fall = function () { var a = D.createElement('textarea'); a.value = txt; a.readOnly = true; a.style.cssText = 'position:fixed;top:0;left:0;font-size:16px;opacity:0'; D.body.appendChild(a); a.select(); try { D.execCommand('copy'); } catch (e) { } a.remove(); done(); };
    if (WN.navigator.clipboard && WN.navigator.clipboard.writeText) WN.navigator.clipboard.writeText(txt).then(done, fall); else fall();
  };

  /* ================= the list of chips ================= */
  var ref = $('#ref'), KEYS = ['', 'name', 'maker', 'date', 'arithmetic', 'memory', 'memory-speed', 'china'], first = $$('tbody tr', ref);
  var order = function (s) {
    var m = /^by-(.+?)(-down)?$/.exec(s || ''), i = m ? KEYS.indexOf(m[1]) : -1, up = !(m && m[2]), rows = first.slice(), tb = $('tbody', ref); $$('.apart', ref).forEach(function (n) { n.remove(); });
    if (i > 0) rows.sort(function (x, y) { var p = x.children[i].getAttribute('data-k'), q = y.children[i].getAttribute('data-k'); if (p === '' || q === '') return (p === '' ? 1 : 0) - (q === '' ? 1 : 0); var c = isNaN(+p) || isNaN(+q) ? p.localeCompare(q, 'en', { numeric: true }) : p - q; return up ? c : -c; });
    $$('th', ref).forEach(function (h, j) { h.removeAttribute('aria-sort'); if (j === i) h.setAttribute('aria-sort', up ? 'ascending' : 'descending'); }); $('#sortby').value = i > 0 ? KEYS[i] : ''; S.by = i > 0 ? s : '';
    var apart = false; rows.forEach(function (r) {
      // a chip with nothing published in this column stands apart, after all the others
      if (i > 0 && !apart && r.children[i].getAttribute('data-k') === '') { apart = true; var d = D.createElement('tr'); d.className = 'apart'; d.innerHTML = '<td colspan="8">' + (KEYS[i] === 'date' ? 'Not yet out, or no date published' : KEYS[i] === 'arithmetic' ? 'No FP16 or BF16 figure published without sparsity' : 'No figure published') + '</td>'; tb.appendChild(d); }
      tb.appendChild(r);
    });
  };
  var sortTo = function (key) { var same = S.by === 'by-' + key || S.by === 'by-' + key + '-down', up = same ? /-down$/.test(S.by) : ['name', 'maker', 'china', 'date'].indexOf(key) >= 0; show({ q: 'all', sub: key ? 'by-' + key + (up ? '' : '-down') : '' }, 'all' + (key ? '/by-' + key + (up ? '' : '-down') : ''), { stay: true }); };
  $$('th [data-sort]', ref).forEach(function (b) { b.addEventListener('click', function () { sortTo(b.getAttribute('data-sort')); }); });
  $('#sortby').addEventListener('change', function () { S.by = ''; sortTo(this.value); });

  /* ================= a chip's plate: its layers apart, its parts, and who makes them ================= */
  var PL = null, loading = null, load = function () { return loading || (loading = WN.fetch(WN.CP_ASSETS['chips-plates.json']).then(function (r) { return r.json(); }).then(function (j) { PL = j; return j; })); };
  var ONE = { h100: 'The Nvidia chip the others are usually measured against.', h200: 'An H100 with more memory and more memory bandwidth. The compute is the same.', a800: 'Made for China under the 2022 US limits. An A100 with less NVLink bandwidth.', h800: 'Made for China under the 2022 US limits. An H100 with less NVLink bandwidth.', h20: 'Made for China under the 2023 US limits. About 15 percent of the H100’s FP16 TFLOPS, and more memory bandwidth.', b200: 'Blackwell, the generation after the H200’s. A little over twice the H200’s FP8 TFLOPS and 1.7 times its memory bandwidth.', rubin: 'The generation after Blackwell. Nearly four times the B200’s FP8 TFLOPS and 2.4 times its memory bandwidth.', '910c': 'Huawei’s leading chip of 2025. About three quarters of the H100’s FP16 TFLOPS and similar memory bandwidth. No fair test of a whole one was found.', '950dt': 'Huawei’s newest in use. A little under half the H100’s FP8 TFLOPS, and more memory bandwidth. It also supports FP4, which the H100 does not.', '950pr': 'The 950DT’s cheaper sister, with fewer cores and less memory bandwidth, built for prefill.' };
  // the marks carry the numbers of the plate's own list of sources
  var mark = function (p, l) { l = (l || []).filter(function (n) { return p.src[n - 1]; }).slice(0, 3); return !l.length ? '<sup><a href="#" data-all aria-label="No single source states this part. See the whole list">all</a></sup>' : '<sup>' + l.map(function (n) { var s = p.src[n - 1]; return '<a href="' + esc(s.u) + '" data-p="' + esc(s.p) + '" data-t="' + esc(s.t) + '" data-d="' + esc(s.d || '') + '" aria-label="Source ' + n + ': ' + esc(s.p) + '">' + n + '</a>'; }).join('<span>,</span>') + '</sup>'; };
  var parts = function (c, p) {
    var L = c.layout || {}, N = c.layout ? CK.nums(CK.byId(c.id)) : {}, li = [], WD = CK.WORD, cc = function (x) { return x ? ', ' + esc(x) : ''; }, np = function (t) { return '<em>' + t + '</em>'; }, K = p.cite;
    // a part's own name opens the chapter that explains it
    var CH = [[/^(Compute dies?)/, 'foundries-and-fabs'], [/^(Memory)$/, 'memory-and-hbm'], [/^(Interposer|Package)/, 'advanced-packaging'], [/^(Substrate)/, 'substrates-and-pcbs']], chap = function (h) { CH.some(function (q) { if (!q[0].test(h)) return false; h = h.replace(q[0], '<a href="../' + q[1] + '/">$1</a>'); return true; }); return h; };
    var row = function (n, head, body, det) { head = chap(head); li.push([n || 99, li.length, '<li>' + (n ? '<b>' + n + '</b>' : '<b class="d-none"></b>') + '<div><span>' + head + '</span><p>' + body + '</p>' + (det ? '<small>' + det + '</small>' : '') + '</div></li>']); }, cnt = function (n) { return n && WD[n] ? W.cap(WD[n]) : ''; };
    // the glossary has entries for HBM, for a node and for nm-class. The first of each on a plate opens it, as words do on the site's other pages
    var said = {}, gl = function (h, key, re) { return said[key] ? h : h.replace(re, function (m) { said[key] = 1; return V.term(key, m); }); }, proc = function (h) { return gl(gl(h, 'nm-class', /7 nm[- ]class/), 'node', /\b(?:3NP|4NP?|N\+?\d[EP]?|\d+ nm)\b(?![- ]class)/); };
    var node = p.node; if (p.foundry && node.indexOf(p.foundry + ' ') === 0) node = node.slice(p.foundry.length + 1);
    var who = p.foundry ? '<strong>' + esc(p.foundry) + '</strong>' + cc(p.foundryCc) + (p.foundryBy ? ', ' + esc(p.foundryBy) : '') : '', nd = (L.dies || []).length, dn = p.compute || p.die.count, pic = /^tpu-8/.test(c.slug) ? ', in Google’s diagram' : '', area = p.die.areaMm2Each ? nf(p.die.areaMm2Each) + ' square millimeters' + (dn > 1 ? ' each' : '') : '', tr = p.die.transistorsB ? nf(p.die.transistorsB) + ' billion transistors' + (dn > 1 ? ' in all' : '') : '';
    var one = (dn || nd) === 1; row(N.die, L.waferScale ? 'Compute die, a whole wafer' : one ? 'Compute die' : 'Compute dies', (who || np('Maker not published')) + (node ? ', ' + V.bit(proc(esc(node))) : '') + (who || node ? mark(p, K.proc) : ''), [[/^910/.test(c.slug) ? cnt(dn) + ', of about 666 square millimeters' + (dn > 1 ? ' each' : '') + ', as SemiAnalysis reports' + mark(p, K.table) : L.waferScale || c.slug === 'gaudi-2' || c.slug === 'tpu-v6e' ? '' : cnt(dn) + pic, area, tr].filter(Boolean).join(', '), c.slug !== '950dt' ? p.gone : ''].filter(Boolean).join('. '));
    var IOD = function (t) { return V.term('i/o die', t); }; if (N.base && c.slug === 'rubin') row(N.base, IOD('I/O dies'), 'Two strips of silicon for the interconnect', '');
    else if (N.base) {
      var IO = IOD('I/O dies'), q = { 'tpu-v7': ['A smaller die for links', 'One, in Google’s diagram'], 'tpu-8t': ['A smaller die for links', 'One, in Google’s diagram'], 'tpu-8i': ['A smaller die for links and collectives', 'One, in Google’s diagram. Collectives are operations in which chips share results.'], jalapeno: [IOD('I/O die'), 'One'], 'mtia-300': ['Network dies', 'Two'], 'mtia-400': ['Control and network dies', 'One for control and the link to the host, and two for networking'], mi455x: ['Fabric and cache dies, and ' + IOD('I/O dies'), 'Two fabric and cache dies under the compute dies, and two I/O dies at the ends'], mi355x: ['Base dies', 'Two, under the compute dies'], mi300x: ['Base dies', 'Four, under the compute dies'], mi325x: ['Base dies', 'Four, under the compute dies'] }[c.slug] || [IO, cnt(L.base.length)];
      row(N.base, q[0], /^950|^tpu|^mtia/.test(c.slug) || !who ? np('Maker not published') : who + mark(p, K.proc), q[1]);
    }
    // one known maker is never printed as the only one
    var makers = p.sup.map(function (s) { return '<strong>' + esc(s[0]) + '</strong>' + cc(s[1]) + mark(p, s[2]); }).join(' and ') + (p.sup.length === 1 ? ', and possibly others' : ''), un = p.unit || 'stacks';
    if ((L.hbm || []).length) row(N.hbm, /^HBM/.test(p.memType) ? gl('HBM', 'hbm', /HBM/) : 'Memory', (p.sup.length ? makers : np('Maker not published')) + (p.memType ? ', ' + gl(esc(p.memType), 'hbm', /HBM/) + mark(p, K.mem) : ''), (c.slug === 'maia-200' ? 'Microsoft gives no stack count, but its photograph shows six' + mark(p, [2]) : c.stacks != null ? cnt(c.stacks) + ' ' + un + pic + (K.table && K.table.length && c.slug !== '910c' ? ', as SemiAnalysis reports' + mark(p, K.table) + (c.slug === 'h20' ? '. Nvidia publishes no count' : '') : '') + (CK.inactive(CK.byId(c.id)) ? ' at work, and a sixth that is filled and does not work' : '') : 'Number of stacks not published') + (c.slug === '950dt' ? '. ' + p.gone : ''));
    else if (p.memType) row(null, 'Memory', gl(esc(p.memType), 'sram', /SRAM/) + mark(p, K.mem), '');
    var asm = p.asm ? '<strong>' + esc(p.asm) + '</strong>' + cc(p.asmCc) + (p.asmBy ? ', ' + esc(p.asmBy) : '') : np('Assembler not published'), pk = p.pkg; if (p.asm && pk.indexOf(p.asm + ' ') === 0) pk = pk.slice(p.asm.length + 1); var pm = p.asm || pk || p.ipNote ? mark(p, K.pkg) : '';
    if (N.ip) row(N.ip, 'Interposer', asm + (pk ? ', ' + esc(pk) : '') + pm, p.ipNote || (/, version not stated/.test(pk) || !pk ? 'Material not published' : ''));
    if (N.br) row(N.br, 'Silicon bridges', asm + pm, 'Number and placement not published');
    if (N.sub) row(N.sub, 'Substrate', np('Maker not published'), c.layout.noBoard ? 'Size not published' : c.layout.substrate[0] + ' × ' + c.layout.substrate[1] + ' mm' + (p.est ? ', estimated' : ''));
    else if (L.waferScale) row(null, 'Package', asm + (pk ? ', ' + esc(pk) : '') + pm, '');
    return li.sort(function (x, y) { return x[0] - y[0] || x[1] - y[1]; }).map(function (x) { return x[2]; }).join('');
  };
  var plate = function (c, p) {
    var fig = '', col = Math.min(phone() ? WN.innerWidth - 40 : 700, 700), k = CK.byId(c.id), K = p.cite;
    if (c.layout) { var kk = c.layout.waferScale ? 2.2 : 7.8, s = null; for (; kk > 0.4; kk -= 0.1) { s = CK.svg(k, { ex: 1, labels: true, dims: false, numbersOnly: true, k: kk }); if (s.w <= col) break; } fig = '<figure class="pl-f">' + CK.apart(k, s) + '<figcaption>' + CK.isoBar(kk, c.layout.waferScale ? 100 : 20) + '<span>' + (p.est ? (!CK.bridges(CK.byId(c.id)).length && (CK.byId(c.id).memory.stacks != null && c.slug !== '950dt' || !(c.layout.hbm || []).length) ? 'Sizes are estimates.' : 'Sizes are estimates, and so are the parts drawn clear.') + ' Heights are drawn thicker than life.' : 'Heights are drawn thicker than life.') + '</span></figcaption></figure>'; }
    else fig = '<p class="pl-n">' + esc(c.maker) + ' has not published the layout of this package.</p>';
    var fact = function (b, u) { return '<div><b>' + b + '</b><span>' + V.bit(u) + '</span></div>'; }, soft = function (t) { return '<em>' + t + '</em>'; }, num = function (v, u, m) { return fact(v == null ? soft('Not published') : nf(v) + mark(p, m), u); };
    // a format the chip does not run, one it runs only as INT8, and one its maker gives only with sparsity, each said
    var rate = function (v, f, m) {
      var n = f === 16 && c.n16 || 'FP' + f, q = 'fp' + f; if (v != null) return num(v, 'TFLOPS, ' + n, m);
      if ((c.sparse || []).indexOf(q) >= 0) return fact(soft('Only with sparsity') + mark(p, m), 'TFLOPS, ' + n);
      if (f === 8 && c.i8 != null) return num(c.i8, 'TOPS, ' + V.term('fp16, fp8 and fp4', 'INT8') + ((c.sup || {})[q] === 'no' ? ' only' : ''), K.i8);
      return (c.sup || {})[q] === 'no' ? fact(soft('Not supported'), n) : fact(soft('Not published'), 'TFLOPS, ' + n);
    };
    // the list's heads stand above the plate and already open three of the terms, but not on a phone, where they are gone
    var used = phone() ? {} : { flops: 1, 'fp16, fp8 and fp4': 1, 'gb/s': 1 }, dot = function (h) { return V.dot(h, 9, used); };
    var other = c.slug === 'h100' ? 'h200' : 'h100';
    return '<div class="pl"><div class="pl-h"><div><h3>' + esc(c.q) + '</h3><p class="pl-k">' + esc(c.maker) + '. ' + W.cap(c.when) + '.' + mark(p, K.date) + '</p></div><button type="button" class="cp" data-shut>Close</button></div>' +
      dot('<p class="pl-d">' + V.bit(esc(ONE[c.slug] || p.target)) + '</p>') + '<div class="pl-b">' + fig + '<ol class="pl-p">' + parts(c, p) + '</ol></div>' +
      dot('<div class="pl-m">' + rate(c.f16, 16, K.f16) + rate(c.f8, 8, K.f8) + rate(c.f4, 4, K.f4) + num(c.gb, 'GB of memory', K.gb) + num(c.bw, 'TB/s of memory bandwidth', K.bw) + num(c.watts, 'watts', K.watts) + '</div>' +
      (p.basis ? '<p class="pl-o">' + V.bit(esc(p.basis.replace(/'/g, '’'))) + '</p>' : '')) + '<p class="pl-g"><a href="#' + c.slug + '-and-' + other + '">Set it beside the ' + (other === 'h100' ? 'H100' : 'H200') + '</a></p>' +
      '<details class="pl-s"><summary>Sources, ' + p.src.length + '</summary><ol>' + p.src.map(function (s) { return '<li>' + esc(s.p) + ', <a href="' + esc(s.u) + '" target="_blank" rel="noopener">' + esc(s.t) + '</a>' + (s.d ? ', ' + esc(s.d) : '') + '</li>'; }).join('') + '</ol></details></div>';
  };
  var shut = function () { $$('.plr', ref).forEach(function (n) { n.remove(); }); $$('.is-open', ref).forEach(function (n) { n.classList.remove('is-open'); $('.nmb', n).setAttribute('aria-expanded', 'false'); }); };
  var openChip = PAGE.openChip = function (sl) {
    var c = W.bySlug(sl), tr = $('#chip-' + sl); shut(); if (!c || !tr) return Promise.resolve(null);
    return load().then(function (L) { tr.classList.add('is-open'); $('.nmb', tr).setAttribute('aria-expanded', 'true'); var r = D.createElement('tr'); r.className = 'plr'; r.innerHTML = '<td colspan="8">' + plate(c, L[sl]) + '</td>'; tr.after(r); return tr; });
  };

  /* ================= the questions: closed on arrival, open in place, one at a time ================= */
  // from 1280 px a chip beside a row of blocks is as large as page.css makes its place, which is 126 px wide at first
  var mini = function (n) { var k = phone() ? +n.getAttribute('data-kp') : +n.getAttribute('data-k'); if (WN.innerWidth >= 1280 && n.closest('.ln')) k *= parseFloat(WN.getComputedStyle(n).width) / 126 || 1; if (n._k === k) return; n._k = k; var c = CK.byId(n.getAttribute('data-id')), l = c.layout ? CK.mini(c.id, c.layout.waferScale ? k * 0.36 : k) : null; n.innerHTML = l ? l.svg : ''; };
  var eye = WN.IntersectionObserver ? new WN.IntersectionObserver(function (l) { l.forEach(function (q) { if (q.isIntersecting) { eye.unobserve(q.target); mini(q.target); } }); }, { rootMargin: '500px 0px' }) : null;
  // the list's pictures load as they come near
  var minis = function (box) { $$('.mini', box).forEach(function (n) { if (n._k || !eye) mini(n); else eye.observe(n); }); };
  var drawIn = function (box) {
    WN.PAIR.clocks(box);
    $$('canvas[data-m]', box).forEach(function (cv) { if (!cv.clientWidth) return; if (cv._size) { cv._size(); if (cv._play) cv._play(); } else WN.MECH.start(cv); }); minis(box);
  };
  var question = function (id, sub) {
    $$('details.q').forEach(function (n) { var on = n.id === id; if (n.open !== on) n.open = on; }); if (id !== 'all') { shut(); } if (!id) return;
    var box = D.getElementById(id);
    // the same choice of one part at a time as the comparison above
    var tabs = $$('.tabs5 a', box); if (tabs.length) { var on = tabs.some(function (a) { return a.getAttribute('data-sub') === sub; }) ? sub : tabs[0].getAttribute('data-sub'); tabs.forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('data-sub') === on); }); $$('[data-of]', box).forEach(function (n) { n.hidden = n.getAttribute('data-of') !== on; }); }
    var more = $('details.more', box); if (more && sub === 'more') more.open = true;
    drawIn(box);
  };

  /* ================= one state, one address. Back returns to the state before, at the place on the page it was left ================= */
  var S = PAGE.S = { a: '950dt', b: 'b200', alias: '', part: '', job: 'training', q: '', sub: '', chip: '', by: '', how: 'arithmetic' }, IDS = ['ahead', 'china', 'measured', 'two-h800s', 'all'];
  var HOW = ['arithmetic', 'memory', 'links', 'software'];
  // the four buttons of "How each one works". The part chosen shows, and its drawings play once
  var how = function (id) {
    var box = $('#how'), was = $('[data-how][aria-selected="true"]', box); if (was && was.getAttribute('data-how') === id) return;
    $$('[data-how]', box).forEach(function (a) { a.setAttribute('aria-selected', a.getAttribute('data-how') === id); }); $$('.hw', box).forEach(function (n) { n.hidden = n.id !== 'how-' + id; }); drawIn(box); if (WN.HOW) WN.HOW.play($('#how-' + id));
  };
  var parse = function (h) {
    var p = h.split('/'), m, o = {}; if (!h) return { a: '950dt', b: 'b200', part: '', q: '', sub: '', chip: '', job: 'training', how: 'arithmetic' };
    if (p[0].indexOf('-and-') > 0) { m = p[0].split('-and-'); if (W.bySlug(m[0]) && W.bySlug(m[1]) && m[0] !== m[1]) o = { a: m[0], b: m[1], part: p[1] || '' }; }
    else if (p[0] === 'good' || p[0] === 'job' && p[1] === 'how') { m = p[0] === 'good' ? p[1] : p[2]; o = { how: HOW.indexOf(m) >= 0 ? m : HOW[0], at: 'how' }; }
    else if (p[0] === 'job') o = { job: p[1] === 'answers' ? 'answers' : 'training', at: 'job' };
    else if (p[0] === 'all' && p[1] && W.bySlug(p[1])) o = { q: 'all', sub: '', chip: p[1] };
    else if (IDS.indexOf(p[0]) >= 0) o = { q: p[0], sub: p[1] || '', chip: '' };
    else if (p[0] === 'sources') { $('#sources').open = true; o = { at: 'sources' }; }
    return o;
  };
  var apply = function (still) {
    var a = W.bySlug(S.a), b = W.bySlug(S.b), P = WN.PAIR.S, pair = P.a !== a || P.b !== b; WN.PAIR.set(a, b, S.alias, still); if (pair || (P.part || '') !== S.part) WN.PAIR.part(S.part, still);
    if (WN.STACKS.S.job !== S.job) WN.STACKS.set(S.job, still); how(S.how); question(S.q, S.sub); if (S.q === 'all' && /^by-/.test(S.sub)) order(S.sub); if (S.q === 'all' && !S.chip) shut();
    return S.q === 'all' && S.chip ? openChip(S.chip) : Promise.resolve(null);
  };
  /* From 1280 px a section that fills the screen lands with the rule over it under the masthead's own, and the others 12 px below it.
     The page moves by its own steps. The browser's smooth scroll was dropped now and then on the first click of a visit, while the
     drawings below were still being made. The place is measured again at every step, a reader's own wheel, touch or key stops it,
     and after 0.7 seconds the page is put there if it has not arrived */
  var run = 0, top = function (n, smooth) {
    if (!n) return; var id = ++run, y0 = WN.scrollY, t0 = 0, at = function () { return Math.max(0, n.getBoundingClientRect().top + WN.scrollY - ($('.masthead').offsetHeight + (n.id === 'duel' || !$('.ix').offsetHeight ? 0 : $('.ix').offsetHeight - 1) + (n.tagName === 'TR' && !phone() ? $('thead', ref).offsetHeight : WN.innerWidth >= 1280 && /^(job|how)$/.test(n.id) ? -1 : 12))); }, go = function (y) { WN.scrollTo({ top: y, behavior: 'instant' }); };
    if (!smooth || STILL) { go(at()); return; }
    var step = function (t) { if (id !== run) return; t0 = t0 || t; var q = Math.min(1, (t - t0) / 460), e = q < 0.5 ? 4 * q * q * q : 1 - Math.pow(2 - 2 * q, 3) / 2; go(y0 + (at() - y0) * e); if (q < 1) WN.requestAnimationFrame(step); else run++; }; WN.requestAnimationFrame(step);
    WN.setTimeout(function () { if (id === run) { run++; go(at()); } }, 700);
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(function (e) { WN.addEventListener(e, function () { run++; }, { passive: true }); });
  var show = PAGE.show = function (o, h, how) {
    how = how || {}; var from = how.keep, y0 = from ? from.getBoundingClientRect().top : 0, k;
    try { WN.history.replaceState({ s: Object.assign({}, S), y: WN.scrollY }, ''); } catch (e) { } if (!('alias' in o) && 'a' in o) o.alias = ''; for (k in o) S[k] = o[k];
    var p = apply(false); try { WN.history.pushState({ s: Object.assign({}, S), y: null }, '', h ? '#' + h : here()); } catch (e) { }
    if (from) WN.scrollBy({ top: from.getBoundingClientRect().top - y0, behavior: 'instant' });
    p.then(function (tr) { if (tr) top(tr, true); else if (how.to) top(typeof how.to === 'string' ? $(how.to) : how.to, true); });
  };
  WN.addEventListener('popstate', function (e) {
    var st = e.state, o = st && st.s ? st.s : parse(decodeURIComponent(WN.location.hash.slice(1))), k; for (k in o) if (k in S) S[k] = o[k];
    apply(true).then(function (tr) { if (st && st.y != null) WN.scrollTo({ top: st.y, behavior: 'instant' }); else land(o, tr); });
  });
  var land = function (o, tr) { if (tr) top(tr); else if (o.q) top(D.getElementById(o.q)); else if (o.at) top(D.getElementById(o.at)); else if (o.part) top($('#panel')); };

  D.addEventListener('click', function (e) {
    var t = e.target.closest ? e.target : null, x, n, id; if (!t || t.closest('#cp-search')) return;
    if ((x = t.closest('a[data-k], a[data-t]')) && !e.metaKey && !e.ctrlKey && !e.shiftKey) { e.preventDefault(); if (mk === x && !tip.hidden && e.detail && x.closest('sup') == null) hide(); else show_(x); return; }
    if ((x = t.closest('.gl-term'))) { term(x); return; }
    if (!t.closest('.tip')) hide();
    if ((x = t.closest('[data-all]'))) { e.preventDefault(); n = $('.pl-s', x.closest('.pl')); n.open = true; n.scrollIntoView({ block: 'center', behavior: STILL ? 'instant' : 'smooth' }); return; }
    if ((x = t.closest('[data-copy]'))) { copy(x, e); return; }
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    // a question
    if ((x = t.closest('details.q > summary'))) { e.preventDefault(); n = x.parentNode; id = n.id; if (n.open) show({ q: '', sub: '', chip: '' }, '', { keep: x }); else show({ q: id, sub: '', chip: '' }, id, { keep: x, to: n }); return; }
    if ((x = t.closest('details.q .tabs5 a'))) { e.preventDefault(); show({ sub: x.getAttribute('data-sub') }, S.q + '/' + x.getAttribute('data-sub')); return; }
    // the comparison
    if ((x = t.closest('[data-part]'))) { e.preventDefault(); id = x.getAttribute('data-part'); var was = S.part; show({ part: id }, W.address(WN.PAIR.S.a, WN.PAIR.S.b) + (id ? '/' + id : ''), id ? (was ? {} : { to: '#panel' }) : { to: '#duel' }); return; }
    if ((x = t.closest('[data-how]'))) { e.preventDefault(); id = x.getAttribute('data-how'); show({ how: id }, 'job/how' + (id === HOW[0] ? '' : '/' + id)); return; }
    if ((x = t.closest('[data-job]'))) { e.preventDefault(); show({ job: x.getAttribute('data-job') }, 'job' + (x.getAttribute('data-job') === 'answers' ? '/answers' : '')); return; }
    // the list of chips
    if ((x = t.closest('.nmb'))) { e.preventDefault(); id = x.closest('tr').id.slice(5); if (S.chip === id) show({ chip: '' }, 'all'); else show({ q: 'all', chip: id }, 'all/' + id, { keep: x }); return; }
    if (t.closest('[data-shut]')) { n = D.getElementById('chip-' + S.chip); show({ chip: '' }, 'all', { to: n }); return; }
    if ((x = t.closest('a[href^="#"]')) && !x.closest('.src5, .skip')) { e.preventDefault(); var h = x.getAttribute('href').slice(1), o = parse(h); if (h === 'duel') { show({ part: '' }, '', { to: '#duel' }); return; } o.alias = ''; show(o, h, { to: o.a ? (o.part ? '#panel' : '#duel') : o.q && !o.chip ? '#' + o.q : o.at && o.at !== 'sources' ? '#' + o.at : null }); }
  });
  PAGE.start = function () {
    try { WN.history.scrollRestoration = 'manual'; } catch (e) { }
    var h = decodeURIComponent(WN.location.hash.slice(1)), o = parse(h), k, st = WN.history.state; if (st && st.s) o = st.s; for (k in o) if (k in S) S[k] = o[k];
    WN.STACKS.build(); drawIn($('#how')); apply(true).then(function (tr) { D.documentElement.classList.remove('wait'); PAGE.ready = true; if (st && st.y != null) { WN.scrollTo(0, st.y); return; }
      // the page's faces can come later than this and move what stands above, so the page lands once more when they are in, unless the reader has moved it
      land(o, tr); var r = run, y = WN.scrollY; if (y && D.fonts) D.fonts.ready.then(function () { WN.requestAnimationFrame(function () { if (run === r && Math.abs(WN.scrollY - y) < 2) land(o, tr); }); }); });
    var again = function () { WN.PAIR.redraw(); WN.STACKS.build(); drawIn($('#how')); if (S.q) drawIn(D.getElementById(S.q)); if (S.chip) openChip(S.chip); };
    // from 1280 px the sections follow the window's height. The one under the masthead, and how far into it the reader is, are kept, so that a
    // window made shorter or taller leaves the reader at the same place: at once, and again when the drawings have followed
    var parts = $$('#duel, #panel, #job, #how, #asks'), hold = null, vw = WN.innerWidth, vh = WN.innerHeight, note = function () { if (WN.innerWidth !== vw || WN.innerHeight !== vh) return; hold = null; parts.forEach(function (n) { var t = n.getBoundingClientRect(); if (t.height && (!hold || t.top < 78 + $('.ix').offsetHeight)) hold = [n, t.top]; }); };
    var stay = function () { var y = hold && WN.innerWidth >= 1280 && WN.scrollY > 0 ? hold[0].getBoundingClientRect().top - hold[1] : 0; if (Math.abs(y) >= 0.5) WN.scrollBy({ top: y, behavior: 'instant' }); };
    WN.addEventListener('scroll', note, { passive: true }); if (WN.ResizeObserver) new WN.ResizeObserver(note).observe($('#main') || D.body);
    // a phone's bars come and go and change the height alone, which moves nothing there. From 1280 px the drawings follow the height too
    var lw = WN.innerWidth, lh = WN.innerHeight, tm; WN.addEventListener('resize', function () { vw = WN.innerWidth; vh = WN.innerHeight; if (WN.innerWidth === lw && (lw < 1280 || WN.innerHeight === lh)) return; lw = WN.innerWidth; lh = WN.innerHeight; stay(); WN.clearTimeout(tm); tm = WN.setTimeout(function () { again(); stay(); }, 120); });
    // light or dark, by the site's own switch (build/masthead.js), which keeps the choice. Everything drawn is drawn again in the page's colors
    var html = D.documentElement;
    WN.CP_FLIP = function (flip) {
      var go = function () { flip(); hide(); again(); }; if (!D.startViewTransition || STILL) { go(); return; }
      html.classList.add('theme-fade'); var end = function () { html.classList.remove('theme-fade'); }; try { D.startViewTransition(go).finished.then(end, end); WN.setTimeout(end, 1500); } catch (e) { end(); go(); }
    };
  };
  PAGE.start();
})();
