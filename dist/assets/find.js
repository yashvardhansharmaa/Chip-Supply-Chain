/* the site's search on a page without the app: build/find.js makes this from src/app.js */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); }, reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var safeUrl = function (u) { var v = String(u == null ? '' : u).trim(); return /^(https?:|mailto:|#|\/|(\.\.\/)+|[a-z0-9-]+\/)/i.test(v) ? esc(v) : '#'; }; // data-fed link targets may only be web links, mail, fragments or site paths (a page's own, as ../#/suppliers or lithography/#…, since 28 Oct 2026)
  var clip = function (s, n) {
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    var t = s.slice(0, n + 1), sp = t.lastIndexOf(' ');
    t = sp > n * 0.6 ? t.slice(0, sp) : s.slice(0, n);
    return t.replace(/[\s,;:.\-–—(]+$/, '') + '…';
  };
  var PRE = (function () { var module = { exports: {} };
/* The route before boot. build/build.js inlines this file into <head> (the PREROUTE placeholder in src/template.html), where it runs
   before any of the body has arrived. It reads the address by the router's own rules (src/app.js Router.route) and sets
   <html data-route="walk|stack|suppliers|controls|glossary"> (and data-sub="exposure" for the China revenue
   panel, data-sub="country" for the Suppliers By country tab). The template's CSS then shows only that view while the rest of the file streams in, so the view a reader asked
   for paints as soon as its own markup has arrived. boot() takes over with the router's hidden attributes and html.booted.
   On The Chain it also sets <html data-chain>: "contents" for #/chain, or the chapter that holds the anchor, read from the
   anchor's id (every id in a chapter starts with the chapter's id, or with fig-, cite- or cite-fig- and the chapter's id),
   so one chapter paints and no other; an id it cannot place waits as "pending" until its element has arrived.
   The build runs route() over every id on the page and warns when one would open a view, or a chapter, other than the one it sits in.
   An address of a chapter merged away (build/retired-chapters.js: the old chapter's id, its sections and figures, and its step
   of the walk) is swapped for the merged chapter's nearest one before anything else reads it (moved()),
   and the router swaps a link followed later the same way (src/app.js Router.route, through CP_PRE.moved).
   Since 28 Oct 2026 each chapter is a page of its own (<id>/), The Chain's contents too (supply-chain/), the home page holds
   the other views, and book/ holds the contents and every chapter for print (build/build.js). Since 30 Oct 2026 the Glossary
   is a page of its own too (glossary/), with every entry's words in its HTML, and since 23 Nov 2026 the Introduction (introduction/),
   the walk through the stages that ran under the home's hero, so the home's walk view is the drawing alone, and Suppliers
   (suppliers/), the interactive page at the address its static reference page had. AI Chips left the home page on 22 Dec 2026
   for a page of its own (chips/, made by pages/chips/), which reads the old addresses it is sent (#/landscape?pick=…). The build writes the page's kind into PAGE. A hash this page
   does not serve (on the home page an old chapter link, /#lithography--who-makes-it, or an old Glossary link, /#gl-euv; on a
   chapter page a view's route) is sent to the page that serves it with location.replace before anything paints (away()), and
   the router does the same for a hash set later (CP_PRE.away). */
(function (root) {
  'use strict';
  // the #/<name> routes, as Router.route maps them (VIEWS and ALIAS in src/app.js); an unknown name goes home
  var NAMED = { home: 'walk', intro: 'walk', briefing: 'walk', walk: 'walk', chain: 'stack', stack: 'stack', geopolitics: 'stack', sources: 'stack',
    landscape: 'chips', 'ai-chips': 'chips', chips: 'chips', suppliers: 'suppliers', controls: 'controls', 'export-controls': 'controls', thresholds: 'controls',
    exposure: 'controls', glossary: 'glossary' };
  // a bare anchor (#lithography, #gl-euv) opens the view that holds the element; these are the ids of the views other than
  // The Chain, and anything else opens The Chain, as the router does for a chapter, a section or an id it cannot find. The
  // Glossary's A to Z index has addresses of its own with no element behind them (#a-z, #a-z/firms, #a-z/s; src/modules/lookup.js)
  var OWN = [[/^(gl|lk)-|^glossary$|^a-z(\/|$)/, 'glossary'], [/^(sup-|atlas|the-route)/, 'suppliers'], [/^aic(-|$)/, 'chips'],
    [/^(cf|tl-|ex-|exposure|controls|timeline)/, 'controls'], [/^(wk-|intro-)/, 'walk']];
  function own(id) { for (var i = 0; i < OWN.length; i++) if (OWN[i][0].test(id)) return OWN[i][1]; return 'stack'; }
  var CHAPTERS = []; // the chapters of The Chain, in order: build/build.js writes their ids here
  var MOVED = {}; // the addresses of a chapter merged away: build/build.js writes { chapters: { old: new }, anchors: { old: new } } here
  var PAGE = { kind: 'book', chapter: '', root: '' }; // this page: build/build.js writes its kind (home, contents, chapter or book), its chapter and the way to the site's root here
  var CONTENTS = 'supply-chain'; // The Chain's contents have their own page, <root>supply-chain/ (build/build.js writes it there)
  var GLOSSARY = 'glossary'; // and the Glossary its own, <root>glossary/ (30 Oct 2026; its kind is "glossary")
  var INTRO = 'introduction'; // and the Introduction its own, <root>introduction/ (23 Nov 2026; its kind is "introduction")
  var CHIPS = 'chips'; // AI Chips' own page, <root>chips/ (22 Dec 2026), which does not load the app
  var SUPPLIERS = 'suppliers'; // and Suppliers its own, <root>suppliers/ (23 Nov 2026; its kind is "suppliers")
  // the Introduction's addresses: its routes (#/intro, #/walk, the retired #/briefing), a step of its walk (#/walk/<chapter>,
  // #/walk/flashcards) and its flashcards' ids (intro--flashcards). The walk view's other addresses (#/, #/home, an unknown
  // #/route) are the home's
  function introOf(hash) {
    var h = String(hash || ''), id = h.slice(1);
    if (/^#\/(intro|walk|briefing)(\/|\?|$)/.test(h)) return true;
    try { id = decodeURIComponent(id); } catch (e) { }
    return h.charAt(1) !== '/' && /^intro-/.test(id);
  }
  // the contents page's own ids (its title block, its list and the label over the chapters across the chain)
  var CONTENTS_ID = /^(contents|howto|ct-)/;
  // the chapter an id in The Chain belongs to, by its prefix (the longest chapter id that fits wins), or '' if none fits
  function chapterOf(id, list) {
    var best = '';
    for (var i = 0; i < list.length; i++) {
      var c = list[i], rest = null;
      if (id === c) return c;
      [c + '--', 'fig-' + c + '-', 'cite-' + c, 'cite-fig-' + c + '-'].forEach(function (p) { if (rest === null && id.indexOf(p) === 0 && (p.slice(-1) === '-' || id.length === p.length)) rest = p; });
      if (rest !== null && c.length > best.length) best = c;
    }
    return best;
  }
  // the address that replaces a merged chapter's (a step of the walk, a mapped anchor, or else the merged chapter itself), or ''
  function moved(hash, map) {
    map = map || MOVED;
    var chs = map.chapters || {}, an = map.anchors || {}, h = String(hash || ''), m = /^#\/walk\/([^?#\/]+)$/.exec(h), id, old;
    if (m) return chs[m[1]] ? '#/walk/' + chs[m[1]] : '';
    if (h.charAt(0) !== '#' || h.charAt(1) === '/') return '';
    id = h.slice(1); try { id = decodeURIComponent(id); } catch (e) { }
    if (Object.prototype.hasOwnProperty.call(an, id)) return '#' + an[id];
    for (old in chs) if (Object.prototype.hasOwnProperty.call(chs, old) && chapterOf(id, [old]) === old) return '#' + chs[old];
    return '';
  }
  function route(hash, search, list) {
    list = list || CHAPTERS;
    var h = hash || '#/', m = h.match(/^#\/([a-z-]+)/), bare = h.replace(/^#/, ''), view, sub = '';
    if (bare === '' || bare === '/' || bare.indexOf('/?') === 0) { // home; the QA aid ?only=<chapter> with no route opens that chapter
      var only = /[?&]only=([^&#]*)/.exec(search || '');
      view = only && (bare === '' || bare === '/') && own(only[1]) === 'stack' ? 'stack' : 'walk';
      if (view === 'stack') return { view: view, sub: sub, anchor: only[1], chapter: chapterOf(only[1], list) };
    } else if (m) {
      view = NAMED[m[1]] || 'walk';
      if (m[1] === 'exposure') sub = 'exposure';
      else if (view === 'suppliers' && /[?&]tab=country\b/.test(h)) sub = 'country'; // the By country tab (Suppliers.activate)
      if (view === 'suppliers' && /[?&]country=[A-Za-z]{2}\b/.test(h)) return { view: view, sub: sub, pick: true }; // a country on the atlas (summary-a.js)
      if (view === 'walk' && /^#\/walk\/[^?#\/]+$/.test(h)) return { view: view, sub: sub, anchor: h.slice(1) }; // a step of the walk
      if (m[1] === 'geopolitics' && view === 'stack') return { view: view, sub: sub, anchor: 'geopolitics', chapter: chapterOf('geopolitics', list) }; // the essay's own route
      if (view === 'stack') return { view: view, sub: sub, chapter: 'contents' }; // #/chain: the contents
    } else {
      var id = bare; try { id = decodeURIComponent(id); } catch (e) { } // "#%" is not valid escaping; take it as typed, as the router does
      view = own(id);
      if (view === 'stack') return { view: view, sub: sub, anchor: id, chapter: chapterOf(id, list) };
    }
    return { view: view, sub: sub };
  }
  /* Each chapter has a page of its own, <root><id>/, and The Chain's contents theirs, <root>supply-chain/ (28 Oct 2026), and
     the Glossary its own, <root>glossary/ (30 Oct 2026); the home page holds the other views, and /book/ holds the contents
     and every chapter for print. away() gives the address a hash belongs at when this page does not serve it, or '' when it
     does: a chapter's hash (the chapter, a section, a figure, a citation, #/geopolitics, ?only=<chapter>) is that chapter's
     page at that anchor; the contents' (#/chain, #contents) is the contents page; the Glossary's (#/glossary, an entry's
     #gl- or #lk- address, #a-z) is the Glossary's page, #/glossary its first screen with no hash; the Introduction's (#/intro,
     #/walk, a step of the walk, its flashcards) is the Introduction's page, #/intro its top with no hash; Suppliers' (#/suppliers
     with its query, an id of the view: sup-, atlas, the-route) is Suppliers' page, #/suppliers its top with no hash; another
     view's route is the home page's. The book serves the contents and every chapter itself. The address is relative to this page, and keeps
     the query (?theme=dark) */
  function away(hash, search, page, list) {
    page = page || PAGE; list = list || CHAPTERS;
    var h = String(hash || ''), q = String(search || ''), up = page.root || '';
    if (page.kind !== 'home' && (h === '' || h === '#')) return ''; // the page's own top
    var r = route(h, q, list), at = function (c, a) { return up + c + '/' + q + (a && a !== c ? '#' + a : ''); };
    // AI Chips' page takes a chosen chip, a pair or a measure (#/landscape?pick=a,b&measure=mem) and answers it itself
    if (r.view === 'chips') return up + CHIPS + '/' + q + (/^#\/(landscape|ai-chips)\/?$/.test(h) || /^#(aic|\/chips\b)/.test(h) ? '' : h);
    if (r.view === 'glossary') return page.kind === GLOSSARY ? '' : up + GLOSSARY + '/' + q + (/^#\//.test(h) ? '' : h);
    // (on the Introduction's page a bare id of its walk, as #wk-hero, is its own too)
    if (r.view === 'suppliers') return page.kind === SUPPLIERS ? '' : up + SUPPLIERS + '/' + q + (h === '#/suppliers' ? '' : h);
    if (r.view === 'walk' && (introOf(h) || (page.kind === INTRO && h.charAt(1) !== '/'))) return page.kind === INTRO ? '' : up + INTRO + '/' + q + (/^#\/(intro|walk|briefing)\/?(\?.*)?$/.test(h) ? '' : h);
    var contents = r.view === 'stack' && (r.chapter === 'contents' || (!r.chapter && !!r.anchor && CONTENTS_ID.test(r.anchor)));
    if (contents) return page.kind === 'contents' || page.kind === 'book' ? '' : up + CONTENTS + '/' + q + (r.anchor ? '#' + r.anchor : '');
    if (r.view !== 'stack') return page.kind === 'home' ? '' : up + q + (h === '#/' || h === '' ? '' : h);
    if (!r.chapter || page.kind === 'book') return ''; // an id no chapter owns (this page's own, or none), or the book's own chapter
    if (page.kind === 'chapter' && r.chapter === page.chapter) return '';
    return at(r.chapter, r.anchor);
  }
  if (typeof module !== 'undefined' && module.exports) { module.exports = { route: route, chapterOf: chapterOf, moved: moved, away: away, introOf: introOf, CONTENTS: CONTENTS, GLOSSARY: GLOSSARY, INTRO: INTRO, SUPPLIERS: SUPPLIERS, CHIPS: CHIPS }; return; }

  var html = document.documentElement, pre = root.CP_PRE = { view: null, touched: false, moved: moved, page: PAGE, chapters: CHAPTERS, away: function (h, s) { return away(h, s == null ? location.search : s); }, route: function (h) { return route(h, location.search); } }, r = null;
  try {
    var mv = moved(location.hash); // a merged chapter's address: the merged chapter's own, in place, before it is read
    if (mv && root.history && history.replaceState) history.replaceState(history.state, '', location.pathname + location.search + mv);
    // a hash this page does not serve goes to the page that does, in place of this entry, so Back is not broken (an old link
    // to /#lithography lands on /lithography/); nothing paints here meanwhile
    var to = away(location.hash, location.search);
    if (to) { pre.left = to; html.setAttribute('data-route', 'pending'); location.replace(to); return; }
    r = route(location.hash, location.search);
    // the Glossary's page holds the Glossary alone, and every address it serves is the Glossary's (its first screen with no hash)
    if (PAGE.kind === GLOSSARY) r = { view: 'glossary', sub: '' };
    // the Introduction's page holds its walk alone: every address it serves is the walk's (a step keeps its anchor)
    else if (PAGE.kind === INTRO) r = { view: 'walk', sub: '', anchor: r.view === 'walk' ? r.anchor : undefined };
    // and Suppliers' page holds Suppliers alone: every address it serves is Suppliers' (the static page's old anchors too)
    else if (PAGE.kind === SUPPLIERS) { if (r.view !== 'suppliers') r = { view: 'suppliers', sub: '' }; }
    // a chapter's page and the book hold The Chain alone: their own top is the chapter, or the book's contents, and on a
    // chapter's page every anchor is in that chapter
    else if (PAGE.kind !== 'home' && r.view !== 'stack') r = { view: 'stack', sub: '', chapter: PAGE.chapter || 'contents' };
    else if (PAGE.kind === 'chapter') r.chapter = PAGE.chapter;
    else if (PAGE.kind === 'contents') r.chapter = 'contents';
    pre.view = r.view; html.setAttribute('data-route', r.view);
    if (r.sub) html.setAttribute('data-sub', r.sub);
    if (r.view === 'stack') html.setAttribute('data-chain', r.chapter || 'pending');
    if (r.pick) html.setAttribute('data-pick', '1');
  } catch (e) { html.setAttribute('data-route', 'pending'); } // unsure: every view waits for boot, as before
  // a reader who scrolls or taps before boot keeps their place: boot() then leaves the scroll alone (Router.route)
  var mark = function () { pre.touched = true; };
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (t) { root.addEventListener(t, mark, { passive: true, capture: true, once: true }); });
  // An anchor in The Chain (#lithography, #lithography--high-na-euv) or a step of the walk (#/walk/lithography): the browser
  // does not scroll to it while the page is still arriving, so this does, in the first frame after the element has been
  // parsed, and puts it back if the page moves it before boot (each element's scroll-margin-top keeps it clear of the
  // masthead). An anchor whose chapter its id did not tell shows that chapter now. Back to top shows as Sections.update
  // would show it, so the phone strip does not change at boot. boot() lands the anchor again (Router.route, the walk's activate).
  if (r && r.anchor && root.requestAnimationFrame) {
    var el = null, frames = 0;
    var look = function () {
      if (pre.touched || html.classList.contains('booted') || ++frames > 3600) return;
      if (!el) {
        el = document.getElementById(r.anchor);
        if (el && !el.closest('.view[data-view="stack"], .view[data-view="walk"]')) return;
        if (el && r.view === 'stack' && !r.chapter) { var ch = el.closest('article.chapter'); html.setAttribute('data-chain', ch ? ch.id : 'contents'); }
      }
      if (el) {
        var off = el.getBoundingClientRect().top - (parseFloat(getComputedStyle(el).scrollMarginTop) || 0);
        if (Math.abs(off) > 2) { // not yet where it lands, or moved since
          var sb = html.style.scrollBehavior; html.style.scrollBehavior = 'auto'; // html scrolls smoothly; this is a jump
          root.scrollTo(0, Math.max(0, Math.round(root.pageYOffset + off))); html.style.scrollBehavior = sb;
        }
        var top = document.querySelector('.to-top'), box = r.view === 'stack' && html.getAttribute('data-chain') === 'contents' ? document.getElementById('contents') : null;
        if (top) top.setAttribute('data-show', (box ? box.getBoundingClientRect().bottom < 0 : root.pageYOffset > root.innerHeight * 0.8) ? '1' : '0');
      }
      root.requestAnimationFrame(look);
    };
    root.requestAnimationFrame(look);
  }
})(this);

  return module.exports; })();
  var PAGE = { kind: 'own', chapter: '', root: '../' }, CHAPTERS = ["design-and-eda","silicon-and-wafers","chemicals-gases-and-photoresist","lithography","photomasks-and-pellicles","deposition-and-etch","metrology-and-inspection","foundries-and-fabs","memory-and-hbm","advanced-packaging","substrates-and-pcbs","test-and-assembly","systems-and-networking","data-centers-and-power","component-costs","geopolitics"], OWNPAGE = /^[a-z][a-z0-9-]*\/(#|$)/;
  var away = function (h) { return OWNPAGE.test(h) ? PAGE.root + h : PRE.away(h, '', PAGE, CHAPTERS); }, addr = function (h) { return away(h) || h; };
  var need = function (name, fn) {
    if (window.CP_SEARCH) { if (fn) fn(); return; }
    var on = need.on; if (on) { if (fn) on.push(fn); return; } on = need.on = fn ? [fn] : [];
    var sc = document.createElement('script'); sc.src = window.CP_ASSETS[name]; sc.onload = sc.onerror = function () { need.on = null; on.forEach(function (f) { f(); }); }; document.head.appendChild(sc);
  };
  // what a result does on the page it opens (a deck at one card, a heading to focus) waits there for the app, as src/app.js go() keeps it
  var go = function (href, act) { try { if (act && !OWNPAGE.test(href)) sessionStorage.setItem('cp-after', JSON.stringify(act)); } catch (e) { } location.href = away(href); };
  var Find = window.CP_FIND = {
    /*<find>*/ // from here to the closing mark is the search alone: build/find.js lifts it for the pages that do not load the app (pages/)
    index: null, from: null,
    /* the index: every chapter and its sections, Start here's paragraphs, each glossary term, supplier, chip, export-control
       event and China revenue row, and each flashcard (found by its question or its answer: more, matched, never shown; the
       result opens the deck at that card, question side up, Tools.openCard). The build makes it from the pages, in the order
       and words this function once read from the page (build/build.js, dist/assets/search.js), since each chapter has its own
       page (28 Oct 2026); it comes when the search first opens (need), and until then this gives null */
    buildIndex: function () {
      if (this.index) return this.index;
      if (!window.CP_SEARCH) return null;
      var idx = window.CP_SEARCH.map(function (e) { var i = {}; for (var k in e) i[k] = e[k]; return i; });
      var self = this;
      idx.forEach(function (i) {
        i.hay = (i.kind + ' ' + i.title + ' ' + i.text + (i.more ? ' ' + i.more : '')).toLowerCase();
        i.hayn = self.norm(i.hay); // hyphens flattened, so "export-control" and "export control" are the same string
        i.tn = self.norm(i.title);
        i.tw = i.tn.split(' ').filter(Boolean);
      });
      this.index = idx; return idx;
    },
    norm: function (s) { return String(s == null ? '' : s).toLowerCase().replace(/[‐-―]/g, '-').replace(/[-_/,;:()]+/g, ' ').replace(/\s+/g, ' ').trim(); },
    STOP: { a: 1, an: 1, and: 1, are: 1, as: 1, at: 1, be: 1, by: 1, do: 1, does: 1, for: 1, from: 1, how: 1, in: 1, is: 1, it: 1, its: 1, of: 1, on: 1, or: 1, that: 1, the: 1, this: 1, to: 1, was: 1, what: 1, when: 1, where: 1, which: 1, who: 1, why: 1, with: 1 },
    KIND: { Term: 20, Chapter: 10, Essay: 8 },
    // Rank rather than filter: an exact title first, then a title word, then the glossary, then body text.
    search: function (raw) {
      var self = this, idx = this.buildIndex(), qn = this.norm(raw);
      if (!idx) return { hits: [], note: '', wait: true }; // the index is on its way (need)
      var words = qn.split(' ').filter(Boolean);
      var terms = words.filter(function (t) { return !self.STOP[t]; });
      if (!terms.length) terms = words;
      if (!terms.length) return { hits: [], note: '' };
      var out = [];
      idx.forEach(function (i, order) {
        var score = 0, matched = 0;
        terms.forEach(function (t) {
          var w = 0;
          for (var k = 0; k < i.tw.length; k++) {
            if (i.tw[k] === t) { w = 40; break; }
            if (i.tw[k].indexOf(t) === 0) w = 30;
          }
          if (!w && i.tn.indexOf(t) >= 0) w = 22;
          if (!w && i.hayn.indexOf(t) >= 0) w = 6;
          if (w) { matched++; score += w; }
        });
        if (!matched) return;
        if (i.tn === qn) score += 300;
        else if (i.tn.indexOf(qn) === 0) score += 90;
        else if (i.tn.indexOf(qn) >= 0) score += 55;
        if (matched === terms.length) score += 45;
        score += self.KIND[i.kind] || 0;
        score += Math.max(0, 30 - i.tn.length) * 0.5; // a short, exact title beats a long one
        out.push({ i: i, s: score, o: order });
      });
      out.sort(function (a, b) { return b.s - a.s || a.i.tn.length - b.i.tn.length || a.o - b.o; });
      if (out.length) return { hits: out.slice(0, 14).map(function (x) { return x.i; }), note: '' };
      // nothing matched: offer the glossary entries that share the longest opening run of letters
      var near = idx.filter(function (i) { return i.kind === 'Term'; }).map(function (i) {
        var n = 0; while (n < qn.length && n < i.tn.length && qn.charAt(n) === i.tn.charAt(n)) n++;
        return { i: i, n: n };
      }).sort(function (a, b) { return b.n - a.n || a.i.tn.length - b.i.tn.length; }).slice(0, 3);
      return { hits: near.map(function (x) { return x.i; }), note: 'Nothing matches. Nearest terms:' };
    },
    open: function () {
      var self = this, box = $('#cp-search');
      if (!box) {
        box = document.createElement('div'); box.id = 'cp-search'; box.hidden = true; box.setAttribute('role', 'dialog'); box.setAttribute('aria-modal', 'true'); box.setAttribute('aria-label', 'Search');
        box.innerHTML = '<div class="cp-search-panel"><input type="search" placeholder="Search chapters, terms, suppliers, chips and events…" aria-label="Search"><p class="cp-search-try"></p><ol class="cp-search-results"></ol><p class="cp-search-hint">Enter opens the first result · Esc closes</p></div>';
        // the number of results goes to a polite status, so a screen reader hears it once the typing pauses
        if (window.matchMedia && matchMedia('(max-width: 640px)').matches) $('input', box).placeholder = 'Search chapters, terms, firms, chips…'; // the long one was cut mid-word on a phone
        var said = document.createElement('p'); said.className = 'sr-only cp-search-said'; said.setAttribute('role', 'status'); $('.cp-search-panel', box).appendChild(said);
        document.body.appendChild(box);
        var inp = $('input', box), list = $('ol', box), tryRow = $('.cp-search-try', box);
        var say = function (text) { clearTimeout(self.sayT); self.sayT = setTimeout(function () { said.textContent = text; }, text ? 400 : 0); };
        // an empty search suggests what to type, from the Glossary's own Try row; a tap fills the box and searches
        var names = self.tryNames();
        if (names.length) tryRow.innerHTML = '<span class="label">Try</span>' + names.map(function (n) { return '<button type="button">' + esc(n) + '</button>'; }).join('');
        else tryRow.remove();
        tryRow.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('button') : null; if (!b) return; inp.value = b.textContent; inp.dispatchEvent(new Event('input')); inp.focus(); });
        // the keyboard hint means nothing on a touch screen with no keyboard
        if (window.matchMedia && matchMedia('(hover: none) and (pointer: coarse)').matches) { var hint = $('.cp-search-hint', box); if (hint) hint.hidden = true; }
        box.addEventListener('click', function (e) { if (e.target === box) self.close(); });
        inp.addEventListener('keydown', function (e) { if (e.key === 'Enter') { var a = list.querySelector('a'); if (a) a.click(); } });
        inp.addEventListener('input', function () {
          var q = inp.value.trim();
          if (tryRow) tryRow.hidden = !!q; // the suggestions give way to the results
          if (!q) { list.innerHTML = ''; say(''); return; }
          var res = self.search(q), hits = res.hits;
          if (res.wait) { need('search.js', function () { if (!box.hidden && inp.value.trim()) inp.dispatchEvent(new Event('input')); }); return; }
          say(res.note ? 'Nothing matches. ' + (hits.length === 1 ? '1 nearest term.' : hits.length + ' nearest terms.') : !hits.length ? 'Nothing matches.' : hits.length === 1 ? '1 result.' : hits.length + ' results.');
          list.innerHTML = (res.note ? '<li class="none">' + esc(res.note) + '</li>' : '') +
            (hits.map(function (h, k) { return '<li><a href="' + safeUrl(addr(h.href)) + '" data-k="' + k + '"><span class="k">' + esc(h.kind) + '</span><b>' + esc(h.title) + '</b><span class="t">' + esc(clip(h.text, 140)) + '</span></a></li>'; }).join('') || (res.note ? '' : '<li class="none">Nothing matches.</li>'));
          // a result on another page is a link to its address (addr), and what it did after the route there goes with it (go)
          list.querySelectorAll('a').forEach(function (a) { a.addEventListener('click', function (e) { var h = hits[+a.getAttribute('data-k')];
            if (away(h.href)) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); self.close(true); go(h.href, { q: h.q, card: h.card, land: h.href }); return; }
            self.close(true); Keys.land(h.href); if (h.href === location.hash) setTimeout(function () { Router.route(); }, 0); /* the address is already this one, so no hashchange will come: go there anyway */ if (h.q) setTimeout(function () { Suppliers.show({ q: h.q }); }, 60); /* the whole filter, so a country or stage left from an earlier visit cannot hide the firm */ if (h.el) setTimeout(function () { h.el.scrollIntoView({ block: 'center' }); }, 60); if (h.card && self.openCard) setTimeout(function () { self.openCard(h.card.id, h.card.i); }, 60); }); });
        });
      }
      if (box.hidden) this.from = document.activeElement; // where the reader was, so closing can put them back
      box.hidden = false; $('input', box).value = ''; $('ol', box).innerHTML = ''; var tr = $('.cp-search-try', box); if (tr) tr.hidden = false;
      var sd = $('.cp-search-said', box); if (sd) { clearTimeout(this.sayT); sd.textContent = ''; }
      this.hold(true); $('input', box).focus();
      need('search.js');
    },
    /* the dialog is modal: while it is open everything else on the page is inert, so Tab, a click or a screen reader's cursor
       stays in the dialog. Only what this call made inert is released (the phone Contents sheet keeps its own) */
    hold: function (on) {
      var box = $('#cp-search'), self = this;
      if (on) {
        if (this.held) return;
        this.held = [];
        [].forEach.call(document.body.children, function (el) { if (el !== box && el.tagName !== 'SCRIPT' && !el.inert) { el.inert = true; self.held.push(el); } });
      } else {
        (this.held || []).forEach(function (el) { el.inert = false; });
        this.held = null;
      }
    },
    /* the suggestions under an empty search box, drawn once per visit the way the Glossary draws its own Try row
       (src/modules/lookup.js suggest: two short terms, two firms that matter, one chip, one country) from the same list of
       entries (the Glossary's #lk-items, as terms.js carries it to every page). A chip goes by its model ("Ascend 950PR", "Instinct MI300X"): the maker,
       a design house in brackets and a bracketed tail are dropped */
    tryNames: function () {
      // the names come with terms.js on every page (build/build.js): terms of 22 letters or fewer, the firms in a dominant or
      // major market position, each chip by its own name and the countries, as the Glossary's list holds them
      var P = (window.CP_TERMS || {}).try || {};
      var pick = function (arr, n) { var a = (arr || []).slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a.slice(0, n); };
      var chosen = pick(P.term, 2).concat(pick(P.firm, 2), pick(P.chip, 1), pick(P.country, 1));
      return pick(chosen, chosen.length).map(function (n) { return String(n).replace(/\s*\([^)]*\)$/, ''); }).filter(Boolean);
    },
    close: function (following) { // following a result: the destination takes focus (Keys.land), so leave it alone
      var box = $('#cp-search'); if (!box || box.hidden) return;
      box.hidden = true; this.hold(false);
      var back = this.from; this.from = null;
      if (following) return;
      // back where the reader was; opened from nowhere in particular (Ctrl+K on the page), back to the search button
      if (!back || back === document.body || !back.focus || !document.contains(back) || (back.closest && back.closest('[inert]'))) back = $('.search-btn');
      if (back) { try { back.focus({ preventScroll: true }); } catch (e) { try { back.focus(); } catch (e2) { } } }
    }
  };
})();
