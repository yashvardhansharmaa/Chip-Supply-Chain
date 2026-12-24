/* chips6: the page's markup for a pair, from words.js. Runs in the page and in the build, so the HTML that arrives already
   holds the first pair and nothing jumps when the scripts wake. */
(function (root) {
  'use strict';
  var make = function (W) {
    var V = {}, nf = W.nf;
    var esc = V.esc = function (s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); };
    // a number format never breaks at its hyphen
    var bit = V.bit = function (h) { return h.replace(/gpt-oss 120B|DeepSeek-(?:R1|V3)|Llama (?:2|3\.3) 70B|TPU (?:v\d[a-z]?|8[ti])\b|Maia \d00\b|MTIA (?:v2|\d00)\b|Gaudi \d\b|WSE-3 Turbo|MTT S5000|Siyuan 590|GLM \d(?:\.\d)?|Kimi K[\d.]+\d|Muse Spark 1\.3|\b\d+ nm(?:-class)?/g, '<span class="nb">$&</span>').replace(/\b(\d{1,2}) (January|February|March|April|May|June|July|August|September|October|November|December)\b/g, '$1\u00a0$2').replace(/\b(4|8|16)-bit\b/g, '<span class="nb">$1-bit</span>'); };
    // a source mark: [[key]] in the words, a number on the page, the document itself where the reader taps
    var sup = V.sup = function (keys) { return '<sup>' + keys.map(function (k) { var s = W.src(k); return '<a href="#s' + s.i + '" data-k="' + k + '" aria-label="Source ' + s.i + ': ' + esc(s.p) + '">' + s.i + '</a>'; }).join('<span>,</span>') + '</sup>'; };
    var txt = V.txt = function (t) { return bit(esc(t)).replace(/((?:\[\[\w+\]\])+)/g, function (m) { return sup(m.slice(2, -2).split(']][[')); }); };
    // a button cannot run from one line to the next, so a term of two words is a span that acts as one
    V.term = function (key, word) { var two = /[a-z] [a-z]/.test(word); return (two ? '<span role="button" tabindex="0"' : '<button type="button"') + ' class="gl-term" data-term="' + key + '">' + word + (two ? '</span>' : '</button>'); };
    /* the terms this page opens with the glossary's box (data/glossary.json), the ones a first screen needs most at the top.
       dot() marks each at its first place in a piece of the page: at most `max` of them, and none that `used` already holds */
    var TERMS = [['token', /\btokens?\b/], ['mlperf', /\bMLPerf\b/], ['nvlink', /\bNVLink\b/], ['flops', /\bT?FLOPS\b|\b[Cc]ompute\b/], ['memory bandwidth', /\b[Mm]emory bandwidth\b/], ['fp16, fp8 and fp4', /\b(?:FP16|BF16|FP8|FP4|16-bit|INT8)\b/], ['sparsity', /\bsparsity\b/],
      ['prefill and decode', /\b(?:prefill|decode)\b/], ['interconnect', /\b[Ii]nterconnect\b/], ['tpp', /\bTPP\b/], ['sram', /\bSRAM\b/], ['rack', /\bracks?\b/], ['training', /\b(?:training|fine-tune)\b/], ['inference', /\binference\b/], ['gb/s', /\b[GT]B\/s/]];
    var CLOSED = /^(?:a|sup|button|summary|h[1-6]|svg|b|strong|small|i|em|th|label)$/;
    V.dot = function (html, max, used) {
      var part = String(html).split(/(<[^>]+>)/), open = [], deep = 0, on; used = used || {};
      part.forEach(function (t, i) { var m = /^<(\/?)([a-z][a-z0-9]*)/.exec(t); if (i % 2) { if (m && CLOSED.test(m[2])) deep += m[1] ? -1 : 1; } else if (!deep && t) open.push(i); });
      on = TERMS.filter(function (q) { return !used[q[0]] && open.some(function (i) { return q[1].test(part[i]); }); }).slice(0, max);
      open.forEach(function (i) {
        var t = part[i], out = '', at, m; do { at = null; on.forEach(function (q) { if (used[q[0]]) return; m = q[1].exec(t); if (m && (!at || m.index < at[1].index)) at = [q[0], m]; });
          // the word keeps what follows it, a stop or an ’s, on its line
          if (at) { used[at[0]] = 1; m = at[1]; var end = /^[^\s<]*/.exec(t.slice(m.index + m[0].length))[0]; out += t.slice(0, m.index) + (/[a-z] [a-z]/.test(m[0]) ? V.term(at[0], m[0]) + end : '<span class="nb">' + V.term(at[0], m[0]) + end + '</span>'); t = t.slice(m.index + m[0].length + end.length); } } while (at);
        part[i] = out + t;
      });
      return part.join('');
    };
    // a data sheet, which has no number in the list of sources
    var sheet = V.sheet = function (s, label) { return '<a href="' + esc(s.u) + '" target="_blank" rel="noopener" data-p="' + esc(s.p) + '" data-t="' + esc(s.t) + '" data-d="' + esc(s.d || '') + '">' + esc(label || s.p) + '</a>'; };
    var CHEV = '<svg viewBox="0 0 12 8" aria-hidden="true"><path d="M1.5 1.5 6 6l4.5-4.5"/></svg>';
    // a name in the question is a box that opens a list, and looks like one
    var pick = function (c, s, end) { return '<span class="nb"><button type="button" class="pk" data-pick="' + s + '" aria-haspopup="dialog" title="Choose another chip" aria-label="' + esc(c.q) + ', choose another chip">' + esc(c.q) + CHEV + '</button>' + (end || '') + '</span>'; };
    V.question = function (a, b) { return 'Is ' + esc(a.mk) + ' ' + pick(a, 'a') + ' <span class="nb">as good as</span> ' + (a.mk === b.mk ? (b.the ? 'the ' : '') : esc(b.mk) + ' ') + pick(b, 'b', '?'); };
    /* the first screen: an answer, its limit, and one plain link to the rest */
    V.answer = function (r, alias) {
      var l = r.sheets || (!r.test && /On paper/.test(r.yes) ? r.src : []), sheets = l.length ? '<sup>' + l.slice(0, 4).map(function (s, i) { return sheet(s, 'abcd'.charAt(i)); }).join('<span>,</span>') + '</sup>' : '';
      return (alias ? '<p class="al">' + esc(alias) + '</p>' : '') + V.dot('<p class="yes">' + txt(r.yes).replace('@@', sheets) + (r.sheets ? '' : sheets) + '</p><p class="lim">' + txt(r.lim) + (r.sheets && r.yes.indexOf('@@') < 0 ? sheets : '') + '</p>', 3, { 'gb/s': 1 }) + '<p class="lk"><a href="#' + r.address + '/' + r.part + '" data-part="' + r.part + '">' + r.link + '</a></p>';
    };
    var pale = function (c) { return c.layout && (c.id === 'huawei-ascend-950dt' || (c.layout.hbm || []).length && c.stacks == null); };
    /* under the drawings. Three makers publish their package's size, and a chip with no drawing has none to estimate */
    var shot = function (c) { return !pale(c); }; // its parts stand where a picture shows them
    V.est = function (a, b) {
      var S = /^Published figures cannot say/.test(W.answer(a, b).yes) ? 'Size is not speed.' : '', l = [a, b].filter(pale), e = [a, b].filter(function (c) { return c.layout && c.layout.estimated && !c.layout.publishedSize; }); if (!a.layout && !b.layout) return '';
      return !e.length ? S : (S ? S + ' ' : '') + (e.length > 1 ? (e.every(shot) ? 'Sizes are estimates.' : l.length ? 'Sizes are estimates, and so are the parts drawn clear.' : 'Sizes in the picture are estimates.') : shot(e[0]) ? W.cap(W.ps(e[0])) + ' size is an estimate.' : l.length ? W.cap(W.ps(e[0])) + ' size is an estimate, and so are the parts drawn clear.' : 'In the picture, ' + W.ps(e[0]) + ' size is an estimate.');
    };
    /* six figures side by side under the answer. The larger of two is garnet, but for power, where larger is not better. A figure's
       letter is its source, and carries on from the answer's own letters */
    var SIX = [['Compute, ', 'FP16', 'TFLOPS', 'f16'], ['Compute, ', 'FP8', 'TFLOPS', 'f8'], ['Memory', '', 'GB', 'gb'], ['', 'Memory bandwidth', 'TB/s', 'bw'], ['', 'Interconnect', 'TB/s', 'lk'], ['Power', '', 'watts', 'watts']];
    var TM = { FP16: 'fp16, fp8 and fp4', 'Memory bandwidth': 'memory bandwidth', Interconnect: 'interconnect' };
    var none = function (c, k) { return k === 'f16' ? (c.sparse ? 'With sparsity only' : c.f4 != null ? 'FP4 only' : 'Not published') : k === 'f8' && (c.sup || {}).fp8 === 'no' ? 'Not supported' : k === 'lk' && c.lkt ? c.lkt : 'Not published'; };
    // a source has one letter on the first screen and in the figure under it, given in the order of the table
    var letters = function (r, cs) {
      var url = (r.sheets || (!r.test && /On paper/.test(r.yes) ? r.src : []) || []).slice(0, 4).map(function (s) { return s.u; });
      SIX.forEach(function (q) { cs.forEach(function (c) { var s = (c.src[q[3]] || [])[0]; if (s && c[q[3]] != null && url.indexOf(s.u) < 0) url.push(s.u); }); });
      return function (c, k) { var s = (c.src[k] || [])[0]; if (!s) return ''; var i = url.indexOf(s.u); if (i < 0) i = url.push(s.u) - 1; return '<sup>' + sheet(s, 'abcdefghijklmnopqrstuvwxyz'.charAt(i)) + '</sup>'; };
    };
    // third: a chip added to the two of the question, or nothing
    V.six = function (r, third) {
      var cs = [r.a, r.b].concat(third || []), mark = letters(r, cs);
      return '<table class="six' + (third ? ' tri' : '') + '"><thead><tr><td>' + (third ? '' : '<button type="button" class="pk ad" data-pick="c" aria-haspopup="dialog">Add a chip</button>') + '</td>' + cs.map(function (c, i) { return '<th scope="col">' + esc(c.s) + (i === 2 ? '<button type="button" class="rm" data-drop aria-label="Remove ' + esc(c.s) + '">Remove</button>' : '') + '</th>'; }).join('') + '</tr></thead><tbody>' + SIX.map(function (q) {
        var k = q[3], v = cs.map(function (c) { return c[k] == null ? null : k === 'lk' ? +(c.lk / 1000).toFixed(4) : c[k]; }), has = v.filter(function (n) { return n != null; }), m = Math.max.apply(null, has.concat(0)), lead = has.length > 1 && has.filter(function (n) { return n === m; }).length === 1;
        return '<tr><th scope="row">' + q[0] + (TM[q[1]] ? V.term(TM[q[1]], q[1]) : q[1]) + '<small>' + q[2] + '</small></th>' + v.map(function (n, i) {
          return n == null ? '<td class="no">' + esc(none(cs[i], k)) + '</td>' : '<td' + (lead && n === m && k !== 'watts' ? ' class="top"' : '') + '><b>' + nf(n) + '</b>' + (k === 'f16' && cs[i].n16 === 'BF16' ? '<em>BF16</em>' : '') + mark(cs[i], k) + '<i style="--w:' + Math.max(1.5, n / m * 100).toFixed(1) + '%"></i></td>';
        }).join('') + '</tr>';
      }).join('') + '</tbody></table>';
    };
    /* the chips above, for one job: what is drawn, in its own unit. Training is drawn in FP8 where every chip has a figure for it, or else in
       the first format all of them share */
    V.job = function (r, third, job) {
      var cs = [r.a, r.b].concat(third || []), F = [['f8', 'FP8'], ['f16', 'FP16'], ['f4', 'FP4']], n = function (k) { return cs.filter(function (c) { return c[k] != null; }).length; }, k = 'bw', word = 'Memory bandwidth', unit = 'TB/s';
      if (job === 'training') { var f = F.filter(function (q) { return n(q[0]) === cs.length; })[0] || F.slice().sort(function (x, y) { return n(y[0]) - n(x[0]); })[0], bf = cs.filter(function (c) { return c.f16 != null && c.n16; }).map(function (c) { return c.n16; }); k = f[0]; word = 'Compute in ' + (k !== 'f16' ? f[1] : bf.indexOf('BF16') >= 0 ? (bf.indexOf('FP16') >= 0 ? '16-bit formats' : 'BF16') : 'FP16'); unit = 'TFLOPS'; }
      var v = cs.map(function (c) { return c[k]; }), has = v.filter(function (x) { return x != null; }), m = Math.max.apply(null, has.concat(0)), top = has.length > 1 && has.filter(function (x) { return x === m; }).length === 1 ? v.indexOf(m) : -1, step = m ? W.sheet(m) : 1, mark = letters(r, cs);
      return { cs: cs, v: v, max: m, top: top, step: step, title: word + ', ' + unit, note: m ? 'Each sheet is ' + nf(step) + ' ' + unit + '.' : '', names: cs.map(function (c, i) {
        return '<div data-c' + (i === top ? ' class="is-key"' : '') + ' style="left:calc(50% + ' + (i - (cs.length - 1) / 2) + ' * min(' + (100 / cs.length).toFixed(2) + '%, var(--gap, 270px)))">' + (v[i] == null ? '<b class="nil6">Not published</b>' : '<b>' + nf(v[i]) + '<sup>' + mark(c, k).replace(/<\/?sup>/g, '') + '</sup></b>') + '<strong>' + esc(c.s) + '</strong><span>' + esc(c.maker) + '</span></div>'; }).join('') };
    };
    V.next = '<nav class="nx" aria-label="More on this page"><a href="#china">Can they be sold to China?</a> <a href="#ahead">How much faster is Nvidia’s newest chip?</a> <a href="#all">All 38 chips</a></nav>';
    var cell = function (s, who, v, sub, w) { return '<div class="d-n ' + (w ? 'd-w ' : '') + s + '"><span>' + who + '</span><b>' + v + '</b>' + (sub ? '<small>' + sub + '</small>' : '') + '</div>'; };
    var num = function (r, x, y, ua, ub, la, lb) { return cell('a', esc(la || r.a.s), x, ua) + cell('b', esc(lb || r.b.s), y, ub); };
    var num2 = function (r, x, y, ua, ub) { return cell('a', esc(r.a.s), x, ua, 1) + cell('b', esc(r.b.s), y, ub, 1); };
    // a test is drawn as plain bars, one under the other from one edge, or as clocks where it counts minutes. Figures on paper are
    // drawn as stacks of paper. In every other picture the order is the picture, the name, the number
    var bars = function (l, v, x, y) { var m = Math.max(x, y); return '<div class="brs" style="--n:' + Math.max.apply(null, v.map(function (s) { return s.replace(/\D/g, '').length * 0.63 + s.replace(/\d/g, '').length * 0.28; })).toFixed(2) + '">' + [x, y].map(function (q, i) { return '<div class="br ' + 'ab'.charAt(i) + '"><span>' + esc(l[i]) + '</span><p><i style="width:calc((100% - var(--nw)) * ' + (q / m).toFixed(4) + ')"></i><b>' + v[i] + '</b></p></div>'; }).join('') + '</div>'; };
    var clocks = function (x, y) { return [x, y].map(function (v, i) { return '<div class="d-f ' + 'ab'.charAt(i) + '"><canvas data-dial="' + v + '"></canvas></div>'; }).join(''); };
    // how much one sheet of paper stands for, so that the taller stack has between 12 and 40
    W.sheet = function (m) { var p = Math.pow(10, Math.floor(Math.log(m) / Math.LN10) - 1), l = [0.5, 1, 2, 2.5, 5, 10, 20], i; for (i = 0; i < l.length; i++) if (m / (p * l[i]) <= 40) return +(p * l[i]).toPrecision(3); return p * 20; };
    var stacks = function (f) { return '<div class="duo" data-duo="' + f + '" aria-hidden="true"></div>'; };
    // whose number it is: each chip, or how many chips together
    V.who = function (t, c) {
      if (t.id === 'deepseek') return c.id === 'nvidia-b200' ? 'Nvidia, B200 generation, first shipped 2024' : 'Huawei Ascend 950DT, on sale since 2026';
      if (t.id === 'train-1024') return '1,024 ' + (c.id === 'nvidia-b200' ? 'B200s in racks' : W.pl(c));
      return t.n === 1 ? (t.kind === 'sums' ? '' : 'Each ') + c.s : (t.n === 8 ? 'Eight' : nf(t.n)) + ' ' + W.pl(c);
    };
    /* what each chip did in the test. The picture says what it shows, who ran it and when */
    V.proof = function (r) {
      if (r.test.ixt) {
        var m = r.test.ixt, side = function (l) { return l.map(function (q) { return '<a href="' + esc(q.u) + '" target="_blank" rel="noopener">' + bit(esc(q.t)) + '</a>'; }).join(', '); }, nm2 = function (c) { return W.cap(W.kept(c).replace(/^the /, '')); };
        return '<p class="d-cap">Models on which each chip was ahead, in results SemiAnalysis publishes, December 2026' + sup(['ixi']) + '</p>' + num(r, m.a.length, m.b.length, side(m.a), side(m.b), nm2(r.a), nm2(r.b));
      }
      var t = r.test, x = t.v[r.a.id], y = t.v[r.b.id], src = sup([t.src[0]]);
      return '<p class="d-cap">' + bit(esc(t.cap)) + src + '</p>' + (t.kind === 'minutes' && Math.max(x, y) >= 3 ? clocks(x, y) + num(r, t.fmt(x), t.fmt(y), '', '', V.who(t, r.a), V.who(t, r.b)) : bars([V.who(t, r.a), V.who(t, r.b)], [t.fmt(x), t.fmt(y)], x, y));
    };
    V.PARTS = [['test', 'The test'], ['arithmetic', 'Compute'], ['memory', 'Memory'], ['links', 'Interconnect']]; // the first word of each is its address
    V.parts = function (r) { return V.PARTS.filter(function (p) { return p[0] !== 'test' || r.test; }).map(function (p) { return p[0] !== 'test' ? p : r.test.id === 'deepseek' ? ['test', 'The service'] : r.link === 'About these results' ? ['test', 'The results'] : p; }); };
    var SKIP = { 'google-tpu-8t': 1, 'google-tpu-8i': 1, 'openai-jalapeno': 1, 'microsoft-maia-200': 1, 'meta-mtia-400': 1, 'meta-mtia-300': 1, 'intel-gaudi3': 1, 'intel-gaudi2': 1 };
    var nots = function (t) { return '<p class="nof">' + bit(esc(t)) + '</p>'; };
    var own = function (c) { return c.f8 != null ? nf(c.f8) + ' TFLOPS in FP8' : c.f16 != null ? nf(c.f16) + ' TFLOPS in ' + (c.n16 || 'FP16') : c.f4 != null ? nf(c.f4) + ' TFLOPS in FP4' : c.sparse ? 'Only with sparsity' : ''; };
    W.links = function (a, b) {
      var q = W.ratio(a.lk, b.lk), A = W.cap(W.ps(a)), B = W.ps(b);
      if (q.k === 'same') return A + ' interconnect is as fast as ' + B + '.';
      if (q.k === 'almost' || q.k === 'similar') return A + ' interconnect is about as fast as ' + B + '.';
      if (q.k === 'less') return A + ' interconnect is slower than ' + B + '.';
      if (q.k === 'more') return A + ' interconnect is faster than ' + B + '.';
      return A + ' interconnect carries ' + q.t + ' as much as ' + B + '.';
    };
    // one part of the comparison: what to say on the left, the picture on the right
    V.part = function (r, id) {
      var a = r.a, b = r.b, p = W.prec(a, b), say = [], pic = '', ds = r.test && r.test.id === 'deepseek', P = function (t) { return '<p>' + txt(t) + '</p>'; };
      // whose figures these are, each opening its data sheet
      var from = function (key) { var l = [a, b].map(function (c) { return (c.src[key] || [])[0]; }).filter(Boolean), u = []; l.forEach(function (s) { if (!u.some(function (q) { return q.u === s.u; })) u.push(s); }); return u.length ? ' Figures from ' + W.join(u.map(function (s) { return sheet(s, s.p + (u.filter(function (q) { return q.p === s.p; }).length > 1 ? ' on the ' + (s === l[0] ? a.s : b.s) : '')); })) + '.' : ''; };
      var note = function (l) { l.forEach(function (n) { say.push('<p class="df">' + txt(n) + '</p>'); }); }, more = function (label, h) { if (h) say.push('<details class="more"' + (say.length ? '' : ' open') + '><summary>' + label + '</summary>' + h + '</details>'); };
      if (id === 'test') {
        say = r.how.map(P); if (r.def) note([r.def]);
        more(r.more.length && !r.extra.length ? 'Other tests of the two' : 'More about these two', r.extra.map(P).join('') + (r.more.length ? '<table class="ts"><thead><tr><th></th><th>' + esc(a.s) + '</th><th>' + esc(b.s) + '</th></tr></thead><tbody>' + r.more.map(function (m) { return '<tr><td>' + bit(esc(m.l)) + sup([m.src.k]) + '</td><td>' + m.a + '</td><td>' + m.b + '</td></tr>'; }).join('') + '</tbody></table>' : ''));
        pic = V.proof(r);
      } else if (id === 'arithmetic') {
        say.push(P((p ? W.cap(W.nm(a)) + ' has ' + W.arith(a, b) + '. ' : '') + 'Compute matters most for training, and for the prefill stage of inference when prompts are long.[[read]][[train]]'));
        note(W.basis(a, b));
        var zero = p ? [a, b].filter(function (c) { return SKIP[c.id]; }).map(function (c) { return c.id === 'openai-jalapeno' ? 'SemiAnalysis' : c.maker; }).filter(function (m, i, l) { return l.indexOf(m) === i; }) : [];
        pic = p ? '<p class="d-cap">' + bit('On paper: ' + p.word + ' TFLOPS') + '</p>' + stacks('arith') + num(r, nf(p.a), nf(p.b)) + '<p class="ky">Each sheet is ' + nf(W.sheet(Math.max(p.a, p.b))) + ' TFLOPS.' + (zero.length ? ' ' + W.join(zero) + (zero.length > 1 ? ' do not say whether their figures include' : ' does not say whether its figure includes') + ' sparsity.' : '') + from(p.key) + '</p>'
          : nots(W.whyArith(a, b)) + (own(a) || own(b) ? num2(r, bit(own(a)) || 'No figure published', bit(own(b)) || 'No figure published') : '');
      } else if (id === 'memory') {
        var M = W.memory(a, b, true), gb = function (c) { return c.gb == null ? 'Size not published' : nf(c.gb) + ' GB beside the chip' + (c.gbNote ? ', ' + c.gbNote : ''); };
        say.push(P((M ? W.cap(W.nm(a)) + ' has ' + M + '. ' : '') + 'Memory bandwidth matters most for the decode stage of inference.[[read]][[cts]]'));
        say.push('<p class="df">Parts and memory makers of ' + W.nm(a).replace(/(\S+(?: \S+)?)$/, '<a href="#all/' + a.slug + '">$1</a>') + ' and ' + W.nm(b).replace(/(\S+(?: \S+)?)$/, '<a href="#all/' + b.slug + '">$1</a>') + '</p>');
        pic = M ? '<p class="d-cap">On paper: memory bandwidth in TB/s</p>' + stacks('mem') + num(r, nf(a.bw), nf(b.bw), gb(a), gb(b)) + '<p class="ky">Each sheet is ' + nf(W.sheet(Math.max(a.bw, b.bw))) + ' TB/s.' + from('bw') + '</p>' : nots(W.whyMemory(a, b));
      } else {
        var both = a.lk != null && b.lk != null, any = a.lk != null || b.lk != null || a.lkb || b.lkb, kinds = [a, b].map(function (c) { return c.lkw; }), mine = function (k) { return [a, b].filter(function (c) { return c.lkw === k; }); };
        say.push(P((both ? W.links(a, b) + ' ' : '') + 'Large models are split across many chips, which pass results to each other over the interconnect.'));
        note([].concat(kinds.indexOf('switch') >= 0 ? ['NVLink goes to shared switches, so two chips can use all of it.'] : [], mine('mesh').length ? [W.cap(W.join(mine('mesh').map(W.ps))) + ' links go to seven other chips, one each.'] : [], mine('near').length ? [W.cap(W.join(mine('near').map(W.ps))) + ' links go to the chips next to ' + (mine('near').length > 1 ? 'them.' : 'it.')] : []));
        if (r.own.links) r.extra.forEach(function (x) { say.push(P(x)); });
        pic = '<p class="d-cap">On paper: one chip’s interconnect bandwidth, in and out together</p>' + (any ? stacks('links') : '') + [a, b].map(function (c, i) { return cell('ab'.charAt(i), esc(c.s), esc(c.lkt).replace(/ at ([\d,.]+ [GT]b\/s|[\d,.]+ GB\/s)/, ' at <span class="nb">$1</span>'), esc(c.lks), !/^\d/.test(c.lkt)); }).join('') + '<p class="ky">' + (any ? 'Each line is 50 GB/s.' : '') + from('lk') + '</p>';
      }
      if (id !== 'test' && !r.test && id === 'arithmetic' && !r.own.links) { more('More about these two', r.extra.map(P).join('')); }
      return { say: say.join(''), pic: pic };
    };
    V.panel = function (r, id) {
      var q = V.part(r, id), used = {}; q.say = V.dot(q.say, 3, used); q.pic = V.dot(q.pic, 2, used);
      return '<div class="tabs5" role="tablist" aria-label="What to compare">' + V.parts(r).map(function (p) { return '<a role="tab" href="#' + r.address + '/' + p[0] + '" data-part="' + p[0] + '" aria-selected="' + (p[0] === id) + '">' + p[1] + '</a>'; }).join('') + '<a class="shut" href="#' + r.address + '" data-part="">Close</a></div><div class="two"><div class="sy">' + q.say + '<p class="sr"><button type="button" class="cp" data-copy="answer">Copy the answer with its source</button></p></div><div class="pc proof">' + q.pic + '</div></div>';
    };
    var est = function (c) { return c.layout && c.layout.estimated && !c.layout.publishedSize; };
    // when it came out: the year it first shipped or was in service, else what is known
    V.year = function (c) { return c.first ? (/ by \d/.test(c.short) ? 'by ' : '') + c.first : c.short === 'not yet out' ? c.short : 'announced ' + c.year; };
    // beside each drawing, its name and its year. Where there is no drawing, an empty outline, the name and the reason
    V.side = function (c) { return c.layout ? '<p class="d-cn"><b>' + esc(c.s) + '<i>' + V.year(c) + '</i></b></p>' : '<svg class="d-none" viewBox="0 0 74 42" aria-hidden="true"><path d="M37 1.5 72.500 21 37 40.500 1.500 21z" fill="none" stroke="#8c8a84" stroke-dasharray="4 3"/></svg><div><p class="d-cn"><b>' + esc(c.s) + '<i>' + V.year(c) + '</i></b></p><p class="cd">' + esc(c.maker) + ' has not published this package.</p></div>'; };
    return V;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.PAIR_VIEW = make(root.PAIR_WORDS);
})(this);
