/* CHIP SUPPLY CHAIN runtime: theme, router, the specimen stage (the chapters' plates, src/plate.js), section tracking, landscape / suppliers / geopolitics views. */
(function () {
  'use strict';
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var DATA = window.CP_DATA || {};
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  // under 900 px wide, read from a media query: reading window.innerWidth made the browser lay the page out first
  var wideMQ = window.matchMedia ? matchMedia('(min-width: 900px)') : null;
  var narrow = function () { return wideMQ ? !wideMQ.matches : window.innerWidth < 900; };
  // from 640 px up a chapter shows its plate in the page, as on a laptop; a phone keeps the strip at the foot (22 Nov 2026)
  var slotMQ = window.matchMedia ? matchMedia('(min-width: 640px)') : null;
  var slotWide = function () { return slotMQ ? slotMQ.matches : window.innerWidth >= 640; };
  var safeUrl = function (u) { var v = String(u == null ? '' : u).trim(); return /^(https?:|mailto:|#|\/|(\.\.\/)+|[a-z0-9-]+\/)/i.test(v) ? esc(v) : '#'; }; // data-fed link targets may only be web links, mail, fragments or site paths (a page's own, as ../#/suppliers or lithography/#…, since 28 Oct 2026)
  var esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var dec = function (s) { try { return decodeURIComponent(s); } catch (e) { return s; } }; // a hand-typed "#%" is not valid escaping and must not throw the router
  var COUNTRY = { US: 'United States', NL: 'Netherlands', JP: 'Japan', TW: 'Taiwan', KR: 'South Korea', CN: 'China', DE: 'Germany', CH: 'Switzerland', GB: 'United Kingdom', FR: 'France', IL: 'Israel', SG: 'Singapore', MY: 'Malaysia', AT: 'Austria', IT: 'Italy', BE: 'Belgium', IN: 'India', AE: 'United Arab Emirates', SA: 'Saudi Arabia', CA: 'Canada', SE: 'Sweden', FI: 'Finland', DK: 'Denmark', IE: 'Ireland', TH: 'Thailand', VN: 'Vietnam', PH: 'Philippines', MX: 'Mexico', 'EU-other': 'Other Europe', Other: 'Other' };
  var cname = function (c) { return COUNTRY[c] || c; };
  var cssPx = function (name) { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue(name)) || 0; };
  /* what covers the top of the window: the fixed masthead, and in the walk the fixed rail under it (the chain's own rail was
     retired on 21 Oct 2026: the ledger column beside each chapter already shows the stages) */
  var headerH = function () {
    var h = (cssPx('--masthead') || 56) + cssPx('--band');
    var cur = window.CP && CP.Router ? CP.Router.current : null, rail = cur === 'walk' ? $('#wk-rail') : null;
    if (rail && !rail.hidden && rail.offsetHeight && getComputedStyle(rail).position === 'fixed') h += rail.offsetHeight;
    return h;
  };
  /* where a scrolled-to element's top should sit: its content (inside any top padding, as a chapter has) below the header with a
     little air, or lower if its own scroll-margin-top asks */
  var landAt = function (el) { var cs = getComputedStyle(el); return Math.max(parseFloat(cs.scrollMarginTop) || 0, headerH() + 16 - (parseFloat(cs.paddingTop) || 0)); };
  /* every scroll the script makes to an element goes through here, so a title never lands under the masthead or the rail */
  var scrollToEl = function (el, smooth) {
    if (!el || !el.getBoundingClientRect) return;
    var glide = !!smooth && !reduced;
    var y = Math.max(0, Math.round(el.getBoundingClientRect().top + window.pageYOffset - landAt(el)));
    var root = document.documentElement, prev = root.style.scrollBehavior;
    if (!glide) root.style.scrollBehavior = 'auto'; // html has scroll-behavior: smooth; a jump must not animate 30,000 px
    window.scrollTo({ top: y, behavior: glide ? 'smooth' : 'auto' });
    if (!glide) root.style.scrollBehavior = prev;
  };
  /* the reader's own date as YYYY-MM-DD (toISOString would give the UTC date, a day ahead in an American evening) */
  var localISO = function (d) { d = d || new Date(); return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); };
  /* a snippet cut at a word boundary, with an ellipsis when anything was cut */
  var clip = function (s, n) {
    s = String(s == null ? '' : s).replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    var t = s.slice(0, n + 1), sp = t.lastIndexOf(' ');
    t = sp > n * 0.6 ? t.slice(0, sp) : s.slice(0, n);
    return t.replace(/[\s,;:.\-–—(]+$/, '') + '…';
  };

  /* ---------------- theme ---------------- */
  var Theme = {
    current: function () {
      var s = document.documentElement.getAttribute('data-theme');
      return s || 'light'; // light unless the reader chose dark with the toggle
    },
    apply: function (t) {
      document.documentElement.setAttribute('data-theme', t);
      try { localStorage.setItem('cp-theme', t); } catch (e) { }
      this.sync();
    },
    sync: function () {
      var dark = this.current() === 'dark', b = $('.theme-toggle');
      if (b) {
        b.setAttribute('aria-label', dark ? 'Switch to light mode' : 'Switch to dark mode');
        // the icons are SVG elements, which have no .hidden property: set the attribute, which [hidden] hides
        $('.ic-moon', b).toggleAttribute('hidden', dark); $('.ic-sun', b).toggleAttribute('hidden', !dark);
      }
      Stage.refreshColors();
    },
    init: function () {
      var self = this;
      $('.theme-toggle').addEventListener('click', function () {
        var flip = function () { self.apply(self.current() === 'dark' ? 'light' : 'dark'); }, html = document.documentElement;
        // the page crossfades between the themes in 0.28 s (the night edition, 21 Nov 2026; src/styles.css html.theme-fade), and
        // switches at once under reduced motion or where the browser has no view transitions. A second press during the fade
        // starts its own, and only the last one's end takes the mark off
        var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
        if (!document.startViewTransition || still) { flip(); return; }
        var my = self.fades = (self.fades || 0) + 1;
        html.classList.add('theme-fade');
        var end = function () { if (self.fades === my) html.classList.toggle('theme-fade', false); };
        try { var vt = document.startViewTransition(flip); vt.finished.then(end, end); setTimeout(end, 1500); }
        catch (e) { end(); flip(); }
      });
      this.sync();
    }
  };

  /* ---------------- the stage: the chapter's plate ----------------
     Since 21 Nov 2026 a chapter's specimen is an exploded technical plate (src/plate.js, the models in plates/<name>.js; the
     owner's choice of "exploded plates, refined"): one canvas, drawn in 2D, that moves between the chapter's slot on a wide
     screen (Stage.host), the phone's strip at the foot of the screen and the stage beside the home page's hero. Each plate
     assembles the first time it shows in a session on a chapter's page, then opens and settles exploded, with its leader
     labels and dimensions, and holds still: a settled plate costs nothing, since a frame is drawn only while something moves
     (wake). The globe (16) keeps turning slowly, because a still globe hides the four American towns.
     The reader can turn any plate: drag it, or use the arrow keys once it has the focus. The labels, leaders and dimensions
     fade while it turns, within a range that keeps every plate's paint order right (TURN, or the plate's own spec.turn), and
     on release it eases back to its drawn view and the labels return (it snaps back under reduced motion). On a phone the
     page keeps its scroll: only the opened strip turns, never the collapsed one. Pointing at a label or at a part lights that
     part, and in the four chapters with a parts list the list lights with it (setFocus), as the list lights the plate. */
  var Stage = {
    ok: false, canvas: null, ctx: null, fig: null, cache: {}, cur: null, snap: null, transStart: 0, transDur: reduced ? 1 : 320,
    hostEl: null, hidden: false, active: true, still: false, dpr: 1, w: 0, h: 0, dark: false, scrollAngle: 0, balloonsSnap: false,
    // the reader's turn off the drawn view, in radians (userYaw, userPitch), the largest yaw of the last turn (turnMax, for the
    // checks), the turn easing back (back), how much of the labels shows (labA), the globe's own turn (spinYaw)
    userYaw: 0, userPitch: 0, rawYaw: 0, rawPitch: 0, turnMax: 0, dragging: false, keyTurn: false, back: null, labA: 1, spinYaw: 0,
    raf: 0, lastT: 0, inStart: 0, inPending: false, resting: false, seen: true, parts: null, partsFor: '', focusN: null, hoverC: null,
    TURN: { yaw: 40 * Math.PI / 180, pitch: 20 * Math.PI / 180 }, IN_MS: 2600, CUE_MS: 900, CUE_YAW: 12 * Math.PI / 180, BACK_MS: 450,
    queue: [], idling: false,
    // plates to build while the browser is idle, before the reader reaches them, and only while the stage is showing
    soon: function (names) { var self = this; (names || []).forEach(function (n) { if (n && self.queue.indexOf(n) < 0) self.queue.push(n); }); this.idle(); },
    idle: function () {
      var self = this;
      if (this.idling || !this.queue.length || !this.ok || !this.active) return; // setVisible(true) picks the queue up again
      this.idling = true;
      var go = function () { self.idling = false; if (!self.active) return; var n = self.queue.shift(); if (n) self.build(n); self.idle(); };
      if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300);
    },
    init: function () {
      this.canvas = $('#stage-canvas');
      this.fig = $('.stage');
      if (!this.canvas || !this.fig) return;
      var ctx = this.canvas.getContext && this.canvas.getContext('2d');
      if (!ctx || !window.PLATE) { this.fig.setAttribute('data-hidden', '1'); document.documentElement.classList.add('no-stage'); return; }
      this.ctx = ctx; this.ok = true;
      var self = this;
      this.refreshColors();
      window.addEventListener('resize', function () { self.resize(); });
      if (window.ResizeObserver) new ResizeObserver(function () { self.resize(); }).observe(this.canvas);
      // a slot scrolled out of view draws nothing; back in view, it draws again (the globe goes on turning)
      if (window.IntersectionObserver) new IntersectionObserver(function (es) { es.forEach(function (e) { self.seen = e.isIntersecting; if (self.seen) self.wake(); }); }).observe(this.canvas);
      document.addEventListener('visibilitychange', function () { self.hidden = document.hidden; if (!self.hidden) self.wake(); });
      // the labels are measured in the page's faces, so once they are in, every plate is laid out again
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { for (var k in self.cache) if (self.cache.hasOwnProperty(k)) self.cache[k].pl.refit(); self.fit(); self.wake(); });
      this.pointer();
      this.answer();
      this.resize();
    },
    refreshColors: function () {
      this.dark = document.documentElement.getAttribute('data-theme') === 'dark';
      for (var k in this.cache) if (this.cache.hasOwnProperty(k)) this.cache[k].pl.recolor();
      this.thumb();
      this.wake();
    },
    // what the canvas shows the plate with: in a chapter's slot, every label and dimension; in the phone's opened strip, the
    // numbers alone and no dimensions (the list under it names the parts); beside the home page's hero, the drawing alone
    mode: function () {
      if (this.hostEl) return {};
      if (narrow()) return { numbersOnly: true, oneDim: true }; // the phone's opened strip: the numbers, and the one main size
      return { noLabels: true, noDims: true, pad: 0.07 };
    },
    resize: function () {
      if (!this.ok) return;
      this.dpr = Math.min(window.devicePixelRatio || 1, 2);
      var r = this.canvas.getBoundingClientRect();
      this.w = r.width; this.h = r.height;
      var W = Math.max(1, Math.round(r.width * this.dpr)), H = Math.max(1, Math.round(r.height * this.dpr));
      if (this.canvas.width !== W || this.canvas.height !== H) { this.canvas.width = W; this.canvas.height = H; }
      this.fit();
      this.wake();
    },
    build: function (name) {
      if (!this.ok || !name) return null;
      if (this.cache[name]) return this.cache[name];
      var pl;
      try { pl = new PLATE.Plate(name, {}); } catch (e) { console.warn('plate failed:', name, e.message); return null; }
      return (this.cache[name] = { name: name, pl: pl, spin: pl.spins ? (pl.m.spec.spin || 0.06) : 0 });
    },
    show: function (name, params, caption, tag) {
      if (!this.ok || !name) return;
      var slot = this.build(name);
      if (!slot) return;
      var cap = $('#stage-caption'), tg = $('#stage-tag-text');
      if (cap) cap.innerHTML = caption || '';
      if (tg && tag) tg.innerHTML = tag;
      if (this.cur && this.cur.name === slot.name) { this.thumb(); return; }
      // the plate on show fades out over the new one (the home page's rows pick them): a copy of the canvas as it stands
      this.snap = null;
      if (this.cur && this.seen && this.showing() && !reduced && this.canvas.width > 1) { var sn = document.createElement('canvas'); sn.width = this.canvas.width; sn.height = this.canvas.height; sn.getContext('2d').drawImage(this.canvas, 0, 0); this.snap = sn; }
      this.cur = slot; this.transStart = performance.now();
      this.dropFocus();
      this.release(true);
      this.spinYaw = 0;
      this.readParts();
      this.a11y();
      this.thumb();
      // the pause button is for the one plate that moves on its own (WCAG 2.2.2)
      var pb = $('.stage-pause'); if (pb) pb.hidden = !slot.spin;
      if (this.hostEl) this.entrance(); // the chapter's own slot on a wide screen (the phone's strip makes it as it opens, Band.set)
      this.fit();
      this.wake();
    },
    // the phone's collapsed strip shows a still of the plate (build/plate-stills.js, media/plate-<chapter>-thumb.webp), light or
    // dark with the page; a plate with no still keeps the live one (src/styles.css .stage-thumb)
    thumb: function () {
      if (!this.fig || !this.cur) return;
      var th = $('.stage-thumb', this.fig), cid = ((window.CP_TERMS || {}).specimenChapter || {})[this.cur.name];
      if (!th) return;
      if (cid) { var u = (PAGE.root || '') + 'media/plate-' + cid + '-thumb' + (this.dark ? '-dark' : '') + '.webp'; if (th.getAttribute('src') !== u) th.setAttribute('src', u); th.hidden = false; this.fig.setAttribute('data-thumb', '1'); }
      else { th.hidden = true; this.fig.removeAttribute('data-thumb'); }
    },
    // the parts list of the chapter whose plate this is (data/specimen-parts.json, carried on its slot as data-parts): its
    // names go on the plate's numbered labels, and its light tables keep a part to the ink or the accents
    readParts: function () {
      this.parts = null; this.partsFor = '';
      var name = this.cur && this.cur.name, art = this.hostEl ? this.hostEl.closest('article.chapter') : $('.view[data-view="stack"] article.chapter[data-specimen="' + name + '"]');
      var fig = art && art.getAttribute('data-specimen') === name ? $('.ch-spec[data-parts]', art) : null, raw = fig && fig.getAttribute('data-parts');
      if (!raw) return;
      try { this.parts = JSON.parse(raw); } catch (e) { this.parts = null; return; }
      this.partsFor = name;
      this.cur.pl.names(this.parts);
    },
    /* The slot's height (--draw-h, which build/build.js writes for a 666 px column) follows the plate and the slot's width: the
       height at which the drawing and its label columns fill the width, up to 470 px, trimmed to the drawing (22 Nov 2026: a
       360 px floor left flat plates floating in empty bands), so the space round every plate is the page's own. The phone's
       opened strip sizes its canvas the same way (--strip-draw-h), and its parts list takes the height that frees */
    fit: function () {
      if (!this.ok || !this.cur) return;
      var pl = this.cur.pl;
      if (!this.hostEl) {
        if (!narrow() || !this.fig || Band.collapsed) return;
        var cw = this.canvas.getBoundingClientRect().width; if (!cw || cw < 120) return;
        pl.mode(this.mode());
        // a plate with a loupe and no parts list under it may take more of the screen, so the disc does not shrink the drawing
        // (22 Nov 2026 designer pass)
        var hi = pl.m.loupe && !this.parts ? Math.round(Math.min(560, window.innerHeight * 0.64)) : Math.round(Math.min(420, window.innerHeight * 0.48));
        this.dry(pl, cw, pl.heightFor(cw, 150, hi));
        var hs = pl.heightFor(cw, 150, hi) + 'px';
        if (this.fig.style.getPropertyValue('--strip-draw-h') !== hs) this.fig.style.setProperty('--strip-draw-h', hs);
        return;
      }
      var spec = this.hostEl.closest('.ch-spec'), art = this.hostEl.closest('article.chapter');
      if (!spec || !art || art.getAttribute('data-specimen') !== this.cur.name) return;
      var w = this.hostEl.getBoundingClientRect().width; if (!w) return;
      pl.mode(this.mode());
      this.dry(pl, w, pl.heightFor(w, 160, 470));
      var want = pl.heightFor(w, 160, 470) + 'px';
      if (spec.style.getPropertyValue('--draw-h') !== want) spec.style.setProperty('--draw-h', want);
    },
    // the plate laid out once, off screen, at rest, before its slot is sized: a label the layout moves to the other column
    // (src/plate.js layCols) changes the height the plate needs, and the slot must not jump once the labels draw
    dry: function (pl, w, h) {
      var key = this.mode() && pl.mode(this.mode()) + '|' + Math.round(w);
      if (pl._dryKey === key || !w || !h) return;
      pl._dryKey = key;
      try { var oc = document.createElement('canvas'); oc.width = Math.max(1, Math.round(w)); oc.height = Math.max(1, Math.round(h)); pl.render(oc.getContext('2d'), w, h, 1, { k: 1, mode: this.mode(), dark: this.dark, el: this.canvas }); pl.wantsFrame = false; } catch (e) { }
      pl.refit();
    },
    /* Where the stage sits in the page's order (it is fixed, so only the Tab order sees it): on the home, right after the
       hero, so Tab reaches the chain at a glance, whose rows pick the specimen, before the specimen itself; elsewhere, its place
       in src/template.html, before the views */
    place: function (v) {
      if (!this.fig) return;
      if (!this.homeParent) { this.homeParent = this.fig.parentNode; this.homeBefore = $('#main'); }
      var ev = v === 'walk' ? $('.view[data-view="walk"] #wk-hero') : null;
      if (ev) { if (this.fig.previousElementSibling !== ev) ev.parentNode.insertBefore(this.fig, ev.nextSibling); }
      else if (this.fig.parentNode !== this.homeParent && this.homeBefore) this.homeParent.insertBefore(this.fig, this.homeBefore);
    },
    /* The chapter's slot the plate sits in on a wide screen (src/modules/chapter.css .ch-spec-draw), or null for the stage beside
       the page (the home) and the phone's strip. The canvas and its pause button move. */
    host: function (el) {
      if (!this.canvas || el === this.hostEl) return;
      var pause = this.fig ? $('.stage-pause', this.fig) || (this.hostEl ? $('.stage-pause', this.hostEl.closest('.ch-spec')) : null) : null;
      this.dropFocus();
      $$('.ch-spec .ch-parts li[tabindex]').forEach(function (li) { li.removeAttribute('tabindex'); });
      if (el) {
        el.appendChild(this.canvas);
        var lab = $('.ch-spec-cap .label', el.closest('.ch-spec'));
        if (pause && lab) lab.appendChild(pause);
        this.fig.setAttribute('data-hosted', '1');
        // the parts list beside the plate answers the pointer and, item by item, the Tab key (Stage.answer)
        $$('.ch-parts li[data-n]', el.closest('.ch-spec')).forEach(function (li) { li.setAttribute('tabindex', '0'); });
      } else {
        this.fig.insertBefore(this.canvas, this.fig.firstChild);
        var tag = $('.stage-tag', this.fig);
        if (pause && tag) tag.appendChild(pause);
        this.fig.removeAttribute('data-hosted');
      }
      this.hostEl = el;
      this.snap = null;
      this.release(true);
      if (this.cur) { this.readParts(); this.a11y(); }
      this.refreshColors();
      this.resize();
    },
    // the phone's strip opened or closed (Band.set): the canvas shows in the opened strip only
    strip: function () { this.dropFocus(); this.release(true); this.a11y(); this.resize(); },
    /* The canvas's name and description, and on a plate with no parts list a list of its labels for the keyboard (22 Nov 2026,
       system 7). The name is the specimen's (the one the meta line and the phone's strip give, build/build.js SPECIMEN_NAME) and
       its labels; the caption describes it. The list stands after the canvas, out of sight until an item has the focus, and an
       item with the focus lights its part, as a row of a parts list does */
    a11y: function () {
      if (!this.ok || !this.cur) return;
      var self = this, pl = this.cur.pl, c = this.canvas, names = DATA.specimenNames || (window.CP_TERMS || {}).specimenNames || {}, nm = names[this.cur.name] || this.cur.name.replace(/-/g, ' ');
      var labs = pl.m.callouts.map(function (x) { return x.text.replace(/ /g, ' '); });
      c.setAttribute('aria-label', nm.charAt(0).toUpperCase() + nm.slice(1) + '.' + (labs.length ? ' Parts labelled: ' + labs.join(', ') + '.' : '') + ' The arrow keys turn it.');
      var cap = this.hostEl ? $('.ch-spec-cap > p:not(.ch-parts-k)', this.hostEl.closest('.ch-spec')) : $('#stage-caption');
      if (cap) { if (!cap.id) cap.id = 'spec-cap-' + this.cur.name; c.setAttribute('aria-describedby', cap.id); } else c.removeAttribute('aria-describedby');
      $$('.plate-keys').forEach(function (u) { if (u.parentNode) u.parentNode.removeChild(u); });
      if (this.parts || !labs.length || this.mode().noLabels || (!this.hostEl && narrow() && Band.collapsed)) return;
      var ul = document.createElement('ul'); ul.className = 'plate-keys'; ul.setAttribute('aria-label', 'Parts on the drawing');
      labs.forEach(function (t, i) { var li = document.createElement('li'); li.tabIndex = 0; li.textContent = t; li.setAttribute('data-ci', String(i)); ul.appendChild(li); });
      c.parentNode.insertBefore(ul, c.nextSibling);
      ul.addEventListener('focusin', function (e) { var x = self.cur && self.cur.pl.m.callouts[+e.target.getAttribute('data-ci')]; if (x) self.focusLabel(x); });
      ul.addEventListener('focusout', function (e) { if (!ul.contains(e.relatedTarget)) self.focusLabel(self.pinned || null); });
    },
    // with no 2D canvas or no kit there is nothing to draw, so the figure stays hidden rather than framing an empty canvas
    setVisible: function (v) { var self = this; this.active = v; if (!this.fig) return; var show = v && this.ok; this.fig.setAttribute('data-hidden', show ? '0' : '1'); this.fig.setAttribute('data-route', v ? 'spec' : 'none'); /* a page with no specimen has no strip on a phone (page revision 2, src/styles.css) */ if (show) { this.resize(); requestAnimationFrame(function () { self.resize(); }); this.idle(); } },
    // the entrance plays the first time a chapter's plate shows in a session (sessionStorage cp-drawn lists the chapters it has
    // played on); none under reduced motion, which shows the finished plate
    entrance: function () {
      var id = PAGE.kind === 'chapter' ? PAGE.chapter : '';
      if (reduced || !id) return;
      var seen = ''; try { seen = sessionStorage.getItem('cp-drawn') || ''; } catch (e) { }
      if ((' ' + seen + ' ').indexOf(' ' + id + ' ') >= 0) return;
      try { sessionStorage.setItem('cp-drawn', (seen + ' ' + id).trim()); } catch (e) { }
      this.inPending = true; this.inStart = 0; this.snap = null; // the clock starts on the plate's first frame on screen
      // and it ends, once the parts have settled and before the labels draw, with one slow turn and back: the cue that the
      // plate turns (22 Nov 2026, system 4; no words). The globe turns on its own and needs none
      this.cue = !(this.cur && this.cur.spin);
      this.wake();
    },
    // the entrance's progress, 1 at rest; it holds at CUE_K through the cue
    CUE_K: 0.83,
    inK: function () {
      if (!this.inStart) return this.inPending ? 0 : 1;
      var D = (this.cur && this.cur.pl.m.spec.dur) || this.IN_MS, C = this.cue ? this.CUE_MS : 0, t = performance.now() - this.inStart, k0 = this.CUE_K * D;
      if (t < k0) return t / D;
      if (t < k0 + C) return this.CUE_K;
      return Math.min(1, (t - C) / D);
    },
    // the cue's turn: 0 to CUE_YAW and back, with no jolt at either end
    cueYaw: function () {
      if (!this.inStart || !this.cue) return 0;
      var D = (this.cur && this.cur.pl.m.spec.dur) || this.IN_MS, u = (performance.now() - this.inStart - this.CUE_K * D) / this.CUE_MS;
      return u <= 0 || u >= 1 ? 0 : this.CUE_YAW * (1 - Math.cos(2 * Math.PI * u)) / 2;
    },
    // is the plate showing at all: the phone's collapsed strip shows its still, and a slot out of view draws nothing
    showing: function () {
      if (!this.ok || !this.cur || this.hidden || !this.active || !this.seen || !this.w || !this.h) return false;
      if (!this.hostEl && narrow() && Band.collapsed) return false;
      return true;
    },
    wake: function () { var self = this; if (!this.raf && this.ok) this.raf = requestAnimationFrame(function (t) { self.frame(t); }); },
    frame: function (t) {
      this.raf = 0;
      var dt = Math.min(0.05, (t - this.lastT) / 1000 || 0); this.lastT = t;
      if (!this.showing()) return;
      var more = false, now = performance.now(), slot = this.cur, pl = slot.pl;
      if (this.inPending) { this.inPending = false; this.inStart = now; }
      var k = this.inK(); if (k < 1) more = true;
      // the turn easing back to the drawn view after a release
      if (this.back) {
        var b = this.back, u = Math.min(1, (now - b.t0) / b.dur), e = 1 - Math.pow(1 - u, 3);
        this.userYaw = b.yaw * (1 - e); this.userPitch = b.pitch * (1 - e);
        if (u >= 1) { this.back = null; this.userYaw = 0; this.userPitch = 0; this.rawYaw = 0; this.rawPitch = 0; } else more = true;
      }
      // the labels fade out while the plate is turned, and start back once it is within about 4 degrees of its drawn view; a page
      // may hold them back until the plate is at rest (holdLabels: the Introduction's turn-in, src/modules/intro.js)
      var near = 4 * Math.PI / 180, cue = this.cueYaw();
      var turned = (this.dragging && this.dragMoved) || this.keyTurn || Math.abs(this.userYaw) > near || Math.abs(this.userPitch) > near || cue > 1e-4 || !!this.holdLabels;
      var want = turned ? 0 : 1;
      if (reduced) this.labA = want;
      else if (this.labA !== want) { this.labA = want ? Math.min(1, this.labA + dt / 0.28) : Math.max(0, this.labA - dt / 0.14); more = true; }
      // the globe turns on its own, unless the reader holds it or rests the pointer on it (so a pin can be pointed at), has paused
      // it, or asks for less motion
      if (slot.spin && !reduced && !this.still && !this.dragging && !this.keyTurn && !this.resting) { this.spinYaw += slot.spin * dt; more = true; }
      // (while it turns with its labels out, the plate draws its lighter turning frame, st.fast in src/plate.js: one device pixel per
      // css pixel, no shadows or fine lines; the labels never draw at that resolution, and the plate at rest draws in full)
      var st = { k: k, mode: this.mode(), dark: this.dark, el: this.canvas, dyaw: this.spinYaw + this.userYaw + cue, delev: this.userPitch, labA: this.labA, lite: narrow() && (turned || k < 1), pick: !turned && k >= 1 && !this.back, fast: turned && this.labA <= 0 };
      pl.render(this.ctx, this.w, this.h, this.dpr, st);
      // the plate moved a label to its other column: its slot is sized again and it draws once more
      if (pl.wantsFrame) { pl.wantsFrame = false; this.fit(); more = true; }
      // beside the home page's hero the caption stands on the drawing's foot: the empty band under it goes to the stage (--slack)
      if (!this.hostEl && !narrow()) { var ft = pl.foot(), sl = ft == null ? 0 : Math.max(0, Math.round(this.h - ft - 12)) + 'px'; if (this.fig.style.getPropertyValue('--slack') !== sl) this.fig.style.setProperty('--slack', sl); }
      if (this.snap) {
        var fade = Math.min(1, (now - this.transStart) / this.transDur), ctx = this.ctx;
        if (fade < 1 && this.snap.width === this.canvas.width && this.snap.height === this.canvas.height) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1 - fade; ctx.drawImage(this.snap, 0, 0); ctx.globalAlpha = 1; more = true; }
        else this.snap = null;
      }
      if (more) this.wake();
    },
    // the turn follows the hand one for one up to three quarters of its range, then slows into the end of it (22 Nov 2026: a
    // tanh over the whole range used it up in a fifth of the canvas)
    soft: function (v, lim) { var a = Math.abs(v), k0 = 0.75 * lim, r = lim - k0; return a <= k0 ? v : (v < 0 ? -1 : 1) * (k0 + r * Math.tanh((a - k0) / r)); },
    limits: function () { var t = (this.cur && this.cur.pl.m.spec.turn) || {}; return { yaw: t.yaw == null ? this.TURN.yaw : t.yaw, pitch: t.pitch == null ? this.TURN.pitch : t.pitch }; },
    turnBy: function (dyaw, dpitch) {
      var L = this.limits(), spin = this.cur && this.cur.spin;
      this.back = null;
      this.rawYaw += dyaw; this.rawPitch += dpitch;
      // the globe turns all the way round; the others keep inside their range
      this.userYaw = spin ? this.rawYaw : this.soft(this.rawYaw, L.yaw);
      this.userPitch = this.soft(this.rawPitch, L.pitch);
      this.turnMax = Math.max(this.turnMax, Math.abs(this.userYaw));
      this.wake();
    },
    // release: ease back to the drawn view (snap under reduced motion, or with now); the globe keeps the yaw it was left at
    release: function (now) {
      clearTimeout(this.keyT); this.keyTurn = false;
      if (this.cur && this.cur.spin) { this.spinYaw += this.userYaw; this.userYaw = 0; this.rawYaw = 0; }
      if (now || reduced || (!this.userYaw && !this.userPitch)) { this.back = null; this.userYaw = 0; this.userPitch = 0; this.rawYaw = 0; this.rawPitch = 0; if (now) this.labA = 1; this.wake(); return; }
      this.back = { t0: performance.now(), dur: this.BACK_MS, yaw: this.userYaw, pitch: this.userPitch };
      this.wake();
    },
    // the lists that name the parts of the drawing on show: the chapter's own, under its caption, and the phone strip's copy
    partLists: function () {
      var name = this.partsFor;
      return name ? $$('.view[data-view="stack"] article.chapter[data-specimen="' + name + '"] .ch-spec .ch-parts, #stage-caption .ch-parts') : [];
    },
    setFocus: function (n) {
      n = n ? +n : null;
      if (n && !(this.parts && this.cur && this.partsFor === this.cur.name && this.parts.some(function (p) { return +p.n === n; }))) n = null;
      this.focusN = n; this.hoverC = null;
      if (this.cur) { this.cur.pl.focusN(n); this.wake(); }
      this.partLists().forEach(function (ol) {
        ol.classList.toggle('has-on', !!n);
        $$('li[data-n]', ol).forEach(function (li) { li.classList.toggle('on', +li.getAttribute('data-n') === n); });
      });
    },
    // a label with no number (a chapter with no parts list) lights its part on the plate alone
    focusLabel: function (c) {
      if (c && c.n && this.parts) { if (this.focusN !== c.n) this.setFocus(c.n); return; }
      if (!c && this.focusN) { this.setFocus(null); return; }
      if (c === this.hoverC) return;
      this.hoverC = c || null;
      if (this.cur) { this.cur.pl.setFocus(c ? PLATE.focusOf(c) : null); this.wake(); }
    },
    // the plate went (a new plate, the slot left, the strip closed): nothing is pointed at, at once
    dropFocus: function () {
      if (this.focusN) this.setFocus(null);
      this.focusN = null; this.hoverC = null; this.pinned = null;
      if (this.cur) this.cur.pl.setFocus(null);
    },
    answer: function () {
      var self = this, ptr = 'mouse', held = null;
      // the number of the part an element belongs to, if it is a row of a list naming the drawing on show
      var nOf = function (el) {
        var x = el && el.closest ? el.closest('.ch-parts li[data-n]') : null;
        if (!x || self.partLists().indexOf(x.parentNode) < 0) return null;
        return +x.getAttribute('data-n') || null;
      };
      document.addEventListener('pointerdown', function (e) { ptr = e.pointerType || 'mouse'; }, true);
      document.addEventListener('pointerover', function (e) { if (e.pointerType === 'touch') return; var n = nOf(e.target); if (n) self.setFocus(n); });
      document.addEventListener('pointerout', function (e) { if (e.pointerType === 'touch' || !nOf(e.target) || nOf(e.relatedTarget)) return; self.setFocus(held); if (!held && self.pinned) self.focusLabel(self.pinned); });
      // a row reached by Tab lights its part while it holds the focus (a click's focus does not count: the pointer has it)
      document.addEventListener('focusin', function (e) {
        var n = nOf(e.target); if (!n || e.target.tagName.toLowerCase() !== 'li') return;
        var kb = true; try { kb = e.target.matches(':focus-visible'); } catch (x) { }
        if (kb) { held = n; self.setFocus(n); }
      });
      document.addEventListener('focusout', function (e) { if (held && e.target.matches && e.target.matches('.ch-parts li[data-n]')) { held = null; self.setFocus(null); } });
      document.addEventListener('click', function (e) {
        if (ptr !== 'touch' || e.defaultPrevented || (e.target.closest && e.target.closest('a'))) return; // a link in a row still leads where it says
        var n = nOf(e.target); if (n) self.setFocus(self.focusN === n ? null : n);
      });
    },
    // the plate under the pointer and the keys: drag to turn it, point at a label or a part to light it, arrows to turn it.
    // A turn follows the hand at about 0.16 degrees a pixel, so the whole range takes about 250 px (22 Nov 2026, system 3). A
    // click or a tap that does not move (under 3 px) pins the part under it and its row, and a second one, or Escape, lets go
    pointer: function () {
      var self = this, c = this.canvas, sx = 0, sy = 0, ox = 0, oy = 0, moved = false, id = null, K = 0.0028;
      c.setAttribute('tabindex', '0'); c.setAttribute('role', 'img'); c.setAttribute('aria-label', 'Drawing of the specimen. The arrow keys turn it.');
      var at = function (e) { var r = c.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; };
      c.addEventListener('pointerdown', function (e) {
        if ((e.pointerType === 'mouse' && e.button !== 0) || !self.showing()) return;
        self.dragging = true; self.dragMoved = false; moved = false; id = e.pointerId; sx = ox = e.clientX; sy = oy = e.clientY;
        self.rawYaw = self.userYaw; self.rawPitch = self.userPitch; self.back = null; self.turnMax = 0;
        try { c.setPointerCapture(e.pointerId); } catch (x) { }
        c.classList.add('is-dragging');
        if (e.pointerType === 'mouse') e.preventDefault();
        self.wake();
      });
      c.addEventListener('pointermove', function (e) {
        if (self.dragging && e.pointerId === id) {
          var dx = e.clientX - sx, dy = e.clientY - sy; sx = e.clientX; sy = e.clientY;
          if (!moved && Math.hypot(e.clientX - ox, e.clientY - oy) > 3) {
            // a turn starts with nothing lit: the labels fade with it
            moved = true; self.dragMoved = true; self.pinned = null; self.focusLabel(null);
            dx = e.clientX - ox; dy = e.clientY - oy;
          }
          if (moved) self.turnBy(dx * K, dy * K);
          return;
        }
        if (e.pointerType === 'touch' || self.labA < 1 || !self.cur) return;
        var p = at(e), hit = self.cur.pl.hitAt(p[0], p[1]);
        c.style.cursor = hit ? 'pointer' : '';
        if (!self.pinned) self.focusLabel(hit);
      });
      var up = function (e) {
        if (!self.dragging || (e && e.pointerId !== id)) return;
        self.dragging = false; self.dragMoved = false; c.classList.remove('is-dragging');
        // a click or tap that did not move pins the part under it; on the part already pinned, or on nothing, it lets go
        if (!moved && e && e.type === 'pointerup' && self.cur) {
          var p = at(e), hit = self.cur.pl.hitAt(p[0], p[1]);
          if (hit && self.pinned && (self.pinned === hit || (hit.n && self.pinned.n === hit.n))) hit = null;
          self.pinned = hit || null; self.focusLabel(hit || null);
          self.release();
          return;
        }
        self.release();
      };
      c.addEventListener('pointerup', up); c.addEventListener('pointercancel', up);
      c.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') self.resting = true; });
      c.addEventListener('pointerleave', function (e) { self.resting = false; if (!self.dragging && e.pointerType !== 'touch') { c.style.cursor = ''; if (!self.pinned) self.focusLabel(null); } self.wake(); });
      // the arrow keys turn it a step at a time; let go, and after a moment it eases back. Home or Escape puts it back at once;
      // Escape also lets a pinned part go
      c.addEventListener('keydown', function (e) {
        var step = 0.12, k = e.key, dx = 0, dy = 0;
        if (k === 'ArrowLeft') dx = -step; else if (k === 'ArrowRight') dx = step; else if (k === 'ArrowUp') dy = -step; else if (k === 'ArrowDown') dy = step;
        else if (k === 'Home' || k === 'Escape') {
          var did = false;
          if (k === 'Escape' && self.pinned) { self.pinned = null; self.focusLabel(null); did = true; }
          if (self.keyTurn || self.userYaw || self.userPitch) { self.release(); did = true; }
          if (did) e.preventDefault();
          return;
        }
        else return;
        e.preventDefault();
        if (!self.keyTurn) { self.rawYaw = self.userYaw; self.rawPitch = self.userPitch; self.turnMax = 0; }
        self.keyTurn = true; clearTimeout(self.keyT);
        self.turnBy(dx, dy);
      });
      c.addEventListener('keyup', function (e) {
        if (!/^Arrow/.test(e.key) || !self.keyTurn) return;
        clearTimeout(self.keyT); self.keyT = setTimeout(function () { self.release(); }, 900);
      });
      c.addEventListener('blur', function () { if (self.keyTurn) self.release(); });
    }
  };


  /* ---------------- phone specimen strip: a 64 px bar with a live thumbnail; a tap on it opens it; Contents opens the sheet ---------------- */
  var Band = {
    el: null, collapsed: true,
    init: function () {
      var self = this; this.el = $('.stage'); if (!this.el) return;
      var toggle = $('.stage-toggle'), menu = $('.stage-menu'), sheet = $('#sheet');
      this.set(true);
      // the collapsed strip's height (64 px, src/styles.css): the page keeps that much room at its foot (--strip-h)
      if (window.ResizeObserver) new ResizeObserver(function () { if (self.collapsed && narrow()) document.documentElement.style.setProperty('--strip-h', Math.round(self.el.getBoundingClientRect().height) + 'px'); }).observe(this.el);
      if (toggle) toggle.addEventListener('click', function () { self.set(!self.collapsed); });
      // the sheet is a modal (aria-modal in src/template.html): while it stands, the page behind and the skip link are inert, so
      // Tab stays in the sheet. Closing gives focus back to the button that opened it, or after a link to the heading the link
      // lands on (Keys.land). A call that changes nothing (the resize below, on every resize) leaves focus alone
      var opener = null;
      var open = function (v, href) {
        if (!sheet) return;
        var was = !sheet.hidden;
        sheet.hidden = !v; document.documentElement.style.overflow = v ? 'hidden' : '';
        if (v === was) return;
        [$('#app'), $('.skip')].forEach(function (el) { if (el) el.inert = v; });
        if (v) { opener = document.activeElement; var c = $('.sheet-close'); if (c) c.focus(); return; }
        var back = opener; opener = null;
        if (href) Keys.land(href);
        else if (back && back.focus && document.contains(back)) { try { back.focus({ preventScroll: true }); } catch (e) { } }
      };
      // the sheet marks the chapter being read and lists its sections under it, as the rail does on a wide screen (28 Oct 2026)
      var markSheet = function () {
        if (!sheet) return;
        var id = PAGE.chapter || (Router.current === 'stack' && Router.chain && Router.chain !== 'contents' ? Router.chain : '');
        $$('.sheet-chapters a[aria-current]', sheet).forEach(function (a) { a.removeAttribute('aria-current'); });
        $$('.sheet-secs', sheet).forEach(function (o) { o.remove(); });
        if (!id) return;
        var cur = $$('.sheet-chapters > li > a', sheet).filter(function (a) { var h = a.getAttribute('href') || ''; return h === '#' + id || new RegExp('(^|/)' + id + '/$').test(h); })[0];
        if (!cur) return;
        cur.setAttribute('aria-current', 'page');
        var toc = $$('.ch-rail .rail-toc', document).filter(function (o) { var r = o.closest('.ch-rail'), art = o.closest('article.chapter'); return !art || art.id === id; })[0];
        if (!toc) return;
        var ol = document.createElement('ol'); ol.className = 'sheet-secs'; ol.setAttribute('aria-label', 'In this chapter');
        $$('a', toc).forEach(function (a) { var li = document.createElement('li'), b = document.createElement('a'); b.href = a.getAttribute('href'); b.textContent = a.textContent; li.appendChild(b); ol.appendChild(li); });
        cur.parentNode.appendChild(ol);
      };
      if (menu) menu.addEventListener('click', function () {
        markSheet(); open(true);
        // the chapter being read in view at the top of the list, with the line before it showing; the list alone scrolls, so the
        // sheet's title and × stay on the screen (src/styles.css .sheet)
        var cur = $('.sheet-chapters a[aria-current]', sheet), list = $('.sheet-chapters', sheet);
        if (list) list.scrollTop = 0;
        if (cur && list) list.scrollTop = Math.max(0, cur.getBoundingClientRect().top - list.getBoundingClientRect().top - Math.round(cur.getBoundingClientRect().height * 0.6));
      });
      if (sheet) {
        sheet.addEventListener('click', function (e) { var a = e.target.closest('a'); if (a || e.target.closest('.sheet-close')) { open(false, a ? a.getAttribute('href') : null); self.set(true); } });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !sheet.hidden) open(false); });
        // Back and Forward leave the sheet standing over the new view with the page still locked, so close it on any route change
        window.addEventListener('hashchange', function () { if (!sheet.hidden) open(false); });
      }
      window.addEventListener('resize', function () { if (!narrow()) { open(false); self.set(true); } });
      // the turn's pause (WCAG 2.2.2: the globe, the one plate that moves on its own, turns for as long as the page is open). One
      // button, at the end of the plate tag on a laptop and over the thumbnail's corner on a phone (src/styles.css .stage-pause);
      // Stage.frame holds the turn while Stage.still is set, and the choice is kept on this device. Stage.show shows it for the
      // globe alone. Reduced motion never turns a plate, so it gets no button
      var tag = $('.stage-tag', this.el);
      if (!reduced && tag) {
        var still = false; try { still = localStorage.getItem('cp-still') === '1'; } catch (e) { }
        var pb = document.createElement('button'); pb.type = 'button'; pb.className = 'stage-pause';
        var draw = function () {
          Stage.still = still;
          var say = still ? 'Resume the turn' : 'Pause the turn';
          pb.setAttribute('aria-label', say); pb.title = say;
          pb.innerHTML = still ? '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M3 1.5v9l7.5-4.5z"/></svg>' : '<svg viewBox="0 0 12 12" aria-hidden="true" focusable="false"><path d="M2.5 1.5h2.5v9H2.5zM7 1.5h2.5v9H7z"/></svg>';
        };
        pb.addEventListener('click', function () { still = !still; try { localStorage.setItem('cp-still', still ? '1' : '0'); } catch (e) { } draw(); });
        draw(); pb.hidden = !(Stage.cur && Stage.cur.spin); tag.appendChild(pb);
        pb.addEventListener('click', function () { Stage.wake(); });
      }
    },
    set: function (collapsed) {
      this.collapsed = collapsed;
      this.el.setAttribute('data-collapsed', collapsed ? '1' : '0');
      // collapsed on a phone, Expand is the strip itself (a clear button over all of it but Contents, src/styles.css), so its
      // name says what a tap opens; opened, it is the Collapse pill
      var t = $('.stage-toggle'); if (t) { t.textContent = collapsed ? 'Expand' : 'Collapse'; t.setAttribute('aria-expanded', collapsed ? 'false' : 'true'); if (collapsed) t.setAttribute('aria-label', 'Open the drawing'); else t.removeAttribute('aria-label'); }
      if (!Stage.ok) return;
      Stage.strip(); // opened, the strip shows the live plate, numbered where the chapter lists its parts
      if (!collapsed && narrow() && !Stage.hostEl) Stage.entrance(); // opened, the plate makes its entrance (once a session per chapter)
    }
  };

  /* ---------------- router ---------------- */
  var VIEWS = ['home', 'stack', 'chain', 'intro', 'walk', 'briefing', 'landscape', 'ai-chips', 'suppliers', 'geopolitics', 'controls', 'export-controls', 'thresholds', 'exposure', 'glossary', 'sources'];
  var ALIAS = { chain: 'stack', home: 'walk', intro: 'walk', briefing: 'walk', geopolitics: 'stack', thresholds: 'controls', sources: 'stack', 'export-controls': 'controls', 'ai-chips': 'landscape' }; // the tab names typed as routes land on their pages // the Sources page was retired; its sources sit at the end of each chapter // the licence-thresholds tab was retired; its route lands on the board
  var MODULE_VIEWS = {}; // modules register { activate(), stage: bool } per view through window.CP.register
  /* Each chapter has a page of its own since 28 Oct 2026 (build/build.js), and so do The Chain's contents: PAGE says which page
     this is, the home page (the views), the contents page (/supply-chain/), a chapter's page (that chapter alone), the
     Glossary's page (/glossary/, since 30 Oct 2026) or the book (the contents and every chapter, for print), and where the
     site's root is from here. away(hash) is the address a hash belongs at when this page does not serve it, and ''
     when it does (src/preroute.js away()); addr(hash) is the address a link the app writes should carry: the hash itself
     where this page serves it, else that page's address, so a link to a chapter is a real link */
  var PAGE = (window.CP_PRE && window.CP_PRE.page) || { kind: 'book', chapter: '', root: '' };
  var INTRO = 'introduction'; // the Introduction's page, introduction/ (23 Nov 2026): the walk alone (src/preroute.js INTRO)
  // (Suppliers' page, suppliers/, is kind "suppliers": src/preroute.js SUPPLIERS)
  var away = function (h) { return window.CP_PRE && window.CP_PRE.away ? window.CP_PRE.away(h) : ''; };
  var addr = function (h) { return away(h) || h; };
  /* An action that used to follow a route on the same page (a search result's chip card, supplier filter or flashcard, a
     glossary passage's paragraph) and now crosses to another page is kept for that page in sessionStorage; the page it
     lands on carries it out once it has booted (Router.init). go(href, act) follows a link the app built: on this page it
     returns false and the caller acts as before; elsewhere it keeps act and leaves, and returns true */
  var AFTER = 'cp-after';
  /* need(name, fn): the shared files the app fetches only when it needs them (build/build.js writes their addresses into
     CP_ASSETS): search.js, the search index, when the search opens; glossary.js, the Glossary's lists and the chapters'
     passages, when the Glossary opens. fn runs once the file is in, or at once if it already is (or failed to come) */
  var NEEDS = { 'search.js': 'CP_SEARCH', 'glossary.js': 'CP_GLOSSARY' }, waits = {};
  var need = function (name, fn) {
    if (window[NEEDS[name]] || !(window.CP_ASSETS || {})[name]) { if (fn) fn(); return; }
    if (waits[name]) { if (fn) waits[name].push(fn); return; }
    waits[name] = fn ? [fn] : [];
    var sc = document.createElement('script'); sc.src = window.CP_ASSETS[name];
    sc.onload = sc.onerror = function () { var l = waits[name]; waits[name] = null; l.forEach(function (f) { try { f(); } catch (e) { console.warn(e); } }); };
    document.head.appendChild(sc);
  };
  var go = function (href, act) {
    var to = away(href); if (!to) return false;
    try { if (act) sessionStorage.setItem(AFTER, JSON.stringify(act)); } catch (e) { }
    location.href = to; return true;
  };
  var Router = {
    current: null, from: null, places: {}, marks: 0, chain: null,
    init: function () {
      var self = this;
      // the reader's place in the chain, kept under the mark of the history entry it belongs to (route()). As Back or Forward leaves
      // an entry, the browser moves the page to the other entry's place (in the chapter still showing), and history.state is
      // already the other entry's, so that scroll is not taken for the reader's
      window.addEventListener('scroll', function () { if (self.current === 'stack' && self.place && (history.state || {}).cpPlace === self.place) self.places[self.place] = window.pageYOffset; }, { passive: true });
      window.addEventListener('hashchange', function () { self.route(); });
      // chapter links carry their static page as the href, for search engines, and the app's route in data-route: a plain
      // click stays in the app (a click on the route already showing lands it again); a new-tab click opens the static page
      // (only the book still carries data-route: on the home page and the chapter pages a chapter link is a plain link to its page)
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[data-route]') : null;
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        var r = a.getAttribute('data-route');
        if (away(r)) return; // not on this page: the link's own address
        e.preventDefault();
        if (r === location.hash) self.route(); else location.hash = r;
      });
      // a fragment link whose place is on another page (a glossary entry from a chapter, another chapter's section) goes to that
      // page's address; a click with a modifier opens this address in a new tab, whose page forwards it the same way
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('a[href^="#"]') : null;
        if (!a || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        var to = away(a.getAttribute('href'));
        if (to) { e.preventDefault(); location.href = to; }
      });
      var wm = $('.wordmark'); // the wordmark always takes you back to the top of the stack (from another page, its link goes home)
      if (wm && PAGE.kind === 'home') wm.addEventListener('click', function (e) { e.preventDefault(); if (location.hash && location.hash !== '#/') location.hash = '#/'; window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
      this.route();
      // an action kept by the page the reader came from (go(), above), once this page has drawn its view
      var act = null; try { act = JSON.parse(sessionStorage.getItem(AFTER) || 'null'); sessionStorage.removeItem(AFTER); } catch (e) { act = null; }
      if (act) setTimeout(function () { self.after(act); }, 60);
    },
    /* the kept action (go()): a chip's card on AI Chips, a filter on Suppliers, a deck at one card, a passage flashed */
    after: function (act) {
      if (act.chip) Landscape.openCard(act.chip, { show: true });
      if (act.q) Suppliers.show({ q: act.q });
      if (act.country) Suppliers.show({ country: act.country }); // a Glossary country's firms (src/modules/lookup.js)
      if (act.card && Tools.openCard) Tools.openCard(act.card.id, act.card.i);
      if (act.para && window.CP.Lookup && window.CP.Lookup.flash) window.CP.Lookup.flash(act.para);
      if (act.land) Keys.land(act.land); // a search result's place takes focus, as it did on one page
    },
    route: function () {
      // an address of a chapter merged away lands in the merged chapter (src/preroute.js moved(), build/retired-chapters.js)
      var mv = window.CP_PRE && window.CP_PRE.moved ? window.CP_PRE.moved(location.hash) : '';
      if (mv) { try { history.replaceState(history.state, '', location.pathname + location.search + mv); } catch (e) { } }
      // a hash this page does not serve (a chapter's on the home page, a view's on a chapter's page) goes to its page, in
      // place of this entry, so Back returns to where the reader was
      var to = away(location.hash);
      if (to) { location.replace(to); return; }
      var h = location.hash || '#/', m = h.match(/^#\/([a-z-]+)/), bare = h.replace(/^#/, '');
      var atHome = bare === '' || bare === '/' || bare.indexOf('/?') === 0; // '#/?country=JP' is the home page with a query
      var v = (atHome || m) ? 'walk' : 'stack'; // the site opens on the walk (trial, 11 Sept 2026); an unknown #/route goes home; a bare chapter anchor opens the chain
      if (PAGE.kind !== 'home' && PAGE.kind !== INTRO && v === 'walk') { v = 'stack'; m = null; bare = ''; } // a chapter's page and the book hold The Chain alone (their own top)
      if (PAGE.kind === 'glossary') { v = 'glossary'; m = null; bare = ''; } // the Glossary's page holds the Glossary alone, and every address it serves is the Glossary's
      if (m && VIEWS.indexOf(m[1]) >= 0) v = m[1];
      var anchor = v === 'geopolitics' ? 'geopolitics' : ((!m && bare && !atHome) ? dec(bare) : null);
      if (anchor && !m) { // a bare anchor belongs to whichever view holds it; one that sits outside them all (the skip link's #app) leaves the view alone
        var target = document.getElementById(anchor), host = target && target.closest ? target.closest('.view[data-view]') : null;
        if (host) v = host.getAttribute('data-view');
        else if (target) v = this.current || v;
        else if (window.CP_PRE && window.CP_PRE.route) v = window.CP_PRE.route(h).view || v; // not on the page yet (the Glossary's entries come with glossary.js): the view its prefix names
      }
      if (ALIAS[v]) v = ALIAS[v];
      // the Introduction's page holds its walk alone (a bare anchor in it keeps its place), and Suppliers' page Suppliers alone (an
      // old anchor of its static page lands in it: Suppliers.landOld)
      if (PAGE.kind === INTRO && v !== 'walk') v = 'walk';
      if (PAGE.kind === 'suppliers' && v !== 'suppliers') v = 'suppliers';
      var sub = null; // the Export Controls page has three sections
      if (v === 'exposure') { v = 'controls'; sub = 'exposure'; } else if (v === 'controls') sub = 'timeline';
      var em = h.match(/^#\/controls\/([^?#\/]+)/), evId = em ? dec(em[1]) : null; // #/controls/<event-id> opens the chronology on that entry
      var xm = h.match(/^#\/exposure\/([^?#\/]+)/), exId = xm ? dec(xm[1]).toLowerCase() : null; // #/exposure/<slug> opens the China revenue share panel on that firm's chart
      var changed = v !== this.current || sub !== this.currentSub;
      // The Chain shows one chapter at a time, at the chapter's own address: an anchor opens the chapter that holds it (a
      // section, a figure, a source, the chapter itself), and #/chain the contents. turned: The Chain now shows another one
      var chain = v === 'stack' ? this.chainOf(anchor) : this.chain, turned = v === 'stack' && chain !== this.chain;
      // The chain's address does not follow the scroll, so Back to it from another view (a card's China line, a search result)
      // or from another chapter would land on the chapter's top. Each history entry the chain serves takes a mark of its own
      // (history.state.cpPlace) and keeps the reader's place under it. A link or a tab makes a new entry, which has no mark, so
      // an arrival at a marked entry from another view, or at another entry's mark within The Chain, is Back or Forward, and the
      // reader goes back to that place. A route to the entry already showing (a search result for the address in view) keeps
      // its mark and lands as a link would. The walk keeps its own place (owns()).
      var backY = null;
      if (v === 'stack') {
        var mark = (history.state || {}).cpPlace;
        if (mark && (changed || mark !== this.place) && this.places[mark] != null) backY = this.places[mark];
        if (!mark) { mark = 'p' + Date.now().toString(36) + (++this.marks); try { history.replaceState({ cpPlace: mark }, ''); } catch (e) { mark = null; } }
        this.place = mark;
        this.chain = chain;
        document.documentElement.setAttribute('data-chain', chain); // src/template.html shows that one alone
      }
      this.from = this.current; // the walk reads this to tell a return from a step within it
      this.current = v; this.currentSub = sub;
      if (changed || turned) Sections.currentId = null; // a new view draws its own specimen on arrival: the chain its chapter's, AI Chips its package or chip
      if (sub) {
        $$('.view[data-view="controls"] .sub').forEach(function (s) { s.hidden = s.getAttribute('data-sub') !== sub; });
        $$('#controls-subtabs a').forEach(function (a) { if (a.getAttribute('data-sub') === sub) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      }
      $$('.view').forEach(function (s) { s.hidden = s.getAttribute('data-view') !== v; });
      document.documentElement.setAttribute('data-view', v); // the chapter page's styles read it (src/modules/chapter.css: the stage beside the page goes on The Chain)
      if (v !== 'stack') Stage.host(null); // the drawing leaves a chapter's slot for the stage of the view it goes to
      Stage.place(v); // on the home the stage follows the marks that pick its specimen in the Tab order
      if (v !== 'stack') document.documentElement.classList.remove('slim-on', 'mast-up'); // the phone's slim bar and the raised masthead belong to The Chain
      // Until the first route the template's CSS showed the view the address names (read in <head> by src/preroute.js), so it
      // could paint while the page arrived. From here the hidden attributes decide. A reader who scrolled or tapped in that
      // time keeps their place: the first route neither returns them to the top nor jumps to the anchor (kept).
      // A page reached by Back or Forward from another page (each chapter has its own since 28 Oct 2026) is the browser's to
      // put back where the reader left it, so the first route leaves its scroll alone too
      var pre = window.CP_PRE || {}, first = !this.routed;
      var nav = first && window.performance && performance.getEntriesByType ? (performance.getEntriesByType('navigation')[0] || {}).type : '';
      var kept = first && (!!pre.touched || nav === 'back_forward');
      if (first) {
        document.documentElement.classList.add('booted');
        if (pre.view && pre.view !== v) console.warn('src/preroute.js showed "' + pre.view + '" while the page loaded, but the router opens "' + v + '" for ' + location.hash);
      }
      // the tab of the view shown is the current one; the walk's tab, Intro, only on the Introduction's page, since the home's
      // walk view is the drawing, whose way back is the wordmark (owner, 23 Nov 2026)
      $$('.tabs a').forEach(function (a) { var dv = a.getAttribute('data-view'); var on = dv === v && !(dv === 'walk' && PAGE.kind !== INTRO); if (on) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
      if (narrow()) { var strip = $('.tabs'), onTab = $('.tabs a[aria-current="page"]'); if (strip && onTab) { var sr = strip.getBoundingClientRect(), tr = onTab.getBoundingClientRect(); if (tr.left < sr.left) strip.scrollLeft -= sr.left - tr.left; else if (tr.right > sr.right) strip.scrollLeft += tr.right - sr.right; } } // the phone tab strip scrolls; keep the current tab in view by moving the strip alone (scrollIntoView would also move the Tab starting point to the tab, so the first Tab skipped the skip link)
      // the printed cover's art is fetched only on the way to print (src/template.html), never because The Chain was read
      var mv = MODULE_VIEWS[v];
      Stage.setVisible(v === 'stack' || (v === 'walk' && PAGE.kind !== 'home') || !!(mv && mv.stage)); // AI Chips draws its own packages, and the home's walk view is the drawing alone, so the stage does not show there
      if (mv && mv.activate) { try { mv.activate(); } catch (err) { console.warn('view module failed', v, err); } }
      if (v === 'landscape') Landscape.activate();
      else if (v === 'suppliers') Suppliers.activate();
      else if (v === 'controls') { Controls.activate(); if (!Geo.built) Geo.build(); else Geo.terms(); Geo.renderLatest(); if (window.CP_STRIP) window.CP_STRIP(); } // the next date's countdown is redrawn each visit, from that day, and the history strip is drawn as the view shows (src/modules/ec-strip.js)
      // an entry's address (#/controls/<event-id>) opens and marks that entry; leaving it for the board's own address (the tab, a
      // link) is a new place too, so the mark goes, a By subject choice the entry set aside comes back, and the page starts at the top
      var leftEntry = v === 'controls' && !evId && !!this.evId, focused = false;
      if (v === 'controls' && !evId) { Geo.mark(null); if (Geo.modeBack) { var mb = Geo.modeBack; Geo.modeBack = null; Geo.setMode(mb, false); } }
      if (evId && v === 'controls') { focused = Geo.focusEvent(evId, !this.routed || changed); if (!focused) Geo.mark(null); }
      this.evId = v === 'controls' ? evId : null;
      // a firm's address (#/exposure/<slug>) lands on that firm's chart; the panel's own address (#/exposure, the tab) starts at the top again
      var leftFirm = sub === 'exposure' && !exId && !!this.exId;
      if (exId && sub === 'exposure') focused = Controls.focusFirm(exId, !this.routed || changed) || focused;
      this.exId = sub === 'exposure' ? exId : null;
      // no anchor to land on (or an entry address naming no entry), so start the new view at the top ("#/" included); a view that
      // places the page itself (the walk returning the reader to the step they left) says so through owns()
      var root = document.documentElement, sb = root.style.scrollBehavior;
      var jump = function (y) { root.style.scrollBehavior = 'auto'; window.scrollTo(0, y); root.style.scrollBehavior = sb; }; // html glides (styles.css); these are jumps
      if (turned && !anchor && backY === null && !kept) jump(0); // The Chain's contents, from a chapter: its top
      else if ((changed || leftEntry || leftFirm) && !anchor && !focused && backY === null && !kept && !(mv && mv.owns && mv.owns())) window.scrollTo(0, 0);
      if (v === 'stack' || v === 'walk') {
        if (backY !== null) { // Back or Forward to an entry of the chain: the place the reader left, at once
          jump(backY);
          this.booted = true;
        } else if (anchor) {
          var el = document.getElementById(anchor);
          // an address that names a folded list (a chapter's Sources) or a place inside one opens it (28 Oct 2026)
          var fold = el ? (el.tagName === 'DETAILS' ? el : el.closest && el.closest('details')) : null;
          if (fold && !fold.open) fold.open = true;
          if (el && !kept) {
            var jumpIt = !this.booted || changed || turned;
            scrollToEl(el, !jumpIt); // first load, a new view or another chapter: jump; within the chapter: glide
            if (jumpIt) this.settle(el);
          }
          this.booted = true;
        }
        Sections.update();
        // a link to another chapter hid the one it sat in, and with it the focus: the new chapter's title takes it (Keys.land
        // leaves alone a focus that is still on the page). Back and Forward return to a place, not to a heading
        if (turned && this.routed && backY === null) Keys.land(location.hash);
      }
      this.routed = true;
      this.title();
      // one page view per route change (the counter counts the first load itself)
      var gc = window.goatcounter;
      if (gc && gc.path) { var pth = gc.path(); if (this.counted === undefined) this.counted = pth; else if (pth !== this.counted && gc.count) { this.counted = pth; try { gc.count(); } catch (err) { } } }
    },
    /* the tab's title: the approved title of the matching static page (build/page-titles.json, through the cp-titles meta),
       and on The Chain the chapter in view, so the open chapters no longer all read "The Chain" */
    title: function () {
      if (!this.titles) { try { this.titles = JSON.parse(document.querySelector('meta[name="cp-titles"]').getAttribute('content')) || {}; } catch (e) { this.titles = {}; } }
      var T = this.titles, v = this.current, ch = v === 'stack' && this.chain !== 'contents' && Sections.currentId ? '/' + Sections.currentId + '/' : '';
      var page = { walk: PAGE.kind === INTRO ? '/' + INTRO + '/' : '/', landscape: '/chips/', suppliers: '/suppliers/', controls: '/export-controls/', glossary: '/glossary/', stack: '/supply-chain/' }[v];
      document.title = (ch && T[ch]) || (page && T[page]) || (v === 'stack' ? 'Supply Chain · Chip Supply Chain' : T['/'] || 'Chip Supply Chain');
    },
    /* what The Chain shows for an anchor: the chapter that holds it, or the contents (#/chain, the contents' own ids, an id
       found nowhere) */
    chainOf: function (anchor) {
      if (PAGE.kind === 'chapter') return PAGE.chapter; // a chapter's page shows its chapter, whichever of its anchors is named
      if (PAGE.kind === 'contents') return 'contents'; // and the contents page its contents
      var el = anchor ? document.getElementById(anchor) : null, ch = el && el.closest ? el.closest('article.chapter') : null;
      return ch && ch.closest('.view[data-view="stack"]') ? ch.id : 'contents';
    },
    /* a jump lands before the web fonts, late images and freshly built rows settle, and anything reflowing above the target
       moves it; for the next second or two, put it back whenever it has drifted, unless the reader has started to scroll or gone elsewhere */
    settle: function (el) {
      // each settle takes a number, and a newer one retires the older: a Glossary passage link settles the passage after the
      // router has settled its chapter, and the chapter must not pull the page back to its top (correctness P1-1)
      var self = this, gen = this.settleGen = (this.settleGen || 0) + 1;
      var moved = false, h0 = location.hash, mark = function () { moved = true; self.settling = 0; };
      ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) { window.addEventListener(t, mark, { passive: true, once: true }); });
      // until the page has settled, or the reader moves it, a shift of the page is not the reader's scroll (Rail.update):
      // the browser keeps the anchor in place as late faces and pictures reflow the text above it
      this.settling = Date.now() + 2000;
      var again = function () {
        if (gen !== self.settleGen || moved || location.hash !== h0 || !document.contains(el) || el.closest('[hidden]')) return;
        if (Math.abs(el.getBoundingClientRect().top - landAt(el)) > 2) scrollToEl(el, false);
      };
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { setTimeout(again, 30); });
      if (document.readyState !== 'complete') window.addEventListener('load', function () { setTimeout(again, 30); }, { once: true });
      setTimeout(again, 400); setTimeout(again, 1200);
    }
  };

  /* ---------------- section tracking (stack view) ---------------- */
  var Sections = {
    items: [], walkItems: [], currentId: null, heroBottom: 0, hold: null,
    init: function () {
      var self = this;
      // each view's own (.view: <html> carries data-view too, so a bare [data-view] would take in the whole page)
      this.items = $$('.view[data-view="stack"] [data-specimen]');
      this.walkItems = $$('.view[data-view="walk"] [data-specimen]');
      window.addEventListener('scroll', function () { self.update(); }, { passive: true });
      window.addEventListener('resize', function () { self.update(); });
      $('.to-top').addEventListener('click', function () { window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' }); });
      this.update();
    },
    update: function () {
      var toTop = $('.to-top'); // Back to top on every long page, not only the chain (on a phone too: Top left the strip, page revision 2)
      if (toTop) {
        var contentsEl = Router.current === 'stack' && Router.chain === 'contents' ? $('#contents') : null;
        var far = contentsEl ? contentsEl.getBoundingClientRect().bottom < 0 : window.scrollY > window.innerHeight * 0.8;
        // on a phone the pill sat over the text: there it shows only while the reader heads back up, and goes after 3 s at rest
        // or on the next move down (28 Oct 2026); a wide screen keeps it in its empty corner
        if (narrow()) {
          var y = window.scrollY, dy = y - (this.lastY == null ? y : this.lastY), self2 = this; this.lastY = y;
          if (!far || dy > 6) this.upShow = false;
          else if (dy < -6) { this.upShow = true; clearTimeout(this.upT); this.upT = setTimeout(function () { self2.upShow = false; var b = $('.to-top'); if (b && document.activeElement !== b) b.setAttribute('data-show', '0'); }, 3000); }
          far = far && !!this.upShow;
        }
        toTop.setAttribute('data-show', far ? '1' : '0');
      }
      if (Router.current !== 'stack' && Router.current !== 'walk') return;
      var items = Router.current === 'walk' ? this.walkItems : this.items;
      if (!items || !items.length) return; // before init, or a view with nothing to track
      // (a page may name the item itself, pick: on the Introduction the walk names the stage being read, so the specimen changes
      // with the rail and the wine numeral, src/modules/intro.js and src/modules/walk.js)
      var vh = window.innerHeight, probe = narrow() ? vh * 0.55 : vh * 0.42, best = null, bestTop = -Infinity;
      var named = this.pick ? this.pick() : null;
      if (named && items.indexOf(named) < 0) named = null;
      var first = null;
      for (var i = 0; i < items.length; i++) {
        var r = items[i].getBoundingClientRect();
        if (!r.width && !r.height) continue; // not laid out (The Chain shows one chapter; ?only= hides the others): its top reads 0 and would win
        if (!first) first = items[i];
        if (!named && r.top <= probe && r.top > bestTop) { best = items[i]; bestTop = r.top; }
      }
      if (named) best = named;
      if (!best) best = first || items[0];
      // a pick in the home hero's list (src/modules/walk.js sets hold) keeps the hero on the stage while any of the hero is on
      // screen, so the row marked in wine is always the specimen shown, even once the walk's first step has crossed the probe
      if (this.hold) { var hb = this.hold.getBoundingClientRect().bottom; if (Router.current === 'walk' && hb > cssPx('--masthead') + 24) best = this.hold; else this.hold = null; }
      if (!best) return;
      // The Chain's contents show no chapter: the phone's strip shows the first chapter's specimen, and no chapter is in view
      var none = !first && Router.current === 'stack';
      var r2 = best.getBoundingClientRect();
      var p = r2.height > vh ? Math.max(0, Math.min(1, (probe - r2.top) / (r2.height - vh * 0.3))) : 0;
      void p; // the point drawings turned as the chapter scrolled; a plate holds its drawn view
      // on a wide screen The Chain's drawing stands in the chapter's own slot under its opener, whichever slot is in view
      // (src/modules/chapter.css .ch-spec-draw); on a phone it stays in the strip and follows the chapter, as before
      var inSlot = Router.current === 'stack' && slotWide(); // from 640 px up (22 Nov 2026: a tablet held upright had only the strip)
      if (inSlot) this.hostSpec(); else if (Stage.hostEl) Stage.host(null);
      // (the page's head marks the strip hosted from the first paint on a chapter's page from 640 px, src/template.html; under
      // 640 px, where no plate stands in the page, a mark the app did not make goes: a phone turned upright after loading)
      else if (Band.el && Band.el.hasAttribute('data-hosted')) Band.el.removeAttribute('data-hosted');
      var id = none ? null : best.id || best.getAttribute('data-specimen');
      // the home hero keeps one id while the reader picks its specimen (src/modules/walk.js), so the specimen it names counts too
      var key = id + '|' + (best.getAttribute('data-specimen') || '');
      if (id !== this.currentId || key !== this.currentKey) {
        this.currentId = id; this.currentKey = key;
        if (Router.current === 'stack') Router.title();
        if (!inSlot) Stage.show(best.getAttribute('data-specimen'), null, this.caption(best), this.specTag(best));
        // a phone builds only the next two specimens ahead of the reader (a wide screen queues them all at boot)
        if (narrow()) {
          var ahead = [];
          for (var j = items.indexOf(best) + 1; j < items.length && ahead.length < 2; j++) { var nm = items[j].getAttribute('data-specimen'); if (nm && nm !== best.getAttribute('data-specimen') && ahead.indexOf(nm) < 0) ahead.push(nm); }
          Stage.soon(ahead);
        }
      }
      // the strip's wine rule (page revision 2): the share of the chapter read on The Chain, of the page on home
      if (narrow() && Band.el) {
        var cur = Router.current === 'stack' && this.currentId ? document.getElementById(this.currentId) : null, read = 0;
        if (cur) { var cr = cur.getBoundingClientRect(); read = cr.height ? (vh - cr.top) / cr.height : 0; }
        else { var de = document.documentElement; read = de.scrollHeight ? (window.pageYOffset + vh) / de.scrollHeight : 0; }
        Band.el.style.setProperty('--read', Math.max(0, Math.min(1, read)).toFixed(3));
      }
      Rail.update();
    },
    // the stage's tag for an item: "Specimen 04 · Lithography" beside the page on a laptop; on the phone's strip (page revision 2,
    // src/styles.css) "Specimen 04 · EUV scanner", the specimen's own name, over "Tap for the drawing and its parts" ("Tap for
    // the full drawing" for a drawing with no numbered parts)
    specTag: function (item) {
      var num = item.getAttribute('data-number'), sp = item.getAttribute('data-specimen') || '';
      // the names come with the data on the home page and with terms.js on every page (a chapter's page loads no data)
      var ch = num ? esc(item.getAttribute('data-title') || '') : 'the whole chip', name = (DATA.specimenNames || (window.CP_TERMS || {}).specimenNames || {})[sp];
      var parts = Router.current === 'stack' && $('.ch-spec .ch-parts', item);
      return 'Specimen <b>' + (num || '00') + '</b> · <span class="tag-ch">' + ch + '</span><span class="tag-sp">' + (name ? esc(name.charAt(0).toUpperCase() + name.slice(1)) : ch) + '</span>'
        + '<span class="tag-tap">' + (parts ? 'Tap for the drawing and its parts' : 'Tap for the full drawing') + '</span>';
    },
    // the caption the stage shows for an item: its own words, and on The Chain the parts list under them (the phone's strip
    // shows it once expanded)
    caption: function (item) {
      var c = item.getAttribute('data-caption') ? esc(item.getAttribute('data-caption')) : null;
      var parts = Router.current === 'stack' ? $('.ch-spec .ch-parts', item) : null, k = parts ? $('.ch-spec .ch-parts-k', item) : null;
      // the parts first, so the opened strip names the drawing's numbers before its scroll (28 Oct 2026; they sat under the caption)
      return c && parts ? '<span class="stage-parts">' + (k ? k.outerHTML : '') + parts.outerHTML + '</span><span class="stage-cap-t">' + c + '</span>' : c;
    },
    // the chapter's slot that is most in view takes the drawing, and the drawing becomes that chapter's specimen
    hostSpec: function () {
      var slots = this.slots || (this.slots = $$('.view[data-view="stack"] .ch-spec-draw'));
      var vh = window.innerHeight, top = cssPx('--masthead'), best = null, most = 0;
      for (var i = 0; i < slots.length; i++) {
        var r = slots[i].getBoundingClientRect();
        if (!r.height) continue;
        var v = Math.min(r.bottom, vh) - Math.max(r.top, top);
        if (v > most) { most = v; best = slots[i]; }
      }
      if (!best || best === Stage.hostEl) return;
      var ch = best.closest('article.chapter');
      if (!ch) return;
      Stage.host(best);
      Stage.show(ch.getAttribute('data-specimen'), null, this.caption(ch), this.specTag(ch));
      Stage.balloonsSnap = true;
    }
  };

  /* ---------------- the chapter's contents rail and the phone's slim bar (redesign stage 2) ----------------
     The rail's On this page marks the section the reader is in (src/modules/chapter.css .rail-toc a[aria-current]). On a phone
     the masthead goes up as the reader scrolls down a chapter and comes back as they scroll up, and once the opener has gone a
     slim bar at the top names the chapter and the section (.ch-slim, a link to the chapter's top). */
  var Rail = {
    slim: null, lastY: 0,
    update: function () {
      var html = document.documentElement, y = window.pageYOffset;
      var ch = Router.current === 'stack' && Sections.currentId ? document.getElementById(Sections.currentId) : null;
      if (!ch || !ch.classList || !ch.classList.contains('chapter')) {
        this.set(null);
        // the Introduction on a phone (30 Nov 2026, option 2 of mock 9 (b)): its masthead goes up and comes back by the chapter's
        // own rules, below, and the walk's rail takes the top of the screen while it is up (src/modules/walk.css)
        if (Router.current === 'walk' && PAGE.kind === INTRO && narrow()) { this.mast(y); return; }
        html.classList.remove('mast-up'); this.lastY = y; return;
      }
      if (!ch._rail) ch._rail = $$('.rail-toc a', ch).map(function (a) { return [a, document.getElementById(dec(a.getAttribute('href').slice(1)))]; }).filter(function (x) { return x[1]; });
      var line = Math.max(window.innerHeight * 0.3, headerH() + 40), cur = null;
      ch._rail.forEach(function (x) { if (x[1].getBoundingClientRect().top < line) cur = x; });
      if (ch._railCur !== cur) { if (ch._railCur) ch._railCur[0].removeAttribute('aria-current'); if (cur) cur[0].setAttribute('aria-current', 'location'); ch._railCur = cur; }
      if (!narrow()) { this.set(null); html.classList.remove('mast-up'); this.lastY = y; return; }
      var open = $('.ch-open', ch), past = open && open.getBoundingClientRect().bottom < 0;
      this.set(past ? ch : null, cur);
      this.mast(y);
    },
    // the masthead: up while the reader scrolls down past the top of the page, back as soon as they scroll up
    mast: function (y) {
      var html = document.documentElement, dy = y - this.lastY;
      // a jump (a link, a search result, the page landing on an anchor) moves hundreds of pixels at once: the masthead stays; so
      // does the page settling after a landing, before the reader has moved it (Router.settle)
      if (Router.settling && Date.now() < Router.settling) { this.lastY = y; return; }
      if (y < 200 || $('#sheet:not([hidden])') || Math.abs(dy) > 320) html.classList.remove('mast-up');
      else if (dy > 6) html.classList.add('mast-up');
      else if (dy < -6) html.classList.remove('mast-up');
      if (Math.abs(dy) > 6 || y < 200) this.lastY = y;
    },
    set: function (ch, cur) {
      var html = document.documentElement;
      if (!ch) { html.classList.remove('slim-on'); return; }
      if (!this.slim) {
        this.slim = document.createElement('a'); this.slim.className = 'ch-slim';
        this.slim.innerHTML = '<span class="n"></span><span class="t"></span><span class="s"></span>';
        document.body.appendChild(this.slim);
      }
      var a = this.slim;
      if (a.getAttribute('href') !== '#' + ch.id) {
        a.setAttribute('href', '#' + ch.id);
        a.setAttribute('aria-label', 'Back to the top of ' + (ch.getAttribute('data-title') || ''));
        $('.n', a).textContent = ch.getAttribute('data-number') || '';
        $('.t', a).textContent = ch.getAttribute('data-title') || '';
      }
      $('.s', a).textContent = cur ? cur[0].textContent : '';
      html.classList.add('slim-on');
    }
  };

  /* ---------------- AI Chips: the shelves ----------------
     Design round seven, option B "the shelves" (qa/design7/b/ in the main checkout, chosen 28 Oct 2026; the build brief is
     qa/design7/BUILD-SHELVES.md). The head sets the title and the standfirst beside the field chart: every chip by the month
     it was announced, against the figure its one select names, the largest in wine, and one line naming the chips with no
     figure. Under it one ruled shelf per maker (countries as they first appear, China last), each maker's packages drawn from
     above at one scale, oldest first. The WSE-3 Turbo is a whole wafer, so it is drawn at a smaller scale with its own scale
     bar, inside its own row. A chip opens in place, under its maker's shelf, as a chip card set like the stage card: the
     name and the plan with its numbered parts, the six figures in large type, then ruled rows (who makes it, where it stands
     on the chart, the attributes in words, how the speed is counted, the notes and the sources). "Compare with another chip"
     opens the picker (a bottom sheet on a phone) and widens the card into two to four columns, each headed by its package at
     one shared scale, the largest figure of each row in wine. Nothing on a shelf or on the chart adds to a comparison: a name
     opens that one chip, and the chart's tip offers "Open the …". The choice and the chart's figure live in the address
     (#/landscape?pick=a,b&measure=mem), each choice a history entry, so a shared link opens on it and Back returns. Every
     figure prints the data's own digits, thousands grouped, and carries the source the data names for it (the chip's "cite",
     since 28 Oct 2026: no source is guessed from its label, and a part no listed source states carries the list mark "all").
     The specimen stage does not show on this page.
     src/modules/chips.css styles it. */
  var Landscape = (function () {
    var chips = DATA.landscape || [], NOTES = DATA.landscapeNotes || {}, CMP = DATA.landscapeCompare || { pairs: [], with: {} };
    var L = {
      chips: chips,
      // the rows that carry a source, each with the key of its entry in a chip's "cite" (data/landscape.json): "4, 12" is the
      // chip's sources 4 and 12, and a row the data leaves out of cite carries the list mark "all". The memory makers have theirs
      // in cite.suppliers, by name. build/modules/reference-pages.js marks /chips/ by the same keys, and
      // qa/redesign/datacheck-chips.js reads its expected marks from the data
      SRC: [
        { label: 'Vendor', key: 'vendor' }, { label: 'Announced', key: 'announced' }, { label: 'Availability', key: 'status' },
        { label: 'Built for', key: 'target' }, { label: 'Foundry, process node', key: 'process' }, { label: 'Package', key: 'package' },
        { label: 'Memory type', key: 'memtype' }, { label: 'Speed at FP16, TFLOPS', key: 'fp16' }, { label: 'Speed at FP8, TFLOPS', key: 'fp8' },
        { label: 'Speed at FP4, TFLOPS', key: 'fp4' }, { label: 'Memory, gigabytes', key: 'mem' }, { label: 'Bandwidth, terabytes/s', key: 'bw' },
        { label: 'Power, watts', key: 'tdp' }, { label: 'Chip-to-chip links', key: 'c2c' }, { label: 'Scale-up, in one rack', key: 'scale' },
        { label: 'Price estimate', key: 'price' }, { label: 'Cost to make, estimate', key: 'bom' }, { label: 'Export-control status', key: 'export' }
      ],
      TFLOPS_SENTENCE: 'TFLOPS counts trillions of calculations a second. FP16, FP8 and FP4 are floating-point number formats that use 16, 8 and 4 bits per number. The fewer the bits, the more calculations a chip can do.'
    };
    var byId = function (id) { for (var i = 0; i < chips.length; i++) if (chips[i].id === id) return chips[i]; return null; };
    var short = function (c) { return String(c.name).replace(/\s*\(.*\)\s*$/, ''); }; // "H100 (SXM5)" reads "H100"
    var maker = function (c) { return String(c.vendor).replace(/\s*\(.*\)\s*$/, ''); }; // "Huawei (HiSilicon)" reads "Huawei"
    var WORD = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve'];
    var cap1 = function (t) { t = String(t); return t.charAt(0).toUpperCase() + t.slice(1); };
    var low1 = function (t) { return /^[A-Z][a-z]/.test(t) ? t.charAt(0).toLowerCase() + t.slice(1) : t; };
    var join = function (l, w) { w = w || 'and'; return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' ' + w + ' ' + l[l.length - 1]; };
    var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
    // a figure as the data gives it: every digit kept, thousands grouped (2.039 stays 2.039, 1307.4 reads 1,307.4)
    var nf = function (v) { var t = String(v), neg = t.charAt(0) === '-', p = (neg ? t.slice(1) : t).split('.'); return (neg ? '-' : '') + p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p.length > 1 ? '.' + p[1] : ''); };
    var nfAxis = function (v) { return (Math.round(v * 100) / 100).toLocaleString('en-US'); }; // an axis tick is not a figure from the data, so it may be rounded
    var when = function (s) { // "2024-03" reads March 2024, "2023" stays 2023, "2024-Q4" reads Q4 2024
      s = String(s || ''); var m = /^(\d{4})-(\d{2})$/.exec(s); if (m) return MONTHS[+m[2] - 1] + ' ' + m[1];
      m = /^(\d{4})-Q(\d)$/.exec(s); if (m) return 'Q' + m[2] + ' ' + m[1];
      m = /^(\d{4})-H([12])$/.exec(s); if (m) return 'the ' + (m[2] === '1' ? 'first' : 'second') + ' half of ' + m[1]; return s;
    };
    // how a chip reached its users, in the word its source supports (shippingKind in data/landscape.json; the kinds are listed at
    // the top of data/landscape-notes.md). A chip with no kind and no date prints nothing
    var shipKind = function (c) { return c.shippingKind || (c.shipping ? 'shipped' : ''); };
    var shipClause = function (c) { // the end of the card's first sentence, "The TPU v6e was announced in May 2024 …"
      var k = shipKind(c), w = when(c.shipping), same = !!c.shipping && c.shipping === c.announced;
      return k === 'shipped' ? ', with shipping from ' + w : k === 'china' ? ', with shipping to China from ' + w : k === 'expected' ? ' and was expected to ship from ' + w
        : k === 'service' ? ' and has been in service since' + (same ? '' : ' ' + w) : k === 'service-by' ? (same ? ', when it was already in service' : ' and was in service by ' + w)
        : k === 'sale' ? ' and has been on sale since ' + w : k === 'sale-by' ? ' and was on sale by ' + w : k === 'available' ? (same ? ' and available from the same month' : ' and available from ' + w)
        : k === 'not-sale' ? ' and is not yet available to customers' : k === 'not-service' ? ' and is not yet in service' : '';
    };
    var shipPhrase = function (c, tip) { // the same in a row or, with tip, after "announced May 2024, "
      var k = shipKind(c), w = when(c.shipping), at = /^(the |mid-)/.test(w) ? 'in ' + w : w;
      return k === 'shipped' ? (tip ? 'shipping from ' + w : 'first shipped ' + at) : k === 'china' ? 'first shipped to China ' + at : k === 'expected' ? 'expected to ship from ' + w
        : k === 'service' ? 'in service since ' + w : k === 'service-by' ? 'in service by ' + w : k === 'sale' ? 'on sale since ' + w : k === 'sale-by' ? 'on sale by ' + w
        : k === 'available' ? 'available from ' + w : k === 'not-sale' ? 'not yet available to customers' : k === 'not-service' ? 'not yet in service' : '';
    };
    // the Availability row. A status that opens "In service as Cloud TPU" takes its date there, and one that gives the date itself is
    // left as it is, so the row says each thing once
    var availText = function (c) {
      var s = String(c.status || ''), k = shipKind(c), p = shipPhrase(c), m = /^In service(?: (?:as|inside) [^,.]+)?/.exec(s);
      if (m && (k === 'service' || k === 'service-by')) s = m[0] + (k === 'service' ? ' since ' : ' by ') + when(c.shipping) + s.slice(m[0].length);
      else if (p && !(c.shipping && s.indexOf(when(c.shipping)) >= 0)) s += '. ' + p.charAt(0).toUpperCase() + p.slice(1);
      return s + (c.shippingNote ? '. ' + c.shippingNote : '');
    };
    var year = function (c) { return String(c.announced || '').slice(0, 4); };
    var tOf = function (c) { var q = /^(\d{4})-Q(\d)$/.exec(String(c.announced || '')); if (q) return +q[1] * 12 + (+q[2] - 1) * 3 + 1.5; var m = /^(\d{4})(?:-(\d{2}))?/.exec(String(c.announced || '')); if (!m) return null; return +m[1] * 12 + (m[2] ? +m[2] - 1 + 0.5 : 6); };
    var nar = function () { return window.innerWidth <= 760; }; // the phone layout (the site's narrow() is under 900 px)
    var r2 = function (v) { return Math.round(v * 10) / 10; };
    var slugV = function (v) { return String(v).replace(/\W+/g, '-').toLowerCase(); };

    /* ---- the six figures ---- */
    var MEAS = [
      { key: 'fp16', label: 'Speed at FP16', unit: 'TFLOPS', fmt: 'fp16', get: function (c) { return (c.compute || {}).fp16TFLOPS; } },
      { key: 'fp8', label: 'Speed at FP8', unit: 'TFLOPS', fmt: 'fp8', get: function (c) { return (c.compute || {}).fp8TFLOPS; } },
      { key: 'fp4', label: 'Speed at FP4', unit: 'TFLOPS', fmt: 'fp4', get: function (c) { return (c.compute || {}).fp4TFLOPS; } },
      { key: 'mem', label: 'Memory', unit: 'GB', words: 'the memory', get: function (c) { return (c.memory || {}).capacityGB; } },
      { key: 'bw', label: 'Bandwidth', unit: 'TB/s', words: 'the bandwidth', get: function (c) { return (c.memory || {}).bandwidthTBs; } },
      { key: 'tdp', label: 'Power', unit: 'W', words: 'the power', get: function (c) { return c.tdpW; } }
    ];
    var meas = {}; MEAS.forEach(function (m) { meas[m.key] = m; });
    var unitWords = { TFLOPS: 'TFLOPS', GB: 'gigabytes', 'TB/s': 'terabytes a second', W: 'watts' };
    var STAT = { fp16: 'TFLOPS at FP16', fp8: 'TFLOPS at FP8', fp4: 'TFLOPS at FP4', mem: 'GB of memory', bw: 'TB/s of bandwidth', tdp: 'Watts of power' };
    // what is missing, in the data's own words: a floating-point format the chip does not run is "not supported", a rate its maker
    // gives only with zeros skipped is "sparse" (compute.sparseOnly), anything else "not published"
    var nilKind = function (c, m) { if (m.get(c) != null) return ''; var s = m.fmt ? ((c.compute || {}).support || {})[m.fmt] : null; return s === 'no' ? 'no' : m.fmt && ((c.compute || {}).sparseOnly || {})[m.fmt] ? 'sp' : 'np'; };

    /* ---- sources: each figure and part line carries the source the data names for it (cite: "4, 12" is the chip's sources 4
       and 12, by their place in its list). A part the data leaves out of cite carries "all", which leads to the chip's list ---- */
    var citeOf = function (c, key, sup) { // the indexes into c.sources, or null where the data names none
      var C = c.cite || {}, v = sup != null ? (C.suppliers || {})[sup] : C[key], n = (c.sources || []).length;
      if (v == null || v === '') return null;
      var out = String(v).split(/\s*,\s*/).map(function (x) { return +x - 1; }).filter(function (i) { return i >= 0 && i < n; });
      return out.length ? out : null;
    };
    // the notes' citations, renumbered to the chip's own list by URL, so one numbered list serves the figures, the parts and the
    // notes; a cited URL the list lacks is added at its end
    var srcCache = {};
    var srcList = function (c) {
      if (srcCache[c.id]) return srcCache[c.id];
      var list = (c.sources || []).map(function (s) { return { label: s.label || s.url, url: s.url }; }), at = {};
      list.forEach(function (s, i) { at[s.url] = i; });
      var raw = String(NOTES[c.id] || '').replace(/^\s*<p><code>[^<]*<\/code><\/p>\s*/, '');
      var html = raw.replace(/<sup class="cite"><a href="([^"]+)"([^>]*)>[^<]*<\/a><\/sup>/g, function (all, href, attrs) {
        var u = href.replace(/&amp;/g, '&'), i = at[u];
        if (i == null) { var t = /data-t="([^"]*)"/.exec(attrs), p = /data-p="([^"]*)"/.exec(attrs); list.push({ label: (t ? t[1] : esc(u)) + (p ? ', ' + p[1] : ''), url: u, raw: true }); i = at[u] = list.length - 1; }
        return marks(c, [i], list);
      });
      srcCache[c.id] = { list: list, notes: html };
      return srcCache[c.id];
    };
    // the numbered marks; all adds the list mark after them, for a line whose parts the data sources only in part
    var marks = function (c, idxs, list, all) {
      list = list || srcList(c).list; var seen = [];
      idxs.forEach(function (i) { if (i != null && i >= 0 && list[i] && seen.indexOf(i) < 0) seen.push(i); });
      var a = seen.sort(function (x, y) { return x - y; }).map(function (i) {
        var s = list[i], lab = s.raw ? s.label : esc(s.label);
        return '<a href="' + safeUrl(s.url) + '" target="_blank" rel="noopener" title="Source ' + (i + 1) + ': ' + lab + '" aria-label="Source ' + (i + 1) + ': ' + lab + '">' + (i + 1) + '</a>';
      });
      if (all) a.push('<a href="#aic-srcs-' + esc(c.id) + '" data-srcs="' + esc(c.id) + '" title="No one source states this: the sources for the ' + esc(short(c)) + ' are listed under Sources" aria-label="The sources for the ' + esc(short(c)) + ', listed under Sources">all</a>');
      return a.length ? '<sup class="cm">' + a.join('<span aria-hidden="true">,</span>') + '</sup>' : '';
    };
    var markOf = function (c, key) { var i = citeOf(c, key); return i ? marks(c, i) : marks(c, [], null, true); };
    // the line under the figures that names what they describe, where a chip ships in more than one setting (the Nvidia racks)
    var basisLine = function (c, who) {
      if (!c.basis) return '';
      var t = esc(c.basis); if (who) t = t.replace(/^Figures are/, esc(who) + ' figures are');
      var i = citeOf(c, 'basis');
      return '<p class="srcline">' + (i ? t.replace(/\.$/, '') + marks(c, i) + '.' : t) + '</p>';
    };

    /* ---- the package plan, drawn from above at one scale (millimeters times k pixels) ---- */
    var planBounds = function (Lt) {
      if (!Lt) return null;
      if (Lt.waferScale) { var d = Lt.diameterMm || 300; return [d, d]; }
      if (Lt.substrate) return [Lt.substrate[0], Lt.substrate[1]];
      if (Lt.interposer) return [Lt.interposer[0], Lt.interposer[1]];
      var w = 0, h = 0;
      ['interposers', 'base', 'dies', 'hbm'].forEach(function (k) { (Lt[k] || []).forEach(function (r) { w = Math.max(w, Math.abs(r.x) * 2 + r.w); h = Math.max(h, Math.abs(r.y) * 2 + r.h); }); });
      return (w && h) ? [w, h] : null;
    };
    var REF = 'nvidia-b200';
    // o: big (hatched, for a card), mid (a shelf), callouts (numbered parts, with words unless words is false), pad, ref (the
    // outline of the B200 at the same scale, beside the wafer), sel (the reader's chip, in wine)
    var planSVG = function (c, k, o) {
      o = o || {}; var Lt = c.layout, b = planBounds(Lt); if (!b) return '';
      var W = b[0] * k, Hh = b[1] * k, pad = o.pad == null ? 2 : o.pad, cw = o.callouts ? (o.words === false ? 46 : 150) : 0;
      var refW = 0, refB = null;
      if (o.ref && Lt.waferScale) { refB = planBounds((byId(REF) || {}).layout); if (refB) refW = refB[0] * k + 26; }
      var cx = pad + refW + W / 2, cy = pad + Hh / 2, TW = refW + W + pad * 2 + cw, TH = Hh + pad * 2;
      var X = function (x) { return cx + x * k; }, Y = function (y) { return cy - y * k; };
      var rect = function (r, cls) { return '<rect class="' + cls + '" x="' + r2(X(r.x - r.w / 2)) + '" y="' + r2(Y(r.y + r.h / 2)) + '" width="' + r2(r.w * k) + '" height="' + r2(r.h * k) + '"/>'; };
      var box = function (d, cls, rx) { return '<rect class="' + cls + '" x="' + r2(cx - d[0] * k / 2) + '" y="' + r2(cy - d[1] * k / 2) + '" width="' + r2(d[0] * k) + '" height="' + r2(d[1] * k) + '"' + (rx ? ' rx="' + rx + '"' : '') + '/>'; };
      var g = '', targets = [], i;
      if (Lt.waferScale) {
        var d = Lt.diameterMm || 300, s = Lt.squareMm || 215, gx = (Lt.dieGrid || [])[0] || 0, gy = (Lt.dieGrid || [])[1] || 0;
        g += '<circle class="p-wafer" cx="' + r2(cx) + '" cy="' + r2(cy) + '" r="' + r2(d / 2 * k) + '"/>' + box([s, s], 'p-die');
        for (i = 1; i < gx; i++) g += '<line class="p-grid" x1="' + r2(X(-s / 2 + s * i / gx)) + '" y1="' + r2(Y(s / 2)) + '" x2="' + r2(X(-s / 2 + s * i / gx)) + '" y2="' + r2(Y(-s / 2)) + '"/>';
        for (i = 1; i < gy; i++) g += '<line class="p-grid" x1="' + r2(X(-s / 2)) + '" y1="' + r2(Y(-s / 2 + s * i / gy)) + '" x2="' + r2(X(s / 2)) + '" y2="' + r2(Y(-s / 2 + s * i / gy)) + '"/>';
        targets.push({ n: 1, w: 'Wafer-scale die', x: X(s * 0.36), y: Y(s * 0.16) });
        if (refB) {
          var rw = refB[0] * k, rh = refB[1] * k, rx = pad, ry = cy + Hh / 2 - rh;
          g += '<rect class="p-ref" x="' + r2(rx) + '" y="' + r2(ry) + '" width="' + r2(rw) + '" height="' + r2(rh) + '" rx="1.5"/><text class="p-ref-t" x="' + r2(rx) + '" y="' + r2(ry - 9) + '">B200, for scale</text>';
        }
      } else {
        if (Lt.substrate) g += box(Lt.substrate, 'p-sub', Math.max(1.5, 1.4 * k));
        if (Lt.interposer) g += box(Lt.interposer, 'p-int');
        (Lt.interposers || []).forEach(function (r) { g += rect(r, 'p-int'); });
        (Lt.base || []).forEach(function (r) { g += rect(r, 'p-base'); });
        (Lt.dies || []).forEach(function (r) { g += rect(r, 'p-die'); });
        (Lt.hbm || []).forEach(function (r) { g += rect(r, r.inactive ? 'p-hbm p-off' : 'p-hbm'); }); // an inactive stack (the A100's and H100's sixth site) in outline
        if (o.callouts) {
          var dies = (Lt.dies || []).slice().sort(function (a, b2) { return (b2.x + b2.w / 2) - (a.x + a.w / 2) || (b2.y - a.y); });
          if (dies[0]) targets.push({ n: 1, w: (c.die || {}).count > 1 || (Lt.dies || []).length > 1 ? 'Logic dies' : 'Logic die', x: X(dies[0].x + dies[0].w * 0.12), y: Y(dies[0].y + dies[0].h * 0.28) });
          var hb = (Lt.hbm || []).slice(), hx = -1e9; hb.forEach(function (r) { hx = Math.max(hx, r.x + r.w / 2); });
          hb = hb.filter(function (r) { return r.x + r.w / 2 > hx - 0.5; }).sort(function (a, b2) { return a.y - b2.y; });
          var hpick = hb[Math.floor((hb.length - 1) / 3)] || hb[0];
          if (hpick) targets.push({ n: 2, w: 'Memory stacks', x: X(hpick.x + hpick.w * 0.2), y: Y(hpick.y) });
          if (Lt.substrate) {
            var inner = 0; if (Lt.interposer) inner = Lt.interposer[0] / 2; (Lt.interposers || []).concat(Lt.hbm || [], Lt.dies || []).forEach(function (r) { inner = Math.max(inner, r.x + r.w / 2); });
            targets.push({ n: 3, w: 'Package', x: X((inner + Lt.substrate[0] / 2) / 2), y: Y(-(Lt.substrate[1] / 2) * 0.82) });
          }
        }
      }
      var co = '';
      if (o.callouts && targets.length) {
        var lx = refW + W + pad * 2 + 22, minGap = 30, j;
        targets.sort(function (a, b2) { return a.y - b2.y; });
        var ys = targets.map(function (t) { return Math.max(12, Math.min(TH - 12, t.y)); });
        for (j = 1; j < ys.length; j++) if (ys[j] - ys[j - 1] < minGap) ys[j] = ys[j - 1] + minGap;
        var over = ys.length ? ys[ys.length - 1] - (TH - 12) : 0; if (over > 0) for (j = 0; j < ys.length; j++) ys[j] -= over;
        targets.forEach(function (t, q) {
          var ly = r2(ys[q]), ex = lx - 11, path = 'M' + r2(t.x) + ' ' + r2(t.y) + ' L' + r2(ex - 12) + ' ' + ly + ' L' + r2(ex) + ' ' + ly;
          co += '<path class="lead-halo" d="' + path + '"/><path class="lead" d="' + path + '"/><circle class="lead-dot" cx="' + r2(t.x) + '" cy="' + r2(t.y) + '" r="2.6"/>' +
            '<circle class="co-c" cx="' + r2(lx) + '" cy="' + ly + '" r="10.5"/><text class="co-n" x="' + r2(lx) + '" y="' + ly + '">' + t.n + '</text>' +
            (o.words === false ? '' : '<text class="co-t" x="' + r2(lx + 18) + '" y="' + ly + '">' + esc(t.w) + '</text>');
        });
      }
      return '<svg class="plan' + (o.big ? ' big' : o.mid ? ' mid' : '') + (o.sel ? ' sel' : '') + '" width="' + r2(TW) + '" height="' + r2(TH) + '" viewBox="0 0 ' + r2(TW) + ' ' + r2(TH) + '" role="img" aria-label="The ' + esc(c.name) + ' package, drawn from above">' + g + co + '</svg>';
    };
    var planSize = function (c) {
      var Lt = c.layout || {}, p = c.package || {};
      if (Lt.waferScale) return (Lt.squareMm ? Lt.squareMm + ' × ' + Lt.squareMm + ' mm, ' : '') + 'cut from a ' + (Lt.diameterMm || 300) + ' mm wafer';
      if (Lt.substrate) return Lt.substrate[0] + ' × ' + Lt.substrate[1] + ' mm' + (Lt.estimated && !Lt.publishedSize ? ', estimated' : '');
      if (p.sizeMm) return String(p.sizeMm) + ' mm';
      return '';
    };
    var drawnParts = function (c) { var Lt = c.layout || {}, o = {}; if (Lt.waferScale) { o.die = 1; return o; } if ((Lt.dies || []).length) o.die = 1; if ((Lt.hbm || []).length) o.hbm = 1; if (Lt.substrate) o.pkg = 1; return o; };
    var scaleBar = function (k, max) { var steps = [5, 10, 20, 50, 100], s = steps[0]; for (var i = 0; i < steps.length; i++) if (steps[i] * k <= (max || 120)) s = steps[i]; return '<span class="scalebar"><i style="width:' + Math.round(s * k) + 'px"></i>' + s + ' mm</span>'; };
    // one scale for every card: the largest package (the Ascend 910C, 116 mm) fills the drawing's span
    var FIELD_MM = (function () { var big = 0; chips.forEach(function (c) { var Lt = c.layout; if (Lt && !Lt.waferScale) { var b = planBounds(Lt); if (b) big = Math.max(big, b[0], b[1]); } }); return big || 120; })();
    var defs = function () {
      if (document.getElementById('aic-defs')) return;
      var d = document.createElement('div');
      d.innerHTML = '<svg id="aic-defs" width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false"><defs>' +
        '<pattern id="aic-hatch" width="5" height="5" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="aic-hd" width="5" height="5"/><line class="aic-hl" x1="0" y1="0" x2="0" y2="5"/></pattern>' +
        '<pattern id="aic-hatch-s" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="aic-hd" width="3.2" height="3.2"/><line class="aic-hl aic-s" x1="0" y1="0" x2="0" y2="3.2"/></pattern>' +
        '<pattern id="aic-hatch-w" width="3.2" height="3.2" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect class="aic-hd" width="3.2" height="3.2"/><line class="aic-hl aic-w" x1="0" y1="0" x2="0" y2="3.2"/></pattern>' +
        '<pattern id="aic-stack" width="6" height="3.2" patternUnits="userSpaceOnUse"><rect class="aic-hbk" width="6" height="3.2"/><line class="aic-hs" x1="0" y1="0.5" x2="6" y2="0.5"/></pattern></defs></svg>';
      document.body.appendChild(d.firstChild);
    };

    /* ---- the card's pieces ---- */
    // the standfirst: when the chip was announced and first shipped, and what it is built for
    var standfirst = function (c) {
      var t = 'The ' + esc(c.name) + ' was announced in ' + esc(when(c.announced)) + esc(shipClause(c)) + '.';
      var tg = c.target ? String(c.target).replace(/\.$/, '') : '';
      if (tg) t += ' It is ' + (/^built for /i.test(tg) ? esc(low1(tg)) : /^mainly /i.test(tg) ? 'built mainly for ' + esc(tg.replace(/^mainly /i, '')) : 'built for ' + esc(low1(tg))) + '.'; // "Mainly inference, …" reads "built mainly for inference, …"
      return t;
    };
    // speeds are named together ("the FP8 and FP4 speeds"); the verb follows the number of things named
    var nameMeasures = function (ms) {
      var sp = ms.filter(function (m) { return m.fmt; }).map(function (m) { return m.fmt.toUpperCase(); }), other = ms.filter(function (m) { return !m.fmt; }).map(function (m) { return m.words; });
      var items = (sp.length ? ['the ' + join(sp) + ' speed' + (sp.length > 1 ? 's' : '')] : []).concat(other);
      return { text: join(items), plural: sp.length > 1 || items.length > 1 };
    };
    var who = function (cs, n) { return cs.length === n && n > 1 ? (n === 2 ? 'either chip' : 'any of these ' + WORD[n] + ' chips') : join(cs.map(function (c) { return 'the ' + esc(short(c)); })); };
    // one sentence for each group of "not supported", one for each group of "not published", so they never contradict
    var gapSentences = function (sel, ms, one) {
      var out = [], n = sel.length, noFmt = {}, noOrder = [], npBy = {}, npOrder = [];
      ms.forEach(function (m) {
        var no = sel.filter(function (c) { return nilKind(c, m) === 'no'; }), np = sel.filter(function (c) { return nilKind(c, m) === 'np'; });
        if (no.length) { var k1 = no.map(function (c) { return c.id; }).join(','); if (!noFmt[k1]) { noFmt[k1] = { cs: no, f: [] }; noOrder.push(k1); } noFmt[k1].f.push(m.fmt.toUpperCase()); }
        if (np.length) { var k2 = np.map(function (c) { return c.id; }).join(','); if (!npBy[k2]) { npBy[k2] = { cs: np, ms: [] }; npOrder.push(k2); } npBy[k2].ms.push(m); }
      });
      noOrder.forEach(function (k) { var g = noFmt[k]; out.push('Floating-point ' + join(g.f) + (g.f.length > 1 ? ' are' : ' is') + ' not supported' + (one ? '' : ' by ' + who(g.cs, n)) + '.'); });
      npOrder.forEach(function (k) { var g = npBy[k], nm = nameMeasures(g.ms); out.push(cap1(nm.text) + (nm.plural ? ' are' : ' is') + ' not published' + (one ? '' : ' for ' + who(g.cs, n)) + '.'); });
      // a rate given only with zeros skipped, and the integer rate of a chip with no FP8 figure, each with its source
      ms.forEach(function (m) { sel.forEach(function (c) {
        if (nilKind(c, m) === 'sp') out.push(esc(c.compute.sparseOnly[m.fmt]) + markOf(c, m.key) + '.');
        if (m.fmt === 'fp8' && m.get(c) == null && c.compute.int8TOPS != null) out.push((one ? 'It' : 'The ' + esc(short(c))) + ' does 8-bit integer arithmetic (INT8) at ' + esc(nf(c.compute.int8TOPS)) + ' trillion operations a second' + markOf(c, 'int8') + '.');
      }); });
      return out;
    };
    // the published figures, in order; what is missing is said once, under them
    var figuresHTML = function (c) {
      var items = [], miss = [];
      MEAS.forEach(function (m) { var v = m.get(c); if (v == null) miss.push(m); else items.push({ m: m, v: v }); });
      var said = items.length ? gapSentences([c], miss, true) : ['No figure is published for the ' + esc(short(c)) + '.'].concat(gapSentences([c], miss.filter(function (m) { return nilKind(c, m) === 'no'; }), true));
      return { items: items, said: said.join(' '), any: items.length > 0 };
    };
    // who makes each part: a first line (the maker in bold, then what it makes) and a quieter second line. A memory line that names
    // one maker adds "and possibly others", because no source rules out a second (21 Dec 2026)
    var partsData = function (c) {
      var p = c.process || {}, m = c.memory || {}, k = c.package || {}, d = c.die || {}, Lt = c.layout || {}, out = [], np = [];
      var n = d.count, dies = n ? (n > 1 ? cap1(WORD[n] || String(n)) + ' dies' : 'One die') : '';
      var area = d.areaMm2Each != null ? nf(d.areaMm2Each) + ' mm²' + (n > 1 ? ' each' : '') : '';
      var l2 = [dies ? dies + (area ? ' of ' + area : '') : (area ? 'A die of ' + area : ''), d.transistorsB ? nf(d.transistorsB) + ' billion transistors' : ''].filter(Boolean);
      l2 = l2.length === 2 ? l2[0] + ', with ' + l2[1] : l2.length ? cap1(l2[0]) : '';
      if (!p.foundry) np.push({ t: 'the foundry' }); if (!p.node) np.push({ t: 'the process node' });
      out.push({ key: 'die', k: Lt.waferScale ? 'Logic die' : (n > 1 || (!n && (Lt.dies || []).length > 1) ? 'Logic dies' : 'Logic die'), who: p.foundry ? esc(p.foundry) : '', det: [p.node, p.country ? cname(p.country) : ''].filter(Boolean).map(esc).join(', '), l2: l2, mk: p.foundry || p.node ? markOf(c, 'process') : '' });
      // the memory line's marks: each maker's source and the memory type's, and "all" for any of them the data sources nowhere
      var sups = m.suppliers || [], st = m.stacks, smk = [], open = false;
      sups.forEach(function (x) { var f = citeOf(c, null, x); if (f) smk = smk.concat(f); else open = true; });
      if (m.type) { var tf = citeOf(c, 'memtype'); if (tf) smk = smk.concat(tf); else open = true; }
      if (!sups.length && st !== 0 && !/no HBM/i.test(m.type || '')) np.push({ t: 'the memory maker' });
      out.push({ key: 'hbm', k: 'Memory', who: sups.length ? join(sups.map(esc)) : '', more: sups.length === 1 ? ' and possibly others' : '', det: m.type ? esc(m.type) : '', l2: st ? cap1(WORD[st] || String(st)) + ' stacks' : '', mk: smk.length || open ? marks(c, smk, null, open) : '' });
      if (!k.assembler) { if (k.type) np.push({ t: 'who assembles the package' }); else np.push({ t: 'the package type' }, { t: 'its assembler' }); } // three things named read "the memory maker, the package type and its assembler"
      out.push({ key: 'pkg', k: 'Package', who: k.assembler ? esc(k.assembler) : '', det: k.type ? esc(k.type) : '', l2: planSize(c) ? esc(cap1(planSize(c))) : '', mk: k.type || k.assembler ? markOf(c, 'package') : '' });
      return { rows: out, np: np };
    };
    var npSentence = function (np, lead) { if (!np.length) return ''; var t = join(np.map(function (x) { return x.t; })); return (lead ? lead + t : cap1(t)) + (np.length > 1 ? ' are' : ' is') + ' not published.'; };
    var partLine = function (c, r) {
      var det = r.det, l1;
      if (r.who && det && det.indexOf(r.who + ' ') === 0) l1 = '<b>' + r.who + '</b>' + det.slice(r.who.length); // "TSMC 3 nm (8 XCDs)": the node already names the foundry
      else l1 = r.who ? '<b>' + r.who + '</b>' + (r.more || '') + (det ? ', ' + (/^[A-Z][a-z]+[\s,-]/.test(det) ? det.charAt(0).toLowerCase() + det.slice(1) : det) : '') : (det ? cap1(det) : '');
      return '<span class="l1">' + (l1 ? l1 + r.mk : '<span class="nil">–</span>') + '</span>' + (r.l2 ? '<span class="l2">' + r.l2 + '</span>' : '');
    };
    // the way back from a card (owner, 30 Nov 2026): each part's label opens the chapter of the stage that makes it
    var PART_CHAPTER = { die: 'foundries-and-fabs', hbm: 'memory-and-hbm', pkg: 'advanced-packaging' };
    var partsHTML = function (c) {
      var P = partsData(c), dp = drawnParts(c), num = { die: 1, hbm: 2, pkg: 3 };
      var li = P.rows.map(function (r) {
        var has = dp[r.key], ch = PART_CHAPTER[r.key];
        return '<li><span class="no' + (has ? '' : ' none') + '" aria-hidden="true">' + (has ? num[r.key] : '') + '</span><span class="k">' + (ch ? '<a href="' + safeUrl(addr('#' + ch)) + '">' + esc(r.k) + '</a>' : esc(r.k)) + '</span><span class="v">' + partLine(c, r) + '</span></li>';
      }).join('');
      return { list: '<ol class="parts">' + li + '</ol>', said: npSentence(P.np) };
    };
    // the rows a card ends on, as the stage card sets its rows
    var ABOUT = [
      { key: 'status', label: 'Availability', text: function (c) { return c.status ? esc(availText(c)) : null; } },
      { key: 'target', label: 'Built for', text: function (c) { return c.target ? esc(c.target) : null; } },
      { key: 'c2c', label: 'Links between chips', text: function (c) { return (c.interconnect || {}).chipToChip ? esc(c.interconnect.chipToChip) : null; } },
      { key: 'scale', label: 'In one rack', text: function (c) { return (c.interconnect || {}).scaleUp ? esc(c.interconnect.scaleUp) : null; } },
      { key: 'price', label: 'Price estimate', text: function (c) { return c.priceEstimate ? esc(c.priceEstimate) : null; } },
      { key: 'bom', label: 'Cost to make', text: function (c) { return c.bomEstimate ? esc(c.bomEstimate) : null; } },
      { key: 'export', label: 'Export controls', text: function (c) { return c.exportStatus ? esc(c.exportStatus) : null; } }
    ];
    var aboutWords = { status: 'the availability', target: 'what it is built for', c2c: 'the links between chips', scale: 'the rack it fits', price: 'a price estimate', bom: 'an estimate of the cost to make it', export: 'its export-control status' };
    var endStop = function (t, mk) { t = String(t); return /[.!?]$/.test(t) ? t + mk : t + mk + '.'; };
    var aboutHTML = function (c) {
      var np = [], items = [];
      ABOUT.forEach(function (r) { var t = r.text(c); if (t == null) { np.push(aboutWords[r.key]); return; } items.push({ label: r.label, html: endStop(t, markOf(c, r.key)) }); });
      return { items: items, said: np.length ? 'No source gives ' + join(np) + '.' : '' };
    };
    var notesHTML = function (c) {
      var Sx = srcList(c), body = Sx.notes || (c.notes ? '<p>' + esc(c.notes) + '</p>' : '');
      var srcs = Sx.list.map(function (s, i) { return '<li id="aic-src-' + esc(c.id) + '-' + (i + 1) + '"><a href="' + safeUrl(s.url) + '" target="_blank" rel="noopener">' + (s.raw ? s.label : esc(s.label)) + '</a></li>'; }).join('');
      return { notes: '<div class="notes">' + body + '</div>', sources: '<ol class="srcs" id="aic-srcs-' + esc(c.id) + '" tabindex="-1" aria-label="Sources for the ' + esc(c.name) + '">' + srcs + '</ol>' };
    };
    var speedNote = function (c) { var n = (c.compute || {}).precisionNote; return n ? esc(n) : ''; };

    /* ---- the comparison: one column per chip, each headed by its name and its package at one shared scale. o.side puts each
       row's label in a column at the left, as the stage card sets its rows ---- */
    var cmpHTML = function (sel, o) {
      o = o || {}; var n = sel.length, width = o.width || 900, gap = o.gap == null ? 32 : o.gap, stack = !!o.stack, side = !!o.side && !stack, lw = side ? (o.labelW || 170) + gap : 0;
      var colW = stack ? Math.min(width, 520) : (width - lw - gap * (n - 1)) / n;
      var big = 0, bigH = 0; sel.forEach(function (c) { var b = planBounds(c.layout); if (b) { big = Math.max(big, b[0], b[1]); bigH = Math.max(bigH, b[1]); } });
      var k = big ? Math.min((stack ? (Math.min(width, 520) - gap) / 2 - 8 : colW - 8) / big, o.kmax || (n === 2 ? 3 : 2.2)) : 1;
      var cols = function (fn, cls) { return '<div class="cmp-grid' + (cls ? ' ' + cls : '') + '">' + sel.map(fn).join('') + '</div>'; };
      var line = function (label, inner, cls) { return '<div class="cmp-row' + (cls ? ' ' + cls : '') + '">' + (label != null ? '<p class="cap">' + label + '</p>' : (side ? '<span></span>' : '')) + inner + '</div>'; };
      var sn = function (c) { return stack ? '<span class="sn">' + esc(short(c)) + '</span>' : ''; };
      var h = '', picH = Math.ceil(bigH * k) + 4;
      // each column opens like a shelf: the package at the shared scale, its size, the name, the maker and year, and Remove
      h += line(null, cols(function (c) {
        var svg = planSVG(c, k, { pad: 1, big: k >= 1.4, mid: k < 1.4 });
        return '<div class="cmp-head"><div class="cmp-pic" style="height:' + picH + 'px">' + (svg || '<p class="none">No drawing. The package’s dimensions are not published.</p>') + '</div>' +
          '<p class="sz">' + esc(cap1(planSize(c) || '')) + '</p><h3>' + esc(short(c)) + '</h3><p class="meta">' + esc(maker(c)) + ', ' + esc(year(c)) +
          '<button type="button" class="tbtn" data-remove="' + esc(c.id) + '">Remove<span class="sr-only"> the ' + esc(short(c)) + '</span></button></p></div>';
      }, 'cmp-heads'), 'bare');
      if (big) h += line(null, '<p class="cmp-scale">' + scaleBar(k, 100) + '</p>', 'bare');
      // figures
      var rowsF = '', dashNp = false, dashNo = false;
      MEAS.forEach(function (m) {
        var vals = sel.map(function (c) { return m.get(c); }), have = vals.filter(function (v) { return v != null; });
        if (!have.length) return;
        var max = Math.max.apply(null, have);
        rowsF += line(esc(m.label) + ', ' + esc(unitWords[m.unit]), cols(function (c, i) {
          var v = vals[i];
          if (v == null) { var kd = nilKind(c, m); if (kd === 'no') dashNo = true; else dashNp = true; return '<p class="cmp-v nil">' + sn(c) + '<span aria-label="' + (kd === 'no' ? 'Not supported in floating point' : kd === 'sp' ? 'Given only with zeros skipped' : 'Not published') + '">–</span></p>'; }
          return '<p class="cmp-v' + (have.length > 1 && v === max ? ' top' : '') + '">' + sn(c) + esc(nf(v)) + markOf(c, m.key) + '</p>';
        }));
      });
      var said = [];
      if (dashNp || dashNo) said.push('A dash marks a figure that is ' + (dashNp && dashNo ? 'not published or not supported.' : dashNp ? 'not published.' : 'not supported.'));
      said = said.concat(gapSentences(sel, MEAS, false));
      var both = n === 2 ? 'either chip' : 'any of these ' + WORD[n] + ' chips';
      // under the figures, what each chip's figures describe where its data says (the Nvidia racks); each figure carries its own source
      var bases = sel.some(function (c) { return c.basis; });
      h += '<section class="cmp-sec"><h3>Figures</h3>' + rowsF + (said.length ? line(null, '<p class="said">' + said.join(' ') + '</p>', 'bare') : '') +
        (bases ? line(null, cols(function (c) { return '<div class="cmp-src">' + basisLine(c, short(c)) + '</div>'; }), 'bare src') : '') + '</section>';
      // who makes it
      var P = sel.map(partsData), rowsP = '';
      [['die', 'Logic dies'], ['hbm', 'Memory'], ['pkg', 'Package']].forEach(function (pair, ri) {
        rowsP += line(pair[1], cols(function (c, i) { return '<p class="cmp-t">' + sn(c) + partLine(c, P[i].rows[ri]) + '</p>'; }));
      });
      // the parts no source names, one sentence for each set of chips that lacks the same parts
      var npP = [], npAt = {}; P.forEach(function (p, i) { if (!p.np.length) return; var key = npSentence(p.np, ''); if (!npAt[key]) { npAt[key] = { np: p.np, cs: [] }; npP.push(key); } npAt[key].cs.push(sel[i]); });
      npP = npP.map(function (key) { var g = npAt[key]; return npSentence(g.np, 'For ' + join(g.cs.map(function (c) { return 'the ' + esc(short(c)); })) + ', '); });
      h += '<section class="cmp-sec"><h3>Who makes it</h3>' + rowsP + (npP.length ? line(null, '<p class="said">' + npP.join(' ') + '</p>', 'bare') : '') + '</section>';
      // about
      var rowsA = '', npA = [];
      ABOUT.forEach(function (r) {
        var ts = sel.map(function (c) { return r.text(c); });
        if (ts.every(function (t) { return t == null; })) { npA.push(aboutWords[r.key]); return; }
        rowsA += line(esc(r.label), cols(function (c, i) { var t = ts[i]; return '<p class="cmp-t' + (t == null ? ' nil' : '') + '">' + sn(c) + (t == null ? '–' : endStop(t, markOf(c, r.key))) + '</p>'; }));
      });
      h += '<section class="cmp-sec"><h3>About ' + (n === 2 ? 'both' : 'all ' + WORD[n]) + '</h3>' + rowsA + (npA.length ? line(null, '<p class="said">No source gives ' + join(npA) + ' for ' + both + '.</p>', 'bare') : '') + '</section>';
      return '<div class="cmp' + (stack ? ' stack' : '') + (side ? ' side' : '') + '" style="--n:' + (stack ? 1 : n) + ';--lw:' + (side ? (o.labelW || 170) + 'px' : '0px') + ';--gap:' + gap + 'px">' + h + '</div>';
    };

    /* ---- the field chart: every chip by the month it was announced, against one figure ---- */
    var T0 = 2020 * 12, T1 = 2027 * 12;
    var niceStep = function (max, n) { var raw = max / n, p = Math.pow(10, Math.floor(Math.log10(raw))), f = raw / p; return (f <= 1 ? 1 : f <= 2 ? 2 : f <= 2.5 ? 2.5 : f <= 5 ? 5 : 10) * p; };
    var measureCtx = null, LAB = 12.5; // the labels' size, as chips.css sets them
    var textW = function (t, bold) { if (!measureCtx) measureCtx = document.createElement('canvas').getContext('2d'); measureCtx.font = (bold ? '600 ' : '400 ') + LAB + 'px "Hanken Grotesk", "Helvetica Neue", Arial, sans-serif'; return measureCtx.measureText(t).width; };
    var fieldOf = function (mkey) {
      var m = meas[mkey], pts = [], none = [];
      chips.forEach(function (c) { var v = m.get(c), t = tOf(c); if (v == null || t == null) none.push(c); else pts.push({ c: c, v: v, t: t }); });
      var vs = pts.map(function (p) { return p.v; }).sort(function (a, b) { return b - a; }), off = [];
      while (vs.length > 2 && vs[0] > 4 * vs[1]) { off.push(vs.shift()); } // a value four times the next sits above the scale, on an arrow
      var max = pts.length ? Math.max.apply(null, pts.map(function (p) { return p.v; })) : 0;
      var top = pts.filter(function (p) { return p.v === max; });
      return { m: m, pts: pts, none: none, off: off, max: max, top: top, inMax: vs.length ? vs[0] : max };
    };
    // o: measure, w, h, sel (ids), small. Labeled: the reader's chips and the largest
    var chartSVG = function (o) {
      var F = fieldOf(o.measure), m = F.m, w = o.w, h = o.h, small = !!o.small;
      var step = niceStep(F.inMax || 1, small ? 3 : 5), ymax = Math.ceil((F.inMax || 1) / step) * step;
      // the left margin fits the widest figure on the axis, so "30,000" keeps its first digit
      var Lp = Math.max(small ? 38 : 50, Math.ceil(textW(nfAxis(ymax))) + 12), Rp = small ? 10 : 16, Tp = F.off.length ? 40 : 26, Bp = 30;
      var pw = w - Lp - Rp, ph = h - Tp - Bp;
      var t0 = F.pts.reduce(function (a, p) { return Math.min(a, Math.floor(p.t / 12) * 12); }, T0); // the Groq LPU is from 2019: a measure it has a figure for starts a year earlier
      var X = function (t) { return Lp + (t - t0) / (T1 - t0) * pw; }, Y = function (v) { return Tp + ph - v / ymax * ph; };
      var sel = o.sel || [], g = '';
      for (var v = 0; v <= ymax + 1e-9; v += step) g += '<line class="' + (v === 0 ? 'base' : 'grid') + '" x1="' + Lp + '" x2="' + (Lp + pw) + '" y1="' + r2(Y(v)) + '" y2="' + r2(Y(v)) + '"/><text class="tick" x="' + (Lp - 8) + '" y="' + r2(Y(v) + 4) + '" text-anchor="end">' + nfAxis(v) + '</text>';
      for (var yr = t0 / 12; yr <= 2026; yr++) { var xt = X(yr * 12); g += '<line class="grid" x1="' + r2(xt) + '" x2="' + r2(xt) + '" y1="' + r2(Tp + ph) + '" y2="' + r2(Tp + ph + 5) + '"/><text class="tick" x="' + r2(xt + 4) + '" y="' + r2(Tp + ph + 20) + '">' + (small && yr % 2 ? '' : yr) + '</text>'; }
      g += '<text class="unit" x="0" y="' + (Tp - 12) + '">' + esc(m.unit) + '</text>';
      var pts = F.pts.map(function (p) {
        var isOff = F.off.indexOf(p.v) >= 0, x = X(p.t), y = isOff ? Tp - 16 : Y(p.v);
        return { c: p.c, v: p.v, x: x, y: y, off: isOff, top: p.v === F.max, mine: sel.indexOf(p.c.id) >= 0 };
      });
      var r = small ? 3.4 : 4.3, dots = '', rings = '';
      pts.forEach(function (p) {
        if (p.off) dots += '<path class="off' + (p.top ? ' top' : '') + '" d="M' + r2(p.x - 5) + ' ' + r2(p.y + 4) + ' L' + r2(p.x) + ' ' + r2(p.y - 5) + ' L' + r2(p.x + 5) + ' ' + r2(p.y + 4) + 'Z"/>';
        else dots += '<circle class="dot' + (p.top ? ' top' : '') + (p.mine ? ' mine' : '') + '" cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="' + (p.top || p.mine ? r + 0.6 : r) + '"/>';
        if (p.mine) rings += '<circle class="ring" cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="' + (r + 5) + '"/>';
      });
      // labels: the reader's chips first, then the largest; a label sits nearer its own dot than any other, clear of every box.
      // Where dots crowd and no place is clear, it takes the place inside the plot, clear of the axes and the other labels, that
      // covers the fewest dots (its halo keeps it legible), so it never falls on the years or the figures of the axis
      var boxes = [], labs = '', base = Tp + ph - 3, nDots = pts.length;
      pts.forEach(function (p) { boxes.push([p.x - r - 2, p.y - r - 2, p.x + r + 2, p.y + r + 2]); });
      var over = function (b, q) { return b[0] < q[2] && b[2] > q[0] && b[1] < q[3] && b[3] > q[1]; };
      var outside = function (b) { return b[0] < Lp || b[2] > w - 2 || b[1] < 2 || b[3] > base; };
      boxes.push([0, Tp - 12 - LAB, textW(m.unit) + 4, Tp - 12 + 3]); nDots++; // the unit over the axis
      var hit = function (b) { if (outside(b)) return true; for (var j = 0; j < boxes.length; j++) if (over(b, boxes[j])) return true; return false; };
      var covers = function (b) { for (var j = nDots; j < boxes.length; j++) if (over(b, boxes[j])) return -1; var k = 0; for (j = 0; j < nDots; j++) if (over(b, boxes[j])) k++; return k; };
      var dist = function (b, x, y) { var dx = Math.max(b[0] - x, 0, x - b[2]), dy = Math.max(b[1] - y, 0, y - b[3]); return Math.sqrt(dx * dx + dy * dy); };
      var clear = function (b, p) { var d0 = dist(b, p.x, p.y); for (var j = 0; j < pts.length; j++) { var q = pts[j]; if (q !== p && dist(b, q.x, q.y) < d0 + 5) return false; } return true; };
      pts.slice().sort(function (a, b) { return (b.mine - a.mine) || (b.top - a.top) || (b.v - a.v); }).forEach(function (p) {
        if (!p.mine && !p.top) return;
        var txt = short(p.c) + ', ' + nf(p.v), tw = textW(txt, true), rr = r + (p.mine ? 6 : 4), th = LAB;
        var cand = p.off ? [[p.x + 9, p.y + 4, 'start'], [p.x - 9, p.y + 4, 'end']] :
          [[p.x + rr, p.y + 4, 'start'], [p.x - rr, p.y + 4, 'end'], [p.x, p.y - rr - 2, 'middle'], [p.x, p.y + rr + th, 'middle'], [p.x + rr - 2, p.y - rr, 'start'], [p.x - rr + 2, p.y - rr, 'end'], [p.x + rr - 2, p.y + rr + th - 2, 'start'], [p.x - rr + 2, p.y + rr + th - 2, 'end']];
        var place = function (q) { var cx = cand[q][0], cy = cand[q][1], an = cand[q][2], x0 = an === 'start' ? cx : an === 'end' ? cx - tw : cx - tw / 2; return { cx: cx, cy: cy, an: an, bb: [x0 - 2, cy - th + 2, x0 + tw + 2, cy + 3] }; };
        var got = null, q, best = 1e9;
        for (q = 0; q < cand.length && !got; q++) { var c1 = place(q); if (!hit(c1.bb) && clear(c1.bb, p)) got = c1; }
        // farther off, a line at a time: each line away costs as much as a dot covered, so a label stays as near its dot as it can
        if (!got && !p.off) for (var s = 1; s <= 3; s++) { var dy = (th + 3) * s; cand.push([p.x, p.y - rr - 2 - dy, 'middle', s], [p.x + rr - 2, p.y - rr - dy, 'start', s], [p.x - rr + 2, p.y - rr - dy, 'end', s], [p.x, p.y + rr + th + dy, 'middle', s]); }
        if (!got) for (q = 0; q < cand.length; q++) { var c2 = place(q), k = outside(c2.bb) ? -1 : covers(c2.bb); if (k >= 0 && k + (cand[q][3] || 0) < best) { best = k + (cand[q][3] || 0); got = c2; } }
        if (!got) got = place(cand.length > 2 ? 2 : 0); // above its dot (an arrow above the scale: beside it)
        boxes.push(got.bb);
        labs += '<text class="lab lab-h' + (p.mine ? ' mine' : ' top') + '" x="' + r2(got.cx) + '" y="' + r2(got.cy) + '" text-anchor="' + got.an + '">' + esc(txt) + '</text>';
      });
      var aria = esc(m.label) + ' of each chip by the month it was announced. ' + F.pts.length + ' chips have a figure. The arrow keys move from chip to chip.';
      return { svg: '<svg class="chart" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + ' ' + h + '" tabindex="0" role="group" aria-roledescription="chart" aria-label="' + aria + '">' + g + dots + rings + labs + '<g class="lit"></g><g class="hov"></g><g class="foc"></g><rect class="hit" x="0" y="0" width="' + w + '" height="' + h + '" fill="transparent"/></svg>', pts: pts, F: F };
    };
    // hover shows a chip's name; a click, a tap or the arrow keys pin a tip with its figure, its month and "Open the B300", which
    // opens that chip on its own. Nothing on the chart adds a chip to a comparison. On the head's chart (o.link) a click or a tap
    // on a dot goes to that chip's package on its shelf instead (quick win B, 29 Oct 2026, below); the keys still pin the tip
    var tipClose = null; // the open tip's closer: a press anywhere else puts it away (one listener for every chart, set in init)
    var interactChart = function (host, res, o) {
      o = o || {};
      var svg = $('svg.chart', host); if (!svg) return; var hov = $('.hov', svg), foc = $('.foc', svg), m = res.F.m, W = +svg.getAttribute('width'), Hh = +svg.getAttribute('height');
      var pts = res.pts.slice().sort(function (a, b) { return a.x - b.x || a.y - b.y; }), cur = -1;
      host.style.position = 'relative';
      var tip = document.createElement('div'); tip.className = 'ctip'; tip.hidden = true; tip.setAttribute('role', 'status'); host.appendChild(tip);
      var label = function (p, gEl) {
        if (!p) { gEl.innerHTML = ''; return; }
        var txt = short(p.c), tw = textW(txt, true), right = p.x + 12 + tw < W - 4, x = right ? p.x + 12 : p.x - 12;
        gEl.innerHTML = (p.off ? '' : '<circle cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="5"/>') + '<text class="lab lab-h" x="' + r2(x) + '" y="' + r2(Math.max(14, p.y - 9)) + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(txt) + '</text>';
      };
      var pin = function (i) {
        cur = i; var p = pts[i];
        if (!p) { tip.hidden = true; foc.innerHTML = ''; if (tipClose === close) tipClose = null; return; }
        hov.innerHTML = '';
        foc.innerHTML = '<circle class="kf" cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="9"/>';
        var here = o.here && o.here.length === 1 && o.here[0] === p.c.id;
        tip.innerHTML = '<p class="ct-n">' + esc(short(p.c)) + '<span>' + esc(maker(p.c)) + '</span></p><p class="ct-v">' + esc(nf(p.v)) + ' ' + esc(m.unit) + ', announced ' + esc(when(p.c.announced)) + (shipPhrase(p.c, true) ? ', ' + esc(shipPhrase(p.c, true)) : '') + '</p>' +
          (here ? '' : '<a class="tbtn" href="#/landscape?pick=' + esc(p.c.id) + '" data-open="' + esc(p.c.id) + '">Open the ' + esc(short(p.c)) + '</a>');
        tip.hidden = false;
        var tw = tip.offsetWidth, th = tip.offsetHeight, left = p.x + 16, top = p.y - th / 2;
        if (left + tw > W) left = p.x - 16 - tw;
        tip.style.left = Math.round(Math.max(0, left)) + 'px'; tip.style.top = Math.round(Math.max(0, Math.min(top, Hh - th))) + 'px';
        tipClose = close;
      };
      var close = function (e) { if (e && host.contains(e.target)) return; pin(-1); };
      var nearest = function (e, rad) { var b = svg.getBoundingClientRect(), x = e.clientX - b.left, y = e.clientY - b.top, best = -1, bd = rad * rad; pts.forEach(function (p, i) { var d = (p.x - x) * (p.x - x) + (p.y - y) * (p.y - y); if (d < bd) { bd = d; best = i; } }); return best; };
      svg.addEventListener('pointermove', function (e) { if (e.pointerType !== 'mouse') return; var i = nearest(e, 18); label(i >= 0 && i !== cur ? pts[i] : null, hov); });
      svg.addEventListener('pointerleave', function () { label(null, hov); });
      svg.addEventListener('click', function (e) { var i = nearest(e, e.pointerType === 'mouse' ? 18 : 30); if (i < 0) i = nearest(e, 30); if (o.link && i >= 0) { pin(-1); o.link(pts[i].c.id); return; } pin(i); });
      if (o.link) svg.addEventListener('mousedown', function (e) { e.preventDefault(); }); // a press goes to the package, so it must not focus the chart, whose focus opens the tip
      svg.addEventListener('keydown', function (e) {
        var k = e.key, n = pts.length; if (!n) return;
        if (k === 'ArrowRight' || k === 'ArrowDown') { e.preventDefault(); pin(cur < 0 ? 0 : Math.min(n - 1, cur + 1)); }
        else if (k === 'ArrowLeft' || k === 'ArrowUp') { e.preventDefault(); pin(cur < 0 ? n - 1 : Math.max(0, cur - 1)); }
        else if (k === 'Home') { e.preventDefault(); pin(0); } else if (k === 'End') { e.preventDefault(); pin(n - 1); }
        else if (k === 'Enter') { var a = $('a', tip); if (a && !tip.hidden) { e.preventDefault(); a.click(); } }
        else if (k === 'Escape') { pin(-1); }
      });
      svg.addEventListener('focus', function () { if (cur >= 0) return; var start = -1; pts.forEach(function (p, i) { if (start < 0 && p.mine) start = i; }); if (start < 0) pts.forEach(function (p, i) { if (start < 0 && p.top) start = i; }); pin(Math.max(0, start)); });
      host.addEventListener('focusout', function () { setTimeout(function () { if (!host.contains(document.activeElement)) pin(-1); }, 0); });
    };
    var chartFinding = function (mkey) {
      var F = fieldOf(mkey), m = F.m; if (!F.top.length) return '';
      var t = F.top[0].c, tops = F.top.map(function (p) { return 'the ' + esc(short(p.c)); });
      return cap1(join(tops)) + (F.top.length > 1 ? ' share' : ' has') + ' the highest published ' + esc(low1(m.label)) + ', ' + esc(nf(F.max)) + ' ' + esc(unitWords[m.unit]) + (F.top.length > 1 ? '.' : '. It was announced in ' + esc(when(t.announced)) + '.');
    };
    // any value set above the scale. The chips with no figure are left off without a word (owner, 28 Oct 2026: the list of
    // them ran to six lines); each chip's own record says whether its figure is unpublished or its format unsupported
    var chartSaid = function (mkey) {
      var F = fieldOf(mkey), s = [];
      var offs = F.pts.filter(function (p) { return F.off.indexOf(p.v) >= 0; });
      if (offs.length) s.push(cap1(join(offs.map(function (p) { return 'the ' + esc(short(p.c)) + ', at ' + nf(p.v); }))) + ', ' + (offs.length > 1 ? 'sit' : 'sits') + ' above the top of the scale, marked by ' + (offs.length > 1 ? 'arrows' : 'an arrow') + '.');
      return s;
    };
    // for the chips in a card that the chart cannot show
    var chartMissing = function (sel, mkey) {
      var m = meas[mkey], no = sel.filter(function (c) { return nilKind(c, m) === 'no'; }), np = sel.filter(function (c) { return nilKind(c, m) === 'np'; }), s = [];
      var list = function (cs) { return join(cs.map(function (c) { return 'the ' + esc(short(c)); })); };
      if (np.length) s.push(esc(m.label) + ' is not published for ' + list(np) + '.');
      if (no.length) s.push('Floating-point ' + m.fmt.toUpperCase() + ' is not supported by ' + list(no) + '.');
      sel.forEach(function (c) { if (nilKind(c, m) === 'sp') s.push(esc(c.compute.sparseOnly[m.fmt]) + '.'); });
      return s.join(' ');
    };
    var measureSelect = function (cur, id) {
      return '<select class="mselect" id="' + id + '" aria-label="The figure the chart shows">' + MEAS.map(function (m) { return '<option value="' + m.key + '"' + (m.key === cur ? ' selected' : '') + '>' + esc(m.label) + '</option>'; }).join('') + '</select>';
    };
    var firstMeasure = function (sel) { for (var i = 0; i < MEAS.length; i++) { var m = MEAS[i]; if (!sel.length || sel.some(function (c) { return m.get(c) != null; })) return m.key; } return 'fp16'; };

    /* ---- makers, in the site's order (countries as they first appear, China last), each maker's chips oldest first ---- */
    var ordered = function () {
      var ccs = [], by = {}, out = [];
      chips.forEach(function (c) { var cc = c.vendorCountry || '??'; if (!by[cc]) { by[cc] = { vs: [], v: {} }; ccs.push(cc); } if (!by[cc].v[c.vendor]) { by[cc].v[c.vendor] = []; by[cc].vs.push(c.vendor); } by[cc].v[c.vendor].push(c); });
      ccs.sort(function (a, b) { return (a === 'CN') - (b === 'CN'); });
      ccs.forEach(function (cc) { by[cc].vs.forEach(function (v) { out.push({ cc: cc, vendor: v, chips: by[cc].v[v].slice().sort(function (a, b) { return (tOf(a) || 0) - (tOf(b) || 0); }) }); }); });
      return out;
    };

    /* ---- the selection and the address: #/landscape?pick=a,b&measure=mem ---- */
    var S = { picked: [], measure: '' };
    var selection = function () { return S.picked.map(byId).filter(Boolean); };
    // keep: Back or Forward within AI Chips. The chart's figure is the reader's setting, not part of a step back, so an earlier
    // entry that names none keeps the figure chosen since, and its address is written with it (28 Oct 2026: Back from four
    // chips on Memory went back to FP16)
    var readAddress = function (keep) {
      var q = /[?&]pick=([^&#]+)/.exec(location.hash), ids = q ? dec(q[1]).split(',').filter(byId) : [];
      S.picked = ids.filter(function (id, i) { return ids.indexOf(id) === i; }).slice(0, 4);
      var m = /[?&]measure=(fp16|fp8|fp4|mem|bw|tdp)\b/.exec(location.hash), was = S.measure; S.measure = m ? m[1] : keep ? was : '';
      if (!m && keep && was) writeAddress(false);
    };
    var route = function () { var q = []; if (S.picked.length) q.push('pick=' + S.picked.join(',')); if (S.measure) q.push('measure=' + S.measure); return '#/landscape' + (q.length ? '?' + q.join('&') : ''); };
    // a choice of chips is a history entry, so Back returns to the one before; a change of the chart's figure is written in place
    var writeAddress = function (push) {
      if (Router.current !== 'landscape') return;
      var url = location.pathname + location.search + route();
      if (url === location.pathname + location.search + location.hash) return;
      try { history[push ? 'pushState' : 'replaceState'](push ? null : history.state, '', url); } catch (e) { }
    };
    var said = function (msg) { var el = $('#aic-live'); if (el) { el.textContent = ''; setTimeout(function () { el.textContent = msg; }, 40); } };
    var setPicked = function (ids, how) { how = how || {}; S.picked = ids.filter(byId).filter(function (id, i, a) { return a.indexOf(id) === i; }).slice(0, 4); writeAddress(how.push !== false); render(how); };
    var add = function (id) {
      if (S.picked.indexOf(id) >= 0 || !byId(id)) return;
      if (S.picked.length >= 4) { said('The comparison holds four chips, so the ' + short(byId(id)) + ' was not added.'); return; }
      setPicked(S.picked.concat(id), { added: id }); said(short(byId(id)) + ' added.');
    };
    var remove = function (id) { setPicked(S.picked.filter(function (x) { return x !== id; }), { removed: id }); var c = byId(id); if (c) said(short(c) + ' removed.'); };
    var setMeasure = function (k) { S.measure = k; writeAddress(false); render({ measure: true }); };

    /* ---- the chip picker: a list by maker with a filter, opened only by a control that says what it does. A bottom sheet on a
       phone ---- */
    var P = { el: null, scrim: null, opts: [], active: null, cur: null };
    var buildPicker = function () {
      var root = $('#aic'), el = document.createElement('div'), scrim = document.createElement('div');
      el.className = 'cxp'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'aic-cxp-t'); el.hidden = true;
      el.innerHTML = '<div class="cxp-head"><p class="cxp-t" id="aic-cxp-t">Compare with</p><button type="button" class="cxp-x">Close</button></div>' +
        '<input class="cxp-in" type="text" role="combobox" aria-autocomplete="list" aria-expanded="true" aria-controls="aic-cxp-list" aria-labelledby="aic-cxp-t" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Find a chip or maker">' +
        '<p class="cxp-sug" hidden></p>' +
        '<div class="cxp-list" id="aic-cxp-list" role="listbox" aria-labelledby="aic-cxp-t">' + ordered().map(function (g) {
          return '<div class="cxp-g" role="group" aria-label="' + esc(maker({ vendor: g.vendor })) + '"><div class="cxp-gh" role="presentation">' + esc(maker({ vendor: g.vendor })) + '</div>' + g.chips.map(function (c) {
            return '<div class="cxp-o" role="option" id="aic-cxp-o-' + esc(c.id) + '" data-id="' + esc(c.id) + '" aria-selected="false"><span class="n">' + esc(short(c)) + '</span><span class="y">' + esc(year(c)) + '</span><span class="s"></span></div>';
          }).join('') + '</div>';
        }).join('') + '</div><p class="cxp-none" hidden>No chip matches.</p>';
      scrim.className = 'cxp-scrim'; scrim.hidden = true;
      root.appendChild(scrim); root.appendChild(el);
      P.el = el; P.scrim = scrim; P.input = $('.cxp-in', el); P.list = $('.cxp-list', el);
      P.opts = $$('.cxp-o', el).map(function (o) { var c = byId(o.getAttribute('data-id')); return { el: o, id: c.id, text: [c.name, c.vendor, c.family || '', year(c)].join(' ').toLowerCase() }; });
      P.input.addEventListener('input', filter);
      P.input.addEventListener('keydown', function (e) {
        var list = navOpts(), i = list.indexOf(P.active), k = e.key;
        if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); if (!list.length) return; setActive(list[k === 'ArrowDown' ? (i < 0 ? 0 : (i + 1) % list.length) : (i < 0 ? list.length - 1 : (i - 1 + list.length) % list.length)]); }
        else if (k === 'Enter' && P.active) { e.preventDefault(); choose(P.active.getAttribute('data-id')); }
      });
      el.addEventListener('keydown', function (e) { if (e.key === 'Escape') { e.preventDefault(); closePicker(true); } });
      P.list.addEventListener('click', function (e) { var o = e.target.closest('.cxp-o'); if (o && o.getAttribute('aria-disabled') !== 'true') choose(o.getAttribute('data-id')); });
      $('.cxp-sug', el).addEventListener('click', function (e) { var b = e.target.closest('button[data-id]'); if (b) choose(b.getAttribute('data-id')); });
      $('.cxp-x', el).addEventListener('click', function () { closePicker(true); });
      scrim.addEventListener('click', function () { closePicker(true); });
      document.addEventListener('pointerdown', function (e) { if (P.cur && !el.contains(e.target) && !P.cur.trigger.contains(e.target)) closePicker(false); }, true);
    };
    var navOpts = function () { return P.opts.filter(function (o) { return !o.el.hidden && o.el.getAttribute('aria-disabled') !== 'true'; }).map(function (o) { return o.el; }); };
    var setActive = function (o) {
      if (P.active) { P.active.classList.remove('is-active'); P.active.setAttribute('aria-selected', 'false'); }
      P.active = o || null; if (!o) { P.input.removeAttribute('aria-activedescendant'); return; }
      o.classList.add('is-active'); o.setAttribute('aria-selected', 'true'); P.input.setAttribute('aria-activedescendant', o.id);
      var l = P.list, t = o.offsetTop, b = t + o.offsetHeight; if (t - 30 < l.scrollTop) l.scrollTop = Math.max(0, t - 30); else if (b > l.scrollTop + l.clientHeight) l.scrollTop = b - l.clientHeight;
    };
    var filter = function () {
      var q = P.input.value.trim().toLowerCase(), toks = q ? q.split(/\s+/) : [], any = false;
      P.opts.forEach(function (o) { var ok = toks.every(function (t) { return o.text.indexOf(t) >= 0; }); o.el.hidden = !ok; if (ok) any = true; });
      $$('.cxp-g', P.el).forEach(function (g) { g.hidden = !$$('.cxp-o', g).some(function (o) { return !o.hidden; }); });
      $('.cxp-none', P.el).hidden = any; $('.cxp-sug', P.el).hidden = !!q || !P.sug;
      setActive(q ? navOpts()[0] || null : null);
    };
    var openPicker = function (trigger, title) {
      if (!P.el) buildPicker(); if (P.cur) closePicker(false);
      P.cur = { trigger: trigger };
      $('#aic-cxp-t', P.el).textContent = title || 'Compare with';
      P.opts.forEach(function (o) { var at = S.picked.indexOf(o.id) >= 0; if (at) o.el.setAttribute('aria-disabled', 'true'); else o.el.removeAttribute('aria-disabled'); $('.s', o.el).textContent = at ? 'Chosen' : ''; });
      var first = S.picked[0], sug = (CMP.with[first] || []).filter(function (id) { return byId(id) && S.picked.indexOf(id) < 0; }).slice(0, 3);
      P.sug = sug.length > 0;
      $('.cxp-sug', P.el).innerHTML = sug.length ? '<span class="sug-k">Often set beside the ' + esc(short(byId(first))) + '</span>' + sug.map(function (id) { return '<button type="button" data-id="' + esc(id) + '">' + esc(short(byId(id))) + '</button>'; }).join('') : '';
      P.input.value = ''; filter(); P.list.scrollTop = 0;
      P.el.hidden = false; P.scrim.hidden = !nar();
      if (!nar()) { // under its control, or above it when the screen has no room below; placed within #aic
        var r = trigger.getBoundingClientRect(), base = $('#aic').getBoundingClientRect(), w = Math.min(380, window.innerWidth - 32);
        var left = r.left + w > window.innerWidth - 16 ? Math.max(16, r.right - w) : r.left;
        P.el.style.width = w + 'px'; P.el.style.left = Math.round(left - base.left) + 'px'; P.el.style.top = Math.round(r.bottom - base.top + 8) + 'px'; P.el.style.maxHeight = '';
        var hgt = P.el.offsetHeight, below = window.innerHeight - r.bottom - 24;
        if (r.bottom + hgt + 16 > window.innerHeight && r.top - hgt - 8 > headerH() + 6) P.el.style.top = Math.round(r.top - base.top - hgt - 8) + 'px';
        else if (hgt > below && below >= 320) P.el.style.maxHeight = Math.round(below) + 'px'; // the list scrolls inside the room under its control
      }
      trigger.setAttribute('aria-expanded', 'true');
      P.input.focus({ preventScroll: true });
    };
    var closePicker = function (back) { var c = P.cur; if (!c) return; P.cur = null; P.el.hidden = true; P.scrim.hidden = true; setActive(null); c.trigger.setAttribute('aria-expanded', 'false'); if (back && document.contains(c.trigger)) c.trigger.focus({ preventScroll: true }); };
    var choose = function (id) { if (!P.cur) return; closePicker(false); add(id); };

    /* ---- the page: the head with the field chart, the shelves, and the card under the chosen chip's shelf ---- */
    var DEK = '';
    var mPx = function () { var v = $('.view[data-view="landscape"]'); return v ? parseFloat(getComputedStyle(v).paddingLeft) || 16 : 16; };
    var innerW = function () { return document.documentElement.clientWidth - 2 * mPx(); };
    // the shelf scale: about 1.4 times round six's, so the packages read as drawings. The wafer, three times the size of any
    // package, is drawn on its own smaller scale with its own scale bar, so it never rises out of its row
    var shelfK = function () { var w = window.innerWidth; return w <= 760 ? 0.62 : w <= 1180 ? 0.95 : 1.15; };
    var WAFER = 0.4;
    var chartW = function () { var f = $('#aic .hfig'); return Math.round(Math.min(f && f.clientWidth ? f.clientWidth : innerW(), nar() ? 9999 : 600)); }; // the head's column, 600 px at most beside the title
    var keyHTML = function (k) {
      return '<p class="key"><span class="ki"><span class="sw die" aria-hidden="true"></span>Logic die</span><span class="ki"><span class="sw hbm" aria-hidden="true"></span>Memory stack</span><span class="ki"><span class="sw int" aria-hidden="true"></span>Package</span><span class="ki key-b">' + scaleBar(k, 90) + '</span></p>';
    };
    var headHTML = function () {
      var mk = S.measure || 'fp16', cap = chartSaid(mk);
      return '<header class="head"><div class="head-grid"><div class="head-l"><p class="vt" role="heading" aria-level="1">AI Chips</p><p class="dek">' + DEK + '</p><p class="finding">' + Codes.html(chartFinding(mk), Codes.CHIPS) + '</p>' + keyHTML(shelfK()) + '</div>' +
        '<figure class="hfig"><p class="fig-h">' + measureSelect(mk, 'aic-m-head') + ' <span>of each chip, by the month it was announced</span></p><div class="chart-host" id="aic-c-head"></div>' +
        (cap.length ? '<figcaption class="fcap">' + cap.join(' ') + '</figcaption>' : '') + '</figure></div></header>';
    };
    var itemK = function (c, k) { return (c.layout || {}).waferScale ? k * WAFER : k; };
    var itemHTML = function (c, k, h) {
      var on = S.picked.indexOf(c.id) >= 0, kk = itemK(c, k), wafer = (c.layout || {}).waferScale, svg = planSVG(c, kk, { pad: 1, mid: true, sel: on });
      var open = S.picked.length === 1 && on;
      return '<li class="it' + (on ? ' on' : '') + '"><button type="button" class="it-b" id="aic-it-' + esc(c.id) + '" data-open="' + esc(c.id) + '" aria-expanded="' + (open ? 'true' : 'false') + '"' + (on ? ' aria-current="true"' : '') + '>' +
        '<span class="pic" style="height:' + h + 'px">' + (svg || '<span class="nodraw"></span>') + '</span><span class="nm">' + esc(short(c)) + '</span><span class="yr">' + esc(year(c)) + '</span></button>' +
        (wafer ? '<p class="own-scale">A whole wafer, drawn smaller than the rest. ' + scaleBar(kk, 60) + '</p>' : '') + '</li>';
    };
    var shelvesHTML = function () {
      var k = shelfK(), sel = selection(), cardMaker = sel.length ? sel[0].vendor : null;
      return '<section class="shelves" aria-label="The chips, by maker"><ol class="shelf-list">' + ordered().map(function (g) {
        var h = 0; g.chips.forEach(function (c) { var b = planBounds(c.layout); if (b) h = Math.max(h, b[1] * itemK(c, k)); });
        h = Math.ceil(Math.max(h, 28)) + 2;
        var li = '<li class="shelf" id="aic-sh-' + esc(slugV(g.vendor)) + '"><div class="sh-mk"><h2>' + esc(maker({ vendor: g.vendor })) + '</h2></div><ul class="sh-row">' +
          g.chips.map(function (c) { return itemHTML(c, k, h); }).join('') + '</ul></li>';
        if (g.vendor === cardMaker) li += '<li class="card-li">' + cardHTML(sel) + '</li>';
        return li;
      }).join('') + '</ol><p class="sh-foot note-s">The TPU 8t and the Ascend 950DT have no drawing.</p></section>';
    };
    var cardK = function (c) {
      var w = Math.min(innerW() - (nar() ? 32 : 64), 1312), na = nar();
      var span = na ? w - 52 : Math.min(w * 0.55, 700) - 160, k = Math.max(1.5, span / FIELD_MM), Lt = c.layout || {};
      if (Lt.waferScale) { var b = planBounds(Lt); k = Math.min(k, (na ? w - 52 : 520) / (b[0] + 95 + 26)); }
      return k;
    };
    var cardHTML = function (sel) {
      if (!sel.length) return '';
      var n = sel.length, c = sel[0], sh = esc(short(c)), mk = S.measure || firstMeasure(sel);
      var standInner = function () {
        var miss = chartMissing(sel, mk);
        return '<p class="fig-h">' + measureSelect(mk, 'aic-m-card') + ' <span>of each chip, by the month it was announced</span></p><div class="chart-host" id="aic-c-card"></div>' +
          (miss ? '<p class="note-s">' + miss + '</p>' : '') + '<p class="note-s">' + chartFinding(mk) + '</p>';
      };
      var close = '<button type="button" class="tbtn" data-home>Close</button>';
      if (n === 1) {
        var k = cardK(c), Lt = c.layout, F = figuresHTML(c), Pp = partsHTML(c), AB = aboutHTML(c), N = notesHTML(c), sn = speedNote(c);
        var svg = planSVG(c, k, { big: true, callouts: true, ref: true, words: !nar() });
        var size = planSize(c), cap = svg ? (Lt.waferScale ? 'The WSE-3 Turbo is a whole wafer, so it is drawn at a smaller scale than the other chips, beside a B200 package at the same scale. ' : '') + (size ? esc(cap1(size)) + '.' : '') : '';
        var stats = F.items.map(function (it) { return '<div class="st"><dt>' + STAT[it.m.key] + markOf(c, it.m.key) + '</dt><dd>' + esc(nf(it.v)) + '</dd></div>'; }).join('');
        var row = function (label, html, cls) { return '<div class="cr' + (cls ? ' ' + cls : '') + '"><dt>' + label + '</dt><dd>' + html + '</dd></div>'; };
        var rows = row('Who makes it', Pp.list + (Pp.said ? '<p class="said">' + Pp.said + '</p>' : ''), 'parts-r') +
          row('Where it stands', standInner(), 'stand-r') +
          AB.items.map(function (it) { return row(esc(it.label), it.html); }).join('') +
          (sn ? row('How the speed is counted', '<p class="note-s">' + sn + '</p>' + (F.any ? '<p class="note-s">' + esc(L.TFLOPS_SENTENCE) + '</p>' : '')) : '') +
          row('Notes', N.notes) + row('Sources', N.sources + (AB.said ? '<p class="said">' + AB.said + '</p>' : ''));
        return '<section class="card" aria-labelledby="aic-card-h" id="aic-card"><div class="card-top"><p class="card-m">' + esc(maker(c)) + (c.family ? ', ' + esc(c.family) : '') + '</p>' + close + '</div>' +
          '<div class="card-intro"><div class="ci-text"><h2 id="aic-card-h" tabindex="-1">' + sh + '</h2><p class="dek">' + standfirst(c) + '</p><button type="button" class="tact" data-compare data-title="Compare the ' + sh + ' with" aria-haspopup="dialog" aria-expanded="false">Compare with another chip</button></div>' +
          '<figure class="ci-pic">' + (svg ? svg + '<figcaption>' + scaleBar(k, 120) + (cap ? '<span class="cap-t">' + cap + '</span>' : '') + '</figcaption>' : '<p class="nopic">No drawing. ' + esc(maker(c)) + ' has not published the dimensions of the ' + sh + ' package.</p>') + '</figure></div>' +
          '<div class="card-stats">' + (stats ? '<dl class="stats">' + stats + '</dl>' : '') + (F.said ? '<p class="said">' + F.said + '</p>' : '') + (F.any ? basisLine(c) : '') + '</div>' +
          '<dl class="card-rows">' + rows + '</dl></section>';
      }
      var w = Math.min(innerW() - (nar() ? 32 : 64), 1312), stack = nar() && n > 2;
      var notes = sel.map(function (x) { var N = notesHTML(x), s2 = speedNote(x); return '<section class="cnote"><h4 class="cnote-h">' + esc(short(x)) + '<span>' + esc(maker(x)) + '</span></h4>' + (s2 ? '<p class="note-s speed"><span class="cap">How the speed is counted</span>' + s2 + '</p>' : '') + N.notes + '<h5 class="src-h">Sources</h5>' + N.sources + '</section>'; }).join('');
      return '<section class="card cmpcard" aria-labelledby="aic-card-h" id="aic-card"><h2 id="aic-card-h" class="sr-only" tabindex="-1">' + cap1(join(sel.map(function (x) { return 'the ' + esc(short(x)); }))) + '</h2>' +
        '<div class="card-top">' + (n < 4 ? '<button type="button" class="tact" data-compare data-title="Add a chip" aria-haspopup="dialog" aria-expanded="false">Add a chip</button>' : '<p class="note-s four">A comparison holds up to four chips.</p>') + close + '</div>' +
        cmpHTML(sel, { width: w, stack: stack, gap: nar() ? 16 : 32, side: !nar(), labelW: 160 }) +
        '<div class="card-more"><section class="card-stand"><h3 class="card-h3">Where they stand</h3>' + standInner() + '</section></div>' +
        '<section class="card-notes"><h3 class="card-h3">Notes and sources</h3>' + notes + '</section></section>';
    };
    /* ---- the head's chart and the shelves, linked (quick win B, owner, 29 Oct 2026) ----
       Hovering or focusing a package lights its dot in ink, with its name and figure; a chip with no figure on the chart says so
       in the chart's own words. A click or a tap on a dot lights its package and brings it into view, where the tip used to
       open; a click on the package then opens its card, as before. The keys on the chart keep the tip. Lk holds the head
       chart's points (chartSVG's, each with its chip), the chip whose dot is lit, which a new drawing of the chart lights again,
       and the package a dot led to, which keeps its mark until another dot is pressed or the shelves are drawn again. */
    var Lk = { host: null, res: null, id: null, pkg: null };
    var litDot = function () {
      var svg = Lk.host && $('svg.chart', Lk.host), g = svg && $('.lit', svg); if (!g) return;
      var id = Lk.id, res = Lk.res, m = res.F.m, W = +svg.getAttribute('width'), p = null;
      if (!id) { g.innerHTML = ''; return; }
      res.pts.forEach(function (q) { if (q.c.id === id) p = q; });
      if (!p) { // no figure on this chart: the words the chart's notes use for it
        var c = byId(id);
        g.innerHTML = c ? '<text class="lab lab-h lit-none" x="' + (W - 2) + '" y="14" text-anchor="end">' + esc(nilKind(c, m) === 'no' ? 'Floating-point ' + m.fmt.toUpperCase() + ' is not supported by the ' + short(c) : nilKind(c, m) === 'sp' ? m.label + ' is given only with zeros skipped for the ' + short(c) : m.label + ' is not published for the ' + short(c)) + '</text>' : '';
        return;
      }
      var t = short(p.c) + ', ' + nf(p.v), tw = textW(t, true), right = p.x + 14 + tw < W - 4;
      g.innerHTML = (p.off ? '' : '<circle class="lit-ring" cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="9"/><circle class="lit-dot" cx="' + r2(p.x) + '" cy="' + r2(p.y) + '" r="4.6"/>') +
        '<text class="lab lab-h lit-lab" x="' + r2(right ? p.x + 14 : p.x - 14) + '" y="' + r2(Math.max(14, p.y - 10)) + '" text-anchor="' + (right ? 'start' : 'end') + '">' + esc(t) + '</text>';
    };
    var litPkg = function (id) {
      $$('#aic li.it.is-lit').forEach(function (li) { li.classList.remove('is-lit'); });
      var b = id ? document.getElementById('aic-it-' + id) : null;
      if (b) b.parentNode.classList.add('is-lit');
      return b;
    };
    var light = function (id) { Lk.id = id || Lk.pkg || null; litDot(); }; // none: back to the package a dot led to, if any
    var toPackage = function (id) { // a dot pressed: its package marked, brought to the middle of the window, and flashed once
      Lk.id = Lk.pkg = id; litDot();
      var b = litPkg(id); if (!b) return;
      var br = b.getBoundingClientRect(), top = br.top + window.pageYOffset - Math.max(headerH() + 24, (window.innerHeight - br.height) / 2 - 40);
      window.scrollTo({ top: Math.max(0, Math.round(top)), behavior: reduced ? 'auto' : 'smooth' });
      b.classList.remove('flash'); void b.offsetWidth; b.classList.add('flash');
    };
    var drawChart = function () {
      var sel = selection(), mk = S.measure;
      var head = document.getElementById('aic-c-head');
      if (head) { var r0 = chartSVG({ measure: mk || 'fp16', w: chartW(), h: nar() ? 260 : 250, sel: S.picked, small: true }); head.innerHTML = r0.svg; interactChart(head, r0, { here: S.picked, link: toPackage }); Lk.host = head; Lk.res = r0; litDot(); }
      var host = document.getElementById('aic-c-card'); if (!host) return;
      var w = Math.round(host.clientWidth || 520);
      var res = chartSVG({ measure: mk || firstMeasure(sel), w: Math.max(280, Math.min(w, 666)), h: nar() ? 250 : 300, sel: S.picked, small: nar() });
      host.innerHTML = res.svg; interactChart(host, res, { here: S.picked });
    };
    // the chosen chip's shelf under the masthead, its card beneath
    var scrollToCard = function () {
      var li = $('#aic .card-li'); if (!li) return; var shelf = li.previousElementSibling;
      var y = shelf.getBoundingClientRect().top + window.pageYOffset - headerH() - 12;
      window.scrollTo(0, Math.max(0, Math.round(y)));
    };
    var lastKey = null;
    var render = function (how) {
      how = how || {};
      var view = $('#aic-view'); if (!view) return;
      tipClose = null; Lk.id = Lk.pkg = null; // the shelves are drawn afresh; a package that keeps the focus lights its dot again (focusin)
      var key = S.picked.join(','), focusId = document.activeElement && view.contains(document.activeElement) ? document.activeElement.id : null, y = window.pageYOffset;
      view.innerHTML = headHTML() + shelvesHTML();
      if (Router.current === 'landscape') { Router.title(); var sel = selection(); if (sel.length) document.title = sel.map(short).join(', ') + ' · ' + document.title; }
      drawChart();
      if (focusId) { var f = document.getElementById(focusId); if (f) f.focus({ preventScroll: true }); }
      var changed = key !== lastKey;
      lastKey = key;
      if (how.measure || how.resize || how.fonts) window.scrollTo(0, y);
      else if (how.boot) { if (key) setTimeout(scrollToCard, 0); } // the router puts a newly shown view at the top after this, so the card waits a turn
      else if (changed) {
        if (key) scrollToCard();
        else if (how.closedFrom) { var s = document.getElementById(how.closedFrom); if (s) window.scrollTo(0, Math.max(0, Math.round(s.getBoundingClientRect().top + window.pageYOffset - headerH() - 26))); }
      }
    };
    var closeCard = function () { var li = $('#aic .card-li'), sh = li && li.previousElementSibling; setPicked([], { closedFrom: sh ? sh.id : null }); };

    var wired = false;
    var wire = function () {
      if (wired) return; wired = true;
      defs();
      var d = $('#aic-view .dek'); DEK = d ? d.innerHTML : '';
      document.addEventListener('click', function (e) {
        if (Router.current !== 'landscape' || !e.target.closest) return;
        var t = e.target, b;
        if ((b = t.closest('#aic [data-open]'))) { e.preventDefault(); var id = b.getAttribute('data-open'); if (S.picked.length === 1 && S.picked[0] === id) { closeCard(); return; } setPicked([id]); return; }
        if ((b = t.closest('#aic [data-home]'))) { e.preventDefault(); closeCard(); return; }
        if ((b = t.closest('#aic [data-compare]'))) { e.preventDefault(); openPicker(b, b.getAttribute('data-title') || 'Compare with'); return; }
        if ((b = t.closest('#aic [data-remove]'))) { e.preventDefault(); remove(b.getAttribute('data-remove')); return; }
        // the list mark "all": the chip's sources, in place, so the address keeps the chips it names
        if ((b = t.closest('#aic [data-srcs]'))) {
          var to = document.getElementById('aic-srcs-' + b.getAttribute('data-srcs')); if (!to) return; e.preventDefault();
          window.scrollTo(0, Math.max(0, Math.round(to.getBoundingClientRect().top + window.pageYOffset - headerH() - 16))); to.focus({ preventScroll: true }); return;
        }
      });
      document.addEventListener('change', function (e) { var t = e.target; if (t.classList && t.classList.contains('mselect') && t.closest('#aic')) setMeasure(t.value); });
      // a package under the pointer, or with the focus, lights its dot on the head's chart (a touch goes straight to the click)
      var pkgOf = function (t) { return Router.current === 'landscape' && t && t.closest ? t.closest('#aic .shelves .it-b') : null; };
      document.addEventListener('pointerover', function (e) { var b = pkgOf(e.target); if (b && e.pointerType !== 'touch') light(b.getAttribute('data-open')); });
      document.addEventListener('pointerout', function (e) { var b = pkgOf(e.target); if (!b || (e.relatedTarget && b.contains(e.relatedTarget))) return; var f = pkgOf(document.activeElement); light(f ? f.getAttribute('data-open') : null); });
      document.addEventListener('focusin', function (e) { var b = pkgOf(e.target); if (b) light(b.getAttribute('data-open')); });
      document.addEventListener('focusout', function (e) { var b = pkgOf(e.target); if (b && !pkgOf(e.relatedTarget)) light(null); });
      document.addEventListener('pointerdown', function (e) { if (tipClose) tipClose(e); }, true);
      var rt = null, lastW = window.innerWidth;
      window.addEventListener('resize', function () {
        if (window.innerWidth === lastW) return; lastW = window.innerWidth; // a phone's toolbar changes only the height
        clearTimeout(rt); rt = setTimeout(function () { if (Router.current === 'landscape') { closePicker(false); render({ resize: true }); } }, 150);
      });
      if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (Router.current === 'landscape') render({ fonts: true }); }); // the chart's labels are placed by their measured width
      window.addEventListener('hashchange', function () { if (Router.current !== 'landscape') closePicker(false); });
    };

    L.activate = function () { // each route to AI Chips: the address decides what is open
      var arriving = !wired || Router.from !== 'landscape';
      wire(); closePicker(false); readAddress(!arriving);
      render(arriving ? { boot: true } : { pop: true });
    };
    // a chip found elsewhere (search, the Glossary) opens on its own, in place of the address it landed on
    L.openCard = function (id) { if (Router.current !== 'landscape' || !byId(id) || (S.picked.length === 1 && S.picked[0] === id)) return; setPicked([id], { push: false }); };
    L.S = S; L.byId = byId; L.short = short; L.MEAS = MEAS; L.nf = nf; L.selection = selection; L.setPicked = setPicked; L.add = add; L.remove = remove; L.setMeasure = setMeasure;
    L.shipPhrase = shipPhrase; L.fieldOf = fieldOf; L.ordered = ordered; L.planSize = planSize; L.nilKind = nilKind; L.render = render;
    return L;
  })();

  /* ---------------- suppliers ----------------
     One list of firms, listed three ways: by segment (the ladder, from design to power), by country, or in a table, every
     name opening its own panel. Over it, the ribbons by share (src/modules/supshares.js, since 29 Oct 2026): which countries
     hold each of the country-share matrix's twenty segments. Until then the ribbons counted the firms on this list. "Stages" are the
     stage chapters of the chain (build/stages.js); the list's own categories are "segments". */
  var Suppliers = {
    rows: DATA.suppliers || [], built: false, stage: '', country: '', chk: '', q: '', sortKey: 'name', sortDir: 1,
    tab: 'segment', savedTab: '', atlasCC: '', stages: [],
    CO: ['US', 'JP', 'CN', 'TW', 'KR', 'NL', 'DE'], // the firm filter's "Other countries" holds every country but these
    /* the EU-27 members, for the firm filter's "EU-27 members", which #/suppliers?group=eu sets (the Glossary's EU-27 card) */
    EU27: ['AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR', 'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL', 'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'], // the members in 2026
    colOf: function (cc) { return this.CO.indexOf(cc) >= 0 ? cc : 'Other'; }, // the firm filter's "Other countries" are those outside CO
    LEVELS: ['Critical', 'Important', 'Contested', 'Diversified'],
    RANK: { Critical: 0, Important: 1, Contested: 2, Diversified: 3 },
    /* each firm's market position as readers see it, and what each means (owner, 23 Nov 2026: the column "Market position";
       "more than half for dominant"; 24 Nov 2026: the main-product rule dropped, so a firm with more than half of an essential
       product, or its only supplier, is dominant). The data keeps its four values (data/suppliers.json "chokepoint"), which the classes,
       the filter's values and the sort use. build/build.js, build/modules/reference-pages.js and src/modules/lookup.js read
       these two, so every page uses the same words */
    POSITION: { Critical: 'Dominant', Important: 'Major', Contested: 'Challenger', Diversified: 'One of many' },
    POSITION_DEF: { Critical: 'Holds more than half of the market for an essential product, or is its only supplier.', Important: 'A leading supplier, with rivals.', Contested: 'A smaller supplier competing with the leaders.', Diversified: 'One of many firms that make the same product.' },
    pos: function (lv) { return this.POSITION[lv] || lv || ''; },
    /* a firm owned by another company keeps the country where it is based, and its parent shows beside it when the parent's
       home is another country (UX test, 24 Nov 2026: Siemens EDA read US here and Germany in the ribbons' note). data/suppliers.json
       "parent" names the owner, its home and how it owns the firm. build/build.js and build/modules/reference-pages.js print the same */
    abroad: function (r) { return r && r.parent && r.parent.country && r.parent.country !== r.country ? r.parent : null; },
    ccTag: function (r) { var p = this.abroad(r); return r.country + (p ? ' · parent ' + p.country : ''); },
    parentLine: function (r) { var p = this.abroad(r); return p ? 'parent ' + p.name + ' (' + cname(p.country) + ')' : ''; },
    ownedBy: function (r) { var p = r && r.parent; return p ? (p.kind === 'division' ? 'Part of ' : p.kind === 'majority' ? 'Majority owned by ' : 'Subsidiary of ') + p.name + (p.stake ? ', which holds ' + p.stake : '') : ''; }, // stake: a parent's holding where it is under half (Wiwynn, expert review C1)
    // the line under a firm's name in the Table: its ticker, and for a firm with a parent, who owns it in place of "Private"
    tickerLine: function (r) { return r.parent ? [/^private$/i.test(r.ticker || '') ? '' : r.ticker, this.ownedBy(r)].filter(Boolean).join(' · ') : (r.ticker || ''); },
    /* what a dominant firm dominates, in one line with its share or "as its only supplier", the year and who measured it
       (data/suppliers.json dominantIn, each figure as a chapter, a card or ETO's provision table cites it). The detail panel, the
       Table and Copy table print it; build/modules/reference-pages.js and src/modules/lookup.js print the same words */
    domLine: function (r) { var d = r && r.chokepoint === 'Critical' && r.dominantIn; if (!d || !d.product) return ''; return d.product + ', ' + (d.only ? 'as its only supplier' : d.share) + ' (' + [d.year, d.by].filter(Boolean).join(', ') + ')'; },
    domHTML: function (r, cls) { var t = this.domLine(r); return t ? esc(t) + (r.dominantIn.source ? ' <a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + safeUrl(r.dominantIn.source) + '" target="_blank" rel="noopener">Source</a>' : '') : ''; },
    // a firm's other sources (data/suppliers.json moreSources), after its Source link
    moreSrc: function (r, cls) { return (r.moreSources || []).filter(function (s) { return s && s.url; }).map(function (s) { return ' <a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + safeUrl(s.url) + '" target="_blank" rel="noopener">' + esc(s.label || 'Source') + '</a>'; }).join(''); },
    // a level's pill: the word readers see, and its meaning as the pill's title
    pill: function (lv) { return lv ? '<span class="chk ' + esc(lv) + '" title="' + esc(this.POSITION_DEF[lv] || '') + '">' + esc(this.pos(lv)) + '</span>' : ''; },
    ORDER: ['Design and EDA', 'IP and architecture', 'Silicon and wafers', 'Photomasks', 'Lithography', 'Deposition and etch', 'Photoresist and materials', 'Chemicals and gases', 'Optics and photonics', 'Equipment subsystems and components', 'Metrology and inspection', 'Foundry', 'Memory', 'Advanced packaging and OSAT', 'Test', 'Substrates and PCBs', 'Interconnect and networking', 'Power and cooling', 'Systems and servers', 'AI accelerator vendors'], // chain order, design first
    /* the shorter names the ladder's jump list and /suppliers/ use for the long categories (build/modules/reference-pages.js reads them) */
    SHORT: {
      'Equipment subsystems and components': 'Equipment subsystems', 'Advanced packaging and OSAT': 'Advanced packaging',
      'Interconnect and networking': 'Interconnect', 'AI accelerator vendors': 'Accelerator vendors',
      'Photoresist and materials': 'Photoresist', 'Metrology and inspection': 'Metrology',
      'Deposition and etch': 'Deposition and etch', 'Chemicals and gases': 'Chemicals and gases',
      'Systems and servers': 'Systems and servers', 'Power and cooling': 'Power and cooling',
      'Silicon and wafers': 'Silicon wafers', 'IP and architecture': 'IP and architecture'
    },
    /* the address: #/suppliers opens By segment, ?tab=country By country and ?tab=table the table; &group=eu filters the firms
       to the EU-27 members and lands on them (the Glossary's EU-27 card links there). Until 29 Oct 2026 it drew the members as
       one column of the ribbons; the ribbons by share have no EU-27 column, since it would draw sums of shares. */
    activate: function () {
      var h = location.hash || '', eu = /[?&]group=eu\b/.test(h);
      var tab = /[?&]tab=country\b/.test(h) ? 'country' : /[?&]tab=table\b/.test(h) ? 'table' : '';
      if (!this.built) this.build();
      this.setTab(tab || this.savedTab || 'segment', true);
      // the router has just put the page at its top; the EU-27 address lands on the firms, under the ribbons
      if (eu) { this.show({ country: '__eu' }); setTimeout(function () { var t = $('#sup-reg'); if (t && !t.closest('[hidden]')) { scrollToEl(t, false); Router.settle(t); } }, 0); }
      else this.landOld();
    },
    /* an old link to the static reference page that stood at suppliers/ until 23 Nov 2026 (#stage-<segment>, #<firm>, #countries,
       #country-<cc>, #pos-k): the page keeps those anchors as data-old on its firm list for search engines and on the market
       positions' band (build/modules/reference-pages.js), and the link lands on the same thing in the interactive page: the
       firm opened on the list, the segment's firms, the country chosen on the route map, the route map, or the band. The
       address then becomes the page's own */
    landOld: function () {
      var id = (location.hash || '').slice(1), self = this, el = null;
      if (!id || id.charAt(0) === '/') return;
      try { id = decodeURIComponent(id); } catch (e) { }
      try { el = document.querySelector('.view[data-view="suppliers"] [data-old="' + id.replace(/["\\]/g, '') + '"]'); } catch (e) { el = null; }
      if (!el) return;
      var firm = el.getAttribute('data-firm'), stage = el.getAttribute('data-stage'), cc = el.getAttribute('data-cc'), at = el.getAttribute('data-at');
      try { history.replaceState(history.state, '', location.pathname + location.search); } catch (e) { }
      setTimeout(function () {
        var to = null;
        if (firm) { self.setTab('segment', true); self.show({ q: firm }); return; } // (show opens the firm and brings it in)
        if (stage) { self.setTab('segment', true); self.show({ stage: stage }); to = $('#sup-reg'); }
        else if (cc || at === 'atlas') { if (cc && CP.SummaryA) CP.SummaryA.selectCountry(cc, false); to = $('.view[data-view="suppliers"] .atlas') || $('#atlas-h'); }
        else if (!el.closest('.sup-static')) to = el; // the market positions' band
        if (to && !to.closest('[hidden]')) { scrollToEl(to, false); Router.settle(to); }
      }, 0);
    },
    /* the address follows the tab, without a new history entry */
    url: function () {
      var q = [];
      if (this.tab === 'country' || this.tab === 'table') q.push('tab=' + this.tab);
      try { history.replaceState(history.state, '', '#/suppliers' + (q.length ? '?' + q.join('&') : '')); } catch (e) { }
    },
    otherCount: function () { // "Other countries" in the firm filter counts the firms of every country outside CO
      var self = this, o = $('#sup-country option[value="__other"]'); if (!o) return;
      o.textContent = 'Other countries (' + this.rows.filter(function (r) { return self.colOf(r.country) === 'Other'; }).length + ')';
    },
    /* three tabs over the firms: by segment (the ladder), by country, and the table */
    setTab: function (tab, quiet) {
      tab = tab === 'country' || tab === 'table' ? tab : 'segment';
      var was = this.tab;
      this.tab = tab;
      $$('.sup-tabs a').forEach(function (a) { if (a.getAttribute('data-tab') === tab) a.setAttribute('aria-current', 'true'); else a.removeAttribute('aria-current'); });
      if (!quiet) { this.savedTab = tab === 'table' ? 'table' : ''; try { localStorage.setItem('cp-sup-mode', tab === 'table' ? 'table' : 'ladder'); } catch (e) { } }
      if (this.built && was !== tab) { this.sync(); this.render(); }
      if (!quiet) this.url();
    },
    toStage: function () { if (this.tab !== 'segment') this.setTab('segment'); }, // the ribbons index the ladder by segment
    light: function (cc) { // the route's chosen country follows its column in the ribbons, where it has one (src/modules/supshares.js)
      this.atlasCC = cc || '';
      var S = window.CP_SUPSHARES; if (S) S.follow(S.column(this.atlasCC));
    },

    build: function () {
      this.built = true;
      var self = this, countries = {};
      try { var saved = localStorage.getItem('cp-sup-mode'); if (saved === 'table' || saved === 'detailed') this.savedTab = 'table'; } catch (e) { }
      this.groupStages();

      var sel = $('#sup-country'), other = 0;
      this.rows.forEach(function (r) { countries[r.country] = (countries[r.country] || 0) + 1; });
      Object.keys(countries).forEach(function (c) { if (self.CO.indexOf(c) < 0) other += countries[c]; });
      Object.keys(countries).sort(function (a, b) { return countries[b] - countries[a]; }).forEach(function (c) { var o = document.createElement('option'); o.value = c; o.textContent = cname(c) + ' (' + countries[c] + ')'; sel.appendChild(o); });
      var eu = this.rows.filter(function (r) { return self.EU27.indexOf(r.country) >= 0; }).length;
      if (eu) { var eo = document.createElement('option'); eo.value = '__eu'; eo.textContent = 'EU-27 members (' + eu + ')'; sel.appendChild(eo); }
      if (other) { var oo = document.createElement('option'); oo.value = '__other'; oo.textContent = 'Other countries (' + other + ')'; sel.appendChild(oo); }
      this.otherCount();
      sel.addEventListener('change', function () { self.setCountry(sel.value, false); });
      // the tabs change the list in place and keep the reader where they are; the address follows (url)
      $$('.sup-tabs a').forEach(function (a) { a.addEventListener('click', function (e) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); self.setTab(a.getAttribute('data-tab')); }); });

      $('#sup-chk').addEventListener('change', function (e) { self.chk = e.target.value; self.render(); });
      var supTimer; $('#sup-search').addEventListener('input', function (e) { var v = e.target.value; clearTimeout(supTimer); supTimer = setTimeout(function () { self.q = v.trim().toLowerCase(); self.render(); }, 120); });
      $('#sup-copy').addEventListener('click', function () { self.copy(); });
      var allStages = $('#sup-allstages'); if (allStages) allStages.addEventListener('click', function () { self.clearStage(); });
      $('#sup-table').addEventListener('click', function (e) { var b = e.target.closest('button[data-sort]'); if (b) self.sortBy(b.getAttribute('data-sort')); });
      $$('#sup-ladder, #sup-ladder-cc').forEach(function (l) { l.addEventListener('click', function (e) { var b = e.target.closest('.sup-name'); if (b) self.openName(b); }); });

      this.buildLadder();
      this.buildCountries();
      this.sync();
      this.render();
    },

    /* every stage carries its firms, its count by country and its dominant (Critical) names; the drawing reads only this */
    groupStages: function () {
      var self = this, by = {};
      this.rows.forEach(function (r, i) {
        r._ix = i; // where the row sits in the dataset, so a name button can find it again
        var s = by[r.category] || (by[r.category] = { name: r.category, rows: [], crit: [], by: {}, n: 0 });
        s.rows.push(r); s.n++;
        var c = self.colOf(r.country);
        s.by[c] = (s.by[c] || 0) + 1;
        if (r.chokepoint === 'Critical') s.crit.push(r.name);
      });
      var order = this.ORDER.filter(function (c) { return by[c]; }); // a category the data adds later lands at the end
      Object.keys(by).sort().forEach(function (c) { if (order.indexOf(c) < 0) order.push(c); });
      this.stages = order.map(function (c, i) { var s = by[c]; s.i = i; s.short = self.SHORT[c] || c; s.id = 'sup-rung-' + i; return s; });
    },
    clearStage: function () {
      this.stage = '';
      $$('.sup-rung[data-lit], .sup-lab[data-lit]').forEach(function (el) { el.removeAttribute('data-lit'); });
      this.render();
    },

    /* ---- filters ---- */
    setCountry: function (c, scroll, force) { // a country label toggles its country; force (a ribbon) sets it, as the ribbon's stage is set
      this.country = (force ? c : (c === this.country ? '' : c)) || '';
      this.sync(); this.render();
      if (scroll) { var t = $('#sup-reg'); if (t) t.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); }
    },
    /* a link from elsewhere (the Glossary's firm and country cards) sets the whole filter, so a search or stage left from an
       earlier visit cannot narrow it: Japan's card shows all of Japan's firms (correctness P1-2) */
    show: function (f) {
      f = f || {};
      if (!this.built) this.build();
      var q = String(f.q || ''), s = $('#sup-search'), k = $('#sup-chk');
      if (s) s.value = q;
      this.q = q.trim().toLowerCase();
      this.chk = f.chk || ''; if (k) k.value = this.chk;
      this.stage = f.stage || '';
      $$('.sup-rung[data-lit], .sup-lab[data-lit]').forEach(function (el) { el.removeAttribute('data-lit'); });
      this.country = f.country || '';
      this.sync(); this.render();
      if (q) this.reveal(q);
    },
    /* a filter that names one firm (a search result, a Glossary firm card) opens that firm on the list and brings it to the
       middle of the screen, with focus on its name: the filtered list alone left it 2,000 px down and shut (28 Oct 2026) */
    reveal: function (name) {
      var n = String(name).trim().toLowerCase(), r = this.rows.filter(function (x) { return String(x.name).toLowerCase() === n; })[0];
      if (!r) return;
      if (this.tab === 'table') return; // the table, filtered to the firm, has it at its head
      var w = $((this.tab === 'country' ? '#sup-ladder-cc' : '#sup-ladder') + ' .sup-nw[data-r="' + r._ix + '"]');
      if (!w || w.hidden) return;
      var btn = $('.sup-name', w);
      if (btn.getAttribute('aria-expanded') !== 'true') this.openName(btn);
      try { btn.focus({ preventScroll: true }); } catch (e) { }
      // the firm's segment (or country) at the top, under the masthead: its heading, the names and the opened firm below them
      var rung = w.closest('.sup-rung');
      var go = function () { var top = (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--masthead')) || 64) + 12; document.documentElement.style.scrollBehavior = 'auto'; window.scrollTo(0, Math.max(0, rung.getBoundingClientRect().top + window.pageYOffset - top)); document.documentElement.style.scrollBehavior = ''; };
      go(); setTimeout(go, 200); // again once the route has settled the page (Keys.land, the masthead)
    },
    sortBy: function (k) {
      if (this.sortKey === k) this.sortDir = -this.sortDir; else { this.sortKey = k; this.sortDir = 1; }
      var a = document.activeElement, inTable = !!(a && a.closest && a.closest('#sup-table'));
      this.render();
      // the table is drawn afresh, so the pressed header would take focus with it: give it to the new one (accessibility #12)
      var b = inTable ? $('#sup-table button[data-sort="' + k + '"]') : null; if (b) b.focus();
    },
    sync: function () { // every control and the lists show the same state
      var tab = this.tab;
      var sel = $('#sup-country'); if (sel) sel.value = this.country || '';
      $('#sup-ladder').hidden = tab !== 'segment';
      $('#sup-ladder-cc').hidden = tab !== 'country';
      $('#sup-wrap').hidden = tab !== 'table';
      var lh = $('#sup-ladder-h'); if (lh) { lh.hidden = tab === 'table'; lh.textContent = tab === 'country' ? 'Countries by number of firms, most first' : 'Segments from chip design to power'; }
      var key = $('#sup-key'); if (key) key.hidden = tab === 'table'; // the key names the colors of the names, so it goes with the lists
    },
    countryLabel: function () { return this.country === '__other' ? 'Other countries' : this.country === '__eu' ? 'EU-27 members' : cname(this.country); },
    filtering: function () { return !!this.stage || !!(this.country || this.chk || this.q); },
    inCountry: function (r) { // the firm filter's country test: one country, the EU-27 members, or every country outside CO
      if (this.country === '__other') return this.colOf(r.country) === 'Other';
      if (this.country === '__eu') return this.EU27.indexOf(r.country) >= 0;
      return !this.country || r.country === this.country;
    },
    match: function (r) {
      if (this.stage && r.category !== this.stage) return false; // a stage picked on the pipeline filters the list and the export
      if (!this.inCountry(r)) return false;
      if (this.chk && r.chokepoint !== this.chk) return false;
      // a parent's name and a firm folded into this one (data/suppliers.json "folded": Ansys into Synopsys, ZT Systems into AMD) find it too
      if (this.q) { var hay = [r.name, r.nativeName, r.city, r.ticker, r.role, r.subcategory, cname(r.country), (r.parent || {}).name, (r.folded || []).join(' ')].join(' ').toLowerCase(); if (hay.indexOf(this.q) < 0) return false; }
      return true;
    },
    filtered: function () {
      var self = this, CHK = this.RANK;
      var out = this.rows.filter(function (r) { return self.match(r); });
      var k = this.sortKey, d = this.sortDir;
      out.sort(function (a, b) {
        var va = k === 'chokepoint' ? CHK[a.chokepoint] : (k === 'country' ? cname(a.country) : a[k]);
        var vb = k === 'chokepoint' ? CHK[b.chokepoint] : (k === 'country' ? cname(b.country) : b[k]);
        if (va == null) return 1; if (vb == null) return -1;
        if (typeof va === 'number') return (va - vb) * d;
        return String(va).localeCompare(String(vb)) * d;
      });
      return out;
    },
    render: function () {
      var rows = this.filtered();
      $('#sup-count').textContent = (rows.length === this.rows.length ? rows.length + ' suppliers' : rows.length + ' of ' + this.rows.length + ' suppliers') +
        (this.stage ? ' · ' + this.stage : '') + (this.country ? ' · ' + this.countryLabel() : '') + (this.chk ? ' · ' + this.pos(this.chk) : '') +
        (this.q ? ' · matching “' + this.q + '”' : ''); // the search narrows the list too, so the line names it
      // a polite status, so the new count is read out; set after the first count, so arriving on the page says nothing (accessibility #5)
      var cnt = $('#sup-count'); if (cnt && !cnt.hasAttribute('role')) setTimeout(function () { cnt.setAttribute('role', 'status'); }, 0);
      var allBtn = $('#sup-allstages'); if (allBtn) allBtn.hidden = !this.stage;
      if (this.tab === 'table') this.renderTable(rows); else this.applyFilter();
    },

    /* ---- the ladder: the segments in the list's own order, from design to power (owner, 25 Oct), every firm named ---- */
    ladderOrder: function () {
      return this.stages.slice().sort(function (a, b) { return a.i - b.i; });
    },
    buildLadder: function () {
      var self = this, html = '';
      this.ladderOrder().forEach(function (s, r) {
        var names = s.rows.slice().sort(function (a, b) {
          return (self.RANK[a.chokepoint] - self.RANK[b.chokepoint]) || String(a.name).localeCompare(String(b.name));
        }).map(function (f) {
          return '<span class="sup-nw" data-r="' + f._ix + '"><button type="button" class="sup-name lv-' + esc(f.chokepoint || 'Important') +
            '" aria-expanded="false" aria-controls="' + s.id + '-p">' + esc(f.name) + '<i class="sup-cc">' + esc(self.ccTag(f)) + '</i>' +
            (f.chokepoint === 'Critical' || f.chokepoint === 'Diversified' ? '<span class="sr-only">, ' + esc(self.pos(f.chokepoint)) + '</span>' : '') + // the name's color, said aloud
            '</button></span>'; // the list stays names only: a firm's revenue and its China share open with the firm (detail, below)
        }).join(' '); // the lines break at these spaces, so a name never leaves its comma at the start of the next line
        // the numeral is the segment's number of firms
        html += '<section class="sup-rung" id="' + s.id + '" data-i="' + s.i + '" data-crit="' + s.crit.length + '" aria-labelledby="' + s.id + '-h">' +
          '<span class="sup-rank" aria-hidden="true" data-unit="' + (s.n === 1 ? 'firm' : 'firms') + '">' + s.n + '</span>' +
          '<div class="sup-rung-head"><h3 class="sup-rung-name" id="' + s.id + '-h">' + esc(s.name) + '</h3>' +
          '<p class="sup-rung-n">' + self.rungCount(s.n, s.crit.length) + '</p></div>' +
          '<p class="sup-names">' + names + '</p>' +
          '<div class="sup-panel" id="' + s.id + '-p"><div class="sup-panel-in"></div></div></section>';
      });
      $('#sup-ladder').innerHTML = html;
    },
    /* ---- by country: every country on the list, the most firms first, each firm with its segment ---- */
    buildCountries: function () {
      var self = this, by = {}, html = '', seg = {};
      this.stages.forEach(function (s) { seg[s.name] = s.i; });
      this.rows.forEach(function (r) { (by[r.country] = by[r.country] || []).push(r); });
      Object.keys(by).map(function (cc) { return { cc: cc, rows: by[cc], crit: by[cc].filter(function (r) { return r.chokepoint === 'Critical'; }).length }; })
        .sort(function (a, b) { return (b.rows.length - a.rows.length) || (b.crit - a.crit) || cname(a.cc).localeCompare(cname(b.cc)); })
        .forEach(function (c) {
          var id = 'sup-cc-' + c.cc.toLowerCase();
          var names = c.rows.slice().sort(function (a, b) {
            return (self.RANK[a.chokepoint] - self.RANK[b.chokepoint]) || ((seg[a.category] || 0) - (seg[b.category] || 0)) || String(a.name).localeCompare(String(b.name));
          }).map(function (f) {
            return '<span class="sup-nw" data-r="' + f._ix + '"><button type="button" class="sup-name lv-' + esc(f.chokepoint || 'Important') +
              '" aria-expanded="false" aria-controls="' + id + '-p">' + esc(f.name) + '<i class="sup-cc">' + esc(self.SHORT[f.category] || f.category) + '</i>' +
              (f.chokepoint === 'Critical' || f.chokepoint === 'Diversified' ? '<span class="sr-only">, ' + esc(self.pos(f.chokepoint)) + '</span>' : '') + '</button></span>';
          }).join(' ');
          html += '<section class="sup-rung" id="' + id + '" data-crit="' + c.crit + '" aria-labelledby="' + id + '-h">' +
            '<span class="sup-rank" aria-hidden="true" data-unit="' + (c.rows.length === 1 ? 'firm' : 'firms') + '">' + c.rows.length + '</span>' +
            '<div class="sup-rung-head"><h3 class="sup-rung-name" id="' + id + '-h">' + esc(cname(c.cc)) + '</h3>' +
            '<p class="sup-rung-n">' + self.rungCount(c.rows.length, c.crit) + '</p></div>' +
            '<p class="sup-names">' + names + '</p>' +
            '<div class="sup-panel" id="' + id + '-p"><div class="sup-panel-in"></div></div></section>';
        });
      $('#sup-ladder-cc').innerHTML = html;
    },
    // beside a segment's or a country's name: its dominant firms, one red wine mark each (the numeral already shows the number of firms; a screen reader hears it here)
    rungCount: function (n, crit) {
      return '<span class="sr-only">' + n + ' firms. </span>' + (crit ? '<span class="sup-crit-n"><span class="sup-crit-sq" aria-hidden="true">' + new Array(crit + 1).join('<i></i>') + '</span>' + crit + ' ' + esc(this.pos('Critical').toLowerCase()) + '</span>' : '');
    },
    applyFilter: function () { // the rungs never move; the filters only hide names and change the count
      var self = this, on = this.filtering();
      $$(this.tab === 'country' ? '#sup-ladder-cc .sup-rung' : '#sup-ladder .sup-rung').forEach(function (rung) {
        var items = $$('.sup-nw', rung), hits = 0, last = null;
        items.forEach(function (w) {
          var ok = self.match(self.rows[+w.getAttribute('data-r')]);
          w.hidden = !ok; w.classList.remove('is-last');
          if (ok) { hits++; last = w; }
        });
        if (last) last.classList.add('is-last');
        var crit = +rung.getAttribute('data-crit');
        var cn = $('.sup-rung-n', rung); if (on) cn.textContent = hits + ' of ' + items.length + ' firms'; else cn.innerHTML = self.rungCount(items.length, crit);
        rung.setAttribute('data-empty', hits ? '0' : '1');
        var open = $('.sup-name[aria-expanded="true"]', rung);
        if (open && (!hits || open.parentNode.hidden)) self.closePanel(rung);
      });
    },
    openName: function (btn) {
      var rung = btn.closest('.sup-rung'), panel = $('.sup-panel', rung);
      var was = btn.getAttribute('aria-expanded') === 'true';
      this.closePanel(rung);
      if (was) return;                                                   // one panel a rung: clicking the open name shuts it
      $('.sup-panel-in', panel).innerHTML = this.detail(this.rows[+btn.parentNode.getAttribute('data-r')]);
      btn.setAttribute('aria-expanded', 'true');
      panel.setAttribute('data-open', '1');
      this.segLink(rung, true);
    },
    closePanel: function (rung) {
      var p = $('.sup-panel', rung); if (p) p.removeAttribute('data-open');
      $$('.sup-name[aria-expanded="true"]', rung).forEach(function (b) { b.setAttribute('aria-expanded', 'false'); });
      this.segLink(rung, false);
    },
    /* the way back from a firm's card (owner, 30 Nov 2026): while a card is open, the name of its segment, which stands beside
       it, links to the chapter of that stage. At rest the name is plain. Two segments serve several stages and have no one
       chapter, so they stay plain: Equipment subsystems and components, and Optics and photonics. By country the name
       beside the card is the country, which has no chapter */
    SEG_CHAPTER: {
      'Design and EDA': 'design-and-eda', 'IP and architecture': 'design-and-eda', 'AI accelerator vendors': 'design-and-eda',
      'Silicon and wafers': 'silicon-and-wafers', 'Photoresist and materials': 'chemicals-gases-and-photoresist', 'Chemicals and gases': 'chemicals-gases-and-photoresist',
      'Lithography': 'lithography', 'Photomasks': 'photomasks-and-pellicles', 'Metrology and inspection': 'metrology-and-inspection',
      'Deposition and etch': 'deposition-and-etch', 'Foundry': 'foundries-and-fabs', 'Memory': 'memory-and-hbm',
      'Advanced packaging and OSAT': 'advanced-packaging', 'Substrates and PCBs': 'substrates-and-pcbs', 'Test': 'test-and-assembly',
      'Interconnect and networking': 'systems-and-networking', 'Systems and servers': 'systems-and-networking', 'Power and cooling': 'data-centers-and-power'
    },
    segLink: function (rung, on) {
      var h = rung && rung.closest('#sup-ladder') ? $('.sup-rung-name', rung) : null; if (!h) return;
      var name = h.textContent, to = this.SEG_CHAPTER[name], a = $('a', h);
      if (on && to && !a) h.innerHTML = '<a href="' + safeUrl(addr('#' + to)) + '">' + esc(name) + '</a>';
      else if (!on && a) h.textContent = name;
    },
    detail: function (r) {
      if (!r) return '';
      var facts = [];
      if (this.domLine(r)) facts.push(['Dominant in', this.domHTML(r)]);
      if (r.shareNote) facts.push(['Share', esc(r.shareNote)]);
      if (r.founded) facts.push(['Founded', esc(r.founded)]);
      if (r.ownership) facts.push(['Ownership', esc(r.ownership)]);
      if (r.revenueShown) facts.push(['Revenue', this.revenueHTML(r.revenueShown)]);
      else if (r.revenueUSDb != null) { // a firm with no filed revenue yet keeps its earlier dollar figure (build/build.js names them)
        var v = (r.revenueUSDb >= 10 ? r.revenueUSDb.toFixed(1) : r.revenueUSDb.toFixed(2)).replace(/0+$/, '').replace(/\.$/, '');
        facts.push(['Revenue', '$' + v + 'B' + (r.revenueYear ? ' (' + esc(r.revenueYear) + ')' : '')]);
      }
      // right under the revenue, the share of it that came from China, from the China revenue panel (for a division, its
      // parent's share, and the label says so), linked to the firm's chart of every year
      if (r.china) facts.push(['From China', '<a href="' + safeUrl(r.china.href) + '">' + esc(String(r.china.label).replace(/^China /, '')) +
        '<span class="sr-only">. Opens the chart of every year</span> <span aria-hidden="true">→</span></a>' + this.exMini(r.china.href)]);
      var pl = this.parentLine(r), tag = [r.subcategory, cname(r.country) + (r.city ? ', ' + r.city : '') + (pl ? ', ' + pl : ''), /^private$/i.test(r.ticker || '') ? '' : r.ticker].filter(Boolean).join(' · ');
      return '<div class="sup-detail-body">' +
        '<p class="sup-detail-h">' + esc(r.name) + (r.chokepoint ? ' ' + this.pill(r.chokepoint) : '') +
        (tag ? '<em>' + esc(tag) + '</em>' : '') + '</p>' +
        (r.role ? '<p class="sup-role">' + esc(r.role) + '</p>' : '') +
        (facts.length ? '<dl class="sup-facts">' + facts.map(function (f) { return '<dt>' + f[0] + '</dt><dd>' + f[1] + '</dd>'; }).join('') + '</dl>' : '') +
        (r.source ? '<a class="sup-src" href="' + safeUrl(r.source) + '" target="_blank" rel="noopener" aria-label="Source for ' + esc(r.name) + '">Source</a>' : '') + this.moreSrc(r, 'sup-src') + '</div>';
    },
    // the firm's China revenue chart, small, under its From China line: a copy of its panel on Export Controls (#ex-<slug>, written by
    // build/build.js and already in the page), its links unwrapped and hidden from screen readers, since the line beside it says the
    // figure. A firm with no panel gets nothing. The Index firm card (src/modules/lookup.js) uses it too
    exMini: function (href) {
      var m = /\/exposure\/([a-z0-9-]+)/.exec(String(href || '')), fig = m && document.getElementById('ex-' + m[1]), svg = fig && fig.querySelector('svg');
      if (!svg) return '';
      var c = svg.cloneNode(true);
      $$('a', c).forEach(function (a) { while (a.firstChild) a.parentNode.insertBefore(a.firstChild, a); a.parentNode.removeChild(a); });
      c.removeAttribute('role'); c.removeAttribute('aria-label'); c.setAttribute('focusable', 'false');
      return '<span class="sup-ex-mini ex-panel" aria-hidden="true">' + c.outerHTML + '</span>';
    },
    // a firm's revenue as its filing prints it, linked to the filing, then the fiscal year by the month it ends, then, for a firm
    // that does not file in dollars, about how much in dollars: "¥2,443,533 million (year to March 2026), about $16.2 billion".
    // build/build.js writes every piece (revenueShown); the Index card (src/modules/lookup.js) prints it with this too
    revenueHTML: function (s) {
      if (!s || !s.filed) return '';
      return (s.href ? '<a class="rev-filed" href="' + safeUrl(s.href) + '" target="_blank" rel="noopener">' + esc(s.filed) + '<span class="sr-only">, opens the filing</span></a>' : '<span class="rev-filed">' + esc(s.filed) + '</span>') +
        (s.year ? ' (' + (s.group ? 'group revenue, ' : '') + esc(s.year) + ')' : '') + (s.about ? ', <span class="rev-usd">' + esc(s.about) + '</span>' : '');
    },

    /* ---- detailed table: every field, as before ---- */
    renderTable: function (rows) {
      var self = this;
      // aria-sort belongs on the column header, not on the button inside it (accessibility #12)
      var th = function (k, label) { return '<th' + (self.sortKey === k ? ' aria-sort="' + (self.sortDir > 0 ? 'ascending' : 'descending') + '"' : '') + '><button type="button" data-sort="' + k + '">' + label + '</button></th>'; };
      var html = '<thead><tr>' + th('name', 'Supplier') + th('category', 'Segment') + th('country', 'Country') + th('founded', 'Founded') + th('chokepoint', 'Market position') + '<th>What they make</th></tr></thead><tbody>';
      rows.forEach(function (r) {
        html += '<tr><td class="name"><b>' + esc(r.name) + '</b><span>' + esc([r.nativeName, self.tickerLine(r)].filter(Boolean).join(' · ')) + '</span>' +
          (r.china ? '<a class="sup-ex-a" href="' + safeUrl(r.china.href) + '">' + esc(r.china.label) + '</a>' : '') + '</td>' +
          '<td>' + esc(r.category) + (r.subcategory ? '<br><span class="cc" style="color:var(--muted)">' + esc(r.subcategory) + '</span>' : '') + '</td>' +
          '<td><span class="cc">' + esc(self.ccTag(r)) + '</span> ' + esc(r.city || '') + '</td>' +
          '<td class="num">' + (r.founded || '—') + '</td>' +
          '<td>' + self.pill(r.chokepoint) + (self.domLine(r) ? '<br><span class="cc sup-dom">Dominant in: ' + self.domHTML(r) + '</span>' : '') + (r.shareNote ? '<br><span class="cc" style="color:var(--muted)">' + esc(r.shareNote) + '</span>' : '') + '</td>' +
          '<td class="role">' + esc(r.role || '') + (r.source ? ' <a href="' + safeUrl(r.source) + '" target="_blank" rel="noopener" class="cc" aria-label="Source for ' + esc(r.name) + '">Source</a>' : '') + self.moreSrc(r, 'cc') + '</td></tr>';
      });
      $('#sup-table').innerHTML = html + '</tbody>';
    },
    copy: function () {
      var rows = this.filtered(), cols = ['name', 'nativeName', 'category', 'subcategory', 'country', 'city', 'founded', 'ticker', 'ownership', 'parent', 'parentCountry', 'marketPosition', 'dominantIn', 'dominantInSource', 'shareNote', 'role', 'revenueUSDb', 'revenueYear', 'source',
        'revenueAmount', 'revenueUnit', 'revenueCurrency', 'revenueFiscalYear', 'revenueFyEnd', 'revenueSource', 'revenueUSD', 'revenueUSDBasis'];
      // the filed revenue after the earlier columns: the amount as filed (without commas, so a spreadsheet reads it as a number) and the
      // revenue object's own fields, then the dollar figure build/build.js converted and the rates it used
      var REV = { revenueUnit: 'unit', revenueCurrency: 'currency', revenueFiscalYear: 'fiscalYear', revenueFyEnd: 'fyEnd', revenueSource: 'source' };
      // the market position in the reader's word (the data's own value is "chokepoint")
      // a firm's parent, by name and home (data/suppliers.json "parent")
      var self = this, val = function (r, c) { return c === 'marketPosition' ? (r.chokepoint ? self.pos(r.chokepoint) : '') : c === 'parent' ? (r.parent || {}).name : c === 'parentCountry' ? (r.parent || {}).country : c === 'dominantIn' ? self.domLine(r) : c === 'dominantInSource' ? (self.domLine(r) ? r.dominantIn.source : '') : c === 'revenueAmount' ? (r.revenueShown || {}).amount : REV[c] ? (r.revenue || {})[REV[c]] : r[c]; };
      var q = function (v) { if (v == null) return ''; if (Array.isArray(v)) v = v.join('; '); return String(v).replace(/[\t\n\r]+/g, ' '); }; // tab-separated: a spreadsheet splits it on paste
      var csv = cols.join('\t') + '\n' + rows.map(function (r) { return cols.map(function (c) { return q(val(r, c)); }).join('\t'); }).join('\n');
      var btn = $('#sup-copy');
      var done = function (ok) { btn.textContent = ok ? 'Copied ' + rows.length + ' rows' : 'Copy failed'; setTimeout(function () { btn.textContent = 'Copy table'; }, 2200); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(csv).then(function () { done(true); }, function () { done(false); });
      else done(false);
    }
  };

  /* ---------------- export controls: the board of flows, the scrubber and the chronology ----------------
     Each flow is a thing that moves across the chokepoint, and its state on any date is the last state
     that took effect on or before that date. Every date the board sorts or compares on is the effective
     date; the announcement date is printed beside it and never orders anything. The scrubber (By subject)
     and the scroll (By date) both do one thing — move the as-of date — and the board re-reads itself. */
  var Geo = {
    built: false, cat: null,
    tl: [], visible: null, items: [], full: false, /* visible stays null until the first render so the export bar falls back to the whole set */ at: -1, tickQ: false,
    mode: 'date', flows: null, byId: {}, evs: {}, asOf: null, now: null, years: [], yearN: {}, keys: {}, headW: 0,
    /* the five kinds of move; the colors are the .timeline .cat classes */
    CATS: [
      { name: 'US export control', label: 'US rules', short: 'US', cls: '' },
      { name: 'China', label: 'China', short: 'CN', cls: 'cn' },
      { name: 'Other governments', label: 'Other governments', short: 'Other', cls: 'ally' }, // every government but the US and China: Japan and Korea's measures on each other as well as controls on China
      { name: 'Industrial policy', label: 'Policy', short: 'Pol', cls: 'policy' },
      { name: 'Corporate', label: 'Firms', short: 'Firm', cls: 'corp' }
    ],
    /* the license outcome a flow stands in, and the word the pill carries, from open to closed. Restricted is a
       government limiting sales to some buyers or uses without banning them outright. A presumption of approval is a license
       that will normally be granted. A license required by letter is a requirement BIS set in a letter to one company, under a
       section that sets the review policy, 744.21 or 744.23 (24 Nov 2026, qa/builds-nov/ux/REPORT.md items 3 to 6, and the
       expert review's F2).
       Policy is the off-ramp for money and tariffs, which gate nothing. */
    STATE: { open: 'No license', restricted: 'Restricted', approval: 'Presumption of approval', 'case': 'Case by case', letter: 'License required by letter', denial: 'Presumption of denial', prohibited: 'Prohibited', policy: 'Policy' },
    /* the outcomes from the most closed down, the order a year's tally reads in */
    SEVERITY: ['prohibited', 'denial', 'letter', 'case', 'approval', 'restricted', 'policy'],
    /* the board's first schema had five states that did not map to outcomes: a license and a listing are
       one fact, and "shut" covered both a presumption of denial and a ban. Old data still reads. */
    OLD_STATE: { license: 'denial', shut: 'prohibited' },
    /* the instrument behind a move, in a word */
    INSTRUMENT: {
      rule: 'Rule', 'entity-listing': 'Listing', 'denial-order': 'Denial order', 'licence-policy': 'License policy',
      'licence-exception': 'Exception', enforcement: 'Enforcement', countermeasure: 'Countermeasure',
      'trade-remedy': 'Trade remedy', order: 'Order',
      'investment-screening': 'Screening', 'industrial-policy': 'Policy', corporate: 'Corporate', pending: 'Pending'
    },
    MODE_KEY: 'cp-cf-mode',
    NUMWORD: ['no', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten', 'Eleven', 'Twelve'],
    numWord: function (n) { return this.NUMWORD[n] || String(n); },
    /* an unknown status reads as open rather than breaking the row */
    norm: function (s) { var k = String(s || 'open'); if (this.OLD_STATE[k]) k = this.OLD_STATE[k]; return this.STATE[k] ? k : 'open'; },
    word: function (s) { return this.STATE[this.norm(s)]; },
    instWord: function (v) {
      var k = String(v || '');
      if (!k) return '';
      if (this.INSTRUMENT[k]) return this.INSTRUMENT[k];
      k = k.replace(/-/g, ' '); // an instrument the data invents still reads
      return k.charAt(0).toUpperCase() + k.slice(1);
    },
    /* "89 FR 96790 · 15 CFR 742.6(b)(10)" from whatever half of it the data holds */
    citeText: function (c) {
      if (!c) return '';
      return [c.fr, c.cfr].filter(function (x) { return x; }).join(' · ');
    },
    /* what the citation line reads. A URL with no citation text falls back to the document's host, so
       the link is not lost; a cite the data has not written at all reads as nothing. */
    citeLabel: function (c) {
      var t = this.citeText(c);
      if (t) return t;
      var u = c && c.url ? safeUrl(c.url) : '';
      return u && u !== '#' ? String(c.url).replace(/^https?:\/\//, '').split('/')[0] : '';
    },
    citeHTML: function (c, cls) {
      var t = this.citeLabel(c);
      if (!t) return '';
      var u = c && c.url ? safeUrl(c.url) : '';
      return u && u !== '#'
        ? '<a class="' + cls + '" href="' + u + '" target="_blank" rel="noopener">' + esc(t) + '</a>'
        : '<span class="' + cls + '">' + esc(t) + '</span>';
    },
    lane: function (c) {
      c = c || '';
      return /China/i.test(c) ? 1 : /Other governments|Allied/i.test(c) ? 2 : /Industrial/i.test(c) ? 3 : /Corporate/i.test(c) ? 4 : 0;
    },
    build: function () {
      this.built = true;
      var mx = DATA.matrix || [], pref = ['US', 'TW', 'KR', 'JP', 'NL', 'CN', 'DE', 'GB', 'IL', 'CH', 'AT', 'SG', 'MY', 'EU-other', 'Other'];
      var present = {}; mx.forEach(function (s) { Object.keys(s.shares || {}).forEach(function (k) { if ((s.shares || {})[k] > 0) present[k] = 1; }); });
      var cols = pref.filter(function (c) { return present[c]; }).concat(Object.keys(present).filter(function (c) { return pref.indexOf(c) < 0; }));
      var used = cols;
      var html = '<thead><tr><th>Segment</th>' + used.map(function (c) { return '<th title="' + esc(cname(c)) + '">' + esc(c) + '</th>'; }).join('') + '</tr></thead><tbody>';
      mx.forEach(function (s) {
        var max = 0; used.forEach(function (c) { max = Math.max(max, (s.shares || {})[c] || 0); });
        html += '<tr title="' + esc((s.note || '') + (s.source ? ' Source: ' + s.source : '')) + '"><td>' + esc(s.segment) + '<small>' + esc((s.metric || '') + (s.year ? ' · ' + s.year : '')) + (s.aiCritical ? ' · AI-critical' : '') + '</small></td>' +
          used.map(function (c) { var v = (s.shares || {})[c] || 0; return '<td><span class="cell' + (v ? '' : ' zero') + '" style="--v:' + Math.round(Math.min(100, v) * 0.85) + '"' + (v === max && v > 0 ? ' data-hi="1"' : '') + '>' + (v ? Math.round(v) + '%' : '·') + '</span></td>'; }).join('') + '</tr>';
      });
      if ($('#matrix')) $('#matrix').innerHTML = html + '</tbody>';
      if ($('#matrix-note')) $('#matrix-note').innerHTML = mx.length ? 'Each segment shows what is measured and in which year. ' + (DATA.matrixNotesHtml ? '' : '') + 'Every figure links to its filing or report; hover a footnote for the document.' : 'The matrix has no data to show.';
      // timeline
      var tl = (DATA.timeline || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
      var cats = {}; tl.forEach(function (e) { cats[e.category] = (cats[e.category] || 0) + 1; });
      var self = this, chips = $('#tl-filters'), order = this.CATS.map(function (c) { return c.name; });
      this.tl = tl;
      var names = Object.keys(cats).sort(function (a, b) { var ia = order.indexOf(a), ib = order.indexOf(b); return (ia < 0 ? 99 : ia) - (ib < 0 ? 99 : ib); });
      chips.innerHTML = names.map(function (c) { return '<button type="button" class="tl-chip ' + self.CATS[self.lane(c)].cls + '" data-cat="' + esc(c) + '" aria-pressed="false">' + esc(c) + '<b>' + cats[c] + '</b></button>'; }).join('');
      chips.addEventListener('click', function (e) { var b = e.target.closest('button'); if (!b) return; var c = b.getAttribute('data-cat'); self.cat = self.cat === c ? null : c; $$('button', chips).forEach(function (x) { x.setAttribute('aria-pressed', x.getAttribute('data-cat') === self.cat ? 'true' : 'false'); }); self.renderTimeline();
        var shown = (self.visible || []).length; self.say(self.cat ? shown + ' of ' + tl.length + ' events shown: ' + self.cat + '.' : 'All ' + tl.length + ' events shown.'); });
      // one polite status for the page: the board's date when a reader moves it, and the events a filter leaves (accessibility #5)
      var cfHost = $('#cf'); if (cfHost && !$('#cf-status')) cfHost.insertAdjacentHTML('beforeend', '<p class="sr-only" id="cf-status" role="status"></p>');
      var all = $('#tl-all'); if (all) all.addEventListener('click', function () { self.setFull(!self.full); });
      var list = $('#timeline');
      list.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('.tl-link') : null;
        if (a) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); self.copyLink(a); return; } // a modified click opens the entry in a new tab
        var b = e.target.closest ? e.target.closest('button.tl-more') : null; if (b) self.setOpen(b, b.getAttribute('aria-expanded') !== 'true');
      });
      // the flows; without them the page is the chronology it has always been
      this.flows = this.loadFlows();
      tl.forEach(function (e, i) { if (!e.id) e.id = 'tl' + i; });
      // Now is the reader's own today, or the last entry's date if the chronology runs past it, so a stay reads as lapsed from
      // the day after it ends (9 and 10 Nov 2026), not from the next entry the data adds (correctness P1-3)
      var today = localISO(), lastDay = tl.length ? String(tl[tl.length - 1].date || '') : '';
      this.lastDay = lastDay;
      this.now = lastDay > today ? lastDay : today;
      this.asOf = this.now;
      // the day the board's data was last checked against its sources (control-flows.json "checked"; else the newest entry).
      // Past it the board takes nothing on its date alone: a stay whose end has come reads "extension not confirmed", and a
      // state dated after it reads as due, until the data confirms either (final QA B3, 28 Oct 2026)
      var ck = DATA.flows && DATA.flows.checked;
      this.checked = /^\d{4}-\d{2}-\d{2}$/.test(String(ck || '')) ? String(ck) : (lastDay || today);
      var y0 = 2018, y1 = parseInt(this.now.slice(0, 4), 10);
      for (var y = y0; y <= y1; y++) { this.years.push(y); this.yearN[y] = 0; }
      tl.forEach(function (e) { var yy = parseInt(String(e.date).slice(0, 4), 10); if (self.yearN[yy] != null) self.yearN[yy]++; });
      if (this.flows) {
        this.flows.forEach(function (f) { self.byId[f.id] = f; self.evs[f.id] = self.eventsFor(f); });
        this.wireBoard();
        this.renderScrub();
        this.renderBoard();
        var side = $('#cf-side'); if (side) side.hidden = false;
        var sw = $('#cf-modes');
        if (sw) {
          sw.hidden = false;
          sw.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.cf-mode') : null; if (b) self.setMode(b.getAttribute('data-mode'), true); });
        }
      } else {
      }
      window.addEventListener('scroll', function () { if (Router.current === 'controls') self.spy(); }, { passive: true });
      // (a new width can show or hide the board and the strip's last words, so the codes' first places are found again)
      window.addEventListener('resize', function () { clearTimeout(self.rz); self.rz = setTimeout(function () { self.headW = 0; self.sync(); if (window.innerWidth !== self.termsW) { self.termsW = window.innerWidth; self.terms(); } }, 160); }, { passive: true });
      this.renderTimeline();
      this.setMode(this.flows ? (this.readMode() || 'date') : 'date');
    },
    /* ---- the flows and their states ---- */
    rawFlows: function () { // the file may be a bare array or { flows: [...] }; either reads
      var raw = DATA.flows;
      if (raw && Object.prototype.toString.call(raw) === '[object Array]') return raw;
      if (raw && raw.flows && raw.flows.length) return raw.flows;
      return null;
    },
    loadFlows: function () {
      var list = this.rawFlows();
      if (!list || !list.length) return null;
      list = list.slice().filter(function (f) { return f && f.id; }).sort(function (a, b) { return (a.order == null ? 99 : a.order) - (b.order == null ? 99 : b.order); });
      list.forEach(function (f) { f.states = Geo.sortStates(f.states); });
      return list.length ? list : null;
    },
    /* states run on their effective date, never on the day the rule was announced */
    sortStates: function (st) {
      return (st || []).slice().sort(function (a, b) { return String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0; });
    },
    /* the state of a flow as of a date: the last state that took effect on or before it, else the flow's
       initial state. Only what the data has confirmed counts: past the day the data was checked (this.checked), a
       state dated later is shown as due and not applied, and a stay whose end date has come keeps its tag with
       "extension not confirmed" added, never shown as ended. A stay names what it suspends ("suspends"); the pill keeps the policy
       in force meanwhile, and "resumes" is the outcome that returns once the data confirms the stay is over. A stay
       with no "suspends" holds up the state's own outcome, and its pill is drawn back. */
    stateAt: function (f, date) {
      var st = f.states || [], out = null, due = null, s, k, ck = this.checkedOn() || date;
      var upTo = String(date) > String(ck) ? ck : date; // the data speaks for each day up to its check, and no further
      for (var i = 0; i < st.length; i++) {
        if (!st[i] || !st[i].date) continue;
        if (st[i].date <= upTo) out = st[i];
        else if (st[i].date <= date && !due) due = st[i];
      }
      s = out || (f.initial && typeof f.initial === 'object' ? f.initial : null);
      var pending = due ? { date: due.date, label: due.label || '' } : null;
      if (!s) {
        k = this.norm(typeof f.initial === 'string' ? f.initial : 'open');
        return { status: k, label: this.STATE[k], date: null, announced: null, published: null, effective: null, compliance: null, suspendedUntil: null, suspends: '', suspended: false, unconfirmed: false, also: null, scope: '', pending: pending, cite: null, event: null };
      }
      var until = s.suspendedUntil ? String(s.suspendedUntil) : null;
      var holds = !!until && until >= String(date); // the stay runs to the end of its last day
      var unconfirmed = !!until && !holds && until >= String(ck); // ended after the data was checked: not taken as ended
      var lapsed = !!until && !holds && !unconfirmed;
      k = this.norm(lapsed && s.resumes ? s.resumes : s.status);
      return {
        status: k,
        label: s.label || this.STATE[k],
        date: out ? out.date : (s.date || null),
        announced: s.announced || null, // missing: the effective date stands for both
        published: s.published || null, // the Federal Register's publication day, when that is the second date
        effective: s.effective || null, // the day the rule took effect, when the state is dated by its later compliance date
        compliance: s.compliance || null, // the day compliance was due, when it came after the state's date
        suspendedUntil: until,
        suspends: s.suspends || '',
        suspended: holds || unconfirmed,
        unconfirmed: unconfirmed,
        also: this.alsoOf(s), // the other review policies in the same state, each with whom it covers, or null
        scope: s.for || '',
        pending: pending,
        cite: s.cite || null, // missing: nothing is printed
        event: s.event || null
      };
    },
    /* a state's other review policies: "also" is one { status, for } or a list of them (the tools row has three policies at once) */
    alsoOf: function (s) {
      var self = this, raw = s && s.also, list = Object.prototype.toString.call(raw) === '[object Array]' ? raw : (raw ? [raw] : []);
      list = list.filter(function (a) { return a && a.status; }).map(function (a) { return { status: self.norm(a.status), scope: a.for || '' }; });
      return list.length ? list : null;
    },
    keyOf: function (s) {
      return s.status + '|' + s.label + '|' + (s.date || '') + '|' + (s.announced || '') + '|' + (s.published || '') + '|' + (s.effective || '') + '|' + (s.compliance || '') +
        '|' + (s.suspended ? s.suspendedUntil + (s.unconfirmed ? '?' : '') : '') + '|' + (s.also ? s.also.map(function (a) { return a.status + a.scope; }).join(',') : '') +
        '|' + (s.pending ? s.pending.date : '') + '|' + this.citeText(s.cite) + '|' + ((s.cite && s.cite.url) || '');
    },
    checkedOn: function () { // works before the board is built, for the export bar at boot
      if (this.checked) return this.checked;
      var ck = DATA.flows && DATA.flows.checked;
      return /^\d{4}-\d{2}-\d{2}$/.test(String(ck || '')) ? String(ck) : '';
    },
    /* the tag beside a stayed state: the measure on hold and until when. Once that day has passed without the data
       confirming what followed, the tag still names the stay and its last day and adds that no extension is confirmed.
       The end date is the stay's, never the measure's: "Ban suspended until 27 Jan 2027, extension not confirmed"
       (28 Nov 2026: the old words, "Ban due to end", said the ban was ending when its suspension was) */
    stayText: function (s) {
      if (!s || !s.suspended || !s.suspendedUntil) return '';
      var d = this.fmtDate(s.suspendedUntil), what = s.suspends || '';
      return (what ? what + ' suspended' : 'Suspended') + ' until ' + d + (s.unconfirmed ? ', extension not confirmed' : '');
    },
    /* the moves that touched a flow: the events that name it, or the events its own states name */
    eventsFor: function (f) {
      var out = [], want = {};
      (this.tl || []).forEach(function (e) { if ((e.flows || []).indexOf(f.id) >= 0) out.push(e); });
      if (out.length) return out;
      (f.states || []).forEach(function (s) { if (s.event) want[s.event] = 1; });
      (this.tl || []).forEach(function (e) { if (e.id && want[e.id]) out.push(e); });
      return out;
    },
    nMoves: function (f) { var n = (this.evs[f.id] || []).length; return n || (f.states || []).length; },
    /* "29 Sep 2025": day first, with one set of month abbreviations (the browser's en-GB "Sept" and en-US "Sep" disagreed),
       as the static /export-controls/ page prints them (build/modules/reference-pages.js shortDate) */
    MON: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'],
    fmtDate: function (iso, noYear) {
      var m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || ''));
      return m && +m[2] >= 1 && +m[2] <= 12 ? +m[3] + ' ' + this.MON[+m[2] - 1] + (noYear ? '' : ' ' + m[1]) : String(iso || '');
    },
    /* the days a rule took effect, and the day compliance began where the rule set one: "effective 7, 12 and 21 Oct 2022",
       "effective 2 Dec 2024 · compliance 31 Dec 2024". Nothing when the rule took effect on the day it is listed under. */
    effDays: function (e) {
      var ds = (e.effectiveDates && e.effectiveDates.length ? e.effectiveDates : (e.effectiveDate ? [e.effectiveDate] : [])).filter(function (d) { return /^\d{4}-\d{2}-\d{2}$/.test(String(d)); });
      return ds.length === 1 && ds[0] === e.date && !e.complianceDate ? [] : ds;
    },
    daysText: function (ds) { // "7, 12 and 21 Oct 2022", "15 Aug and 14 Oct 2022", or whole dates across years
      var self = this, sameY = ds.every(function (d) { return d.slice(0, 4) === ds[0].slice(0, 4); }), sameM = sameY && ds.every(function (d) { return d.slice(0, 7) === ds[0].slice(0, 7); });
      var parts = ds.map(function (d, i) { var last = i === ds.length - 1; return sameM && !last ? String(+d.slice(8, 10)) : sameY && !last ? self.fmtDate(d, true) : self.fmtDate(d); });
      return parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0] || '';
    },
    effText: function (e) {
      var ds = this.effDays(e), out = [];
      if (ds.length) out.push('effective ' + this.daysText(ds));
      if (e.complianceDate) out.push('compliance ' + this.fmtDate(e.complianceDate));
      return out.join(' · ');
    },
    readMode: function () { try { var v = localStorage.getItem(this.MODE_KEY); return v === 'date' || v === 'subject' ? v : null; } catch (e) { return null; } },
    saveMode: function (m) { try { localStorage.setItem(this.MODE_KEY, m); } catch (e) { } },
    setMode: function (m, remember) {
      var self = this, host = $('#cf');
      if (!this.flows) m = 'date';
      this.mode = m === 'date' ? 'date' : 'subject';
      if (host) host.setAttribute('data-mode', this.mode);
      $$('#cf-modes .cf-mode').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-mode') === self.mode ? 'true' : 'false'); });
      // the compact board in By date is a read-out, not a set of drawers
      $$('#cf-board .cf-btn').forEach(function (b) {
        var row = b.closest ? b.closest('.cf-row') : b.parentNode.parentNode;
        if (!row) return;
        if (self.mode === 'subject') { b.setAttribute('aria-controls', 'cf-h-' + row.getAttribute('data-f')); b.setAttribute('aria-expanded', row.getAttribute('data-open') === '1' ? 'true' : 'false'); }
        else { b.removeAttribute('aria-controls'); b.removeAttribute('aria-expanded'); }
      });
      if (remember) { this.saveMode(this.mode); this.modeBack = null; } // the reader's own choice stands
      if (this.mode === 'subject') this.setAsOf(this.now, [this.now, this.now]); // back to now, without flashing the whole board
      this.at = -1;
      this.terms(); // the order decides what shows (the list or the board's full rows), so each code's first place is found again
      this.sync();
    },
    /* Term help on the codes (owner, 30 Nov 2026; Codes, below): the chapters' term mark on each code's first place in a view.
       The views are the dated list as it reads closed (each entry's date line, title and sentence), each opened entry, and
       the board with its key. The head strip is the fourth, and the build writes its marks (build/ec-strip.js). Only what
       shows is read, so By date, By subject and a phone each get their own first places, and the marks are written in the
       step that draws or shows a view, never after it. part: 'list', 'board', an opened entry's panel, or none for all */
    terms: function (part) {
      var self = this, view = $('.view[data-view="controls"]'), list = $('#timeline'), side = $('#cf-side');
      if (!view || view.hidden || !this.built) return;
      if (part && part.nodeType) { // an opened entry
        if (Codes.held(part)) { Codes.later(part.id, function () { self.terms(part); }); return; }
        Codes.clear(part); Codes.mark($$(':scope > p', part), Codes.RULES);
        return;
      }
      if ((!part || part === 'list') && list) {
        if (Codes.held(list, '.tl-panel')) Codes.later('cf-list', function () { self.terms('list'); });
        else {
          var els = [];
          $$('#timeline > .tl-e').forEach(function (li) { $$(':scope > .d, :scope > .tl-body > h4, :scope > .tl-body > .tl-gist', li).forEach(function (el) { Codes.clear(el); els.push(el); }); });
          Codes.mark(els, Codes.RULES);
        }
        if (!part) $$('#timeline .tl-panel').forEach(function (p) { if (Codes.shown(p)) self.terms(p); });
      }
      if ((!part || part === 'board') && side) {
        if (Codes.held(side)) { Codes.later('cf-board', function () { self.terms('board'); }); return; }
        var rows = $$('#cf-board .cf-rowh, .cf-legend', side);
        rows.forEach(function (el) { Codes.clear(el); });
        Codes.mark(rows, Codes.RULES);
      }
    },
    /* one sentence per entry: the data's own gist, or the first sentence of the summary */
    gistOf: function (e) {
      if (e.gist) return e.gist;
      var s = String(e.summary || '').trim(), m = s.match(/^[\s\S]*?[.!?](?=\s|$)/), t = (m ? m[0] : s).trim();
      if (t.length > 140) t = t.slice(0, 139).replace(/\s+\S*$/, '') + '…';
      return t;
    },
    renderTimeline: function () {
      var self = this, tl = this.tl || [], html = '', year = null, list = $('#timeline');
      var rows = tl.filter(function (e) { return !self.cat || e.category === self.cat; });
      this.visible = rows;
      var counts = {};
      rows.forEach(function (e) { var y = (e.date || '').slice(0, 4); counts[y] = (counts[y] || 0) + 1; });
      rows.forEach(function (e, i) {
        var y = (e.date || '').slice(0, 4);
        if (y !== year) {
          year = y;
          html += '<li class="tl-year"><div class="year-label">' + esc(y) + '</div><span class="tl-n">' + counts[y] + (counts[y] === 1 ? ' move' : ' moves') + '</span>' + self.yearSum(y) + '</li>';
        }
        var ds = esc(self.fmtDate(e.date, true)); // "15 Apr": day first, as the board and the static page print dates
        var host = e.source ? e.source.replace(/^https?:\/\//, '').split('/')[0] : '';
        var eff = self.effText(e); // a rule takes effect after it is announced, sometimes in parts, and compliance can come later
        var inst = self.instWord(e.instrument), cite = self.citeText({ fr: e.frCitation, cfr: e.cfr });
        html += '<li class="tl-e" id="tl-e' + i + '" data-i="' + i + '" data-ev="' + esc(e.id || '') + '" data-date="' + esc(e.date || '') + '">' +
          '<div class="d"><b>' + ds + '</b>' + (eff ? '<span class="tl-eff">' + esc(eff) + '</span>' : '') + esc(e.actor || '') + '</div>' +
          '<div class="tl-body"><span class="cf-ev-tags"><span class="cat ' + self.CATS[self.lane(e.category)].cls + '">' + esc(e.category || '') + '</span>' +
          (inst ? '<span class="cf-inst">' + esc(inst) + '</span>' : '') + '</span>' +
          '<h4>' + esc(e.title) + '</h4><p class="tl-gist">' + esc(self.gistOf(e)) + '</p>' +
          (cite ? self.citeHTML({ fr: e.frCitation, cfr: e.cfr, url: (e.cite && e.cite.url) || e.source }, 'cf-ev-cite') : '') +
          '<button type="button" class="tl-more" aria-expanded="false" aria-controls="tl-p' + i + '">More</button>' +
          // the entry's own address (#/controls/<event-id>, stable as entries are added); a click copies it
          (e.id ? '<a class="tl-more tl-link" href="' + esc('#/controls/' + encodeURIComponent(e.id)) + '" style="margin-left:14px;text-decoration:none" aria-label="Copy a link to this entry" title="Copy a link to this entry">Link</a>' : '') +
          '<div class="tl-panel" id="tl-p' + i + '" hidden><p>' + esc(e.summary || '') + '</p>' +
          (host ? '<a class="src" href="' + safeUrl(e.source) + '" target="_blank" rel="noopener">' + esc(host) + '</a>' : '') +
          '</div></div></li>';
      });
      list.innerHTML = html || '<li class="tl-empty"><p>No events in this category.</p></li>';
      this.items = $$('.tl-e', list);
      if (this.mode) this.terms('list'); // (the first drawing is marked by setMode, which build() calls next)
      if (this.full) this.setFull(true);
      this.reveal();
      this.pad();
      this.at = -1; this.spy();
      list.dispatchEvent(new CustomEvent('cp:rows'));
    },
    /* under each year on a phone: where the flows stood when the year ended, counted by outcome. A stay
       counts under the outcome it holds up, and is named again on its own. */
    yearSum: function (y) {
      var self = this, last = this.years[this.years.length - 1];
      if (!this.flows) return '';
      var end = parseInt(y, 10) >= last ? this.now : y + '-12-31';
      var counts = {}, order = this.SEVERITY, parts = [], susp = 0;
      this.flows.forEach(function (f) {
        var s = self.stateAt(f, end);
        if (s.status !== 'open') counts[s.status] = (counts[s.status] || 0) + 1;
        if (s.suspended) susp++;
      });
      order.forEach(function (k) { if (counts[k]) parts.push(counts[k] + ' ' + esc(String(self.STATE[k]).toLowerCase())); });
      if (susp) parts.push(susp + ' suspended');
      if (!parts.length) return '';
      var n = this.flows.length; // counted, never assumed: the board's row count changes with the data
      return '<p class="cf-sum">' + (parseInt(y, 10) >= last ? 'Now' : 'End of ' + esc(y)) + ' · ' + parts.join(' · ') + ' · of the ' + n + (n === 1 ? ' row' : ' rows') + ' on the board</p>';
    },
    setOpen: function (btn, open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Less' : 'More';
      var p = document.getElementById(btn.getAttribute('aria-controls'));
      if (p) p.hidden = !open;
      if (p && open && p.closest && p.closest('#timeline')) this.terms(p); // an opened entry is a view of its own: its codes are marked in it
      if (btn.closest && btn.closest('#timeline') && !this.padQ) { var self = this; this.padQ = true; setTimeout(function () { self.padQ = false; self.pad(); }, 0); }
    },
    setFull: function (on) {
      var self = this;
      this.full = !!on;
      var b = $('#tl-all'); if (b) b.setAttribute('aria-pressed', this.full ? 'true' : 'false');
      $$('#timeline button.tl-more').forEach(function (btn) { self.setOpen(btn, self.full); });
    },
    /* #/controls/<event-id>: the chronology, that entry opened and marked, scrolled to just under the masthead */
    focusEvent: function (id, jumpIt) { // jumpIt: a first load or an arrival from another view, so no glide
      var self = this, ev = null, li = null;
      (this.tl || []).forEach(function (e) { if (e.id === id) ev = e; });
      if (!ev) return false;
      if (this.flows && this.mode !== 'date') { var back = this.mode; this.setMode('date', false); this.modeBack = back; } // By subject hides the chronology; the router gives it back when the reader leaves the entry
      if (this.cat && ev.category !== this.cat) { // a category filter that hides the entry gives way
        this.cat = null;
        $$('#tl-filters button').forEach(function (x) { x.setAttribute('aria-pressed', 'false'); });
        this.renderTimeline();
      }
      (this.items || []).forEach(function (el) { if (el.getAttribute('data-ev') === id) li = el; });
      if (!li) return false;
      this.mark(li);
      var more = li.querySelector('button.tl-more'); if (more) this.setOpen(more, true);
      li.classList.add('is-in'); // already risen: the entrance animation would slide it under the reader's eye
      scrollToEl(li, !jumpIt);
      if (jumpIt) Router.settle(li);
      return true;
    },
    mark: function (li) { (this.items || []).forEach(function (el) { el.classList.toggle('is-target', el === li); }); },
    /* the link control on each entry: the address bar takes the entry's address, and the full URL goes to the clipboard */
    copyLink: function (a) {
      var canon = $('link[rel="canonical"]'), base = canon && canon.href ? canon.href.replace(/#.*$/, '') : location.href.replace(/#.*$/, '');
      var href = a.getAttribute('href'), url = base + href, li = a.closest ? a.closest('.tl-e') : null;
      try { history.replaceState(null, '', href); } catch (e) { }
      if (li) this.mark(li);
      var done = function () { a.textContent = 'Copied'; a.setAttribute('data-done', '1'); setTimeout(function () { a.textContent = 'Link'; a.removeAttribute('data-done'); }, 1600); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link', url); });
      else window.prompt('Copy this link', url);
    },
    /* how far off a deadline is, in the words the next-date row under the head prints (sentence case as written: CSS sets no
       capitals); /export-controls/ counts in the same words (build/latest-rule.js SCRIPT) */
    whenText: function (n) { return n < 0 ? 'Passed, outcome not confirmed' : n === 0 ? 'Today' : n === 1 ? 'Tomorrow' : 'In ' + n + ' days'; },
    /* the latest rule and the next date under the head, which the build writes from the data (build/latest-rule.js): the next
       date's countdown from the reader's own today, redrawn each visit, and its row hidden once that day has
       passed for the reader, so a past date never reads as next before the site is rebuilt. Each row's link opens its entry */
    renderLatest: function () {
      var self = this, list = $('.cf-latest');
      if (!list) return;
      var today = new Date(); today = new Date(today.getFullYear(), today.getMonth(), today.getDate());
      $$('li[data-due]', list).forEach(function (li) {
        var p = String(li.getAttribute('data-due') || '').split('-').map(Number), s = li.querySelector('small');
        if (p.length !== 3 || !p[0]) return;
        var n = Math.round((new Date(p[0], p[1] - 1, p[2]) - today) / 86400000);
        li.hidden = n < 0;
        if (s) s.textContent = n < 0 ? '' : self.whenText(n);
      });
      if (!list._wired) { // the address may already be that entry's, so no hashchange would come: go there anyway (the history strip too)
        list._wired = true;
        var again = function (e) {
          var a = e.target.closest ? e.target.closest('a.cf-latest-row, .ec-m a') : null;
          if (e.defaultPrevented) return; // a touch on a code's mark inside the link opened its panel (Tip.init)
          if (a && a.getAttribute('href') === location.hash && !(e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button)) { e.preventDefault(); Router.route(); }
        };
        list.addEventListener('click', again);
        var strip = $('.view[data-view="controls"] .ec-a'); if (strip) strip.addEventListener('click', again);
      }
    },
    /* entries rise into view once; with no observer they simply stay readable */
    reveal: function () {
      if (reduced || !window.IntersectionObserver || !this.items.length) return;
      if (this.io) this.io.disconnect();
      var io = new IntersectionObserver(function (ents) {
        for (var i = 0; i < ents.length; i++) if (ents[i].isIntersecting) { ents[i].target.classList.add('is-in'); io.unobserve(ents[i].target); }
      }, { rootMargin: '0px 0px -24px 0px' });
      this.items.forEach(function (el) { io.observe(el); });
      this.io = io;
    },
    /* ---- the board: one row per flow, its state as of the scrubber date ----
       The whole header opens the row, so the button is laid over it rather than wrapped around it: the
       citation is a link, and a link may not sit inside a button. */
    renderBoard: function () {
      var self = this, host = $('#cf-board');
      if (!host || !this.flows) return;
      host.innerHTML = this.flows.map(function (f, i) {
        var st = self.stateAt(f, self.asOf), n = self.nMoves(f), id = esc(f.id);
        self.keys[f.id] = self.keyOf(st);
        return '<section class="cf-row" data-f="' + id + '" data-open="0" style="--d:' + Math.min(320, i * 34) + 'ms">' +
          '<h4 class="cf-rowh">' +
          '<button type="button" class="cf-btn" id="cf-b-' + id + '" aria-expanded="false" aria-controls="cf-h-' + id + '" aria-label="' + esc(self.rowLabel(f, st, n)) + '"></button>' +
          '<span class="cf-id"><span class="cf-name">' + esc(f.name || f.id) + '</span>' +
          (f.route ? '<span class="cf-route">' + esc(f.route) + '</span>' : '') +
          (f.what ? '<span class="cf-what">' + esc(f.what) + '</span>' : '') + '</span>' +
          '<span class="' + self.rampClass(st) + '" style="--i:' + self.rampAt(st) + '" aria-hidden="true"><i class="cf-ramp-t"></i>' +
          '<i class="cf-ramp-k" style="left:0"></i><i class="cf-ramp-k" style="left:25%"></i><i class="cf-ramp-k" style="left:50%"></i><i class="cf-ramp-k" style="left:75%"></i><i class="cf-ramp-k" style="left:100%"></i>' +
          '<i class="cf-ramp-f"></i><i class="cf-ramp-d"></i></span>' +
          '<span class="cf-state">' + self.pillHTML(st) + '</span>' +
          '<span class="cf-n">' + n + (n === 1 ? ' event' : ' events') + '</span>' +
          '<span class="cf-caret" aria-hidden="true"></span></h4>' +
          '<div class="cf-hist" id="cf-h-' + id + '" role="region" aria-labelledby="cf-b-' + id + '"><div class="cf-hist-in"></div></div>' +
          '</section>';
      }).join('');
      if (!reduced) host.setAttribute('data-in', '1');
    },
    /* the row's scale: five steps from No license to Prohibited, a dot at the state, ink up to Case by case and garnet from a
       presumption of denial. Policy rows get the bare track (money and tariffs gate nothing). The row's button already says the
       state, so the scale is hidden from screen readers */
    RAMP: ['open', 'restricted', 'case', 'denial', 'prohibited'],
    RAMP_AT: { open: 0, restricted: 1, approval: 1.5, 'case': 2, letter: 2, denial: 3, prohibited: 4 },
    rampAt: function (st) { var v = this.RAMP_AT[st.status]; return v == null ? 0 : v; },
    rampClass: function (st) {
      return 'cf-ramp' + (st.status === 'policy' ? ' is-policy' : '') + (this.rampAt(st) >= 3 ? ' is-closed' : '') + (st.suspended && !st.suspends ? ' is-susp' : '');
    },
    /* the row read aloud: the button carries no text of its own, so it says what the row says */
    rowLabel: function (f, st, n) {
      return [f.name || f.id, f.route, this.STATE[st.status] + (st.scope ? ' for ' + st.scope : ''),
      st.also ? st.also.map(function (a) { return this.STATE[a.status] + (a.scope ? ' for ' + a.scope : ''); }, this).join(', ') : '', this.stayText(st),
      st.pending ? 'change due ' + this.fmtDate(st.pending.date) + ', not confirmed' : '',
      this.datesText(st), n + (n === 1 ? ' event' : ' events')].filter(function (x) { return x; }).join(', ');
    },
    /* the glossary's own terms inside a state label become popover buttons, so TPP and the Entity List are defined in place */
    GLOSS: [[/\bTPP\b/g, 'tpp', 'TPP'], [/\bEntity List\b/g, 'entity list', 'Entity List'], [/\bFDPR\b/g, 'foreign direct product rule', 'FDPR'], [/\bforeign direct product rule\b/gi, 'foreign direct product rule', 'foreign direct product rule'], [/\blicen[cs]e exception\b/gi, 'license exception', 'license exception']],
    gloss: function (text) {
      var out = esc(text);
      // a span, not a button: the label sits inside the row's own button, and a button cannot nest inside a button
      this.GLOSS.forEach(function (g) { out = out.replace(g[0], '<span class="gl-term gl-term--inline" data-term="' + g[1] + '">' + g[2] + '</span>'); });
      return out;
    },
    /* a state's dates: "from 13 Jan 2025 · published 15 Jan 2025 · compliance 15 May 2025", or, for a state dated by the day
       compliance began, "compliance from 31 Dec 2024 · effective 2 Dec 2024" (expert review F10, 24 Nov 2026). The static
       /export-controls/ page prints the same (build/modules/reference-pages.js) */
    datesText: function (st) {
      if (!st.date) return 'open since 2018';
      if (st.effective && st.effective !== st.date) return 'compliance from ' + this.fmtDate(st.date) + ' · effective ' + this.fmtDate(st.effective);
      var dates = 'from ' + this.fmtDate(st.date);
      if (st.published && st.published !== st.date) dates += ' · published ' + this.fmtDate(st.published); // the Federal Register's day
      else if (st.announced && st.announced !== st.date) dates += ' · announced ' + this.fmtDate(st.announced);
      if (st.compliance && st.compliance > st.date) dates += ' · compliance ' + this.fmtDate(st.compliance);
      return dates;
    },
    /* the pill, the stay beside it, the label, the two dates and the citation */
    /* one review policy: its pill and whom it covers, kept together on a line of their own */
    polHTML: function (status, scope, cls) {
      return '<span class="cf-pol"><span class="cf-pill is-' + esc(status) + (cls || '') + '">' + esc(this.STATE[status]) + '</span>' +
        (scope ? '<span class="cf-for">' + esc(scope) + '</span>' : '') + '</span>';
    },
    pillHTML: function (st) {
      var self = this, word = this.STATE[st.status];
      var dates = this.datesText(st);
      var stay = this.stayText(st);
      return '<span class="cf-pills">' +
        this.polHTML(st.status, st.scope, st.suspended && !st.suspends ? ' is-suspended' : '') +
        (st.also || []).map(function (a) { return self.polHTML(a.status, a.scope); }).join('') +
        (stay ? '<span class="cf-susp' + (st.unconfirmed ? ' is-unconfirmed' : '') + '">' + esc(stay) + '</span>' : '') +
        (st.pending ? '<span class="cf-susp is-unconfirmed">Change due ' + esc(this.fmtDate(st.pending.date)) + ', not confirmed</span>' : '') +
        '</span>' +
        (st.label && st.label !== word ? '<span class="cf-lab">' + this.gloss(st.label) + '</span>' : '') +
        '<span class="cf-when">' + esc(dates) + '</span>' +
        this.citeHTML(st.cite, 'cf-cite');
    },
    /* re-read every row from the as-of date; rows that moved inside the span glow */
    paintBoard: function (span) { // returns the number of rows whose state changed, for the status line
      var self = this, host = $('#cf-board'), changed = 0;
      if (!host || !this.flows) return 0;
      $$('.cf-row', host).forEach(function (row) {
        var f = self.byId[row.getAttribute('data-f')];
        if (!f) return;
        var st = self.stateAt(f, self.asOf), key = self.keyOf(st), box = row.querySelector('.cf-state');
        // the scale is changed in place, never rebuilt, so its dot slides to the new state (controls.css; none under reduced motion)
        var ramp = row.querySelector('.cf-ramp');
        if (ramp) { ramp.className = self.rampClass(st); ramp.style.setProperty('--i', self.rampAt(st)); }
        if (box && key !== self.keys[f.id]) {
          changed++;
          box.innerHTML = self.pillHTML(st);
          var btn = row.querySelector('.cf-btn');
          if (btn) btn.setAttribute('aria-label', self.rowLabel(f, st, self.nMoves(f)));
          if (!reduced) { box.classList.remove('is-flip'); void box.offsetWidth; box.classList.add('is-flip'); }
        }
        self.keys[f.id] = key;
        if (span && !reduced && self.movedIn(f, span)) { row.classList.remove('is-changed'); void row.offsetWidth; row.classList.add('is-changed'); }
      });
      if (changed) { Tip.lost(); this.terms('board'); } // a row's state has new words: a panel open on a word that went with the old ones shuts, and the board's first places are found again
      return changed;
    },
    movedIn: function (f, span) {
      var st = f.states || [];
      for (var i = 0; i < st.length; i++) if (st[i].date && st[i].date >= span[0] && st[i].date <= span[1]) return true;
      return false;
    },
    wireBoard: function () {
      var self = this, host = $('#cf-board');
      if (!host) return;
      host.addEventListener('click', function (e) {
        var m = e.target.closest ? e.target.closest('button.tl-more') : null;
        if (m) { self.setOpen(m, m.getAttribute('aria-expanded') !== 'true'); return; }
        var b = e.target.closest ? e.target.closest('.cf-btn') : null, row = b ? b.closest('.cf-row') : null;
        if (!row) return;
        if (self.mode === 'date') { // the compact board is a read-out: a click takes you to the row's own history, at the date you were reading
          var keep = self.asOf;
          self.setMode('subject', false);
          if (keep && keep !== self.now) self.setAsOf(keep, [keep, keep]);
          self.toggleRow(row, true);
          row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
          return;
        }
        self.toggleRow(row, row.getAttribute('data-open') !== '1');
      });
      host.addEventListener('animationend', function (e) { if (e.animationName === 'cf-glow' && e.target.classList) e.target.classList.remove('is-changed'); });
    },
    toggleRow: function (row, open) {
      var f = this.byId[row.getAttribute('data-f')], btn = row.querySelector('.cf-btn'), box = row.querySelector('.cf-hist-in');
      if (!f || !box) return;
      if (open && !box.firstChild) box.innerHTML = this.histHTML(f); // built the first time the row opens
      var hist = row.querySelector('.cf-hist'), from = hist ? hist.getBoundingClientRect().height : 0;
      if (btn) btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      if (!hist) return;
      if (hist.cpA) { try { hist.cpA.cancel(); } catch (e) { } hist.cpA = null; }
      if (reduced || !hist.animate) { row.setAttribute('data-open', open ? '1' : '0'); return; }
      /* the drawer rests on grid-template-rows 0fr and 1fr, which sizes it from its own content; the run
         between the two rests is played on the height, because an unresolved fr track will not interpolate */
      if (open) row.setAttribute('data-open', '1');
      var to = open ? hist.getBoundingClientRect().height : 0;
      var a = hist.animate([{ height: from + 'px' }, { height: to + 'px' }], { duration: 230, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' });
      hist.cpA = a;
      a.onfinish = function () { hist.cpA = null; if (!open) row.setAttribute('data-open', '0'); };
      a.oncancel = function () { if (!open) row.setAttribute('data-open', '0'); };
    },
    /* one flow's own history: its moves in date order, the ones that changed its state marked with the pill */
    boardRows: function () { // every flow as of the board's date, one row each, for the export; works before the board is built, so the export bar can exist at boot
      var self = this, flows = this.flows || this.rawFlows() || [];
      var tl = DATA.timeline || [], byEv = {}; tl.forEach(function (e) { if (e.id) byEv[e.id] = e; });
      var last = tl.reduce(function (m, e) { return e.date > m ? e.date : m; }, ''), asOf = this.asOf || last;
      return flows.map(function (f) {
        var st = self.stateAt({ id: f.id, initial: f.initial, states: self.sortStates(f.states) }, asOf);
        var ev = st.event ? byEv[st.event] : null, c = st.cite || {};
        var moves = tl.filter(function (e) { return (e.flows || []).indexOf(f.id) >= 0; }).length;
        return {
          flow: f.name, route: f.route, asOf: asOf, state: self.STATE[st.status] + (st.scope ? ' for ' + st.scope : ''), label: st.label || '',
          since: st.date || '', announced: st.announced || '', published: st.published || '', effective: st.effective || '', compliance: st.compliance || '', suspendedUntil: st.suspended ? st.suspendedUntil || '' : '', suspends: st.suspended ? st.suspends : '',
          stay: self.stayText(st), alsoState: st.also ? st.also.map(function (a) { return self.STATE[a.status] + (a.scope ? ' for ' + a.scope : ''); }).join(', ') : '', dataChecked: self.checkedOn(),
          setBy: ev ? ev.title : '', fr: c.fr || '', cfr: c.cfr || '', url: c.url || '', source: ev ? ev.source : '', moves: moves
        };
      });
    },
    histHTML: function (f) {
      var self = this, evs = this.evs[f.id] || [], byEv = {};
      (f.states || []).forEach(function (s) { if (s.event) byEv[s.event] = s; });
      var body = evs.length ? '<ol class="cf-evs">' + evs.map(function (e, k) {
        var s = byEv[e.id], id = 'cf-p-' + f.id + '-' + k;
        var effDs = self.effDays(e), eff = effDs.length ? effDs[0] : null;
        var host = e.source ? e.source.replace(/^https?:\/\//, '').split('/')[0] : '';
        var word = s ? self.word(s.status) : '';
        var sCite = s ? self.citeLabel(s.cite) : '', eCite = self.citeText({ fr: e.frCitation, cfr: e.cfr });
        var inst = self.instWord(e.instrument);
        return '<li class="cf-ev' + (s ? ' is-move' : '') + '">' +
          '<div class="cf-ev-p">' + (s
            ? self.polHTML(self.norm(s.status), s.for || '') +
            (self.alsoOf(s) || []).map(function (a) { return self.polHTML(a.status, a.scope); }).join('') +
            (s.label ? '<span class="cf-ev-lab">' + self.gloss(s.label) + '</span>' : '') +
            (s.suspendedUntil ? '<span class="cf-susp">' + esc((s.suspends ? s.suspends + ' suspended' : 'Suspended') + ' until ' + self.fmtDate(s.suspendedUntil)) + '</span>' : '') +
            (s.date && s.date !== (eff || e.date) ? '<span class="cf-ev-from">from ' + esc(self.fmtDate(s.date)) + '</span>' : '') +
            (sCite && sCite !== eCite ? self.citeHTML(s.cite, 'cf-ev-cite') : '')
            : '<span class="cf-ev-none">no change</span>') + '</div>' +
          '<div class="cf-ev-d">' +
          (effDs.length || e.complianceDate ? '<span class="cf-ev-k">announced</span>' : '') + '<b>' + esc(self.fmtDate(e.date)) + '</b>' +
          (effDs.length ? '<span class="cf-ev-k">effective</span><b>' + esc(self.daysText(effDs)) + '</b>' : '') +
          (e.complianceDate ? '<span class="cf-ev-k">compliance</span><b>' + esc(self.fmtDate(e.complianceDate)) + '</b>' : '') +
          '<span>' + esc(e.actor || '') + '</span></div>' +
          '<div class="cf-ev-b"><span class="cf-ev-tags"><span class="cat ' + self.CATS[self.lane(e.category)].cls + '">' + esc(e.category || '') + '</span>' +
          (inst ? '<span class="cf-inst">' + esc(inst) + '</span>' : '') + '</span>' +
          '<h5 class="cf-ev-t">' + esc(e.title) + '</h5><p class="cf-ev-g">' + esc(self.gistOf(e)) + '</p>' +
          (eCite ? self.citeHTML({ fr: e.frCitation, cfr: e.cfr, url: (e.cite && e.cite.url) || e.source }, 'cf-ev-cite') : '') +
          '<button type="button" class="tl-more" aria-expanded="false" aria-controls="' + id + '">More</button>' +
          '<div class="tl-panel" id="' + id + '" hidden><p>' + esc(e.summary || '') + '</p>' +
          (host ? '<a class="src" href="' + safeUrl(e.source) + '" target="_blank" rel="noopener">' + esc(host) + '</a>' : '') +
          '</div></div></li>';
      }).join('') + '</ol>' : '<p class="cf-none">No event has changed this flow yet.</p>';
      return body + this.chapterHTML(f);
    },
    /* the chapter that tells this flow's story, when the data names one */
    chapterHTML: function (f) {
      if (!f.chapter) return ''; // no chapter, no link
      var t = (DATA.chapters || []).filter(function (c) { return c.id === f.chapter; })[0];
      return '<p class="cf-chapter"><a href="' + safeUrl(addr('#' + f.chapter)) + '">Read the chapter</a>' +
        (t ? '<span class="cf-chapter-n">' + esc(t.title) + '</span>' : '') + '</p>';
    },
    /* ---- the scrubber: the years as equal segments, a playhead, and Now ---- */
    renderScrub: function () {
      var self = this, host = $('#cf-scrub');
      if (!host || !this.flows) return;
      host.innerHTML = '<div class="cf-scrub-h"><p class="cf-asof">Board as of <b id="cf-asof">' + esc(this.fmtDate(this.asOf)) + '</b>' +
        '<span class="cf-past" id="cf-past"' + (this.isPast(this.asOf) ? '' : ' hidden') + '>Past state</span>' +
        '<span class="cf-checked" id="cf-checked"' + (this.asOf > this.checked ? '' : ' hidden') + '>· data checked ' + esc(this.fmtDate(this.checked)) + '</span></p>' +
        '<button type="button" class="cf-now" id="cf-now">Now</button></div>' +
        '<div class="cf-track"><div class="cf-years" id="cf-years" role="group" aria-label="Set the date by year">' +
        this.years.map(function (y) {
          var n = self.yearN[y] || 0, most = Math.max.apply(null, self.years.map(function (yy) { return self.yearN[yy] || 0; }).concat([1]));
          // each year carries its number of moves as a small bar, so the busy years stand out on the scrubber
          return '<button type="button" class="cf-year" data-y="' + y + '" aria-pressed="false" aria-label="' + y + ', ' + n + (n === 1 ? ' event' : ' events') + '">' +
            '<i class="cf-yb" style="height:' + Math.max(1, Math.round(n / most * 20)) + 'px"></i>' +
            '<span class="cf-yl">' + y + '</span><span class="cf-ys">’' + String(y).slice(2) + '</span><span class="cf-yn">' + n + '</span></button>';
        }).join('') + '</div><div class="cf-head" id="cf-head" aria-hidden="true"></div></div>';
      var years = $('#cf-years'), now = $('#cf-now');
      // Now: in By date the list goes to its last entry, where the board shows today; in By subject the board moves to today
      if (now) now.addEventListener('click', function () { if (!self.toEntry(self.items.length - 1)) self.sayAsOf(self.setAsOf(self.now, [self.years[self.years.length - 1] + '-01-01', self.now])); });
      if (years) {
        years.addEventListener('click', function (e) { var b = e.target.closest ? e.target.closest('.cf-year') : null; if (b) self.pickYear(parseInt(b.getAttribute('data-y'), 10)); });
        years.addEventListener('keydown', function (e) {
          var b = e.target.closest ? e.target.closest('.cf-year') : null;
          if (!b || (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight')) return;
          e.preventDefault();
          var i = self.years.indexOf(parseInt(b.getAttribute('data-y'), 10));
          var to = Math.max(0, Math.min(self.years.length - 1, i + (e.key === 'ArrowRight' ? 1 : -1)));
          var nx = years.querySelector('.cf-year[data-y="' + self.years[to] + '"]');
          if (nx) { nx.focus(); self.pickYear(self.years[to]); }
        });
      }
      this.markYears(); this.placeHead();
    },
    pickYear: function (y) { // a year pressed, or reached with the arrow keys: in By date the list goes to that year's first entry
      // and the board follows it; in By subject the board moves to the year's end. The status says to when
      var last = this.years[this.years.length - 1], k = -1;
      (this.items || []).some(function (el, i) { if (String(el.getAttribute('data-date') || '').slice(0, 4) >= String(y)) { k = i; return true; } return false; });
      if (this.toEntry(k)) return;
      this.sayAsOf(this.setAsOf(y >= last ? this.now : y + '-12-31', [y + '-01-01', y + '-12-31']));
    },
    /* By date, with the board beside the list: scroll entry k to the reading line, so the board reads its date; false when the
       list is not showing (By subject, a phone) or there is no such entry */
    toEntry: function (k) {
      var items = this.items || [], side = $('#cf-side'), el = items[k];
      if (!el || !this.flows || this.mode !== 'date' || !side || !side.offsetParent || getComputedStyle(side).position !== 'sticky') return false;
      this.pad();
      var y = Math.max(0, el.getBoundingClientRect().top + window.pageYOffset - this.probe() + 6);
      this.say('The list goes to ' + this.fmtDate(el.getAttribute('data-date')) + ', and the board follows it.');
      window.scrollTo({ top: y, behavior: reduced ? 'auto' : 'smooth' });
      return true;
    },
    /* the reading line, a third of the way down below the masthead: the entry crossing it sets the board's date */
    probe: function () {
      var mast = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--masthead')) || 56;
      return mast + Math.round((window.innerHeight - mast) * 0.3);
    },
    /* room after the last entry, so it can reach the reading line and the board can end on today's state; only while the board
       rides beside the list */
    pad: function () {
      var chron = $('#cf-chron'), side = $('#cf-side'), cf = $('#cf'), board = $('#cf-board'), items = this.items || [], lastEl = items[items.length - 1];
      var foot = $('.view[data-view="controls"] > .site-footer');
      if (!chron || !cf) return;
      var on = this.flows && this.mode === 'date' && side && side.offsetParent && getComputedStyle(side).position === 'sticky' && lastEl && board;
      if (!on) { chron.style.paddingBottom = ''; cf.style.marginBottom = ''; if (foot) foot.style.maxWidth = ''; return; }
      // the page's foot keeps to the list's column, so the board can run down beside it (below)
      if (foot) { var fw = Math.floor(chron.getBoundingClientRect().width) + 'px'; if (foot.style.maxWidth !== fw) foot.style.maxWidth = fw; }
      // measured as if neither the room below the list nor the footer's lift were there, without resetting them, so the reader's
      // place on the page never jumps
      var curPad = parseFloat(chron.style.paddingBottom) || 0, curLift = -(parseFloat(cf.style.marginBottom) || 0);
      var y = window.pageYOffset, probe = this.probe(), mast = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--masthead')) || 56;
      var docH = document.documentElement.scrollHeight - curPad + curLift, top = lastEl.getBoundingClientRect().top + y;
      var cfBottom = cf.getBoundingClientRect().bottom + y - curPad, tail = Math.max(0, Math.round(docH - cfBottom)), st = side.getBoundingClientRect();
      var boardEnd = board.getBoundingClientRect().bottom - st.top + side.scrollTop; // the board's foot, from the top of the panel
      // the last entry can reach the reading line, and when it does the whole board shows beside it
      var need = Math.max(0, Math.ceil(top + window.innerHeight - probe + 8 - docH), Math.ceil(mast + boardEnd + 8 + top - probe - cfBottom));
      // and the footer moves up under the list by its own height, so the board runs to the bottom of the window to the very end
      // of the page and never slides under the masthead
      var p = (need + tail) + 'px', m = tail ? -tail + 'px' : '';
      if (chron.style.paddingBottom !== p) chron.style.paddingBottom = p;
      if (cf.style.marginBottom !== m) cf.style.marginBottom = m;
    },
    /* a date before the last entry's: the board shows a past state, and says so beside the date */
    isPast: function (date) { return !!this.lastDay && String(date) < this.lastDay; },
    /* the one lever on the page: move the as-of date, and the board re-reads itself from it; returns the rows that changed.
       The scroll moves it too, in By date, and that is not announced: the reader is already reading the entry that moved it */
    setAsOf: function (date, span) {
      if (!date || !this.flows) return 0;
      var prev = this.asOf;
      this.asOf = date;
      var lab = $('#cf-asof'); if (lab) lab.textContent = this.fmtDate(date);
      var chk = $('#cf-checked'); if (chk) chk.hidden = !(String(date) > String(this.checked)); // the board is the data's as of its check
      var past = $('#cf-past'); if (past) past.hidden = !this.isPast(date);
      if (!span && prev && prev !== date) span = prev < date ? [prev, date] : [date, prev];
      var changed = this.paintBoard(prev === date ? null : span);
      this.markYears(); this.placeHead();
      return changed;
    },
    sayAsOf: function (changed) { this.say('Board as of ' + this.fmtDate(this.asOf) + '. ' + (changed ? changed + (changed === 1 ? ' row' : ' rows') + ' changed.' : 'No row changed.')); },
    say: function (text) { // emptied first, so the same words twice are read twice
      var s = $('#cf-status'); if (!s) return;
      s.textContent = ''; clearTimeout(this.sayT); this.sayT = setTimeout(function () { s.textContent = text; }, 60);
    },
    markYears: function () {
      var y = parseInt(String(this.asOf).slice(0, 4), 10);
      $$('#cf-years .cf-year').forEach(function (b) { b.setAttribute('aria-pressed', parseInt(b.getAttribute('data-y'), 10) === y ? 'true' : 'false'); });
    },
    /* the as-of date as a fraction of the whole scale: the year's segment plus how far through it */
    frac: function (date) {
      var ys = this.years, n = ys.length, s = String(date || '');
      if (!n) return 0;
      var y = parseInt(s.slice(0, 4), 10), m = parseInt(s.slice(5, 7), 10) - 1, d = parseInt(s.slice(8, 10), 10);
      var i = ys.indexOf(y);
      if (i < 0) i = y < ys[0] ? 0 : n - 1;
      var within = ((isNaN(m) ? 0 : m) + (isNaN(d) ? 0 : (d - 1) / 31)) / 12;
      return (i + Math.max(0, Math.min(1, within))) / n;
    },
    placeHead: function () {
      var head = $('#cf-head'), track = $('#cf-years');
      if (!head || !track) return;
      var w = track.getBoundingClientRect().width;
      if (w) this.headW = w;
      head.style.transform = 'translate3d(' + (this.frac(this.asOf) * (this.headW || w)).toFixed(1) + 'px,0,0)';
    },
    /* By date: the entry at the reading line sets the as-of date, so the compact board keeps pace with the scroll */
    spy: function () {
      var self = this;
      if (this.tickQ) return;
      this.tickQ = true;
      var run = function () { self.tickQ = false; self.spyNow(); };
      if (window.requestAnimationFrame) window.requestAnimationFrame(run); else window.setTimeout(run, 32);
    },
    spyNow: function () {
      var items = this.items || [], side = $('#cf-side');
      if (!this.flows || this.mode !== 'date' || !items.length || !side || !side.offsetParent) return;
      var probe = this.probe(); // the reading line sits a third of the way down, not at the masthead
      if (items[0].getBoundingClientRect().top > probe) { // the reader has not reached the chronology yet: the board shows today
        if (this.at !== -1 || this.asOf !== this.now) { this.at = -1; this.setAsOf(this.now, [this.now, this.now]); }
        return;
      }
      var at = 0; // the first entry still crossing the reading line: the one the reader is on
      for (var i = 0; i < items.length; i++) { at = i; if (items[i].getBoundingClientRect().bottom > probe) break; }
      if (at === this.at) return;
      var step = this.at >= 0 && Math.abs(at - this.at) <= 2; // reading, not jumping: a jump would flash the whole board
      this.at = at;
      var d = items[at].getAttribute('data-date');
      if (at === items.length - 1 && !this.cat && d === this.lastDay) d = this.now; // the last entry is today's state, so the board says today
      if (d) this.setAsOf(d, step ? null : [d, d]);
    },
    /* the scrubber is placed from its own width, so settle it whenever the sub-tab opens or the window changes */
    sync: function () {
      var self = this;
      if (!this.flows) return;
      this.headW = 0;
      var run = function () { self.pad(); self.placeHead(); self.spy(); };
      if (window.requestAnimationFrame) window.requestAnimationFrame(run); else window.setTimeout(run, 32);
    }
  };

  /* ---------------- boot ---------------- */
  /* the Look up page lives in src/modules/lookup.js and registers itself for the glossary view */

  /* ---------------- glossary popover: one panel, shared by every .gl-term in the prose ----------------
     The definitions come from terms.js, which every page shares (build/build.js). */
  /* ---------------- footnote popovers: hover or focus a citation number for the full source; click opens it ---------------- */
  var Cite = {
    el: null, a: null, timer: null, at: 0,
    panel: function () {
      if (this.el) return this.el;
      var t = document.createElement('div');
      t.className = 'ct-tip'; t.id = 'ct-tip'; t.hidden = true; t.setAttribute('role', 'tooltip');
      document.body.appendChild(t);
      var self = this;
      t.addEventListener('mouseenter', function () { clearTimeout(self.timer); });
      t.addEventListener('mouseleave', function () { self.later(); });
      this.el = t; return t;
    },
    show: function (a) {
      var self = this, d = a.dataset || {}, t = this.panel(), hostName = '';
      clearTimeout(this.timer);
      try { hostName = new URL(a.href).hostname.replace(/^www\./, ''); } catch (e) { hostName = ''; }
      // publisher · date (or the day the source was read, when it shows no date) · the page, for a citation into a long PDF
      var meta = [d.p, d.d, d.pg ? 'p. ' + d.pg : ''].filter(Boolean).join(' · ');
      t.innerHTML = (d.tier ? '<span class="tier tier-' + esc(d.tier) + '" title="Source tier ' + esc(d.tier) + '">' + esc(d.tier) + '</span>' : '') +
        '<b>' + esc(d.t || hostName || a.href) + '</b>' + (meta ? '<p>' + esc(meta) + '</p>' : '') +
        '<a href="' + safeUrl(a.href) + '" target="_blank" rel="noopener">' + (hostName ? esc(hostName) : 'Source') + ' ↗</a>';
      t.hidden = false;
      this.a = a; this.at = Date.now(); a.setAttribute('aria-describedby', 'ct-tip');
      this.place(a);
      if (window.requestAnimationFrame) requestAnimationFrame(function () { if (self.a === a) self.place(a); });
    },
    place: function (a) {
      var t = this.panel();
      if (narrow()) { // a sheet at the foot of the screen, clear of the specimen strip
        t.classList.add('is-sheet');
        var st = $('.stage'), h = st ? st.getBoundingClientRect().height : 0;
        t.style.left = ''; t.style.top = ''; t.style.bottom = Math.round(h + 10) + 'px';
        return;
      }
      t.classList.remove('is-sheet'); t.style.bottom = '';
      var r = a.getBoundingClientRect(), w = t.offsetWidth, hh = t.offsetHeight;
      var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8));
      var top = r.top - hh - 10;
      if (top < 8) top = r.bottom + 10;
      top = Math.max(8, Math.min(top, window.innerHeight - hh - 8));
      t.style.left = Math.round(left) + 'px'; t.style.top = Math.round(top) + 'px';
    },
    hide: function () {
      clearTimeout(this.timer);
      if (this.a) { this.a.removeAttribute('aria-describedby'); this.a = null; }
      if (this.el) this.el.hidden = true;
    },
    later: function () { var self = this; clearTimeout(this.timer); this.timer = setTimeout(function () { self.hide(); }, 260); },
    init: function () {
      var self = this, mark = function (e) { return e.target && e.target.closest ? e.target.closest('sup.cite a, a.wk-src[data-d]') : null; }; // home's Source links take the same card (build/modules/walk.js)
      document.addEventListener('mouseover', function (e) { var a = mark(e); if (a) self.show(a); });
      document.addEventListener('mouseout', function (e) { if (mark(e)) self.later(); });
      document.addEventListener('focusin', function (e) { var a = mark(e); if (a) self.show(a); else if (self.el && !self.el.contains(e.target)) self.hide(); });
      document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && self.el && !self.el.hidden) { var a = self.a; self.hide(); if (a) a.focus(); } });
      window.addEventListener('hashchange', function () { self.hide(); }); // a new place in the site leaves no source card behind (correctness P1-5)
      // on a touch screen a tap opens the source card (a sheet on a phone) and its link goes to the source; the tap used to
      // follow the mark's own link to the publisher in a new tab before the card could be read. A tap elsewhere closes it.
      // A mouse click on a laptop still follows the mark's link.
      var touch = window.matchMedia ? window.matchMedia('(hover: none)') : null;
      document.addEventListener('click', function (e) {
        if (!touch || !touch.matches) return;
        var a = mark(e);
        if (a) { e.preventDefault(); self.show(a); return; }
        if (self.el && !self.el.hidden && !self.el.contains(e.target)) self.hide();
      });
      window.addEventListener('scroll', function () {
        if (!self.a || !self.el || self.el.hidden || self.el.classList.contains('is-sheet')) return;
        var r = self.a.getBoundingClientRect(), gone = r.bottom < 0 || r.top > window.innerHeight;
        if (gone && Date.now() - self.at > 600) self.hide(); else self.place(self.a);
      }, { passive: true });
      window.addEventListener('resize', function () { if (self.a && self.el && !self.el.hidden) self.place(self.a); });
    }
  };

  /* ---------------- term help on the codes of the data pages ----------------
     Export Controls and AI Chips print the rules' own codes (D:5, FDPR, TPP, 3A090, FP16, TFLOPS). Each code's first place in
     a view carries the chapters' term mark, which opens the Glossary's entry in the panel below (Tip), so the code is kept
     and explained where it stands (owner, 30 Nov 2026; the mock and its reviews are in MAIN/qa/builds-nov/round-28nov/mocks/
     8-links/). One mark for each entry in a view. The A groups and the D groups share the entry Country Groups and are
     marked once each. A code inside a legal citation is a reference to follow and is left alone. Codes with no entry stay
     plain, and so do BIS, MOFCOM and METI, which always stand beside their country.
     build/ec-strip.js marks the head strip with the same list (its CODES): change both together. */
  var Codes = {
    // [the code as printed, the entry it opens (data/glossary.json "term", lower case), its family, a test of the place]
    RULES: [
      [/Country Groups? A:\d|A:\d and A:\d|A:\d/, 'country groups', 'A'],
      [/Country Groups? D:\d(?:, D:\d)*(?: and D:\d)?|D:\d(?:, D:\d)* and D:\d|D:\d/, 'country groups', 'D'],
      [/Foreign Direct Product Rule|foreign direct product rule|FDPR/, 'foreign direct product rule'],
      [/Entity List/, 'entity list'],
      // TPP is the US rules' measure, so in the dated list its mark waits for the first US entry (the first "TPP" there is in
      // Japan's rule of March 2025, and the entry speaks of US rules; expert review, 28 Nov 2026)
      [/aggregate TPP|TPP/, 'tpp', '', function (el) { var li = el.closest('.tl-e'), d = li && li.querySelector(':scope > .d'); return !li || !d || /US \(/.test(d.textContent); }],
      [/Validated End[- ]User(?: status)?|VEU/, 'veu'],
      [/ECCN 3A090(?:\.[a-c])?|3A090(?:\.[a-c])?/, '3a090'],
      [/HBM/, 'hbm']
    ],
    CHIPS: [[/FP16|FP8|FP4/, 'fp16, fp8 and fp4'], [/TFLOPS/, 'flops']],
    shown: function (el) { return !!(el && el.getClientRects().length && !el.closest('[hidden]')); },
    /* each code's first match in one piece of text, as [{ at, len, term }]: whole words only, no two over the same letters, and
       none for an entry this view has already marked (done) or the Glossary does not hold */
    find: function (text, codes, done, el) {
      var hits = [], word = /[A-Za-z0-9]/;
      codes.forEach(function (c) {
        var key = c[1] + (c[2] || '');
        if (done[key] || (c[2] && done[c[1]]) || !Tip.def(c[1])) return;
        if (c[3] && el && !c[3](el)) return;
        var m = c[0].exec(text);
        if (!m || word.test(text.charAt(m.index - 1)) || word.test(text.charAt(m.index + m[0].length))) return;
        if (hits.some(function (h) { return m.index < h.at + h.len && h.at < m.index + m[0].length; })) return;
        done[key] = 1;
        hits.push({ at: m.index, len: m[0].length, term: c[1] });
      });
      return hits.sort(function (a, b) { return b.at - a.at; }); // from the end back, so writing one mark moves no other
    },
    // the marks in a sentence the app is about to draw (escaped text with no tag in it)
    html: function (text, codes) {
      this.find(text, codes, {}).forEach(function (h) {
        text = text.slice(0, h.at) + '<button type="button" class="gl-term" data-term="' + esc(h.term) + '" data-code="1">' + text.substr(h.at, h.len) + '</button>' + text.slice(h.at + h.len);
      });
      return text;
    },
    // the marks in one view that is already on the page: els in the page's order, read only where they show
    mark: function (els, codes) {
      var self = this, done = {};
      els.forEach(function (el) {
        if (!self.shown(el)) return;
        // an entry the page already marks here (a term in a state's label on the board) counts as its first place
        $$('.gl-term', el).forEach(function (m) { if (self.shown(m)) done[m.getAttribute('data-term')] = 1; });
        var w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT, null, false), nodes = [], n;
        while ((n = w.nextNode())) nodes.push(n);
        nodes.forEach(function (node) {
          var par = node.parentElement;
          if (!par || par.closest('.gl-term, sup, .sr-only, select, svg, .cf-cite, .cf-ev-cite') || !self.shown(par)) return;
          var text = node.nodeValue;
          self.find(text, codes, done, par).forEach(function (h) {
            // inside a link or a row that is one button, the mark is a span: a button may not nest in either
            var inside = !!par.closest('a, button, .cf-row'), t = document.createElement(inside ? 'span' : 'button');
            if (inside) t.className = 'gl-term gl-term--inline'; else { t.className = 'gl-term'; t.type = 'button'; }
            t.setAttribute('data-term', h.term); t.setAttribute('data-code', '1');
            var rest = node.splitText(h.at); rest.nodeValue = rest.nodeValue.slice(h.len);
            t.textContent = text.substr(h.at, h.len); node.parentNode.insertBefore(t, rest);
          });
        });
      });
    },
    // take a view's marks back out, leaving its text as it was drawn
    clear: function (scope) {
      $$('.gl-term[data-code]', scope).forEach(function (m) { var p = m.parentNode; p.replaceChild(document.createTextNode(m.textContent), m); p.normalize(); });
    },
    /* A panel open on a mark in this view (but for the part named by not): the view's marks wait until the panel shuts, or
       the panel would lose its word. later() keeps one redo for each view, and Tip.hide runs them */
    held: function (scope, not) { var b = Tip.btn; return !!(b && Tip.el && !Tip.el.hidden && b.hasAttribute('data-code') && scope.contains(b) && !(not && b.closest(not))); },
    waits: {},
    later: function (key, fn) { this.waits[key] = fn; },
    flush: function () { var w = this.waits; this.waits = {}; Object.keys(w).forEach(function (k) { w[k](); }); }
  };

  var Tip = {
    el: null, btn: null, defs: null, timer: null, at: 0,
    def: function (term) {
      if (!this.defs) {
        // every term's definition, from terms.js, which every page loads (build/build.js reads them from the Glossary's list)
        this.defs = {};
        var T = (window.CP_TERMS || {}).defs || {};
        Object.keys(T).forEach(function (k) { this.defs[k] = { term: T[k][0], plain: T[k][1] }; }, this);
      }
      return this.defs[term];
    },
    panel: function () {
      if (this.el) return this.el;
      var t = document.createElement('div');
      t.className = 'gl-tip'; t.id = 'gl-tip'; t.hidden = true; t.setAttribute('role', 'tooltip');
      document.body.appendChild(t);
      var self = this;
      t.addEventListener('mouseenter', function () { clearTimeout(self.timer); });
      t.addEventListener('mouseleave', function () { self.hide(); });
      this.el = t; return t;
    },
    show: function (btn) {
      var self = this, d = this.def(btn.getAttribute('data-term'));
      if (!d) return;
      clearTimeout(this.timer);
      var t = this.panel();
      var ds = btn.dataset || {}, slug = String(d.term).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      if (ds.note) { // a rating tag: the band's own sentence, then this stage's test, then the full entry
        t.innerHTML = '<b>' + esc(ds.head || btn.textContent.trim()) + '</b><p>' + esc(ds.note) + '</p>' + (ds.test ? '<p class="gl-tip-test"><span class="label">This stage</span>' + esc(ds.test) + (/[.!?]$/.test(ds.test) ? '' : '.') + '</p>' : '') + '<a href="' + esc(addr('#gl-' + slug)) + '">How ' + esc(String(d.term).toLowerCase()) + ' is rated →</a>';
      } else {
        t.innerHTML = '<b>' + esc(d.term) + '</b><p>' + esc(d.plain) + '</p><a href="' + esc(addr('#gl-' + slug)) + '">Look it up →</a>';
      }
      t.hidden = false;
      this.btn = btn; this.at = Date.now(); btn.setAttribute('aria-describedby', 'gl-tip');
      this.place(btn);
      // focus may scroll the term into view after this frame, so settle the position once more
      if (window.requestAnimationFrame) requestAnimationFrame(function () { if (self.btn === btn) self.place(btn); });
    },
    place: function (btn) {
      var t = this.panel();
      if (narrow()) { // a sheet at the foot of the screen, clear of the specimen strip
        t.classList.add('is-sheet'); t.style.maxHeight = ''; t.style.overflowY = '';
        var st = $('.stage'), h = st ? st.getBoundingClientRect().height : 0;
        t.style.left = ''; t.style.top = ''; t.style.bottom = Math.round(h + 10) + 'px';
        return;
      }
      t.classList.remove('is-sheet'); t.style.bottom = ''; t.style.maxHeight = ''; t.style.overflowY = '';
      var r = btn.getBoundingClientRect(), w = t.offsetWidth, hh = t.offsetHeight;
      var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8));
      /* Above its word, clear of the masthead. Where that would cross the masthead, below its word (design review, 28 Nov
         2026: from the Export Controls strip the panel opened up over the page's title and ran under the masthead). A word in
         a page's head (that strip, the AI Chips sentence) always opens below, clear of the title. A panel with room on
         neither side takes the larger one and scrolls inside it */
      var mast = $('.masthead'), top0 = (mast ? Math.max(0, mast.getBoundingClientRect().bottom) : 0) + 8;
      var above = r.top - hh - 10, roomBelow = window.innerHeight - 8 - (r.bottom + 10), roomAbove = (r.top - 10) - top0, top;
      var head = !!(btn.closest && btn.closest('.ec-a, .aic .head'));
      if (!head && above >= top0) top = above;
      else if (hh <= roomBelow) top = r.bottom + 10;
      else if (head || roomBelow >= roomAbove) { top = r.bottom + 10; t.style.maxHeight = Math.max(120, roomBelow) + 'px'; t.style.overflowY = 'auto'; }
      else { top = top0; t.style.maxHeight = Math.max(120, roomAbove) + 'px'; t.style.overflowY = 'auto'; }
      t.style.left = Math.round(left) + 'px'; t.style.top = Math.round(top) + 'px';
    },
    hide: function () {
      clearTimeout(this.timer);
      if (this.btn) { this.btn.removeAttribute('aria-describedby'); this.btn = null; }
      if (this.el) this.el.hidden = true;
      Codes.flush(); // the marks that waited for the panel to shut (Codes.held)
    },
    // the word under the panel has left the page (the board redrew its row as the list scrolled): the panel goes with it
    lost: function () { if (this.btn && !document.body.contains(this.btn)) this.hide(); },
    later: function () { var self = this; clearTimeout(this.timer); this.timer = setTimeout(function () { self.hide(); }, 220); },
    /* the panel sits at the end of the page, so Tab from a term would never reach its link. While it is open, Tab from the term
       goes into the panel; from its link, Tab goes on to whatever follows the term and Shift+Tab goes back to the term
       (correctness P1-7a; accessibility #18) */
    tab: function (e) {
      var b = this.btn, link = this.el.querySelector('a'), at = document.activeElement;
      if (at === b && !e.shiftKey && link) { e.preventDefault(); link.focus(); return; }
      if (!this.el.contains(at)) return;
      e.preventDefault();
      if (e.shiftKey) { b.focus(); return; }
      var next = this.after(b); this.hide(); (next || b).focus();
    },
    after: function (b) { // the next stop in the page's own order after the term, outside the panel
      var scope = (b.closest && b.closest('.view')) || document.body;
      var all = $$('a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]', scope), i = all.indexOf(b);
      for (var k = i + 1; k < all.length; k++) { var x = all[k]; if (x.tabIndex < 0 || x.closest('[hidden], [inert]') || !x.getClientRects().length) continue; return x; }
      return null;
    },
    init: function () {
      var self = this, term = function (e) { return e.target.closest ? e.target.closest('.gl-term') : null; };
      /* on a phone the panel is a sheet at the foot of the screen, and a tap sends mouseover, which opens it, before its click.
         A term low on the screen then has the sheet open under the finger, and the same tap's click landed on the sheet's link
         and left for the Glossary (UX test, 24 Nov 2026). For half a second after the sheet opens, a tap inside it does nothing.
         This listens first (capture), so neither the link nor the handler below sees that click; a key's click (detail 0) passes */
      document.addEventListener('click', function (e) {
        if (!self.el || self.el.hidden || !self.el.classList.contains('is-sheet') || !self.el.contains(e.target) || e.detail === 0) return;
        if (Date.now() - self.at < 500) { e.preventDefault(); e.stopPropagation(); }
      }, true);
      /* a code's mark inside a link (the Export Controls strip, whose rows are links): on a touch screen a tap on the mark
         opens its panel and does not follow the link, and a tap on the rest of the row follows it (design review, 28 Nov 2026) */
      var touch = window.matchMedia ? window.matchMedia('(hover: none)') : null;
      document.addEventListener('click', function (e) { var b = term(e); if (b && touch && touch.matches && b.hasAttribute('data-code') && b.closest('a')) e.preventDefault(); }, true);
      document.addEventListener('mouseover', function (e) { var b = term(e); if (b) self.show(b); });
      document.addEventListener('mouseout', function (e) { if (term(e)) self.later(); });
      // quiet: Escape hands focus back to the term with the panel shut, so that focus must not open it again
      document.addEventListener('focusin', function (e) { var b = term(e); if (b) { if (self.quiet === b) { self.quiet = null; return; } self.show(b); } else if (self.el && !self.el.contains(e.target)) self.hide(); });
      document.addEventListener('click', function (e) {
        var b = term(e);
        // a tap on a phone sends mouseover (which opens the panel) a moment before its click, so that click must not close it again
        if (b) { if (self.btn === b && self.el && !self.el.hidden) { if (Date.now() - self.at > 500) self.hide(); } else self.show(b); return; }
        if (!self.el || !self.el.contains(e.target)) self.hide();
        else if (e.target.closest && e.target.closest('a')) self.hide(); // its own link (Look it up) leaves the panel behind (correctness P1-5)
      });
      document.addEventListener('keydown', function (e) {
        if (e.key === 'Escape' && self.el && !self.el.hidden) { var b = self.btn; self.hide(); if (b && document.activeElement !== b) { self.quiet = b; b.focus(); } }
        else if (e.key === 'Tab' && !e.altKey && !e.ctrlKey && !e.metaKey && self.el && !self.el.hidden && self.btn) self.tab(e);
      });
      window.addEventListener('hashchange', function () { self.hide(); }); // and so does any move to a new place in the site
      // follow the term while the page scrolls; let go once it has left the screen
      window.addEventListener('scroll', function () {
        if (!self.btn || !self.el || self.el.hidden || self.el.classList.contains('is-sheet')) return;
        if (!document.body.contains(self.btn)) { self.hide(); return; }
        var r = self.btn.getBoundingClientRect(), gone = r.bottom < 0 || r.top > window.innerHeight;
        // a term reached by keyboard is scrolled into view after it opens, so give that scroll a moment
        if (gone && Date.now() - self.at > 600) self.hide(); else self.place(self.btn);
      }, { passive: true });
      window.addEventListener('resize', function () { if (self.btn && self.el && !self.el.hidden) self.place(self.btn); });
    }
  };

  /* ---------------- controls view: threshold map + China exposure (rendered only if the section exists) ---------------- */
  var Controls = {
    built: false,
    activate: function () { if (!this.built) this.build(); if (Geo.built) Geo.sync(); },
    /* #/exposure/<slug>: that firm's chart (id ex-<slug>, written by build/build.js) just under the masthead. A reader who came by a
       link on the page gets focus there, so the next Tab reaches its bars; a short wash of the accent shows which chart it is,
       once the page has settled, and never under reduced motion */
    focusFirm: function (id, jumpIt) { // jumpIt: a first load or an arrival from another view, so no glide
      var el = document.getElementById('ex-' + id), self = this;
      if (!el || !el.closest('#exposure-viz')) return false;
      scrollToEl(el, !jumpIt);
      if (jumpIt) Router.settle(el);
      if (Router.routed && el.focus) { try { el.focus({ preventScroll: true }); } catch (e) { } }
      if (reduced) return true;
      clearTimeout(this.flashT);
      $$('#exposure-viz .ex-flash').forEach(function (x) { x.classList.remove('ex-flash'); });
      var go = function () { self.flashT = setTimeout(function () { el.classList.add('ex-flash'); self.flashT = setTimeout(function () { el.classList.remove('ex-flash'); }, 2000); }, jumpIt ? 250 : 500); };
      if (document.readyState === 'complete') go(); else window.addEventListener('load', go, { once: true });
      return true;
    },
    build: function () { // the China revenue share sub-tab: tooltips on the charts and the table behind the toggle
      this.built = true;
      var ex = DATA.exposure || [];
      var viz = $('#exposure-viz');
      if (viz && viz.firstElementChild) { // tooltips on the exposure charts
        var tip = document.createElement('div'); tip.className = 'ex-tip'; tip.hidden = true; document.body.appendChild(tip);
        var fmtU = function (v, u) { return Number(v).toLocaleString('en-US') + u; };
        var showTip = function (c) {
          // the row's currency names its unit ("USD million", "JPY billion"): the code goes in front, the unit after each amount
          var d = c.dataset, cu = d.cur || '', u = /billion/i.test(cu) ? 'bn' : /thousand/i.test(cu) ? 'k' : 'm', cur = cu.replace(/\s*(million|billion|thousand)\s*/i, '');
          var money = d.china && d.total ? ' · ' + (cur ? cur + ' ' : '') + fmtU(d.china, u) + ' of ' + fmtU(d.total, u) : '';
          tip.innerHTML = '<b>' + esc(d.firm) + ' · ' + esc(d.fy) + '</b>China was ' + esc(d.share) + '% of revenue' + money + (d.basis ? '<br>' + esc(d.basis) : '');
          tip.hidden = false;
          var r = c.getBoundingClientRect(), x = r.left + r.width / 2 + window.scrollX, y = r.top + window.scrollY;
          tip.style.left = Math.max(8, Math.min(x - tip.offsetWidth / 2, window.scrollX + window.innerWidth - tip.offsetWidth - 8)) + 'px';
          tip.style.top = (y - tip.offsetHeight - 10) + 'px';
        };
        // the tip stays while the pointer crosses onto it, and Escape closes it (WCAG 1.4.13; accessibility #10)
        var tipT = null, hideSoon = function () { clearTimeout(tipT); tipT = setTimeout(function () { tip.hidden = true; }, 260); };
        tip.addEventListener('mouseenter', function () { clearTimeout(tipT); });
        tip.addEventListener('mouseleave', function () { clearTimeout(tipT); tip.hidden = true; });
        document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !tip.hidden) { clearTimeout(tipT); tip.hidden = true; } });
        viz.addEventListener('mouseover', function (e) { var c = e.target.closest && e.target.closest('[data-firm]'); if (c) { clearTimeout(tipT); showTip(c); } });
        viz.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest('[data-firm]')) hideSoon(); });
        viz.addEventListener('focusin', function (e) { var a = e.target.closest ? e.target.closest('a') : null, c = a ? a.querySelector('[data-firm]') : null; if (c) showTip(c); }); // a bar's link; the chart itself, focused by its address, shows none
        viz.addEventListener('focusout', function () { tip.hidden = true; });
      }
      var et = $('#exposure-table');
      if (et && ex.length) {
        var firms = {}, years = {};
        ex.forEach(function (r) { (firms[r.firm] = firms[r.firm] || {})[r.fiscalYear] = r; years[r.fiscalYear] = 1; });
        var ys = Object.keys(years).sort();
        var meta = {}; ex.forEach(function (r) { meta[r.firm] = r; });
        var order = Object.keys(firms).sort(function (a, b) { var la = firms[a][ys[ys.length - 1]] || {}, lb = firms[b][ys[ys.length - 1]] || {}; return (lb.chinaShare || 0) - (la.chinaShare || 0); });
        // how a firm counts China, in a few words (build/build.js reads the basis the same way for the charts)
        var basisShort = function (b) { b = (b || '').toLowerCase(); if (!b) return ''; if (/ship-to|ship to|destination|fab\)/.test(b)) return 'counted where it ships'; if (/bill|invoice/.test(b)) return 'counted where it is billed'; if (/headquarters/.test(b)) return 'counted by headquarters'; if (/seat|licen/.test(b)) return 'counted by license seats'; if (/used|usage/.test(b)) return 'counted where it is used'; if (/own operating|operating units|own units/.test(b)) return 'counted by own units'; return 'counted by customer location'; };
        var firstLine = function (b) { var t = String(b || ''), i = t.indexOf('. '); return i > 0 ? t.slice(0, i + 1) : t; }; // the basis itself, without "Share computed from..."
        et.innerHTML = '<thead><tr><th>Firm</th>' + ys.map(function (y) { return '<th>' + esc(y) + '</th>'; }).join('') + '</tr></thead><tbody>' + order.map(function (f) {
          var m = meta[f];
          // a firm can change how it counts China between years (Nvidia: billing location to FY2023, customer headquarters from FY2024):
          // the row names every basis with its years, each cell names its own, and a dashed rule marks the first year of a new one
          var segs = [];
          ys.forEach(function (y) { var r = firms[f][y]; if (!r || r.chinaShare == null || !r.basis) return; var k = basisShort(r.basis), last = segs[segs.length - 1]; if (!last || last.k !== k) segs.push({ k: k, from: y, to: y, text: firstLine(r.basis) }); else last.to = y; });
          var starts = {}; segs.forEach(function (sg, i) { if (i) starts[sg.from] = 1; });
          var label = segs.length > 1 ? segs.map(function (sg, i) { var w = i ? sg.k.replace(/^counted /, '') : sg.k; return i === segs.length - 1 ? w + ' from ' + sg.from : (i ? w + ' ' + sg.from + ' to ' + sg.to : w + ' to ' + sg.to); }).join(', ') : (m.basis ? basisShort(m.basis) : '');
          var rowTitle = segs.length > 1 ? segs.map(function (sg) { return sg.from + (sg.to !== sg.from ? ' to ' + sg.to : '') + ': ' + sg.text; }).join(' ') : (m.basis || '');
          // the firm's highest year, garnet as in its panel, among the years counted the way it counts now
          var since = segs.length ? segs[segs.length - 1].from : ys[0], peak = 0;
          ys.forEach(function (y) { var r = firms[f][y]; if (y >= since && r && r.chinaShare != null) peak = Math.max(peak, r.chinaShare); });
          return '<tr><td title="' + esc(rowTitle) + '">' + esc(f) + '<small>' + esc(m.category || '') + ' · ' + esc(cname(m.country)) + (label ? ' · ' + esc(label) : '') + '</small></td>' + ys.map(function (y) {
            var r = firms[f][y]; if (!r || r.chinaShare == null) return '<td><span class="cell zero" title="Not filed for this year" aria-label="Not filed for this year">·</span></td>';
            var brk = starts[y], basis = r.basis ? 'Counted: ' + firstLine(r.basis) : '';
            var tip = [r.chinaRevenue != null ? r.chinaRevenue.toLocaleString('en-US') + ' of ' + (r.totalRevenue || 0).toLocaleString('en-US') + ' ' + (r.currency || '') : '', r.note || '', (brk ? 'New basis from this year. ' : '') + basis].filter(Boolean).join(' · ');
            return '<td' + (brk ? ' style="border-left:2px dashed var(--ink-2)"' : '') + '>' + (brk ? '<span class="sr-only">The firm counts China differently from this year. </span>' : '') + '<a class="cell' + (y >= since && r.chinaShare === peak ? ' is-peak' : '') + '" style="--v:' + Math.round(Math.min(100, r.chinaShare) * 1.6) + '" href="' + safeUrl(r.source) + '" target="_blank" rel="noopener" aria-label="' + esc(f) + ' ' + esc(y) + ': ' + esc(String(r.chinaShare)) + ' percent from China, opens the filing" title="' + esc(tip) + '">' + (r.chinaRevenue != null ? r.chinaShare.toFixed(1) : String(r.chinaShare)) + '%</a></td>'; // a share the filing gives only as a percentage prints as filed (build/exposure.js shareText)
          }).join('') + '</tr>';
        }).join('') + '</tbody>';
      }
    }
  };

  /* ---------------- research tools: search, permalinks, dataset export, citation ---------------- */
  /* ---------------- keyboard aids: the skip link, Tab clear of the fixed bars, Home on the home page, and the heading a search
     result or a Contents link lands on (started from Tools.init) ---------------- */
  var Keys = {
    init: function () {
      var root = document.documentElement, self = this;
      // while the reader moves by Tab, html.kb turns on the scroll padding that keeps a focused control clear of the masthead and
      // the phone strip (src/styles.css); a pointer or a touch turns it off, so their jumps land where they always have
      document.addEventListener('keydown', function (e) { if (e.key === 'Tab') root.classList.add('kb'); }, true);
      document.addEventListener('pointerdown', function () { root.classList.remove('kb'); }, true);
      // the skip link moves focus to the main column and leaves the address alone, so the route stays as it was
      var skip = $('.skip'), main = $('#main');
      if (skip && main) skip.addEventListener('click', function (e) { e.preventDefault(); self.focus(main); });
      // Intro while on the Introduction's page: back to the top, as the wordmark goes home, with focus on the title there (the
      // walk's own address follows the page back to its top, src/modules/walk.js)
      var intro = $('.tabs a[data-view="walk"]');
      if (intro) intro.addEventListener('click', function (e) {
        if (PAGE.kind !== INTRO || Router.current !== 'walk' || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
        self.focus(self.title($('.view[data-view="walk"]')));
      });
    },
    shown: function (el) { return !!el && !el.closest('[hidden]') && el.getClientRects().length > 0; },
    // the view's own title: an h1, or for the views that share the home page a level-one heading in a paragraph (.vt), so the page
    // carries one h1 (28 Oct 2026; the chain also holds the printed cover's)
    title: function (view) { return view ? $$('h1, .vt[aria-level="1"]', view).filter(this.shown)[0] || null : null; },
    focus: function (el) {
      if (!el) return;
      if (!el.matches('a[href], button, input, select, textarea, [tabindex]')) el.setAttribute('tabindex', '-1');
      try { el.focus({ preventScroll: true }); } catch (e) { try { el.focus(); } catch (e2) { } }
    },
    /* after a search result or a Contents link is followed, focus goes to the heading of the place it lands on: a chapter's
       title, a section's heading, a Glossary term, an event, or the view's own title. A place that takes focus itself (a
       flashcard, a firm's chart) keeps it */
    land: function (href) {
      var self = this;
      setTimeout(function () {
        var a = document.activeElement; if (a && a !== document.body && a !== document.documentElement) return;
        var h = href || '', el = null, m;
        if (/^#\/walk\/[^?#\/]+$/.test(h)) el = document.getElementById(dec(h.slice(1)));
        else if (/^#\/controls\/./.test(h)) el = $('.timeline .is-target');
        else if ((m = /^#\/exposure\/([^?#\/]+)/.exec(h))) el = document.getElementById('ex-' + dec(m[1]).toLowerCase());
        else if (/^#[^\/]/.test(h)) el = document.getElementById(dec(h.slice(1)));
        var view = $$('.view').filter(function (v) { return !v.hidden; })[0];
        if (!self.shown(el) || !view || !view.contains(el)) el = self.title(view);
        else if (!/^H[1-6]$/.test(el.tagName)) el = $$('h1, h2, h3, h4, h5, h6, dt', el).filter(self.shown)[0] || el;
        self.focus(el);
      }, 150);
    }
  };

  var Tools = {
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
            if (away(h.href)) { if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return; e.preventDefault(); self.close(true); go(h.href, { chip: h.chip, q: h.q, card: h.card, land: h.href }); return; }
            self.close(true); Keys.land(h.href); if (h.href === location.hash) setTimeout(function () { Router.route(); }, 0); /* the address is already this one, so no hashchange will come: go there anyway */ if (h.chip) setTimeout(function () { Landscape.openCard(h.chip, { show: true }); }, 60); /* a chip opens its card on the chart and adds nothing */ if (h.q) setTimeout(function () { Suppliers.show({ q: h.q }); }, 60); /* the whole filter, so a country or stage left from an earlier visit cannot hide the firm */ if (h.el) setTimeout(function () { h.el.scrollIntoView({ block: 'center' }); }, 60); if (h.card && self.openCard) setTimeout(function () { self.openCard(h.card.id, h.card.i); }, 60); }); });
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
    },
    init: function () {
      var self = this;
      // search button in the masthead. Since 26 Nov 2026 it is in the page's markup (src/template.html), out of sight until boot,
      // so the tabs keep their place as the page boots (made here, they moved left by its width half a second in). A page
      // without it gets one made here, as before
      var nav = $('.tabs'), btn = $('.tabs .search-btn'), made = !btn;
      if (made) {
        btn = document.createElement('button'); btn.type = 'button'; btn.className = 'search-btn'; btn.setAttribute('aria-label', 'Search'); btn.title = 'Search (Ctrl+K, or press /)';
        btn.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
      }
      btn.addEventListener('click', function () { self.open(); });
      ['pointerenter', 'focus', 'touchstart'].forEach(function (t) { btn.addEventListener(t, function () { need('search.js'); }, { passive: true }); }); // the index is fetched as the reader heads for it
      if (nav && made) nav.insertBefore(btn, $('.theme-toggle'));
      Keys.init();
      // the readable pages' masthead has a search button too, a link here with ?search=1 (build/masthead.js): the
      // dialog opens as the page comes up, and the address drops the flag, so a reload or Back does not open it again
      if (/[?&]search=1(&|$)/.test(location.search)) {
        try { history.replaceState(history.state, '', location.pathname + location.search.replace(/([?&])search=1(&|$)/, '$1').replace(/[?&]$/, '') + location.hash); } catch (e) { }
        setTimeout(function () { self.open(); }, 0);
      }
      // Escape closes the dialog wherever focus is (the panel, a result, or nowhere after a click on its text). It is heard first
      // and goes no further, so the Contents sheet under it stays open
      document.addEventListener('keydown', function (e) { if (e.key !== 'Escape') return; var b = $('#cp-search'); if (!b || b.hidden) return; e.preventDefault(); e.stopImmediatePropagation(); self.close(); }, true);
      document.addEventListener('keydown', function (e) { var k = e.key || '', a = document.activeElement || document.body; if ((e.ctrlKey || e.metaKey) && k.toLowerCase() === 'k') { e.preventDefault(); self.open(); } if (k === '/' && !/INPUT|TEXTAREA|SELECT/.test(a.tagName || '') && !a.isContentEditable) { e.preventDefault(); self.open(); } });
      // end-of-chapter flashcards: one card at a time. "Show answer" turns a card over and "Show question" turns it back;
      // marking a card moves on; Previous and Next revisit cards (Next only to cards already marked); the end lists the takeaways.
      // Each deck keeps its marks and its last score on this device (localStorage "cp-fc-<chapter id>", and "cp-fc-intro" for the
      // deck that ends Start here): a reader who comes back finds the cards marked as they left them and "Last time: 3 of 4
      // known." in place of the instruction, and Start over forgets both. Every storage call is guarded, so without storage
      // the deck works the same and simply forgets.
      // A chapter's deck also spaces its cards out (owner, 21 Nov 2026: the Review mockup, built "chapter wise, not on the main
      // page"). Each mark sets the day its card comes back: the next day after "Didn't know", 3 days after "Knew it", then 7,
      // then 21 for a card known again once it was due (known before it was due, it keeps its interval). The answer side says
      // so over the two marks. A reader who finished the deck before and returns once a card is due finds the deck open on the
      // due cards, those marked "Didn't know" first, under "1 of 4 cards due." and a Whole deck button; that round ends on the
      // deck's squares in place of the score, and every finished round says when the next card is due. Start over clears the
      // marks and the score and keeps each card's day back, which the next marks set again. Start here's deck (data-deck) is
      // not spaced, and without working storage no deck is: it then behaves exactly as before.
      var FC_DAYS = [3, 7, 21], FC_MONTH = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var FC = {
        parts: function (fc) { return { deck: $('.fc-deck', fc), cards: $$('.fc-card', fc), dots: $$('.fc-dots i', fc), nav: $('.fc-nav', fc), end: $('.fc-end', fc) }; },
        cur: function (p) { for (var j = 0; j < p.cards.length; j++) if (!p.cards[j].hidden) return j; return 0; },
        flip: function (card, back) { card.classList.toggle('is-flipped', back); $('.fc-front', card).inert = back; $('.fc-back', card).inert = !back; },
        // the round's cards in order: the whole deck, or in a due round the due cards (fc._q)
        queue: function (fc) { return fc._q || FC.parts(fc).cards.map(function (c, j) { return j; }); },
        // a card Next may step past: one already marked, or in a due round one marked again in this round
        done: function (fc, i) { return fc._due ? !!(fc._ans && fc._ans[i]) : FC.parts(fc).cards[i].hasAttribute('data-known'); },
        go: function (fc, i, focusShow, quiet) { // quiet: set the deck up without touching focus (a deck restored as the page loads)
          var p = FC.parts(fc);
          p.end.hidden = true; p.deck.hidden = false; p.nav.hidden = false;
          p.cards.forEach(function (c, j) { c.hidden = j !== i; FC.flip(c, false); });
          p.dots.forEach(function (d, j) { var kn = p.cards[j].getAttribute('data-known'); d.className = j === i ? 'on' : kn === '1' ? 'k' : kn === '0' ? 'm' : ''; });
          var prev = $('.fc-prev', fc), next = $('.fc-next', fc);
          prev.disabled = FC.queue(fc).indexOf(i) <= 0; next.disabled = !FC.done(fc, i);
          if (quiet) return;
          var a = document.activeElement;
          if (focusShow || !a || a.disabled || !fc.contains(a) || a.closest('[hidden]')) { var f = $('.fc-show', p.cards[i]); if (f) f.focus({ preventScroll: true }); }
        },
        // the deck's name: its own data-deck where it has one (Start here's, which sits in no chapter), else its chapter's id
        id: function (fc) { return fc.getAttribute('data-deck') || (fc.closest('.chapter') || {}).id || 'geopolitics'; },
        key: function (fc) { return 'cp-fc-' + FC.id(fc); },
        // a short fingerprint of the deck's questions, so marks kept for an earlier version of the cards are not put on new ones
        sig: function (fc) { var s = FC.parts(fc).cards.map(function (c) { return ($('.fc-q', c) || {}).textContent || ''; }).join('|'), h = 5381; for (var j = 0; j < s.length; j++) h = ((h * 33) ^ s.charCodeAt(j)) >>> 0; return h.toString(36); },
        // what this device kept for the deck, or null: nothing kept, storage blocked, or a deck whose cards have changed since
        read: function (fc) {
          var s = null;
          try { s = JSON.parse(localStorage.getItem(FC.key(fc)) || 'null'); } catch (e) { return null; }
          return s && Array.isArray(s.marks) && s.marks.length === FC.parts(fc).cards.length && s.sig === FC.sig(fc) ? s : null;
        },
        // done: the round is over, and its score becomes the last one; fresh: Start over, which drops the last score
        save: function (fc, done, fresh) {
          var marks = FC.parts(fc).cards.map(function (c) { var k = c.getAttribute('data-known'); return k === '1' || k === '0' ? k : ''; });
          var last = done ? { known: marks.filter(function (k) { return k === '1'; }).length, total: marks.length, day: localISO() } : fresh ? null : (FC.read(fc) || {}).last;
          var keep = { sig: FC.sig(fc), marks: marks }; if (last) keep.last = last;
          if (fc._plan) { keep.due = fc._plan.due; keep.step = fc._plan.step; }
          try { localStorage.setItem(FC.key(fc), JSON.stringify(keep)); } catch (e) { }
        },
        forget: function (fc) {
          if (fc._plan) FC.save(fc, false, true); // a spaced deck keeps each card's day back
          else try { localStorage.removeItem(FC.key(fc)); } catch (e) { }
          FC.lastLine(fc, null);
        },
        // storage that takes a write, tried once per page: the spacing waits on it
        ok: function () { if (FC._ok == null) { try { localStorage.setItem('cp-fc-try', '1'); localStorage.removeItem('cp-fc-try'); FC._ok = true; } catch (e) { FC._ok = false; } } return FC._ok; },
        spaced: function (fc) { return !fc.hasAttribute('data-deck') && FC.ok(); },
        plus: function (day, n) { var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || ''); return m ? localISO(new Date(+m[1], +m[2] - 1, +m[3] + n)) : ''; },
        // "today" (a card already due, left unmarked in a round begun from a search result), "tomorrow", or the day and month
        // ("23 November")
        when: function (day) { if (day <= localISO()) return 'today'; if (day === FC.plus(localISO(), 1)) return 'tomorrow'; var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(day || ''); return m ? +m[3] + ' ' + FC_MONTH[+m[2] - 1] : ''; },
        // each card's day back and its run of "Knew it" (s.due, s.step), checked; a deck kept before the spacing counts from the
        // day of its last round
        plan: function (fc, s) {
          var n = FC.parts(fc).cards.length, iso = /^\d{4}-\d{2}-\d{2}$/, due = [], step = [];
          var good = !!s && Array.isArray(s.due) && Array.isArray(s.step) && s.due.length === n && s.step.length === n
            && s.due.every(function (d) { return d === '' || iso.test(d); }) && s.step.every(function (k) { return k === 0 || k === 1 || k === 2 || k === 3; });
          var from = s && s.last && iso.test(s.last.day || '') ? s.last.day : '';
          for (var j = 0; j < n; j++) {
            if (good) { due.push(s.due[j]); step.push(s.step[j]); continue; }
            var k = s ? s.marks[j] : '';
            due.push(from && (k === '1' || k === '0') ? FC.plus(from, k === '1' ? FC_DAYS[0] : 1) : '');
            step.push(from && k === '1' ? 1 : 0);
          }
          return { due: due, step: step };
        },
        // what a mark on card j sets, from the plan as the page opened (fc._was), so marking a card twice in one visit counts once
        next: function (fc, j, known) {
          var w = fc._was, today = localISO(), was = !w.due[j] || w.due[j] <= today;
          var k = known ? (was ? Math.min(w.step[j] + 1, FC_DAYS.length) : Math.max(w.step[j], 1)) : 0;
          return { step: k, due: FC.plus(today, known ? FC_DAYS[k - 1] : 1) };
        },
        soonest: function (fc) { return fc._plan ? fc._plan.due.filter(Boolean).sort()[0] || '' : ''; },
        sub: function (fc) { var sub = $('.rv-sub', fc); if (sub && sub._intro == null) sub._intro = sub.textContent; return sub; },
        // the quiet line beside the deck's title: the instruction, or for a reader who has finished the deck before, that score,
        // and in a spaced deck with nothing due the day the next card is
        lastLine: function (fc, last, back) {
          var sub = FC.sub(fc); if (!sub) return;
          var n = FC.parts(fc).cards.length, ok = !!last && last.total === n && last.known >= 0 && last.known <= n && Math.floor(last.known) === last.known;
          sub.textContent = ok ? 'Last time: ' + last.known + ' of ' + n + ' known.' + (back ? ' Next card due ' + FC.when(back) + '.' : '') : sub._intro;
          sub.classList.toggle('fc-last', ok);
        },
        // a due round's line: how many cards are due, and the whole deck as the other way through
        dueLine: function (fc) {
          var sub = FC.sub(fc); if (!sub) return;
          sub.textContent = fc._q.length + ' of ' + FC.parts(fc).cards.length + ' cards due. ';
          var b = document.createElement('button'); b.type = 'button'; b.className = 'fc-link fc-whole'; b.textContent = 'Whole deck';
          sub.appendChild(b); sub.classList.add('fc-last');
        },
        // the answer side's line over the two marks: when each brings this card back (the marks are described by it)
        hints: function (fc) {
          FC.parts(fc).cards.forEach(function (c, j) {
            // (the line stands in the built card, unseen, so the card is as tall before this as after: build/build.js deckHTML)
            var foot = $('.fc-back .fc-row--foot', c), w = $('.fc-when', c); if (!foot || (w && !w.hasAttribute('data-wait'))) return;
            if (!w) { w = document.createElement('p'); w.className = 'fc-when'; foot.parentNode.insertBefore(w, foot); }
            w.removeAttribute('data-wait'); w.id = fc.id + '-when-' + (j + 1);
            w.textContent = 'Knew it: back in ' + FC_DAYS[FC.next(fc, j, true).step - 1] + ' days. Didn’t know: back tomorrow.';
            $$('.fc-mark', foot).forEach(function (b) { b.setAttribute('aria-describedby', w.id); });
          });
        },
        // a reader coming back: the marks go back on the cards and the deck opens at the first card not yet marked, or at the
        // first card when the round was finished, so the deck starts again with the dots showing last time's marks; a spaced
        // deck finished before opens on its due cards when it has any
        restore: function (fc) {
          var s = FC.read(fc), p = FC.parts(fc), at = -1;
          fc._q = null; fc._due = false;
          if (FC.spaced(fc)) { fc._plan = FC.plan(fc, s); fc._was = { due: fc._plan.due.slice(), step: fc._plan.step.slice() }; FC.hints(fc); }
          else $$('.fc-when[data-wait]', fc).forEach(function (w) { w.parentNode.removeChild(w); }); // (no storage to space the deck with: the line and its place go, as before)
          if (!s) return;
          p.cards.forEach(function (c, j) { var k = s.marks[j]; if (k === '1' || k === '0') c.setAttribute('data-known', k); else if (at < 0) at = j; });
          var today = localISO(), d = fc._plan ? fc._plan.due : [];
          var due = fc._plan && s.last ? p.cards.map(function (c, j) { return j; }).filter(function (j) { return d[j] && d[j] <= today; }) : [];
          if (due.length) {
            // those marked "Didn't know" first, then the longest due, then the deck's order
            due.sort(function (a, b) { return (s.marks[b] === '0') - (s.marks[a] === '0') || (d[a] < d[b] ? -1 : d[a] > d[b] ? 1 : a - b); });
            fc._q = due; fc._due = true; fc._ans = {};
            FC.go(fc, due[0], false, true);
            FC.dueLine(fc);
            return;
          }
          FC.go(fc, at < 0 ? 0 : at, false, true);
          FC.lastLine(fc, s.last, fc._plan && s.last ? FC.soonest(fc) : '');
        },
        // the whole deck in place of the due cards
        whole: function (fc) { if (!fc._due) return; fc._due = false; fc._q = null; FC.lastLine(fc, (FC.read(fc) || {}).last); },
        finish: function (fc) {
          var p = FC.parts(fc), k = p.cards.filter(function (x) { return x.getAttribute('data-known') === '1'; }).length, due = !!fc._due;
          p.deck.hidden = true; p.nav.hidden = true; p.end.hidden = false;
          var big = $('.fc-big', p.end);
          big.textContent = k + '/' + p.cards.length; big.hidden = due;
          // a due round ends on the deck's squares as the reader left them, in place of the score
          var tally = $('.fc-tally', p.end);
          if (due && !tally) { tally = document.createElement('span'); tally.className = 'fc-dots fc-tally'; tally.setAttribute('role', 'img'); big.parentNode.insertBefore(tally, big); }
          if (tally) {
            tally.hidden = !due;
            tally.innerHTML = p.cards.map(function (c) { var kn = c.getAttribute('data-known'); return kn === '1' ? '<i class="k"></i>' : kn === '0' ? '<i class="m"></i>' : '<i></i>'; }).join('');
            tally.setAttribute('aria-label', k + ' of ' + p.cards.length + ' known');
          }
          // an idea marked "Didn't know" stays at full strength and gains the link back to its section; the label says so
          var missed = 0;
          $$('.rv-keep li', p.end).forEach(function (li, j) {
            $$('.fc-more', li).forEach(function (a) { a.remove(); }); // a deck taken again starts clean
            li.classList.remove('miss');
            var c = p.cards[j];
            if (!c || c.getAttribute('data-known') === '1') return;
            var re = $('.fc-more', c);
            if (re) { missed++; li.appendChild(document.createTextNode(' ')); li.appendChild(re.cloneNode(true)); }
          });
          // a chapter's deck links back to a section, Start here's to a chapter (data-reread)
          var tail = missed ? 'Each idea marked “Didn’t know” ends with a link to ' + (fc.getAttribute('data-reread') || 'reread its section') + '.' : '';
          FC.save(fc, true);
          // a spaced deck says when its next card comes back: beside a due round's squares, on its own line under a score
          var back = FC.soonest(fc), when = back ? 'Next card due ' + FC.when(back) + '.' : '';
          $('.fc-score-t', p.end).textContent = due ? (tail && when ? tail + ' ' + when : tail || when) : k === p.cards.length ? 'known.' : missed ? 'known. ' + tail : 'known.';
          p.end.classList.toggle('fc-end--due', due);
          if (fc._plan) {
            var nx = $('.fc-due-next', p.end);
            if (!nx) { nx = document.createElement('p'); nx.className = 'fc-due-next'; big.parentNode.parentNode.insertBefore(nx, big.parentNode.nextSibling); }
            nx.textContent = due ? '' : when; nx.hidden = due || !when;
          }
          if (due) FC.lastLine(fc, null); // the due line has done its work
          var rs = $('.fc-reset', p.end); if (rs) rs.focus({ preventScroll: true });
          // a due round counts apart from a whole deck finished, so "Flashcards finished" keeps meaning what it meant
          if (window.goatcounter && window.goatcounter.count) try { window.goatcounter.count(due ? { path: 'flashcards/' + FC.id(fc) + '/review/' + k, title: 'Flashcards reviewed', event: true } : { path: 'flashcards/' + FC.id(fc) + '/' + k, title: 'Flashcards finished', event: true }); } catch (err) {}
        },
        step: function (fc, d) {
          var p = FC.parts(fc), i = FC.cur(p), q = FC.queue(fc), at = q.indexOf(i);
          if (d < 0 && at > 0) FC.go(fc, q[at - 1]);
          if (d > 0 && FC.done(fc, i)) { if (at >= 0 && at + 1 < q.length) FC.go(fc, q[at + 1]); else FC.finish(fc); }
        }
      };
      document.addEventListener('click', function (e) {
        var t = e.target.closest ? e.target : null; if (!t) return;
        var fc = t.closest('.fc'); if (!fc) return;
        var card = t.closest('.fc-card');
        if (t.closest('.fc-show')) {
          FC.flip(card, true);
          setTimeout(function () { var k = $('.fc-mark[data-known="1"]', card); if (k) k.focus({ preventScroll: true }); }, reduced ? 0 : 260);
          return;
        }
        if (t.closest('.fc-flipback')) {
          FC.flip(card, false);
          setTimeout(function () { var f = $('.fc-show', card); if (f) f.focus({ preventScroll: true }); }, reduced ? 0 : 260);
          return;
        }
        var m = t.closest('.fc-mark');
        if (m) {
          var i = +card.getAttribute('data-i'), q = FC.queue(fc), at = q.indexOf(i), known = m.getAttribute('data-known') === '1';
          card.setAttribute('data-known', known ? '1' : '0');
          if (fc._plan) { var nx = FC.next(fc, i, known); fc._plan.due[i] = nx.due; fc._plan.step[i] = nx.step; }
          if (fc._due) fc._ans[i] = 1;
          if (at >= 0 && at + 1 < q.length) { FC.save(fc); FC.go(fc, q[at + 1], true); } else FC.finish(fc);
          return;
        }
        if (t.closest('.fc-prev')) { FC.step(fc, -1); return; }
        if (t.closest('.fc-next')) { FC.step(fc, 1); return; }
        if (t.closest('.fc-whole')) { FC.whole(fc); FC.go(fc, 0, true); return; }
        if (t.closest('.fc-back-to-cards')) { var qq = FC.queue(fc); FC.go(fc, qq[qq.length - 1], true); return; }
        if (t.closest('.fc-reset')) {
          FC.parts(fc).cards.forEach(function (c) { c.removeAttribute('data-known'); });
          fc._due = false; fc._q = null;
          FC.forget(fc);
          FC.go(fc, 0, true);
        }
      });
      $$('.fc').forEach(function (fc) { FC.restore(fc); });
      // a search result for one card: the deck opens at that card, question side up, with focus on "Show answer" (a due round
      // gives way to the whole deck)
      self.openCard = function (id, i) { var fc = document.getElementById(id); if (fc && fc.classList.contains('fc') && FC.parts(fc).cards[i]) { FC.whole(fc); FC.go(fc, i, true); } };
      // the arrow keys step through a deck while focus is inside it
      document.addEventListener('keydown', function (e) {
        if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
        if (e.altKey || e.ctrlKey || e.metaKey || e.shiftKey) return;
        var fc = e.target && e.target.closest ? e.target.closest('.fc') : null;
        if (!fc || $('.fc-deck', fc).hidden) return;
        e.preventDefault(); FC.step(fc, e.key === 'ArrowLeft' ? -1 : 1);
      });
      // copy a chapter's share link (its own page, which unfurls with a card); the link's href is that page, so a
      // modified click (new tab, new window) opens it instead
      document.addEventListener('click', function (e) {
        var b = e.target.closest ? e.target.closest('.ch-copy') : null;
        if (!b) return;
        if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button) return;
        e.preventDefault();
        var url = b.getAttribute('data-copy'), done = function () { b.style.minWidth = b.offsetWidth + 'px'; b.textContent = 'Copied'; b.setAttribute('data-done', '1'); setTimeout(function () { b.textContent = 'Link to chapter'; b.style.minWidth = ''; b.removeAttribute('data-done'); }, 1600); }; // the width holds, so Cite does not slide under a second click
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () { window.prompt('Copy this link', url); });
        else window.prompt('Copy this link', url);
      });
      // heading permalinks
      // heading permalinks: the "#" that appears on hover copies the section's full address and sets the hash. A chapter's
      // sections are h2 and its subsections h3 since 29 Oct 2026 (build/build.js markdown(); h3 and h4 before)
      var canon = $('link[rel="canonical"]'), base = canon && canon.href ? canon.href.replace(/#.*$/, '') : location.href.replace(/#.*$/, '');
      // (each is in the built page from the first paint, its "#" printed by the style sheet, so no heading takes another line as
      // this runs: build/build.js markdown(), PRE. Here it takes its "#" as text; a heading without one gets it made)
      $$('.chapter .prose h2[id], .chapter .prose h3[id]').forEach(function (h) { var a = $('.permalink', h); if (!a) { a = document.createElement('a'); a.className = 'permalink'; h.appendChild(a); } a.href = '#' + h.id; a.setAttribute('aria-label', 'Copy a link to this section'); a.title = 'Copy link'; a.textContent = '#'; });
      document.addEventListener('click', function (e) {
        var a = e.target.closest ? e.target.closest('.permalink') : null;
        if (!a) return;
        var url = base + a.getAttribute('href'), done = function () { a.textContent = 'Copied'; a.setAttribute('data-done', '1'); setTimeout(function () { a.textContent = '#'; a.removeAttribute('data-done'); }, 1600); };
        if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(url).then(done, function () {});
      });
      // a sticky rail taller than the window scrolls, and macOS hides its scrollbar: while rows wait below, its foot fades
      // (data-more; src/modules/chapter.css). A rail that fits draws no fade (design10 chapter P2.3, 29 Oct 2026)
      var rails = $$('.chapter .ch-rail'), railT = 0, railMore = function () { railT = 0; rails.forEach(function (r) { if (r.scrollHeight - r.scrollTop - r.clientHeight > 1) r.setAttribute('data-more', ''); else r.removeAttribute('data-more'); }); };
      if (rails.length) {
        var railSoon = function () { if (!railT) railT = requestAnimationFrame(railMore); };
        rails.forEach(function (r) { r.addEventListener('scroll', railSoon, { passive: true }); });
        addEventListener('resize', railSoon); addEventListener('scroll', railSoon, { passive: true });
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(railMore);
        railMore();
      }
      // dataset export buttons (copy to clipboard: JSON or CSV)
      var copy = function (text, btn, label) { var done = function (ok) { btn.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(function () { btn.textContent = label; }, 2000); }; if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false); };
      var toCSV = function (rows) { if (!rows.length) return ''; var cols = []; rows.forEach(function (r) { Object.keys(r).forEach(function (k) { if (cols.indexOf(k) < 0) cols.push(k); }); }); var q = function (v) { if (v == null) return ''; if (typeof v === 'object') v = JSON.stringify(v); return String(v).replace(/[\t\n\r]+/g, ' '); }; return cols.join('\t') + '\n' + rows.map(function (r) { return cols.map(function (c) { return q(r[c]); }).join('\t'); }).join('\n'); }; // tab-separated, so a spreadsheet splits the columns on paste
      // quiet: what the bar copies, in a word ("board"). The bar is then one quiet line at the foot of what it copies, "Copy the
      // board · Table · JSON", after the anchor (where 'after') or inside it, last ('append'). It may start empty: the AI Chips
      // selection fills its live array, and that page hides the line while nothing is picked (src/modules/chips.css)
      var addExport = function (anchorSel, name, rows, where, quiet) {
        var get = typeof rows === 'function' ? rows : function () { return rows; }; // a function means: whatever the table currently shows
        var host = $(anchorSel); if (!host || !get() || (!quiet && !get().length)) return;
        var place = function (bar) { if (where === 'after') host.insertAdjacentElement('afterend', bar); else if (where === 'append') host.appendChild(bar); else host.insertAdjacentElement('beforebegin', bar); };
        if (quiet) {
          var q = document.createElement('div'); q.className = 'export-bar xq';
          q.innerHTML = '<span class="xq-k" aria-hidden="true">Copy the ' + esc(quiet) + '</span>' +
            '<button type="button" class="btn ghost"><span class="sr-only">Copy the ' + esc(quiet) + ' as a </span>Table</button><span class="xq-s" aria-hidden="true">·</span>' +
            '<button type="button" class="btn ghost"><span class="sr-only">Copy the ' + esc(quiet) + ' as </span>JSON</button>';
          var put = function (text, btn) { // the button says Copied for a moment, then reads as before
            if (btn._was == null) btn._was = btn.innerHTML;
            var done = function (ok) { btn.textContent = ok ? 'Copied' : 'Copy failed'; setTimeout(function () { btn.innerHTML = btn._was; }, 2000); };
            if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function () { done(true); }, function () { done(false); }); else done(false);
          };
          var qb = q.querySelectorAll('button');
          qb[0].addEventListener('click', function () { put(toCSV(get()), qb[0]); });
          qb[1].addEventListener('click', function () { put(JSON.stringify(get(), null, 1), qb[1]); });
          place(q);
          return;
        }
        var bar = document.createElement('div'); bar.className = 'export-bar';
        bar.innerHTML = '<span class="count">' + get().length + ' rows · ' + esc(name) + '</span><button type="button" class="btn ghost">Copy table</button><button type="button" class="btn ghost">Copy as JSON</button>';
        var b = bar.querySelectorAll('button'), countEl = bar.querySelector('.count');
        host.addEventListener('cp:rows', function () { if (countEl) countEl.textContent = get().length + ' rows · ' + name; });
        b[0].addEventListener('click', function () { copy(toCSV(get()), b[0], 'Copy table'); });
        b[1].addEventListener('click', function () { copy(JSON.stringify(get(), null, 1), b[1], 'Copy as JSON'); });
        place(bar);
      };
      addExport('#matrix', 'country-share matrix', DATA.matrix, 'before');
      addExport('#cf-side .cf-legend', 'chokepoint board', function () { return Geo.boardRows ? Geo.boardRows() : []; }, 'after', 'board'); // under the board's key, in both modes
      addExport('.tl-bar', 'export-control timeline', function () { return Geo.visible || DATA.timeline; }, 'append', 'timeline'); // on the filter row
      addExport('[data-sub="exposure"] .matrix-wrap', 'China revenue share by firm and year', DATA.exposure, 'after', 'figures'); // under the table it copies
      // cite-this block in the footer, in the form "Cite this chapter" and the PDFs use (build/build.js citeBlock, src/modules/print.js):
      // on a chapter's page the chapter, its title and its own "Updated" day; elsewhere the site, with the footer's "Updated" day.
      // The access date is the reader's own day, written day first as every date on the site is (28 Oct 2026; it was ISO)
      var MON = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
      var now = new Date(), d0 = now.getDate() + ' ' + MON[now.getMonth()] + ' ' + now.getFullYear();
      var canon = (document.querySelector('link[rel=canonical]') || {}).href || (location.origin + location.pathname);
      var chText = PAGE.kind === 'chapter' && PAGE.chapter ? $('#cite-' + PAGE.chapter + ' .ch-cite-text') : null, ct = chText ? chText.textContent : '';
      var chTitle = (/“(.+?)\.”/.exec(ct) || [])[1] || '', chDay = (/Updated (\d{1,2} [A-Z][a-z]+ \d{4})/.exec(ct) || [])[1] || '';
      var upd = ($('.site-footer .updated') || {}).textContent || '', um = (chTitle && chDay ? chDay : upd).match(/(\d{1,2})\s+([A-Z][a-z]+)\s+(\d{4})/);
      var year = um ? um[3] : String(now.getFullYear()), dayUp = um ? um[1] + ' ' + um[2] + ' ' + um[3] : ''; // no stamp: the year alone, never a guessed day
      var WORK = 'Chip Supply Chain: How AI Chips Are Made';
      var plain = 'Sharma, Yashvardhan. ' + (chTitle ? '“' + chTitle + '.” ' : '') + WORK + '. ' + (dayUp ? 'Updated ' + dayUp : year) + '. ' + canon + ' (accessed ' + d0 + ').';
      var rows = [['title', chTitle || WORK], ['author', 'Sharma, Yashvardhan']].concat(chTitle ? [['howpublished', WORK]] : [], [['year', year]], um ? [['month', um[2]]] : [],
        [['url', canon], ['note', (dayUp ? 'Updated ' + dayUp + '. ' : '') + 'Accessed ' + d0]]);
      var bib = '@misc{chipsupplychain' + (chTitle ? '-' + PAGE.chapter + '-' : '') + year + ',\n' + rows.map(function (r) { return '  ' + (r[0] + '            ').slice(0, 12) + ' = {' + r[1] + '}'; }).join(',\n') + '\n}';
      // the thin footer (23 Nov 2026) has its toggle at the row's right end and a place for the citation under it (build/build.js
      // footer, src/modules/footer.js): the toggle takes the block's name and shows, and the two citations go in its place; a
      // footer of the earlier shape takes the folded block
      $$('.site-footer').forEach(function (foot) {
        var name = chTitle ? 'How to cite this chapter' : 'How to cite', btn = $('.ft-cite-btn', foot), box = $('.ft-cite', foot), two = '<pre>' + esc(plain) + '</pre><pre>' + esc(bib) + '</pre>';
        if (btn && box) { box.innerHTML = two; btn.textContent = name; btn.hidden = false; btn.removeAttribute('data-wait'); return; } // (unseen, with its room kept, until here: build/build.js footer, WAIT)
        foot.insertAdjacentHTML('beforeend', '<details class="cite"><summary>' + name + '</summary>' + two + '</details>');
      });
    }
  };

  // public surface for the module files concatenated after this one (src/modules/*.js)
  /* ---------- explainer animations (figure--anim): play while on screen, captions follow the video ---------- */
  var Anim = {
    init: function () {
      var figs = $$('.figure--anim').filter(function (f) { return !!$('video', f); }); if (!figs.length) return; // a live explainer draws itself (src/modules/live-*.js)
      // the night edition's tone curve (src/styles.css): in dark each channel's darkest ninth is pulled onto the page's ground,
      // so a film's cool ground, rgb(20, 23, 28), comes out as the page's 18, 18, 17, and every value above it stays as it was
      if (!document.getElementById('night-ground')) {
        var lift = function (lo) { return '0 ' + lo + ' 0.2222 0.3333 0.4444 0.5556 0.6667 0.7778 0.8889 1'; };
        document.body.insertAdjacentHTML('beforeend', '<svg class="night-defs" width="0" height="0" aria-hidden="true" focusable="false" style="position:absolute"><filter id="night-ground" color-interpolation-filters="sRGB"><feComponentTransfer>'
          + '<feFuncR type="table" tableValues="' + lift(0.1) + '"/><feFuncG type="table" tableValues="' + lift(0.087) + '"/><feFuncB type="table" tableValues="' + lift(0.0675) + '"/></feComponentTransfer></filter></svg>');
      }
      var theme = function () { return Theme.current() === 'dark' ? 'dark' : 'light'; };
      var still = function (fig) { return reduced || fig._user; };
      /* On a phone (600 px and under) a film's own labels display at about 5 px. So a phone loads the label-free film
         (data-src-phone) and the page sets the labels over it as text: .anim-labels, written by build.js phoneLabels with each
         label's place and its opacity on the poster, so nothing moves when this starts. The timing (data-track, one small file
         per film) says how each label fades, counts, moves and changes ink, sampled from the film's own code ten times a second.
         A film with no layer, a wider screen, or a track that will not load keeps the film with its own labels. */
      var phoneMQ = window.matchMedia ? matchMedia('(max-width: 600px)') : null;
      // below 390 px the labels scale with the film, which takes container-query units. A browser without them (Safari before 16)
      // gets today's film there, as src/styles.css hides the layer for it
      var smallMQ = window.matchMedia ? matchMedia('(max-width: 389.98px)') : null, cqw = !!(window.CSS && CSS.supports && CSS.supports('width', '1cqw'));
      var fadeEase = function (p) { p = Math.max(0, Math.min(1, p)); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; }; // the film's own ease back to its first frame (animations/lib.js)
      // a label at time t: [opacity, words, left, top, ink], between the samples. A key is [t, opacity] or [t, opacity, words, left, top, ink]
      var labelAt = function (k, t, hold) {
        var f = k[0], l = k[k.length - 1], a, b, u, i;
        if (t <= f[0]) return [t > f[0] - 0.1 ? f[1] * (1 - (f[0] - t) / 0.1) : 0, f[2], f[3], f[4], f[5]];
        if (t >= l[0]) return [l[0] >= hold - 0.05 ? l[1] : Math.max(0, l[1] * (1 - (t - l[0]) / 0.1)), l[2], l[3], l[4], l[5]];
        for (i = k.length - 2; i > 0; i--) if (k[i][0] <= t) break;
        a = k[i]; b = k[i + 1];
        if (b[0] - a[0] > 0.11) return [a[1], a[2], a[3], a[4], a[5]]; // a held stretch: only its two ends are kept
        u = (t - a[0]) / (b[0] - a[0]);
        return [a[1] + (b[1] - a[1]) * u, a[2], a[2] === b[2] && a.length > 2 ? a[3] + (b[3] - a[3]) * u : a[3], a[2] === b[2] && a.length > 2 ? a[4] + (b[4] - a[4]) * u : a[4], a[5]];
      };
      figs.forEach(function (fig) {
        var v = $('video', fig), stage = $('.anim-stage', fig), btns = $$('.anim-steps button', fig), cap = $('.anim-cap', fig);
        var caps = $$('.anim-transcript li', fig).map(function (li) { return li.textContent.replace(/^[^.]*\.\s*/, ''); });
        var t0s = btns.map(function (b) { return +b.getAttribute('data-t'); }), cur = 0, raf = 0;
        fig._v = v;
        var layer = $('.anim-labels', fig), L = null, shown = false; // the phone's labels, their timing once fetched, and whether the film (not its poster) is showing
        var phone = function () { return !!(layer && phoneMQ && phoneMQ.matches && !fig._plain && (cqw || !smallMQ.matches)); };
        var src = function () { return v.getAttribute(phone() ? 'data-src-phone' : 'data-src') + '-' + theme(); };
        fig._base = src;
        // the labels at the film's time; before the film shows a frame, at the poster's (its first frame, or its last under reduced motion)
        var labels = function (at) {
          if (!L || !phone()) return;
          var t = typeof at === 'number' ? at : shown ? v.currentTime : fig._end ? L.hold - 0.001 : 0, p = 0;
          if (t > L.hold) { p = fadeEase((t - L.hold) / L.fade); t = L.hold; }
          L.items.forEach(function (it) {
            var s = labelAt(it.k, t, L.hold), z;
            if (p > 0) {
              // the film fades back to its first frame: a label that is the same there fades with it, any other goes out and comes back
              z = labelAt(it.k, 0, L.hold);
              if (z[0] < 0.004 || (z[1] === s[1] && z[2] === s[2] && z[3] === s[3] && z[4] === s[4])) s[0] = s[0] * (1 - p) + z[0] * p;
              else if (p < 0.5) s[0] = s[0] * (1 - 2 * p);
              else { z[0] = z[0] * (2 * p - 1); s = z; }
            }
            var o = s[0] < 0.004 ? '0' : s[0].toFixed(3);
            if (o !== it.o) { it.el.style.opacity = it.o = o; if (it.lead) it.lead.style.opacity = o; }
            if (!it.w) return;
            if (s[1] !== it.wi) { it.wi = s[1]; it.el.textContent = it.w[s[1]]; }
            if (s[4] !== it.ci) { it.ci = s[4]; it.el.className = it.c[s[4]]; }
            if (s[2] !== it.x) { it.x = s[2]; it.el.style.left = s[2].toFixed(3) + '%'; }
            if (s[3] !== it.y) { it.y = s[3]; it.el.style.top = s[3].toFixed(3) + '%'; }
          });
        };
        fig._labels = labels;
        // the timing is fetched once, with the poster; what waits for it (the film's first load on a phone) runs when it is in
        var withTrack = function (fn) {
          if (!phone() || L) { fn(); return; }
          (fig._wait = fig._wait || []).push(fn);
          if (fig._wait.length > 1) return;
          var done = function () { var w = fig._wait; fig._wait = null; labels(); (w || []).forEach(function (f) { f(); }); };
          var plain = function () { fig._plain = true; fig.classList.add('anim-plain'); if (fig._poster) poster(); }; // no timing: the film keeps its own labels
          if (!window.fetch) { plain(); done(); return; }
          fetch(layer.getAttribute('data-track')).then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); }).then(function (d) {
            var els = $$('span', layer);
            if (!d || !d.items || d.items.length !== els.length) throw new Error('track');
            d.items.forEach(function (it, i) { it.el = els[i]; if (it.l) it.lead = els[i].previousElementSibling; });
            L = d;
          }).catch(plain).then(done);
        };
        fig._ready = withTrack;
        // the poster is a still the size of the frame: it is fetched only once its figure nears the screen (see near, below)
        var poster = function () { fig._poster = true; fig._end = reduced && !fig._src; v.poster = src() + (fig._end ? '-end.jpg' : '-start.jpg'); if (phone() && !L) withTrack(function () { }); };
        fig._setPoster = poster;
        // the whole video (under 1 MB) is fetched once and played from memory, so a click on a step seeks there at once, whether
        // or not the server answers byte ranges; a failed fetch falls back to the file itself
        var setSrc = function (url, then) {
          var my = fig._req = (fig._req || 0) + 1; fig._src = url; v.preload = 'auto';
          var done = function (u) { if (my !== fig._req) return; v.src = u; v.load(); if (then) then(); };
          if (!window.fetch || !window.URL || !URL.createObjectURL) { done(url); return; }
          fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
            .then(function (b) { if (my !== fig._req) return; if (fig._blob) URL.revokeObjectURL(fig._blob); fig._blob = URL.createObjectURL(b); done(fig._blob); })
            .catch(function () { done(url); });
        };
        fig._setSrc = setSrc;
        var load = function () { if (!fig._poster) poster(); if (!fig._src) setSrc(src() + '.mp4'); };
        var show = function (i) {
          if (i === cur) return; cur = i;
          btns.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
          cap.textContent = caps[i] || '';
        };
        var sync = function () { var t = v.currentTime, i = 0; for (var j = 0; j < t0s.length; j++) if (t >= t0s[j] - 0.05) i = j; show(i); };
        var tick = function () { sync(); labels(); if (!v.paused) raf = requestAnimationFrame(tick); };
        v.addEventListener('play', function () { cancelAnimationFrame(raf); tick(); fig.classList.remove('is-paused'); stage.setAttribute('aria-label', 'Pause the animation'); });
        v.addEventListener('pause', function () { cancelAnimationFrame(raf); sync(); labels(); stage.setAttribute('aria-label', 'Play the animation'); });
        v.addEventListener('seeked', function () { sync(); labels(); });
        if (layer) {
          // a video shows its poster until it first plays or is sought, and again once a new file is loaded
          v.addEventListener('playing', function () { shown = true; labels(); });
          v.addEventListener('seeked', function () { shown = true; labels(); });
          v.addEventListener('emptied', function () { shown = false; labels(); });
          v.addEventListener('timeupdate', function () { labels(); });
        }
        var toggle = function () {
          if (v.paused) { fig._user = false; fig.classList.remove('is-paused'); } else { fig._user = true; fig.classList.add('is-paused'); }
          withTrack(function () {
            load();
            if (fig._user) v.pause(); else v.play().catch(function () { });
          });
        };
        stage.addEventListener('click', toggle);
        stage.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
        btns.forEach(function (b, j) {
          b.addEventListener('click', function () {
            // a step is a request to watch from there: it plays at once, even after a pause (the reader asked for it)
            show(j); fig._user = false; fig.classList.remove('is-paused');
            var go = function () { try { v.currentTime = t0s[j] + 0.05; } catch (e) { } v.play().catch(function () { }); };
            withTrack(function () { load(); if (v.readyState >= 1) go(); else v.addEventListener('loadedmetadata', go, { once: true }); });
          });
        });
        // under reduced motion the poster is the last frame (the whole picture), so the last step is the one marked and captioned
        if (reduced) { stage.setAttribute('aria-label', 'Play the animation'); fig.classList.add('is-paused'); show(btns.length - 1); }
      });
      var allPosters = function () { figs.forEach(function (fig) { if (!fig._poster && fig._setPoster) fig._setPoster(); }); };
      // theme: swap to the matching video, keeping the place (a poster not yet fetched stays unfetched)
      var swap = function (fig) {
        var v = fig._v, base = fig._base();
        if (!fig._src) { if (fig._poster) { fig._end = reduced; v.poster = base + (reduced ? '-end.jpg' : '-start.jpg'); } fig._labels(); return; }
        var t = v.currentTime, playing = !v.paused;
        fig._end = false; v.poster = base + '-start.jpg';
        fig._setSrc(base + '.mp4', function () {
          v.addEventListener('loadedmetadata', function () { try { v.currentTime = t; } catch (e) { } if (playing) v.play().catch(function () { }); }, { once: true });
        });
      };
      new MutationObserver(function () { figs.forEach(swap); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
      // a phone turned on its side, or a window drawn across 600 px: the other film (with its labels, or without), keeping the place
      var turned = function () { figs.forEach(function (fig) { if ($('.anim-labels', fig) && (fig._poster || fig._src)) fig._ready(function () { swap(fig); }); }); };
      if (phoneMQ) (phoneMQ.addEventListener ? phoneMQ.addEventListener.bind(phoneMQ, 'change') : phoneMQ.addListener.bind(phoneMQ))(turned);
      if (smallMQ && !cqw) (smallMQ.addEventListener ? smallMQ.addEventListener.bind(smallMQ, 'change') : smallMQ.addListener.bind(smallMQ))(turned);
      // nothing to fetch for print: the animations are left out of paper and the PDF (styles.css), so neither their posters nor
      // their stills are fetched as the page is laid out, and the line stays free for the cover art
      // play only while on screen, and never on its own when the reader asked for reduced motion
      if (!('IntersectionObserver' in window)) { allPosters(); return; }
      // a figure within a screen and a half of the window takes its poster; one in a hidden view (the chain, on the home page) never comes near
      var near = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) { if (!en.target._poster && en.target._setPoster) en.target._setPoster(); near.unobserve(en.target); } });
      }, { rootMargin: '150% 0px 150% 0px' });
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) {
          var fig = en.target, v = fig._v;
          fig._seen = en.isIntersecting;
          if (en.isIntersecting && !still(fig)) fig._ready(function () {
            if (!fig._seen || still(fig)) return; // (the wait for a phone's label timing is over, and the reader has not moved on)
            if (!fig._poster) fig._setPoster(); if (!fig._src) fig._setSrc(fig._base() + '.mp4', function () { if (fig._seen && !still(fig)) v.play().catch(function () { }); }); else v.play().catch(function () { });
          });
          else if (!v.paused) v.pause();
        });
      }, { threshold: 0.45 });
      figs.forEach(function (f) { near.observe(f); io.observe(f); });
    }
  };

  /* ---------- the browser's own print: nothing folded ----------
     Paper cannot open a folded source list. Chrome opens a closed <details> from print.css (::details-content); other
     browsers do not, so each closed one is opened just before the browser prints and folded again after. build/pdf.py
     opens them itself (CP_PRINT.prepare). Each chapter's plate prints as a vector still, drawn here just before printing. */
  (function () {
    var opened = [];
    window.addEventListener('beforeprint', function () { $$('details:not([open])').forEach(function (d) { d.open = true; opened.push(d); }); if (window.CP_PRINT && CP_PRINT.stills) CP_PRINT.stills(); }); // and each plate's vector still (src/modules/print.js)
    window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
  })();

  window.CP = { Stage: Stage, Router: Router, Sections: Sections, Tools: Tools, Band: Band, DATA: DATA, $: $, $$: $$, esc: esc, narrow: narrow, safeUrl: safeUrl, cname: cname, reduced: reduced,
    scrollToEl: scrollToEl, landAt: landAt, headerH: headerH, page: PAGE, addr: addr, go: go, need: need,
    Landscape: Landscape, Suppliers: Suppliers, register: function (view, def) { MODULE_VIEWS[view] = def; if (Router.current === view && def.activate) def.activate(); } };
  function boot() {
    // QA aid: ?only=<chapter-id> shows just that chapter at the top of the page (screenshots in a hidden pane only paint the first frame)
    try {
      var only = new URLSearchParams(location.search).get('only'), onlyEl = only && document.getElementById(only);
      if (onlyEl) {
        document.documentElement.classList.add('dbg-only'); onlyEl.classList.add('only');
        // with no route of its own it opens that chapter, not the home page
        if ((!location.hash || location.hash === '#' || location.hash === '#/') && onlyEl.closest && onlyEl.closest('.view[data-view="stack"]')) history.replaceState(null, '', location.pathname + location.search + '#' + only);
      }
    } catch (e) { }
    Theme.init();
    Tip.init(); Cite.init();
    var printBtn = $('#print-page'); // the dialog lays the page out at once and never waits for an image still loading, so the
    // cover art (src/template.html) is fetched and decoded first, for at most ten seconds
    if (printBtn) printBtn.addEventListener('click', function () {
      if (printBtn._wait) return;
      var art = window.CP_ART ? window.CP_ART() : null;
      if (!art || (art.complete && art.naturalWidth > 0)) { window.print(); return; }
      var label = printBtn.textContent, done = false;
      var go = function () { if (done) return; done = true; printBtn._wait = false; printBtn.textContent = label; printBtn.removeAttribute('aria-busy'); window.print(); };
      printBtn._wait = true; printBtn.textContent = 'Preparing…'; printBtn.setAttribute('aria-busy', 'true');
      (art.decode ? art.decode() : new Promise(function (res) { art.addEventListener('load', res, { once: true }); art.addEventListener('error', res, { once: true }); })).then(go, go);
      setTimeout(go, 10000);
    });
    (function () { // the phone tab strip fades at its right edge while there is more to scroll
      var tabs = $('.tabs'); if (!tabs) return;
      var edge = function () { tabs.setAttribute('data-end', tabs.scrollLeft + tabs.clientWidth >= tabs.scrollWidth - 2 ? '1' : '0'); };
      tabs.addEventListener('scroll', edge, { passive: true }); window.addEventListener('resize', edge); edge();
    })();
    (function () { // The Chain's contents (build/build.js CONTENTS): the chapter pointed at or focused, in the picture or the list, is marked in both
      var box = $('#contents'), hot = null; if (!box) return;
      var mark = function (id) {
        if (id === hot) return;
        if (hot) $$('[data-ch="' + hot + '"]', box).forEach(function (x) { x.classList.remove('is-hot'); });
        hot = id;
        if (id) $$('[data-ch="' + id + '"]', box).forEach(function (x) { x.classList.add('is-hot'); });
      };
      var at = function (e) { var el = e.target.closest ? e.target.closest('[data-ch]') : null; mark(el ? el.getAttribute('data-ch') : null); };
      box.addEventListener('mouseover', at); box.addEventListener('focusin', at);
      box.addEventListener('mouseleave', function () { mark(null); }); box.addEventListener('focusout', function () { mark(null); });
    })();
    Tools.init();
    // The masthead wraps on phones, so the sticky offsets make room for its real height when it is taller than the
    // stylesheet's --masthead (large text, a narrow screen). A shorter one keeps the stylesheet's value: the page has been
    // painted against it since before boot, so a write would move everything on screen, and each write lays the whole page
    // out again. It is checked at boot, at load (the fonts may have come in) and when the width changes; a phone's address
    // bar coming and going changes only the height. A wide masthead's height is var(--masthead) itself.
    var mastW = -1, mastCSS = 0;
    var setMast = function (e) {
      var m = $('.masthead'), root = document.documentElement; if (!m) return;
      var w = window.innerWidth, was = root.style.getPropertyValue('--masthead');
      if (e && e.type === 'resize') { if (w === mastW) return; if (was) { root.style.removeProperty('--masthead'); was = ''; } }
      if (!was) mastCSS = cssPx('--masthead'); // the stylesheet's own value at this width
      mastW = w;
      var h = m.offsetHeight, want = h > mastCSS + 0.5 ? h + 'px' : '';
      if (want !== was) { if (want) root.style.setProperty('--masthead', want); else root.style.removeProperty('--masthead'); }
    };
    setMast(); window.addEventListener('resize', setMast); window.addEventListener('load', setMast);
    Stage.init();
    Band.init();
    Router.init();
    Sections.init();
    Anim.init();
    // specimens are built ahead of the reader while the browser is idle, and only while the stage shows: a wide screen queues
    // every one the chain names, a phone only the next two (Sections.update), and a view without a stage builds none
    if (!narrow()) Stage.soon($$('[data-view="stack"] [data-specimen]').map(function (el) { return el.getAttribute('data-specimen'); }));
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

/* module: figsteps.js */
try {
/* Figures that step (figure() and build/figsteps.js draw them; the owner's approved mockups 2 and 7 of 29 Oct 2026): 16.2,
   China's memory in Ascend packages, and 13.2, one GPU's scale-up and scale-out links. Each step brings in its bars on the
   figure's one scale, and the chapter's own sentence for it under the chart. The figure plays its steps once, the first
   time most of it is on screen; a step button stops that and goes to its step. At rest, under reduced motion and on paper
   the figure shows its last step, as the page arrives.

   A figure that names a drawing ("draw", build/figsteps.js) gets it from DRAW below, drawn at the column's own width so its
   text stays 11.5 px or more on a phone, and redrawn when that width changes. */
(function () {
  'use strict';
  var D = document;
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var figs = [];

  /* 13.2: the racks follow the NVL72 layout the chapter gives (18 compute trays of GPUs, nine switch trays between them, 72
     GPUs) as explainer 13.1 draws them. One GPU's two links are drawn to scale: its scale-up link nine units wide and its
     scale-out link one unit wide, the chapter's 7,200 and 800 Gb/s. Dots run along both at one speed, nine times as close
     together on the scale-up link. Step 4 sets a block of the model's layers over each rack. The count of racks in a
     cluster is not given, so two or three are drawn, with no count. */
  var KIND = []; for (var q = 0; q < 27; q++) KIND.push(q < 10 || q > 18 ? 'c' : 's');
  var DRAW = {
    'scale-up-out': function (host, uid) {
      var W = Math.round(host.clientWidth); if (!W) return false;
      var wide = W >= 520, p = wide ? 8 : 7, rw = wide ? 96 : 74, nr = wide ? 3 : 2, u = wide ? 2 : 1.6;
      var L = 30, R = 34, gap = (W - L - R - nr * rw) / (nr - 1);
      var yNet = 70, yR = 108, rh = 27 * p + 8, H = yR + rh + 30; // (362 wide, 335 narrow: src/modules/figsteps.css keeps this room before the drawing is made)
      var X = function (k) { return L + k * (rw + gap); };
      var tY = function (i) { return yR + 4 + i * p; };
      var th = p - 1.6, gw = (rw - 8 - 15) / 4;
      var hiT = 2, gpuY = tY(hiT) + th / 2;
      var swTop = tY(10), swBot = tY(18) + th, swMid = (swTop + swBot) / 2;
      var ar = 'sy-ar-' + uid, o = [], k;
      o.push('<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="presentation" focusable="false">');
      o.push('<defs><marker id="' + ar + '" viewBox="0 0 8 8" refX="7" refY="4" markerWidth="7" markerHeight="7" orient="auto"><path d="M0 0 L8 4 L0 8 z" class="sy-hold"></path></marker></defs>');
      // the model's blocks of layers (step 4), one over each rack: four layers drawn as rules, the block's name over them
      var names = nr === 3 ? ['First layers', 'Next layers', 'Last layers'] : ['First layers', 'Next layers'];
      o.push('<g class="sy-fade" data-from="4">');
      for (k = 0; k < nr; k++) {
        var bx = X(k) - 4, bw = rw + 8;
        o.push('<text class="sy-blk-t" x="' + (bx + bw / 2) + '" y="12">' + names[k] + '</text>');
        for (var ly = 0; ly < 4; ly++) o.push('<rect class="sy-layer" x="' + (bx + 6) + '" y="' + (19 + ly * 5) + '" width="' + (bw - 12) + '" height="2.6"></rect>');
        o.push('<path class="sy-drop" d="M' + (X(k) + rw / 2) + ' 40 V' + (yR - 4) + '" marker-end="url(#' + ar + ')"></path>');
      }
      o.push('<text class="sy-lab m" x="' + (X(nr - 1) + rw + 10) + '" y="30">…</text>');
      o.push('</g>');
      // the scale-out network along the top, and each rack's GPU link to it (step 3)
      o.push('<g class="sy-fade" data-from="3">');
      o.push('<path class="sy-net" stroke-width="' + u + '" d="M' + (X(0) - 12) + ' ' + yNet + ' H' + (W - 14) + '"></path>');
      o.push('<text class="sy-lab k" x="' + (X(0) + rw / 2 + 8) + '" y="' + (yNet - 9) + '">Scale-out, between racks</text>');
      for (k = 0; k < nr; k++) o.push('<path class="sy-out' + (k ? ' ctx' : '') + '" stroke-width="' + u + '" d="M' + X(k) + ' ' + gpuY + ' H' + (X(k) - 12) + ' V' + yNet + '"></path>');
      o.push('<text class="sy-lab m" x="' + (W - 12) + '" y="' + (yNet + 4) + '">…</text>');
      // dots one unit apart in time on the scale-out path: from the lit GPU up, across and down into the next rack
      var outPath = 'M' + X(0) + ' ' + gpuY + ' H' + (X(0) - 12) + ' V' + yNet + ' H' + (X(1) - 12) + ' V' + gpuY + ' H' + X(1);
      o.push('<path class="sy-flow out" stroke-width="4.6" stroke-dasharray="0.01 108" d="' + outPath + '"></path>');
      o.push('</g>');
      // the racks: the first from step 1, the others from step 3
      for (k = 0; k < nr; k++) {
        var x = X(k);
        o.push('<g class="sy-fade" data-from="' + (k ? 3 : 1) + '">');
        o.push('<rect class="sy-frame" x="' + x + '" y="' + yR + '" width="' + rw + '" height="' + rh + '"></rect>');
        for (var i = 0; i < KIND.length; i++) {
          var y = tY(i);
          if (KIND[i] === 'c') {
            o.push('<rect class="sy-ctray" x="' + (x + 4) + '" y="' + y + '" width="' + (rw - 8) + '" height="' + th + '"></rect>');
            for (var j = 0; j < 4; j++) {
              var lit = k === 0 && i === hiT && j === 3;
              o.push('<rect class="sy-gpu' + (lit ? ' lit' : '') + '" x="' + (x + 7 + j * (gw + 3)).toFixed(1) + '" y="' + (y + 1.2) + '" width="' + gw.toFixed(1) + '" height="' + (th - 2.4) + '"></rect>');
            }
          } else {
            o.push('<rect class="sy-stray" x="' + (x + 4) + '" y="' + y + '" width="' + (rw - 8) + '" height="' + th + '"></rect>');
            for (var px = x + 9; px < x + rw - 9; px += 6) o.push('<rect class="sy-port" x="' + px + '" y="' + (y + 1.6) + '" width="2.6" height="' + (th - 3.2) + '"></rect>');
          }
        }
        o.push('<text class="sy-lab' + (k ? ' m' : ' k') + '" x="' + (x + rw / 2) + '" y="' + (yR + rh + 18) + '" text-anchor="middle">' + (k ? 'Rack' : 'One rack, 72 GPUs') + '</text>');
        o.push('</g>');
      }
      // the tray names beside the first rack (step 1 only)
      var lx = X(0) + rw + 12;
      o.push('<g class="sy-fade" data-only="1">');
      o.push('<path class="sy-drop" d="M' + (X(0) + rw + 2) + ' ' + tY(0) + ' h6 V' + (tY(9) + th) + ' h-6"></path>');
      o.push('<text class="sy-lab" x="' + (lx + 2) + '" y="' + (tY(4) + 4) + '">Compute</text><text class="sy-lab" x="' + (lx + 2) + '" y="' + (tY(4) + 19) + '">trays</text>');
      o.push('<path class="sy-drop" d="M' + (X(0) + rw + 2) + ' ' + swTop + ' h6 V' + swBot + ' h-6"></path>');
      o.push('<text class="sy-lab" x="' + (lx + 2) + '" y="' + (swMid - 3) + '">Switch</text><text class="sy-lab" x="' + (lx + 2) + '" y="' + (swMid + 12) + '">trays</text>');
      o.push('<path class="sy-drop" d="M' + (X(0) + rw + 2) + ' ' + tY(19) + ' h6 V' + (tY(26) + th) + ' h-6"></path>');
      o.push('<text class="sy-lab" x="' + (lx + 2) + '" y="' + (tY(22) + 4) + '">Compute</text><text class="sy-lab" x="' + (lx + 2) + '" y="' + (tY(22) + 19) + '">trays</text>');
      o.push('</g>');
      // each rack's GPU link to its switch trays, nine units wide (step 2 for the first rack, step 3 for the rest)
      var ox = 9 * u / 2 + 6;
      for (k = 0; k < nr; k++) {
        var xr = X(k) + rw, upD = 'M' + (xr - 4) + ' ' + gpuY + ' H' + (xr + ox) + ' V' + swMid + ' H' + (xr - 4);
        o.push('<g class="sy-fade" data-from="' + (k ? 3 : 2) + '">');
        o.push('<path class="sy-up' + (k ? ' ctx' : '') + '" stroke-width="' + (9 * u) + '" d="' + upD + '"></path>');
        if (!k) o.push('<path class="sy-flow up" stroke-width="3.2" stroke-dasharray="0.01 12" d="' + upD + '"></path>');
        o.push('</g>');
      }
      // the scale-up label in the gap after the first rack
      var sx = X(0) + rw + ox + 9 * u / 2 + 8;
      o.push('<g class="sy-fade" data-from="2">');
      o.push('<text class="sy-lab w" x="' + sx + '" y="' + (swMid - 4) + '">Scale-up</text>');
      o.push('<text class="sy-lab" x="' + sx + '" y="' + (swMid + 11) + '">inside the</text><text class="sy-lab" x="' + sx + '" y="' + (swMid + 26) + '">rack</text>');
      o.push('</g>');
      o.push('</svg>');
      host.innerHTML = o.join('');
      return true;
    }
  };
  // what each step shows of a drawing: a part from its step on (data-from), or at that step only (data-only); the lit GPU
  // while its links are named (steps 2 and 3), the racks held at step 4, and the dots moving unless motion is reduced
  function paint(host, step, last) {
    [].forEach.call(host.querySelectorAll('.sy-fade'), function (g) {
      var from = +g.getAttribute('data-from') || 0, only = +g.getAttribute('data-only') || 0;
      g.classList.toggle('off', only ? step !== only : step < from);
    });
    [].forEach.call(host.querySelectorAll('.sy-gpu.lit'), function (r) { r.classList.toggle('on', step >= 2 && step < last); });
    [].forEach.call(host.querySelectorAll('.sy-frame'), function (r) { r.classList.toggle('held', step === last); });
    [].forEach.call(host.querySelectorAll('.sy-flow'), function (f) { f.classList.toggle('go', !reduce && !host.hasAttribute('data-still')); });
  }

  function setup(fig, n) {
    if (fig._sf) return; fig._sf = true;
    var btns = [].slice.call(fig.querySelectorAll('.sf-steps button'));
    var last = btns.length; if (!last) return;
    var rows = [].slice.call(fig.querySelectorAll('.hbars .hb[data-step]'));
    var cap = fig.querySelector('.sf-cap'), host = fig.querySelector('.sf-draw');
    var draw = host ? DRAW[host.getAttribute('data-draw')] : null, uid = (fig.id || 'f') + '-' + n;
    var step = last, timer = null, played = false, lastW = 0;
    var caps = btns.map(function (b) { return b.getAttribute('data-cap') || ''; });
    function render() { if (!draw) return; var w = Math.round(host.clientWidth); if (w && draw(host, uid)) { lastW = w; paint(host, step, last); } }
    function go(s) {
      step = s; fig.setAttribute('data-step', s);
      btns.forEach(function (b) { if (+b.getAttribute('data-step') === s) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      rows.forEach(function (r) { var k = +r.getAttribute('data-step'); r.classList.toggle('is-off', k > s); r.classList.toggle('is-new', k === s && s < last); });
      if (cap) cap.textContent = caps[s - 1];
      if (draw && host.firstChild) paint(host, s, last);
    }
    function stop() { if (timer) { clearTimeout(timer); timer = null; } }
    function play() {
      var s = 1; go(1);
      (function next() { timer = setTimeout(function () { s += 1; if (s <= last) { go(s); next(); } else timer = null; }, draw ? 3600 : 3200); })();
    }
    btns.forEach(function (b) { b.addEventListener('click', function () { stop(); played = true; go(+b.getAttribute('data-step')); }); });
    render(); go(last);
    // redrawn when the column's width changes on screen; on paper the screen's drawing is scaled to the page, as it stands
    var paper = window.matchMedia ? matchMedia('print') : { matches: false };
    if (draw && 'ResizeObserver' in window) new ResizeObserver(function () { if (Math.round(host.clientWidth) !== lastW && !paper.matches && !D.documentElement.classList.contains('cp-print')) render(); }).observe(host);
    if (!reduce && 'IntersectionObserver' in window) {
      var io = new IntersectionObserver(function (es) {
        es.forEach(function (e) { if (e.isIntersecting && e.intersectionRatio > 0.45 && !played && !D.documentElement.classList.contains('cp-print')) { played = true; play(); io.disconnect(); } });
      }, { threshold: [0, 0.45, 1] });
      io.observe(fig);
    }
    figs.push({ rest: function () { stop(); played = true; if (host) host.setAttribute('data-still', ''); go(last); } });
  }
  // at rest for paper: the browser's own print, and build/pdf.py, whose CP_PRINT.prepare() marks the page cp-print before
  // Paged.js copies it
  function rest() { figs.forEach(function (f) { f.rest(); }); }
  window.addEventListener('beforeprint', rest);
  if (window.matchMedia) { var mq = matchMedia('print'); if (mq.addEventListener) mq.addEventListener('change', function (e) { if (e.matches) rest(); }); }
  if ('MutationObserver' in window) new MutationObserver(function () { if (D.documentElement.classList.contains('cp-print')) rest(); }).observe(D.documentElement, { attributes: true, attributeFilter: ['class'] });

  function all() { [].forEach.call(D.querySelectorAll('.figure--steps'), setup); }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', all); else all();
})();

} catch (e) { console.warn('module figsteps.js failed', e); }

/* module: footer.js */
try {
/* The thin footer's toggle (23 Nov 2026; built into the site from the approved mock, dist/mock/home2/frontispiece/_src/footer/
   on the plates-polish worktree; src/modules/footer.css). src/app.js writes the two citations into each footer's panel (.ft-cite)
   as it boots, names the toggle ("How to cite", or "How to cite this chapter" on a chapter's page) and shows it; a citation
   written the earlier way, as a <details class="cite">, is taken into the panel here. The toggle is a real button with
   aria-expanded and aria-controls; a second click or Escape closes the panel. This also keeps the row as wide as the masthead
   (--ft-sbw, the scrollbar's width); on a wide screen it sets ft-near while the footer would run under the fixed specimen
   stage (the Introduction's walk), which then steps aside; and while the footer is on screen it lifts the fixed "Back to top"
   pill above the row (--ft-lift), so the pill never covers the day and the toggle at the row's right end. */
(function () {
  'use strict';
  var html = document.documentElement, $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var sbw = function () { html.style.setProperty('--ft-sbw', Math.max(0, window.innerWidth - html.clientWidth) + 'px'); };
  var n = 0;
  function wire(foot) {
    if (foot._ft) return;
    var det = foot.querySelector('details.cite'), btn = foot.querySelector('.ft-cite-btn'), panel = foot.querySelector('.ft-cite');
    if (!btn || !panel) return;
    if (det) { // (the earlier shape: its two <pre> join the panel, and its name the toggle's)
      var sum = det.querySelector('summary');
      if (sum && sum.textContent.trim()) btn.textContent = sum.textContent.trim();
      $$('pre', det).forEach(function (p) { panel.appendChild(p); });
      det.parentNode.removeChild(det);
    }
    if (!panel.querySelector('pre')) return; // the citation is not written yet: the footer is wired once it is
    foot._ft = true;
    if (!btn.textContent.trim()) btn.textContent = 'How to cite';
    btn.removeAttribute('data-wait'); // (in the page from the first paint, unseen, with its room kept: build/build.js footer)
    if (!panel.id) panel.id = 'ft-cite-' + (++n);
    btn.setAttribute('aria-controls', panel.id);
    btn.hidden = false;
    var set = function (open) { btn.setAttribute('aria-expanded', open ? 'true' : 'false'); panel.hidden = !open; foot.classList.toggle('is-cite-open', open); near(); };
    btn.addEventListener('click', function () { set(panel.hidden); });
    foot.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !panel.hidden) { e.stopPropagation(); set(false); btn.focus(); } });
    foot._ftSet = set;
  }
  function scan() { $$('.site-footer.ft-row').forEach(wire); }
  // Escape with the focus elsewhere on the page (the pointer opened it) closes it too, unless a dialog is up
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Escape' || document.querySelector('#sheet:not([hidden]), dialog[open], [aria-modal="true"]:not([hidden])')) return;
    $$('.site-footer.is-cite-open').forEach(function (f) { if (f._ftSet) f._ftSet(false); });
  });
  var nearT = 0, lift = 0;
  function near() {
    nearT = 0;
    var feet = $$('.site-footer.ft-row').map(function (f) { return f.getBoundingClientRect(); }).filter(function (r) { return r.height > 0; });
    // the stage beside the walk is fixed at the right: it steps aside while the footer's row would run under its words
    var st = document.querySelector('.stage'), on = false;
    if (st && window.innerWidth > 900 && st.getAttribute('data-hidden') !== '1' && getComputedStyle(st).position === 'fixed') {
      var bottom = 0;
      $$('canvas, .stage-tag, figcaption', st).forEach(function (el) { var r = el.getBoundingClientRect(); if (r.height) bottom = Math.max(bottom, r.bottom); });
      feet.forEach(function (r) { if (r.top < Math.max(bottom, 0) + 16 && r.bottom > 0) on = true; });
    }
    html.classList.toggle('ft-near', on);
    // Back to top, where it rests at the foot of the window, stands 12 px over the footer's rule while the rule is in view
    var top = document.querySelector('.to-top'), want = 0;
    if (top && getComputedStyle(top).position === 'fixed') {
      var tr = top.getBoundingClientRect(), rest = tr.bottom + lift, vh = window.innerHeight;
      if (tr.height && rest > vh / 2) feet.forEach(function (r) { if (r.top < vh && r.bottom > 0) want = Math.max(want, Math.round(rest + 12 - r.top)); });
    }
    if (want !== lift) { lift = Math.max(0, want); if (lift) html.style.setProperty('--ft-lift', lift + 'px'); else html.style.removeProperty('--ft-lift'); }
  }
  // (on the next frame, or within 120 ms where a background tab holds frames back)
  var poke = function () { if (nearT) return; nearT = requestAnimationFrame(near); setTimeout(function () { if (nearT) { cancelAnimationFrame(nearT); near(); } }, 120); };
  window.addEventListener('scroll', poke, { passive: true });
  window.addEventListener('resize', function () { sbw(); poke(); });
  var boot = function () {
    sbw(); scan(); near();
    // the citation comes in as src/app.js boots, and a view may show its footer later: each footer is watched for it
    if (window.MutationObserver) $$('.site-footer.ft-row').forEach(function (f) { new MutationObserver(scan).observe(f, { childList: true, subtree: true }); });
    // the page above can still change height after a jump (plates, images): the footer's place is checked again as it moves
    if (window.IntersectionObserver) { var io = new IntersectionObserver(poke, { threshold: [0, 0.25, 0.5, 0.75, 1] }); $$('.site-footer.ft-row').forEach(function (f) { io.observe(f); }); }
    if (window.ResizeObserver) new ResizeObserver(poke).observe(document.body);
    setTimeout(function () { sbw(); scan(); near(); }, 1500);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();

} catch (e) { console.warn('module footer.js failed', e); }

/* module: frontispiece.js */
try {
/* The home page: the frontispiece, the owner's "V" (home round two, 22 and 23 Nov 2026; built into the site on 23 Nov 2026
   from the approved mock, dist/mock/home2/frontispiece/ on the plates-polish worktree, which patched the built home).
   The home's walk view is the drawing alone (owner, 22 Nov 2026). build/modules/walk.js writes what it is made from into the
   hero (#wk-hero.fx-hero): the title, the subtitle, the link to the Introduction, the chain at a glance (one row per stage:
   its number, name, specimen, chapter link, firms, chokepoint mark and the one sentence the lit row shows), the two chapters
   across the chain and the key. Without scripts that markup is the page. With them, this draws the sheet over it.
   The drawing is built the first time the home's walk view shows (an address such as /#/suppliers opens another view of the
   home page, and builds nothing until the reader comes to the walk), and laid out again whenever its width changes.
   The hero is one engineering drawing of the whole chain. The fourteen stages' objects, drawn with the plate kit, stand on
   one shared ground at one true isometric angle, joined by one process line on that ground. The line carries only links the
   chapters state (the list in the header of mock/home2/network/_src/network.js):
     design -> fab       ch 1 "Engineers hand the finished layout to the foundry, a step called tape-out."
     wafers, chemicals, scanners, masks, deposition and etch, inspection -> fab   chs 2 to 7
     fab -> wafer sort   ch 12 "Wafer sort. Thousands of needles land on each die while it is still on the wafer"
     dies, memory, substrate -> package   the parts list of ch 10 (logic dies, HBM stacks, substrate)
     package -> final test   ch 12 "Final test. The tester checks the packaged part again"
     test -> systems     ch 13 "A tested package is still a single chip."
     systems -> data centers   ch 14 "Racks like that need a building designed around the power they draw"
   (Stated but left out to keep the line in one order: design -> masks, ch 1 and 5.)
   The inputs meet the trunk in their numbers' order and the line thickens as each flow joins, with an arrowhead at every
   join. Stage 12 stands twice: its probe card between the fab and the package (wafer sort), and a small station on the line
   after the package (final test). Both link to its one chapter. Final test has no balloon of its own: its label reads
   "12 · Final test" in the lighter label style and its leader leaves from the label's edge nearest the station (the reader
   test, 24 Nov 2026).
   The two chapters that run across the chain, 15 (The Economics of the AI Buildout) and 16 (Who Controls the Chain), are drawn too
   (home option A, "Coda", chosen by the owner on 24 Nov 2026 from dist/mock/home3/a/): their chapters' own plates (the cost
   column, plates/wafer-cost.js, and the globe, plates/globe.js), smaller than the stages, in the top-right corner past the
   rack, under the "Across the chain" label and its thin rule, each with a numbered balloon. On a phone they stand after the
   rack, side by side under the rule. No process line reaches them: they span all fourteen stages, and lit, either lights the
   whole line. Each behaves as a stage does (lit row, click, drag to turn); the lit row gives its title and its chapter's
   one-line summary. The globe keeps its own view (from over the western Pacific, every pin in sight); the cost column stands
   at the drawing's one isometric angle.
   Each object carries a numbered balloon and a short name; the chokepoints (the stages the chapters rate Extreme, as many as the data has)
   have a solid balloon, the others a plain one, and the key under the drawing says what solid means. Pointing at an object or its balloon, or tabbing to it, lifts it off its
   pad (its footprint stays, dashed), opens its spread as far as its neighbours allow and gives it back its colours, with
   one slow turn the first time; the lines into and out of it light in ink and the row of facts shows its meter, rating,
   firms and chapter one-liner. A click opens the chapter. Drag sideways, or Left and Right, to turn it; Up and Down walk
   the stages. On a phone the drawing is one trunk down the page with the objects alternating sides, and the object at the
   reading line opens as it passes (on a tap only, under reduced motion).

   The owner's three open choices, settled on 23 Nov 2026 as built: the phone's lit sentence at 14.5 px, the wide lit sentence
   at the lit row's full width (no 530 px cap), the phone's tabs 4 px a side (src/styles.css). The mock's switches for them went.
   QA aids in the address: ?shot=1 skips the entrance, ?pick=N lights stage N, ?debug=1 draws the boxes, ?slow=N stretches the
   motion, ?labels=full|num and ?nudge=dx,dy,dx,dy try the other label densities and lit-row places tried in the mock. */
(function () {
  'use strict';
  var html = document.documentElement, P = window.PLATE;
  if (!P) return;
  var hero = document.getElementById('wk-hero');
  if (!hero || !hero.classList.contains('fx-hero')) return; // (the home's hero alone: the Introduction's walk keeps its own)

  /* the helpers it shares with the mock's (dist/mock/home-plates/_src/common.js, trimmed to what it uses) */
  var MK = {};
  MK.reduced = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);
  var wideMQ = window.matchMedia ? matchMedia('(min-width: 900px)') : null;
  MK.narrow = function () { return wideMQ ? !wideMQ.matches : window.innerWidth < 900; };
  MK.dark = function () { return html.getAttribute('data-theme') === 'dark'; };
  MK.$ = function (s, c) { return (c || document).querySelector(s); };
  MK.$$ = function (s, c) { return Array.prototype.slice.call((c || document).querySelectorAll(s)); };
  MK.esc = function (s) { return String(s == null ? '' : s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var themeFns = [];
  MK.onTheme = function (fn) { themeFns.push(fn); };
  if (window.MutationObserver) new MutationObserver(function () { themeFns.forEach(function (f) { f(MK.dark()); }); }).observe(html, { attributes: true, attributeFilter: ['data-theme'] });
  MK.sbw = function () { var f = function () { html.style.setProperty('--mk-sbw', Math.max(0, window.innerWidth - document.documentElement.clientWidth) + 'px'); }; f(); window.addEventListener('resize', f); };
  MK.settle = function (t) { t = Math.max(0, Math.min(1, t)); var c1 = 0.9, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
  MK.easeOut = function (t) { t = Math.max(0, Math.min(1, t)); return 1 - Math.pow(1 - t, 3); };
  MK.easeInOut = function (t) { t = Math.max(0, Math.min(1, t)); return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; };

  // the drawing is built once the home's walk view shows: at once on the home's own address (src/preroute.js names the route
  // before the body arrives), or when the router first shows the view
  var wantNow = function () { return (html.getAttribute('data-view') || html.getAttribute('data-route')) === 'walk'; };
  if (wantNow()) start();
  else if (window.MutationObserver) { var mo = new MutationObserver(function () { if (wantNow()) { mo.disconnect(); start(); } }); mo.observe(html, { attributes: true, attributeFilter: ['data-view', 'data-route'] }); }
  function start() {
    html.classList.add('fx');
    MK.sbw();
    var DEBUG = /[?&]debug=1/.test(location.search), SHOT = /[?&]shot=1/.test(location.search);
    var PRE = (location.search.match(/[?&]pick=(\d+)/) || [])[1];
    var SLOW = +((location.search.match(/[?&]slow=(\d+)/) || [])[1] || 1); // (stretches the motion, for the shots' frame strips)
    /* the calm pass (owner, 22 Nov 2026: "minimize the text"): at rest each balloon carries a short name, faithful to its
       chapter's name, and the full name, rating, firms and one sentence come with the lit row. ?labels=full or ?labels=num shows
       the other densities tried (the full names, or the numbers alone with the name on point) */
    var LAB = (location.search.match(/[?&]labels=(full|short|num)/) || [])[1] || 'short';
    var SHORT = { '01': 'Design', '02': 'Wafers', '03': 'Chemicals', '04': 'Lithography', '05': 'Masks', '06': 'Deposition and etch', '07': 'Inspection',
      '08': 'Fabs', '09': 'Memory', '10': 'Packaging', '11': 'Substrates', '12': 'Test', '13': 'Systems', '14': 'Data centers',
      // (the two across the chain, faithful to their chapters' titles, "The Economics of the AI Buildout" and "Who Controls the Chain")
      '15': 'Economics of the buildout', '16': 'Who controls the chain' };
    // the chapters' one-liners keep straight apostrophes in their source: set them as the page's typography does
    var smart = function (s) { return String(s || '').replace(/(\w)'(\w)/g, '$1’$2').replace(/'/g, '’'); };

    /* ---------------- the stages, as the hero's rows have them (build/modules/walk.js GLANCE_HOME) ----------------
       A chokepoint's row carries data-cpk (the stages the chapters rate Extreme, as many as the data has); level 4 marks it here,
       as the mock's rows carried the band's level */
    var rows = MK.$$('.wk-gl-list > li', hero).map(function (li, i) {
      var a = MK.$('.wk-gl-a', li), href = a ? a.getAttribute('href') || '' : '', id = href.replace(/^(\.\.\/)+/, '').replace(/^\/+|\/+$/g, '').split('/').pop();
      return { i: i, id: id, n: li.getAttribute('data-n'), t: li.getAttribute('data-t'), spec: li.getAttribute('data-spec'), href: href,
        level: li.getAttribute('data-cpk') === '1' ? 4 : 0, firms: MK.$$('.wk-gl-lead .f', li).map(function (f) { return f.textContent; }),
        line: smart(li.getAttribute('data-line') || '') };
    });
    if (rows.length !== 14 || rows.some(function (r) { return !r.n || !r.spec; })) return;
    /* the two chapters across the chain follow the fourteen stages, from the hero's own links to them (build/modules/walk.js
       ACROSS_HOME: number, title, specimen and one-line summary): no rating, no firms, their whole one-line summary */
    MK.$$('.fx-across .fx-ac[data-n]', hero).forEach(function (a) {
      var href = a.getAttribute('href') || '', id = href.replace(/^(\.\.\/)+/, '').replace(/^\/+|\/+$/g, '').split('/').pop();
      rows.push({ i: rows.length, id: id, n: a.getAttribute('data-n'), t: a.getAttribute('data-t'), spec: a.getAttribute('data-spec'), href: href,
        level: 0, firms: [], line: smart(a.getAttribute('data-line') || ''), across: true });
    });
    if (rows.length !== 16 || rows[14].n !== '15' || rows[15].n !== '16' || rows.some(function (r) { return !r.spec; })) return;
    var isX = function (r) { return !!(r && r.across); };
    var byN = {}; rows.forEach(function (r) { byN[r.n] = r; });
    // the callouts in the chapters' order, final test standing after wafer sort as stage 12's second place on the line
    var cos = rows.map(function (r) { return { key: r.n, ri: r.i, ft: false }; });
    cos.splice(12, 0, { key: '12f', ri: 11, ft: true });

    /* ---------------- the sheet ---------------- */
    var title = MK.$('.wk-title', hero), dek = MK.$('.wk-dek', hero), meta = MK.$('.wk-meta', hero), glp = MK.$('.wk-gl-p', hero);
    var sheet = document.createElement('section');
    sheet.className = 'fx-sheet'; sheet.setAttribute('aria-label', 'The chain, drawn');
    sheet.innerHTML = '<div class="fx-in">'
      + '<div class="fx-head"></div>'
      + '<svg class="fx-ground" aria-hidden="true" focusable="false"></svg>'
      + '<div class="fx-objs" aria-hidden="true"></div>'
      + '<svg class="fx-leads" aria-hidden="true" focusable="false"></svg>'
      + '<ol class="fx-cos" aria-label="The fourteen stages and the two chapters across the chain"></ol>'
      + '<div class="fx-facts"><div class="fx-f fx-f0"></div><div class="fx-f fx-f1" hidden></div></div>'
      + '<p class="fx-note"></p>'
      + '</div>';
    hero.parentNode.insertBefore(sheet, hero);
    var IN = MK.$('.fx-in', sheet), HEAD = MK.$('.fx-head', sheet), GROUND = MK.$('.fx-ground', sheet), OBJS = MK.$('.fx-objs', sheet),
      LEADS = MK.$('.fx-leads', sheet), COS = MK.$('.fx-cos', sheet), FACTS = MK.$('.fx-facts', sheet), F0 = MK.$('.fx-f0', sheet), F1 = MK.$('.fx-f1', sheet),
      NOTE = MK.$('.fx-note', sheet), ACROSS = MK.$('.fx-across', hero), KEY = MK.$('.fx-key', hero);
    // the two chapters across the chain and the key are the hero's own (build/modules/walk.js): they join the sheet
    if (!ACROSS) { ACROSS = document.createElement('nav'); ACROSS.className = 'fx-across'; }
    if (!KEY) { KEY = document.createElement('p'); KEY.className = 'fx-key'; }
    KEY.hidden = false; IN.appendChild(KEY); IN.appendChild(ACROSS);
    // the corner's two links give way to the drawn chapters, whose balloons link to them; the label stays, with its thin rule
    ACROSS.innerHTML = '<span class="label fx-across-k">Across the chain</span>'; ACROSS.setAttribute('aria-hidden', 'true'); ACROSS.removeAttribute('aria-label');
    ACROSS.className = 'fx-across fx-across-lab';
    // the title and its one-line intro; the word count (the length of the walk) stays with the walk on the Introduction's page.
    // The home is the drawing alone; the walk is on the Introduction's page, one quiet link under the intro line
    var intro = MK.$('.fx-intro', hero);
    HEAD.appendChild(title); HEAD.appendChild(dek); if (intro) HEAD.appendChild(intro); void meta;
    sheet.classList.add('is-' + LAB);
    // the chain at a glance: its sentence and the key to the balloons are the row of facts at rest, with the note on scale
    var glyph = function (x) { return '<i class="fx-kb' + (x ? ' is-x' : '') + '" aria-hidden="true"></i>'; };
    /* the owner's rating (22 Nov 2026): "keep everything as unlabeled and the seven as choke points". The seven Extreme stages
       are chokepoints and carry the one mark, a solid balloon; the others carry a plain numbered balloon and no rating word. The
       key gives the count and the glossary's definition of Extreme in the site's own short form (build/build.js chainKey) */
    // one sentence does the headline and the key: the solid balloon, the count, and what a chokepoint is, in the chapter cards'
    // own words, as the glance's sentence has them (build/modules/walk.js KEY_HOME counts the data's chokepoints)
    F0.innerHTML = ''; void glp;
    html.classList.add('fx-on');

    /* ---------------- the layouts ----------------
       Design units: px of a sheet W wide, scaled to the sheet's real width. Anchors are where each object's base stands on the
       ground. P runs down to the right, Q up to the right (the ground's two axes, seen in true isometric); the line runs only
       along them, so it lies on the ground. A layout gives the main line (chain: objects, junctions 'jNN', the final test 'ft'
       and plain bends, in the order the work flows) and the feeders (each from its object to its junction). */
    var C30 = Math.cos(Math.PI / 6), PD = [C30, 0.5], QD = [C30, -0.5];
    function mv(pt, ax, d) { var a = ax === 'P' ? PD : QD; return [pt[0] + a[0] * d, pt[1] + a[1] * d]; }
    function elbow(a, b, first) {
      var dx = b[0] - a[0], dy = b[1] - a[1], p = (dx / C30 + dy / 0.5) / 2, q = (dx / C30 - dy / 0.5) / 2;
      return first === 'P' ? mv(a, 'P', p) : mv(a, 'Q', q);
    }

    /* v5 (owner, 23 Nov 2026: "a very tiny, slight lower right"): the lit row of facts keeps its place under the back end and is
       nudged a little lower and to the right, so it no longer reads as touching the drawing. Its right edge stays on the
       composition's edge (the edge "Across the chain" and the masthead keep), so the shift right takes that much off its width.
       Design units, scaled with the sheet (S): wide 24 right and 24 down (1440: 24 px; 1920: 30 px; 1280: 21 px); the middle
       widths 16 right and 8 down (1024: 13 and 7 px), where the key's line runs under the row's left end and holds it up. h is
       the tallest row (a three-line sentence) the page's words keep clear of */
    var FX_NUDGE = { wide: [24, 24], mid: [16, 8] }, nq = (location.search.match(/[?&]nudge=([\d,]+)/) || [])[1];
    if (nq) { nq = nq.split(',').map(Number); FX_NUDGE = { wide: [nq[0] || 0, nq[1] || 0], mid: [nq[2] || 0, nq[3] || 0] }; } // (?nudge=0 is v4's place; ?nudge=dx,dy,dx,dy tries others)
    // (the callouts and the lit objects keep clear of the row's old place too, so the drawing and its callouts stand as in v4)
    function nudge(f, d) { return { x: f.x + d[0], y: f.y + d[1], w: f.w - d[0], h: f.h, x0: f.x, y0: f.y }; }

    // the wide sheet: a V. The inputs' trunk runs down P from the design to the fab at the foot of the V, the inputs meeting it in
    // their numbers' order from either side; the back end climbs Q from the fab to the rack
    function wideLayout() {
      var A = {}, J = {}, feeds = [];
      var T0 = [90, 336], tr = function (t) { return mv(T0, 'P', t); };
      var feed = function (n, t, side, d) { J[n] = tr(t); A[n] = mv(J[n], 'Q', side * d); feeds.push({ n: n, pts: [A[n], J[n]] }); };
      // (24 Nov 2026: plate 01 became a wafer with its die lifted over it, and its wafer touched the ingot; the design moves 11
      // units up the trunk and the ingot's junction 11 down, so the two stand about 10 px apart at 1440, as the old die did)
      A['01'] = tr(-11);
      feed('02', 176, -1, 140); feed('03', 292, -1, 165); feed('04', 348, 1, 290); feed('05', 412, -1, 168); feed('06', 486, 1, 146); feed('07', 562, -1, 150);
      A['08'] = tr(652);
      var B = function (u) { return mv(A['08'], 'Q', u); };
      A['12'] = B(186);
      J['09'] = B(286); A['09'] = mv(J['09'], 'P', -136); feeds.push({ n: '09', pts: [A['09'], J['09']] });
      J['11'] = B(312); A['11'] = mv(J['11'], 'P', 160); feeds.push({ n: '11', pts: [A['11'], J['11']] });
      A['10'] = B(372); A['12f'] = B(470); A['13'] = B(566); A['14'] = mv(B(658), 'P', 12);
      var chain = [['01', A['01']], ['j02', J['02']], ['j03', J['03']], ['j04', J['04']], ['j05', J['05']], ['j06', J['06']], ['j07', J['07']], ['08', A['08']],
        ['12', A['12']], ['j09', J['09']], ['j11', J['11']], ['10', A['10']], ['ft', A['12f']], ['13', A['13']], ['b1', elbow(A['13'], A['14'], 'Q')], ['14', A['14']]];
      return { W: 1312, H: 790, k: 0.92, A: A, chain: chain, feeds: feeds,
        size: { '01': { w: 114 }, '02': { h: 126 }, '03': { h: 124 }, '04': { w: 180 }, '05': { w: 104 }, '06': { h: 112 }, '07': { h: 150 },
          '08': { h: 150 }, '09': { h: 88 }, '10': { w: 134 }, '11': { w: 108 }, '12': { w: 100 }, '13': { w: 144 }, '14': { h: 222 } },
        co: { '01': ['ne', 'e'], '02': ['e', 'se', 'ne'], '03': ['w', 'sw', 'nw'], '04': ['nw', 'w', 'n'], '05': ['sw', 's', 'w'], '06': ['e', 'ne', 'se'], '07': ['sw', 'w', 's'],
          '08': ['s', 'sw', 'se'], '09': ['nw', 'n', 'w'], '10': ['ne', 'n', 'e'], '11': ['se', 'e', 's'], '12': ['se', 's', 'e'], '12f': ['e', 'ne', 'se'], '13': ['n', 'nw', 'ne'], '14': ['w', 'nw', 'sw'] },
        head: { x: 0, y: 0, w: 470 }, facts: nudge({ x: 852, y: 606, w: 460, h: 160 }, FX_NUDGE.wide), across: { x: 1312, y: 10 }, key: { x: 0, y: 790 } };
    }

    // the middle widths (900 to 1199 px): the same V drawn deeper and narrower, so the callouts keep their size against the drawing
    function midLayout() {
      var A = {}, J = {}, feeds = [];
      var T0 = [70, 318], tr = function (t) { return mv(T0, 'P', t); };
      var feed = function (n, t, side, d) { J[n] = tr(t); A[n] = mv(J[n], 'Q', side * d); feeds.push({ n: n, pts: [A[n], J[n]] }); };
      // (24 Nov 2026: the same nudge for the new plate 01, half as far: about 11 px clear at 1024)
      A['01'] = tr(-6);
      feed('02', 156, -1, 120); feed('03', 262, -1, 140); feed('04', 318, 1, 250); feed('05', 372, -1, 140); feed('06', 430, 1, 132); feed('07', 500, -1, 128);
      A['08'] = tr(580);
      var B = function (u) { return mv(A['08'], 'Q', u); };
      A['12'] = B(160);
      J['09'] = B(244); A['09'] = mv(J['09'], 'P', -128); feeds.push({ n: '09', pts: [A['09'], J['09']] });
      J['11'] = B(266); A['11'] = mv(J['11'], 'P', 138); feeds.push({ n: '11', pts: [A['11'], J['11']] });
      A['10'] = B(322); A['12f'] = B(394); A['13'] = B(474); A['14'] = mv(B(560), 'P', 10);
      var chain = [['01', A['01']], ['j02', J['02']], ['j03', J['03']], ['j04', J['04']], ['j05', J['05']], ['j06', J['06']], ['j07', J['07']], ['08', A['08']],
        ['12', A['12']], ['j09', J['09']], ['j11', J['11']], ['10', A['10']], ['ft', A['12f']], ['13', A['13']], ['b1', elbow(A['13'], A['14'], 'Q')], ['14', A['14']]];
      return { W: 1060, H: 800, k: 0.95, A: A, chain: chain, feeds: feeds, mid: true,
        size: { '01': { w: 96 }, '02': { h: 106 }, '03': { h: 104 }, '04': { w: 152 }, '05': { w: 88 }, '06': { h: 94 }, '07': { h: 126 },
          '08': { h: 128 }, '09': { h: 74 }, '10': { w: 112 }, '11': { w: 92 }, '12': { w: 86 }, '13': { w: 120 }, '14': { h: 188 } },
        co: { '01': ['ne', 'e'], '02': ['e', 'se', 'ne'], '03': ['w', 'sw', 'nw'], '04': ['nw', 'w', 'n'], '05': ['sw', 's', 'w'], '06': ['e', 'ne', 'se'], '07': ['sw', 'w', 's'],
          '08': ['s', 'sw', 'se'], '09': ['nw', 'n', 'w'], '10': ['ne', 'n', 'e'], '11': ['se', 'e', 's'], '12': ['e', 'se', 'ne'], '12f': ['se', 's', 'e'], '13': ['n', 'nw', 'ne'], '14': ['w', 'nw', 'sw'] },
        head: { x: 0, y: 0, w: 420 }, facts: nudge({ x: 650, y: 600, w: 410, h: 158 }, FX_NUDGE.mid), across: { x: 1060, y: 8 }, key: { x: 0, y: 800 } };
    }

    // a phone: one trunk down the page in a zigzag along the ground's two axes, a bend for every stage in its order; the inputs
    // stand on short feeders outside the bends, alternating sides, and the objects of the main line stand on it
    function narrowLayout(top) {
      var A = {}, J = {}, feeds = [], chain = [];
      var xl = 116, xr = 242, step = (xr - xl) / C30, y0 = top + 78, b = [xl, y0], left = true;
      // (two plain bends before the rack give its height room under the final test)
      var seq = ['01', 'j02', 'j03', 'j04', 'j05', 'j06', 'j07', '08', '12', 'j09', 'j11', '10', 'ft', '13', 'b1', 'b2', '14'];
      var spur = { '02': 58, '04': 60 };
      seq.forEach(function (id, k) {
        if (k) { b = left ? mv(b, 'P', step) : mv(b, 'Q', -step); left = !left; }
        chain.push([id, b]);
        if (id[0] === 'j') { var n = id.slice(1), d = spur[n] || 66; J[n] = b; A[n] = left ? mv(b, 'P', -d) : mv(b, 'Q', d); feeds.push({ n: n, pts: [A[n], b] }); }
        else if (id === 'ft') A['12f'] = b;
        else if (id[0] !== 'b') A[id] = b;
      });
      var co = {};
      seq.forEach(function (id, k) {
        if (id[0] === 'b') return;
        var l = k % 2 === 0, n = id[0] === 'j' ? id.slice(1) : id === 'ft' ? '12f' : id, isFeed = id[0] === 'j';
        co[n] = isFeed ? (l ? ['s', 'n', 'e'] : ['s', 'n', 'w']) : (l ? ['e', 'ne', 'se'] : ['w', 'nw', 'sw']);
      });
      return { W: 358, H: b[1] + 58, A: A, chain: chain, feeds: feeds, narrow: true,
        size: { '01': { w: 104 }, '02': { h: 100 }, '03': { h: 98 }, '04': { w: 116 }, '05': { w: 92 }, '06': { h: 92 }, '07': { h: 112 },
          '08': { h: 118 }, '09': { h: 84 }, '10': { w: 116 }, '11': { w: 100 }, '12': { w: 98 }, '13': { w: 122 }, '14': { h: 160 } },
        co: co, head: { x: 0, y: 0, w: 358 } };
    }

    /* the two chapters across the chain, set after the stages are placed (and squeezed), so every stage keeps its place: their
       anchors (the column's footprint, the globe's lowest point), their sizes, their callouts' sides and gaps (L.coFix) and the
       small label with its thin rule (L.across: x, y, which edge it keeps, and the rule's width). Design units are the layouts'
       own; the numbers were read off the home's boxes at 1440, 1280, 1024 and 390 px (the mock, dist/mock/home3/_src/fx3.js) */
    function across(L) {
      var A = L.A, fx = L.coFix = {}, H0 = L.H;
      var put = function (n, at, sz) { A[n] = at; L.size[n] = sz; L.co[n] = []; };
      // a callout set here: its side, its gap and whether its name takes two lines
      var fixCo = function (n, d, g, nw) { fx[n] = { d: d, g: g, nw: nw }; };
      if (L.narrow) {
        // a phone: past the rack (the trunk's foot, H0), a thin rule across the page, the label over it, then the two side by side
        var y = H0 + 4;
        L.across = { x: 179, y: y, align: 'c', rule: 358 };
        L.base = y + 124; put('15', [112, y + 124], { h: 82 }); put('16', [246, y + 124], { w: 84 });
        fixCo('15', 's', 10, 1); fixCo('16', 's', 10, 1);
        L.H = y + 190;
      } else if (L.mid) {
        // 900 to 1199 px: the rack's box is (992, 191) to (1088, 369); the head ends at 239
        L.across = { x: 1060, y: 0, align: 'r', rule: 250 }; L.base = 112;
        put('15', [852, 112], { h: 64 }); put('16', [1010, 112], { w: 62 });
        fixCo('15', 's', 10, 1); fixCo('16', 's', 10, 1);
      } else {
        // the wide sheet: past the rack (its box (1134, 182) to (1244, 386)), in the corner, smaller than the stages
        // (24 Nov 2026: plate 15 became a wide, shallow drawer that ran under 16's label; its cell is smaller, h 88 to 72, and
        // 38 units further left, so it stands 12 to 15 px clear of the label at 1280 and 1440)
        L.across = { x: 1312, y: 0, align: 'r', rule: 380 }; L.base = 132;
        put('15', [1030, 132], { h: 72 }); put('16', [1262, 132], { w: 82 });
        fixCo('15', 'w', 12, 1); fixCo('16', 'w', 12, 1);
      }
    }

    // a layout drawn smaller about the middle of its drawing, its words staying where they are: the drawing gets more air
    function squeeze(L, k) {
      var seen = [], pts = [];
      var add = function (p) { if (seen.indexOf(p) < 0) { seen.push(p); pts.push(p); } };
      Object.keys(L.A).forEach(function (n) { add(L.A[n]); });
      L.chain.forEach(function (c) { add(c[1]); }); L.feeds.forEach(function (f) { f.pts.forEach(add); });
      var x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
      pts.forEach(function (p) { x0 = Math.min(x0, p[0]); x1 = Math.max(x1, p[0]); y0 = Math.min(y0, p[1]); y1 = Math.max(y1, p[1]); });
      var cx = (x0 + x1) / 2 + 30, cy = (y0 + y1) / 2;
      pts.forEach(function (p) { p[0] = cx + (p[0] - cx) * k; p[1] = cy + (p[1] - cy) * k; });
      Object.keys(L.size).forEach(function (n) { var z = L.size[n]; if (z.w) z.w *= k; if (z.h) z.h *= k; });
    }

    /* the line from a layout: its segments (with how many stages flow along each), the routes that light, the arrowheads */
    var isObj = function (id) { return /^\d\d$/.test(id); };
    function lineOf(L) {
      var segs = [], routes = [], c = 1, ch = L.chain;
      for (var k = 0; k < ch.length - 1; k++) {
        var a = ch[k], bb = ch[k + 1];
        // (the line thickens only where a flow joins it)
        if (k > 0 && a[0][0] === 'j') c += 1;
        segs.push({ a: a[0], b: bb[0], pts: [a[1], bb[1]], c: c, chain: k });
      }
      L.feeds.forEach(function (f) { segs.push({ a: f.n, b: 'j' + f.n, pts: f.pts, c: 1, feed: true }); });
      // the routes: from each object (or the final test) along the line to the next object or final test
      var stop = function (id) { return isObj(id) || id === 'ft'; };
      var walk = function (k0, pts0, from) {
        var pts = pts0.slice();
        for (var k = k0 + 1; k < ch.length; k++) { pts.push(ch[k][1]); if (stop(ch[k][0])) { routes.push({ a: from, b: ch[k][0], pts: pts }); return; } }
      };
      ch.forEach(function (n, k) { if (stop(n[0]) && k < ch.length - 1) walk(k, [n[1]], n[0]); });
      L.feeds.forEach(function (f) { var k = 0; for (; k < ch.length; k++) if (ch[k][0] === 'j' + f.n) break; walk(k, f.pts.slice(), f.n); });
      L.segs = segs; L.routes = routes;
    }

    /* ---------------- the objects ---------------- */
    // how far each object opens (a share of its chapter plate's spread); the room round it may cap it further (capGrowth)
    var CAP = { 'gas-cabinet': 0.42, 'rack': 0.36, 'boule-and-wafer': 0.8, 'gaa-transistor': 0.85, 'euv-scanner': 0.8, 'sem-column': 0.9, 'probe-card': 0.8 };
    var EXS = [1, 0.8, 0.6, 0.45, 0.3];
    var objs = rows.map(function (r) {
      var pl;
      try { pl = new P.Plate(r.spec, {}); } catch (e) { console.warn('plate failed', r.spec, e && e.message); return null; }
      pl.mode({ noLabels: true, noDims: true });
      var m = pl.m;
      // (the globe keeps its chapter's view, every pin in sight; every other object stands at the drawing's one isometric angle)
      if (r.spec !== 'globe') { m.elev = P.ISO.elev; m.yaw0 = P.ISO.yaw; }
      var rest = m.spec.rest == null ? 1 : m.spec.rest, minY = 0, cap = CAP[r.spec] == null ? 1 : CAP[r.spec];
      m.parts.forEach(function (p) { minY = Math.min(minY, p.ex[1] * rest); });
      // the spread at pl._ex (0 closed, 1 open); parts that open downward on the chapter's plate open from the ground up here
      pl.offsets = function () {
        var n = m.parts.length, o = new Array(n), a = new Array(n), e = this._ex * cap;
        for (var i = 0; i < n; i++) { var ex = m.parts[i].ex; o[i] = [ex[0] * rest * e, (ex[1] * rest - minY) * e, ex[2] * rest * e]; a[i] = 1; }
        return { o: o, a: a };
      };
      var V = m.V, lo = [Infinity, Infinity, Infinity], hi = [-Infinity, -Infinity, -Infinity];
      for (var i = 0; i < V.length; i += 3) for (var k = 0; k < 3; k++) { if (V[i + k] < lo[k]) lo[k] = V[i + k]; if (V[i + k] > hi[k]) hi[k] = V[i + k]; }
      var ext = {};
      pl._ex = 0; pl.ext = null; var e0 = pl.extent();
      EXS.forEach(function (x) { pl._ex = x; pl.ext = null; ext[x] = pl.extent(); });
      pl._ex = 0; pl.ext = null;
      var R0 = P.viewM(m.yaw0, m.elev), base = [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2];
      var bs = [R0[0] * base[0] + R0[1] * base[1] + R0[2] * base[2], R0[3] * base[0] + R0[4] * base[1] + R0[5] * base[2]];
      // (a globe has no footprint: it stands on the lowest point of its disc)
      if (r.spec === 'globe') bs = [(e0.minx + e0.maxx) / 2, e0.miny];
      return { r: r, pl: pl, e0: e0, ext: ext, bs: bs, lo: lo, hi: hi, cv: null, ctx: null, exCap: 1, Gi: 1,
        ex: 0, exFrom: 0, exTo: 0, t0: 0, lift: 0, tint: 0, yaw: 0, rawYaw: 0, cueYaw: 0, back: null, cue: null, cued: false, pick: null, box: null };
    });
    if (objs.some(function (o) { return !o; })) return;
    var objOf = function (n) { return objs[byN[n].i]; };

    /* ---------------- colours ---------------- */
    function mix(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; }
    // at rest an object keeps to ink and grey: its accents come back as it opens (tint 0 to 1)
    function palOf(o) {
      var pal = P.palette(html, o.pl.m.spec, MK.dark(), false), g = mix(pal.bg, pal.ink, MK.dark() ? 0.62 : 0.5), t = o.tint;
      var p = {}; for (var k in pal) p[k] = pal[k];
      p.acc = mix(g, pal.acc, t); p.acc2 = mix(g, pal.acc2, t);
      return p;
    }

    /* ---------------- geometry ---------------- */
    var L = null, S = 1, narrow = MK.narrow(), dpr = Math.min(window.devicePixelRatio || 1, 2), hard = [], OX = 0, XR = 0;
    function layout() {
      if (!sheet.clientWidth) return; // (the home's walk view is hidden: another view of the home page shows; laid out once it shows)
      narrow = MK.narrow();
      var avail = sheet.clientWidth, mid = !narrow && window.innerWidth < 1200;
      sheet.classList.toggle('is-narrow', narrow); sheet.classList.toggle('is-mid', mid);
      // on a phone the row of facts rides at the foot of the screen while the drawing is on it; the note and the two chapters
      // across the chain follow the drawing
      if (narrow) { sheet.appendChild(FACTS); IN.appendChild(ACROSS); IN.appendChild(NOTE); HEAD.appendChild(KEY); }
      else { IN.appendChild(FACTS); IN.appendChild(ACROSS); IN.appendChild(NOTE); IN.appendChild(KEY); }
      if (narrow) { HEAD.style.width = avail + 'px'; L = narrowLayout(HEAD.offsetHeight * 358 / avail); }
      else L = mid ? midLayout() : wideLayout();
      if (L.k) squeeze(L, L.k);
      across(L);
      lineOf(L);
      // (src/template.html's pre-boot style repeats this scale as --fx-u, and the head's place and sizes, so the title, its line
      // and the Introduction link show before the drawing in the place the head gives them: a change here goes there too)
      S = avail / L.W;
      if (!narrow) {
        // the whole drawing holds the first screen: it shrinks to the window's height below the masthead (design review, 23 Nov
        // 2026: with the same 28 px of air under the key as over the title, the sheet's top margin; it had 18 at 1440 x 900)
        var mh = parseFloat(getComputedStyle(html).getPropertyValue('--masthead')) || 64, vh = window.innerHeight - mh - 56;
        S = Math.min(S, Math.max(mid ? 0.8 : 0.62, vh / L.H));
      }
      /* (design review) a sheet held to the window's height is narrower than the masthead (171 px at 1920 x 1080, 146 at
         1536 x 864, 53 at 1024 x 768): the drawing stands in the middle of the spare width, the title and the key keep the
         masthead's left edge, and Across the chain and the lit row's right end keep its right edge, as at 1440 x 900 */
      var Wd = Math.round(L.W * S), spare = narrow ? 0 : Math.max(0, avail - Wd);
      OX = Math.round(spare / 2); XR = spare - OX;
      IN.style.width = Wd + 'px'; IN.style.height = Math.round(L.H * S) + 'px'; IN.style.marginLeft = OX ? OX + 'px' : '';
      sheet.style.setProperty('--fx-s', S.toFixed(4));
      place();
      // the two across the chain stand on one baseline (L.base): each drawing's foot is brought to it, and the sheet placed again
      if (L.base) {
        var moved = false;
        objs.forEach(function (o) { if (!isX(o.r)) return; var dy = o.box.y1 / S - L.base; if (Math.abs(dy) > 0.5) { L.A[o.r.n][1] -= dy; moved = true; } });
        if (moved) place();
      }
    }
    function px(v) { return v * S; }
    var LIFT = function () { return 12 * Math.max(0.7, S); };

    function place() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      var lift = 16;
      objs.forEach(function (o) {
        var n = o.r.n, sz = L.size[n] || { w: 120 }, e0 = o.e0, e1 = o.ext[1];
        var s = Math.min(sz.w ? sz.w / (e0.maxx - e0.minx) : Infinity, sz.h ? sz.h / (e0.maxy - e0.miny) : Infinity) * S;
        var U = { minx: Math.min(e0.minx, e1.minx), maxx: Math.max(e0.maxx, e1.maxx), miny: Math.min(e0.miny, e1.miny), maxy: Math.max(e0.maxy, e1.maxy) };
        // the lit object comes forward as it opens, by at most GMAX; its canvas holds the open spread at that size, round its base
        var G = narrow ? 1.18 : 1.24, sG = s * G, B = o.bs, turnPad = 0.16 * sG * (U.maxx - U.minx);
        var w = Math.ceil(sG * (U.maxx - U.minx) + 2 * turnPad), h = Math.ceil(sG * (U.maxy - U.miny) + lift + 1.5 * turnPad);
        var bx = turnPad + sG * (B[0] - U.minx), by = lift + 0.5 * turnPad + sG * (U.maxy - B[1]);
        var a = L.A[n], ax = px(a[0]), ay = px(a[1]);
        o.s = s; o.Gmax = G; o.Gi = G; o.exCap = 1; o.w = w; o.h = h; o.bx = bx; o.by = by; o.left = ax - bx; o.top = ay - by; o.ax = ax; o.ay = ay;
        o.fit = { s: s, cx: bx - s * B[0], cy: by + s * B[1], e: U, rooms: { l: 0, r: 0, t: 0, b: 0 } };
        if (!o.cv) { o.cv = document.createElement('canvas'); o.cv.className = 'fx-o'; o.cv.setAttribute('data-n', n); OBJS.appendChild(o.cv); o.ctx = o.cv.getContext('2d'); }
        o.cv.width = Math.max(1, Math.round(w * dpr)); o.cv.height = Math.max(1, Math.round(h * dpr));
        o.cv.style.width = w + 'px'; o.cv.style.height = h + 'px'; o.cv.style.left = o.left.toFixed(1) + 'px'; o.cv.style.top = o.top.toFixed(1) + 'px';
        var k = 0.8165 * s;
        o.pad = { hp: (o.hi[0] - o.lo[0]) / 2 * k, hq: (o.hi[2] - o.lo[2]) / 2 * k };
        o.box = boxAt(o, e0, 1, 0);
        o.obox = boxAt(o, U, G, LIFT());
      });
      objs.slice().sort(function (a, b) { return a.ay - b.ay; }).forEach(function (o, i) { o.z = i + 1; o.cv.style.zIndex = o.z; });
      placeText();
      drawGround();
      objs.forEach(function (o) { paint(o, true); });
      drawCallouts();
      capGrowth();
      // an object already lit is drawn again within its caps
      objs.forEach(function (o) { if (o.ex || o.lift) paint(o, !o.moving); });
      marks();
    }
    // a drawing's box on the sheet for a view extent E at growth G, raised by `lift`
    function boxAt(o, E, G, lift) {
      var s = o.s * G, B = o.bs;
      return { x0: o.ax + s * (E.minx - B[0]), x1: o.ax + s * (E.maxx - B[0]), y0: o.ay - s * (E.maxy - B[1]) - lift, y1: o.ay - s * (E.miny - B[1]) - lift * 0 };
    }

    /* ---------------- painting ---------------- */
    function paint(o, pick) {
      var ctx = o.ctx, w = o.w, h = o.h, pl = o.pl;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
      pl._ex = o.ex * o.exCap;
      var g = new P.CanvasG(ctx, dpr), sc = o.s * (1 + (o.Gi - 1) * o.lift);
      o.fit.s = sc; o.fit.cx = o.bx - sc * o.bs[0]; o.fit.cy = o.by + sc * o.bs[1];
      pl.paint({ k: 1, w: w, h: h, g: g, pal: palOf(o), fit: o.fit, noLabels: true, noDims: true, dyaw: o.yaw + o.cueYaw, delev: 0, labA: 1, pick: !!pick, penW: 470 * Math.max(0.85, Math.min(1.25, S)) });
      // (the globe's disc is pointed at as one face, so a pointer between its pins still finds it)
      if (pick) { o.pick = pl._pick ? pl._pick.slice() : null; if (o.pick && pl._globe) o.pick.push({ pts: disc(pl._globe) }); }
      o.cv.style.transform = o.lift ? 'translateY(' + (-o.lift * LIFT()).toFixed(2) + 'px)' : '';
    }

    /* ---------------- the ground: the pads, the process line, its arrowheads, the final test ---------------- */
    function f1(v) { return Math.round(v * 10) / 10; }
    function padPoly(c, hp, hq) {
      var p = function (a, b) { return [c[0] + PD[0] * a + QD[0] * b, c[1] + PD[1] * a + QD[1] * b]; };
      return [p(-hp, -hq), p(hp, -hq), p(hp, hq), p(-hp, hq)];
    }
    var FTR = function () { return 7 * Math.max(0.85, Math.min(1.15, S)); };
    // where the line meets an object (the edge of its pad along the line's own axis) or the final test (its marker's edge)
    function endAt(id, pt, toward, gap) {
      if (!isObj(id) && id !== 'ft') return pt;
      var dx = toward[0] - pt[0], dy = toward[1] - pt[1], L0 = Math.hypot(dx, dy) || 1, ux = dx / L0, uy = dy / L0, d;
      if (id === 'ft') d = FTR() * 1.15 + 1;
      else { var o = objOf(id), alongP = Math.abs(ux * PD[0] + uy * PD[1]) > Math.abs(ux * QD[0] + uy * QD[1]); d = (alongP ? o.pad.hp : o.pad.hq) + gap; }
      d = Math.min(d, L0 * 0.45);
      return [pt[0] + ux * d, pt[1] + uy * d];
    }
    function pathD(pts) { return 'M' + pts.map(function (p) { return f1(p[0]) + ' ' + f1(p[1]); }).join('L'); }
    function arrowAt(a, b, sz) {
      var dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, ux = dx / l, uy = dy / l, s = sz, w = s * 0.6;
      return 'M' + f1(b[0] - ux * s + uy * w) + ' ' + f1(b[1] - uy * s - ux * w) + 'L' + f1(b[0]) + ' ' + f1(b[1]) + 'L' + f1(b[0] - ux * s - uy * w) + ' ' + f1(b[1] - uy * s + ux * w);
    }
    var kW = function () { return narrow ? 1 : Math.max(0.8, Math.min(1.15, S)); };
    var widthOf = function (c) { return (0.75 + 0.36 * Math.sqrt(c - 1)) * kW(); };
    function trimmed(id0, id1, pts) {
      var p = pts.map(function (q) { return [px(q[0]), px(q[1])]; }), g = 5 * Math.max(0.7, S), n = p.length;
      p[0] = endAt(id0, p[0], p[1], g); p[n - 1] = endAt(id1, p[n - 1], p[n - 2], g + 2);
      return p;
    }
    function drawGround() {
      var W = Math.round(L.W * S), H = Math.round(L.H * S), out = [], ar = [];
      GROUND.setAttribute('viewBox', '0 0 ' + W + ' ' + H); GROUND.setAttribute('width', W); GROUND.setAttribute('height', H);
      // (the two across the chain stand on no pad: they are not on the line)
      objs.forEach(function (o) { if (!isX(o.r)) out.push('<path class="fx-pad" data-n="' + o.r.n + '" d="' + pathD(padPoly([o.ax, o.ay], o.pad.hp, o.pad.hq)) + 'Z"/>'); });
      // the line at rest: every segment once, as thick as the flows that run along it
      L.segs.forEach(function (sg, i) {
        var p = trimmed(sg.a, sg.b, sg.pts); sg._p = p; sg._len = 0;
        for (var k = 1; k < p.length; k++) sg._len += Math.hypot(p[k][0] - p[k - 1][0], p[k][1] - p[k - 1][1]);
        out.push('<path class="fx-sg" data-i="' + i + '" style="stroke-width:' + widthOf(sg.c).toFixed(2) + 'px" d="' + pathD(p) + '"/>');
        // an arrowhead where a feeder joins the trunk, and where the line meets an object or the final test
        var endsAt = sg.feed || isObj(sg.b) || sg.b === 'ft';
        if (endsAt) ar.push('<path class="fx-ar" data-i="' + i + '" d="' + arrowAt(p[p.length - 2], p[p.length - 1], (4.6 + 0.5 * widthOf(sg.c)) * Math.max(0.8, Math.min(1.1, S))) + '"/>');
      });
      out = out.concat(ar);
      // the final test: a small station on the line after the package
      var ft = [px(L.A['12f'][0]), px(L.A['12f'][1])], r = FTR();
      out.push('<path class="fx-ft" d="' + pathD(padPoly(ft, r, r)) + 'Z"/>');
      // the routes that light: into and out of the pointed stage
      L.routes.forEach(function (rt) {
        var p = trimmed(rt.a, rt.b, rt.pts);
        out.push('<g class="fx-hl" data-a="' + rt.a + '" data-b="' + rt.b + '"><path d="' + pathD(p) + '"/><path class="fx-hl-ar" d="' + arrowAt(p[p.length - 2], p[p.length - 1], 6 * Math.max(0.8, Math.min(1.1, S))) + '"/></g>');
      });
      if (DEBUG) objs.forEach(function (o) { out.push('<rect x="' + f1(o.box.x0) + '" y="' + f1(o.box.y0) + '" width="' + f1(o.box.x1 - o.box.x0) + '" height="' + f1(o.box.y1 - o.box.y0) + '" fill="none" stroke="red" stroke-width=".5"/>'); });
      GROUND.innerHTML = out.join('');
    }

    /* ---------------- the callouts: a numbered balloon and the stage's name ---------------- */
    function drawCallouts() {
      var W = Math.round(L.W * S), H = Math.round(L.H * S), leads = [];
      LEADS.setAttribute('viewBox', '0 0 ' + W + ' ' + H); LEADS.setAttribute('width', W); LEADS.setAttribute('height', H);
      if (!cos[0].li) {
        cos.forEach(function (c) {
          var r = rows[c.ri], li = document.createElement('li');
          li.className = 'fx-co' + (c.ft ? ' is-ft' : '') + (isX(r) ? ' is-x' : ''); li.setAttribute('data-n', c.key); li.setAttribute('data-level', r.level);
          // final test carries stage 12's number in its label, with no balloon of its own (the reader test, 24 Nov 2026)
          var nm = c.ft ? (+r.n) + ' · Final test' : LAB === 'full' ? r.t : SHORT[r.n];
          var aria = c.ft ? 'Final test, the second test in stage 12, ' + r.t : isX(r) ? r.t + '. Chapter ' + (+r.n) + ', across the chain' : r.t + (r.level === 4 ? ', a chokepoint' : '') + '. Stage ' + (+r.n) + ' of 14';
          li.innerHTML = '<a class="fx-co-a" href="' + MK.esc(r.href) + '" aria-label="' + MK.esc(aria) + '">' + (c.ft ? '' : '<span class="fx-co-b" aria-hidden="true">' + (+r.n) + '</span>')
            + '<span class="fx-co-t" aria-hidden="true"><span class="fx-co-nm">' + MK.esc(nm) + '</span></span></a>';
          COS.appendChild(li); c.li = li;
        });
        bindCallouts();
      }
      var rect = function (el) { var r = el.getBoundingClientRect(); return [r.left, r.top, r.right, r.bottom]; };
      var base = IN.getBoundingClientRect(), toSheet = function (q) { return [q[0] - base.left, q[1] - base.top, q[2] - base.left, q[3] - base.top]; };
      // the words of the page never sit under a callout or a lit object: the head, the note, the chapters across, the facts
      hard = [];
      [HEAD, NOTE, ACROSS, KEY].forEach(function (el) { if (el.offsetParent === IN && el.offsetWidth) { var q = toSheet(rect(el)); hard.push([q[0] - 6, q[1] - 6, q[2] + 6, q[3] + 6]); } });
      if (L.facts) hard.push([px(Math.min(L.facts.x, L.facts.x0)) - 8, px(Math.min(L.facts.y, L.facts.y0)) - 10, px(L.facts.x + L.facts.w), px(L.facts.y + L.facts.h)]);
      var ftp = [px(L.A['12f'][0]), px(L.A['12f'][1])], ftb = { x0: ftp[0] - 12, x1: ftp[0] + 12, y0: ftp[1] - 9, y1: ftp[1] + 9 };
      var boxOf = function (c) { return c.ft ? ftb : objs[c.ri].box; };
      // no callout on a drawing: the middle of every drawing's box is out of bounds, its rim costs
      var core = function (b) { var mx = (b.x1 - b.x0) * 0.1, my = (b.y1 - b.y0) * 0.1; return [b.x0 + mx, b.y0 + my, b.x1 - mx, b.y1 - my]; };
      var full = objs.map(function (o) { var b = o.box; return [b.x0 + 3, b.y0 + 3, b.x1 - 3, b.y1 - 3]; });
      var cores = objs.map(function (o) { return core(o.box); }).concat([[ftb.x0 + 4, ftb.y0 + 3, ftb.x1 - 4, ftb.y1 - 3]]);
      var hulls = objs.map(function (o) { return hullAt(o, 0, 1, 0); });
      // and, softly, clear of where the other objects open, so each has room to open
      var opens = objs.map(function (o) { return hullAt(o, 1, o.Gmax, LIFT()); });
      var own = objs.map(function (o) { var b = o.obox; return [b.x0 + 4, b.y0 + 4, b.x1 - 4, b.y1 - 4]; });
      var lineDots = [];
      L.segs.forEach(function (sg) { var p = sg._p || []; for (var k = 1; k < p.length; k++) { var a = p[k - 1], e = p[k], n = Math.ceil(Math.hypot(e[0] - a[0], e[1] - a[1]) / 6); for (var j = 0; j <= n; j++) lineDots.push([a[0] + (e[0] - a[0]) * j / n, a[1] + (e[1] - a[1]) * j / n]); } });
      var boxD = function (b, q) { var dx = Math.max(b.x0 - q[2], q[0] - b.x1, 0), dy = Math.max(b.y0 - q[3], q[1] - b.y1, 0); return Math.hypot(dx, dy); };
      var ov = function (q, r) { var w = Math.min(q[2], r[2]) - Math.max(q[0], r[0]), h = Math.min(q[3], r[3]) - Math.max(q[1], r[1]); return w > 0 && h > 0 ? w * h : 0; };
      var Wpx = L.W * S, Hpx = L.H * S, placed = [];
      // (the two across the chain first: their callouts' places are set (L.coFix), and the stages' keep clear of them)
      var order = cos.filter(function (c) { return isX(rows[c.ri]); }).concat(cos.filter(function (c) { return !isX(rows[c.ri]); }));
      order.forEach(function (c) {
        var li = c.li, b = boxOf(c), bw = b.x1 - b.x0, bh = b.y1 - b.y0, cx = (b.x0 + b.x1) / 2, cy = (b.y0 + b.y1) / 2, best = null;
        var fix = (L.coFix || {})[c.key];
        var pref = fix ? [fix.d] : (L.co[c.key] || []).concat(['ne', 'e', 'se', 's', 'sw', 'w', 'nw', 'n']);
        li.style.left = '0px'; li.style.top = '0px';
        var bEl = MK.$('.fx-co-b', li), bS = bEl ? bEl.getBoundingClientRect().width || 19 : 0;
        ['r', 'l'].forEach(function (sd) { li.setAttribute('data-side', sd); [0, 1].forEach(function (nw) { li.classList.toggle('is-narrow', !!nw); var q = rect(MK.$('a', li)); li['_' + sd + nw] = [q[2] - q[0], q[3] - q[1]]; }); });
        if (DEBUG) li._c = [];
        pref.forEach(function (d, pi) {
          (fix ? [fix.g] : [10, 22, 38, 58]).forEach(function (g0, gi) { (fix ? [fix.nw ? 1 : 0] : [0, 1]).forEach(function (nw) {
            var g = g0 * Math.max(0.8, S);
            var sd = /w/.test(d) ? 'l' : 'r', sz = li['_' + sd + nw], lw = sz[0], lh = sz[1], x0, y0;
            if (d === 'n') { x0 = Math.max(0, Math.min(Wpx - lw, cx - lw / 2)); y0 = b.y0 - g - lh; }
            else if (d === 's') { x0 = Math.max(0, Math.min(Wpx - lw, cx - lw / 2)); y0 = b.y1 + g; }
            else if (d === 'e') { x0 = b.x1 + g; y0 = cy - lh / 2; }
            else if (d === 'w') { x0 = b.x0 - g - lw; y0 = cy - lh / 2; }
            else if (d === 'ne') { x0 = cx + 0.22 * bw; y0 = b.y0 + 0.1 * bh - g - lh; }
            else if (d === 'se') { x0 = cx + 0.22 * bw; y0 = b.y1 - 0.1 * bh + g; }
            else if (d === 'sw') { x0 = cx - 0.22 * bw - lw; y0 = b.y1 - 0.1 * bh + g; }
            else { x0 = cx - 0.22 * bw - lw; y0 = b.y0 + 0.1 * bh - g - lh; }
            var q = [x0, y0, x0 + lw, y0 + lh], sc = pi * 4 + gi * 7 + nw * 10, A0 = lw * lh;
            if (q[0] < 0 || q[1] < 0 || q[2] > Wpx || q[3] > Hpx) sc += 20000;
            if (hulls.some(function (z) { return clash(rectPoly(q), z); }) || ov(q, cores[cores.length - 1]) > 4) sc += 20000;
            hard.forEach(function (z) { if (ov(q, z)) sc += 20000; });
            placed.forEach(function (z) { if (ov(q, z)) sc += 20000; else if (ov([q[0] - 10, q[1] - 10, q[2] + 10, q[3] + 10], z)) sc += 900; });
            full.forEach(function (z) { var a = ov(q, z); if (a) sc += 600 * a / A0 + 40; });
            if (!c.ft) { var ao = ov(q, own[c.ri]); if (ao) sc += 1400 * ao / A0 + 60; }
            opens.forEach(function (z, k) { if (k !== c.ri || c.ft) { if (clash(rectPoly(q), z)) sc += 700; } });
            lineDots.forEach(function (pt) { if (pt[0] > q[0] - 3 && pt[0] < q[2] + 3 && pt[1] > q[1] - 3 && pt[1] < q[3] + 3) sc += 30; });
            // a callout stands nearer its own drawing than any other
            var dOwn = boxD(b, q);
            objs.forEach(function (o2, k) { if ((c.ft || k !== c.ri) && boxD(o2.box, q) < dOwn - 4) sc += 900; });
            if (DEBUG) li._c.push([d, Math.round(g), nw, Math.round(sc)]);
            if (!best || sc < best.sc) best = { sc: sc, q: q, sd: sd, nw: nw };
          }); });
        });
        placed.push(best.q); li._q = best.q;
        var bx = best.sd === 'r' ? best.q[0] + bS / 2 : best.q[2] - bS / 2, by = best.q[1] + bS / 2;
        li.classList.toggle('is-narrow', !!best.nw);
        li.setAttribute('data-side', best.sd); li.style.left = bx.toFixed(1) + 'px'; li.style.top = by.toFixed(1) + 'px';
        // the leader lands on the drawing itself (the middle of its nearest broad face), or on the final test's station
        var tx = cx, ty = cy, bestD = Infinity;
        if (!c.ft) {
          var o = objs[c.ri];
          (o.pick || []).forEach(function (e) {
            if (!e.pts || e.pts.length < 3) return;
            var ar = 0, mx = 0, my = 0; for (var k = 0, m = e.pts.length; k < m; k++) { var p0 = e.pts[k], p1 = e.pts[(k + 1) % m]; ar += p0[0] * p1[1] - p1[0] * p0[1]; mx += p0[0]; my += p0[1]; }
            if (Math.abs(ar) / 2 < 60) return;
            mx = mx / e.pts.length + o.left; my = my / e.pts.length + o.top;
            var dd = Math.hypot(mx - bx, my - by); if (dd < bestD) { bestD = dd; tx = mx; ty = my; }
          });
        } else { tx = ftp[0]; ty = ftp[1]; }
        var dx = tx - bx, dy = ty - by, l = Math.hypot(dx, dy) || 1, rB = bS / 2, stopAt = c.ft ? FTR() + 2 : 0;
        if (!bEl) {
          // (no balloon, final test: the leader leaves from the point of the label's box nearest the station, just off the words)
          var qq = best.q;
          bx = Math.max(qq[0] - 3, Math.min(qq[2] + 3, tx)); by = Math.max(qq[1] - 2, Math.min(qq[3] + 2, ty));
          dx = tx - bx; dy = ty - by; l = Math.hypot(dx, dy) || 1; rB = 0;
        }
        if (l > rB + 4 + stopAt) leads.push('<g class="fx-ld" data-n="' + c.key + '"><path d="M' + f1(bx + dx / l * rB) + ' ' + f1(by + dy / l * rB) + 'L' + f1(tx - dx / l * stopAt) + ' ' + f1(ty - dy / l * stopAt) + '"/>' + (c.ft ? '' : '<circle cx="' + f1(tx) + '" cy="' + f1(ty) + '" r="1.6"/>') + '</g>');
      });
      LEADS.innerHTML = leads.join('');
      // (design review, phones: each callout's target reaches 14 px above and below its line, as far as halfway to a callout
      // standing over or under it, so no two targets meet; fx.css .fx-co-a::before)
      cos.forEach(function (c) {
        var q = c.li._q, up = 14, dn = 14;
        if (narrow && q) cos.forEach(function (d) {
          var r = d.li._q; if (d === c || !r || r[2] + 8 <= q[0] - 8 || r[0] - 8 >= q[2] + 8) return;
          if (r[3] <= q[1]) up = Math.min(up, (q[1] - r[3]) / 2); else if (r[1] >= q[3]) dn = Math.min(dn, (r[1] - q[3]) / 2); else up = dn = 0;
        });
        c.li.style.setProperty('--hit-t', up.toFixed(1) + 'px'); c.li.style.setProperty('--hit-b', dn.toFixed(1) + 'px');
      });
    }
    function placeText() {
      var h = L.head || { x: 0, y: 0, w: 600 };
      // (OX and XR: the spare width left and right of the drawing, where the window's height holds it; see layout)
      HEAD.style.left = (px(h.x) - OX) + 'px'; HEAD.style.top = px(h.y) + 'px'; HEAD.style.width = px(h.w) + 'px';
      /* the label "Across the chain" over its thin rule, as wide as the two: on a wide screen its right edge on the composition's
         edge (where the masthead's ends), on a phone centred across the page */
      var ac = L.across;
      ACROSS.style.left = ACROSS.style.right = '';
      ACROSS.setAttribute('data-align', ac.align); ACROSS.style.width = px(ac.rule) + 'px'; ACROSS.style.top = px(ac.y) + 'px';
      if (ac.align === 'r') ACROSS.style.right = (Math.round(L.W * S) - px(ac.x) - XR) + 'px';
      else ACROSS.style.left = px(ac.x) + 'px';
      if (narrow) { FACTS.style.left = FACTS.style.top = FACTS.style.width = ''; KEY.style.left = KEY.style.top = KEY.style.maxWidth = ''; KEY.classList.remove('is-wrap'); return; }
      KEY.style.left = (px(L.key.x) - OX) + 'px'; KEY.style.top = px(L.key.y) + 'px';
      /* the key's note goes under its sentence where the one line would run under the lit row, whose sentence can reach the
         key's line (the cards' own chokepoint wording is longer than the mock's, 23 Nov 2026: at 1280 to about 1500 px wide).
         The sentence keeps its line and the note takes the air under it (fx.css .fx-key.is-wrap), so the drawing and its
         callouts stand as they do with the one line */
      KEY.style.maxWidth = ''; KEY.classList.remove('is-wrap');
      if (!L.mid) { var keyRoom = px(Math.min(L.facts.x, L.facts.x0)) - (px(L.key.x) - OX) - 16; if (KEY.scrollWidth > keyRoom) { KEY.style.maxWidth = Math.max(0, Math.floor(keyRoom)) + 'px'; KEY.classList.add('is-wrap'); } }
      NOTE.style.left = NOTE.style.top = '';
      FACTS.style.left = px(L.facts.x) + 'px'; FACTS.style.top = px(L.facts.y) + 'px'; FACTS.style.width = (px(L.facts.w) + XR) + 'px';
    }

    /* every drawing's silhouette: the convex hull of the faces the kit draws, in view units round the object's base, at rest and
       at each spread (measured once, by drawing each into an unseen canvas at scale 1) */
    function hull(pts) {
      pts.sort(function (a, b) { return a[0] - b[0] || a[1] - b[1]; });
      var cr = function (o, a, b) { return (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]); }, lo = [], up = [], i;
      for (i = 0; i < pts.length; i++) { while (lo.length >= 2 && cr(lo[lo.length - 2], lo[lo.length - 1], pts[i]) <= 0) lo.pop(); lo.push(pts[i]); }
      for (i = pts.length - 1; i >= 0; i--) { while (up.length >= 2 && cr(up[up.length - 2], up[up.length - 1], pts[i]) <= 0) up.pop(); up.push(pts[i]); }
      up.pop(); lo.pop(); return lo.concat(up);
    }
    var scratch = document.createElement('canvas'); scratch.width = scratch.height = 2;
    // a globe's disc as a polygon
    function disc(G) { var out = []; for (var k = 0; k < 32; k++) { var a = k * Math.PI / 16; out.push([G.x + G.r * Math.cos(a), G.y + G.r * Math.sin(a)]); } return out; }
    function unitHull(o, x) {
      var pl = o.pl, ctx = scratch.getContext('2d'); pl._ex = x;
      pl.paint({ k: 1, w: 2, h: 2, g: new P.CanvasG(ctx, 1), pal: P.palette(html, pl.m.spec, false, false), fit: { s: 1, cx: -o.bs[0], cy: o.bs[1], e: o.e0, rooms: { l: 0, r: 0, t: 0, b: 0 } },
        noLabels: true, noDims: true, dyaw: 0, delev: 0, labA: 1, pick: true, penW: 470 });
      var pts = [];
      // (the globe: its disc, with room for the pins that stand up off it)
      if (pl._globe) { var G0 = pl._globe; disc({ x: G0.x, y: G0.y - 0.1 * G0.r, r: G0.r * 1.22 }).forEach(function (q) { pts.push(q); }); }
      else (pl._pick || []).forEach(function (e) { if (e.pts) e.pts.forEach(function (q) { pts.push([q[0], q[1]]); }); else if (e.dots) e.dots.forEach(function (q) { pts.push([q[0], q[1]]); }); });
      pl._ex = 0; pl._pick = null;
      return pts.length > 2 ? hull(pts) : [];
    }
    objs.forEach(function (o) { o.uh = { 0: unitHull(o, 0) }; EXS.forEach(function (x) { o.uh[x] = unitHull(o, x); }); });
    // a hull on the sheet at growth G, raised by lift
    function hullAt(o, x, G, lift) { var s = o.s * G; return o.uh[x].map(function (q) { return [o.ax + s * q[0], o.ay + s * q[1] - lift]; }); }
    // do two convex polygons overlap by more than a hair (separating axes)
    function clash(A, B) {
      var sep = function (P1, P2) {
        for (var i = 0; i < P1.length; i++) {
          var a = P1[i], b = P1[(i + 1) % P1.length], nx = b[1] - a[1], ny = a[0] - b[0], l = Math.hypot(nx, ny) || 1, mn1 = Infinity, mx1 = -Infinity, mn2 = Infinity, mx2 = -Infinity, k, d;
          nx /= l; ny /= l;
          for (k = 0; k < P1.length; k++) { d = P1[k][0] * nx + P1[k][1] * ny; if (d < mn1) mn1 = d; if (d > mx1) mx1 = d; }
          for (k = 0; k < P2.length; k++) { d = P2[k][0] * nx + P2[k][1] * ny; if (d < mn2) mn2 = d; if (d > mx2) mx2 = d; }
          if (mx1 < mn2 + 1.5 || mx2 < mn1 + 1.5) return true;
        }
        return false;
      };
      return A.length > 2 && B.length > 2 && !sep(A, B) && !sep(B, A);
    }
    var rectPoly = function (q) { return [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]; };
    var bboxOf = function (P1) { var b = { x0: Infinity, y0: Infinity, x1: -Infinity, y1: -Infinity }; P1.forEach(function (q) { if (q[0] < b.x0) b.x0 = q[0]; if (q[0] > b.x1) b.x1 = q[0]; if (q[1] < b.y0) b.y0 = q[1]; if (q[1] > b.y1) b.y1 = q[1]; }); return b; };

    /* a lit object never grows over a neighbour's drawing, a callout, the page's words or past the sheet's edge: for each object
       the furthest spread and the most growth that keep its silhouette clear (an object hemmed in opens less and keeps its size) */
    function capGrowth() {
      var Wpx = L.W * S, Hpx = L.H * S, lift = LIFT(), top = narrow ? 0 : -px(14);
      objs.forEach(function (o) { o.h0 = hullAt(o, 0, 1, 0); });
      objs.forEach(function (o, i) {
        var obs = hard.map(rectPoly), tag = hard.map(function (z, k) { return 'word' + k; });
        objs.forEach(function (o2, k) { if (k !== i) { obs.push(o2.h0); tag.push('obj' + o2.r.n); } });
        // (the small final test label may go under a lit neighbour: it steps back while that neighbour is lit)
        cos.forEach(function (c) { if (c.li._q && !c.ft && c.ri !== i) { var q = c.li._q; obs.push(rectPoly([q[0] - 2, q[1] - 2, q[2] + 2, q[3] + 2])); tag.push('co' + c.key); } });
        var best = null;
        EXS.some(function (x) {
          for (var G = o.Gmax; G >= 0.999; G -= 0.02) {
            var H = hullAt(o, x, G, lift), bb = bboxOf(H);
            if (bb.x0 < 0 || bb.x1 > Wpx || bb.y0 < top || bb.y1 > Hpx) continue;
            if (obs.some(function (z) { return clash(H, z); })) continue;
            best = { x: x, G: G, b: bb }; return true;
          }
          return false;
        });
        if (DEBUG) { var H1 = hullAt(o, 1, 1, lift); o._why = obs.map(function (z, k) { return clash(H1, z) ? tag[k] : null; }).filter(Boolean); }
        if (!best) best = { x: 0.3, G: 1, b: bboxOf(hullAt(o, 0.3, 1, lift)) };
        o.exCap = best.x; o.Gi = best.G; o.obox = best.b;
      });
    }

    /* ---------------- the row of facts ---------------- */
    var meterOf = function (lv) { return '<span class="meter" data-level="' + lv + '" aria-hidden="true">' + [1, 2, 3, 4].map(function (k) { return '<b' + (k <= lv ? ' class="on"' : '') + '></b>'; }).join('') + '</span>'; };
    function facts(i) {
      if (i == null || i < 0) { F1.hidden = true; F0.hidden = false; FACTS.removeAttribute('data-n'); return; }
      var r = rows[i];
      F1.innerHTML = '<p class="fx-f1-h"><a class="fx-f1-t" href="' + MK.esc(r.href) + '">' + MK.esc(r.t) + '</a></p>'
        // (one of the two across the chain says so where a stage shows its rating and firms)
        + (isX(r) ? '<p class="fx-f1-m fx-f1-x">Across the chain</p>' : '<p class="fx-f1-m">' + (r.level === 4 ? glyph(1) + '<span class="fx-f1-w">Chokepoint</span>' : '') + '<span class="fx-f1-firms">' + r.firms.map(MK.esc).join(', ') + '</span></p>')
        + '<p class="fx-f1-one">' + MK.esc(r.line) + '</p>';
      F1.hidden = false; F0.hidden = true; FACTS.setAttribute('data-n', r.n);
    }

    /* ---------------- the lit object ---------------- */
    var active = -1, raf = 0, OPEN_MS = MK.reduced ? 1 : 720 * SLOW, CLOSE_MS = MK.reduced ? 1 : 420 * SLOW, CUE_MS = 900 * SLOW, CUE = 12 * Math.PI / 180;
    function setActive(i) {
      if (i === active) return;
      var prev = active; active = i;
      if (prev >= 0) go(objs[prev], 0);
      if (i >= 0) go(objs[i], 1);
      marks();
      facts(i);
    }
    function marks() {
      var i = active, n = i >= 0 ? rows[i].n : null;
      sheet.classList.toggle('is-active', i >= 0);
      // (lit, one of the two across the chain lights the whole line, which it spans; the stages keep their ink)
      var xl = i >= 0 && isX(rows[i]);
      GROUND.classList.toggle('is-lit', i >= 0 && !xl); GROUND.classList.toggle('is-all', xl);
      var nk = function (id) { return id === 'ft' ? '12' : id; };
      MK.$$('.fx-hl', GROUND).forEach(function (g) { g.classList.toggle('is-on', !!n && (nk(g.getAttribute('data-a')) === n || nk(g.getAttribute('data-b')) === n)); });
      MK.$$('.fx-pad', GROUND).forEach(function (g) { g.classList.toggle('is-on', g.getAttribute('data-n') === n); });
      var ft = MK.$('.fx-ft', GROUND); if (ft) ft.classList.toggle('is-on', n === '12');
      cos.forEach(function (c) { c.li.classList.toggle('is-on', c.ri === i); });
      MK.$$('.fx-ld', LEADS).forEach(function (g) { var k = g.getAttribute('data-n'); g.classList.toggle('is-on', !!n && (k === n || (k === '12f' && n === '12'))); });
      objs.forEach(function (o, k) { o.cv.style.zIndex = k === i ? 60 : o.z; o.cv.classList.toggle('is-back', i >= 0 && k !== i && (!xl || isX(o.r))); });
      var ob = i >= 0 ? objs[i].obox : null;
      cos.forEach(function (c) { var q = c.li._q, under = !!(ob && q && c.ri !== i && q[0] < ob.x1 - 4 && q[2] > ob.x0 + 4 && q[1] < ob.y1 - 4 && q[3] > ob.y0 + 4); c.li.classList.toggle('is-under', under); });
    }
    function go(o, to) { o.exFrom = o.ex; o.liftFrom = o.lift; o.tintFrom = o.tint; o.exTo = to; o.t0 = performance.now(); o.dur = to ? OPEN_MS : CLOSE_MS; o.moving = true; wake(); }
    function wake() { if (!raf) raf = requestAnimationFrame(frame); }
    function frame(now) {
      raf = 0; var more = false;
      objs.forEach(function (o) {
        var changed = false;
        if (o.moving) {
          var u = Math.min(1, (now - o.t0) / o.dur), k;
          if (o.exTo) { k = MK.settle(u); o.ex = o.exFrom + (1 - o.exFrom) * k; o.lift = o.liftFrom + (1 - o.liftFrom) * MK.easeOut(u * 1.4); o.tint = o.tintFrom + (1 - o.tintFrom) * MK.easeOut(u * 1.2); }
          else { k = MK.easeInOut(u); o.ex = o.exFrom * (1 - k); o.lift = o.liftFrom * (1 - k); o.tint = o.tintFrom * (1 - k); }
          if (u >= 1) {
            o.moving = false; o.ex = o.exTo; o.lift = o.exTo; o.tint = o.exTo;
            // the chapters' turn cue, after the lift: one slow turn and back, the first time an object opens
            if (o.exTo && !o.cued && !MK.reduced) { o.cued = true; o.cue = { t0: now }; }
          }
          changed = true;
        }
        if (o.cue) {
          var cu = (now - o.cue.t0) / CUE_MS;
          if (cu >= 1) { o.cue = null; o.cueYaw = 0; } else o.cueYaw = CUE * (1 - Math.cos(2 * Math.PI * cu)) / 2;
          changed = true;
        }
        if (o.back) {
          var b = o.back, v = Math.min(1, (now - b.t0) / 520), e = 1 - Math.pow(1 - v, 3);
          o.yaw = b.yaw * (1 - e); if (v >= 1) { o.back = null; o.yaw = 0; o.rawYaw = 0; }
          changed = true;
        }
        if (o.turning) { changed = true; o.turning = false; }
        if (changed) { paint(o, !o.moving && !o.back && !o.yaw && !o.cue); if (o.moving || o.back || o.cue) more = true; }
      });
      if (more) wake();
    }
    function turnBy(o, d) { o.back = null; o.rawYaw += d; o.yaw = 0.7 * Math.tanh(o.rawYaw / 0.7); o.turning = true; wake(); }
    function release(o) { o.back = { t0: performance.now(), yaw: o.yaw }; wake(); }

    /* ---------------- the pointer ---------------- */
    function inPoly(x, y, pts) { var c = false; for (var i = 0, j = pts.length - 1; i < pts.length; j = i++) { if ((pts[i][1] > y) !== (pts[j][1] > y) && x < (pts[j][0] - pts[i][0]) * (y - pts[i][1]) / (pts[j][1] - pts[i][1]) + pts[i][0]) c = !c; } return c; }
    function hitObj(o, x, y) {
      var lx = x - o.left, ly = y - o.top + (o.lift ? o.lift * LIFT() : 0);
      if (lx < 0 || ly < 0 || lx > o.w || ly > o.h || !o.pick) return false;
      for (var i = o.pick.length - 1; i >= 0; i--) {
        var e = o.pick[i];
        if (e.pts) { if (inPoly(lx, ly, e.pts)) return true; }
        else if (e.dots) for (var j = 0; j < e.dots.length; j++) { var d = e.dots[j]; if (Math.abs(d[0] - lx) < e.r + 2 && Math.abs(d[1] - ly) < e.r + 2) return true; }
      }
      return false;
    }
    function objAt(x, y) {
      var order = objs.slice().sort(function (a, b) { return (b === objs[active] ? 99 : b.z) - (a === objs[active] ? 99 : a.z); });
      for (var i = 0; i < order.length; i++) if (hitObj(order[i], x, y)) return order[i].r.i;
      return -1;
    }
    var leaveT = 0, drag = null, lastPointer = 'mouse', pinY = null;
    document.addEventListener('pointerdown', function (e) { lastPointer = e.pointerType; }, true);
    function local(e) { var r = IN.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top]; }
    IN.addEventListener('pointermove', function (e) {
      if (e.pointerType === 'touch') return;
      if (drag && drag.id === e.pointerId) {
        var o = objs[drag.i], dx = e.clientX - drag.x; drag.x = e.clientX;
        if (Math.abs(e.clientX - drag.x0) + Math.abs(e.clientY - drag.y0) > 4) drag.moved = true;
        if (drag.moved) { turnBy(o, dx * 0.008); IN.classList.add('is-turning'); }
        return;
      }
      if (e.target.closest && e.target.closest('.fx-co, .fx-facts, .fx-across')) return; // a callout or the facts keep what they lit
      var p = local(e), i = objAt(p[0], p[1]);
      if (i < 0 && active >= 0) {
        var ob = objs[active].obox, pad = 10;
        if (p[0] > ob.x0 - pad && p[0] < ob.x1 + pad && p[1] > ob.y0 - pad && p[1] < ob.y1 + pad) i = active; // it stays lit while the pointer is over its spread
      }
      IN.style.cursor = i >= 0 ? 'pointer' : '';
      clearTimeout(leaveT);
      if (i >= 0) setActive(i);
      else leaveT = setTimeout(function () { setActive(-1); }, 260);
    });
    sheet.addEventListener('pointerleave', function () { clearTimeout(leaveT); leaveT = setTimeout(function () { var a = document.activeElement; if (!(a && sheet.contains(a) && a.closest('.fx-co'))) setActive(-1); }, 200); });
    IN.addEventListener('pointerdown', function (e) {
      if (e.target.closest && e.target.closest('a')) return;
      var p = local(e), i = e.pointerType === 'touch' ? objAt(p[0], p[1]) : (active >= 0 && hitObj(objs[active], p[0], p[1]) ? active : objAt(p[0], p[1]));
      if (i < 0) return;
      drag = { id: e.pointerId, i: i, x: e.clientX, x0: e.clientX, y0: e.clientY, moved: false, touch: e.pointerType === 'touch', was: active };
      if (e.pointerType !== 'touch') { try { IN.setPointerCapture(e.pointerId); } catch (x) { } }
    });
    IN.addEventListener('pointermove', function (e) {
      if (!drag || e.pointerType !== 'touch' || drag.id !== e.pointerId) return;
      var dx = e.clientX - drag.x0, dy = e.clientY - drag.y0;
      if (!drag.moved && Math.abs(dx) > 8 && Math.abs(dx) > Math.abs(dy) * 1.4 && drag.i === active) drag.moved = true;
      if (drag.moved) turnBy(objs[drag.i], (e.clientX - drag.x) * 0.008);
      drag.x = e.clientX;
    });
    function up(e) {
      if (!drag || drag.id !== e.pointerId) return;
      var d = drag; drag = null; IN.classList.remove('is-turning');
      if (d.moved) { release(objs[d.i]); return; }
      if (e.type !== 'pointerup') return;
      // a click opens the chapter; on a touch screen the first tap opens the object, a second its chapter
      if (d.touch && d.was !== d.i) { setActive(d.i); pinY = window.scrollY; return; }
      location.href = rows[d.i].href;
    }
    IN.addEventListener('pointerup', up); IN.addEventListener('pointercancel', up);

    /* the callouts and the keyboard: a callout lights its stage; Up and Down walk the stages, Left and Right turn the lit object.
       On a touch screen a tapped callout does what a tapped object does: the first tap opens it, a second follows the link */
    function bindCallouts() {
      cos.forEach(function (c, ci) {
        var a = MK.$('a', c.li), o = objs[c.ri], keyT = 0;
        c.li.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') { clearTimeout(leaveT); setActive(c.ri); } });
        a.addEventListener('focus', function () { setActive(c.ri); });
        a.addEventListener('blur', function () { setTimeout(function () { if (!sheet.contains(document.activeElement)) setActive(-1); }, 0); });
        // (the stage lit before the tap counts: a tapped link takes the focus before its click, and the focus lights it)
        var before = -1;
        c.li.addEventListener('pointerdown', function () { before = active; }, true);
        a.addEventListener('click', function (e) { if (lastPointer === 'touch' && before !== c.ri) { e.preventDefault(); setActive(c.ri); pinY = window.scrollY; } before = active; });
        a.addEventListener('keydown', function (e) {
          var k = e.key, j = -1;
          if (k === 'ArrowDown') j = Math.min(cos.length - 1, ci + 1); else if (k === 'ArrowUp') j = Math.max(0, ci - 1);
          else if (k === 'Home') j = 0; else if (k === 'End') j = cos.length - 1;
          else if (k === 'ArrowLeft' || k === 'ArrowRight') { e.preventDefault(); clearTimeout(keyT); setActive(c.ri); turnBy(o, k === 'ArrowLeft' ? -0.12 : 0.12); return; }
          else if (k === 'Escape') { if (o.yaw) release(o); return; }
          else return;
          e.preventDefault(); MK.$('a', cos[j].li).focus();
        });
        a.addEventListener('keyup', function (e) { if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') { clearTimeout(keyT); keyT = setTimeout(function () { release(o); }, 900); } });
      });
    }

    /* ---------------- the entrance ----------------
       The line draws from the inputs toward the fab and on to the rack; each input is set down on its pad just before its feeder
       draws, each object on the main line as the line reaches it; it ends with the turn cue on the fab */
    function entrance() {
      if (MK.reduced || SHOT || !L) { sheet.classList.add('is-in'); return; }
      sheet.classList.add('is-entering');
      var T = {}, STEP = 175, FEED = 260, cur = 340;
      T['01'] = 120;
      var segByChain = {}, feedSeg = {};
      L.segs.forEach(function (sg, i) { if (sg.feed) feedSeg[sg.a] = i; else segByChain[sg.chain] = i; });
      var timing = {};
      for (var k = 0; k < L.chain.length - 1; k++) {
        timing[segByChain[k]] = [cur, STEP]; cur += STEP;
        var id = L.chain[k + 1][0];
        if (id[0] === 'j') { var n = id.slice(1); timing[feedSeg[n]] = [cur - FEED, FEED]; T[n] = cur - FEED - 200; }
        else if (id === 'ft') T['12f'] = cur;
        else if (isObj(id)) T[id] = cur - 60;
      }
      var end = cur;
      // the two across the chain, their label and its rule come once the line has reached the rack
      T['15'] = end + 80; T['16'] = end + 220; end += 420; sheet.style.setProperty('--fx-xd', (T['15'] - 120) + 'ms');
      objs.forEach(function (o) { o.cv.style.setProperty('--d', T[o.r.n] + 'ms'); });
      MK.$$('.fx-pad', GROUND).forEach(function (g) { g.style.setProperty('--d', (T[g.getAttribute('data-n')] - 80) + 'ms'); });
      cos.forEach(function (c) { c.li.style.setProperty('--d', ((T[c.key] || 0) + 260) + 'ms'); });
      MK.$$('.fx-ld', LEADS).forEach(function (g) { g.style.setProperty('--d', ((T[g.getAttribute('data-n')] || 0) + 260) + 'ms'); });
      var ft = MK.$('.fx-ft', GROUND); if (ft) ft.style.setProperty('--d', (T['12f'] - 40) + 'ms');
      MK.$$('.fx-sg', GROUND).forEach(function (p) {
        var sg = L.segs[+p.getAttribute('data-i')], tm = timing[+p.getAttribute('data-i')] || [0, STEP];
        p.style.strokeDasharray = sg._len + ' ' + sg._len; p.style.setProperty('--len', sg._len.toFixed(1)); p.style.setProperty('--d', tm[0] + 'ms'); p.style.setProperty('--dur', tm[1] + 'ms');
      });
      MK.$$('.fx-ar', GROUND).forEach(function (p) { var tm = timing[+p.getAttribute('data-i')] || [0, STEP]; p.style.setProperty('--d', (tm[0] + tm[1] - 30) + 'ms'); });
      requestAnimationFrame(function () { requestAnimationFrame(function () { sheet.classList.add('is-in'); }); });
      setTimeout(function () { var fab = objs[7]; if (active < 0) { fab.cue = { t0: performance.now() }; wake(); } }, end + 350);
      setTimeout(function () { sheet.classList.remove('is-entering'); MK.$$('.fx-sg', GROUND).forEach(function (p) { p.style.strokeDasharray = ''; }); }, end + 1400);
    }

    /* ---------------- a phone: the object at the reading line opens as it passes (on a tap only, under reduced motion) ---------------- */
    var rlT = 0;
    function readLine() {
      rlT = 0;
      if (!narrow || drag || MK.reduced) return;
      if (pinY != null) { if (Math.abs(window.scrollY - pinY) < 90) return; pinY = null; }
      var r = IN.getBoundingClientRect(), vh = window.innerHeight, y = vh * 0.4 - r.top;
      if (window.scrollY < 24 || r.bottom < vh * 0.25 || r.top > vh * 0.6) { setActive(-1); return; }
      var best = -1, bd = Infinity;
      objs.forEach(function (o, i) { var cy = o.box.y0 * 0.35 + o.box.y1 * 0.65, d = Math.abs(cy - y); if (d < bd) { bd = d; best = i; } });
      setActive(bd < 90 ? best : -1);
    }
    window.addEventListener('scroll', function () { if (narrow && !rlT) rlT = requestAnimationFrame(readLine); }, { passive: true });

    /* ---------------- boot ---------------- */
    if (!MK.reduced && !SHOT) sheet.classList.add('is-pre');
    layout();
    var booted = false, go2 = function () { if (booted) return; booted = true; layout(); sheet.classList.remove('is-pre'); entrance(); };
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(go2);
    setTimeout(go2, 1400);
    if (PRE != null) setTimeout(function () { setActive(+PRE - 1); }, MK.reduced ? 0 : 60);
    var rT = 0, lastW = window.innerWidth;
    window.addEventListener('resize', function () { clearTimeout(rT); rT = setTimeout(function () { if (narrow && window.innerWidth === lastW && L) return; lastW = window.innerWidth; layout(); }, 120); });
    // the sheet's own width: 0 while another view of the home page shows, its width once the walk view shows again
    var sw = sheet.clientWidth;
    if (window.ResizeObserver) new ResizeObserver(function () { var w = sheet.clientWidth; if (w && w !== sw) { sw = w; layout(); } else sw = w; }).observe(sheet);
    MK.onTheme(function () { objs.forEach(function (o) { paint(o, true); }); });
    function replay() { sheet.classList.remove('is-in', 'is-entering'); sheet.classList.add('is-pre'); void sheet.offsetWidth; setTimeout(function () { sheet.classList.remove('is-pre'); entrance(); }, 60); }
    window.FX = { objs: objs, rows: rows, cos: cos, setActive: setActive, layout: layout, replay: replay, get L() { return L; } };
  }
})();

} catch (e) { console.warn('module frontispiece.js failed', e); }

/* module: intro.js */
try {
/* The Introduction's page, introduction/ (23 Nov 2026; built into the site from the approved mock,
   dist/mock/home2/introduction/_src/intro.js on the plates-polish worktree).
   Its specimens carry their chapters' labels (owner, 23 Nov 2026: "the labeling of 1, 2, 3, 4 really helps make it more
   visual and clearer what's going on, so add that to the introduction page specimen as well"). The walk's specimen is the
   page's live plate (src/app.js Stage): beside
   the walk on a wide screen, in the phone's strip once opened. The home drew it bare (Stage.mode: no labels, no dimensions);
   here it carries its chapter's labels, laid out by the plate kit for the stage's own width as the chapter's slot does (in two
   columns, or under 560 px in a row above the drawing and a row under it), and its numbered parts take the names the
   chapter's parts list gives them (the step's data-parts, which build/modules/walk.js writes from data/specimen-parts.json,
   label else name, as build/build.js writes a chapter's), with the chapter's dimensions. On the
   phone's opened strip the numbers come with their names, in rows, and the one main size, as the chapter's strip shows it
   (the chapter's strip names its numbers in the parts list under the drawing; the walk has no parts list).
   Drag-to-turn, the labels fading while it turns, the arrow keys and reduced motion are the Stage's own, unchanged.
   On a wide screen the specimen stands as the live home's did (24 Nov 2026, owner: "why can't we have it the same way we have
   specimen on the live home page now? similarly aligned and rotating on the center right?"): in the fixed panel right of the
   text, centred in it across and up and down (src/modules/intro.css), at about the live home's size, and each plate turns in
   slowly as its stage comes on, then settles and shows its labels (turnIn, below). */
(function () {
  'use strict';
  var CP = window.CP, S = CP && CP.Stage;
  if (!S || S._introLabels || !CP.page || CP.page.kind !== 'introduction') return; // the Introduction's page alone
  S._introLabels = true;
  // the names of a specimen's numbered parts, from the walk's step that shows it
  var partsOf = function (name) {
    var el = name ? document.querySelector('.view[data-view="walk"] .wk-step[data-parts][data-specimen="' + name + '"]') : null, v = null;
    try { v = el ? JSON.parse(el.getAttribute('data-parts')) : null; } catch (e) { v = null; }
    return v;
  };
  var mode0 = S.mode;
  S.mode = function () {
    if (this.hostEl) return mode0.call(this); // (a chapter's own slot: as before)
    return CP.narrow() ? { oneDim: true } : {}; // (the phone's opened strip: its one main size, as the chapter's strip shows)
  };
  /* the specimen's tag stands on the drawing's foot (Stage.frame sets --slack from pl.foot()); with a row of labels under the
     drawing the foot is the lower of the drawing and that row, so the tag never rides up over the labels. The row's foot is
     kept from the last frame that drew the labels, so the tag stays put while the plate is turned and the labels fade.
     Captions and loupes (23 Nov 2026): the foot takes the loupe too. Up to about 1500 px wide the panel is narrower than 560 px,
     so the plate kit sets a loupe's disc in the canvas's foot corner, under the row of labels, with its caption beside it (as
     the chapter's own strip does on a phone); the foot was the drawing's and its labels', so the tag and the caption rose over
     the disc (owner, plates 05 and 09). Wider, the disc takes the top of its label column, as on the chapter's page, and the
     foot is the drawing's. The loupe's box comes from the kit's own geometry (PL.loupeGeom), so it holds while the plate turns
     and the disc fades with the labels */
  function loupeFoot(pl) {
    if (!pl.loupeOn || !pl.loupeOn() || !pl.w || !pl.h) return null;
    var G = pl.loupeGeom(pl.w, pl.h);
    if (!G) return null;
    var b = G.y + G.r + 2, n = (G.cap || []).length;
    // its caption: beside the disc (on its middle, or capDy px off it), over it, or under it, in 16 px lines (src/plate.js drawLoupe)
    if (n && G.capSide !== 't') {
      if (G.capSide) b = Math.max(b, G.y + (G.capDy || 0) + (n - 1) * 8 + 8);
      else b = Math.max(b, G.y + G.r + 16 + (n - 1) * 16 + 6);
    }
    return b;
  }
  function footWithLabels(pl) {
    if (pl._introFoot) return;
    pl._introFoot = true;
    var foot0 = pl.foot;
    pl.foot = function () {
      var f = foot0.call(this);
      if (f == null) return f;
      var h = this._hit;
      if (h && h.length) { var m = -Infinity; h.forEach(function (b) { m = Math.max(m, b.y1 - 4); }); this._labFoot = m; this._labKey = this._fitKey; }
      if (this._labFoot != null && this._labKey === this._fitKey) f = Math.max(f, this._labFoot);
      var lf = loupeFoot(this);
      return lf == null ? f : Math.max(f, lf);
    };
  }
  /* the canvas beside the walk was a square; with labels it takes the height the plate asks for at the stage's width, as a
     chapter's slot does (Stage.fit: pl.heightFor, trimmed to the drawing), up to what the window leaves above the tag and the
     caption, so a tall plate is not shrunk to make room for its rows of labels. At most it is as tall as it is wide, the live
     home's square canvas (24 Nov 2026; it was held to 560 px, from a panel narrower than the live home's) */
  var fit0 = S.fit;
  S.fit = function () {
    fit0.call(this);
    if (this.hostEl || !this.ok || !this.cur || !this.fig || CP.narrow()) return;
    var pl = this.cur.pl, cv = this.canvas, w = cv.getBoundingClientRect().width;
    if (!w) return;
    var fig = this.fig, tag = fig.querySelector('.stage-tag'), cap = fig.querySelector('figcaption');
    var fcs = getComputedStyle(fig);
    var avail = fig.clientHeight - parseFloat(fcs.paddingTop) - parseFloat(fcs.paddingBottom) - (tag ? tag.offsetHeight : 0) - (cap ? cap.offsetHeight + parseFloat(getComputedStyle(cap).marginBottom) : 0) - 8;
    if (pl._growW !== Math.round(w)) { pl._growW = Math.round(w); pl._introGrow = 0; pl._introGrowX = 0; } // (a new width is read afresh)
    var hi = Math.max(240, Math.min(Math.round(w), avail)), grow = pl._introGrow || 0;
    pl.mode(this.mode());
    // (grown by edgeRoom, below, the canvas keeps within hi: a plate the height limits gives up that much of its drawing's height)
    var hh = pl.heightFor(w, 220, hi - grow) + grow;
    this.dry(pl, w, hh);
    var h = pl.heightFor(w, 220, hi - grow) + grow + 'px';
    if (cv.style.height !== h) cv.style.height = h;
  };
  /* The specimen is the one of the stage the walk names (src/modules/walk.js pick, through CP.Walk.current), so the specimen,
     the rail and the stage number change together: on a wide screen as the earlier stage's paragraph leaves the screen, on a
     phone at 55 percent of the window (30 Nov 2026, the repair of mock 9 (a). From 24 Nov it changed as a step's top crossed
     the walk's reading line near the top of the window, where nothing met it once the plate was centred in its panel; before
     that at 42 percent of the window). Sections (src/app.js) asks here in place of finding the item itself. */
  var Sec = CP.Sections;
  var onWalk = function () { return !!(CP.Router && CP.Router.current === 'walk') && !CP.narrow(); };
  if (Sec) Sec.pick = function () { return CP.Walk && CP.Router && CP.Router.current === 'walk' ? CP.Walk.current() : null; };
  /* The turn (24 Nov 2026, owner: "rotating on the center right", as the live home's specimen turned slowly on its own). A
     plate's numbered labels are laid out for its drawn view, and the Stage fades them while the plate stands more than about
     4 degrees off it, so a plate that never stopped turning would never show them. The calmest way to keep both: each plate
     turns in slowly as its stage comes on, from TURN_IN.yaw off its drawn view, with no labels, and eases to rest; once it is
     at rest its labels are laid out for its drawn view and draw on (Stage.holdLabels keeps them back until then, so none is
     drawn in a place it then leaves), and it holds still while the stage is read, so a settled plate costs nothing to keep on
     screen. The turn lasts TURN_IN.ms, under the five seconds after which moving content needs a pause control (WCAG 2.2.2).
     The globe (chapter 16) keeps its own slow spin, its labels following its pins. A drag or the arrow keys take the plate from
     the turn at once; reduced motion never turns it, and the phone's strip is as it was. */
  var TURN_IN = { yaw: -28 * Math.PI / 180, ms: 3200 };
  var calm = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  function turnIn(st) {
    st._turnIn = null; st.holdLabels = false;
    if (st.hostEl || CP.narrow() || calm() || !st.cur || st.cur.spin || !onWalk()) return;
    var lim = st.limits().yaw;
    st._turnIn = { t0: 0, yaw: TURN_IN.yaw < 0 ? -Math.min(-TURN_IN.yaw, lim * 0.9) : Math.min(TURN_IN.yaw, lim * 0.9), ms: TURN_IN.ms };
    st.userYaw = st.rawYaw = st._turnIn.yaw; st.labA = 0; st.holdLabels = true; // (from its first frame: no labels flash at the drawn view first)
    st.wake();
  }
  var show0 = S.show;
  S.show = function () {
    var was = this.cur;
    show0.apply(this, arguments);
    if (this.cur && this.cur !== was) turnIn(this);
  };
  function turning(st) {
    var ti = st._turnIn;
    if (!ti) return;
    // (the reader's hand takes the plate from the turn: on release it eases back as a drag does)
    if (st.dragging || st.keyTurn || st.hostEl || CP.narrow()) { st._turnIn = null; st.holdLabels = false; return; }
    if (!st.showing()) return; // (the clock starts on the turn's first frame on screen)
    var now = performance.now();
    if (!ti.t0) ti.t0 = now;
    var u = (now - ti.t0) / ti.ms;
    if (u >= 1) { st._turnIn = null; st.holdLabels = false; st.userYaw = st.rawYaw = 0; st.back = null; return; }
    st.back = null; st.userYaw = st.rawYaw = ti.yaw * (1 + Math.cos(Math.PI * u)) / 2; // (a sine ease: it starts and ends at rest)
  }
  /* Captions and loupes (23 Nov 2026): a plate trimmed to its drawing at the panel's width keeps 8 px under it (src/plate.js
     PAD_Y), and a dimension too short for its arrows sets them outside, pointing in, past that pad: at 1920 the photomask's
     6.35 mm arrow ran off the canvas's foot (on v3 too; the chapter's taller slot leaves it room). Once a plate rests with its
     labels in, its canvas's outer rows are read, and while any is drawn on, the canvas grows 8 px (centred, so 4 a side; at most
     48), so every dimension, label and loupe stays inside the panel's drawing area.
     A plate the height limits (its canvas already the tallest the panel allows) keeps its canvas, and its drawing is fitted that
     much shorter and centred in it (fitInside, 24 Nov 2026: at 2560 px the photomask, drawn at 560 px, touched the canvas's foot
     however far the canvas was meant to grow).
     Ink at a side (the canvas cannot grow sideways) draws the plate 8 px narrower about the canvas's centre, at most 48, with its
     labels following it (_introGrowX, 24 Nov 2026: at 1680 px, on the 574 px canvas the centred panel gives, the cost column's
     "about $6,400" reached the canvas's left edge). Ink counts within 2 px of an edge, since the copy read (restDrawn) is drawn
     by the processor and its anti-aliasing can differ from the screen's by a pixel. */
  function fitInside(pl) {
    if (pl._introFit) return;
    pl._introFit = true;
    var fitK = pl.fit;
    pl.fit = function (w, h, g) {
      var off = S.hostEl || CP.narrow(), gr = off ? 0 : this._introGrow || 0, gx = off ? 0 : this._introGrowX || 0, o;
      if (!gr || h - gr < 120) o = fitK.call(this, w, h, g);
      else { o = fitK.call(this, w, h - gr, g); if (o) o.cy += gr / 2; }
      if (o && gx) { var k = Math.max(0.8, (w - gx) / w); o.s *= k; o.cx = w / 2 + (o.cx - w / 2) * k; o.cy = h / 2 + (o.cy - h / 2) * k; }
      return o;
    };
  }
  /* (the rows are read from the plate at rest drawn once into an unseen canvas kept for reading, never from the canvas on
     screen: after the turn-in's frames, reading the screen's canvas waits for the graphics card to finish drawing every one of
     them, 5 s in headless Chrome, 24 Nov 2026) */
  var probe = null;
  function restDrawn(S, pl) {
    var W = S.canvas.width, H = S.canvas.height;
    if (!probe) probe = document.createElement('canvas');
    if (probe.width !== W) probe.width = W;
    if (probe.height !== H) probe.height = H;
    var pc = probe.getContext('2d', { willReadFrequently: true }), wf = pl.wantsFrame;
    pl.render(pc, S.w, S.h, S.dpr, { k: 1, mode: S.mode(), dark: S.dark, el: S.canvas, dyaw: S.spinYaw || 0, labA: 1 });
    pl.wantsFrame = wf;
    return pc;
  }
  function edgeRoom(S) {
    var pl = S.cur && S.cur.pl;
    if (!pl || S.hostEl || CP.narrow() || !S.w || !S.h || S.inK() < 1 || S.labA < 1 || S.userYaw || S.userPitch || S.back || S.snap || S.dragging) return;
    var key = pl._fitKey + '|' + Math.round(S.h) + '|' + (pl._introGrow || 0) + '|' + (pl._introGrowX || 0);
    if (pl._edgeKey === key) return;
    pl._edgeKey = key;
    try {
      var pc = restDrawn(S, pl), W = probe.width, H = probe.height, n = 2 * Math.max(1, Math.round(S.dpr));
      var ink = function (x, y, w, h) { var d = pc.getImageData(x, y, w, h).data; for (var i = 3; i < d.length; i += 4) if (d[i] > 24) return true; return false; };
      if ((ink(0, H - n, W, n) || ink(0, 0, W, n)) && (pl._introGrow || 0) < 48) { pl._introGrow = (pl._introGrow || 0) + 8; pl._fitKey = null; S.fit(); S.wake(); }
      else if ((ink(0, 0, n, H) || ink(W - n, 0, n, H)) && (pl._introGrowX || 0) < 48) { pl._introGrowX = (pl._introGrowX || 0) + 8; pl._fitKey = null; S.fit(); S.wake(); }
    } catch (e) { }
  }
  var frame0 = S.frame;
  S.frame = function (t) { turning(this); frame0.call(this, t); if (this._turnIn) this.wake(); edgeRoom(this); };
  var read0 = S.readParts;
  S.readParts = function () {
    read0.call(this);
    var name = this.cur && this.cur.name;
    if (this.hostEl || !this.cur) return;
    var ps = this.parts ? null : partsOf(name);
    if (ps) this.cur.pl.names(ps);
    footWithLabels(this.cur.pl);
    fitInside(this.cur.pl);
  };
})();

} catch (e) { console.warn('module intro.js failed', e); }

/* module: live-light.js */
try {
/* Figure 04.2, "The light each kind of scanner uses, and the finest line it prints" (the owner's "Build it" of 20 Nov 2026 on
   the explorables mockup pick-the-light, as the designer refined it, less its "Sold by ASML, 2025" facts, which the designer
   judged off the figure's point). build/build.js and build/explore.js write the figure's shell from content/04: every light as
   page text (.xp-list: its numbers in data-x, its sentence and its sources) and the Table. This module draws into the stage,
   .xp-stage[data-live="light"]:
   - on screen (.lv-screen), a tab for each light; under them one wave of the light and a row of printed lines standing on a
     wafer strip, both on one scale in nanometers (800 nm across, 560 on a narrow screen) with a 100 nm ruler, and a faint
     column one wavelength wide on both rows, so the lines that fit inside one wave can be counted. Lines are drawn at the
     finest feature ASML gives for the light, with gaps of the same width. Changing the light eases the wave and the lines to
     the new size (at once under reduced motion). Under the drawing: the wavelength, the numerical aperture and the finest
     line, in the order of the relation between them; the relation in words (the figure's "why", which build/explore.js
     writes as page text, .xp-why), the same on every light; then a small drawing of the source, optics and medium, the
     light's sentence and its source. ?light=1 to 6 opens on that light;
   - for paper and the PDF (.xp-still), the light the figure's "print" names, whatever the reader last chose.
   The numerical aperture and the relation are the owner's "why a line can be finer than its light" (mock 5, option A, 28 Nov
   2026, built 30 Nov). The panel is as tall on every light as on the light with the longest sentence (.pl-hold: each light's
   text is set once, unseen, in the place the shown one takes), so nothing under the figure moves when the light changes.
   Before this module has drawn the stage it holds an unseen copy of the same parts, which build/explore.js writes into the
   page (.xp-size), so the stage is as tall at the first paint as it will be drawn; mount() takes the copy out. Whatever
   changes the markup of pick(), panel(), say() or words() here must change SIZE.light there. */
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', HW = 46, HL = 40;
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var h = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  var nm = function (v) { return String(v); };
  var ease = function (p) { return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var logMix = function (a, b, e) { return Math.exp(Math.log(a) + (Math.log(b) - Math.log(a)) * e); };

  // the source, the optics and the medium; the cone that lands on the wafer widens with the numerical aperture
  function glyph(kind) {
    var wafer = '<rect class="g-wafer" x="28" y="55" width="76" height="6"/><rect class="g-film" x="28" y="53" width="76" height="2"/>', s = '';
    if (kind === 'euv' || kind === 'hna') {
      var c = kind === 'hna' ? 14 : 7;   // half the landing cone: NA 0.55 against 0.33
      s += '<circle class="g-src" cx="14" cy="44" r="3.2"/>';
      s += '<path class="g-ray" d="M14 44 L46 12 L100 22 L' + (66 - c) + ' 53"/>';
      s += '<path class="g-ray" d="M14 44 L54 12 L100 30 L' + (66 + c) + ' 53" opacity="0.7"/>';
      s += '<path class="g-mirror" d="M38 13 Q50 7 62 13"/><path class="g-mirror" d="M100 14 Q108 26 100 38"/>';
      return s + wafer;
    }
    if (kind === 'lamp') s += '<circle class="g-src" cx="66" cy="9" r="5"/>';
    else s += '<rect class="g-src" x="56" y="4" width="20" height="8" rx="1"/>';
    s += '<path class="g-ray" d="M58 12 L58 33 L66 53 M74 12 L74 33 L66 53"/>';
    if (kind === 'water') s += '<rect class="g-water" x="46" y="41" width="40" height="12" opacity="0.85"/>';
    s += '<ellipse class="g-lens" cx="66" cy="34" rx="22" ry="4.5"/>';
    return s + wafer;
  }

  var ALL = {};
  function mount(stage) {
    var fig = stage.closest('.figure'); if (!fig || stage._live) return;
    var whyEl = fig.querySelector('.xp-why-t'), WHY = whyEl ? whyEl.textContent : '';
    var L = Array.prototype.map.call(fig.querySelectorAll('.xp-list > li'), function (li) {
      var o = {}; try { o = JSON.parse(li.getAttribute('data-x') || '{}'); } catch (e) { }
      var cap = li.querySelector('.xp-li-cap');
      o.cap = cap ? cap.textContent : '';
      o.src = Array.prototype.map.call(li.querySelectorAll('.xp-li-src a'), function (a) { return { label: a.textContent, url: a.getAttribute('href') }; });
      return o;
    }).filter(function (o) { return o.wl > 0 && o.ft > 0; });
    if (!L.length) return;
    stage._live = true;
    fig.classList.add('figure--live', 'lv-light');
    var P = Math.max(1, Math.min(L.length, +stage.getAttribute('data-print') || L.length)) - 1;

    function panel(live) {
      var p = h('div', 'pl-panel ' + (live ? 'lv-screen' : 'xp-still'));
      if (!live) p.setAttribute('aria-hidden', 'true');
      var plot = function (row, svg, br) { return '<div class="pl-row ' + row + '"><span class="pl-lab">' + (row === 'pl-row-light' ? 'Light' : 'Finest line printed') + '</span><div class="pl-plot"><span class="pl-span" aria-hidden="true"></span>' + svg + '<span class="pl-br ' + br + '" aria-hidden="true"><i></i><em></em></span></div></div>'; };
      var fact = function (k, cls) { return '<div class="pl-fact"><span class="pl-k">' + k + '</span><span class="pl-num ' + cls + '"></span></div>'; };
      var how = '<div class="pl-how"><svg class="pl-glyph" viewBox="0 0 132 64" aria-hidden="true"></svg><p class="pl-mech"></p><div class="pl-txt"><p class="pl-cap"></p><p class="pl-src"><span class="fs-k"></span> <span class="pl-src-a"></span></p></div></div>';
      p.innerHTML =
        '<div class="pl-draw"' + (live ? ' role="img" aria-label="One wave of the light and the finest lines it prints, drawn to one scale in nanometers"' : '') + '>' +
          plot('pl-row-light', '<svg class="pl-svg pl-wave" preserveAspectRatio="none" aria-hidden="true"><path class="pl-wave-p"/></svg>', 'pl-br-wave') +
          plot('pl-row-lines', '<svg class="pl-svg pl-lines" preserveAspectRatio="none" aria-hidden="true"><rect class="pl-wafer" x="0" y="31" height="9"/><g class="pl-g"></g></svg>', 'pl-br-line') +
          '<div class="pl-ruler" aria-hidden="true"><i></i><span>100 nm</span></div></div>' +
        '<div class="pl-facts">' + fact('Wavelength', 'pl-f-wl') + fact('Numerical aperture', 'pl-f-na') + fact('Finest line', 'pl-f-ft') + '</div>' +
        (WHY ? '<p class="pl-why"></p>' : '') +
        (live ? '<div class="pl-hold">' + how + '</div>' : how);
      if (WHY) p.querySelector('.pl-why').textContent = WHY;
      // on screen, every light's text is set once, unseen, in the place the shown one takes, so the panel is as tall on every
      // light as on the one with the longest sentence
      if (live) L.forEach(function (o) {
        var z = h('div', 'pl-how pl-size', '<svg class="pl-glyph" viewBox="0 0 132 64"></svg><p class="pl-mech"></p><div class="pl-txt"><p class="pl-cap"></p><p class="pl-src"><span class="fs-k"></span> <span class="pl-src-a"></span></p></div>');
        z.setAttribute('aria-hidden', 'true');
        words(z, o, true);
        p.querySelector('.pl-hold').appendChild(z);
      });
      return p;
    }
    function pick(live, on) {
      var g = h('div', 'pl-pick' + (live ? ' lv-screen' : ' xp-still'));
      if (live) { g.setAttribute('role', 'radiogroup'); g.setAttribute('aria-label', 'Pick the light'); } else g.setAttribute('aria-hidden', 'true');
      L.forEach(function (o, i) {
        var b = h(live ? 'button' : 'span', 'pl-opt' + (!live && i === on ? ' on' : ''));
        if (live) { b.type = 'button'; b.setAttribute('role', 'radio'); b.setAttribute('aria-checked', 'false'); b.tabIndex = -1; }
        b.innerHTML = '<b></b><span></span>'; b.firstChild.textContent = o.k; b.lastChild.textContent = nm(o.wl) + ' nm';
        g.appendChild(b);
      });
      return g;
    }
    // the drawing at a wavelength and a feature size (mid-change, between two lights), on a span of nm across; the labels name
    // the light's own values (lw, lf), never a value mid-change
    function paint(p, span, wl, ft, lw, lf) {
      var wave = p.querySelector('.pl-wave'), lines = p.querySelector('.pl-lines'), d = [], A = 15;
      var pc = function (v) { return (Math.min(v, span) / span * 100).toFixed(3) + '%'; };
      wave.setAttribute('viewBox', '0 0 ' + span + ' ' + HW);
      var step = Math.max(span / 3000, wl / 16);
      for (var x = 0; x <= span + 1e-6; x += step) d.push((x ? 'L' : 'M') + x.toFixed(2) + ' ' + (HW / 2 - A * Math.sin(2 * Math.PI * x / wl)).toFixed(2));
      p.querySelector('.pl-wave-p').setAttribute('d', d.join(''));
      lines.setAttribute('viewBox', '0 0 ' + span + ' ' + HL);
      p.querySelector('.pl-wafer').setAttribute('width', span);
      var g = p.querySelector('.pl-g'), html = '';
      for (var x0 = 0; x0 < span; x0 += 2 * ft) html += '<rect x="' + x0.toFixed(3) + '" y="4" width="' + Math.min(ft, span - x0).toFixed(3) + '" height="27"/>';
      g.innerHTML = html;
      Array.prototype.forEach.call(p.querySelectorAll('.pl-span'), function (s) { s.style.width = pc(wl); });
      var bw = p.querySelector('.pl-br-wave'), bl = p.querySelector('.pl-br-line');
      bw.style.width = pc(wl); bl.style.width = pc(ft);
      bw.querySelector('em').textContent = 'One wavelength, ' + nm(lw) + ' nm';
      bl.querySelector('em').textContent = 'One line, ' + nm(lf) + ' nm';
      p.querySelector('.pl-ruler i').style.width = pc(100);
      place(bw); place(bl);
    }
    // a bracket's label sits to its right, or under it from its left end where the right has no room
    function place(br) {
      var em = br.querySelector('em'), box = br.parentNode.clientWidth;
      if (!box) { em.style.left = 'calc(100% + 8px)'; return; }
      em.style.left = (br.offsetWidth + 8 + em.offsetWidth <= box) ? 'calc(100% + 8px)' : '0';
      em.classList.toggle('under', em.style.left === '0px' || em.style.left === '0');
    }
    // a light's words under the numbers: what it is made with, its sentence and its sources (bare: as text alone, for the
    // unseen copies that hold the panel's height, which take no link)
    function words(w, o, bare) {
      var q = function (sel) { return w.querySelector(sel); };
      q('.pl-mech').textContent = o.mech || ''; q('.pl-cap').textContent = o.cap;
      q('.pl-src .fs-k').textContent = o.src.length > 1 ? 'Sources:' : 'Source:';
      var a = q('.pl-src-a'); a.innerHTML = '';
      o.src.forEach(function (x, i, all) {
        if (i) a.appendChild(document.createTextNode(i === all.length - 1 ? ' and ' : ', '));
        var l = document.createElement(bare ? 'span' : 'a'); l.textContent = x.label;
        if (!bare) { l.href = x.url; l.target = '_blank'; l.rel = 'noopener'; }
        a.appendChild(l);
      });
      if (!bare) q('.pl-glyph').innerHTML = glyph(o.g);
    }
    function say(p, o) {
      var q = function (sel) { return p.querySelector(sel); };
      q('.pl-f-wl').innerHTML = ''; q('.pl-f-wl').appendChild(document.createTextNode(nm(o.wl))); q('.pl-f-wl').appendChild(h('small', '', 'nm'));
      // (the aperture has no unit: an empty one keeps its numeral on the line of the two beside it where the unit sits under)
      q('.pl-f-na').innerHTML = ''; q('.pl-f-na').appendChild(document.createTextNode(String(o.na == null ? '' : o.na))); q('.pl-f-na').appendChild(h('small', 'pl-nou', '&nbsp;'));
      q('.pl-f-ft').innerHTML = ''; q('.pl-f-ft').appendChild(document.createTextNode(nm(o.ft))); var u = h('small'); u.textContent = o.ftU || 'nm'; q('.pl-f-ft').appendChild(u);
      words(q('.pl-how'), o, false);
    }

    var tabs = pick(true), live = panel(true), stillPick = pick(false, P), still = panel(false), sayEl = h('p', 'sr-only pl-say');
    sayEl.setAttribute('aria-live', 'polite');
    live.appendChild(sayEl);
    // (the stage's room, which build/explore.js wrote for the first paint, goes as the drawing comes: the two are as tall)
    var room = stage.querySelector('.xp-size'); if (room) stage.removeChild(room);
    stage.appendChild(tabs); stage.appendChild(live); stage.appendChild(stillPick); stage.appendChild(still);
    var spanOf = function () { var w = live.querySelector('.pl-plot').clientWidth; return w && w < 480 ? 560 : 800; };
    // the still: the light "print" names, on the wide scale
    say(still, L[P]); paint(still, 800, L[P].wl, L[P].ft, L[P].wl, L[P].ft);

    var cur = -1, raf = 0, swapT = 0, shown = { wl: L[0].wl, ft: L[0].ft };
    var btns = Array.prototype.slice.call(tabs.children);
    function set(i, quiet) {
      i = Math.max(0, Math.min(L.length - 1, i));
      if (i === cur) return;
      var o = L[i], from = { wl: shown.wl, ft: shown.ft }; cur = i;
      btns.forEach(function (b, k) { b.setAttribute('aria-checked', k === i ? 'true' : 'false'); b.tabIndex = k === i ? 0 : -1; });
      cancelAnimationFrame(raf); clearTimeout(swapT);
      if (!quiet) sayEl.textContent = o.k + ': light at ' + nm(o.wl) + ' nm, numerical aperture ' + o.na + ', finest line ' + nm(o.ft) + ' ' + (o.ftU || 'nm') + '. ' + o.cap;
      if (quiet || reduced()) { shown = { wl: o.wl, ft: o.ft }; live.classList.remove('swap'); paint(live, spanOf(), o.wl, o.ft, o.wl, o.ft); say(live, o); return; }
      live.classList.add('swap'); swapT = setTimeout(function () { say(live, o); live.classList.remove('swap'); }, 170);
      var t0 = performance.now(), D = 700;
      (function tick(t) {
        var p = Math.min(1, Math.max(0, (t - t0) / D)), e = ease(p);
        shown = { wl: logMix(from.wl, o.wl, e), ft: logMix(from.ft, o.ft, e) };
        paint(live, spanOf(), shown.wl, shown.ft, o.wl, o.ft);
        if (p < 1) raf = requestAnimationFrame(tick); else shown = { wl: o.wl, ft: o.ft };
      })(t0);
    }
    btns.forEach(function (b, i) {
      b.addEventListener('click', function () { set(i); });
      b.addEventListener('keydown', function (e) {
        var to = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? cur + 1 : e.key === 'ArrowLeft' || e.key === 'ArrowUp' ? cur - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? L.length - 1 : null;
        if (to == null) return;
        e.preventDefault(); set(to); btns[cur].focus();
      });
    });
    var redraw = function () { if (cur >= 0) paint(live, spanOf(), shown.wl, shown.ft, L[cur].wl, L[cur].ft); paint(still, 800, L[P].wl, L[P].ft, L[P].wl, L[P].ft); };
    if (window.ResizeObserver) new ResizeObserver(redraw).observe(live); else window.addEventListener('resize', redraw);
    // ?light=N opens on light N (1 to 6), else on the light that tells the most (the one paper prints); with no figure address
    // in the link, it brings the figure into view
    var q = /[?&]light=(\d+)/.exec(location.search), want = q ? +q[1] : 0;
    set(want >= 1 && want <= L.length ? want - 1 : P, true);
    if (want >= 1 && want <= L.length && !location.hash) setTimeout(function () { fig.scrollIntoView({ block: 'start' }); }, 60);
    // for the checks (qa/redesign/check-explain.js, check-figs.js)
    ALL[fig.id] = { steps: L, print: P, set: function (i) { set(i, true); return cur; }, go: function (i) { set(i); return cur; }, at: function () { return cur; }, shown: function () { return { wl: shown.wl, ft: shown.ft, span: spanOf() }; } };
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('.xp-stage[data-live="light"]'), mount); }
  window.CP_LIVE = window.CP_LIVE || {};
  window.CP_LIVE.light = { figs: ALL };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.warn('module live-light.js failed', e); }

/* module: live-reticle.js */
try {
/* Figure 10.3, "How big a package gets, counted in reticle fields" (the owner's "Build it" of 20 Nov 2026 on the explorables
   mockup reticle-fields, as the designer refined it). build/build.js and build/explore.js write the figure's shell from
   content/10: every step as page text (.xp-list: its numbers in data-x, its sentence and its sources) and the Table. This
   module draws into the stage, .xp-stage[data-live="reticle"]:
   - on screen (.lv-screen), a 300 mm wafer drawn to scale with the faint grid of 26 x 33 mm exposure fields, the step's number,
     sentence and source beside it, and a stepped slider with previous and next under it. Squares fill outward from the center
     in a fixed order, so each step keeps the squares of the step before it; only the squares a step adds are wine, counted from
     the step before it in the list, so ?step=N draws what clicking through to N draws. A part field fills from the side that
     faces the center. The H100 step draws the die at its area, in the proportions of a field, inside one field's outline;
   - for paper and the PDF (.xp-still), the step the figure's "print" names, whatever the reader last chose (live.css swaps them).
   Under reduced motion the squares and the words change at once. ?step=1 to 8 opens on that step. */
(function () {
  'use strict';
  var W = 26, H = 33, R = 150, NS = 'http://www.w3.org/2000/svg';
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var el = function (n, a) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); return e; };
  var h = function (tag, cls, html) { var e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  // the fields that sit wholly on the wafer, in the order they fill: rings outward from the center field; a ring that adds
  // columns fills the left column then the right, one that adds rows fills the row above then the row below, each from its
  // middle out, so every step stays a compact block
  var CELLS = (function () {
    var cells = [];
    for (var j = -5; j <= 5; j++) for (var i = -6; i <= 6; i++) {
      var cx = i * W, cy = j * H, ok = true;
      [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (c) { if (Math.hypot(cx + c[0] * W / 2, cy + c[1] * H / 2) > R - 3) ok = false; });
      if (ok) cells.push({ i: i, j: j, m: Math.max(Math.abs(i) * W, Math.abs(j) * H), col: Math.abs(i) * W >= Math.abs(j) * H && i !== 0 });
    }
    cells.sort(function (p, q) {
      if (p.m !== q.m) return p.m - q.m;
      if (p.col !== q.col) return p.col ? -1 : 1;
      if (p.col) return (p.i - q.i) || (Math.abs(p.j) - Math.abs(q.j)) || (p.j - q.j);
      return (p.j - q.j) || (Math.abs(p.i) - Math.abs(q.i)) || (p.i - q.i);
    });
    return cells;
  })();
  function rectFor(c, frac) {
    var x = c.i * W - W / 2, y = c.j * H - H / 2, w = W, hh = H;
    if (frac < 1) {   // a part field fills from the side that faces the center
      if (Math.abs(c.j) * H >= Math.abs(c.i) * W && c.j !== 0) { hh = H * frac; if (c.j < 0) y = y + H - hh; }
      else { w = W * frac; if (c.i < 0) x = x + W - w; }
    }
    return { x: +x.toFixed(3), y: +y.toFixed(3), width: +w.toFixed(3), height: +hh.toFixed(3) };
  }
  // the squares a step draws: { full, frac, n, before } (before: the whole fields the step before it had, which stay neutral)
  function count(S, k) {
    var s = S[k], full = Math.floor(s.v + 1e-9), frac = Math.round((s.v - full) * 100) / 100;
    return { full: full, frac: frac, n: full + (frac > 0 ? 1 : 0), before: k > 0 ? Math.floor(S[k - 1].v + 1e-9) : 0 };
  }

  var ALL = {};
  function mount(stage) {
    var fig = stage.closest('.figure'); if (!fig || stage._live) return;
    var S = Array.prototype.map.call(fig.querySelectorAll('.xp-list > li'), function (li) {
      var o = {}; try { o = JSON.parse(li.getAttribute('data-x') || '{}'); } catch (e) { }
      var cap = li.querySelector('.xp-li-cap');
      o.cap = cap ? cap.textContent : '';
      o.src = Array.prototype.map.call(li.querySelectorAll('.xp-li-src a'), function (a) { return { label: a.textContent, url: a.getAttribute('href') }; });
      return o;
    }).filter(function (o) { return o.v > 0; });
    if (!S.length) return;
    stage._live = true;
    fig.classList.add('figure--live', 'lv-reticle');
    var uid = fig.id || 'xr', P = Math.max(1, Math.min(S.length, +stage.getAttribute('data-print') || S.length)) - 1;

    function panel(live) {
      var id = uid + (live ? '-l' : '-p');
      var p = h('div', 'xr-panel ' + (live ? 'lv-screen' : 'xp-still'));
      if (!live) p.setAttribute('aria-hidden', 'true');
      p.innerHTML =
        '<div class="xr-draw"><svg class="xr-svg" viewBox="-156 -156 312 312"' + (live ? ' role="img" aria-label="Reticle fields drawn to scale on a 300 mm wafer"' : ' aria-hidden="true"') + '>' +
          '<defs><clipPath id="' + id + '-clip"><circle r="150"/></clipPath><radialGradient id="' + id + '-silver" cx="38%" cy="32%" r="80%"><stop offset="0" class="xr-s0"/><stop offset="1" class="xr-s1"/></radialGradient></defs>' +
          '<circle class="xr-wafer" r="150" fill="url(#' + id + '-silver)"/><g class="xr-grid" clip-path="url(#' + id + '-clip)"></g><g class="xr-tiles"></g></svg>' +
          '<div class="xr-dim" aria-hidden="true"><span>300 mm wafer</span></div>' +
          '<div class="xr-key" aria-hidden="true"><span><i class="xr-sw"></i>One reticle field, 26 × 33 mm</span><span><i class="xr-sw xr-sw-new"></i><b class="xr-key-new">Added at this step</b></span></div></div>' +
        '<div class="xr-top"><p class="xr-k">Area</p><p class="xr-big"><span class="xr-num"></span><span class="xr-unit"></span></p><p class="xr-what"></p></div>' +
        '<div class="xr-more"><p class="xr-cap"></p><p class="xr-src"><span class="fs-k"></span> <span class="xr-src-a"></span></p></div>';
      var grid = p.querySelector('.xr-grid');
      for (var x = -W / 2 - W * 6; x <= R; x += W) grid.appendChild(el('line', { x1: x, y1: -R, x2: x, y2: R }));
      for (var y = -H / 2 - H * 5; y <= R; y += H) grid.appendChild(el('line', { x1: -R, y1: y, x2: R, y2: y }));
      return p;
    }
    function draw(p, k, grow) {
      var g = p.querySelector('.xr-tiles'), s = S[k];
      while (g.firstChild) g.removeChild(g.firstChild);
      if (s.die) {
        var sc = Math.sqrt(s.die / (W * H)), f = rectFor(CELLS[0], 1);
        g.appendChild(el('rect', f)).setAttribute('class', 'field');
        g.appendChild(el('rect', { x: +(-W * sc / 2).toFixed(3), y: +(-H * sc / 2).toFixed(3), width: +(W * sc).toFixed(3), height: +(H * sc).toFixed(3), 'class': 'die new' + (grow ? ' grow' : '') }));
        return;
      }
      var c = count(S, k), added = Math.max(1, c.n - c.before), stagger = Math.min(70, 900 / added);
      for (var t = 0; t < c.n; t++) {
        var r = el('rect', rectFor(CELLS[t], t < c.full ? 1 : c.frac)), cls = t >= c.full ? 'part' : '';
        if (t >= c.before) { cls += ' new'; if (grow) { cls += ' grow'; r.style.animationDelay = Math.round((t - c.before) * stagger) + 'ms'; } }
        r.setAttribute('class', cls.trim());
        g.appendChild(r);
      }
    }
    function say(p, k) {
      var s = S[k], q = function (sel) { return p.querySelector(sel); };
      q('.xr-num').textContent = s.num; q('.xr-unit').textContent = s.unit; q('.xr-what').textContent = s.what; q('.xr-cap').textContent = s.cap;
      q('.xr-src .fs-k').textContent = s.src.length > 1 ? 'Sources:' : 'Source:';
      var a = q('.xr-src-a'); a.innerHTML = '';
      s.src.forEach(function (x, i, all) { if (i) a.appendChild(document.createTextNode(i === all.length - 1 ? ' and ' : ', ')); var l = document.createElement('a'); l.href = x.url; l.target = '_blank'; l.rel = 'noopener'; l.textContent = x.label; a.appendChild(l); });
    }

    // the live panel and its controls
    var live = panel(true), still = panel(false);
    var ctl = h('div', 'xr-ctl');
    ctl.innerHTML =
      '<div class="xr-ctl-h"><span class="xr-ctl-k">Step through</span><span class="xr-step"><button type="button" class="xr-prev" aria-label="Previous step">‹</button><output class="xr-of" aria-hidden="true"></output><button type="button" class="xr-next" aria-label="Next step">›</button></span></div>' +
      '<div class="xr-track"><input type="range" min="0" max="' + (S.length - 1) + '" step="1" value="0" aria-label="Package size, step through"></div>' +
      '<div class="xr-ticks" aria-hidden="true"></div><p class="sr-only xr-say" aria-live="polite"></p>';
    live.appendChild(ctl);
    // (the stage's room, which build/explore.js wrote for the first paint from the first step, goes as the drawing comes: the
    // two are as tall, so nothing under the figure moves. Whatever changes the markup of panel(), say() or the controls here
    // must change SIZE.reticle there; qa/redesign/check-explain.js fails when the two stand at different heights)
    var room = stage.querySelector('.xp-size'); if (room) stage.removeChild(room);
    stage.appendChild(live); stage.appendChild(still);
    var range = ctl.querySelector('input'), ticks = ctl.querySelector('.xr-ticks'), prev = ctl.querySelector('.xr-prev'), next = ctl.querySelector('.xr-next'), sayEl = ctl.querySelector('.xr-say');
    S.forEach(function (s, i) {
      var b = document.createElement('button');
      b.type = 'button'; b.tabIndex = -1; b.className = 'xr-tick' + (i === 0 ? ' start' : '') + (i === S.length - 1 ? ' end' : '');
      b.style.left = (i / (S.length - 1) * 100) + '%';
      b.innerHTML = '<b></b><small></small>'; b.firstChild.textContent = s.k; b.lastChild.textContent = s.sub || '';
      b.addEventListener('click', function () { set(i); range.focus({ preventScroll: true }); });
      ticks.appendChild(b);
    });
    // the still: the step "print" names, its new squares counted from the step before it, as on screen
    draw(still, P, false); say(still, P);
    if (P > 0 && !S[P].die) still.querySelector('.xr-key-new').textContent = 'Added beyond ' + S[P - 1].num + ' ' + S[P - 1].unit;

    var cur = -1, swapT = 0;
    function marks(k) {
      var s = S[k];
      live.querySelector('.xr-of').textContent = (k + 1) + ' of ' + S.length;
      range.value = k;
      range.setAttribute('aria-valuetext', s.num + ' ' + s.unit + ', ' + s.what);
      prev.disabled = k === 0; next.disabled = k === S.length - 1;
      Array.prototype.forEach.call(ticks.children, function (b, i) { b.classList.toggle('on', i === k); });
    }
    function set(k, quiet) {
      k = Math.max(0, Math.min(S.length - 1, k));
      if (k === cur) return;
      var down = k < cur; cur = k; marks(k);
      draw(live, k, !down && !quiet && !reduced());   // stepping back redraws without the fill-in
      if (!quiet) sayEl.textContent = S[k].num + ' ' + S[k].unit + ', ' + S[k].what + '. ' + S[k].cap;
      clearTimeout(swapT);
      if (quiet || reduced()) { live.classList.remove('swap'); say(live, k); return; }
      live.classList.add('swap'); swapT = setTimeout(function () { say(live, k); live.classList.remove('swap'); }, 160);
    }
    range.addEventListener('input', function () { set(+range.value); });
    prev.addEventListener('click', function () { set(cur - 1); });
    next.addEventListener('click', function () { set(cur + 1); });
    // ?step=N opens on step N (1 to 8); with no figure address in the link, it brings the figure into view
    var q = /[?&]step=(\d+)/.exec(location.search), want = q ? +q[1] : 0;
    set(want >= 1 && want <= S.length ? want - 1 : 0, true);
    if (want >= 1 && want <= S.length && !location.hash) setTimeout(function () { fig.scrollIntoView({ block: 'start' }); }, 60);
    // for the checks (qa/redesign/check-explain.js, check-figs.js)
    ALL[fig.id] = { steps: S, print: P, cells: CELLS, count: function (k) { return count(S, k); }, set: function (k) { set(k, true); return cur; }, at: function () { return cur; } };
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('.xp-stage[data-live="reticle"]'), mount); }
  window.CP_LIVE = window.CP_LIVE || {};
  window.CP_LIVE.reticle = { figs: ALL };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.warn('module live-reticle.js failed', e); }

/* module: live-saqp.js */
try {
/* Figure 04.3 (04.2 until 21 Nov 2026), "How several passes turn one line into four" (owner approved the mockup on 29 Oct 2026, its latest version).
   A live explainer in the grammar of animations/litho.html (film, light, mask and wafer colors; stepped scenes; one drawing
   that changes in place), with every label in HTML text. build/build.js draws the figure's shell from content/04 (the step
   names and captions, the print still and the note); this module draws into its stage, .anim-stage[data-live="saqp"].
   - The goal first: the line pattern the chip needs is a dashed ghost from the first frame, in both lanes.
   - The limit: a bracket over two printed lines ("the closest spacing one deep ultraviolet exposure prints") and, at Four
     lines, one over two final lines ("a quarter of that spacing"). No pitch is printed, as the chapter gives none.
   - Every change morphs in place: the mask comes down and light falls through it, the film develops into cores, a film coats
     everything, etches back to the side walls, the cores fade, and the spacers serve as the next cores.
   - One color per generation: printed cores amber, first spacers slate (still slate as cores), final lines teal, and wine only
     on the four final lines that came from the middle printed line.
   - A slim EUV lane under it: one exposure prints the same final pattern at once, in step with the main lane. Its mask is a
     mirror (chapter 4), so no mask is drawn there, and the light arrives patterned, labeled as reflected off a mirror mask.
   - Step tiles pile up under the DUV lane, one tile under the EUV lane, and no total line, as no source gives one.
   - The cut: its own mask comes down over the lines, and the line it removes (a teal one, so the middle four stay four) lights
     up, then goes.
   Facts, all from chapter 4 and the glossary's "multipatterning". Geometry: final lines and gaps are 1 unit wide, so the
   printed core is 3 wide on an 8-unit spacing, as SAQP needs.
   Motion: it plays while on screen and loops; a click on the drawing pauses it, a step plays from there. Under reduced motion
   it opens paused on the whole picture (the last step), as the videos do. Paper takes media/saqp-print-end.jpg. */
(function () {
  'use strict';
  var T0 = [0.4, 5.0, 7.6, 10.2, 12.8, 20.4];   // when each step starts, in seconds
  var END = 26.0, LOOP = 28.6;
  // the step tiles: kind (x exposure, d deposition, e etch), the film a deposition lays down, and when it lands
  var DUV = [['x', 0, 2.0], ['d', 1, 5.3], ['e', 0, 7.9], ['e', 0, 10.5], ['d', 2, 14.0], ['e', 0, 15.7], ['e', 0, 17.3], ['x', 0, 22.0], ['e', 0, 23.6]];
  var EUV = [['x', 0, 2.0]];

  var clamp = function (v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return Math.max(a, Math.min(b, v)); };
  var ease = function (p) { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var seg = function (t, a, b) { return ease((t - a) / (b - a)); };
  var hex = function (h) { var n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  var mixc = function (a, b, p) { var x = hex(a), y = hex(b); return 'rgb(' + x.map(function (v, i) { return Math.round(mix(v, y[i], clamp(p))); }).join(',') + ')'; };
  var dark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };

  // ---- geometry, in units (a final line is 1 wide); x runs from -10 to 10 in both lanes
  var X0 = -10, X1 = 10;
  var LANE = {
    duv: { top: 3.2, base: 5.8, slab: 6.8, h: 6.8, m0: 0.85, m1: 1.25 },   // headroom for the mask, light and brackets
    euv: { top: 1.9, base: 4.5, slab: 5.1, h: 5.1, m0: 0.35, m1: 0.65 },   // slim: the same lines, less headroom, and no mask drawn
  };
  var CORES = [-8, 0, 8];
  var coreR = CORES.map(function (c) { return [c - 1.5, c + 1.5]; });
  var sp1R = []; CORES.forEach(function (c) { sp1R.push([c - 2.5, c - 1.5], [c + 1.5, c + 2.5]); });
  var sp2R = []; sp1R.forEach(function (m) { sp2R.push([m[0] - 1, m[0]], [m[1], m[1] + 1]); });
  var CUT = 9;                 // the line the later exposure breaks: a teal one, [6.5, 7.5], so the middle four stay four
  var MINE = [4, 5, 6, 7];     // the middle core's four lines: the only wine
  var TARGET = sp2R.filter(function (r, i) { return i !== CUT; });   // the pattern the chip needs, gap included
  var GAPS = [[X0 - 1, -9.5], [-6.5, -1.5], [1.5, 6.5], [9.5, X1 + 1]];
  var CUTOPEN = [6.15, 7.85];
  // the open parts of a mask whose dark parts are the given intervals
  function opens(dark) { var o = [], x = X0 - 1; dark.slice().sort(function (a, b) { return a[0] - b[0]; }).forEach(function (r) { if (r[0] > x) o.push([x, r[0]]); x = Math.max(x, r[1]); }); if (x < X1 + 1) o.push([x, X1 + 1]); return o; }
  var EUVOPEN = opens(TARGET);

  // a film laid evenly over standing lines d thick, then etched straight down by e: columns of [x0, x1, top, bottom]
  function film(mandrels, d, e, L) {
    var xs = [X0 - 1, X1 + 1];
    mandrels.forEach(function (m) { xs.push(m[0], m[1], m[0] - d, m[1] + d); });
    xs.sort(function (a, b) { return a - b; });
    var cols = [];
    for (var i = 0; i + 1 < xs.length; i++) {
      var a = xs[i], b = xs[i + 1]; if (b - a < 1e-6) continue;
      var m = (a + b) / 2;
      var inM = mandrels.some(function (r) { return m > r[0] && m < r[1]; }), inD = mandrels.some(function (r) { return m > r[0] - d && m < r[1] + d; });
      var bot = inM ? L.top : L.base, top = (inD ? L.top - d : L.base - d) + e;
      if (top < bot - 1e-4) cols.push([a, b, top, bot]);
    }
    return cols;
  }
  // the film, light and wafer colors of animations/litho.html, per theme
  function palette() {
    return dark()
      ? { si: '#343b45', film: '#c98f2e', lit: '#efdcae', sp1: '#7d8ea3', sp2: '#5fa3a4', wine: '#a8414b', mask: '#59626e', violet: '150,132,255', violetInk: '#a99cff', ghost: 'rgba(232,231,227,0.55)', dim: 'rgba(232,231,227,0.75)' }
      : { si: '#2c323b', film: '#c98f2e', lit: '#efdcae', sp1: '#8a9bb0', sp2: '#4f8a8b', wine: '#7a1f2b', mask: '#2b323c', violet: '112,92,220', violetInk: '#5a4bb0', ghost: 'rgba(23,23,22,0.5)', dim: 'rgba(69,68,63,0.9)' };
  }
  // step 1 in either lane: the film rises, the mask comes down, light falls through it, the wash clears what it lit
  function printPhase(t) {
    var coat = seg(t, 0.5, 1.1), drop = seg(t, 1.0, 1.8), lift = seg(t, 3.6, 4.2);
    var on = seg(t, 1.9, 2.1) * (1 - seg(t, 2.8, 3.0)), lit = seg(t, 2.1, 2.7), wash = seg(t, 3.0, 3.7);
    return { coat: coat, on: on, lit: lit, wash: wash, drop: drop * (1 - lift), maskA: clamp(drop * 1.4) * (1 - lift) };
  }

  var GLYPH = {
    x: '<path d="M6 3.5v6.5M10 3.5v6.5M14 3.5v6.5M4.5 13.5h11"/><path d="M4.5 16h11"/>',
    d: '<path d="M3.5 16h13M5 16v-4h3V7.5h4V12h3v4"/>',
    e: '<path d="M3.5 16h13M10 13V4.5M7 7.5l3-3 3 3"/>',
  };
  var KIND = { x: 'var(--sq-violet)', e: 'var(--sq-etch)', d1: 'var(--sq-dep)', d2: 'var(--sq-gen2)' };
  function tileHtml(d, row, i) {
    var k = d[0] === 'd' ? KIND['d' + d[1]] : KIND[d[0]];
    return '<li class="sq-tile off" data-row="' + row + '" data-i="' + i + '" style="--k:' + k + '"><svg viewBox="0 0 20 20" aria-hidden="true">' + GLYPH[d[0]] + '</svg></li>';
  }
  function legendTile(kind, k) { return '<span class="sq-tile sq-tile-s" style="--k:' + k + '"><svg viewBox="0 0 20 20" aria-hidden="true">' + GLYPH[kind] + '</svg></span>'; }

  var ALL = {};
  function mount(stage) {
    var fig = stage.closest('.figure'); if (!fig || stage._live) return;
    stage._live = true;
    fig.classList.add('figure--live', 'lv-saqp');
    var btns = Array.prototype.slice.call(fig.querySelectorAll('.anim-steps button'));
    var caps = Array.prototype.map.call(fig.querySelectorAll('.anim-transcript li'), function (li) { return li.textContent.replace(/^[^.]*\.\s*/, ''); });
    var n = Math.min(btns.length, T0.length), capEl = fig.querySelector('.anim-cap');
    var C = palette(), lanes = {}, labs = {}, tiles = [], t = 0, playing = false, user = false, cur = -1, last = 0, inView = false, timer = 0;

    var ghostKey = '<span class="sq-ghostkey"><svg viewBox="0 0 12 16" aria-hidden="true"><rect x="1" y="1" width="10" height="14"/></svg>The lines the chip needs</span>';
    var screen = document.createElement('div');
    screen.className = 'lv-screen';
    screen.innerHTML =
      '<p class="sq-lane-k"><span>Deep ultraviolet immersion scanner, 193 nm light</span>' + ghostKey + '</p>' +
      '<div class="lv-draw sq-draw" data-lane="duv"><canvas aria-hidden="true"></canvas>' +
        '<span class="lv-lab" data-l="mask">Mask</span><span class="lv-lab sq-onfilm" data-l="core">Core</span>' +
        '<span class="lv-lab lead" data-l="spacer">Spacer</span><span class="lv-lab sq-onwafer" data-l="wafer">Wafer</span><span class="lv-lab lead" data-l="cut">Cut</span>' +
        '<span class="lv-lab sq-dim" data-l="b1">The closest spacing one deep ultraviolet exposure prints</span><span class="lv-lab sq-dim" data-l="b2">A quarter of that spacing</span></div>' +
      '<ol class="sq-tiles" aria-hidden="true">' + DUV.map(function (d, i) { return tileHtml(d, 0, i); }).join('') + '</ol>' +
      '<p class="sq-lane-k sq-lane-euv"><span>Extreme ultraviolet scanner, 13.5 nm light</span></p>' +
      '<div class="lv-draw sq-draw sq-draw-euv" data-lane="euv"><canvas aria-hidden="true"></canvas><span class="lv-lab sq-dim sq-reflect" data-l="reflect">Light reflected off a mirror mask</span></div>' +
      '<ol class="sq-tiles" aria-hidden="true">' + EUV.map(function (d, i) { return tileHtml(d, 1, i); }).join('') + '</ol>' +
      '<p class="sq-legend" aria-hidden="true"><span>' + legendTile('x', KIND.x) + 'Exposure</span><span>' + legendTile('d', KIND.d1) + 'Deposition</span><span>' + legendTile('e', KIND.e) + 'Etch</span></p>';
    // (the stage's room, which build/explore.js SIZE.saqp wrote for the first paint, goes as the drawing comes: the two are as
    // tall, so nothing under the figure moves. Whatever changes the markup above must change SIZE.saqp there)
    Array.prototype.forEach.call(fig.querySelectorAll('.xp-size'), function (e) { e.parentNode.removeChild(e); });
    stage.insertBefore(screen, stage.firstChild);
    screen.querySelectorAll('.sq-draw').forEach(function (d) { var cv = d.querySelector('canvas'); lanes[d.getAttribute('data-lane')] = { cv: cv, ctx: cv.getContext('2d'), w: 0, K: 1 }; });
    screen.querySelectorAll('.lv-lab').forEach(function (el) { labs[el.getAttribute('data-l')] = el; });
    tiles = Array.prototype.map.call(screen.querySelectorAll('.sq-tiles .sq-tile'), function (el) { var row = +el.getAttribute('data-row'), i = +el.getAttribute('data-i'); return { el: el, at: (row ? EUV : DUV)[i][2] }; });

    function painter(lane) {
      var o = lanes[lane], L = LANE[lane], ctx = o.ctx, K = o.K;
      var px = function (x) { return (x - X0) * K; }, py = function (y) { return y * K; };
      return {
        L: L, ctx: ctx, K: K, px: px, py: py,
        rect: function (x0, x1, y0, y1, col, a) {
          if (y1 - y0 <= 0 || x1 - x0 <= 0 || a === 0) return;
          ctx.globalAlpha = a == null ? 1 : a; ctx.fillStyle = col; ctx.fillRect(px(x0), py(y0), (x1 - x0) * K, (y1 - y0) * K); ctx.globalAlpha = 1;
        },
        beam: function (x0, x1, y0, y1, a) {
          if (a <= 0 || y1 <= y0) return;
          var g = ctx.createLinearGradient(0, py(y0), 0, py(y1));
          g.addColorStop(0, 'rgba(' + C.violet + ',' + (0.22 * a) + ')'); g.addColorStop(1, 'rgba(' + C.violet + ',' + (0.45 * a) + ')');
          ctx.fillStyle = g; ctx.fillRect(px(x0), py(y0), (x1 - x0) * K, (y1 - y0) * K);
        },
        // a mask: a dark bar with the given openings, lowered into place by drop (0 = up and out of sight, 1 = in place)
        mask: function (open, drop, a) {
          if (a <= 0) return;
          var y0 = mix(-L.m1 - 0.2, L.m0, drop), y1 = y0 + (L.m1 - L.m0);
          ctx.globalAlpha = a; ctx.fillStyle = C.mask;
          var x = X0 - 1; open.forEach(function (r) { if (r[0] > x) ctx.fillRect(px(x), py(y0), (r[0] - x) * K, (y1 - y0) * K); x = r[1]; });
          if (x < X1 + 1) ctx.fillRect(px(x), py(y0), (X1 + 1 - x) * K, (y1 - y0) * K);
          ctx.globalAlpha = 1;
        },
        ghost: function (list) {
          ctx.save(); ctx.strokeStyle = C.ghost; ctx.lineWidth = 1; ctx.setLineDash([3, 3]);
          list.forEach(function (r) { ctx.strokeRect(Math.round(px(r[0])) + 0.5, Math.round(py(L.top)) + 0.5, Math.round((r[1] - r[0]) * K) - 1, Math.round((L.base - L.top) * K) - 1); });
          ctx.restore();
        },
        bracket: function (xa, xb, a) {
          if (a <= 0) return;
          var y = py(L.top - 0.42), yt = py(L.top - 0.08);
          ctx.save(); ctx.globalAlpha = a; ctx.strokeStyle = C.dim; ctx.lineWidth = 1.2;
          ctx.beginPath(); ctx.moveTo(px(xa), yt); ctx.lineTo(px(xa), y); ctx.lineTo(px(xb), y); ctx.lineTo(px(xb), yt); ctx.stroke(); ctx.restore();
        },
      };
    }
    function clear(lane) { var o = lanes[lane]; o.ctx.setTransform(1, 0, 0, 1, 0, 0); o.ctx.clearRect(0, 0, o.cv.width, o.cv.height); var dpr = o.cv.width / o.w; o.ctx.setTransform(dpr, 0, 0, dpr, 0, 0); }

    function render(t) {
      if (!lanes.duv.w) return;
      // ======== the deep ultraviolet lane ========
      clear('duv'); var P = painter('duv'), L = P.L;
      P.rect(X0 - 1, X1 + 1, L.base, L.slab, C.si);
      var p1 = printPhase(t), top1 = mix(L.base, L.top, p1.coat), coreGone = seg(t, 10.5, 11.7);
      if (p1.coat > 0) {
        if (p1.wash <= 0) P.rect(X0 - 1, X1 + 1, top1, L.base, C.film);
        coreR.forEach(function (r) { P.rect(r[0], r[1], top1, L.base, C.film, 1 - coreGone); });
        if (p1.lit > 0 && p1.wash < 1) GAPS.forEach(function (g) { P.rect(g[0], g[1], mix(top1, L.base, p1.wash), L.base, mixc(C.film, C.lit, p1.lit)); });
      }
      // 2 and 3: a film over everything, then etched straight down to the side walls
      var d1 = seg(t, 5.3, 6.9), e1 = seg(t, 7.9, 9.4), s1Gone = seg(t, 17.3, 18.4);
      if (d1 > 0 && e1 < 1) film(coreR, d1, e1 * d1, L).forEach(function (c) { P.rect(c[0], c[1], c[2], c[3], C.sp1); });
      else if (e1 >= 1) sp1R.forEach(function (r) { P.rect(r[0], r[1], L.top, L.base, C.sp1, 1 - s1Gone); });
      // 6, under the lines: the cut's film
      var rcoat = seg(t, 20.6, 21.3), rlit = seg(t, 22.2, 22.8), rwash = seg(t, 23.0, 23.4), strip = seg(t, 24.6, 25.2), RT = mix(L.base, L.top - 0.5, rcoat);
      if (rcoat > 0 && strip < 1) {
        P.rect(X0 - 1, CUTOPEN[0], RT, L.base, C.film, 1 - strip); P.rect(CUTOPEN[1], X1 + 1, RT, L.base, C.film, 1 - strip);
        P.rect(CUTOPEN[0], CUTOPEN[1], mix(RT, L.base, rwash), L.base, mixc(C.film, C.lit, rlit), 1 - strip);
      }
      // 5: the same again on the spacers, now the cores; the final lines, and wine on the middle four
      var d2 = seg(t, 14.0, 15.4), e2 = seg(t, 15.7, 17.0), wine = seg(t, 18.5, 19.2), cutGone = seg(t, 23.6, 24.4), hl = seg(t, 22.3, 22.8) * (1 - cutGone);
      if (d2 > 0 && e2 < 1) film(sp1R, d2, e2 * d2, L).forEach(function (c) { P.rect(c[0], c[1], c[2], c[3], C.sp2); });
      else if (e2 >= 1) sp2R.forEach(function (r, i) { P.rect(r[0], r[1], L.top, L.base, MINE.indexOf(i) >= 0 ? mixc(C.sp2, C.wine, wine) : C.sp2, i === CUT ? 1 - cutGone : 1); });
      // the line the cut removes, lit up before it goes
      if (hl > 0) { var r = sp2R[CUT]; P.rect(r[0], r[1], L.top, L.base, 'rgb(' + C.violet + ')', 0.35 * hl); P.ctx.save(); P.ctx.globalAlpha = hl; P.ctx.strokeStyle = C.violetInk; P.ctx.lineWidth = 2; P.ctx.strokeRect(P.px(r[0]) - 1, P.py(L.top) - 1, (r[1] - r[0]) * P.K + 2, (L.base - L.top) * P.K + 1); P.ctx.restore(); }
      // masks and light: step 1, then the cut's own mask
      var cdrop = seg(t, 21.2, 21.9) * (1 - seg(t, 23.2, 23.8)), con = seg(t, 22.0, 22.2) * (1 - seg(t, 22.8, 23.0));
      P.mask(GAPS, p1.drop, p1.maskA);
      if (p1.on > 0) { P.beam(X0 - 1, X1 + 1, 0, L.m0, p1.on * 0.6); GAPS.forEach(function (g) { P.beam(g[0], g[1], L.m1, top1, p1.on); }); }
      P.mask([CUTOPEN], cdrop, clamp(cdrop * 1.4));
      if (con > 0) { P.beam(X0 - 1, X1 + 1, 0, L.m0, con * 0.6); P.beam(CUTOPEN[0], CUTOPEN[1], L.m1, RT, con); }
      // the goal, from the first frame; the two brackets
      P.ghost(TARGET);
      var b1 = seg(t, 4.2, 4.6) * (1 - seg(t, 5.4, 5.8)), b2 = seg(t, 19.2, 19.6) * (1 - seg(t, 20.4, 20.8));
      P.bracket(0, 8, b1); P.bracket(-3, -1, b2);

      // ======== the extreme ultraviolet lane: one exposure prints the final pattern ========
      clear('euv'); var E = painter('euv'), LE = E.L, q = printPhase(t), topE = mix(LE.base, LE.top, q.coat);
      E.rect(X0 - 1, X1 + 1, LE.base, LE.slab, C.si);
      if (q.coat > 0) {
        if (q.wash <= 0) E.rect(X0 - 1, X1 + 1, topE, LE.base, C.film);
        TARGET.forEach(function (r) { E.rect(r[0], r[1], topE, LE.base, C.film); });
        if (q.lit > 0 && q.wash < 1) EUVOPEN.forEach(function (g) { E.rect(g[0], g[1], mix(topE, LE.base, q.wash), LE.base, mixc(C.film, C.lit, q.lit)); });
      }
      // an EUV mask is a mirror: the light arrives already patterned, from above, with no mask in its path
      if (q.on > 0) EUVOPEN.forEach(function (g) { E.beam(g[0], g[1], 0, topE, q.on); });
      E.ghost(TARGET);

      // ======== labels, tiles, step marker ========
      var vis = {
        mask: Math.max(p1.maskA, clamp(cdrop * 1.4)) > 0.6 ? 1 : 0,
        core: clamp((t - 3.8) / 0.4) * (1 - clamp((t - 10.5) / 0.4)),
        spacer: clamp((t - 9.2) / 0.4) * (1 - clamp((t - 14.0) / 0.4)),
        wafer: 1, cut: clamp((t - 25.0) / 0.4), b1: b1, b2: b2, reflect: clamp((t - 1.7) / 0.3) * (1 - clamp((t - 3.2) / 0.3)),
      };
      Object.keys(vis).forEach(function (k) { labs[k].style.opacity = vis[k].toFixed(2); });
      var sp = t >= 12.9 ? 'Spacer, now a core' : 'Spacer';
      if (labs.spacer.textContent !== sp) labs.spacer.textContent = sp;
      tiles.forEach(function (tk) { tk.el.classList.toggle('off', t < tk.at); });
      var i = 0; for (var j = 0; j < n; j++) if (t >= T0[j] - 0.05) i = j;
      show(i);
    }
    function place(el, lane, x, y, how) {
      var L = LANE[lane];
      el.style.left = ((x - X0) / (X1 - X0) * 100) + '%'; el.style.top = (y / L.h * 100) + '%';
      el.style.transform = how === 'l' ? 'translate(0, -50%)' : how === 'r' ? 'translate(-100%, -50%)' : how === 'rb' ? 'translate(-100%, -100%)' : how === 'b' ? 'translate(-50%, -100%)' : 'translate(-50%, -50%)';
    }
    function show(i) {
      if (i === cur) return; cur = i;
      btns.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (capEl && caps[i]) capEl.textContent = caps[i];
    }
    function size() {
      var w = lanes.duv.cv.parentNode.clientWidth; if (!w) return;
      var dpr = Math.min(window.devicePixelRatio || 1, 3);
      ['duv', 'euv'].forEach(function (k) {
        var o = lanes[k], L = LANE[k]; o.w = w; o.K = w / (X1 - X0);
        o.cv.width = Math.round(w * dpr); o.cv.height = Math.round(w * L.h / (X1 - X0) * dpr); o.cv.style.height = (w * L.h / (X1 - X0)) + 'px';
      });
      var K = lanes.duv.K, L = LANE.duv;
      labs.spacer.style.setProperty('--lead', Math.max(5, 0.45 * K) + 'px');
      labs.cut.style.setProperty('--lead', Math.max(8, (L.base - 0.4 - (L.top - 0.5)) * K) + 'px');
      render(Math.min(t, END));
    }
    function frame(now) {
      if (!playing) return;
      t += Math.min(0.1, (now - last) / 1000); last = now;
      if (t >= LOOP) t = 0;
      render(Math.min(t, END));
      timer = requestAnimationFrame(frame);
    }
    function play() { if (playing) return; playing = true; fig.classList.remove('is-paused'); last = performance.now(); timer = requestAnimationFrame(frame); stage.setAttribute('aria-label', 'Pause the animation'); }
    function pause() { playing = false; cancelAnimationFrame(timer); fig.classList.add('is-paused'); stage.setAttribute('aria-label', 'Play the animation'); }

    var L = LANE.duv;
    place(labs.mask, 'duv', 9.8, L.m0 - 0.08, 'rb'); place(labs.core, 'duv', 0, (L.top + L.base) / 2, 'c');
    place(labs.spacer, 'duv', -2, L.top - 0.55, 'b'); place(labs.wafer, 'duv', 9.75, (L.base + L.slab) / 2, 'r'); place(labs.cut, 'duv', 7, L.top - 0.5, 'b'); place(labs.reflect, 'euv', -9.8, 0.5, 'l');
    place(labs.b1, 'duv', 4, L.top - 0.55, 'b'); place(labs.b2, 'duv', -2, L.top - 0.55, 'b');
    var toggle = function () { user = playing; if (playing) pause(); else play(); };
    stage.addEventListener('click', toggle);
    stage.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggle(); } });
    // a step is a request to watch from there: it plays at once, even after a pause (as the videos' steps do)
    btns.forEach(function (b, i) { b.addEventListener('click', function () { if (i >= n) return; t = T0[i] + 0.05; user = false; render(t); play(); }); });
    size();
    if (window.ResizeObserver) new ResizeObserver(size).observe(lanes.duv.cv.parentNode); else window.addEventListener('resize', size);
    new MutationObserver(function () { C = palette(); render(Math.min(t, END)); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // under reduced motion it opens on the whole picture, paused, and plays only when asked; otherwise it plays while on screen
    if (reduced()) { t = END; render(t); pause(); }
    else if ('IntersectionObserver' in window) {
      new IntersectionObserver(function (en) { en.forEach(function (x) { inView = x.isIntersecting; if (inView && !user) play(); else if (!inView && playing) { pause(); fig.classList.remove('is-paused'); } }); }, { threshold: 0.3 }).observe(stage);
    } else play();
    // for the checks (qa/redesign/check-explain.js) and the print still (qa/redesign/live-stills.js)
    ALL[fig.id] = { seek: function (s) { t = s; pause(); render(Math.min(t, END)); }, play: play, pause: pause, end: END, t0: T0.slice(0, n), time: function () { return t; } };
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('.anim-stage[data-live="saqp"]'), mount); }
  window.CP_LIVE = window.CP_LIVE || {};
  window.CP_LIVE.saqp = ALL;
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.warn('module live-saqp.js failed', e); }

/* module: live-yield.js */
try {
/* Figure 07.1, "Why big chips lose more to defects", driven live by its own model (owner approved the mockup on 29 Oct 2026).
   build/build.js draws the figure's shell from content/07 (today's four steps and their captions, the print still and the
   note); this module draws the wafer and the model's output into its stage, .anim-stage[data-live="yield"], and puts two
   sliders under it.
   The model is the one animations/defects.html rendered for today's video, run in the page: die yield = (1 + D0 x A / a)^-a
   with a = 3 (Parhami, Dependable Computing, ch. 5, Example 5.2, the source chapter 7 cites), on the textbook's wafer: 70 mm in
   radius, holding 120 dies of 1 x 1 cm or 26 of 2 x 2 cm. The four steps are today's four, with today's captions, and they set
   the sliders. The sliders then drive the model: chip size from 1 cm up to the 26 by 33 mm patch one exposure prints
   (chapter 4), and defects from 0.1 to 1.0 per square cm.
   What it prints is only what the model computes for the setting, under "The model's output" (the owner approved these as
   the one place a number is computed on screen): the share of flawless 1 cm chips, of the chosen chips, and the cost of a
   good chosen chip against a good 1 cm chip, (dies of 1 cm x their share) / (chosen dies x their share), with the shares as
   shown, to a tenth of a percent. At 0.8 and 2 cm that gives back the chapter's 49.2, 11.3 and 20.1.
   The wafer: the specks are today's (the same random draw, seed 131, the first 123 of them at 0.8), cleared off the lines
   between chips; where the draw would leave more or fewer flawless chips than the formula's share allows, the fewest specks
   move to a neighboring chip until the count matches. Other sizes fill the wafer with whole chips on a grid laid from the
   1 cm grid's lines, the layout that fits the most (which gives the textbook's 120 and 26). qa/redesign/sweep-yield.js checks
   every setting. Paper takes media/yield-print-end.jpg, the site's inputs. */
(function () {
  'use strict';
  // ---------------- the model ----------------
  var rng = function (seed) { return function () { seed |= 0; seed = seed + 0x6D2B79F5 | 0; var t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  var RAD = 70, CL = 3, SEED = 131, EDGE = 1.25, KEEP = 2.2;
  var AREA_CM2 = Math.PI * Math.pow(RAD / 10, 2), MAXSPECK = Math.round(1.0 * AREA_CM2);
  function clustered(r, N) {
    var sp = [];
    while (sp.length < N) {
      var cx, cy; do { cx = (r() * 2 - 1) * RAD; cy = (r() * 2 - 1) * RAD; } while (Math.hypot(cx, cy) > RAD);
      var k = 1 + Math.floor(r() * 8);
      for (var j = 0; j < k && sp.length < N; j++) {
        var ang = r() * 6.283, rad = 9 * Math.sqrt(-2 * Math.log(1 - r() * 0.999));
        var x = cx + Math.cos(ang) * rad, y = cy + Math.sin(ang) * rad;
        if (Math.hypot(x, y) < RAD) sp.push({ x: x, y: y, t: r() });
      }
    }
    return sp;
  }
  var POOL = null;
  var pool = function () { return POOL || (POOL = clustered(rng(SEED), MAXSPECK)); };
  var sizeOf = function (v) { return v <= 26 ? [v, v] : [26, v]; };
  function gridAt(w, h, ox, oy) {
    var out = [], n = Math.ceil(RAD / Math.min(w, h)) + 2;
    for (var j = -n; j <= n; j++) for (var i = -n; i <= n; i++) {
      var x = ox + i * w, y = oy + j * h;
      if (Math.max(Math.hypot(x, y), Math.hypot(x + w, y), Math.hypot(x, y + h), Math.hypot(x + w, y + h)) <= RAD) out.push({ x: x, y: y, w: w, h: h });
    }
    return out;
  }
  var offs = function (w) { var s = []; for (var k = 0; k < 40; k++) { var v = (k * 10) % w; if (s.indexOf(v) < 0) s.push(v); } return s.map(function (v) { return -v; }); };
  var GRIDS = {};
  function layout(v) {
    if (GRIDS[v]) return GRIDS[v];
    var wh = sizeOf(v), w = wh[0], h = wh[1], best = null;
    offs(h).forEach(function (oy) { offs(w).forEach(function (ox) { var g = gridAt(w, h, ox, oy); if (!best || g.length > best.dies.length) best = { w: w, h: h, ox: ox, oy: oy, dies: g }; }); });
    return (GRIDS[v] = best);
  }
  var yieldOf = function (areaCm2, d0) { return Math.pow(1 + d0 * areaCm2 / CL, -CL); };
  var r3 = function (y) { return Math.round(y * 1000) / 1000; };
  function readouts(v, d0) {
    var L = layout(v), ref = layout(10);
    var y1 = r3(yieldOf(1, d0)), y = r3(yieldOf(L.w * L.h / 100, d0));
    return { y1: y1, y: y, cost: (ref.dies.length * y1) / (L.dies.length * y), n: L.dies.length, good: Math.round(y * L.dies.length) };
  }
  var inDie = function (s, d) { return s.x >= d.x && s.x < d.x + d.w && s.y >= d.y && s.y < d.y + d.h; };
  var dieOf = function (s, dies) { for (var i = 0; i < dies.length; i++) if (inDie(s, dies[i])) return i; return -1; };
  var clampIn = function (s, d, m) { return { x: Math.min(Math.max(s.x, d.x + m), d.x + d.w - m), y: Math.min(Math.max(s.y, d.y + m), d.y + d.h - m) }; };
  var distTo = function (s, d) { return Math.hypot(Math.max(d.x - s.x, 0, s.x - (d.x + d.w)), Math.max(d.y - s.y, 0, s.y - (d.y + d.h))); };
  var cdist = function (a, b) { return Math.hypot(a.x + a.w / 2 - b.x - b.w / 2, a.y + a.h / 2 - b.y - b.h / 2); };
  var CACHE = {};
  function wafer(v, d0) {
    var key = v + '|' + d0; if (CACHE[key]) return CACHE[key];
    var L = layout(v), dies = L.dies, n = Math.round(d0 * AREA_CM2);
    var sp = pool().slice(0, n).map(function (s) { return { x: s.x, y: s.y, t: s.t }; });
    var off = function (val, o, step) { var g = o + Math.round((val - o) / step) * step, e = val - g; return Math.abs(e) >= EDGE ? val : g + (e < 0 ? -EDGE : EDGE); };
    sp.forEach(function (s) { var x = off(s.x, L.ox, L.w), y = off(s.y, L.oy, L.h); if (Math.hypot(x, y) < RAD - 0.5) { s.x = x; s.y = y; } });
    var target = dies.length - readouts(v, d0).good;
    for (var it = 0; it < 400; it++) {
      var where = sp.map(function (s) { return dieOf(s, dies); }), count = dies.map(function () { return 0; });
      where.forEach(function (i) { if (i >= 0) count[i]++; });
      var dead = count.filter(function (c) { return c > 0; }).length;
      if (dead === target) break;
      if (dead > target) {   // a chip too many is hit: its specks join the nearest hit chip
        var pick = -1, pd = 1e9;
        dies.forEach(function (d, i) { if (!count[i]) return; var near = 1e9; dies.forEach(function (e, j) { if (j !== i && count[j]) near = Math.min(near, cdist(d, e)); }); var sc = count[i] * 1000 + near; if (sc < pd) { pd = sc; pick = i; } });
        var to = -1, td = 1e9; dies.forEach(function (e, j) { if (j !== pick && count[j]) { var c = cdist(dies[pick], e); if (c < td) { td = c; to = j; } } });
        if (to < 0) break;
        sp.forEach(function (s, k) { if (where[k] === pick) { var q = clampIn(s, dies[to], EDGE); s.x = q.x; s.y = q.y; } });
      } else {                // a chip too few is hit: the nearest spare speck moves onto the nearest clean chip
        var best = null;
        sp.forEach(function (s, k) { var i = where[k]; if (i >= 0 && count[i] < 2) return; dies.forEach(function (d, j) { if (count[j]) return; var dd = distTo(s, d); if (!best || dd < best.dd) best = { k: k, j: j, dd: dd }; }); });
        if (!best) break;
        var q2 = clampIn(sp[best.k], dies[best.j], EDGE); sp[best.k].x = q2.x; sp[best.k].y = q2.y;
      }
    }
    var wh = sp.map(function (s) { return dieOf(s, dies); }), hit = dies.map(function () { return false; });
    wh.forEach(function (i) { if (i >= 0) hit[i] = true; });
    sp.forEach(function (s, k) {
      var i = wh[k];
      if (i >= 0) { var q = clampIn(s, dies[i], EDGE); s.x = q.x; s.y = q.y; return; }
      dies.forEach(function (d, j) {   // a stray speck keeps clear of a clean chip, so none seems to sit on one
        if (hit[j] || distTo(s, d) >= KEEP) return;
        var ox = s.x < d.x ? d.x - s.x : s.x - (d.x + d.w), oy = s.y < d.y ? d.y - s.y : s.y - (d.y + d.h);
        var x = ox >= oy ? (s.x < d.x ? d.x - KEEP : d.x + d.w + KEEP) : s.x, y = ox >= oy ? s.y : (s.y < d.y ? d.y - KEEP : d.y + d.h + KEEP);
        if (Math.hypot(x, y) < RAD - 0.8 && dieOf({ x: x, y: y }, dies) < 0) { s.x = x; s.y = y; }
      });
    });
    return (CACHE[key] = { L: L, sp: sp, hit: dies.map(function (d) { return sp.some(function (s) { return inDie(s, d); }); }) });
  }

  // ---------------- the figure ----------------
  var SIZE = [10, 10, 20, 20];   // the chip size each of today's four steps sets, in mm (the density is the textbook's 0.8)
  var FREE = 'The formula’s output for the chip size and density of specks set below, on the textbook example’s wafer.';
  var clamp = function (v, a, b) { a = a == null ? 0 : a; b = b == null ? 1 : b; return Math.max(a, Math.min(b, v)); };
  var ease = function (p) { p = clamp(p); return p < 0.5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2; };
  var easeOut = function (p) { return 1 - Math.pow(1 - clamp(p), 3); };
  var mix = function (a, b, p) { return a + (b - a) * p; };
  var dark = function () { return document.documentElement.getAttribute('data-theme') === 'dark'; };
  var reduced = function () { return window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches; };
  var dims = function (v) { var wh = sizeOf(v); return wh[0] + ' × ' + wh[1] + ' mm'; };
  var pct = function (y) { return (y * 100).toFixed(1); };
  var times = function (c) { return c < 100 ? c.toFixed(1) : String(Math.round(c)); };
  var dstr = function (d) { var s = String(Math.round(d * 100) / 100); return s === '1' ? '1.0' : s; };

  var ALL = {};
  function mount(stage) {
    var fig = stage.closest('.figure'); if (!fig || stage._live) return;
    stage._live = true;
    fig.classList.add('figure--live', 'lv-yield');
    var btns = Array.prototype.slice.call(fig.querySelectorAll('.anim-steps button'));
    var caps = Array.prototype.map.call(fig.querySelectorAll('.anim-transcript li'), function (li) { return li.textContent.replace(/^[^.]*\.\s*/, ''); });
    var nSteps = Math.min(btns.length, SIZE.length), capEl = fig.querySelector('.anim-cap'), uid = fig.id || 'yd';
    var cv, ctx, rows, outs = {}, inputs = {}, cssW = 0;
    var state = { v: 20, d0: 0.8, step: nSteps - 1 };
    // what the drawing shows: a view, tweened between steps
    var view = { speck: 1, draw: 1, fill: 1, keep: 1, prev: null, prevA: 0, move: 1, rows: [1, 1, 1], on: 1 };
    var anim = null, chain = [], touched = false;

    var row = function (unit) { return '<div class="yd-row"><span class="yd-num"></span><span class="yd-unit">' + unit + '</span><span class="yd-name"></span></div>'; };
    var tick = function (p, html, cls) { return '<span class="yd-tick' + (cls ? ' ' + cls : '') + '" style="left:' + (p * 100).toFixed(2) + '%">' + html + '</span>'; };
    var wrap = document.createElement('div');
    wrap.innerHTML =
      '<div class="yd-wafer lv-screen"><canvas role="img" aria-label="A simulated wafer of chips, with the specks that land on it and the chips they spoil"></canvas></div>' +
      '<div class="yd-read lv-screen" aria-live="polite"><p class="yd-k">The model’s output</p>' + row('percent flawless') + row('percent flawless') + row('times the cost') + '</div>';
    // (the stage's room and the sliders', which build/explore.js SIZE.yield wrote for the first paint, go as the drawing comes:
    // they are as tall, so nothing under the figure moves. Whatever changes the markup here must change SIZE.yield there)
    Array.prototype.forEach.call(fig.querySelectorAll('.xp-size'), function (e) { e.parentNode.removeChild(e); });
    while (wrap.firstChild) stage.insertBefore(wrap.firstChild, stage.querySelector('.anim-print'));
    var ctls = document.createElement('div');
    ctls.className = 'yd-ctls lv-screen';
    ctls.innerHTML =
      '<div class="yd-ctl"><label class="yd-ctl-h" for="' + uid + '-v"><span class="yd-ctl-k">Chip size</span><output id="' + uid + '-vo" for="' + uid + '-v"></output></label>' +
        '<div class="yd-track"><input id="' + uid + '-v" type="range" min="10" max="33" step="1" value="20"></div>' +
        '<div class="yd-ticks" aria-hidden="true">' + tick(0, '1 cm', 'start') + tick(10 / 23, '2 cm') + tick(1, '26 × 33 mm<small>the most one exposure prints</small>', 'end') + '</div></div>' +
      '<div class="yd-ctl"><label class="yd-ctl-h" for="' + uid + '-d"><span class="yd-ctl-k">Defects per square centimeter</span><output id="' + uid + '-do" for="' + uid + '-d"></output></label>' +
        '<div class="yd-track"><input id="' + uid + '-d" type="range" min="0.1" max="1" step="0.05" value="0.8"></div>' +
        '<div class="yd-ticks" aria-hidden="true">' + tick(0, '0.1', 'start') + tick(0.7 / 0.9, '0.8<small>textbook example</small>') + tick(1, '1.0', 'end') + '</div></div>';
    stage.parentNode.insertBefore(ctls, stage.nextSibling);
    cv = stage.querySelector('.yd-wafer canvas'); ctx = cv.getContext('2d');
    rows = Array.prototype.slice.call(stage.querySelectorAll('.yd-row'));
    inputs.v = ctls.querySelector('input[min="10"]'); inputs.d = ctls.querySelector('input[min="0.1"]'); outs.v = ctls.querySelectorAll('output')[0]; outs.d = ctls.querySelectorAll('output')[1];

    function readout() {
      var R = readouts(state.v, state.d0);
      var vals = [[pct(R.y1), 'Small chips, 1 × 1 cm'], [pct(R.y), 'Chips, ' + dims(state.v)], [times(R.cost), 'Per good chip, against 1 × 1 cm']];
      rows.forEach(function (r, i) {
        r.querySelector('.yd-num').textContent = vals[i][0];
        r.querySelector('.yd-name').textContent = vals[i][1].replace(/(\d) × (\d)/g, '$1\u00a0×\u00a0$2').replace(/(\d) (mm|cm)\b/g, '$1\u00a0$2');
        r.classList.toggle('off', view.rows[i] < 0.5);
        r.classList.toggle('on', view.on === i);
      });
      outs.v.textContent = dims(state.v); outs.d.textContent = dstr(state.d0);
      inputs.v.value = state.v; inputs.d.value = state.d0;
      inputs.v.setAttribute('aria-valuetext', sizeOf(state.v).join(' by ') + ' millimeters');
      inputs.d.setAttribute('aria-valuetext', dstr(state.d0) + ' defects per square centimeter');
    }
    function marks(i) {
      btns.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
      if (capEl) capEl.textContent = i >= 0 ? (caps[i] || '') : FREE;
    }

    // ---- drawing, ported from animations/defects.html
    function draw() {
      if (!ctx || !cssW) return;
      var dk = dark(), dpr = cv.width / cssW;
      ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var C = cssW / 2, K = (cssW / 2 - 2) / RAD, px = function (x) { return C + x * K; };
      var g = ctx.createLinearGradient(px(-RAD), px(-RAD), px(RAD), px(RAD));
      var st = dk ? ['#8d959f', '#737c87', '#a2a9b2', '#666f7a'] : ['#d9dde2', '#c2c8cf', '#e4e7eb', '#b3bac2'];
      g.addColorStop(0, st[0]); g.addColorStop(0.45, st[1]); g.addColorStop(0.55, st[2]); g.addColorStop(1, st[3]);
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(C, C, RAD * K, 0, 7); ctx.fill();
      ctx.strokeStyle = dk ? 'rgba(236,233,226,0.35)' : 'rgba(20,24,31,0.5)'; ctx.lineWidth = 1; ctx.stroke();
      var cur = wafer(state.v, state.d0);
      function dies(W, drawP, fillP, alpha, keep) {
        if (alpha <= 0) return;
        ctx.save(); ctx.globalAlpha = alpha;
        W.L.dies.forEach(function (d, i) {
          var order = (d.y + RAD) / (2 * RAD), a = clamp((drawP - order * 0.7) / 0.3); if (a <= 0) return;
          var f = clamp((fillP - order * 0.6) / 0.4), dead = W.hit[i];
          if (f > 0) { ctx.fillStyle = dead ? 'rgba(122,31,43,' + ((dk ? 0.8 : 0.62) * f * a) + ')' : 'rgba(255,255,255,' + ((dk ? 0.2 : 0.32) * f * a) + ')'; ctx.fillRect(px(d.x), px(d.y), d.w * K, d.h * K); }
          ctx.strokeStyle = dk ? 'rgba(20,23,28,' + (0.55 * a) + ')' : 'rgba(20,24,31,' + (0.4 * a) + ')'; ctx.lineWidth = 0.8;
          ctx.strokeRect(px(d.x) + 0.4, px(d.y) + 0.4, d.w * K - 0.8, d.h * K - 0.8);
        });
        // the chips that came out flawless are the ones that pay for the wafer
        if (keep > 0) {
          var n = 0;
          W.L.dies.forEach(function (d, i) {
            if (W.hit[i]) return;
            var a = ease((keep * 2 - n++ * 0.12) / 0.35); if (a <= 0) return;
            ctx.save(); ctx.globalAlpha = alpha * Math.min(1, a);
            ctx.fillStyle = dk ? 'rgba(255,255,255,0.28)' : 'rgba(255,255,255,0.6)'; ctx.fillRect(px(d.x), px(d.y), d.w * K, d.h * K);
            ctx.strokeStyle = dk ? '#ece9e2' : '#14181f'; ctx.lineWidth = 2; ctx.strokeRect(px(d.x) + 1, px(d.y) + 1, d.w * K - 2, d.h * K - 2);
            ctx.restore();
          });
        }
        ctx.restore();
      }
      if (view.prev) dies(view.prev, 1, 1, view.prevA, 0);
      dies(cur, view.draw, view.fill, 1, view.keep);
      var from = view.prev ? view.prev.sp : null;
      cur.sp.forEach(function (s, i) {
        var a = clamp((view.speck - s.t * 0.8) / 0.2); if (a <= 0) return;
        var x = s.x, y = s.y;
        if (from && from[i] && view.move < 1) { x = mix(from[i].x, s.x, ease(view.move)); y = mix(from[i].y, s.y, ease(view.move)); }
        var r = mix(2.9, 1.0, easeOut(a)) * K;
        ctx.fillStyle = dk ? 'rgba(20,23,28,' + a + ')' : 'rgba(20,24,31,' + (0.92 * a) + ')';
        ctx.beginPath(); ctx.arc(px(x), px(y), r, 0, 7); ctx.fill();
        ctx.strokeStyle = 'rgba(247,246,242,' + (0.9 * a) + ')'; ctx.lineWidth = 1; ctx.stroke();
      });
    }

    // ---- steps: each sets the sliders to the chapter's inputs and plays its own change
    function tween(dur, fn, done) {
      if (anim) cancelAnimationFrame(anim.raf);
      if (reduced()) { anim = null; fn(1); draw(); readout(); if (done) done(); return; }
      var t0 = performance.now();
      anim = { raf: 0 };
      var step = function (now) { var p = clamp((now - t0) / (dur * 1000)); fn(p); draw(); readout(); if (p < 1) anim.raf = requestAnimationFrame(step); else { anim = null; if (done) done(); } };
      anim.raf = requestAnimationFrame(step);
    }
    function settle(i) {   // the state a step ends in, with no motion
      state.v = SIZE[i]; state.d0 = 0.8; state.step = i;
      view = { speck: 1, draw: i >= 1 ? 1 : 0, fill: i >= 1 ? 1 : 0, keep: i >= 3 ? 1 : 0, prev: null, prevA: 0, move: 1, rows: [i >= 1 ? 1 : 0, i >= 2 ? 1 : 0, i >= 3 ? 1 : 0], on: i - 1 };
    }
    function go(i, done) {
      if (i > 0) settle(i - 1);
      state.v = SIZE[i]; state.d0 = 0.8; state.step = i; marks(i);
      if (i === 0) { view = { speck: 0, draw: 0, fill: 0, keep: 0, prev: null, prevA: 0, move: 1, rows: [0, 0, 0], on: -1 }; tween(2.6, function (p) { view.speck = p * 1.05; }, done); }
      else if (i === 1) tween(2.0, function (p) { view.draw = ease(p * 1.6); view.fill = ease((p - 0.35) / 0.55); view.rows[0] = p > 0.75 ? 1 : 0; view.on = 0; }, done);
      else if (i === 2) {
        view.prev = wafer(10, 0.8); view.draw = 0; view.fill = 0; view.move = 0;
        tween(2.4, function (p) { view.prevA = 1 - ease(p / 0.3); view.move = clamp(p / 0.3); view.draw = ease((p - 0.15) * 1.6); view.fill = ease((p - 0.45) / 0.45); view.rows[1] = p > 0.8 ? 1 : 0; view.on = 1; if (p >= 1) view.prev = null; }, done);
      } else tween(1.8, function (p) { view.keep = p; view.rows[2] = p > 0.25 ? 1 : 0; view.on = 2; }, done);
    }
    var stop = function () { chain.forEach(clearTimeout); chain = []; touched = true; };
    function free() {   // a slider moved: the model's output for the reader's setting, drawn at once
      if (anim) { cancelAnimationFrame(anim.raf); anim = null; }
      stop();
      state.step = -1; marks(-1);
      view = { speck: 1.05, draw: 1, fill: 1, keep: 1, prev: null, prevA: 0, move: 1, rows: [1, 1, 1], on: 1 };
      draw(); readout();
    }
    function autoplay() {   // the first time it comes on screen it plays the four steps once, then waits for the reader
      if (touched || reduced()) return;
      touched = true;
      var at = 0;[0, 1, 2, 3].forEach(function (i) { chain.push(setTimeout(function () { go(i); }, at)); at += [3200, 3600, 3800][i] || 0; });
    }

    inputs.v.addEventListener('input', function () { state.v = +inputs.v.value; free(); });
    inputs.d.addEventListener('input', function () { state.d0 = Math.round(+inputs.d.value * 100) / 100; free(); });
    btns.forEach(function (b, i) { b.addEventListener('click', function () { if (i >= nSteps) return; stop(); go(i); }); });
    var size = function () {
      var w = cv.parentNode.clientWidth; if (!w) return; cssW = w;
      var dpr = Math.min(window.devicePixelRatio || 1, 3); cv.width = Math.round(w * dpr); cv.height = Math.round(w * dpr); draw();
    };
    if (window.ResizeObserver) new ResizeObserver(size).observe(cv.parentNode); else window.addEventListener('resize', size);
    new MutationObserver(draw).observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
    // before it plays, and under reduced motion, it shows the last step: the whole picture, at the chapter's inputs
    settle(nSteps - 1); marks(nSteps - 1); readout(); size();
    if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { en.forEach(function (x) { if (x.isIntersecting) autoplay(); }); }, { threshold: 0.45 }).observe(stage);
    // for the checks (qa/redesign/check-explain.js, sweep-yield.js) and the print still (qa/redesign/live-stills.js)
    ALL[fig.id] = {
      set: function (v, d0) { stop(); state.v = v; state.d0 = d0; free(); return readouts(v, d0); },
      step: function (i) { stop(); settle(i); marks(i); draw(); readout(); },
    };
  }
  function init() { Array.prototype.forEach.call(document.querySelectorAll('.anim-stage[data-live="yield"]'), mount); }
  window.CP_LIVE = window.CP_LIVE || {};
  window.CP_LIVE.yield = { figs: ALL, readouts: readouts, wafer: wafer, layout: layout };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();

} catch (e) { console.warn('module live-yield.js failed', e); }

/* module: lookup.js */
try {
/* The Glossary (/glossary/, its own page since 30 Oct 2026; #/glossary on the home page until then), search first, with
   what it holds under the field: "Kinds and letters", the owner's choice of 30 Oct 2026 (the mockup and its notes are
   qa/excellence/glossary-alt/sf-kinds/ and searchfirst/ in the main checkout; the entry and its passages are the code Index
   and entry had, unchanged).
   Three states share one field (#gl-view[data-state]). At rest: the name, the field, Random entry, then the kinds with their
   counts and the letters, which build/build.js writes from the data, each opening Browse A to Z. Typing drops suggestions
   inside the field's edge: the names that match first, then "In the text", as many as the window holds and then "Show all N
   matches"; with no match, "Did you mean" and every place the site uses the words. An entry: the field moves into a slim bar
   under the masthead and the entry reads in one centered column, its kind, name and other names, what it is, the reason, the
   chapters it is read in, a firm's, chip's or country's facts, every place the site uses it, and Previous and Next. Browse A
   to Z: every name under its letter, with the kinds and a strip of letters.
   The address names what is shown: #gl-<slug> for a term (what the chapters' pop-ups and the site search link to),
   #lk-firm-, #lk-chip- and #lk-country- for the rest, and #lk-term-<slug> also opens a term; #a-z the index, #a-z/terms
   (firms, ai-chips, countries) the index of one kind and #a-z/b the index at a letter; the page with no hash (or #/glossary)
   the first screen. A move within the Glossary makes a history entry, so Back returns to the index at its place, or to the
   first screen. The rows are in the page's HTML (build/build.js): each row's li carries the entry's lk- id and its search
   data, a term's link its gl- id, and, hidden under the link, the entry's own words (its kind, other names and definition,
   a term's reason and chapter), which the entry reads them from, so every entry's text is in the page as delivered. A
   firm's, chip's and country's facts are read from DATA; the passages from the chapters' paragraphs (glossary.js, fetched
   when the Glossary first opens), the Export Controls entries, the board, AI Chips and the supplier list. The page holds no
   other view, so a link out to one (the supplier list, a chip's card) goes to the home page with what it should do there
   (CP.go). */
(function () {
  var CP = window.CP; if (!CP) return;
  var $ = CP.$, $$ = CP.$$, esc = CP.esc, DATA = CP.DATA || {}, cname = CP.cname;
  var root = document.documentElement;
  var MQ = window.matchMedia ? matchMedia('(max-width: 879px)') : null;
  var narrow = function () { return MQ ? MQ.matches : window.innerWidth < 880; };
  var reduce = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  var here = function () { return !!CP.Router && CP.Router.current === 'glossary'; };
  var KIND = { term: 'Term', firm: 'Firm', chip: 'AI chip', country: 'Country' };
  // a firm's market position in the reader's word (src/app.js Suppliers.POSITION; the data keeps Critical, Important, ...)
  var posWord = function (lv) { var P = (CP.Suppliers || {}).POSITION || {}; return P[lv] || lv || ''; };
  // each kind: its key, its button in the index, its plural and its singular for the count line
  var KINDS = [['all', 'All', 'entries', 'entry'], ['term', 'Terms', 'terms', 'term'], ['firm', 'Firms', 'firms', 'firm'], ['chip', 'AI chips', 'AI chips', 'AI chip'], ['country', 'Countries', 'countries', 'country']];
  var LETTERS = ['0-9'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
  var showL = function (l) { return l === '0-9' ? '0–9' : l; };
  var DEFAULT = 'lk-term-chip'; // "chip": the word every chapter uses, defined from nothing, and never linked from another entry
  // an AI chip's facts in words, as AI Chips sets them: "2024-04" reads April 2024, "2024-Q4" Q4 2024; the node alone where it
  // already names the foundry ("TSMC 5 nm", not "TSMC TSMC 5 nm")
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var when = function (s) { s = String(s || ''); var m = /^(\d{4})-(\d{2})$/.exec(s); if (m) return MONTHS[+m[2] - 1] + ' ' + m[1]; m = /^(\d{4})-Q(\d)$/.exec(s); return m ? 'Q' + m[2] + ' ' + m[1] : s; };
  var nf = function (v) { var p = String(v).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p.length > 1 ? '.' + p[1] : ''); };
  var madeBy = function (p) { return p.foundry && p.node && p.node.indexOf(p.foundry + ' ') === 0 ? [p.node] : [p.foundry, p.node]; };
  var chHref = function (id) { return CP.addr(id === 'geopolitics' ? '#/geopolitics' : '#' + id); }; // each chapter's own page
  var focusEl = function (el) { if (!el) return; try { el.focus({ preventScroll: true }); } catch (e) { el.focus(); } };
  var jump = function (y) { var prev = root.style.scrollBehavior; root.style.scrollBehavior = 'auto'; window.scrollTo(0, Math.max(0, Math.round(y))); root.style.scrollBehavior = prev; }; // html glides; these are jumps

  var L = { built: false, items: [], byId: {}, byKey: {}, cur: null, paras: null, state: 'home', kind: 'all' };
  var sup = {}, chip = {}, co = {}, chs = {}, azRow = {}, groupEl = {}, counts = {}, XL = null, az = [];
  var view, main, head, field, box, inp, sugg, paneEl, browseEl, lettersEl, countEl;

  /* ---------- the entries ---------- */
  function init() {
    if (L.built) return;
    var list = $('#lk-items'); if (!list || !list.children.length) return;
    L.built = true;
    (DATA.suppliers || []).forEach(function (r) { sup[r.name] = r; });
    (DATA.landscape || []).forEach(function (c) { chip[c.id] = c; });
    (DATA.countries || []).forEach(function (c) { co[c.code] = c; });
    (DATA.chapters || []).forEach(function (c) { chs[c.id] = c; });
    view = $('.view[data-view="glossary"]'); main = $('#gl-view'); head = $('#gl-head'); field = $('#gl-field'); box = $('#gl-box'); inp = $('#gl-search'); sugg = $('#gl-sugg');
    paneEl = $('#gl-pane'); browseEl = $('#gl-browse'); lettersEl = $('#gl-jump'); countEl = $('#gl-count');
    L.state = main.getAttribute('data-state') || 'home';
    L.items = $$('#lk-items .gl-r').map(function (li, i) {
      var a = li.firstElementChild, rd = $('.gl-rd', li);
      // the entry's own words, under its link (build/build.js lkWords): its other names, its definition, a term's reason and the chapter it is read in
      var w = function (c) { var e = rd ? $('.' + c, rd) : null; return e ? e.textContent : ''; }, rc = rd ? $('.gl-rc a', rd) : null;
      // the page sets typographer's quotes in its text (build/keep-ranges.js); the search reads the words as the data has them
      var plainQ = function (t) { return t.replace(/[‘’]/g, "'").replace(/[“”]/g, '"'); };
      var it = { id: li.id, kind: li.getAttribute('data-kind'), key: li.getAttribute('data-key') || '', name: a.textContent, label: li.getAttribute('data-label') || '',
        alias: li.getAttribute('data-alias') || '', text: li.getAttribute('data-text') || '', order: i, row: a, L: li.parentNode.parentNode.getAttribute('data-l') };
      a.setAttribute('data-id', it.id);
      it.lname = it.name.toLowerCase(); it.al = it.alias.toLowerCase().split('|').filter(Boolean);
      if (it.kind === 'term') {
        it.t = { term: it.name, aka: w('gl-ra'), plain: w('gl-rp'), why: w('gl-rw'), ch: rc ? rc.getAttribute('data-ch') : '', chTitle: rc ? rc.textContent : '' }; it.title = it.name;
        if (!it.text) it.text = plainQ([it.t.term, it.t.aka, it.t.plain].join(' ').toLowerCase().replace(/\s+/g, ' ')); // a term's search words: its name, other names and definition
      } else {
        it.title = it.name; it.def = w('gl-rp');
        if (it.def && (it.kind === 'firm' || it.kind === 'country')) it.text += ' ' + plainQ(it.def.toLowerCase().replace(/\s+/g, ' ')); // a firm's and a country's role is among its search words
      }
      it.data = it.kind === 'firm' ? sup[it.key] : it.kind === 'chip' ? chip[it.key] : it.kind === 'country' ? co[it.key] : null;
      azRow[it.id] = a; L.byId[it.id] = it; L.byKey[it.key] = it;
      return it;
    });
    az = L.items; // the rows come A to Z, 0–9 first (build/build.js)
    counts = { all: L.items.length, term: 0, firm: 0, chip: 0, country: 0 };
    L.items.forEach(function (it) { counts[it.kind]++; });
    $$('#lk-items > .gl-g').forEach(function (g) { groupEl[g.getAttribute('data-l')] = g; });
    // a firm's small China chart is a copy of its panel on Export Controls (Suppliers.exMini), which is the home page's: the
    // panels come with glossary.js and wait here, hidden
    var G = window.CP_GLOSSARY || {};
    if (G.charts && !$('#gl-ex')) { var hold = document.createElement('div'); hold.id = 'gl-ex'; hold.hidden = true; hold.innerHTML = G.charts; view.appendChild(hold); }
    wire();
    setKind('all');
    view.setAttribute('data-gl', 'ready');
  }
  var fromHash = function () {
    var h = (location.hash || '').replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (e) { }
    if (/^gl-/.test(h)) return L.byKey[h] || null;
    if (/^lk-/.test(h)) return L.byId[h] || null;
    return null;
  };
  var anchorOf = function (it) { return it.kind === 'term' ? it.key : it.id; };
  var say = function (s) { var e = $('#gl-say'); if (!e) return; e.textContent = ''; setTimeout(function () { e.textContent = s; }, 30); };

  /* ---------- an entry ---------- */
  /* the other entries named in an entry's own text link to them, the first time each is named and three to a paragraph at
     most: terms by their names and other names, firms by theirs, countries by name. "chip" is left alone, since nearly every
     entry uses the word. The words are unchanged */
  function xlinks() {
    if (XL) return XL;
    var map = {}, rank = { term: 0, firm: 1, country: 2 };
    var add = function (p, it) { p = String(p || '').trim(); if (p.length < 2) return; var k = p.toLowerCase(), o = map[k]; if (o && rank[o.it.kind] <= rank[it.kind]) return; map[k] = { it: it, p: p }; };
    L.items.forEach(function (it) {
      if (it.kind === 'chip' || it.id === DEFAULT) return;
      add(it.title, it);
      if (it.kind !== 'country') it.alias.split('|').forEach(function (a) { if (a && !/^for example/i.test(a)) add(a, it); });
    });
    var frag = Object.keys(map).map(function (k) { return map[k].p; }).sort(function (a, b) { return b.length - a.length; }).map(function (p) {
      var e = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      if (p.length > 4 && /^[A-Za-z]/.test(p)) e = '[' + p.charAt(0).toLowerCase() + p.charAt(0).toUpperCase() + ']' + e.slice(1);
      return e;
    });
    // a name stands alone: no letter or digit on either side (the one before is matched and kept, since not every browser looks behind)
    return (XL = { map: map, re: new RegExp('(^|[^A-Za-z0-9])(' + frag.join('|') + ')(?![A-Za-z0-9])', 'g') });
  }
  function xl(text, used) {
    var X = xlinks(), s = String(text || ''), out = '', last = 0, m, n = 0; X.re.lastIndex = 0;
    while (n < 3 && (m = X.re.exec(s))) {
      var at = m.index + m[1].length, word = m[2], hit = X.map[word.toLowerCase()];
      if (!hit || used[hit.it.id]) { X.re.lastIndex = at + word.length; continue; }
      used[hit.it.id] = 1; n++;
      out += esc(s.slice(last, at)) + '<a class="gl-x" href="#' + esc(anchorOf(hit.it)) + '" data-id="' + esc(hit.it.id) + '">' + esc(word) + '</a>';
      last = at + word.length;
    }
    return out + esc(s.slice(last));
  }

  /* the chapters a term is read in, as the static page lists them (build/modules/reference-pages.js writes DATA.glossaryRefs):
     its own chapter first, then the others that use it; a term most chapters use names four of them, and the rest wait */
  function readsHTML(it) {
    var R = (DATA.glossaryRefs || {})[it.key], home = null, also = [];
    if (R) { home = R[0] ? chs[R[0]] || null : null; also = (R[1] || []).map(function (id) { return chs[id]; }).filter(Boolean); }
    if (!home && it.t.ch) home = chs[it.t.ch] || { id: it.t.ch, title: it.t.chTitle };
    if (!home && !also.length) return '';
    var a = function (c) { return '<a href="' + esc(chHref(c.id)) + '">' + esc(c.title) + '</a>'; };
    return '<p class="gl-reads">' + (home ? '<span class="gl-rr"><span class="k">Read it in</span>' + a(home) + '</span>' : '') +
      (also.length ? '<span class="gl-rr gl-also"><span class="k">' + (home ? 'Also in' : 'In') + '</span>' + also.slice(0, also.length > 5 ? 4 : 5).map(a).join(', ') +
        (also.length > 5 ? '<span class="gl-rest" hidden>, ' + also.slice(4).map(a).join(', ') + '</span> <button type="button" class="gl-tbtn" data-rest>and ' + (also.length - 4) + ' more</button>' : '') + '</span>' : '') + '</p>';
  }

  function termHTML(it, used) {
    var t = it.t;
    return '<p class="label gl-kind">' + esc(it.label) + '</p><h2 class="gl-hw" id="gl-hw" tabindex="-1">' + esc(t.term) + '</h2>' +
      (t.aka ? '<p class="gl-names">' + esc(t.aka) + '</p>' : '') + '<p class="gl-def">' + xl(t.plain, used) + '</p>' +
      (t.why ? '<p class="gl-p">' + xl(t.why, used) + '</p>' : '') + readsHTML(it);
  }

  var facts = function (rows) { return rows.length ? '<dl class="gl-facts">' + rows.map(function (f) { return '<dt>' + esc(f[0]) + '</dt><dd>' + (f[2] ? f[1] : esc(f[1])) + '</dd>'; }).join('') + '</dl>' : ''; };

  /* a firm: the Suppliers row's facts, its revenue as filed and linked to the filing, and the share of it from China with the
     firm's small China chart, as the Suppliers panel draws it (Suppliers.revenueHTML and exMini in src/app.js) */
  function firmHTML(it, used) {
    var r = it.data || {}, rows = [], S = CP.Suppliers || {};
    var pl = S.parentLine ? S.parentLine(r) : '', where = [r.city, cname(r.country)].filter(Boolean).join(', ') + (pl ? ', ' + pl : ''); // a parent based abroad beside the firm's own home (Suppliers.parentLine)
    // its market position, in the Suppliers page's word, and what that position means (Suppliers.POSITION and POSITION_DEF)
    if (r.chokepoint) rows.push(['Market position', '<span class="gl-chk gl-chk--' + esc(String(r.chokepoint).toLowerCase()) + '">' + esc(posWord(r.chokepoint)) + '</span>' +
      ((S.POSITION_DEF || {})[r.chokepoint] ? '<span class="gl-chk-def">' + esc(S.POSITION_DEF[r.chokepoint]) + '</span>' : ''), true]);
    if (S.domHTML && S.domLine && S.domLine(r)) rows.push(['Dominant in', S.domHTML(r), true]); // what a dominant firm dominates (Suppliers.domLine)
    if (where) rows.push(['Based in', where]);
    if (r.founded) rows.push(['Founded', String(r.founded)]);
    if (r.ownership || r.ticker) rows.push(['Ownership', [r.ownership, r.ticker && !/^private$/i.test(r.ticker) ? 'ticker ' + r.ticker : ''].filter(Boolean).join(', ')]);
    if (r.customers && r.customers.length) rows.push(['Named customers', r.customers.join(', ')]);
    var rs = r.revenueShown, rev = rs && S.revenueHTML ? S.revenueHTML(rs) : '';
    if (rev) rows.push(['Revenue', rev, true]);
    else if (r.revenueUSDb != null) rows.push(['Revenue', '$' + (Math.round(r.revenueUSDb * 10) / 10).toLocaleString('en-US') + 'bn' + (r.revenueYear ? ', ' + r.revenueYear : '')]);
    // safeUrl escapes what it returns, so it is not escaped again
    if (r.china && r.china.href) rows.push(['From China', '<a href="' + CP.safeUrl(r.china.href) + '">' + esc(String(r.china.label).replace(/^China /, '')) + ' <span aria-hidden="true">→</span></a>' + (S.exMini ? S.exMini(r.china.href) : ''), true]);
    var meta = [r.category, r.subcategory].filter(Boolean).join(' · ');
    return '<p class="label gl-kind">Firm' + (r.country ? ' · ' + esc(cname(r.country)) : '') + '</p>' +
      '<h2 class="gl-hw" id="gl-hw" tabindex="-1">' + esc(r.name || it.name) + (r.nativeName ? '<span class="gl-native">' + esc(r.nativeName) + '</span>' : '') + '</h2>' +
      (meta ? '<p class="gl-meta">' + esc(meta) + '</p>' : '') +
      (it.def ? '<p class="gl-def">' + xl(it.def, used) + '</p>' : '') +
      (r.shareNote ? '<p class="gl-p">' + xl(r.shareNote, used) + '</p>' : '') +
      (r.aiRelevance ? '<p class="gl-p">' + xl(r.aiRelevance, used) + '</p>' : '') +
      facts(rows) +
      // the filing's note (build/build.js leaves out the lines meant for the editors)
      (rev && rs.note ? '<p class="gl-note"><b>About the revenue figure.</b> ' + esc(rs.note) + '</p>' : '') +
      '<p class="gl-links"><a href="#/suppliers" data-sup="' + esc(r.name || it.name) + '">In the supplier list →</a>' + (r.source && CP.safeUrl(r.source) !== '#' ? '<a href="' + CP.safeUrl(r.source) + '" target="_blank" rel="noopener">Company page ↗</a>' : '') + '</p>';
  }

  function chipHTML(it, used) {
    var c = it.data || {}, p = c.process || {}, m = c.memory || {}, comp = c.compute || {}, rows = [];
    if (c.announced) rows.push(['Announced', when(c.announced)]);
    var sp = CP.Landscape && CP.Landscape.shipPhrase ? CP.Landscape.shipPhrase(c) : ''; // "first shipped Q4 2024", "in service since October 2024" (src/app.js Landscape)
    if (sp) rows.push(['Availability', sp.charAt(0).toUpperCase() + sp.slice(1)]);
    if (p.node || p.foundry) rows.push(['Made by', madeBy(p).concat(p.country ? cname(p.country) : '').filter(Boolean).join(', ')]);
    if (m.type) rows.push(['Memory', [m.type, m.stacks ? m.stacks + ' stacks' : '', m.capacityGB ? m.capacityGB + ' GB' : '', m.bandwidthTBs ? m.bandwidthTBs + ' TB/s' : ''].filter(Boolean).join(', ')]);
    var fp = []; if (comp.fp16TFLOPS) fp.push('FP16 ' + comp.fp16TFLOPS.toLocaleString('en-US')); if (comp.fp8TFLOPS) fp.push('FP8 ' + comp.fp8TFLOPS.toLocaleString('en-US')); if (comp.fp4TFLOPS) fp.push('FP4 ' + comp.fp4TFLOPS.toLocaleString('en-US'));
    if (fp.length) rows.push(['Dense TFLOPS', fp.join(' · ')]);
    if (c.tdpW) rows.push(['Power', nf(c.tdpW) + ' W']);
    if (c.target) rows.push(['Built for', c.target]);
    return '<p class="label gl-kind">AI chip · ' + esc(c.vendor) + (c.vendorCountry ? ', ' + esc(cname(c.vendorCountry)) : '') + '</p>' +
      '<h2 class="gl-hw" id="gl-hw" tabindex="-1">' + esc((c.vendor || '') + ' ' + (c.name || it.name)) + '</h2>' +
      (c.status ? '<p class="gl-meta">' + esc(c.status) + '</p>' : '') +
      (it.def ? '<p class="gl-def">' + xl(it.def, used) + '</p>' : '') +
      (c.exportStatus ? '<p class="gl-p"><b>Export status.</b> ' + xl(c.exportStatus, used) + '</p>' : '') +
      facts(rows) + '<p class="gl-links"><a href="#/landscape?pick=' + esc(encodeURIComponent(c.id)) + '" data-chip="' + esc(c.id) + '">On AI Chips →</a></p>';
  }

  /* a country: the stages it leads, the stage cards that name it, its shares, its firms. The firms whose country differs
     between the shares and the supplier list, as data/chokepoint-matrix-notes.md gives them, are named on the cards they touch */
  var SPLITS = {
    siemens: 'Siemens EDA is run from Oregon but owned by Siemens AG, so the EDA software share counts it under Germany and the supplier list under the US.',
    linde: 'Linde plc is incorporated in Ireland, with head offices in the UK and the US. The supplier list counts it under the UK. The specialty gases estimate gives Linde and Merck of Germany one figure, 17 percent, so both sit under Other there.',
    arm: 'The core IP share counts Arm under the UK, where it has its headquarters, although SoftBank of Japan owns most of it.'
  };
  var SPLIT_BY = { DE: ['siemens', 'linde'], US: ['siemens'], GB: ['arm', 'linde'] };
  function countryFacts(cc) {
    var chapters = DATA.chapters || [];
    var stages = chapters.filter(function (ch) { return ch.stage; });
    var cardCount = chapters.filter(function (ch) { return ch.concentration; }).length; // only the stage chapters carry a stage card
    var named = chapters.filter(function (ch) { return (ch.countries || []).some(function (x) { return x.code === cc; }); }).sort(function (a, b) { return (b.bandRank || 0) - (a.bandRank || 0) || a.number - b.number; });
    var led = stages.filter(function (ch) { var f = (ch.countries || [])[0]; return f && f.code === cc; });
    var cp = led.filter(function (ch) { return ch.chokepoint; }).length; // the stages it leads that are chokepoints (build/build.js isChoke)
    var firms = (DATA.suppliers || []).filter(function (r) { return r.country === cc; });
    var critical = firms.filter(function (r) { return r.chokepoint === 'Critical'; }).length, meta = []; // the dominant firms
    // counts in words, as the Suppliers page gives them ("leads five stages, two of them chokepoints"; build/modules/summary-a.js)
    var W = function (n) { return ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen'][n] || String(n); };
    if (led.length === 1) meta.push('leads one stage' + (cp ? ', a chokepoint' : ''));
    else if (led.length) meta.push('leads ' + W(led.length) + ' stages' + (!cp ? '' : cp === led.length ? ', all of them chokepoints' : cp === 1 ? ', one of them a chokepoint' : ', ' + W(cp) + ' of them chokepoints'));
    meta.push('named on ' + W(named.length) + ' of the ' + W(cardCount) + ' stage cards');
    if (firms.length) meta.push(firms.length + (firms.length === 1 ? ' firm' : ' firms') + ' in the supplier list' + (critical ? ', ' + critical + ' ' + posWord('Critical').toLowerCase() : ''));
    return { named: named, firms: firms, meta: meta.join(' · ') };
  }
  function countryHTML(it, used) {
    var c = it.data || {}, cc = c.code, F = countryFacts(cc), named = F.named, firms = F.firms;
    var num = function (v) { return Math.round(v) === v ? String(v) : String(Math.round(v * 10) / 10); };
    var segs = (DATA.matrix || []).filter(function (r) { return r.shares && r.shares[cc] != null; }).map(function (r) {
      var rank = Object.keys(r.shares).filter(function (c) { return /^[A-Z]{2}$/.test(c); }).sort(function (a, b) { return r.shares[b] - r.shares[a]; }).indexOf(cc) + 1; // among countries: Other and Other EU are groups
      var basis = r.basis === 'relayed' ? 'reported by ' + (r.relayedVia || 'a third party') : r.basis === 'derived' ? 'computed' : (r.basis || '');
      return { seg: r.segment === 'Photomasks' ? 'Merchant photomasks' : r.segment === 'DRAM manufacturing' ? 'DRAM' : r.segment, v: r.shares[cc], rank: rank, basis: basis, // CSET's photomask split covers merchant mask shops only (SHORTSEG in build/modules/supplier-shares.js)
        year: String(r.asOf || r.year || ''), method: r.method || '', capacity: /^capacity/i.test(r.metric || '') };
    }).sort(function (a, b) { return b.v - a.v; });
    var big = segs.filter(function (s) { return s.rank === 1 || s.v >= 1; }), small = segs.filter(function (s) { return s.rank !== 1 && s.v < 1; });
    var firmItem = {}; L.items.forEach(function (x) { if (x.kind === 'firm') firmItem[x.key] = x; });
    var cats = {}; firms.forEach(function (r) { (cats[r.category || 'Other'] = cats[r.category || 'Other'] || []).push(r); });
    var catNames = Object.keys(cats).sort(function (a, b) { return cats[b].length - cats[a].length || a.localeCompare(b); });
    var h = '<p class="label gl-kind">Country · ' + esc(cc) + '</p><h2 class="gl-hw" id="gl-hw" tabindex="-1">' + esc(c.name) + '</h2>' +
      '<p class="gl-meta">' + esc(F.meta) + '</p>' + (it.def ? '<p class="gl-def">' + xl(it.def, used) + '.</p>' : '');
    if (segs.length) {
      var topV = Math.max.apply(null, big.map(function (s) { return s.v; }));
      h += '<section class="gl-part" aria-labelledby="gl-sh"><h3 class="gl-h" id="gl-sh">Share of each segment</h3><ul class="gl-shares">' + big.map(function (s) {
        var m = [(s.rank === 1 ? 'largest share of ' : 'rank ' + s.rank + ' by ') + (s.capacity ? 'capacity' : 'sales'), s.basis, s.year].filter(Boolean).join(' · ');
        return '<li class="gl-share' + (s.v === topV ? ' is-top' : '') + '"' + (s.method ? ' title="' + esc(s.method) + '"' : '') + '><span class="gl-share-k">' + esc(s.seg) + '</span><span class="gl-share-bar" style="--w:' + Math.min(100, s.v) + '%" aria-hidden="true"></span><span class="gl-share-v">' + num(s.v) + '%</span><span class="gl-share-m">' + esc(m) + '</span></li>';
      }).join('') + '</ul>' + (small.length ? '<p class="gl-small">Under 1%: ' + esc(small.map(function (s) { return s.seg; }).join(', ')) + '.</p>' : '') + '</section>';
    }
    if (named.length) {
      h += '<section class="gl-part" aria-labelledby="gl-cd"><h3 class="gl-h" id="gl-cd">On the stage cards</h3><ul class="gl-cards">' + named.map(function (ch) {
        var note = ((ch.countries || []).filter(function (x) { return x.code === cc; })[0] || {}).note || '';
        return '<li><a href="' + esc(chHref(ch.id)) + '"><span class="gl-card-t">' + esc(ch.title) + '</span>' + (ch.chokepoint ? '<span class="cpk gl-card-b"><i aria-hidden="true"></i>Chokepoint</span>' : '') + (note ? '<span class="gl-card-n">' + esc(note) + '</span>' : '') + '</a></li>';
      }).join('') + '</ul></section>';
    }
    if (firms.length) {
      h += '<section class="gl-part" aria-labelledby="gl-fl"><h3 class="gl-h" id="gl-fl"><span>In the supplier list</span><span class="gl-n">' + firms.length + ' across ' + catNames.length + (catNames.length === 1 ? ' category' : ' categories') + '</span></h3><ul class="gl-cats">' + catNames.map(function (cat) {
        var rows = cats[cat], crit = rows.filter(function (r) { return r.chokepoint === 'Critical'; });
        return '<li><span>' + esc(cat) + '</span><span class="gl-cat-c">' + rows.length + '</span>' + (crit.length ? '<span class="gl-cat-f">' + crit.map(function (r) { var x = firmItem[r.name]; return x ? '<a href="#' + esc(x.id) + '" data-id="' + esc(x.id) + '">' + esc(r.name) + '</a>' : esc(r.name); }).join(' ') + '</span>' : '') + '</li>';
      }).join('') + '</ul>';
      // a member of the EU-27: the bloc's firms counted together, as the Suppliers firm list can filter them (the member list is app.js's)
      var EU27 = (CP.Suppliers && CP.Suppliers.EU27) || [];
      if (EU27.indexOf(cc) >= 0) {
        var eu = (DATA.suppliers || []).filter(function (r) { return EU27.indexOf(r.country) >= 0; }), euCrit = eu.filter(function (r) { return r.chokepoint === 'Critical'; }).length;
        h += '<p class="gl-small">Across the EU-27, the supplier list has ' + eu.length + ' firms' + (euCrit ? ', ' + euCrit + ' of them ' + posWord('Critical').toLowerCase() : '') + '. <a href="#/suppliers?group=eu">See them together on the Suppliers page →</a></p>';
      }
      h += '</section>';
    }
    // how the numbers give a firm its country: shares of a market's revenue go by parent company, capacity by plant, the
    // supplier list by each firm's own headquarters (data/chokepoint-matrix-notes.md, "Converting firm shares to country shares")
    if (segs.length) {
      var rev = segs.some(function (s) { return !s.capacity; }), cap = segs.some(function (s) { return s.capacity; }), note = [];
      if (rev) note.push('Country shares of a market\'s revenue count most firms under their parent company\'s home country' + (firms.length ? ', and the supplier list counts each firm under the country of its own headquarters.' : '.'));
      if (cap) note.push('Shares of manufacturing capacity count each plant under the country where it stands.');
      if (!rev && firms.length) note.push('The supplier list counts each firm under the country of its own headquarters.');
      (SPLIT_BY[cc] || []).forEach(function (k) { note.push(SPLITS[k]); });
      h += '<p class="gl-note">' + esc(note.join(' ')) + '</p>';
    }
    h += '<p class="gl-links">' + (c.panel ? '<a href="#/suppliers?country=' + esc(cc) + '">See what it makes on the Suppliers page →</a>' : '') + (firms.length ? '<a href="#/suppliers" data-supcc="' + esc(cc) + '">Its firms in the supplier list →</a>' : '') + '</p>';
    return h;
  }

  /* ---------- where the site uses it ---------- */
  /* every chapter's paragraphs and list items, as glossary.js carries them (build/build.js reads them from the chapters by
     the rules of domCorpus): each chapter has its own page since 28 Oct 2026, so the home page holds none of them. k is a
     passage's place among its chapter's, for the chapter's page to find it (flash) */
  function corpus() {
    if (L.paras) return L.paras;
    var G = window.CP_GLOSSARY && window.CP_GLOSSARY.passages; if (!G) return (L.paras = domCorpus());
    var out = [], at = {};
    G.paras.forEach(function (p) { var c = G.chapters[p[0]] || [p[0], '']; at[p[0]] = at[p[0]] || 0; out.push({ chapter: p[0], title: c[0], num: c[1], text: p[1], k: at[p[0]]++ }); });
    return (L.paras = out);
  }
  var textOf = function (node) { // like textContent, but an element boundary counts as a space
    var s = ''; for (var i = 0; i < node.childNodes.length; i++) { var n = node.childNodes[i]; if (n.nodeType === 3) s += n.nodeValue; else if (n.nodeType === 1) s += ' ' + textOf(n) + ' '; } return s;
  };
  // the passages of the chapters on this page, read from the page itself
  function domCorpus() {
    var out = [];
    $$('.view[data-view="stack"] article.chapter').forEach(function (ch) {
      var id = ch.id, title = ch.getAttribute('data-title') || id, num = ch.getAttribute('data-number') || '', k = 0;
      $$('p, li', ch).forEach(function (el) {
        // the chapter head's facts line (.ch-meta) and its citation line (.ch-cite) are not passages (correctness P1-4)
        if (el.closest('.chapter-sources, .plate-head, .ch-meta, .ch-cite, .chain, figure, .chapter-nav, nav')) return;
        // a card's marks (and the comma between two of them) are not the passage's words
        var clone = el.cloneNode(true); $$('sup.cite, sup.cite-sep, .gl-tip, .chip', clone).forEach(function (s) { s.parentNode.removeChild(s); });
        var text = textOf(clone).replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
        if (text.length > 40) out.push({ chapter: id, title: title, num: num, el: el, text: text, k: k++ });
      });
    });
    return out;
  }
  /* a passage followed from the Glossary to its chapter's page (src/app.js go, Router.after): found by its words, or else by its
     place, it lands under the masthead and flashes */
  function flash(para) {
    var mine = domCorpus().filter(function (p) { return p.chapter === para.chapter; });
    var p = mine.filter(function (x) { return x.text === para.text; })[0] || mine[para.k]; if (!p) return;
    CP.scrollToEl(p.el, false); if (CP.Router && CP.Router.settle) CP.Router.settle(p.el);
    p.el.classList.add('lk-flash'); setTimeout(function () { p.el.classList.remove('lk-flash'); }, 2600);
  }
  function regex(patterns, loose) { // loose: a typed query matches as a prefix, so "NXT:1980" finds "NXT:1980i"
    var parts = patterns.map(function (p) {
      p = String(p).trim(); if (!p) return null;
      var e = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), bounded = /^[A-Za-z0-9]/.test(p) && /[A-Za-z0-9)]$/.test(p);
      // a short name like "Arm" or "ASE" keeps its capitals, or it matches "arm" and "ease"; longer names may be written either way
      if (p.length <= 4 && /[A-Z]/.test(p) && !loose) e = e.split('').map(function (ch) { return /[a-z]/i.test(ch) ? (/[A-Z]/.test(ch) ? ch : '[' + ch + ch.toUpperCase() + ']') : ch; }).join('');
      return bounded ? '\\b' + e + (loose ? '' : '(?![A-Za-z0-9])') : e;
    }).filter(Boolean);
    if (!parts.length) return null;
    var short = patterns.some(function (p) { return String(p).trim().length <= 4 && /[A-Z]/.test(p); });
    return new RegExp(parts.join('|'), short && !loose ? 'g' : 'gi');
  }
  function sentence(text, re) {
    re.lastIndex = 0; var m = re.exec(text); if (!m) return null;
    var start = text.lastIndexOf('. ', m.index); start = start < 0 ? 0 : start + 2;
    var end = text.indexOf('. ', m.index + m[0].length); end = end < 0 ? text.length : end + 1;
    var s = text.slice(start, end).trim();
    if (s.length > 320) { var a = Math.max(0, m.index - start - 140); s = (a ? '… ' : '') + s.slice(a, a + 300).trim() + ' …'; }
    return s;
  }
  var patternsOf = function (it) { var p = it.kind === 'chip' ? [] : [it.name]; it.alias.split('|').forEach(function (a) { if (a) p.push(a); }); if (it.kind === 'chip' && !p.length) p = [it.name]; return p; };
  /* every place the site uses it, in the site's order: the chapters, the Export Controls entries, the board, AI Chips, Suppliers */
  function mentions(patterns, kind, key) {
    var re = regex(patterns, kind === 'raw'); if (!re) return [];
    var hits = [], test = function (t) { re.lastIndex = 0; return re.test(t); };
    var mark = function (s) { return esc(s).replace(re, function (x) { return '<mark>' + x + '</mark>'; }); };
    corpus().forEach(function (p, i) { var s = sentence(p.text, re); if (s) hits.push({ src: 'Chapter ' + p.num, sub: p.title, html: mark(s), href: CP.addr('#' + p.chapter), para: i }); });
    (Array.isArray(DATA.timeline) ? DATA.timeline : ((DATA.timeline || {}).events || [])).forEach(function (e) { var t = [e.gist || '', e.title || '', e.summary || ''].join(' '); if (!test(t)) return; var s = sentence(e.gist && test(e.gist) ? e.gist : (e.summary || e.title), re) || e.title; hits.push({ src: 'Export Controls', sub: e.date, html: mark(s), href: e.id ? '#/controls/' + encodeURIComponent(e.id) : '#/controls' }); }); // the entry's own address opens it
    (Array.isArray(DATA.flows) ? DATA.flows : ((DATA.flows || {}).flows || [])).forEach(function (f) { (f.states || []).forEach(function (st) { if (st.label && test(st.label)) hits.push({ src: 'Export Controls', sub: f.name, html: mark(st.label), href: st.event ? '#/controls/' + encodeURIComponent(st.event) : '#/controls' }); }); }); // a board state links to the entry that set it
    (DATA.landscape || []).forEach(function (c) { if (kind === 'chip' && c.id === key) return; var s = sentence([c.notes || '', c.exportStatus || ''].join(' '), re); if (s) hits.push({ src: 'AI Chips', sub: c.vendor + ' ' + c.name, html: mark(s), href: '#/landscape?pick=' + encodeURIComponent(c.id), chip: c.id }); });
    (DATA.suppliers || []).forEach(function (r) { if (kind === 'firm' && r.name === key) return; var s = sentence([r.role || '', r.shareNote || '', r.aiRelevance || ''].join(' '), re); if (s) hits.push({ src: 'Suppliers', sub: r.name, html: mark(s), href: '#/suppliers', sup: r.name }); });
    return hits;
  }
  var LIMIT = 6, lastHits = [];
  var rowHTML = function (h) {
    var attrs = h.para != null ? ' data-para="' + h.para + '"' : h.chip ? ' data-chip="' + esc(h.chip) + '"' : h.sup ? ' data-sup="' + esc(h.sup) + '"' : '';
    return '<li><a href="' + esc(h.href) + '"' + attrs + '><span class="gl-src"><b>' + esc(h.src) + '</b> ' + esc(h.sub) + '</span><span class="gl-txt">' + h.html + '</span></a></li>';
  };
  function passagesHTML(hits, kind) {
    lastHits = hits;
    var n = hits.length;
    var head = '<h3 class="gl-h" id="gl-wh"><span>Where it appears</span>' + (n ? '<span class="gl-n">' + n + (n === 1 ? ' place' : ' places') + '</span>' : '') + '</h3>';
    if (!n) return '<section class="gl-part" aria-labelledby="gl-wh">' + head + '<p class="gl-nil">' + (kind === 'firm' ? 'Only in the supplier list.' : kind === 'chip' ? 'Only on the AI Chips page.' : kind === 'term' ? 'Only in this entry.' : 'Nowhere else.') + '</p></section>';
    return '<section class="gl-part" aria-labelledby="gl-wh">' + head + '<ul class="gl-men">' + hits.slice(0, LIMIT).map(rowHTML).join('') + '</ul>' +
      (n > LIMIT ? '<p class="gl-more"><button type="button" data-all>Show all ' + n + '</button></p>' : '') + '</section>';
  }
  function nearest(q) { // names a typo away: an edit distance of one or two against each word of each name
    q = q.toLowerCase(); if (q.length < 4) return [];
    var dist = function (a, b) { var m = a.length, n = b.length, prev = [], cur = [], i, j; for (j = 0; j <= n; j++) prev[j] = j; for (i = 1; i <= m; i++) { cur = [i]; for (j = 1; j <= n; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)); prev = cur; } return prev[n]; };
    var scored = [];
    L.items.forEach(function (it) {
      var best = dist(q, it.lname);
      it.lname.split(/[\s()\-]+/).forEach(function (w) { if (w.length >= 3) best = Math.min(best, dist(q, w)); });
      if (best <= (q.length >= 8 ? 3 : 2)) scored.push({ it: it, d: best });
    });
    return scored.sort(function (a, b) { return a.d - b.d; }).slice(0, 5).map(function (x) { return x.it; });
  }

  /* ---------- the first sentence of each definition, for the suggestions ---------- */
  var defOf = function (it) { if (it.kind === 'term') return it.t.plain; return it.kind === 'country' && it.def ? it.def + '.' : it.def; }; // the words under each row
  var ABBR = /(?:\b(?:e\.g|i\.e|Inc|Co|Corp|Ltd|No|Nos|St|vs|approx|Mr|Dr|Jr|Sr|cf|ca)|\b[A-Z])$/;
  function firstSentence(s) {
    s = String(s || '').trim(); var re = /[.!?](?=["”’)]?(?:\s+[A-Z0-9“"(]|\s*$))/g, m;
    while ((m = re.exec(s))) { if (ABBR.test(s.slice(0, m.index))) continue; return s.slice(0, m.index + 1); }
    return s;
  }
  var firstOf = function (it) { if (it.first == null) it.first = firstSentence(defOf(it)); return it.first; };

  /* ---------- the three states; the field slides from the middle to the bar ---------- */
  var mh = function () { return CP.headerH(); };
  function measure() {
    if (!L.built) return;
    root.style.setProperty('--gl-bar-h', (L.state === 'home' ? 0 : Math.round(head.getBoundingClientRect().height)) + 'px');
    root.style.setProperty('--gl-strip-h', (L.state === 'browse' && !narrow() ? Math.round(lettersEl.getBoundingClientRect().height) : 0) + 'px');
  }
  var browseY = 0;
  function setState(s, animate) {
    if (s === L.state) { measure(); return; }
    var title = $('#gl-title');
    var from = animate && L.state === 'home' && !reduce() ? [title.getBoundingClientRect(), box.getBoundingClientRect()] : null;
    L.state = s; main.setAttribute('data-state', s);
    if (s !== 'home') main.style.paddingBottom = ''; // (the room lift() gave the first screen)
    $('.gl-az-link', head)[s === 'browse' ? 'setAttribute' : 'removeAttribute']('aria-current', 'page');
    $('#gl-btns').inert = s !== 'home'; $('#gl-hold').inert = s !== 'home';
    measure();
    if (from) { // the name and the field glide from the middle of the first screen to their places in the bar
      jump(0);
      var to = [title.getBoundingClientRect(), box.getBoundingClientRect()], k = from[0].height / (to[0].height || 1);
      title.style.transition = 'none'; box.style.transition = 'none';
      if (!narrow()) title.style.transform = 'translate(' + (from[0].left - to[0].left) + 'px,' + (from[0].top - to[0].top) + 'px) scale(' + k + ')';
      box.style.transform = 'translate(' + (from[1].left - to[1].left) + 'px,' + (from[1].top - to[1].top) + 'px)';
      box.getBoundingClientRect();
      requestAnimationFrame(function () {
        title.style.transition = 'transform 0.28s cubic-bezier(.2,.7,.2,1)'; box.style.transition = 'transform 0.28s cubic-bezier(.2,.7,.2,1), border-color 0.15s';
        title.style.transform = ''; box.style.transform = '';
        setTimeout(function () { title.style.transition = ''; box.style.transition = ''; }, 320);
      });
    }
  }
  // a move within the Glossary makes a history entry (or replaces this one), so Back walks back through them
  var setHash = function (h, how, st) { if (how === 'push') history.pushState(st || { gl: 1 }, '', h); else if (how === 'replace') history.replaceState(st || history.state, '', h); };
  var homeHash = function () { return location.pathname + location.search; }; // the first screen is the page's own address, with no hash

  function openEntry(it, o) {
    o = o || {}; if (!it) return;
    L.cur = it; closeSugg();
    paneEl.innerHTML = entryHTML(it);
    if (o.hash) { var h = '#' + anchorOf(it); if (location.hash !== h) setHash(h, o.hash); }
    setState('entry', o.animate);
    jump(0);
    markRow();
    if (o.focus) focusEl($('#gl-hw'));
  }
  // no entry, but the site may still use the words: its own address, with the words kept in the history entry
  function openRaw(q, o) {
    o = o || {}; L.cur = null; closeSugg();
    paneEl.innerHTML = rawHTML(q);
    if (o.hash) setHash('#gl-find', location.hash === '#gl-find' ? 'replace' : o.hash, { gl: 1, q: q });
    setState('entry', o.animate);
    jump(0); markRow();
    if (o.focus) focusEl($('#gl-hw'));
  }
  /* the index's addresses: #a-z, #a-z/terms (one kind), #a-z/b (all kinds, at a letter) */
  var KSLUG = { term: 'terms', firm: 'firms', chip: 'ai-chips', country: 'countries' }, SLUGK = {};
  Object.keys(KSLUG).forEach(function (k) { SLUGK[KSLUG[k]] = k; });
  var azHash = function (k, l) { return '#a-z' + (l ? '/' + l.toLowerCase() : k && k !== 'all' ? '/' + KSLUG[k] : ''); };
  function parseAz(h) {
    var m = /^a-z(?:\/(.*))?$/i.exec(h); if (!m) return null;
    var s = String(m[1] || '').toLowerCase(), l = s === '0-9' ? s : s.toUpperCase();
    if (SLUGK[s]) return { kind: SLUGK[s] };
    return { kind: 'all', letter: s && LETTERS.indexOf(l) >= 0 ? l : null };
  }
  function openBrowse(o) {
    o = o || {}; closeSugg();
    if (o.kind && o.kind !== L.kind) setKind(o.kind);
    var h = azHash(L.kind, o.letter);
    if (o.hash && location.hash !== h) setHash(h, o.hash);
    setState('browse', o.animate);
    markRow(); thumbs();
    if (o.letter && groupEl[o.letter] && !groupEl[o.letter].hidden) toLetter(o.letter); else jump(o.restore ? browseY : 0);
    var f = o.letter && groupEl[o.letter] && !groupEl[o.letter].hidden ? $('#gl-lh-' + o.letter) : $('#gl-bh');
    if (o.focus) focusEl(f);
    spy(true);
  }
  function goHome(o) {
    o = o || {}; L.cur = null;
    inp.value = ''; lastQ = null; closeSugg(); $('#gl-clear').hidden = true;
    if (o.hash) setHash(homeHash(), o.hash, null);
    setState('home');
    jump(0);
    if (o.focus) focusEl(inp);
  }

  /* ---------- an entry, with its neighbors A to Z (within the kind shown, when it came from the index of one kind) ---------- */
  function entryHTML(it) {
    var used = {}; used[it.id] = 1;
    var body = it.kind === 'term' ? termHTML(it, used) : it.kind === 'firm' ? firmHTML(it, used) : it.kind === 'chip' ? chipHTML(it, used) : countryHTML(it, used);
    var list = L.state === 'browse' && L.kind !== 'all' ? az.filter(function (x) { return x.kind === L.kind; }) : az, i = list.indexOf(it);
    if (i < 0) { list = az; i = az.indexOf(it); }
    var prev = list[i - 1], next = list[i + 1];
    var pn = '<nav class="gl-pn" aria-label="Neighboring entries">' +
      (prev ? '<a class="gl-prev" href="#' + esc(anchorOf(prev)) + '" data-id="' + esc(prev.id) + '" rel="prev"><span class="label">Previous</span><span class="gl-pn-n">' + esc(prev.title) + '</span></a>' : '') +
      (next ? '<a class="gl-next" href="#' + esc(anchorOf(next)) + '" data-id="' + esc(next.id) + '" rel="next"><span class="label">Next</span><span class="gl-pn-n">' + esc(next.title) + '</span></a>' : '') + '</nav>';
    return '<div class="gl-e">' + body + passagesHTML(mentions(patternsOf(it), it.kind, it.key), it.kind) + pn + '</div>';
  }
  function rawHTML(q) {
    var near = nearest(q);
    return '<div class="gl-e"><p class="label gl-kind">No entry</p><h2 class="gl-hw" id="gl-hw" tabindex="-1">' + esc(q) + '</h2>' +
      (near.length ? '<p class="gl-meta">Did you mean ' + near.map(function (it) { return '<a class="gl-x" href="#' + esc(anchorOf(it)) + '" data-id="' + esc(it.id) + '">' + esc(it.title) + '</a>'; }).join(', ') + '</p>' : '') +
      passagesHTML(mentions([q], 'raw', q), 'raw') + '</div>';
  }

  /* ---------- the suggestions: names first, then the entries whose words hold every word typed. A name that contains the
     query, or another name that starts with it, is a name match ("dutch", "prc", "foxconn"), and one that is exactly the query
     ("us", "tsmc") tops them ---------- */
  var opts = [], act = -1, expanded = false, lastQ = null;
  // as many suggestions as the window holds under the field, four to eight (six on a phone, whose keyboard takes the rest)
  var rows = function () { var top = L.state === 'home' && narrow() ? mh() + 72 : box.getBoundingClientRect().top + 54; return Math.max(4, Math.min(narrow() ? 6 : 8, Math.floor((window.innerHeight - top - 100) / 61))); };
  function matches(q) {
    var lq = q.trim().toLowerCase(), words = lq.split(/\s+/).filter(Boolean);
    var res = L.items.filter(function (it) { return words.every(function (w) { return it.text.indexOf(w) >= 0 || it.lname.indexOf(w) >= 0; }); });
    res.forEach(function (it) {
      it.isName = it.lname.indexOf(lq) >= 0 || it.al.some(function (a) { return a.indexOf(lq) === 0; });
      it.isExact = it.lname === lq || it.al.indexOf(lq) >= 0;
      it.starts = it.lname.indexOf(lq) === 0;
      // a name match through another name shows that name, so "pellicle" under "euv" says why it is there
      it.via = it.isName && it.lname.indexOf(lq) < 0 ? (it.alias.split('|').filter(function (a) { return a.toLowerCase().indexOf(lq) === 0; })[0] || '') : '';
    });
    var names = res.filter(function (it) { return it.isName; }).sort(function (a, b) { return (b.isExact - a.isExact) || (b.starts - a.starts) || (a.order - b.order); });
    return { names: names, rest: res.filter(function (it) { return !it.isName; }) };
  }
  var optHTML = function (it, i) {
    return '<li class="gl-opt" role="option" id="gl-o' + i + '" data-opt="' + i + '" aria-selected="false"><span class="gl-opt-h"><span class="gl-opt-n">' + esc(it.title) + '</span><span class="gl-opt-k">' + KIND[it.kind] + (it.via ? ' · ' + esc(it.via) : '') + '</span></span>' +
      (firstOf(it) ? '<span class="gl-opt-d">' + esc(firstOf(it)) + '</span>' : '') + '</li>';
  };
  function renderSugg() {
    var q = inp.value.trim();
    $('#gl-clear').hidden = !inp.value;
    if (!q) { closeSugg(); return; }
    if (q !== lastQ) { expanded = false; act = -1; }
    lastQ = q;
    var m = matches(q), all = m.names.concat(m.rest), cap = expanded ? all.length : rows();
    var n = m.names.slice(0, cap), r = m.rest.slice(0, Math.max(0, cap - n.length)), h = '';
    opts = n.concat(r);
    if (all.length) {
      if (n.length) h += '<ul role="group" aria-label="Name matches">' + n.map(function (it, i) { return optHTML(it, i); }).join('') + '</ul>';
      if (r.length) h += '<ul role="group" aria-labelledby="gl-g2"><li class="gl-grp" id="gl-g2" role="presentation">In the text</li>' + r.map(function (it, i) { return optHTML(it, n.length + i); }).join('') + '</ul>';
      h = '<div role="listbox" id="gl-opts" aria-label="Suggestions">' + h + '</div>';
      if (all.length > cap) h += '<button type="button" class="gl-all" data-more>Show all ' + all.length + ' matches</button>';
      say(all.length + (all.length === 1 ? ' match' : ' matches'));
    } else {
      var near = nearest(q);
      opts = near.concat([{ raw: q }]);
      h = '<p class="gl-none">No entry matches <b>' + esc(q) + '</b>.' + (near.length ? ' Did you mean' : '') + '</p><div role="listbox" id="gl-opts" aria-label="Suggestions"><ul role="group">' +
        near.map(function (it, i) { return optHTML(it, i); }).join('') +
        '<li class="gl-opt gl-opt-raw" role="option" id="gl-o' + near.length + '" data-opt="' + near.length + '" aria-selected="false"><span class="gl-opt-h"><span class="gl-opt-n">Every place the site uses “' + esc(q) + '”</span></span></li></ul></div>';
      say('No entry matches. ' + (near.length ? near.length + ' near names.' : ''));
    }
    sugg.innerHTML = h; sugg.hidden = false; field.classList.add('is-open'); inp.setAttribute('aria-expanded', 'true');
    markOpt();
  }
  function closeSugg() { if (!sugg) return; sugg.hidden = true; sugg.innerHTML = ''; field.classList.remove('is-open'); inp.setAttribute('aria-expanded', 'false'); inp.removeAttribute('aria-activedescendant'); opts = []; act = -1; }
  function markOpt() {
    $$('.gl-opt', sugg).forEach(function (li) { li.setAttribute('aria-selected', +li.getAttribute('data-opt') === act ? 'true' : 'false'); });
    if (act >= 0) { inp.setAttribute('aria-activedescendant', 'gl-o' + act); var li = $('#gl-o' + act); if (li) li.scrollIntoView({ block: 'nearest' }); }
    else inp.removeAttribute('aria-activedescendant');
  }
  function choose(o) {
    if (!o) return;
    var animate = L.state === 'home';
    if (o.raw) openRaw(o.raw, { hash: 'push', focus: true, animate: animate });
    else openEntry(o, { hash: 'push', focus: true, animate: animate });
  }
  // Enter opens the suggestion marked by the arrows, or else the top one
  function lookUp() {
    var q = inp.value.trim();
    if (!q) return;
    if (!opts.length || lastQ !== q) renderSugg();
    choose(act >= 0 ? opts[act] : opts[0]);
  }
  // on a phone the field rises to the top of the window as the reader types, so the suggestions clear the keyboard
  // (the page under the field may be too short to scroll that far, since the thin footer of 23 Nov 2026: it gains the room it
  // lacks, which goes once the Glossary leaves its first screen)
  function lift() {
    if (L.state !== 'home' || !narrow()) return;
    var y = field.getBoundingClientRect().top + window.pageYOffset - mh() - 10, room = Math.ceil(y + window.innerHeight - root.scrollHeight);
    if (room > 0) main.style.paddingBottom = (parseFloat(main.style.paddingBottom) || 0) + room + 'px';
    if (window.pageYOffset < y) jump(y);
  }

  /* ---------- Browse A to Z: every name under its letter, one kind at a time ---------- */
  function setKind(k) {
    L.kind = k;
    $$('#gl-kinds button').forEach(function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-k') === k ? 'true' : 'false'); });
    L.items.forEach(function (it) { it.row.parentNode.hidden = !(k === 'all' || it.kind === k); });
    LETTERS.forEach(function (l) { var g = groupEl[l]; if (g) g.hidden = !$$('.gl-r:not([hidden])', g).length; });
    var kk = KINDS.filter(function (x) { return x[0] === k; })[0];
    countEl.textContent = counts[k] + ' ' + (counts[k] === 1 ? kk[3] : kk[2]);
    thumbs();
  }
  function thumbs() {
    lettersEl.innerHTML = LETTERS.map(function (l) {
      var g = groupEl[l], on = g && !g.hidden;
      return on ? '<button type="button" data-l="' + l + '" aria-label="' + (l === '0-9' ? 'Numbers' : l) + '">' + showL(l) + '</button>' : '<span aria-hidden="true">' + showL(l) + '</span>';
    }).join('');
    spy(true);
  }
  function markRow() {
    $$('.gl-r a[aria-current]', browseEl).forEach(function (a) { a.removeAttribute('aria-current'); });
    var a = L.cur && azRow[L.cur.id]; if (a) a.setAttribute('aria-current', 'true');
  }
  // the strip of letters marks the letter at the top of the index
  var spyQ = false;
  function spy(now) {
    if (!L.built || L.state !== 'browse' || !here() || (spyQ && !now)) return; spyQ = true;
    requestAnimationFrame(function () {
      spyQ = false;
      var line = mh() + head.getBoundingClientRect().height + (narrow() ? 0 : lettersEl.getBoundingClientRect().height) + 40, curL = null;
      LETTERS.forEach(function (l) { var g = groupEl[l]; if (g && !g.hidden && g.getBoundingClientRect().top <= line) curL = l; });
      if (!curL) curL = LETTERS.filter(function (l) { return groupEl[l] && !groupEl[l].hidden; })[0];
      $$('button', lettersEl).forEach(function (b) { if (b.getAttribute('data-l') === curL) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
    });
  }
  function toLetter(l) {
    var g = groupEl[l]; if (!g || g.hidden) return;
    var off = mh() + head.getBoundingClientRect().height + (narrow() ? 0 : lettersEl.getBoundingClientRect().height);
    jump(g.getBoundingClientRect().top + window.pageYOffset - off + 1);
    spy(true);
  }

  /* ---------- the reader's moves ---------- */
  function wire() {
    inp.addEventListener('input', function () { renderSugg(); if (inp.value.trim()) lift(); });
    inp.addEventListener('focus', function () { if (inp.value.trim()) renderSugg(); });
    inp.addEventListener('blur', function () { setTimeout(function () { if (!field.contains(document.activeElement)) closeSugg(); }, 120); });
    inp.addEventListener('keydown', function (e) {
      if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
        e.preventDefault();
        if (sugg.hidden) { renderSugg(); if (sugg.hidden) return; }
        if (e.key === 'ArrowDown') act = act + 1 >= opts.length ? opts.length - 1 : act + 1; else act = act - 1 < -1 ? -1 : act - 1;
        markOpt();
      } else if (e.key === 'Enter') { e.preventDefault(); lookUp(); }
      else if (e.key === 'Escape') {
        if (inp.value) { e.preventDefault(); e.stopPropagation(); inp.value = ''; lastQ = null; closeSugg(); $('#gl-clear').hidden = true; say('Search cleared'); }
        else if (!sugg.hidden) { e.preventDefault(); closeSugg(); }
      }
    });
    $('#gl-clear').addEventListener('click', function () { inp.value = ''; lastQ = null; closeSugg(); this.hidden = true; inp.focus(); });
    sugg.addEventListener('mousedown', function (e) { if (e.target.closest('.gl-opt, [data-more]')) e.preventDefault(); }); // the field keeps the focus
    sugg.addEventListener('click', function (e) {
      var li = e.target.closest('.gl-opt'); if (li) { choose(opts[+li.getAttribute('data-opt')]); return; }
      if (e.target.closest('[data-more]')) { expanded = true; renderSugg(); inp.focus(); }
    });
    sugg.addEventListener('mousemove', function (e) { var li = e.target.closest('.gl-opt'); if (li && +li.getAttribute('data-opt') !== act) { act = +li.getAttribute('data-opt'); markOpt(); } });
    $('#gl-rand').addEventListener('click', function () { var it; do { it = L.items[Math.floor(Math.random() * L.items.length)]; } while (it === L.cur && L.items.length > 1); openEntry(it, { hash: 'push', focus: true, animate: true }); });
    $('#gl-kinds').addEventListener('click', function (e) { var b = e.target.closest('button[data-k]'); if (!b) return; setKind(b.getAttribute('data-k')); if (L.state === 'browse') { setHash(azHash(L.kind), 'replace'); jump(0); } });
    lettersEl.addEventListener('click', function (e) { var b = e.target.closest('button[data-l]'); if (b) toLetter(b.getAttribute('data-l')); });
    lettersEl.addEventListener('pointerdown', function (e) { // on a phone a finger can run down the letters
      if (!narrow() || e.pointerType === 'mouse') return;
      var go = function (ev) { var el = document.elementFromPoint(ev.clientX, ev.clientY), b = el && el.closest && el.closest('.gl-jump button[data-l]'); if (b) toLetter(b.getAttribute('data-l')); };
      go(e);
      var move = function (ev) { ev.preventDefault(); go(ev); }, up = function () { document.removeEventListener('pointermove', move); document.removeEventListener('pointerup', up); };
      document.addEventListener('pointermove', move, { passive: false }); document.addEventListener('pointerup', up);
    });

    /* a name opens its entry, the name of the Glossary goes back to the first screen, a kind, a letter or A to Z opens the index;
       the passages and the links out carry what the page they open should do (the supplier list's filter, a chip's card, a
       passage to flash) */
    view.addEventListener('click', function (e) {
      if (e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      var a = e.target.closest('a[data-id]');
      if (a && L.byId[a.getAttribute('data-id')]) { e.preventDefault(); openEntry(L.byId[a.getAttribute('data-id')], { hash: 'push', focus: true }); return; }
      if (e.target.closest('[data-home]')) { e.preventDefault(); if (L.state !== 'home') goHome({ hash: 'push', focus: e.detail === 0 }); else inp.focus(); return; }
      var ak = e.target.closest('[data-azk]'), al = e.target.closest('[data-azl]');
      if (ak || al) { e.preventDefault(); openBrowse({ hash: 'push', focus: true, animate: L.state === 'home', kind: ak ? ak.getAttribute('data-azk') : 'all', letter: al ? al.getAttribute('data-azl') : null }); return; }
      if (e.target.closest('[data-az]')) { e.preventDefault(); openBrowse({ hash: 'push', focus: true, animate: L.state === 'home' }); return; }
      var p = e.target.closest('a[data-para]');
      if (p) {
        e.preventDefault(); var para = corpus()[+p.getAttribute('data-para')]; if (!para) return;
        // on another page (the chapter's own): the passage goes with the reader, and that page lands on it (flash)
        if (!para.el) { CP.go('#' + para.chapter, { para: { chapter: para.chapter, k: para.k, text: para.text } }); return; }
        location.hash = '#' + para.chapter;
        setTimeout(function () { CP.scrollToEl(para.el, false); if (CP.Router && CP.Router.settle) CP.Router.settle(para.el); para.el.classList.add('lk-flash'); setTimeout(function () { para.el.classList.remove('lk-flash'); }, 2600); }, 140);
        return;
      }
      // the supplier list takes the whole filter from the link (a firm's name, or a country), so an older search cannot narrow it.
      // The supplier list and AI Chips are the home page's: the link goes there with what it should do (CP.go, src/app.js Router.after)
      var out = function (a, act) { if (CP.go && CP.go(a.getAttribute('href'), act)) { e.preventDefault(); return true; } return false; };
      var s = e.target.closest('a[data-sup]'); if (s) { var q = s.getAttribute('data-sup'); if (!out(s, { q: q })) setTimeout(function () { if (CP.Suppliers && CP.Suppliers.show) CP.Suppliers.show({ q: q }); }, 60); return; }
      var sc = e.target.closest('a[data-supcc]'); if (sc) { var cc = sc.getAttribute('data-supcc'); if (!out(sc, { country: cc })) setTimeout(function () { if (CP.Suppliers && CP.Suppliers.show) CP.Suppliers.show({ country: cc }); }, 60); return; }
      // a chip opens its card on the chart, adding nothing
      var ch = e.target.closest('a[data-chip]'); if (ch) { var id = ch.getAttribute('data-chip'); if (!out(ch, { chip: id })) setTimeout(function () { if (CP.Landscape && CP.Landscape.openCard) CP.Landscape.openCard(id, { show: true }); }, 60); return; }
      var more = e.target.closest('[data-rest]');
      if (more) { var rest = more.parentNode.querySelector('.gl-rest'); rest.hidden = false; more.parentNode.removeChild(more); focusEl(rest.querySelector('a')); return; }
      var all = e.target.closest('[data-all]');
      if (all) { var ul = all.closest('.gl-part').querySelector('.gl-men'), n = ul.children.length; ul.innerHTML = lastHits.map(rowHTML).join(''); all.parentNode.parentNode.removeChild(all.parentNode); var nx = ul.children[n] && ul.children[n].querySelector('a'); if (nx) focusEl(nx); }
    });
    // the masthead's Glossary tab, on the Glossary's own page, returns to the first screen in place, as the Glossary's name does
    document.addEventListener('click', function (e) {
      var a = e.target.closest ? e.target.closest('.tabs a[data-view="glossary"]') : null;
      if (!a || !here() || e.defaultPrevented || e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      e.preventDefault(); if (L.state !== 'home') goHome({ hash: 'push' });
    });
    // "/" goes to this search while the Glossary shows (the site search keeps Ctrl+K); it is heard before the site's own "/"
    window.addEventListener('keydown', function (e) {
      if (e.key !== '/' || !here() || e.ctrlKey || e.metaKey || e.altKey) return;
      var a = document.activeElement || document.body, cps = $('#cp-search');
      if (/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName || '') || a.isContentEditable || (cps && !cps.hidden)) return;
      e.preventDefault(); e.stopPropagation(); inp.focus(); inp.select();
    }, true);
    // the index keeps the reader's place, so Back from an entry returns to it
    window.addEventListener('scroll', function () { if (L.state === 'browse' && here()) { browseY = window.pageYOffset; spy(); } }, { passive: true });
    var rs = null;
    window.addEventListener('resize', function () { clearTimeout(rs); rs = setTimeout(function () { measure(); spy(true); }, 120); });
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { measure(); if (pendL && L.state === 'browse' && here()) toLetter(pendL); pendL = null; spy(true); });
  }

  /* ---------- the address leads: Back and Forward, and a link from a chapter, a pop-up or the site search ---------- */
  var pendL = null; // a letter in the address on arrival, gone to again once the faces have set the rows' heights
  /* the static copy's anchors (until 30 Oct 2026; shared links and search results may still carry them): a term (#euv), a
     letter (#letter-s) and a list (#list-firms) take the Glossary's own address, in place */
  var OLD = { 'list-firms': 'a-z/firms', 'list-chips': 'a-z/ai-chips', 'list-countries': 'a-z/countries' };
  /* a term folded into another keeps its old addresses: its #gl-, its #lk-term- and the static copy's bare anchor open the term
     that holds it now, in place (22 Nov 2026: Concentration into Chokepoint, when readers came to see one rating word). A
     retitled entry keeps its old addresses the same way (30 Nov 2026: "FP8 and FP4" became "FP16, FP8 and FP4") */
  var RENAMED = { concentration: 'chokepoint', 'fp8-and-fp4': 'fp16-fp8-and-fp4' };
  /* a firm folded into its parent keeps its old #lk-firm- address, which opens the parent's entry in place, as /suppliers/#ansys
     opens Synopsys (data/suppliers.json "folded", 24 Nov 2026: Ansys into Synopsys, ZT Systems into AMD) */
  var lkSlug = function (s) { return String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''); }; // build/build.js lkSlug
  var foldedInto = function (h) {
    var to = '';
    if (/^lk-firm-/.test(h) && !L.byId[h]) (DATA.suppliers || []).forEach(function (r) { (r.folded || []).forEach(function (n) { if (!to && 'lk-firm-' + lkSlug(n) === h && L.byId['lk-firm-' + lkSlug(r.name)]) to = 'lk-firm-' + lkSlug(r.name); }); });
    return to;
  };
  function oldAnchor(h) {
    var was = /^(?:gl-|lk-term-)?([a-z0-9-]+)$/.exec(h || ''), now = was && RENAMED[was[1]];
    if (now && L.byKey['gl-' + now]) { history.replaceState(history.state, '', location.pathname + location.search + '#gl-' + now); return 'gl-' + now; }
    var fold = foldedInto(h || '');
    if (fold) { history.replaceState(history.state, '', location.pathname + location.search + '#' + fold); return fold; }
    if (!h || /^(gl|lk)-|^a-z(\/|$)|^\//.test(h)) return '';
    var m = /^letter-(0-9|[a-z])$/.exec(h);
    var to = OLD[h] || (m ? 'a-z/' + m[1] : L.byKey['gl-' + h] ? 'gl-' + h : '');
    if (to) history.replaceState(history.state, '', location.pathname + location.search + '#' + to);
    return to;
  }
  function route(o) {
    var h = (location.hash || '').replace(/^#/, ''); try { h = decodeURIComponent(h); } catch (e) { }
    h = oldAnchor(h) || h;
    var it = fromHash();
    if (it) { openEntry(it, { hash: false, focus: o.focus }); return; }
    var A = parseAz(h); // a letter is gone to on arrival; Back to the index keeps the place left
    if (A) { var back = !o.first && !o.away && L.state !== 'home'; if (o.first) pendL = A.letter; openBrowse({ hash: false, kind: A.kind, letter: back ? null : A.letter, restore: back, focus: o.focus }); return; }
    if (h === 'gl-find' && history.state && history.state.q) { openRaw(history.state.q, { hash: false, focus: o.focus }); return; }
    goHome({ hash: false });
  }
  /* each route to the Glossary: the address decides what shows. From another view or page (a pop-up's Look it up, a search
     result) the entry's name or the index's head takes focus */
  function activate() {
    init(); if (!L.built) return;
    var R = CP.Router || {}, first = !L.arrived;
    // came: the page's first route is a move from another page of the site; away: a move from another view of this page
    var came = first && /^https?:/.test(document.referrer) && document.referrer.indexOf(location.origin + '/') === 0 && document.referrer !== location.href;
    var away = !!R.from && R.from !== 'glossary';
    L.arrived = true;
    route({ first: first, away: away, focus: came || !!away || (!first && !!fromHash()) });
    measure(); spy(true);
  }
  // a load lands an entry at its top: the browser may keep an earlier place a moment past load, so the top is set again
  window.addEventListener('load', function () { if (here() && L.state === 'entry' && window.pageYOffset) jump(0); });

  CP.Lookup = L;
  L.show = function (id) { var it = L.byId[id] || L.byKey[id]; if (it) openEntry(it, { hash: 'replace' }); };
  L.search = function (s) { inp.focus(); inp.value = s; renderSugg(); lift(); };
  L.browse = function (k, l) { openBrowse({ hash: 'replace', kind: k || 'all', letter: l || null }); };
  L.first = firstOf;
  L.flash = flash; L.domCorpus = domCorpus; L.corpus = corpus;
  /* The passages come with glossary.js (build/build.js), fetched when the Glossary first opens (CP.need); the head paints at
     once, and the parts that wait for them stay hidden until the Glossary is ready (lookup.css, .gl-wait) */
  L.load = function (fn) {
    if (window.CP_GLOSSARY || !CP.need) { fn(); return; }
    CP.need('glossary.js', function () { fn(); var v = $('.view[data-view="glossary"]'); if (v && !v.hasAttribute('data-gl')) v.setAttribute('data-gl', 'empty'); });
  };
  CP.register('glossary', { activate: function () { L.load(activate); }, stage: false });
})();

} catch (e) { console.warn('module lookup.js failed', e); }

/* module: print.js */
try {
/* Print runtime. Nothing in this file runs on screen: it defines window.CP_PRINT and stops.
   build/pdf.py calls CP_PRINT.prepare() before it injects Paged.js, and CP_PRINT.finish() once
   the pages are laid out. Every note is written here, at print time, from the data-t / data-p /
   data-d / data-tier fields already carried by each citation, so the built page never changes.
   prepare({chapter: id}) lays one chapter out alone, under a compact title block (build/chapter_pdfs.py), and
   prepare({edition: '20 October 2026'}) dates the PDF: on its title block, in the foot of every page, in its citation.
   prepare({moves, tight, split}) carries what pdf.py learned from finish() about an earlier layout of the same page
   (figures to move down the text, cards to set closer); noteFlow fits the notes to each page as Paged.js lays it out. */
(function () {
  'use strict';
  if (typeof window === 'undefined' || !window.document) return;

  /* screen furniture, and the machinery that would fight the paginator for the CPU */
  var GONE = ['.masthead', '.rail', '.to-top', '.stage', '.sheet', '#cp-search', '.ex-tip', '.ct-tip',
    '.gl-tip', '.export-bar', '.permalink', '.howto-dl', '.prevnext', '.ch-meta', '.chain--compact',
    '.chain-foot', '.skip', '.stage-actions', '.stage-tag', 'canvas', 'iframe',
    '#contents .ln']; /* The Chain's contents drawn as a picture (design round six): the book's contents are the list under it */

  function each(sel, root, fn) { Array.prototype.forEach.call((root || document).querySelectorAll(sel), fn); }

  /* Paper gets static fonts. Chrome cannot put a variable font into a PDF as a font: it draws each instance as Type 3
     shapes, which copy and search as broken words ("ED / A"). So for print the page's variable families give way to
     fixed instances of the same families, all under the SIL Open Font License, served by Google Fonts as the site's own
     fonts are: the site's four (the hybrid, 28 Oct 2026). Fraunces for headings, at the screen's optical size, 48, with SOFT
     and WONK at 0, and Source Serif 4 for text, its optical size fixed at 11, near the printed text (10 pt), each in the
     three weights print.css sets (400 for titles, section heads and text, 500 for small heads, 600 for bold: the screen's
     360 and 540 are between named weights, and such an instance prints as Type 3 again), and the text face's italic at 400;
     Hanken Grotesk for labels; Fragment Mono
     for kickers, codes and dates; and Noto Serif and Sans for the Chinese and Japanese titles of some sources (the
     system's own CJK fonts print as Type 3 too).
     Chrome embeds each as TrueType, subset to the letters used. */
  /* one request per instance: asked for a single point, Google Fonts serves a fixed instance; asked for several weights
     at once, it serves one variable file that covers them, and that prints as Type 3 again */
  var PRINT_FONTS = ['Fraunces:opsz,wght,SOFT,WONK@48,400,0,0', 'Fraunces:opsz,wght,SOFT,WONK@48,500,0,0', 'Fraunces:opsz,wght,SOFT,WONK@48,600,0,0',
    'Source+Serif+4:ital,opsz,wght@0,11,400', 'Source+Serif+4:ital,opsz,wght@0,11,500', 'Source+Serif+4:ital,opsz,wght@0,11,600',
    'Source+Serif+4:ital,opsz,wght@1,11,400',
    'Hanken+Grotesk:wght@400', 'Hanken+Grotesk:wght@500', 'Hanken+Grotesk:wght@600', 'Hanken+Grotesk:wght@700',
    'Fragment+Mono', 'Noto+Serif+SC:wght@400', 'Noto+Serif+SC:wght@600', 'Noto+Serif+JP:wght@400',
    'Noto+Serif+JP:wght@600', 'Noto+Sans+SC:wght@400', 'Noto+Sans+JP:wght@400'];
  /* A face under a name of its own, for an instance that would otherwise take the place of one above (one face to a
     weight): [name, Google Fonts family]. It comes from the same request a link would make, added through the FontFace
     API under its new name: the wordmark, Fraunces 500 at the masthead's optical size, 28 (the screen's 540 is between named
     weights). Under the family's own name it would take the place of the 500 above (one face to a weight). */
  var PRINT_FACES = [['Fraunces Mark', 'Fraunces:opsz,wght,SOFT,WONK@28,500,0,0']];
  var fontsLoaded = null;
  function fontURL(family) { return 'https://fonts.googleapis.com/css2?family=' + family + '&display=block'; }
  function namedFace(name, family) {
    return fetch(fontURL(family)).then(function (r) { return r.text(); }).then(function (css) {
      var loads = [], re = /@font-face\s*{([^}]*)}/g, m;
      while ((m = re.exec(css))) {
        var src = /src:\s*([^;]+);/.exec(m[1]), w = /font-weight:\s*([^;]+);/.exec(m[1]), u = /unicode-range:\s*([^;]+);/.exec(m[1]);
        if (!src) continue;
        var face = new FontFace(name, src[1].trim(), { weight: w ? w[1].trim() : '400', unicodeRange: u ? u[1].trim() : 'U+0-10FFFF', display: 'block' });
        document.fonts.add(face);
        loads.push(face.load().catch(function () { return null; }));
      }
      return Promise.all(loads);
    }).catch(function () { return null; }); // without it the cover and the wordmark fall back to the 400 and 500 above
  }
  function printFonts() {
    each('link[rel="stylesheet"][href*="fonts.googleapis.com"]', document, function (l) { l.remove(); });
    fontsLoaded = Promise.all(PRINT_FONTS.map(function (family) {
      var link = node('link');
      link.rel = 'stylesheet'; link.href = fontURL(family);
      link.setAttribute('data-pagedjs-ignore', ''); // Paged.js leaves it in place, so the faces stay loaded through the layout
      var loaded = new Promise(function (done) { link.onload = done; link.onerror = done; });
      document.head.appendChild(link);
      return loaded;
    }).concat(PRINT_FACES.map(function (f) { return namedFace(f[0], f[1]); })));
  }
  /* pdf.py waits on this after prepare(): the stylesheet, then each face the print uses, then any other pending load */
  function fontsReady() {
    var faces = ['400 24pt Fraunces', '500 11pt Fraunces', '600 11pt Fraunces', '500 11pt "Fraunces Mark"',
      '400 24pt "Source Serif 4"', '500 11pt "Source Serif 4"', '600 11pt "Source Serif 4"',
      '400 10pt "Source Serif 4"', 'italic 400 10pt "Source Serif 4"',
      '400 7pt "Hanken Grotesk"', '500 7pt "Hanken Grotesk"', '600 7pt "Hanken Grotesk"', '700 7pt "Hanken Grotesk"',
      '400 7pt "Fragment Mono"'];
    return Promise.all([fontsLoaded, stillsLoaded]).then(function () {
      return Promise.all(faces.map(function (f) { return document.fonts.load(f).catch(function () { return []; }); }));
    }).then(function () { return document.fonts.ready; }).then(function () {
      var got = []; document.fonts.forEach(function (f) { if (f.status === 'loaded') got.push(f.family + ' ' + f.weight + (f.style !== 'normal' ? ' ' + f.style : '')); });
      return got.filter(function (v, i) { return got.indexOf(v) === i; }).length;
    });
  }

  /* the full address without its scheme, as a reader would type it: query and fragment kept, never shortened
     (a long one wraps onto the next line of the note, print.css) */
  function readable(url) {
    return String(url || '').replace(/^https?:\/\//i, '');
  }

  /* a footnote's address, short: the site it is on ("asml.com"; an archived page names the archive). With the title,
     publisher, date and page that finds the document; the note links the full address, and the chapter's source list
     prints it. A path in the note ran most notes to a second line. */
  function shortUrl(url) {
    try { return new URL(url).hostname.replace(/^www\./, ''); } catch (e) { return readable(url).split('/')[0]; }
  }
  /* the notes are a reader's short form: a long title is cut at a word near 80 characters and a publisher's long
     parenthesis is dropped; the source list at the end of the chapter carries each in full */
  function clip(s, n) {
    s = String(s || '').replace(/\s+/g, ' ').trim();
    if (s.length <= n) return s;
    var cut = s.slice(0, n), sp = cut.lastIndexOf(' ');
    return (sp > n * 0.6 ? cut.slice(0, sp) : cut).replace(/[\s,;:.(–-]+$/, '') + '…';
  }
  function shortPublisher(p) {
    p = String(p || '').replace(/\s+/g, ' ').trim();
    return p.length > 48 && / \(/.test(p) ? p.slice(0, p.indexOf(' (')) : clip(p, 60);
  }

  function part(cls, text) {
    var el = document.createElement('span');
    el.className = cls; el.textContent = text;
    return el;
  }

  /* one footnote, built from the citation beside it: "12 Title. Publisher, date, p. 4. site.org". The date is the
     source's own, or "accessed <day>" for a source that shows none; "p. N" is a citation into a long PDF (the same document
     at two pages is two numbers, so two notes; one page cited twice is one). */
  function noteFor(a, key) {
    var fn = document.createElement('span');
    fn.className = 'fn';
    fn.setAttribute('data-k', key);
    var pg = a.getAttribute('data-pg') || '';
    var when = (a.getAttribute('data-d') || '').replace(/^Accessed /, 'accessed ');
    var meta = [shortPublisher(a.getAttribute('data-p')), when, pg ? 'p. ' + pg : ''].filter(Boolean).join(', ');
    fn.appendChild(part('fn-n', a.textContent.trim()));
    var t = clip(a.getAttribute('data-t'), 80);
    if (t) fn.appendChild(part('fn-t', t + (/[.?!…]$/.test(t) ? ' ' : '. ')));
    if (meta) fn.appendChild(part('fn-m', meta.charAt(0).toUpperCase() + meta.slice(1) + '. '));
    var href = a.getAttribute('href');
    if (href) {
      var link = document.createElement('a');
      link.className = 'fn-u'; link.href = href; link.textContent = shortUrl(href);
      fn.appendChild(link);
    }
    return fn;
  }

  /* The chapter's source list, for paper: every source in the order of its number, with its title, publisher and date and
     its full address (the notes carry a short one). Built from the list the chapter ends with on screen. */
  function sourceList(d) {
    var list = d.querySelector('ol');
    if (!list) return null;
    var box = node('section', 'cp-sources');
    var head = d.querySelector('summary');
    box.appendChild(node('h2', 'cp-sources-h', head ? head.textContent.trim() : 'Sources')); // a section of the chapter, as its others are h2 (29 Oct 2026)
    var ol = node('ol');
    each('li', list, function (li) {
      var item = li.cloneNode(true), a = item.querySelector('a[href]');
      if (a) item.appendChild(node('span', 'src-url', readable(a.getAttribute('href'))));
      ol.appendChild(item);
    });
    box.appendChild(ol);
    return box;
  }

  /* ---------- editions and the chapter printed alone ---------- */
  var WORK = 'Chip Supply Chain: How AI Chips Are Made'; // the work the site cites itself as (CITE_WORK in build/build.js)
  var BOOK_PDF = 'pdf/how-ai-chips-are-made.pdf';

  function node(tag, cls, text) {
    var el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text != null) el.textContent = text;
    return el;
  }

  /* The citation for this edition: the cite line's form (citeBlock in build/build.js) with the edition in place of the
     day the page was updated, and no access date, since a PDF does not change after it is made. */
  function citation(title, url, edition, italic) {
    var f = document.createDocumentFragment();
    f.appendChild(document.createTextNode('Sharma, Yashvardhan. ' + (title ? '“' + title + '.” ' : '')));
    f.appendChild(italic ? node('i', '', WORK) : document.createTextNode(WORK));
    f.appendChild(document.createTextNode('. ' + edition + '. '));
    if (italic) { var a = node('a', '', url); a.href = url; f.appendChild(a); } // set as type, the address is a link
    else f.appendChild(document.createTextNode(url));
    return f;
  }
  function bibtex(key, title, url, edition) {
    var d = /(\d{1,2}) ([A-Z][a-z]+) (\d{4})/.exec(edition) || [];
    var rows = [['title', title || WORK], ['author', 'Sharma, Yashvardhan']];
    if (title) rows.push(['howpublished', WORK]);
    if (d[3]) rows.push(['year', d[3]], ['month', d[2]]);
    rows.push(['note', edition], ['url', url]);
    return '@misc{' + key + ',\n' + rows.map(function (r) { return '  ' + (r[0] + '            ').slice(0, 12) + ' = {' + r[1] + '}'; }).join(',\n') + '\n}';
  }

  /* the colophon's "How to cite" names this edition: the screen's block carries the reader's own access date. On paper the
     citation is set as type, with the work in italic, as a citation is printed; the BibTeX stays in the code face. */
  function citeBox(title, url, edition, key) {
    var box = node('details', 'cite cite--edition');
    box.open = true;
    box.appendChild(node('summary', '', title ? 'How to cite this chapter' : 'How to cite this edition'));
    var plain = node('p', 'cp-cite-text');
    plain.appendChild(citation(title, url, edition, true));
    box.appendChild(plain);
    box.appendChild(node('pre', '', bibtex(key, title, url, edition)));
    return box;
  }

  /* A chapter printed alone opens on a compact title block in place of the book's cover and contents: the wordmark (the
     masthead's tile and the name, as on every page of the site), the edition and the chapter's own address. The chapter's
     title follows at once, set large, and its number stands in the ledger beside it, so the block repeats neither. */
  function titleBlock(ch, url, edition, tile) {
    var head = node('header', 'pt-chapter');
    var top = node('p', 'ptc-k');
    var mark = node('span', 'ptc-wm');
    if (tile) mark.appendChild(tile);
    mark.appendChild(node('span', 'wm-name', 'Chip Supply Chain'));
    top.appendChild(mark);
    if (edition) top.appendChild(node('span', 'ptc-ed', edition));
    head.appendChild(top);
    /* the chapter opens on its title: the citation sits once, at the end, in "How to cite this chapter" */
    var where = node('p', 'ptc-url'), link = node('a', '', readable(url));
    link.href = url; where.appendChild(link); head.appendChild(where);
    return head;
  }

  /* The edition goes in the foot of every page, after the site's address. Paged.js reads this rule with print.css; a
     chapter printed alone also keeps the foot and the folio on its first page, which holds the start of the text. */
  function editionStyle(host, edition, alone) {
    var foot = JSON.stringify(host + ' · ' + edition);
    var css = '@page { @bottom-left { content: ' + foot + '; } }';
    if (alone) css += '\n@page :first { @bottom-left { content: ' + foot + '; } @bottom-right { content: counter(page) " / " counter(pages); } }';
    var s = node('style', '', css);
    s.id = 'cp-print-edition';
    document.head.appendChild(s);
  }

  /* ---------- the chapter opener, the questions and the contents page, for paper ---------- */

  /* The chain in the margin column beside the chapter (print.css .cp-index), as the screen's rail shows it: each of the
     stages with its number, its whole name and, for a chokepoint, the mark's dot (as the screen's rail draws it), then the
     two chapters that look across them; the chapter's own line in bold. Built from the rail before its screen parts go,
     and the rail moves to the head of the chapter, where it floats beside the opener. */
  function stageIndex() {
    each('article.chapter', document, function (ch) {
      var led = ch.querySelector('.ch-ledger'), track = led && led.querySelector('.chain-track');
      if (!track) return;
      var list = function (src, cls) {
        var ol = node('ol', cls);
        ol.setAttribute('aria-hidden', 'true');
        each(':scope > li', src, function (li) {
          var n = li.querySelector('.n'), t = li.querySelector('.t');
          var item = node('li', li.getAttribute('aria-current') === 'true' ? 'is-here' : '');
          if (li.getAttribute('data-cpk')) item.setAttribute('data-cpk', '1');
          item.appendChild(node('span', 'n', n ? n.textContent : ''));
          item.appendChild(node('span', 't', t ? t.textContent.replace(/\u00ad/g, '') : ''));
          var m = li.querySelector('.cpk');
          if (m) item.appendChild(m.cloneNode(true));
          ol.appendChild(item);
        });
        return ol;
      };
      led.appendChild(node('p', 'cp-index-k', 'The chain'));
      led.appendChild(list(track, 'cp-index'));
      var across = led.querySelector('.rail-across');
      if (across) led.appendChild(list(across, 'cp-index cp-across'));
      ch.insertBefore(led, ch.firstChild);
    });
  }

  /* Each section's number, written on its heading for print.css (h2::before; the sections were h3 until 29 Oct 2026): the
     screen counts them with a CSS counter, which starts again on every page Paged.js lays out. */
  function sectionNumbers() {
    each('article.chapter > .prose', document, function (prose) {
      var i = 0;
      each(':scope > h2', prose, function (h) { i++; h.setAttribute('data-cp-n', (i < 10 ? '0' : '') + i); });
    });
  }

  /* The words of the right running head (print.css string-set, which reads data-cp-run), on each of its sources, the same
     list as print.css's: a section's heading gives its data-k, the short heading content/*.md writes and the rail lists, so
     a chapter's own words for it (data/section-headings.json, 29 Oct 2026) stay out of the head; every other source gives
     its own text, as the head read it until then. Once the source list and the questions are in place. */
  function runningHeads() {
    each('.prose > h2', document, function (h) { h.setAttribute('data-cp-run', h.getAttribute('data-k') || h.textContent); });
    each('.plain > h2.label, .plate-head .label, .cp-sources .cp-sources-h, .review .cp-quiz h3.label, .review .rv-keep h3.label', document, function (el) { el.setAttribute('data-cp-run', el.textContent.trim()); });
  }

  /* Every chapter prints its plate as a vector still above its caption, in place of the live one (21 Nov 2026): the plate kit
     (src/plate.js, dist/assets/kit.js, which every chapter's page and the book load) draws it as SVG at print time, at rest,
     with its labels, its numbers and its dimensions, in ink on white, its labels measured in the print's own faces. Until then
     only the chapters with numbered parts printed a still, an annotated picture the build wrote into a <template>. The
     browser's own Print draws it too, just before it prints (src/app.js, beforeprint). */
  var stillsLoaded = Promise.resolve();
  function stills() {
    var P = window.PLATE;
    if (!P || !P.Plate) return;
    var mc = document.createElement('canvas').getContext('2d');
    var measure = function (s, o) { mc.font = (o.weight || 500) + ' ' + o.size + 'px "Hanken Grotesk", "Helvetica Neue", Arial, sans-serif'; return mc.measureText(s).width; };
    each('article.chapter .ch-spec', document, function (fig) {
      if (fig.querySelector('.cp-still')) return;
      var art = fig.closest('article.chapter'), name = art && art.getAttribute('data-specimen');
      if (!name || !P.specs[name]) return;
      try {
        var pl = new P.Plate(name, {}), parts = null;
        try { parts = JSON.parse(fig.getAttribute('data-parts') || 'null'); } catch (e) { parts = null; }
        if (parts) pl.names(parts);
        var W = 666, H = pl.heightFor(W, 360, 470), box = node('div', 'cp-still');
        box.innerHTML = pl.svg(W, H, { print: true, measure: measure });
        var svg = box.querySelector('svg');
        if (svg) { svg.setAttribute('role', 'img'); svg.setAttribute('aria-label', art.getAttribute('data-caption') || ''); svg.classList.add('pl-still'); }
        fig.insertBefore(box, fig.querySelector('.ch-spec-cap'));
      } catch (e) { console.warn('print still failed:', name, e && e.message); }
    });
  }

  /* The card stands in the text after the lead and before section 01, on paper as on screen (build/build.js withCard), so
     its notes follow the lead's in reading order. It takes an id of its own for paper, which pdf.py's report and the layout
     passes know it by; a card still in the chapter's head (an older page) goes to the head of the text. floats() (below)
     moves a card only past paragraphs, never past a heading, so after the lead it keeps its place. */
  function cardsToText() {
    each('article.chapter', document, function (ch) {
      var plate = ch.querySelector('.plate'), prose = ch.querySelector(':scope > .prose');
      if (!plate || !prose || !ch.id) return;
      plate.id = 'card-' + ch.id;
      if (!prose.contains(plate)) prose.insertBefore(plate, prose.firstChild);
    });
  }

  /* The deck's questions for paper. The cards are screen-only, so the questions print as a list above the takeaways, each
     with the section that answers it (the card's "Reread" link): a reader answers from memory, then checks the list. */
  var COUNT = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
  function questions() {
    each('section.review', document, function (rv) {
      var keep = rv.querySelector('.rv-keep'), cards = rv.querySelectorAll('.fc-card .fc-q');
      if (!keep || !cards.length) return;
      var box = node('div', 'cp-quiz'), lab = keep.querySelector('.label');
      // its heading at the level of the things to remember beside it: h3 under a chapter's deck (h2), since 29 Oct 2026
      box.appendChild(node(lab ? lab.tagName.toLowerCase() : 'h4', 'label', (COUNT[cards.length] || cards.length) + (cards.length === 1 ? ' question' : ' questions') + ' to answer from memory'));
      var ol = node('ol');
      each('.fc-card', rv, function (card) {
        var q = card.querySelector('.fc-q'), more = card.querySelector('.fc-more');
        if (!q) return;
        var li = node('li', '', q.textContent.trim());
        var where = more ? more.textContent.replace(/^\s*Reread:\s*/, '').trim() : '';
        if (where) { li.appendChild(document.createTextNode(' ')); li.appendChild(node('span', 'cp-quiz-re', 'see ' + where)); }
        ol.appendChild(li);
      });
      box.appendChild(ol);
      keep.parentNode.insertBefore(box, keep);
      keep.classList.add('cp-quizzed');
    });
  }

  /* The Chain's opening sentence speaks of the page and its 3D models: the printed edition says what it holds. Its
     length matches the screen's, since it shares its page with the contents (How to read a chapter, which stood between
     them, went on 28 Oct 2026). */
  var LEDE_END = 'Each chapter ends with questions to answer from memory. Online, every chapter also has a 3D model, and most have an animation.';
  function printLede() {
    each('.howto .howto-lede', document, function (p) {
      var t = p.textContent.replace(/^The Chain covers/, 'This edition covers');
      p.textContent = /To help readers learn[^.]*\./.test(t) ? t.replace(/To help readers learn[^.]*\./, LEDE_END) : t;
    });
  }

  /* Called once, on the loaded page, before Paged.js is injected.
     opts.mode      'footnotes' (default) or 'endnotes' for the fallback
     opts.only      keep only the first N chapters (used while iterating on the design)
     opts.chapter   keep only this chapter (its id), under a compact title block in place of the cover and contents
     opts.edition   the day the PDF is made, "20 October 2026": printed as "Edition of 20 October 2026" on the title
                    block, in the foot of every page and in the citation
     opts.site      the site's address, "https://chipsupplychain.org/" (default: the page's canonical link)
     opts.moves, opts.tight, opts.split, opts.sources, opts.nudge, opts.breaks   what an earlier layout learned (build/pdf.py, from finish()) */
  function prepare(opts) {
    opts = opts || {};
    var out = { mode: opts.mode || 'footnotes', cites: 0, notes: 0, chapters: 0, dropped: 0 };

    /* the screen shows The Chain one chapter at a time (html[data-chain], src/template.html), and Paged.js lays the page out on
       screen: every chapter shows again, so the book holds all of them, and opts.chapter keeps its own chapter whatever the
       address opened */
    document.documentElement.removeAttribute('data-chain');
    /* paper is white whatever the reader was using, and set in static fonts (printFonts, above) */
    document.documentElement.setAttribute('data-theme', 'light');
    printFonts();
    /* the PDFs credit the author alone (owner, 28 Oct 2026): " (with Claude)" leaves the printed footer, while the screen's
       footer keeps build.js's credits as written (since 11 Nov 2026 the screen's credits name the author alone too, so this finds nothing) */
    Array.prototype.forEach.call(document.querySelectorAll('.credits'), function (p) {
      var w = document.createTreeWalker(p, NodeFilter.SHOW_TEXT), n;
      while ((n = w.nextNode())) n.nodeValue = n.nodeValue.replace(/ \(?with Claude\)?\./, '.');
    });

    /* explainer animations print as their last frame and the list of steps: drop the videos, load the stills now */
    Array.prototype.forEach.call(document.querySelectorAll('.figure--anim video'), function (v) { v.pause(); v.removeAttribute('src'); v.remove(); });
    Array.prototype.forEach.call(document.querySelectorAll('img[loading="lazy"]'), function (img) { img.loading = 'eager'; });

    /* the masthead's tile, for the wordmark on a chapter's title block, and the ledger's strip of stages, before both go */
    var tile = document.querySelector('.masthead .wm-tile');
    tile = tile ? tile.cloneNode(true) : null;
    stageIndex();
    sectionNumbers();
    /* Paged.js gathers every counter in the page's sheets into one counter-reset on its pages. The screen's section
       counter (chapter.css: "counter-reset: sec", and "counter-increment: none" on the readable page) put a counter
       named "none" there, which voided the rule, and every folio printed as "n / 0". On paper the numbers are written on
       the headings (sectionNumbers), so those declarations leave the sheets before Paged.js reads them. */
    /* The site's styles are a shared sheet since 28 Oct 2026 (dist/assets/site.css): each of the site's own linked sheets becomes a
       <style> with its text, in its place, so the rule below can reach it, as it did when the styles were inlined. The sheet
       is in the browser's cache, and prepare() answers pdf.py at once, so it is read synchronously */
    each('link[rel="stylesheet"]', document, function (l) {
      var u = l.href; if (!u || u.indexOf(location.origin + '/') !== 0) return;
      try {
        var x = new XMLHttpRequest(); x.open('GET', u, false); x.send();
        if (x.status !== 200) return;
        var st = document.createElement('style'); st.textContent = x.responseText; l.parentNode.replaceChild(st, l);
      } catch (e) { }
    });
    each('style', document, function (st) {
      var t = st.textContent, u = t.replace(/counter-(?:reset|increment):\s*(?:sec|none)\s*;?/g, '');
      if (u !== t) st.textContent = u;
    });

    /* Kill the specimen's animation loops: they re-arm through requestAnimationFrame, so a
       quarter second of dead frames ends them. Paged.js drives its own render queue through
       requestAnimationFrame, so the stand-in passes calls on once that window has closed —
       whoever holds a reference to it keeps working. */
    var raf = window.requestAnimationFrame;
    var deaf = Date.now() + 250;
    window.requestAnimationFrame = function (cb) { return Date.now() < deaf ? 0 : raf.call(window, cb); };
    window.setTimeout(function () { window.requestAnimationFrame = raf; }, 400);

    /* The scripts have run. Paged.js clones the body into its pages, and a cloned script tag
       runs again as it is inserted: the whole site would boot once a page. */
    each('script', document, function (s) { s.remove(); });

    GONE.forEach(function (sel) { each(sel, document, function (el) { el.remove(); }); });
    each('.view', document, function (v) { if (v.hasAttribute('hidden')) { v.remove(); out.dropped++; } });
    cardsToText();
    questions();

    /* figures moved down the text after an earlier layout (pdf.py, from floats() below): each goes after the next n
       blocks, so the text fills the page the figure could not */
    Object.keys(opts.moves || {}).forEach(function (id) {
      var el = document.getElementById(id), at = el;
      for (var i = 0; at && i < (+opts.moves[id] || 0); i++) at = at.nextElementSibling;
      if (el && at && at !== el) { at.parentNode.insertBefore(el, at.nextSibling); el.setAttribute('data-cp-moved', '1'); out.moved = (out.moved || 0) + 1; }
    });
    /* the block after a figure or a table stands a little further off (print.css .cp-after; Paged.js turns an "a + b"
       selector into a rule too weak to set it) */
    each('.prose > .figure, .prose > .table-wrap, .prose > .plate', document, function (el) {
      if (el.nextElementSibling) el.nextElementSibling.classList.add('cp-after');
    });
    each('details', document, function (d) { d.open = true; });
    /* A glossary term is a button on screen, and a button never breaks across a line: on paper it is a word in the
       text, so it becomes a span ("deep ultraviolet (DUV) lithography" then wraps like the words round it), as do the
       card's two ratings, which are glossary buttons too. */
    each('button.gl-term', document, function (b) {
      var s = document.createElement('span');
      s.className = b.className;
      while (b.firstChild) s.appendChild(b.firstChild);
      b.parentNode.replaceChild(s, b);
    });

    var chapters = document.querySelectorAll('article.chapter');
    out.chapters = chapters.length;
    if (opts.only) {
      Array.prototype.slice.call(chapters, opts.only).forEach(function (c) { c.remove(); });
      out.chapters = opts.only;
    }

    var site = String(opts.site || (document.querySelector('link[rel="canonical"]') || {}).href || location.origin + '/');
    if (site.slice(-1) !== '/') site += '/';
    var host = readable(site).replace(/\/$/, '');
    var edition = opts.edition ? 'Edition of ' + opts.edition : '';

    /* one chapter alone: the cover, The Chain's title and standfirst (.howto) and the contents give way to the chapter's own title block, and the
       chapter starts beneath it on the first page (print.css, .pt-chapter) */
    var alone = null;
    if (opts.chapter) {
      alone = document.getElementById(opts.chapter);
      if (!alone || !alone.matches('article.chapter')) throw new Error('no chapter "' + opts.chapter + '" on this page');
      Array.prototype.forEach.call(chapters, function (c) { if (c !== alone) c.remove(); });
      each('.print-title, .howto, .contents', document, function (el) { el.remove(); });
      alone.parentNode.insertBefore(titleBlock(alone, site + alone.id + '/', edition, tile), alone);
      document.documentElement.classList.add('cp-alone'); // no sink over the chapter's title: the title block is above it
      var T = {}; try { T = JSON.parse(document.querySelector('meta[name="cp-titles"]').getAttribute('content')) || {}; } catch (e) { }
      document.title = T['/' + alone.id + '/'] || ((alone.getAttribute('data-title') || alone.id) + ' · Chip Supply Chain'); // the PDF's own title: the chapter page's approved title (build/page-titles.json), which search results show
      out.chapters = 1; out.chapter = alone.id;
    } else { printLede(); document.title = 'How AI chips are made · Chip Supply Chain'; } // the book's own title, which search results show, and never the chapter in view

    stills(); // after the other chapters go, so a chapter printed alone draws only its own plate

    /* chapters whose card opened a page after a short one in an earlier layout (from pdf.py): the head and the card
       are set closer (print.css .cp-tight), so that the end of In short and the card share a page */
    Object.keys(opts.tight || {}).forEach(function (id) {
      var ch = document.getElementById(id);
      if (ch && opts.tight[id]) ch.classList.add('cp-tight');
    });
    /* and chapters whose card, set closer, still ran into the notes: the card may break between its parts (.cp-split) */
    Object.keys(opts.split || {}).forEach(function (id) {
      var ch = document.getElementById(id);
      if (ch && opts.split[id]) ch.classList.add('cp-split');
    });
    /* headings an earlier layout left at the foot of a page open the next page instead (.cp-break) */
    Object.keys(opts.breaks || {}).forEach(function (id) {
      var h = document.getElementById(id);
      if (h && opts.breaks[id]) h.classList.add('cp-break');
    });
    /* and chapters that lost lines at a page's foot to Paged.js: their lines are set a little closer (.cp-nudge), so the
       page ends fall elsewhere */
    Object.keys(opts.nudge || {}).forEach(function (id) {
      var ch = document.getElementById(id);
      if (ch && opts.nudge[id]) ch.classList.add(opts.nudge[id] === 3 ? 'cp-keep' : opts.nudge[id] === 2 ? 'cp-loose' : 'cp-nudge'); // 2: a little looser, 3: In plain terms opens a new page (build/pdf.py)
    });
    /* and chapters whose last few sources ran onto a page of their own: the list is set closer (.cp-sources-tight) */
    Object.keys(opts.sources || {}).forEach(function (id) {
      var ch = document.getElementById(id);
      if (ch && opts.sources[id]) ch.classList.add('cp-sources-tight');
    });

    /* the edition: on the cover's last line, in the foot of every page, and in the citation at the end */
    if (edition) {
      out.edition = edition;
      each('.print-title .pt-meta', document, function (p) { p.textContent = edition + ' · ' + host; });
      editionStyle(host, edition, !!alone);
      var cTitle = alone ? alone.getAttribute('data-title') || '' : '';
      var cURL = alone ? site + alone.id + '/' : site + BOOK_PDF;
      var cKey = 'chipsupplychain' + ((/\d{4}/.exec(edition) || [''])[0]) + (alone ? alone.id.replace(/-/g, '') : '');
      each('.site-footer .cite:not(sup)', document, function (c) { c.remove(); });
      each('.site-footer', document, function (f) { f.appendChild(citeBox(cTitle, cURL, edition, cKey)); });
    }

    if (out.mode === 'endnotes') {
      /* the fallback: each chapter keeps its own numbered list, under the heading Notes */
      each('.chapter-sources > summary', document, function (s) { s.textContent = 'Notes'; });
      out.cites = document.querySelectorAll('sup.cite > a[data-t]').length;
      return out;
    }

    /* the class tells print.css the notes have moved to the foot of the page. The notes are short, so each chapter
       still ends with its source list, set for paper with every full address (sourceList). */
    document.documentElement.classList.add('cp-print');
    each('.chapter-sources', document, function (d) {
      var box = sourceList(d);
      if (box) d.parentNode.replaceChild(box, d); else d.remove();
    });
    runningHeads();

    /* the colophon's sentence about hovering and end-of-chapter lists is a screen sentence */
    each('.site-footer .sources-key', document, function (p) {
      p.innerHTML = p.innerHTML.replace(
        /Hover any footnote for the document; each chapter ends with its own source list\./,
        'Every source is a note at the foot of the page it is cited on, and each chapter ends with its own source list.');
    });

    each('sup.cite > a', document, function (a) {
      var sup = a.parentNode;
      if (!sup || !sup.parentNode) return;
      out.cites++;
      /* the number sits on its word, as a footnote does in print (the readable pages drop the same space) */
      var prev = sup.previousSibling;
      if (prev && prev.nodeType === 3 && /\s$/.test(prev.nodeValue)) prev.nodeValue = prev.nodeValue.replace(/\s+$/, '');
      var chapter = sup.closest ? sup.closest('article.chapter') : null;
      var key = (chapter && chapter.id ? chapter.id : 'x') + '/' + a.textContent.trim();
      sup.parentNode.insertBefore(noteFor(a, key), sup.nextSibling);
      out.notes++;
    });

    /* Paged.js must not start on its own: pdf.py drives it. Once it has loaded, and before it lays anything out, the note
       handler below goes first in its list (noteFlow). */
    window.PagedConfig = window.PagedConfig || {};
    window.PagedConfig.auto = false;
    window.PagedConfig.before = function () {
      var P = window.Paged;
      if (!P || !P.Handler || !P.registeredHandlers || window.__cpNoteFlow) return;
      window.__cpNoteFlow = true;
      P.registeredHandlers.unshift(noteFlow(P.Handler));
    };
    return out;
  }

  /* The notes at the foot of each page, kept to what the page holds. Paged.js 0.4.3 has two habits that leave pages part
     empty: it moves every note in a run of text to the foot before it looks for the end of the page, and when it cuts the
     page short it drops the notes of the calls it cut but keeps their room; and it gives a source cited twice on one page
     two notes. This handler, first in Paged.js's list, mends both while the page is laid out:
     - renderNode: a note whose source already has a note on this page leaves the flow before Paged.js moves it (the call
       in the text keeps its number, and the next page gets its own note from the source, as before);
     - onOverflow: before the page is cut, the notes are made to match the calls that stay on it, the room at the foot is
       set to fit them, and the end of the page is looked for again, one call at a time, until the two agree; when the
       page then has room for more, Paged.js is told so and goes on filling it. */
  function noteFlow(Handler) {
    function noteBox(el) {
      var area = el && el.closest ? el.closest('.pagedjs_area') : null;
      if (!area) return null;
      var content = area.querySelector('.pagedjs_footnote_content');
      var inner = content && content.querySelector('.pagedjs_footnote_inner_content');
      return inner ? { area: area, content: content, inner: inner } : null;
    }
    function px(style, a, b) { return (parseFloat(style[a]) || 0) + (parseFloat(style[b]) || 0); }
    /* the room the notes take, as Paged.js counts it: the notes, and the box's margins, borders and padding */
    function fit(box, any) {
      var h = 0;
      if (any) {
        var s = window.getComputedStyle(box.content);
        h = box.inner.getBoundingClientRect().height + px(s, 'marginTop', 'marginBottom') +
          px(s, 'borderTopWidth', 'borderBottomWidth') + px(s, 'paddingTop', 'paddingBottom');
      }
      box.area.style.setProperty('--pagedjs-footnotes-height', Math.ceil(h) + 'px');
      box.content.classList.toggle('pagedjs_footnote_empty', !any);
    }

    return class CPNoteFlow extends Handler {
      renderNode(node) {
        if (!node || node.nodeType !== 1 || !node.dataset) return;
        var notes = node.dataset.note === 'footnote' ? [node] : node.querySelectorAll('[data-note="footnote"]');
        if (!notes.length) return;
        var box = noteBox(node), page = node.closest('.pagedjs_page_content');
        if (!box || !page) return;
        var right = page.getBoundingClientRect().right, seen = {};
        each('[data-note="footnote"]', box.inner, function (n) { seen[n.getAttribute('data-k')] = 1; });
        /* a repeat stops being a note (Paged.js then passes it by) and stays in the text unseen (print.css, .fn-dup) */
        Array.prototype.forEach.call(notes, function (n) {
          var k = n.getAttribute('data-k');
          if (!k || n.getBoundingClientRect().left >= right) return; // past the page: Paged.js leaves it for the next one
          if (seen[k]) { n.removeAttribute('data-note'); n.classList.add('fn-dup'); } else seen[k] = 1;
        });
      }

      onOverflow(overflow, rendered, bounds, layout) {
        if (!overflow || !rendered || !layout || typeof layout.findOverflow !== 'function') return;
        var box = noteBox(rendered);
        if (!box) return;
        var notes = Array.prototype.filter.call(box.inner.children, function (n) { return n.dataset && n.dataset.note === 'footnote'; });
        if (!notes.length) return;
        /* the calls in the text, in order, each with its note; a note carried from the page before has no call here and stays */
        var calls = [], carried = [];
        notes.forEach(function (n) {
          var c = rendered.querySelector('[data-footnote-call="' + n.dataset.ref + '"]');
          if (c) calls.push({ call: c, note: n }); else carried.push(n);
        });
        if (!calls.length) return;
        var was = { h: box.area.style.getPropertyValue('--pagedjs-footnotes-height'), clip: box.inner.style.height };
        var set = function (k) { // the carried notes and the notes of the first k calls, the room fitted to them
          notes.forEach(function (n) { if (n.parentNode) n.remove(); });
          carried.forEach(function (n) { box.inner.appendChild(n); });
          calls.slice(0, k).forEach(function (c) { box.inner.appendChild(c.note); });
          box.inner.style.height = '';
          fit(box, carried.length + k > 0);
        };
        var before = function (c, end) { return !end || end.comparePoint(c.call, 0) < 0; }; // the call stays on the page
        /* Every call before the end Paged.js found needs its note; so take those, then one more call at a time: with the
           notes of the first k calls, the page ends somewhere. If call k+1 still falls on the page, its note is needed too.
           If call k falls off, the page ends there, with the notes of the calls still on it (fewer notes, so the text
           before that end fits). Otherwise the notes and the end agree. */
        var count = function (end) { return calls.filter(function (c) { return before(c, end); }).length; };
        var k = count(overflow), end, answer = null;
        for (; k <= calls.length; k++) {
          set(k);
          end = layout.findOverflow(rendered, bounds);
          if (k < calls.length && before(calls[k], end)) continue;
          answer = { k: k === 0 || before(calls[k - 1], end) ? k : count(end), end: end };
          break;
        }
        /* an answer that would leave the page with no text falls back to Paged.js's own */
        var lead = answer && answer.end ? document.createRange() : null;
        if (lead) { lead.setStart(rendered, 0); lead.setEnd(answer.end.startContainer, answer.end.startOffset); }
        if (!answer || (lead && !lead.toString().trim() && !lead.cloneContents().querySelector('img, svg, table'))) {
          set(calls.length);
          box.area.style.setProperty('--pagedjs-footnotes-height', was.h);
          box.inner.style.height = was.clip;
          return;
        }
        set(answer.k);
        return answer.end || null; // null: with its notes right, the page has room for more, and Paged.js carries on
      }
    };
  }

  /* how full a laid-out page is, from 0 to 1: from the top of the page's area to the last line of text, image or rule
     on it, and the notes */
  function fill(page) {
    var area = page.querySelector('.pagedjs_area'), content = page.querySelector('.pagedjs_page_content');
    if (!area || !content) return 1;
    var a = area.getBoundingClientRect(), bottom = inkBottom(content, a.bottom);
    var notes = page.querySelector('.pagedjs_footnote_area'), nh = notes ? notes.getBoundingClientRect().height : 0;
    return a.height ? Math.min(1, (Math.max(bottom, a.top) - a.top + nh) / a.height) : 1;
  }
  /* the lowest line of text, image, rule or box on the page (no lower than limit); the page's own column is to the left
     of what Paged.js holds over for the next page */
  function inkBottom(content, limit) {
    var c = content.getBoundingClientRect(), bottom = -Infinity, r = document.createRange();
    var low = function (q) { if (q.height > 0 && q.left < c.right && q.bottom > bottom) bottom = Math.min(q.bottom, limit); };
    var hidden = function (n) { return n.closest('.sr-only, .fn'); }; // text kept for screen readers, and notes still in the text
    var walker = document.createTreeWalker(content, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) {
      if (!walker.currentNode.nodeValue.trim() || hidden(walker.currentNode.parentNode)) continue;
      r.selectNodeContents(walker.currentNode);
      Array.prototype.forEach.call(r.getClientRects(), low);
    }
    each('img, svg, hr, table, .stack-bar, .plate, .figure, .plain, .inshort, .cite', content, function (el) { if (!hidden(el)) low(el.getBoundingClientRect()); });
    return bottom;
  }

  /* Figures that left a gap: a figure (kept whole, with its title and source line) that opens a page, alone or under its
     heading, when the page before falls short. The text after it can fill that page, as text runs past a figure in a
     book: the answer is how many blocks to move the figure past, the paragraphs and lists that fit the gap with their
     notes and one more that can run on across the page's end, never past a heading, a table or another figure. pdf.py
     then lays the chapter out again with the figures moved (prepare({moves})). Figures carry no footnote marks, so the
     notes keep their order. The stage card moves the same way (cardsToText gives it an id at the head of the text),
     but only past paragraphs that fit the gap whole: it then heads the next page as a plate. Its own marks come after the
     paragraph's in reading order either way. */
  var NOTE_LINE = 15; // px: one more note at the foot, as print.css sets them
  function floats(pages, fills) {
    var out = [];
    var area = pages[0] && pages[0].querySelector('.pagedjs_area'), H = area ? area.getBoundingClientRect().height : 0;
    for (var i = 1; i < pages.length; i++) {
      if (!(fills[i - 1] < 0.97)) continue;
      var content = pages[i].querySelector('.pagedjs_page_content');
      var first = content && content.querySelector('.figure, p, li, h2, h3, h4, h5, table, .plate, .plain, .inshort, .rv-keep, .cp-sources');
      if (first && /^H[2-5]$/.test(first.tagName)) first = first.nextElementSibling;
      if (!first || !first.matches('.figure[id], .plate[id]') || first.hasAttribute('data-split-from')) continue; // a figure's first part keeps its id
      /* a figure moves when the page before falls short; the card moves whenever the opening paragraph fits above it */
      var whole = first.matches('.plate');
      if (!whole && !(fills[i - 1] < 0.8)) continue;
      var gap = (1 - fills[i - 1]) * H, used = 0, k = 0, seen = {};
      /* the card's paragraph moves whole, to the head of the text, where the text block's top margin stands above it in
         place of its own (a move that still does not fit comes back in finish() as failed) */
      if (whole && first.nextElementSibling) {
        used = Math.max(0, (parseFloat(window.getComputedStyle(first.parentNode).marginTop) || 0) -
          (parseFloat(window.getComputedStyle(first.nextElementSibling).marginTop) || 0));
      }
      each('.pagedjs_footnote_inner_content .fn', pages[i - 1], function (n) { seen[n.getAttribute('data-k')] = 1; });
      for (var s = first.nextElementSibling; s; s = s.nextElementSibling) {
        if (!/^(P|UL|OL|BLOCKQUOTE)$/.test(s.tagName)) break;
        var h = 0, keys = {}, st = window.getComputedStyle(s);
        each('[data-ref="' + s.getAttribute('data-ref') + '"]', document, function (part) {
          h += part.getBoundingClientRect().height;
          each('.fn', part, function (n) { var key = n.getAttribute('data-k'); if (key && !seen[key]) keys[key] = 1; });
        });
        h += (parseFloat(st.marginTop) || 0) + (parseFloat(st.marginBottom) || 0) + Object.keys(keys).length * NOTE_LINE;
        if (used + h <= gap) { used += h; k++; Object.keys(keys).forEach(function (key) { seen[key] = 1; }); continue; }
        if (!whole && gap - used > 4 * NOTE_LINE) k++; // room for a few lines: it starts here and runs on above the figure's page
        break;
      }
      if (k) out.push({ id: first.id, k: k, page: i + 1 });
    }
    return out;
  }

  /* Called once Paged.js has laid the pages out. noteFlow has already given each source one note a page; any repeat
     left is taken out here. The report names the pages that fall short (under two-thirds full, the last page aside), a
     heading left at the foot of a page, a figure or card split across two, and a chapter whose last sources stand on a
     page of their own (sources). It also marks each chapter's opening page and the book's colophon, which carry no
     running head (print.css .cp-opener, .cp-colophon); that changes no layout. */
  function finish() {
    var out = { pages: 0, notes: 0, repeats: 0, stray: 0, overflow: 0, short: [], stranded: [], split: [], overlap: [], crowded: [], lost: [], lostIn: [], sources: [], strandedIds: [] };
    var pages = document.querySelectorAll('.pagedjs_page'), fills = [], alone = !!document.querySelector('.pagedjs_page .pt-chapter');
    Array.prototype.forEach.call(pages, function (page, i) {
      out.pages++;
      /* the first block of text on the page: a page that opens on the colophon carries no running head either */
      var box = page.querySelector('.pagedjs_page_content');
      var lead = box && box.querySelector('p, li, h2, h3, h4, h5, table, .figure, .plate, summary, pre');
      if (box && box.querySelector('article.chapter:not([data-split-from])')) page.classList.add('cp-opener');
      if (lead && lead.closest('.site-footer')) page.classList.add('cp-colophon');
      var seen = {};
      each('.pagedjs_footnote_inner_content .fn', page, function (fn) {
        var k = fn.getAttribute('data-k') || '';
        if (seen[k]) { fn.remove(); out.repeats++; return; }
        seen[k] = 1; out.notes++;
      });
      var inner = page.querySelector('.pagedjs_footnote_inner_content');
      var content = page.querySelector('.pagedjs_footnote_content');
      /* a source cited again keeps its first number, so a page's notes can come out of order (4, 3, 8): they are put in
         order of their numbers, which a reader looks them up by. The same notes in another order take the same room. */
      if (inner) {
        var fns = Array.prototype.slice.call(inner.querySelectorAll(':scope > .fn'));
        var num = function (fn) { var n = fn.querySelector('.fn-n'); return n ? parseInt(n.textContent, 10) || 0 : 0; };
        if (!fns.some(function (fn) { return fn.hasAttribute('data-split-from'); })) {
          fns.sort(function (x, y) { return num(x) - num(y); }).forEach(function (fn) { inner.appendChild(fn); });
        }
      }
      if (inner && content && inner.scrollHeight - content.clientHeight > 2) out.overflow++;
      /* Paged.js copies the note's classes onto the call it inserts; a .fn left in the text
         that is not a call is a note it could not move, and print.css hides it */
      out.stray += page.querySelectorAll('.pagedjs_page_content .fn:not([data-footnote-call]):not(.fn-dup)').length;
      var f = fills[i] = fill(page);
      /* text or a figure that runs down into the notes (a block kept whole that is taller than its page's room) */
      if (box && inkBottom(box, Infinity) > box.getBoundingClientRect().bottom + 2) {
        out.overlap.push(i + 1);
        var art = page.querySelector('.plate') ? page.querySelector('.plate').closest('article.chapter') : null;
        var aid = art ? art.id || art.getAttribute('data-id') : '';
        if (aid && out.crowded.indexOf(aid) < 0) out.crowded.push(aid);
      }
      /* a chapter's last page may fall short: in the book, the page after it opens the next chapter or the colophon */
      var ends = i < pages.length - 1 && !alone && pages[i + 1].querySelector('article.chapter:not([data-split-from]), .site-footer:not([data-split-from])');
      if (i < pages.length - 1 && !ends && f < 0.67 && !page.querySelector('.print-title, .contents')) out.short.push((i + 1) + ':' + Math.round(f * 100) + '%');
      each('.plate[data-split-to], .figure[data-split-to], .cp-sources li[data-split-to]', page, function (el) {
        out.split.push((i + 1) + ':' + (el.className.split(' ')[0] || el.tagName));
      });
      /* text that Paged.js left beyond the page's column would never print: a block kept whole that Chrome broke anyway */
      /* and a heading that is the last thing seen on a page that is not the last */
      if (box) {
        var right = box.getBoundingClientRect().right, rr = document.createRange(), tw = document.createTreeWalker(box, NodeFilter.SHOW_TEXT), gone = 0, seenLast = null;
        while (tw.nextNode()) {
          var tn = tw.currentNode;
          if (!tn.nodeValue.trim() || tn.parentNode.closest('.sr-only, .fn')) continue;
          rr.selectNodeContents(tn);
          var qs = Array.prototype.filter.call(rr.getClientRects(), function (q) { return q.width > 0; });
          if (qs.some(function (q) { return q.left >= right - 1; })) gone++;
          if (qs.some(function (q) { return q.left < right - 1; })) seenLast = tn;
        }
        if (gone) {
          out.lost.push((i + 1) + ':' + gone);
          /* and its chapter, which pdf.py lays out again set closer: the lines then fall elsewhere on the page */
          var lc = box.querySelector('article.chapter'), lid = lc ? lc.id || lc.getAttribute('data-id') : '';
          if (lid && out.lostIn.indexOf(lid) < 0) out.lostIn.push(lid);
        }
        var head = seenLast && seenLast.parentNode.closest('h2, h3, h4, h5, .fig-title, .cp-sources-h');
        if (head && i < pages.length - 1) {
          out.stranded.push((i + 1) + ':' + head.textContent.trim().slice(0, 40));
          /* its id, so pdf.py can lay the chapter out again with that heading opening the next page (.cp-break) */
          var hid = head.id || head.getAttribute('data-id') || '';
          if (hid && out.strandedIds.indexOf(hid) < 0) out.strandedIds.push(hid);
        }
      }
      /* the last few entries of a chapter's source list alone on a page, under a fifth of it, or (a chapter printed alone)
         its citation alone on the last page: that chapter's list is set closer next time (prepare({sources})) */
      var list = lead && lead.closest('.cp-sources'), sid = '';
      if (list) {
        var area = page.querySelector('.pagedjs_area'), a = area.getBoundingClientRect(), low = -Infinity;
        each('.cp-sources li', box, function (li) { low = Math.max(low, li.getBoundingClientRect().bottom); });
        var art = list.closest('article.chapter');
        if (art && a.height && (low - a.top) / a.height < 0.2) sid = art.id || art.getAttribute('data-id') || '';
      } else if (alone && i === pages.length - 1 && i > 0 && lead && lead.closest('.site-footer') && pages[i - 1].querySelector('.cp-sources')) {
        var only = document.querySelector('.pagedjs_page article.chapter[id]');
        sid = only ? only.id : '';
      }
      if (sid && out.sources.indexOf(sid) < 0) out.sources.push(sid);
    });
    out.floats = floats(pages, fills);
    /* a card moved down past a paragraph when the paragraph did not fit the page before after all: the paragraph then opens
       the card's page above it. pdf.py lays the chapter out again with the card back where it was. A card in its own place,
       after the lead, has the lead before it by design */
    out.failed = [];
    each('.pagedjs_page_content .plate[id^="card-"][data-cp-moved]', document, function (pl) {
      var prev = pl.previousElementSibling, pg = pl.closest('.pagedjs_page');
      if (!prev || pl.hasAttribute('data-split-from') || !pg || pg.classList.contains('cp-opener')) return;
      if (!prev.hasAttribute('data-split-from') && out.failed.indexOf(pl.id) < 0) out.failed.push(pl.id);
    });
    /* a card (kept whole) that opens a page when the page before falls short: its chapter, for a closer setting, unless the
       opening paragraph can move up to fill that page (floats, above) */
    out.tight = [];
    var moving = {};
    out.floats.forEach(function (f) { moving[f.id] = 1; });
    for (var i = 1; i < pages.length; i++) {
      var first = pages[i].querySelector('.pagedjs_page_content .plate, .pagedjs_page_content p, .pagedjs_page_content li, .pagedjs_page_content h2'); // a section's heading (h3 until 29 Oct 2026)
      var ch = first && first.matches('.plate') && !first.hasAttribute('data-split-from') && !moving[first.id] && fills[i - 1] < 0.8 ? first.closest('article.chapter') : null;
      var cid = ch ? ch.id || ch.getAttribute('data-id') : ''; // Paged.js moves the id of a split element's later parts to data-id
      if (cid && out.tight.indexOf(cid) < 0) out.tight.push(cid);
    }
    /* the room left short on every page but the last, in pages: pdf.py keeps the layout with the least */
    out.gap = Math.round(fills.slice(0, -1).reduce(function (a, f) { return a + (1 - f); }, 0) * 100) / 100;
    return out;
  }

  window.CP_PRINT = { prepare: prepare, fontsReady: fontsReady, finish: finish, stills: stills };
})();

} catch (e) { console.warn('module print.js failed', e); }

/* module: summary-a.js */
try {
/* summary-a: the atlas on the Suppliers page (and the map-first summary at #/summary-a).
 * The plate is rendered whole by build/modules/summary-a.js; this file only
 * switches which country is chosen: its buttons, its stops and strip cards,
 * and its panel beside the map (which carries the country's role line). Everything is a real button, so keyboard and screen
 * readers get the same page. */
(function () {
  var CP = window.CP;
  if (!CP) return;
  var $ = CP.$, $$ = CP.$$;
  var reduced = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var hoverable = !window.matchMedia || matchMedia('(hover: hover)').matches;
  var root = null, map = null, bound = false;

  // a panel taller than the plate scrolls inside it; the fade at its foot stays until the reader reaches the end
  function more(panel) {
    if (!panel || !panel.parentNode) return;
    panel.parentNode.setAttribute('data-more', panel.scrollHeight - panel.clientHeight - panel.scrollTop > 6 ? '1' : '0');
  }

  // no country chosen: every chip, marker and stop is off, and the neutral panel says how to pick one
  function clearCountry() {
    if (map) map.removeAttribute('data-cc');
    var at = $('.atlas', root); if (at) at.removeAttribute('data-cc'); // the strip under the map reads the choice from the plate
    $$('.sa-marker, .sa-chip, .sa-role', root).forEach(function (b) { b.setAttribute('aria-pressed', 'false'); });
    $$('.sa-town, .sa-stop, .sa-stopcard', root).forEach(function (el) { el.classList.remove('is-on'); });
    $$('.sa-panel', root).forEach(function (p) { p.hidden = p.getAttribute('data-cc') !== 'none'; });
    more($('.sa-panel[data-cc="none"]', root));
    if (CP.Suppliers && CP.Suppliers.light) CP.Suppliers.light('');
  }
  // a chip or marker that was already chosen when it was pressed clears the choice; any other selects its country
  var wasOn = null;
  function toggleCountry(b, fromMap) {
    var on = wasOn === null ? b.getAttribute('aria-pressed') === 'true' : wasOn;
    wasOn = null;
    if (on) clearCountry(); else selectCountry(b.getAttribute('data-cc'), fromMap);
  }

  function selectCountry(cc, fromMap) {
    if (!cc || !$('.sa-panel[data-cc="' + cc + '"]', root)) return;
    if (map) map.setAttribute('data-cc', cc);
    var at = $('.atlas', root); if (at) at.setAttribute('data-cc', cc);
    $$('.sa-marker, .sa-chip, .sa-role', root).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-cc') === cc ? 'true' : 'false');
    });
    $$('.sa-town', root).forEach(function (t) {
      t.classList.toggle('is-on', t.getAttribute('data-cc') === cc);
    });
    // the route answers: the chosen country's stops stay dark and carry their towns, the others turn gray, and so do the strip's cards
    $$('.sa-stop, .sa-stopcard', root).forEach(function (el) {
      el.classList.toggle('is-on', el.getAttribute('data-cc') === cc);
    });
    $$('.sa-panel', root).forEach(function (p) { p.hidden = p.getAttribute('data-cc') !== cc; });
    var panel = $('.sa-panel[data-cc="' + cc + '"]', root);
    if (panel) { panel.scrollTop = 0; more(panel); }
    // the ribbons under the map follow the same country
    if (CP.Suppliers && CP.Suppliers.light) CP.Suppliers.light(cc);
    if (window.innerWidth < 900) {
      var chip = $('.sa-role[data-cc="' + cc + '"]', root); // the chip row scrolls sideways on a phone: keep the chosen chip in view
      if (chip && chip.scrollIntoView) chip.scrollIntoView({ block: 'nearest', inline: 'nearest' });
      // on phones the panel is under the map, so bring it into view after a tap
      if (fromMap && panel) {
        var top = panel.getBoundingClientRect().top;
        if (top > window.innerHeight - 120) panel.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'nearest' });
      }
    }
  }

  function selectStage(id) {
    if (!id || !$('.sa-stage-detail[data-id="' + id + '"]', root)) return;
    $$('.sa-tile', root).forEach(function (b) {
      b.setAttribute('aria-pressed', b.getAttribute('data-id') === id ? 'true' : 'false');
    });
    $$('.sa-stage-detail', root).forEach(function (d) { d.hidden = d.getAttribute('data-id') !== id; });
  }

  function bind() {
    if (bound) return;
    root = $('.view:not([hidden]) .sa') || $('.sa');
    if (!root) return;
    map = $('.sa-map', root);
    bound = true;

    // read a chip's or marker's state as the press begins, before the focus handler below can select it
    root.addEventListener('pointerdown', function (e) {
      var b = e.target.closest ? e.target.closest('.sa-marker, .sa-chip, .sa-role') : null;
      wasOn = b ? b.getAttribute('aria-pressed') === 'true' : null;
    });
    root.addEventListener('click', function (e) {
      var marker = e.target.closest ? e.target.closest('.sa-marker, .sa-town') : null;
      if (marker) {
        if (marker.getAttribute('data-dead')) return;
        if (marker.classList.contains('sa-marker')) toggleCountry(marker, true); else selectCountry(marker.getAttribute('data-cc'), true);
        return;
      }
      var chip = e.target.closest ? e.target.closest('.sa-chip, .sa-role') : null;
      if (chip) { toggleCountry(chip, false); return; }
      // a stop on the map or in the strip opens its country's panel here; the panel's rows lead to the chapters
      var stop = e.target.closest ? e.target.closest('.sa-stop, .sa-stopcard') : null;
      if (stop && stop.getAttribute('data-cc')) { e.preventDefault(); selectCountry(stop.getAttribute('data-cc'), true); return; }
      var tile = e.target.closest ? e.target.closest('.sa-tile') : null;
      if (tile) selectStage(tile.getAttribute('data-id'));
    });

    // stage tiles read on hover and on keyboard focus as well as on tap
    $$('.sa-tile', root).forEach(function (b) {
      b.addEventListener('focus', function () { selectStage(b.getAttribute('data-id')); });
      if (hoverable) b.addEventListener('mouseenter', function () { selectStage(b.getAttribute('data-id')); });
    });
    if (hoverable) {
      $$('.sa-marker', root).forEach(function (b) {
        b.addEventListener('focus', function () { selectCountry(b.getAttribute('data-cc'), false); });
      });
    }

    // the panel's inner scroll: the fade at its foot goes once the end is in view
    root.addEventListener('scroll', function (e) { if (e.target.classList && e.target.classList.contains('sa-panel')) more(e.target); }, true);
    window.addEventListener('resize', function () { more($('.sa-panel:not([hidden])', root)); });

    // the route's stops: a card on hover or focus with the stage, its town, who leads it and, for a chokepoint, the word
    // it stays while the pointer crosses onto it, and Escape closes it (WCAG 1.4.13; accessibility #10)
    var tip = null, tipT = null;
    var showStop = function (a) {
      clearTimeout(tipT);
      if (!tip) {
        tip = document.createElement('div'); tip.className = 'sa-stop-tip'; tip.setAttribute('role', 'tooltip'); tip.hidden = true; document.body.appendChild(tip);
        tip.addEventListener('mouseenter', function () { clearTimeout(tipT); });
        tip.addEventListener('mouseleave', function () { hideStop(); });
      }
      var d = a.dataset;
      tip.innerHTML = '<b>' + a.querySelector('span').textContent + ' · ' + d.title + '</b><span>' + d.town + (d.lead ? ' · ' + d.lead : '') + '</span>' + (d.cpk ? '<span class="sa-stop-tip-s"><span class="cpk"><i aria-hidden="true"></i>Chokepoint</span></span>' : '');
      tip.hidden = false;
      var r = a.getBoundingClientRect(), w = tip.offsetWidth, h = tip.offsetHeight;
      var left = Math.max(8, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 8)), top = r.top - h - 10;
      if (top < 8) top = r.bottom + 10;
      tip.style.left = Math.round(left) + 'px'; tip.style.top = Math.round(top + window.scrollY) + 'px';
      $$('.sa-stopcard', root).forEach(function (c) { c.classList.toggle('is-hot', c.getAttribute('href') === a.getAttribute('href')); });
    };
    var hideStop = function () { clearTimeout(tipT); if (tip) tip.hidden = true; $$('.sa-stopcard.is-hot', root).forEach(function (c) { c.classList.remove('is-hot'); }); };
    root.addEventListener('mouseover', function (e) { var a = e.target.closest ? e.target.closest('.sa-stop') : null; if (a) showStop(a); });
    root.addEventListener('mouseout', function (e) { if (e.target.closest && e.target.closest('.sa-stop')) { clearTimeout(tipT); tipT = setTimeout(hideStop, 260); } });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && tip && !tip.hidden) hideStop(); });
    root.addEventListener('focusin', function (e) { var a = e.target.closest ? e.target.closest('.sa-stop') : null; if (a) showStop(a); else hideStop(); });
    window.addEventListener('scroll', function () { hideStop(); }, { passive: true });

    // the panel opens on the country the build marked, if any; make the chips, the stops, the strip and the ribbons agree
    var open = $('.sa-panel:not([hidden])', root), cc0 = open && open.getAttribute('data-cc');
    if (cc0 && cc0 !== 'none') selectCountry(cc0, false); else clearCountry();
  }

  // #/suppliers?country=JP opens the Suppliers page with that country chosen on the plate (the Index's country cards link here)
  function fromHash() {
    var m = (location.hash || '').match(/[?&]country=([A-Za-z]{2})\b/);
    if (!m) return;
    bind(); if (!root) return;
    var cc = m[1].toUpperCase();
    if (!$('.sa-panel[data-cc="' + cc + '"]', root)) return;
    selectCountry(cc, false);
    // the router resets the scroll after activation; after that, bring the plate in if it is off screen, or the panel on a phone, where it sits under the map
    setTimeout(function () {
      var narrow = window.innerWidth < 900, target = narrow ? $('.sa-panel[data-cc="' + cc + '"]', root) : $('.atlas', root);
      if (!target) return;
      var top = target.getBoundingClientRect().top;
      if (narrow || top < 0 || top > window.innerHeight * 0.6) target.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' });
    }, 80);
  }

  CP.SummaryA = { selectCountry: selectCountry, clearCountry: clearCountry, fromHash: fromHash };
  CP.register('summary-a', { stage: false, activate: bind });
  CP.register('suppliers', { stage: false, activate: function () { bind(); fromHash(); } });
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', bind); else bind();
})();

} catch (e) { console.warn('module summary-a.js failed', e); }

/* module: supshares.js */
try {
/* The Suppliers ribbons, by share (build/modules/supplier-shares.js writes the section and its data; the owner's approved
   mockup 6 of 29 Oct 2026, third round). Which countries hold each of the matrix's twenty segments, from
   data/chokepoint-matrix.json.

   600 px and wider: a ribbon drawing. Countries on the left, the segments on the right in chain order. Each segment is one
   whole, drawn at one height, and where a ribbon meets a segment its width is that country's share. At the country end every
   ribbon narrows to a point, so no country is drawn with a size and no sum of shares is ever drawn. The countries are evenly
   spaced and ordered to cross as little as possible (ORDER). Each segment's slices are stacked largest first, with the two
   catch-all columns last (row.order). The firms show in the box that hovering or focusing a segment opens, so the column
   of names stays clean (owner, 29 Oct 2026). Narrower than 600 px, where nothing hovers: one row per segment, the name, a
   full-width strip of its shares and its firms.

   Gray throughout until the reader follows a country: its ribbons or slices turn wine, its share is printed at every segment
   it reaches, its firms (on a phone) go to ink and the Table sets its shares in bold. Hovering or focusing a segment prints
   each country's share at the left. Segments with no country split show only their name (and, on a phone, their firms). Every share is printed as the
   matrix writes it (row.sharesT). Year and measure appear only where a row is not 2025 revenue. The route's chosen country
   (src/modules/summary-a.js, through Suppliers.light) follows its column, where it has one. */
(function () {
  'use strict';
  var D = document, sec = D.getElementById('sup-pipe'), data = D.getElementById('sup-shares-data');
  if (!sec || !data || !sec.classList.contains('ss')) return;
  var ROWS; try { ROWS = JSON.parse(data.textContent); } catch (e) { return; }
  var COLS = ['US', 'JP', 'CN', 'TW', 'KR', 'NL', 'DE', 'GB', 'IL', 'EU-other', 'Other'];
  var NAME = { US: 'United States', JP: 'Japan', CN: 'China', TW: 'Taiwan', KR: 'South Korea', NL: 'Netherlands', DE: 'Germany', GB: 'United Kingdom', IL: 'Israel', 'EU-other': 'Other EU', Other: 'Other' };
  var OWN = { US: 'The United States’', JP: 'Japan’s', CN: 'China’s', TW: 'Taiwan’s', KR: 'South Korea’s', NL: 'The Netherlands’', DE: 'Germany’s', GB: 'The United Kingdom’s', IL: 'Israel’s', 'EU-other': 'Other EU countries’', Other: 'Other countries’' };
  // the phone strip's labels: a country's code, and UK for the United Kingdom, as readers know it (owner, 29 Oct 2026)
  var CODE = { US: 'US', JP: 'JP', CN: 'CN', TW: 'TW', KR: 'KR', NL: 'NL', DE: 'DE', GB: 'UK', IL: 'IL', 'EU-other': 'Other EU', Other: 'Other' };
  var cname = function (cc) { return window.CP && CP.cname ? CP.cname(cc) : cc; };
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var share = function (r, c) { return r.sharesT[c] + '%'; }; // as the matrix writes it: 6.0 stays 6.0
  var lower = function (s) { return /^[A-Z][a-z]/.test(s) ? s.charAt(0).toLowerCase() + s.slice(1) : s; };
  var capacity = function (r) { return /site location/.test(r.metric || ''); };
  // the mark after a segment's name, only where the row is not 2025 revenue (the key says so once)
  var mark = function (r) { return r.shares ? [capacity(r) ? 'capacity' : '', r.year !== 2025 ? String(r.year) : ''].filter(Boolean).join(', ') : ''; };
  var whenT = function (r) { return (capacity(r) ? 'Share of plant capacity, by plant location' : r.metric) + ', ' + r.year + (/estimate|derived/.test(r.basis || '') ? ', ' + r.basisT : ''); };
  var srcT = function (r) { return r.srcShort + (r.via ? ' (' + r.via + ')' : ''); };
  var sharesT = function (r) { return r.order.map(function (c) { return NAME[c] + ' ' + share(r, c); }).join(', '); };
  var state = { lit: '', W: 0, phone: false, room: 0, font: '', hotSeg: -1, rib: null, geo: null };
  var host = sec.querySelector('.ss-draw'), tip = sec.querySelector('.ss-tip'), chipsEl = sec.querySelector('.ss-chips'), tableBox = sec.querySelector('.ss-tablebox'), plot = sec.querySelector('.ss-plot'), ctx;
  var paper = window.matchMedia ? matchMedia('print') : { matches: false };

  /* ---- the countries' order down the left: the one with the least crossing, each crossing weighted by the two ribbons'
     shares. Where a ribbon meets its segment does not depend on the order, so the cost of putting a above b is fixed and an
     exact search over the 2^11 subsets is quick. */
  var ORDER = (function () {
    var at = {}; // a ribbon's middle where it meets its segment, in share points down the right-hand column
    ROWS.forEach(function (r, i) { var y = i * 113; (r.order || []).forEach(function (c) { var v = r.shares[c]; at[c + i] = y + v / 2; y += v; }); });
    var rib = {}; COLS.forEach(function (c) { rib[c] = []; });
    ROWS.forEach(function (r, i) { (r.order || []).forEach(function (c) { rib[c].push([at[c + i], r.shares[c]]); }); });
    var n = COLS.length, cost = [];
    for (var a = 0; a < n; a++) {
      cost.push([]);
      for (var b = 0; b < n; b++) { var s = 0; rib[COLS[a]].forEach(function (p) { rib[COLS[b]].forEach(function (q) { if (p[0] > q[0]) s += p[1] * q[1]; }); }); cost[a].push(s); }
    }
    var full = (1 << n) - 1, best = [], from = [];
    for (var z = 0; z <= full; z++) { best.push(Infinity); from.push(-1); }
    best[0] = 0;
    for (var m = 0; m < full; m++) {
      if (best[m] === Infinity) continue;
      for (var k = 0; k < n; k++) {
        if (m & (1 << k)) continue;
        var add = 0;
        for (var j = 0; j < n; j++) if (m & (1 << j)) add += cost[j][k]; // j above k
        var m2 = m | (1 << k); if (best[m] + add < best[m2]) { best[m2] = best[m] + add; from[m2] = k; }
      }
    }
    var out = [], mm = full; while (mm) { var k2 = from[mm]; out.unshift(COLS[k2]); mm &= ~(1 << k2); }
    return out;
  })();

  /* ---- the firms under a segment on a phone: the followed country's first, then the segment's own order, at most three */
  function width(s, font) { if (!ctx) ctx = D.createElement('canvas').getContext('2d'); ctx.font = font || state.font; return ctx.measureText(s).width; }
  function lineFirms(r) {
    var lit = state.lit, list = r.firms;
    if (lit) list = list.filter(function (f) { return f.col === lit; }).concat(list.filter(function (f) { return f.col !== lit; }));
    var out = [], w = 0, sep = width(' · ');
    for (var k = 0; k < list.length && out.length < 3; k++) {
      var fw = width(list[k].s) + (out.length ? sep : 0);
      if (out.length && w + fw > state.room) break;
      out.push(list[k]); w += fw;
    }
    return out;
  }
  function namesHTML(r, tag) {
    return lineFirms(r).map(function (f, k) {
      return (k ? '<' + tag + ' class="ss-fsep"> · </' + tag + '>' : '') + '<' + tag + ' class="ss-fn' + (state.lit ? (f.col === state.lit ? ' on' : ' off') : '') + '">' + esc(f.s) + '</' + tag + '>';
    }).join('');
  }
  function aria(r) {
    var f = r.firms.slice(0, 3).map(function (x) { return x.s; }).join(', ');
    return r.name + '. ' + (r.shares ? sharesT(r) + '. ' : '') + (f ? 'Firms: ' + f + '. ' : '') + (r.shares ? whenT(r) + ', ' + srcT(r) + '.' : '');
  }

  function draw() {
    var W = Math.round(host.clientWidth); if (!W) return;
    state.W = W; state.phone = W < 600;
    clearHot();
    if (state.phone) drawRows(); else drawRibbons(W);
    paintLit();
  }

  /* ---- 600 px and wider: the ribbons ---- */
  function drawRibbons(W) {
    var ui = getComputedStyle(D.documentElement).getPropertyValue('--font-ui').trim() || 'sans-serif';
    var n = ROWS.length, segH = 30, gR = 4, padT = 10, inner = n * segH + (n - 1) * gR, H = inner + padT * 2, u = segH / 100;
    var fsL = W < 1000 ? 12.5 : 13.5, fsR = 12.5;
    var labW = Math.max.apply(null, COLS.map(function (c) { return width(NAME[c], '500 ' + fsL + 'px ' + ui); }));
    var x0 = Math.ceil(labW) + 18, x1 = W - 300, wR = 10, xl = x1 + wR + 8;
    state.font = '400 12px ' + ui; state.room = W - xl - 4;
    // the country ends: a point each, evenly spaced
    var step = inner / ORDER.length, left = {};
    ORDER.forEach(function (c, k) { left[c] = { x: x0 + 4, mid: padT + (k + 0.5) * step }; });
    // the right ends: each segment's slices stacked in its own order, largest first
    var ends = [];
    ROWS.forEach(function (r, i) {
      var y = padT + i * (segH + gR); ends.push({});
      (r.order || []).forEach(function (c) { var v = r.shares[c] * u; ends[i][c] = [y, y + v]; y += v; });
    });
    // a ribbon: from its country's point to its slice of the segment
    var ribs = '', xa = x0 + 4, mx = (xa + x1) / 2;
    ORDER.forEach(function (c) {
      var a = left[c].mid.toFixed(2);
      ROWS.forEach(function (r, i) {
        var b = ends[i][c]; if (!b) return;
        ribs += '<path class="sup-band sup-rib" data-c="' + c + '" data-i="' + i + '" d="M' + xa + ',' + a +
          ' C' + mx.toFixed(1) + ',' + a + ' ' + mx.toFixed(1) + ',' + b[0].toFixed(2) + ' ' + x1 + ',' + b[0].toFixed(2) +
          ' L' + x1 + ',' + b[1].toFixed(2) + ' C' + mx.toFixed(1) + ',' + b[1].toFixed(2) + ' ' + mx.toFixed(1) + ',' + a + ' ' + xa + ',' + a + 'Z"></path>';
      });
    });
    var nodesL = '', labL = '';
    ORDER.forEach(function (c) {
      var L = left[c];
      nodesL += '<circle class="sup-cnode" cx="' + L.x + '" cy="' + L.mid.toFixed(1) + '" r="3.5"></circle>';
      labL += '<text class="sup-clab ss-clab" data-c="' + c + '" x="' + (x0 - 8) + '" y="' + (L.mid + 4.5).toFixed(1) + '" font-size="' + fsL + '">' + esc(NAME[c]) + '</text>';
    });
    var nodesR = '', labR = '', hits = '';
    ROWS.forEach(function (r, i) {
      var y = padT + i * (segH + gR), m = mark(r);
      if (r.shares) nodesR += '<rect class="sup-snode" x="' + x1 + '" y="' + y.toFixed(1) + '" width="' + wR + '" height="' + segH + '"></rect>';
      labR += '<g class="sup-lab" data-i="' + i + '"><text class="sup-lab-t" x="' + xl + '" y="' + (y + segH / 2 + 4.5).toFixed(1) + '" font-size="' + fsR + '">' + esc(r.name) +
        (m ? '<tspan class="ss-mk"> · ' + esc(m) + '</tspan>' : '') + '</text></g>';
      hits += '<rect class="sup-hit ss-hit" data-i="' + i + '" x="' + (x1 - 4) + '" y="' + y.toFixed(1) + '" width="' + (W - x1 + 4) + '" height="' + segH + '" tabindex="0" role="button" aria-describedby="sup-ss-hint" aria-label="' + esc(aria(r)) + '"></rect>';
    });
    state.geo = { left: left, ends: ends, x1: x1 };
    host.innerHTML = '<svg class="sup-pipe-svg ss-svg" width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '" role="group" aria-label="Countries to segments. Where a ribbon meets a segment, its width is that country’s share.">' +
      '<g class="sup-flow">' + ribs + nodesL + nodesR + '<g class="sup-labels">' + labR + '</g></g><g pointer-events="none">' + labL + '<g class="ss-endv"></g><g class="ss-hotv"></g></g><g class="ss-hits">' + hits + '</g></svg>';
    wire(host.querySelector('svg'));
  }
  // the followed country's share at every segment it reaches
  function paintEnds() {
    var g = host.querySelector('.ss-endv'); if (!g) return;
    var c = state.lit, G = state.geo;
    g.innerHTML = c ? ROWS.map(function (r, i) { var e = G.ends[i][c]; return e ? '<text class="ss-v ss-v-lit" x="' + (G.x1 - 6) + '" y="' + ((e[0] + e[1]) / 2 + 4).toFixed(1) + '" text-anchor="end">' + share(r, c) + '</text>' : ''; }).join('') : '';
  }
  // a segment hovered or focused: each country's share beside it at the left
  function paintHot() {
    var g = host.querySelector('.ss-hotv'); if (!g) return;
    var i = state.hotSeg, G = state.geo, r = ROWS[i];
    g.innerHTML = i >= 0 && r.shares ? r.order.map(function (c) { var L = G.left[c]; return '<text class="ss-v" x="' + (L.x + 9) + '" y="' + (L.mid + 4).toFixed(1) + '">' + share(r, c) + '</text>'; }).join('') : '';
  }

  /* ---- the drawing's tips, by pointer, touch and keyboard ---- */
  function wire(svg) {
    svg.addEventListener('mouseover', function (e) { pick(e, false); });
    svg.addEventListener('click', function (e) { if (!pick(e, true)) clearHot(); });
    svg.addEventListener('mouseleave', function () { setTimeout(function () { if (!tip.matches(':hover') && !svg.contains(D.activeElement)) clearHot(); }, 240); });
    svg.addEventListener('focusin', function (e) { var h = e.target.closest('.ss-hit'); if (h) showSeg(+h.getAttribute('data-i'), h); });
    svg.addEventListener('focusout', function (e) { if (!svg.contains(e.relatedTarget)) clearHot(); });
    svg.addEventListener('keydown', function (e) {
      var h = e.target.closest('.ss-hit'); if (!h) return;
      var i = +h.getAttribute('data-i'), r = ROWS[i], k = e.key;
      if (k === 'ArrowRight' || k === 'ArrowLeft') {
        if (!r.shares) return;
        e.preventDefault();
        var at = state.rib && state.rib.i === i ? r.order.indexOf(state.rib.c) : -1, len = r.order.length;
        at = k === 'ArrowRight' ? (at + 1) % len : (at <= 0 ? len - 1 : at - 1);
        showRib(r.order[at], i, null);
      } else if (k === 'ArrowDown' || k === 'ArrowUp') {
        var t = svg.querySelector('.ss-hit[data-i="' + (i + (k === 'ArrowDown' ? 1 : -1)) + '"]');
        if (t) { e.preventDefault(); t.focus(); }
      } else if (k === 'Enter' || k === ' ') { e.preventDefault(); showSeg(i, h); }
    });
  }
  function pick(e, tap) {
    var rib = e.target.closest('.sup-rib'), h = e.target.closest('.ss-hit');
    if (rib) { showRib(rib.getAttribute('data-c'), +rib.getAttribute('data-i'), e); return true; }
    if (h) { if (tap || state.hotSeg !== +h.getAttribute('data-i') || state.rib) showSeg(+h.getAttribute('data-i'), h); return true; }
    return false;
  }
  function hot(fn) {
    var svg = host.querySelector('svg'); if (!svg) return;
    svg.setAttribute('data-hot', fn ? '1' : '0');
    [].forEach.call(svg.querySelectorAll('.sup-rib'), function (p) { if (fn && fn(p)) p.setAttribute('data-hot', '1'); else p.removeAttribute('data-hot'); });
  }
  function showSeg(i, anchor) {
    var r = ROWS[i]; state.hotSeg = i; state.rib = null;
    hot(function (p) { return +p.getAttribute('data-i') === i; }); paintHot();
    // the segment's firms, now only here on a wide screen (owner, 29 Oct 2026): the followed country's first, at most five
    var lit = state.lit, list = lit ? r.firms.filter(function (x) { return x.col === lit; }).concat(r.firms.filter(function (x) { return x.col !== lit; })) : r.firms;
    var f = list.slice(0, 5).map(function (x) { return esc(x.s); }).join(', ') + (list.length > 5 ? ', and ' + (list.length - 5) + ' more' : '');
    var fl = f ? '<span class="ss-tip-firms"><span class="k">Firms on the list</span>' + f + '</span>' : '';
    tip.innerHTML = '<b>' + esc(r.name) + '</b>' + (r.shares ? '<span class="sup-tip-n">' + esc(whenT(r)) + '</span>' + fl + srcHTML(r) : fl);
    // in the label column, under the segment (over it near the foot), so it hides neither the segment's ribbons nor the
    // shares printed at the left
    var m = plot.getBoundingClientRect(), b = anchor.getBoundingClientRect();
    tip.style.maxWidth = Math.round(b.width) + 'px'; tip.hidden = false;
    var top = b.bottom - m.top + 6;
    if (top + tip.offsetHeight > m.height) top = b.top - m.top - tip.offsetHeight - 6;
    tip.style.left = Math.round(Math.min(b.left - m.left, m.width - tip.offsetWidth)) + 'px'; tip.style.top = Math.round(top) + 'px';
  }
  function showRib(c, i, ev) {
    var r = ROWS[i]; state.hotSeg = -1; state.rib = { c: c, i: i };
    var svg = host.querySelector('svg'), el = svg.querySelector('.sup-rib[data-c="' + c + '"][data-i="' + i + '"]');
    hot(function (p) { return p === el; }); paintHot();
    var firms = r.firms.filter(function (f) { return f.col === c; }).map(function (f) { return esc(f.s) + (c === 'Other' || c === 'EU-other' ? ' (' + esc(cname(f.cc)) + ')' : ''); });
    tip.innerHTML = '<b>' + esc(OWN[c]) + ' share of ' + esc(lower(r.name)) + '</b><span class="sup-tip-n">' + esc(whenT(r)) + '</span>' +
      '<span class="ss-tip-big">' + share(r, c) + '</span>' +
      (firms.length ? '<span class="ss-tip-firms"><span class="k">' + (capacity(r) ? 'Firms on the list based here' : 'Firms on the list') + '</span>' + firms.join(', ') + '</span>' : '') + srcHTML(r);
    if (ev) place(ev, el);
    else { var G = state.geo, e = G.ends[i][c], b = svg.getBoundingClientRect(); place({ clientX: b.left + G.x1 - 70, clientY: b.top + (e[0] + e[1]) / 2 }, el); }
  }
  function clearHot() {
    state.hotSeg = -1; state.rib = null;
    if (tip) tip.hidden = true;
    if (host) { hot(null); paintHot(); }
  }
  function place(ev, anchor) {
    var m = plot.getBoundingClientRect(), r = anchor.getBoundingClientRect();
    tip.style.maxWidth = ''; tip.hidden = false;
    var cx = ev && ev.clientX != null ? ev.clientX : (r.left + r.right) / 2, cy = ev && ev.clientY != null ? ev.clientY : r.top;
    var left = Math.max(0, Math.min(cx - m.left - tip.offsetWidth / 2, m.width - tip.offsetWidth)), top = cy - m.top - tip.offsetHeight - 14;
    if (top < 0) top = cy - m.top + 18;
    tip.style.left = Math.round(left) + 'px'; tip.style.top = Math.round(top) + 'px';
  }
  function srcHTML(r) {
    var lead = r.basis === 'estimate' ? 'Built on ' : r.basis === 'derived' ? 'Calculated in-house from ' : 'Source: '; // the site's own work never reads as the source's figure
    return '<span class="ss-tip-src">' + lead + '<a href="' + esc(r.src) + '" target="_blank" rel="noopener">' + esc(r.srcTitle) + '</a>' + (r.via ? ', with ' + esc(r.via) + ' data' : '') + '.</span>';
  }

  /* ---- narrower than 600 px: one row per segment, its shares as a full-width strip ---- */
  function drawRows() {
    var ui = getComputedStyle(D.documentElement).getPropertyValue('--font-ui').trim() || 'sans-serif';
    var sw = Math.round(host.clientWidth), f = '600 11.5px ' + ui;
    state.font = '400 11.5px ' + ui; state.room = Infinity; state.geo = null;
    host.innerHTML = '<ol class="ss-rows">' + ROWS.map(function (r, i) {
      var m = mark(r), strip = '', rest = [];
      if (r.shares) {
        strip = '<div class="ss-strip" aria-hidden="true">' + r.order.map(function (c) {
          var v = r.shares[c], t = CODE[c] + ' ' + share(r, c), fits = width(t, f) + 10 <= sw * v / 100;
          if (!fits) rest.push(c);
          return '<span class="ss-sl" data-c="' + c + '" style="width:' + v + '%">' + (fits ? '<b>' + esc(t) + '</b>' : '') + '</span>';
        }).join('') + '</div>';
      }
      return '<li class="ss-row"><p class="ss-row-h">' + esc(r.name) + (m ? ' <span class="ss-mk">· ' + esc(m) + '</span>' : '') + '</p>' + strip +
        (r.shares ? '<p class="ss-sr sr-only">' + esc(sharesT(r)) + '</p>' : '') +
        (rest.length ? '<p class="ss-rest" aria-hidden="true">' + rest.map(function (c) { return '<span data-c="' + c + '">' + esc(NAME[c]) + ' ' + share(r, c) + '</span>'; }).join(' · ') + '</p>' : '') +
        '<p class="ss-row-f" data-i="' + i + '"></p></li>';
    }).join('') + '</ol>';
  }

  /* ---- the country followed: its ribbons or slices in wine, its shares printed, its firms in ink, its Table shares bold ---- */
  function paintLit() {
    var c = state.lit;
    sec.setAttribute('data-lit', c ? '1' : '0');
    [].forEach.call(sec.querySelectorAll('.sup-rib, .ss-sl, .ss-rest span, .ss-tc'), function (p) { if (c && p.getAttribute('data-c') === c) p.setAttribute('data-lit', '1'); else p.removeAttribute('data-lit'); });
    [].forEach.call(sec.querySelectorAll('.ss-clab'), function (t) { t.classList.toggle('on', t.getAttribute('data-c') === c); });
    [].forEach.call(sec.querySelectorAll('.ss-row-f'), function (t) { t.innerHTML = namesHTML(ROWS[+t.getAttribute('data-i')], 'span'); });
    [].forEach.call(chipsEl.querySelectorAll('.sup-chip'), function (b) { b.setAttribute('aria-pressed', b.getAttribute('data-c') === c ? 'true' : 'false'); });
    if (state.geo) paintEnds();
  }
  function follow(c) { state.lit = c && COLS.indexOf(c) >= 0 ? c : ''; paintLit(); }

  chipsEl.addEventListener('click', function (e) { var b = e.target.closest('.sup-chip'); if (!b) return; var c = b.getAttribute('data-c'); follow(state.lit === c ? '' : c); });
  var tb = sec.querySelector('.ss-tab');
  tb.addEventListener('click', function () { var on = tableBox.hidden; tableBox.hidden = !on; host.hidden = on; clearHot(); tb.setAttribute('aria-pressed', on ? 'true' : 'false'); if (!on) draw(); });
  tip.addEventListener('mouseleave', function () { if (!host.querySelector('svg:hover')) clearHot(); });
  D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && !tip.hidden) clearHot(); });
  D.addEventListener('click', function (e) { if (!tip.hidden && !e.target.closest('.ss-plot')) clearHot(); });
  window.addEventListener('beforeprint', clearHot);
  // the route's chosen country (Suppliers.light) follows its column; a country with no column of its own follows nothing
  window.CP_SUPSHARES = { follow: follow, column: function (cc) { return COLS.indexOf(cc) >= 0 && cc !== 'EU-other' && cc !== 'Other' ? cc : ''; } };
  draw();
  if (D.fonts && D.fonts.ready) D.fonts.ready.then(function () { draw(); }); // the names are measured in the page's own face
  // drawn when the view opens (a hidden view has no width) and again when the column's width changes, never for paper
  if ('ResizeObserver' in window) new ResizeObserver(function () { var w = Math.round(host.clientWidth); if (w && w !== state.W && !paper.matches) draw(); }).observe(host);
})();

} catch (e) { console.warn('module supshares.js failed', e); }

/* module: underline.js */
try {
/* Chips built just under the line, first on Export Controls (build/modules/under-line.js writes the section and its data;
   rebuilt on 29 Oct 2026 as a ladder). Each row is one US move, drawn on one shared TPP scale: its lanes are the license
   status (needs a license, case by case, no license), its lines the TPP lines that move drew, row 1's arrows Nvidia's
   chip-to-chip cut and row 2's inset the H20 against the 2,400 line. Nothing needs a click. Pointing at, focusing or tapping
   a chip lights it in every row and opens its record beside it; ?chip=<id> opens on one. Table, CSV, PNG and Cite act as on
   any figure. Every number printed is the chip record's or the rule's own. */
(function () {
  'use strict';
  var D = document, sec = D.getElementById('controls-under-the-line'), src = D.getElementById('controls-ul-data');
  if (!sec || !src) return;
  var DATA; try { DATA = JSON.parse(src.textContent); } catch (e) { return; }
  var RULES = DATA.rules, LANE = DATA.lane, MAXT = 24000;
  var MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
  var byId = {}; DATA.chips.forEach(function (c) { byId[c.id] = c; });
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var fig = sec.querySelector('.figure'), body = fig.querySelector('.fig-body'), rec = sec.querySelector('.ul-rec');
  var tracks = [].slice.call(sec.querySelectorAll('.ul-track'));
  var state = { hot: null, pin: null, W: 0 }, ctx2d = null;
  function textW(s, font) { if (!ctx2d) ctx2d = D.createElement('canvas').getContext('2d'); ctx2d.font = font; return ctx2d.measureText(s).width; }

  function geom(W) {
    var wide = W >= 520, G = wide ? 104 : 60, LH = 44;
    var x0 = G + 6, x1 = W - 8;
    return { W: W, wide: wide, G: G, LH: LH, x0: x0, x1: x1, X: function (t) { return x0 + t / MAXT * (x1 - x0); } };
  }
  // one row's drawing: lanes, lines and their values, arrows, the chips and their labels, and the H20 inset
  function drawRow(track, r) {
    var W = Math.round(track.clientWidth); if (!W) return;
    var g = geom(W); if (!g.wide && (r.arrows || []).length) g.LH = 54; // room for a cut label on two lines between the lanes
    var ui = getComputedStyle(D.documentElement).getPropertyValue('--font-ui').trim() || 'sans-serif';
    var n = r.lanes.length, top = 2, base = top + n * g.LH, H = base + 22 + (r.inset ? 58 : 0), o = [];
    var laneY = function (k) { return top + k * g.LH; }, laneOf = function (id) { return r.lanes.indexOf(r.at[id]); };
    var dotY = function (k) { return laneY(k) + g.LH / 2 + 2; };
    o.push('<svg viewBox="0 0 ' + W + ' ' + H + '" width="' + W + '" height="' + H + '" role="img" aria-label="' + esc(r.date + ': ' + r.lanes.map(function (l) {
      var ids = Object.keys(r.at).filter(function (id) { return r.at[id] === l; }); return LANE[l] + ', ' + (ids.length ? ids.map(function (id) { return byId[id].name; }).join(', ') : 'none');
    }).join('. ')) + '">');
    o.push('<defs><pattern id="ul-hatch-' + r.id + '" width="6" height="6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><line class="ul-hatch" x1="0" y1="0" x2="0" y2="6"></line></pattern></defs>');
    // the lanes and their names in the gutter
    r.lanes.forEach(function (l, k) {
      var y = laneY(k);
      if (l === 'lic') o.push('<rect class="ul-lane lic" x="' + g.x0 + '" y="' + y + '" width="' + (g.x1 - g.x0) + '" height="' + g.LH + '"></rect>');
      if (l === 'case') o.push('<rect class="ul-lane lic" x="' + g.x0 + '" y="' + y + '" width="' + (g.x1 - g.x0) + '" height="' + g.LH + '"></rect><rect class="ul-lane case" fill="url(#ul-hatch-' + r.id + ')" x="' + g.x0 + '" y="' + y + '" width="' + (g.x1 - g.x0) + '" height="' + g.LH + '"></rect>');
      if (k) o.push('<line class="ul-sep" x1="' + g.x0 + '" x2="' + g.x1 + '" y1="' + y + '" y2="' + y + '"></line>');
      var words = LANE[l], lines = g.wide ? [words] : (words.indexOf(' ') > 0 ? [words.slice(0, words.lastIndexOf(' ')), words.slice(words.lastIndexOf(' ') + 1)] : [words]);
      o.push('<text class="ul-ln ' + l + '" x="' + (g.G - 4) + '" y="' + (y + g.LH / 2 + 4 - (lines.length - 1) * 6.5) + '" text-anchor="end">' + lines.map(function (s, i) { return '<tspan x="' + (g.G - 4) + '"' + (i ? ' dy="13"' : '') + '>' + esc(s) + '</tspan>'; }).join('') + '</text>');
    });
    o.push('<line class="ul-base" x1="' + g.x0 + '" x2="' + g.x1 + '" y1="' + base + '" y2="' + base + '"></line>');
    // the TPP lines, ending at the baseline, their values under it
    var tf = '600 12px ' + ui;
    r.lines.forEach(function (ln, i) {
      var x = g.X(ln[0]), w = textW(ln[1], tf), nb = r.lines[i + 1], pb = r.lines[i - 1], anchor = 'middle', tx = x;
      if (nb && g.X(nb[0]) - x < (w + textW(nb[1], tf)) / 2 + 6) { anchor = 'end'; tx = x + 3; }
      else if (pb && x - g.X(pb[0]) < (w + textW(pb[1], tf)) / 2 + 6) { anchor = 'start'; tx = x - 3; }
      o.push('<line class="ul-tl ' + ln[2] + '" x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + top + '" y2="' + (base + 4) + '"></line>');
      o.push('<text class="ul-tv ' + ln[2] + '" x="' + tx.toFixed(1) + '" y="' + (base + 17) + '" text-anchor="' + anchor + '">' + esc(ln[1]) + '</text>');
    });
    // the chips: one dot each in its lane; dots at one point share one label, the named first
    var ids = Object.keys(r.at), spots = [];
    ids.forEach(function (id) {
      var k = laneOf(id), x = g.X(byId[id].tpp), y = dotY(k), s = spots.filter(function (p) { return p.k === k && Math.abs(p.x - x) < 3; })[0];
      if (s) s.ids.push(id); else spots.push({ k: k, x: x, y: y, ids: [id] });
    });
    spots.forEach(function (s) { s.ids.sort(function (a, b) { return (byId[b].named ? 1 : 0) - (byId[a].named ? 1 : 0); }); });
    // arrows first, so the dots sit on them: from the parent's dot to its China version's, with the cut beside
    var placed = [];
    (r.arrows || []).forEach(function (a) {
      var p = byId[a[0]], c = byId[a[1]], x = g.X(p.tpp), y0 = dotY(laneOf(a[0])) + 8, y1 = dotY(laneOf(a[1])) - 9;
      o.push('<g class="ul-arrow" data-ids="' + a[0] + ' ' + a[1] + '"><line x1="' + x.toFixed(1) + '" x2="' + x.toFixed(1) + '" y1="' + y0 + '" y2="' + y1 + '"></line>' +
        '<path d="M' + (x - 4).toFixed(1) + ',' + (y1 - 5) + ' L' + x.toFixed(1) + ',' + (y1 + 1) + ' L' + (x + 4).toFixed(1) + ',' + (y1 - 5) + '"></path></g>');
      var f = '500 11.5px ' + ui, w = textW(a[2], f), ty = (y0 + y1) / 2 + 4, clear = function (b) { return !placed.some(function (q) { return !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]); }); };
      if (x + 8 + w <= g.W + 6 && clear([x + 8, ty - 10, x + 8 + w, ty + 3])) { o.push('<text class="ul-cut" x="' + (x + 8).toFixed(1) + '" y="' + ty.toFixed(1) + '">' + esc(a[2]) + '</text>'); placed.push([x + 8, ty - 10, x + 8 + w, ty + 3]); }
      else if (x - 8 - w >= g.x0 && clear([x - 8 - w, ty - 10, x - 8, ty + 3])) { o.push('<text class="ul-cut" x="' + (x - 8 - w).toFixed(1) + '" y="' + ty.toFixed(1) + '">' + esc(a[2]) + '</text>'); placed.push([x - 8 - w, ty - 10, x - 8, ty + 3]); }
      else {
        var cut = a[2].indexOf(' or ') > 0 ? [a[2].slice(0, a[2].indexOf(' or ')), a[2].slice(a[2].indexOf(' or ') + 1)] : [a[2]], w2 = Math.max.apply(null, cut.map(function (s) { return textW(s, f); }));
        o.push('<text class="ul-cut" x="' + (x + 8).toFixed(1) + '" y="' + (ty - 6).toFixed(1) + '">' + cut.map(function (s, i) { return '<tspan x="' + (x + 8).toFixed(1) + '"' + (i ? ' dy="13"' : '') + '>' + esc(s) + '</tspan>'; }).join('') + '</text>');
        placed.push([x + 8, ty - 16, x + 8 + w2, ty + 10]);
      }
    });
    // labels: beside right, beside left, then above; each clear of the other dots and labels; a near line's chip gets its TPP
    var nearLine = function (id) { return r.lines.some(function (ln) { return ln[0] > byId[id].tpp && ln[0] - byId[id].tpp < 1000 && ln[0] >= 4800; }); };
    var dots = spots.map(function (s) { return [s.x - 6, s.y - 6, s.x + 6, s.y + 6]; }).concat(r.lines.map(function (ln) { var x = g.X(ln[0]); return [x - 1, top, x + 1, base]; }));
    var hit = function (b) { return placed.concat(dots).some(function (q) { return !(b[2] < q[0] || b[0] > q[2] || b[3] < q[1] || b[1] > q[3]); }); };
    var out = [];
    spots.slice().sort(function (a, b) { return b.x - a.x; }).forEach(function (s) {
      var names = s.ids.map(function (id) { return byId[id]; }), withTPP = names.length === 1 && nearLine(names[0].id) ? ' ' + names[0].tppT : '';
      var variants = withTPP ? [withTPP, ''] : [''];
      var done = null;
      variants.some(function (extra) {
        var parts = names.map(function (c, i) { return { t: (i ? ' · ' : '') + c.name, named: c.named }; });
        if (extra) parts.push({ t: extra, num: true });
        var w = parts.reduce(function (sum, p) { return sum + textW(p.t, (p.named ? '700 13px ' : '400 12px ') + ui); }, 0);
        var ay = s.y + 4, by = s.y - 13;
        var tries = [[s.x + 10, ay], [s.x - 10 - w, ay], [s.x - w - 3, by], [s.x - w / 2, by], [s.x + 3, by]];
        for (var k = 0; k < tries.length; k++) {
          var tx = tries[k][0], ty = tries[k][1], b = [tx - 1, ty - 11, tx + w + 1, ty + 3];
          if (tx < g.x0 - 2 || tx + w > g.W + 6 || hit(b)) continue;
          placed.push(b); done = { x: tx, y: ty, parts: parts }; return true;
        }
        return false;
      });
      if (!done) { var parts0 = names.map(function (c, i) { return { t: (i ? ' · ' : '') + c.name, named: c.named }; }); done = { x: s.x + 10, y: s.y + 4, parts: parts0 }; }
      out.push('<text class="ul-lab" x="' + done.x.toFixed(1) + '" y="' + done.y.toFixed(1) + '" data-ids="' + s.ids.join(' ') + '">' + done.parts.map(function (p) {
        return '<tspan class="' + (p.num ? 'num' : p.named ? 'nm' : 'ot') + '">' + esc(p.t) + '</tspan>'; }).join('') + '</text>');
    });
    spots.forEach(function (s) {
      s.ids.slice().reverse().forEach(function (id) {
        var c = byId[id];
        o.push('<g class="ul-dot' + (c.named ? ' named' : '') + '" data-id="' + id + '" transform="translate(' + s.x.toFixed(1) + ' ' + s.y.toFixed(1) + ')"><circle class="hit" r="12"></circle><circle class="ring" r="9.5"></circle><circle class="d" r="' + (c.named ? 5.5 : 4.5) + '"></circle></g>');
      });
    });
    o.push(out.join(''));
    // the inset: the H20 against the 2,400 line, on a scale from 2,300 to 2,500
    if (r.inset) {
      // set under the H20, so its leader runs straight down from the dot, broken where the line values sit
      var c = byId[r.inset], iw = Math.min(220, g.x1 - g.x0 - 10), hx = g.X(c.tpp), iy = base + 44;
      var ix0 = Math.max(4, Math.min(g.W - iw - 4, hx - (c.tpp - 2300) / 200 * iw)), ix = function (t) { return ix0 + (t - 2300) / 200 * iw; };
      o.push('<g class="ul-inset"><path class="lead" d="M' + ix(c.tpp).toFixed(1) + ',' + (base + 22) + ' L' + ix(c.tpp).toFixed(1) + ',' + (iy - 8) + '"></path>' +
        '<line class="axis" x1="' + ix0 + '" x2="' + (ix0 + iw) + '" y1="' + iy + '" y2="' + iy + '"></line>' +
        '<line class="ul-tl m" x1="' + ix(2400).toFixed(1) + '" x2="' + ix(2400).toFixed(1) + '" y1="' + (iy - 14) + '" y2="' + (iy + 4) + '"></line>' +
        '<text class="ul-tv" x="' + ix0 + '" y="' + (iy + 15) + '">2,300</text><text class="ul-tv" x="' + (ix0 + iw) + '" y="' + (iy + 15) + '" text-anchor="end">2,500</text>' +
        '<text class="ul-tv m" x="' + ix(2400).toFixed(1) + '" y="' + (iy + 15) + '" text-anchor="middle">2,400</text>' +
        '<g class="ul-dot named" data-id="' + c.id + '" transform="translate(' + ix(c.tpp).toFixed(1) + ' ' + iy + ')"><circle class="hit" r="12"></circle><circle class="ring" r="9.5"></circle><circle class="d" r="5.5"></circle></g>' +
        '<text class="ul-lab" data-ids="' + c.id + '" x="' + (ix(c.tpp) - 10).toFixed(1) + '" y="' + (iy - 9) + '" text-anchor="end"><tspan class="nm">' + esc(c.name) + '</tspan><tspan class="num"> ' + esc(c.tppT) + '</tspan></text></g>');
    }
    o.push('</svg>');
    track.innerHTML = o.join('');
  }
  function draw() {
    tracks.forEach(function (t, i) { drawRow(t, RULES[i]); });
    state.W = tracks[0] ? Math.round(tracks[0].clientWidth) : 0;
    // keyboard: one stop per chip, on the last row's dots, where every chip appears
    var last = tracks[tracks.length - 1];
    [].forEach.call(sec.querySelectorAll('.ul-dot'), function (el) {
      var mine = last && last.contains(el) && !el.closest('.ul-inset');
      el.setAttribute('tabindex', mine ? '0' : '-1');
      if (mine) { var c = byId[el.getAttribute('data-id')]; el.setAttribute('role', 'button'); el.setAttribute('aria-label', c.vendor + ' ' + c.full + ', TPP ' + c.tppT + '. Show its record'); }
      el.addEventListener('mouseenter', function () { if (!state.pin) show(el.getAttribute('data-id'), el); });
      el.addEventListener('mouseleave', function () { if (!state.pin) show(null); });
      el.addEventListener('focus', function () { show(el.getAttribute('data-id'), el); });
      el.addEventListener('blur', function () { if (!state.pin) show(null); });
      el.addEventListener('click', function (e) { e.stopPropagation(); var id = el.getAttribute('data-id'); state.pin = state.pin === id ? null : id; show(state.pin, el); });
      el.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); var id = el.getAttribute('data-id'); state.pin = state.pin === id ? null : id; show(state.pin || id, el); } });
    });
    if (state.pin) { var el0 = sec.querySelector('.ul-dot[data-id="' + state.pin + '"]'); if (el0) show(state.pin, el0); }
  }
  // a chip lit in every row, and its record beside the dot
  function show(id, el) {
    state.hot = id;
    sec.classList.toggle('is-hot', !!id);
    [].forEach.call(sec.querySelectorAll('.ul-dot, .ul-lab, .ul-arrow'), function (n) {
      var on = id && ((n.getAttribute('data-id') === id) || (' ' + (n.getAttribute('data-ids') || '') + ' ').indexOf(' ' + id + ' ') >= 0);
      n.classList.toggle('on', !!on);
    });
    if (!id) { rec.hidden = true; rec.innerHTML = ''; return; }
    var c = byId[id], a = String(c.announced).split('-'), ann = a[1] ? MONTHS[+a[1] - 1] + ' ' + a[0] : a[0];
    rec.innerHTML = '<p class="h">' + esc(c.vendor + ' ' + c.full) + '</p><dl><dt>TPP</dt><dd>' + esc(c.tppT) + '</dd><dt>Chip-to-chip</dt><dd>' + esc(c.c2cT) + '</dd><dt>Memory bandwidth</dt><dd>' + esc(c.bwT) + '</dd><dt>Announced</dt><dd>' + esc(ann) + '</dd></dl>' +
      '<a href="#/landscape?pick=' + encodeURIComponent(c.id) + '">Its record on AI Chips <span aria-hidden="true">→</span></a>';
    rec.hidden = false;
    // beside the dot, inside the figure; under it where the side has no room
    var m = body.getBoundingClientRect(), b = (el || sec.querySelector('.ul-dot[data-id="' + id + '"]')).getBoundingClientRect();
    var w = rec.offsetWidth, h = rec.offsetHeight, x = b.right - m.left + 10, y = b.top - m.top - 8;
    if (x + w > m.width) x = b.left - m.left - 10 - w;
    if (x < 0) { x = Math.max(0, Math.min(m.width - w, b.left - m.left - w / 2)); y = b.bottom - m.top + 8; }
    rec.style.left = Math.round(x) + 'px'; rec.style.top = Math.round(Math.max(0, y)) + 'px';
  }

  /* Table and PNG, as figure() figures have them (build.js FIG_JS): Table shows the chips' rows in place of the ladder, and
     PNG draws the ladder as it stands, always on the light ground, 800 px wide at 2x: title, subtitle, key, each row's date,
     rule, drawing and sentence, the axis, the sources and the address */
  function txt(n) { return n ? n.textContent.replace(/\s+/g, ' ').trim() : ''; }
  function wrap(g, s, w) { var out = [], line = ''; String(s).split(/\s+/).forEach(function (word) { var t = line ? line + ' ' + word : word; if (g.measureText(t).width > w && line) { out.push(line); line = word; } else line = t; }); if (line) out.push(line); return out; }
  function lightTokens() {
    var out = {};
    [].forEach.call(D.styleSheets, function (sh) { var rules; try { rules = sh.cssRules; } catch (e) { return; } [].forEach.call(rules || [], function (r) { if (r.selectorText === ':root' && r.style) for (var i = 0; i < r.style.length; i++) { var p = r.style[i]; if (p.indexOf('--') === 0 && !(p in out)) out[p] = r.style.getPropertyValue(p).trim(); } }); });
    return out;
  }
  function svgImage(svg, tok) {
    return new Promise(function (done) {
      var host = D.createElement('div'); host.style.cssText = 'position:absolute;left:-9999px;top:0;width:' + svg.getAttribute('width') + 'px';
      Object.keys(tok).forEach(function (k) { host.style.setProperty(k, tok[k]); });
      host.className = 'ul'; var clone = svg.cloneNode(true); host.appendChild(clone); sec.appendChild(host);
      var PROPS = ['fill', 'stroke', 'stroke-width', 'stroke-dasharray', 'stroke-linecap', 'stroke-linejoin', 'opacity', 'font-family', 'font-size', 'font-weight', 'paint-order', 'visibility', 'display'];
      [clone].concat([].slice.call(clone.querySelectorAll('*'))).forEach(function (el) { var cs = getComputedStyle(el), s = ''; PROPS.forEach(function (p) { var v = cs.getPropertyValue(p); if (v) s += p + ':' + v.replace(/url\("?[^#")]*#([^")]+)"?\)/, 'url(#$1)') + ';'; }); el.setAttribute('style', s); });
      clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      var data = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(clone));
      host.remove();
      var img = new Image(); img.onload = function () { done(img); }; img.onerror = function () { done(null); }; img.src = data;
    });
  }
  function png() {
    var was = state.pin; state.pin = null; show(null);
    var tok = lightTokens(), svgs = tracks.map(function (t) { return t.querySelector('svg'); });
    Promise.all(svgs.map(function (s) { return s ? svgImage(s, tok) : Promise.resolve(null); })).then(function (imgs) {
      var W = 800, P = 40, S = 2, cv = D.createElement('canvas'), g = cv.getContext('2d'), iw = W - 2 * P;
      var FD = '"Fraunces",Georgia,serif', FB = '"Source Serif 4",Georgia,serif', FU = '"Hanken Grotesk","Helvetica Neue",Arial,sans-serif', FM = '"Fragment Mono",Menlo,monospace';
      var t1 = txt(fig.querySelector('.fig-title')), t2 = txt(fig.querySelector('.fig-sub'));
      var srcT = 'Source: ' + [].map.call(fig.querySelectorAll('.fs-src a'), function (a) { return txt(a); }).filter(function (s) { return s !== 'AI Chips'; }).join(', ') + ', and each chip\'s record on AI Chips';
      var keyT = 'Wine: A800, H800, H20. Tinted lane: needs a US license to ship to China. Hatched: license reviewed case by case.';
      g.font = '500 24px ' + FD; var L1 = wrap(g, t1, iw); g.font = '400 16px ' + FB; var L2 = wrap(g, t2, iw);
      g.font = '400 13px ' + FU; var LK = wrap(g, keyT, iw), LS = wrap(g, srcT, iw);
      var rowsT = RULES.map(function (r, i) {
        g.font = '600 14px ' + FU; var hd = wrap(g, r.date + ' (' + r.kind + '). ' + r.head, iw); g.font = '400 14px ' + FB; var nt = wrap(g, r.note, iw);
        var im = imgs[i], ih = im ? iw * im.height / im.width : 0; return { hd: hd, nt: nt, im: im, ih: ih };
      });
      var H = P + 22 + L1.length * 31 + 6 + L2.length * 21 + 14 + LK.length * 18 + 10;
      rowsT.forEach(function (r) { H += 14 + r.hd.length * 19 + 6 + r.ih + 6 + r.nt.length * 20 + 6; });
      H += 24 + 18 + LS.length * 17 + 30 + P / 2;
      cv.width = W * S; cv.height = H * S; g.scale(S, S); g.fillStyle = '#ffffff'; g.fillRect(0, 0, W, H);
      var y = P; g.textBaseline = 'alphabetic'; g.fillStyle = '#56554f'; g.font = '400 13px ' + FM; g.fillText('Export Controls', P, y + 12); y += 22;
      g.fillStyle = '#171716'; g.font = '500 24px ' + FD; L1.forEach(function (s) { y += 28; g.fillText(s, P, y); y += 3; });
      y += 6; g.fillStyle = '#45443f'; g.font = '400 16px ' + FB; L2.forEach(function (s) { y += 19; g.fillText(s, P, y); y += 2; });
      y += 14; g.font = '400 13px ' + FU; LK.forEach(function (s) { y += 15; g.fillText(s, P, y); y += 3; }); y += 10;
      rowsT.forEach(function (r) {
        y += 14; g.fillStyle = '#171716'; g.font = '600 14px ' + FU; r.hd.forEach(function (s) { y += 16; g.fillText(s, P, y); y += 3; });
        y += 6; if (r.im) g.drawImage(r.im, P, y, iw, r.ih); y += r.ih + 6;
        g.fillStyle = '#171716'; g.font = '400 14px ' + FB; r.nt.forEach(function (s) { y += 17; g.fillText(s, P, y); y += 3; }); y += 6;
      });
      y += 6; g.fillStyle = '#45443f'; g.font = '400 12.5px ' + FU; g.textAlign = 'right'; g.fillText('Total processing performance (TPP) →', W - P, y + 12); g.textAlign = 'left'; y += 24;
      g.fillStyle = '#e1e0db'; g.fillRect(P, y, iw, 1); y += 18;
      g.fillStyle = '#45443f'; g.font = '400 12.5px ' + FU; LS.forEach(function (s) { y += 14; g.fillText(s, P, y); y += 3; });
      g.fillStyle = '#56554f'; g.font = '400 12px ' + FM; g.fillText('chipsupplychain.org/#/controls', P, y + 20);
      cv.toBlob(function (bl) { if (!bl) return; var l = D.createElement('a'); l.href = URL.createObjectURL(bl); l.download = 'chip-supply-chain-chips-under-the-line.png'; D.body.appendChild(l); l.click(); setTimeout(function () { URL.revokeObjectURL(l.href); l.remove(); }, 2000); }, 'image/png');
      if (was) { state.pin = was; show(was); }
    });
  }
  function actions() {
    var acts = fig.querySelector('.fs-acts'); if (!acts || acts.getAttribute('data-ul')) return; acts.setAttribute('data-ul', '1'); // its own mark: FIG_JS marks every strip data-ready, and passes this kind by
    var table = fig.querySelector('table.fig-table'), cite = acts.querySelector('.ch-cite-btn');
    var tb = D.createElement('button'); tb.type = 'button'; tb.className = 'fs-tab'; tb.textContent = 'Table'; tb.setAttribute('aria-pressed', 'false');
    tb.addEventListener('click', function () { var on = !fig.classList.contains('is-table'); fig.classList.toggle('is-table', on); if (table) table.classList.toggle('sr-only', !on); tb.setAttribute('aria-pressed', on ? 'true' : 'false'); });
    var pb = D.createElement('button'); pb.type = 'button'; pb.className = 'fs-png'; pb.textContent = 'PNG'; pb.setAttribute('aria-label', 'Save the figure as a PNG picture');
    pb.addEventListener('click', function () { if (D.fonts && D.fonts.ready) D.fonts.ready.then(png); else png(); });
    acts.insertBefore(tb, cite ? cite.nextSibling : acts.firstChild); acts.appendChild(pb);
  }
  // ?chip=<id>, in the query or after the hash's route
  function askedChip() {
    var m = /[?&]chip=([a-z0-9-]+)/.exec(location.search + '&' + (location.hash.split('?')[1] || ''));
    return m && byId[m[1]] ? m[1] : null;
  }

  function mount() {
    actions();
    state.pin = askedChip();
    draw();
    D.addEventListener('click', function (e) { if (state.pin && !rec.contains(e.target)) { state.pin = null; show(null); } });
    D.addEventListener('keydown', function (e) { if (e.key === 'Escape' && state.hot) { state.pin = null; show(null); } });
    // redrawn when the column's width changes on screen; on paper the screen's drawing is scaled to the page, as it stands
    var paper = window.matchMedia ? matchMedia('print') : { matches: false };
    if ('ResizeObserver' in window && tracks[0]) new ResizeObserver(function () { var w = Math.round(tracks[0].clientWidth); if (w && w !== state.W && !paper.matches) draw(); }).observe(tracks[0]);
  }
  if (D.readyState === 'loading') D.addEventListener('DOMContentLoaded', mount); else mount();
})();

} catch (e) { console.warn('module underline.js failed', e); }

/* module: walk.js */
try {
/* The walk (the Introduction's page, introduction/, since 23 Nov 2026; until then the home's, under its hero): a thin progress
   rail over the numbered spine.
   Progressive enhancement only — the spine, the counts and the previous/next links all work without this. */
(function () {
  var CP = window.CP;
  if (!CP) return;

  var rail, fill, num, label, list, steps = [], total = 0, deck = null, deckHash = '', back = null, on = null;
  var setUp = false, queued = false, at = -1, first = true;
  /* Back from a chapter returns the reader to the same place: while the walk is read, the address follows the step on
     screen (#/walk/<chapter>, replaced, never pushed), or past the last step the flashcards (#/walk/flashcards), and the
     scroll position is kept, so coming back to that address puts the page where it was left, and a reload in the deck
     opens on the deck. Above the first step the address is the page's own, with no hash (base). */
  var lastY = 0, lastHash = null, base = '', pending = null, hold = 0;
  var HOMEISH = /^(#|#\/|#\/(walk|home|intro|briefing))?$/, STEP = /^#\/walk\/[^?#\/]+$/;

  function head() { // the masthead is measured at runtime, so read it rather than assume 56
    var v = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--masthead'));
    return (v || 56) + 62;
  }

  /* the reading line sits just below where a step lands when it is jumped to, so the step on screen is the one the rail names */
  function line() { return Math.max(head(), (CP.landAt && steps[0] ? CP.landAt(steps[0]) : 0) + 8); }

  function jumpTo(y) { // html scrolls smoothly; a return to the reader's place must not animate
    var root = document.documentElement, prev = root.style.scrollBehavior;
    root.style.scrollBehavior = 'auto'; window.scrollTo(0, y); root.style.scrollBehavior = prev;
  }

  function remember(i) { // i: the step on screen; -1 above the first step, -2 in the flashcards after the last
    lastY = window.pageYOffset;
    var h = location.hash || '';
    if (HOMEISH.test(h) || STEP.test(h)) { // an address this view does not own (a query, an anchor) is left alone
      var want = i === -2 ? deckHash : i >= 0 ? '#' + steps[i].id : base;
      if (want !== h) { try { history.replaceState(history.state, '', want || location.pathname + location.search); } catch (e) { } }
    }
    lastHash = location.hash || '';
  }

  function setup() {
    if (setUp) return !!rail;
    setUp = true;
    rail = document.getElementById('wk-rail');
    list = CP.$('.wk-list');
    steps = CP.$$('.wk-step');
    total = steps.length;
    deck = document.getElementById('/walk/flashcards'); // the flashcards after the last step, an address of this view like a step's
    deckHash = deck ? '#/walk/flashcards' : '';
    if (!rail || !list || !total) { rail = null; return false; }
    fill = rail.querySelector('.wk-rail-bar i');
    num = rail.querySelector('.wk-rail-n');
    label = rail.querySelector('.wk-rail-t');
    rail.hidden = false;
    back = rail.querySelector('.wk-rail-back'); on = rail.querySelector('.wk-rail-on');
    if (back && on) {
      back.addEventListener('click', function () { step(targets().back, -1); });
      on.addEventListener('click', function () { step(targets().on, 1); });
    }
    landmark();
    window.addEventListener('scroll', tick, { passive: true });
    window.addEventListener('resize', function () { lineH = 0; landmark(); tick(); }, { passive: true }); // (the reading size differs by width)
    return true;
  }

  function soon(fn) { // requestAnimationFrame must be called on window, never detached
    if (window.requestAnimationFrame) window.requestAnimationFrame(fn); else window.setTimeout(fn, 16);
  }

  function tick() {
    if (queued) return;
    queued = true;
    soon(update);
  }

  /* The stage being read (30 Nov 2026, the repair the owner approved on mock 9 (a): the drawing changes with its stage).
     On a wide screen it is the first stage whose paragraph still has a full line on screen under the bars, so the drawing
     beside the walk (Sections in src/app.js asks here, through src/modules/intro.js), the rail's line, the wine numeral and
     the address change together as the earlier stage's paragraph leaves the screen. Until then they changed as the next
     heading reached the reading line near the top, 250 to 390 px of scrolling later, with the earlier paragraph long gone.
     On a phone it is the last stage whose top has passed 55 percent of the window, the line the dock's drawing has always
     changed at, so the rail and the dock name the same stage. */
  var paras = null, lineH = 0;
  var PHONE_LINE = 0.55;
  // the foot of the bars that cover the top of the window: the masthead (gone while it is up on a phone) and the rail
  function edge() {
    var mh = document.querySelector('.masthead');
    return Math.max(0, mh ? mh.getBoundingClientRect().bottom : 0) + (getComputedStyle(rail).position === 'fixed' ? rail.offsetHeight : 0);
  }
  function measure() {
    if (!paras) paras = steps.map(function (s) { return s.querySelector('.wk-p'); });
    if (!lineH) { var p0 = paras.filter(Boolean)[0]; lineH = (p0 && parseFloat(getComputedStyle(p0).lineHeight)) || 28; }
  }
  function pick() {
    var i, c = 0;
    if (CP.narrow()) {
      var at55 = window.innerHeight * PHONE_LINE;
      for (i = 0; i < total; i++) if (steps[i].getBoundingClientRect().top <= at55) c = i;
      return c;
    }
    measure();
    var e = edge();
    for (i = 0; i < total; i++) { c = i; if (paras[i] && paras[i].getBoundingClientRect().bottom >= e + lineH) break; }
    return c;
  }
  /* the spine's wine fill, as a share of the current stage. A stage now becomes current while its top is still far below the
     reading line, so on a wide screen the fill is the share of the stage's own turn that has been scrolled, from the moment
     it became current (the paragraph before it left) to the moment the next one will (its own paragraph leaves): it starts
     at the stage's top. On a phone it runs from the stage's top to the 55 percent line. */
  function filled(cur, ln, r) {
    if (CP.narrow()) return Math.max(0, Math.min(1, (window.innerHeight * PHONE_LINE - r.top) / Math.max(1, r.height)));
    measure();
    if (!paras[cur]) return Math.max(0, Math.min(1, (ln - r.top) / Math.max(1, r.height)));
    var e = edge(), prev = cur > 0 ? paras[cur - 1] : null;
    var done = prev ? e + lineH - prev.getBoundingClientRect().bottom : ln - r.top;
    var left = paras[cur].getBoundingClientRect().bottom - (e + lineH);
    return Math.max(0, Math.min(1, done / Math.max(1, done + left)));
  }

  /* The rail's two arrows, a phone's way to step between the stages (30 Nov 2026, option 2 of mock 9 (b), in place of the
     rows of Previous and Next boxes):
     - back: to the start of the stage being read, or, while that stage's head is still on screen, to the start of the
       stage before it;
     - on: to the start of the next stage, and from the last stage to the flashcards, as the last Next box went.
     An arrow with nowhere to go is disabled, and each names where it goes. On a phone the rail is a navigation landmark
     ("Stages", build/modules/walk.js); on a wide screen, where the arrows do not show, it stays hidden from a screen reader. */
  var calm = function () { return !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches); };
  // (a landmark only where it has something to offer: on a phone, while the rail is on screen)
  function landmark() { if (!rail || !back) return; if (CP.narrow() && rail.getAttribute('data-show') === '1') rail.removeAttribute('aria-hidden'); else rail.setAttribute('aria-hidden', 'true'); }
  function targets() {
    var i = Math.max(0, Math.min(total - 1, at < 0 ? pick() : at));
    // (the stage being read counts as begun once its head has left the top of the screen)
    return { back: steps[i].getBoundingClientRect().top < 0 ? steps[i] : steps[i - 1] || null, on: steps[i + 1] || deck || null };
  }
  function step(el, dir) {
    if (!el) return;
    var glide = !calm();
    // on the way down the masthead goes up (src/app.js Rail.update), so the stage lands under the rail alone. A jump
    // (reduced motion) and the way up both bring the masthead back, so the stage lands under both bars
    var top = glide && dir > 0 ? rail.offsetHeight + 16 : CP.landAt(el);
    var y = Math.max(0, Math.round(el.getBoundingClientRect().top + window.pageYOffset - top));
    var root = document.documentElement, prev = root.style.scrollBehavior;
    if (!glide) root.style.scrollBehavior = 'auto';
    window.scrollTo({ top: y, behavior: glide ? 'smooth' : 'auto' });
    if (!glide) root.style.scrollBehavior = prev;
  }
  var nameOf = function (el) { return el ? (el.getAttribute('data-title') || 'Flashcards') : ''; };
  function arrows() {
    if (!back || !on) return;
    var t = targets(), b = t.back ? 'Back to the start of ' + nameOf(t.back) : 'Back', o = t.on ? 'On to ' + nameOf(t.on) : 'On';
    if (back.disabled !== !t.back) back.disabled = !t.back;
    if (on.disabled !== !t.on) on.disabled = !t.on;
    if (back.getAttribute('aria-label') !== b) back.setAttribute('aria-label', b);
    if (on.getAttribute('aria-label') !== o) on.setAttribute('aria-label', o);
  }

  function update() {
    queued = false;
    if (!rail || CP.Router.current !== 'walk') return;
    var ln = line();
    var box = list.getBoundingClientRect();
    var inDeck = !!deck && deck.getBoundingClientRect().top <= ln; // the flashcards have reached the reading line: the rail, which names a step, goes

    var show = !inDeck && box.top < ln && box.bottom > ln - 60 ? '1' : '0';
    if (rail.getAttribute('data-show') !== show) { rail.setAttribute('data-show', show); landmark(); }
    var p = Math.max(0, Math.min(1, (ln - box.top) / Math.max(1, box.height)));
    fill.style.width = (p * 100).toFixed(1) + '%';

    var cur = pick();
    // the spine: past steps in full, the current step to the share of its turn that has been read
    var r = steps[cur].getBoundingClientRect(), f = filled(cur, ln, r);
    steps[cur].style.setProperty('--wk-fill', (f * 100).toFixed(1) + '%');
    // above the first step the address is the page's own; just after a landing the page may still reflow under it, so wait
    if (!pending && Date.now() > hold) remember(inDeck ? -2 : steps[0].getBoundingClientRect().top <= ln ? cur : -1);
    if (cur === at) { arrows(); return; }
    at = cur;
    for (var j = 0; j < total; j++) {
      steps[j].classList.toggle('is-past', j < cur);
      steps[j].classList.toggle('is-here', j === cur);
    }
    num.textContent = (cur + 1) + ' / ' + total;
    label.textContent = steps[cur].getAttribute('data-title') || '';
    arrows();
  }

  /* #/walk/<chapter> is a step anchor: the router reads the hash as the walk view, and the step's own
     id is that same string, so the browser scrolls to it on its own. A cold load or an arrival from
     another view cannot rely on that, and the browser ignores the masthead, so land it here. */
  function stepFor(h) {
    if (!STEP.test(h || '')) return null;
    var id = h.slice(1);
    try { id = decodeURIComponent(id); } catch (e) { } // "#/walk/%" is not valid escaping; take it as typed rather than throw
    return document.getElementById(id);
  }

  function jump(glide) { // the step lands below the masthead and the rail, at the reading line
    var el = stepFor(location.hash);
    if (el) CP.scrollToEl(el, glide);
    return el;
  }

  /* web fonts and late images can still reflow the page after a landing; the router puts the step back for a second or
     so, and the address keeps the step until then, unless the reader starts to scroll first */
  function settle(el) {
    hold = Date.now() + 1400;
    var go = function () { hold = 0; };
    ['wheel', 'touchstart', 'keydown', 'mousedown'].forEach(function (t) { window.addEventListener(t, go, { passive: true, once: true }); });
    if (el && CP.Router.settle) CP.Router.settle(el);
  }

  /* The hero (27 Oct 2026: the home's structure before the redesign). Each row of the chain at a glance ends in a button, a
     chokepoint's mark or, on any other stage's row, the same area unmarked, that picks the stage's specimen: the button copies its stage's specimen, number, title and caption
     onto the hero (#wk-hero, a [data-specimen] item that Sections in src/app.js tracks like a step), and a scroll event asks
     Sections to draw it; Sections.hold keeps the hero on the stage while any of it is on screen, so the row in wine is always
     the specimen shown. Hovering a button picks it once the pointer rests on it a moment, so a pointer crossing the list on
     its way to the specimen does not flick through the stages, and a scroll under a still pointer picks nothing; a click or
     focus picks it at once. The picked row is marked
     (.is-shown, the one row in wine). One button is in the Tab order, the picked one; the arrow keys, Home and End move along
     them and pick as they go, as they do on the Suppliers pipeline. The stage's name is a plain link to its chapter. */
  (function hero() {
    var box = document.getElementById('wk-hero');
    var picks = box ? CP.$$('button.wk-gl-c', box) : []; // (the home's drawing reads its rows, which pick nothing: src/modules/frontispiece.js)
    var wait = 0;
    function pick(i, focus) {
      var b = picks[i]; if (!b) return;
      window.clearTimeout(wait);
      if (b.getAttribute('aria-pressed') !== 'true') {
        picks.forEach(function (m, k) {
          m.setAttribute('aria-pressed', k === i ? 'true' : 'false'); m.tabIndex = k === i ? 0 : -1;
          var row = m.closest('li'); if (row) row.classList.toggle('is-shown', k === i);
        });
        box.setAttribute('data-specimen', b.getAttribute('data-spec') || '');
        box.setAttribute('data-number', b.getAttribute('data-n') || '');
        box.setAttribute('data-title', b.getAttribute('data-t') || '');
        box.setAttribute('data-caption', b.getAttribute('data-cap') || '');
      }
      if (CP.Sections) CP.Sections.hold = box; // the hero keeps the stage while it is on screen, though the walk has begun under it
      window.dispatchEvent(new Event('scroll'));
      if (focus) b.focus(); // after the pick, so the focus handler finds it made
    }
    picks.forEach(function (b, i) {
      b.addEventListener('click', function () { pick(i, false); });
      b.addEventListener('focus', function () { pick(i, false); });
      // the pointer's own movement arms the pick (a scroll under a still pointer moves no mouse, though it changes what is under it)
      b.addEventListener('mousemove', function (e) {
        if (!e.movementX && !e.movementY) return;
        window.clearTimeout(wait); wait = window.setTimeout(function () { pick(i, false); }, 110);
      });
      b.addEventListener('mouseleave', function () { window.clearTimeout(wait); });
      b.addEventListener('keydown', function (e) {
        var k = e.key, n = picks.length, to = -1;
        if (k === 'ArrowDown' || k === 'ArrowRight') to = Math.min(n - 1, i + 1);
        else if (k === 'ArrowUp' || k === 'ArrowLeft') to = Math.max(0, i - 1);
        else if (k === 'Home') to = 0; else if (k === 'End') to = n - 1;
        if (to < 0) return;
        e.preventDefault(); pick(to, true);
      });
    });
  })();

  /* the stage being read, for the drawing: one function decides for the rail, the wine numeral, the address and the specimen */
  CP.Walk = { current: function () { return setup() && total && CP.Router.current === 'walk' ? steps[pick()] : null; } };

  CP.register('walk', {
    /* the router leaves the page where this view puts it: a step to land on, or the place the reader left */
    owns: function () { return !!pending; },
    activate: function () {
      if (!setup()) return;
      var cold = first, h = location.hash || '';
      first = false;
      base = HOMEISH.test(h) ? h : ''; // (the page's own address: "#/" is the home's, src/preroute.js)
      // coming back (Back from a chapter, or any return) to the address the walk had when the reader left it
      var back = !cold && CP.Router.from !== 'walk' && lastHash !== null && h === lastHash, y = lastY;
      var glide = !cold && CP.Router.from === 'walk'; // a step link inside the walk glides; arriving from elsewhere jumps
      // a reader who scrolled while the page was still arriving (the walk shows before boot) is not jumped back to the step
      var kept = cold && !!(window.CP_PRE && window.CP_PRE.touched);
      pending = back ? 'restore' : (stepFor(h) && !kept ? 'jump' : null);
      var place = function () { if (pending === 'restore') jumpTo(y); else if (pending === 'jump') return jump(glide); return null; };
      place();
      // once more on the next task (a cold load can still be settling), not the next frame — a background tab gets no frames
      window.setTimeout(function () { var el = glide ? null : place(); if (el) settle(el); pending = null; at = -1; soon(update); }, 0);
      at = -1;
      soon(update);
    }
  });
})();

} catch (e) { console.warn('module walk.js failed', e); }
/* cite line */
try {
(function(){
function copyBtn(b){if(b.querySelector('.ch-cite-copy')||!(navigator.clipboard&&navigator.clipboard.writeText))return;var c=document.createElement('button');c.type='button';c.className='ch-cite-copy';c.textContent='Copy citation';b.appendChild(c);}
function set(t,open){var b=document.getElementById(t.getAttribute('aria-controls'));if(!b)return;t.setAttribute('aria-expanded',open?'true':'false');b.hidden=!open;b.classList.toggle('is-open',open);if(open)copyBtn(b);}
document.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('.ch-cite-btn, .ch-cite-copy'):null;if(!t)return;
if(t.classList.contains('ch-cite-btn')){e.preventDefault();set(t,t.getAttribute('aria-expanded')!=='true');return;}
var p=t.parentNode.querySelector('.ch-cite-text'),text=p?p.textContent.replace(/\s+/g,' ').trim():'';
navigator.clipboard.writeText(text).then(function(){t.textContent='Copied';setTimeout(function(){t.textContent='Copy citation';},1600);},function(){t.textContent='Copy failed';});});
document.addEventListener('keydown',function(e){if(e.key!==' ')return;var t=e.target.closest?e.target.closest('a.ch-cite-btn'):null;if(!t)return;e.preventDefault();set(t,t.getAttribute('aria-expanded')!=='true');});
Array.prototype.forEach.call(document.querySelectorAll('a.ch-cite-btn'),function(a){a.setAttribute('role','button');a.setAttribute('aria-expanded','false');});
try{var o=location.hash.length>1?document.getElementById(location.hash.slice(1)):null;if(o&&o.classList.contains('ch-cite-box')){var t=document.querySelector('.ch-cite-btn[aria-controls="'+o.id+'"]');if(t)set(t,true);}}catch(e){}
})();
} catch (e) { console.warn('cite line failed', e); }
/* figure actions */
try {
(function(){
var D=document;
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e;}
function wrap(g,s,w){var out=[],line='';String(s).split(/\s+/).forEach(function(word){var t=line?line+' '+word:word;if(g.measureText(t).width>w&&line){out.push(line);line=word;}else line=t;});if(line)out.push(line);return out;}
// the source line: wrapped over up to three lines, with an ellipsis where a longer one is cut, never a bare cut mid-phrase (visual QA, 1 Dec 2026)
function srcLines(g,srcT,w,F){g.font='400 12.5px '+F;var a=wrap(g,(srcT?'Source: '+srcT:''),w);if(a.length>3){a=a.slice(0,3);var t=a[2];while(t.length>1&&g.measureText(t+'…').width>w)t=t.slice(0,-1);a[2]=t.replace(/[\s,;]+$/,'')+'…';}return a;}
function txt(n){return n?n.textContent.replace(/\s+/g,' ').trim():'';}
function save(cv,fig,k){cv.toBlob(function(b){if(!b)return;var a=el('a');a.href=URL.createObjectURL(b);a.download='chip-supply-chain-'+(k.replace(/^Figure\s*/,'figure-').replace(/[^0-9a-z]+/gi,'-').toLowerCase())+'-'+(fig.id.replace(/^fig-/,'').replace(((fig.closest('article.chapter')||{}).id||'x')+'-','')||'chart')+'.png';D.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);},'image/png');}
/* a timeline (08.2, 16.1; 28 Oct 2026): its dates in the code face down the left, each event beside its date, on hairlines */
function pngTl(fig){
var items=[].slice.call(fig.querySelectorAll('.fig-body .tl li'));if(!items.length)return;
var k=txt(fig.querySelector('.fig-k')),t1=txt(fig.querySelector('.fig-title')),t2=txt(fig.querySelector('.fig-sub'));
var dl=(/Data: (.+)\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1],src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var srcT=dl||(sc?txt(sc).replace(/\s*\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\/\//,'');
var W=800,P=40,S=2,DW=150,cv=el('canvas'),g=cv.getContext('2d');
var FD='"Fraunces",Georgia,serif',FB='"Source Serif 4",Georgia,serif',FU='"Hanken Grotesk","Helvetica Neue",Arial,sans-serif',FM='"Fragment Mono",Menlo,monospace',INK='#171716',INK2='#45443f',LINE='#e1e0db';
g.font='500 24px '+FD;var L1=wrap(g,t1,W-2*P);g.font='400 16px '+FB;var L2=t2?wrap(g,t2,W-2*P):[];
var rows=items.map(function(li){var d=txt(li.querySelector('.d')),c=li.cloneNode(true),x=c.querySelector('.d');if(x)x.remove();g.font='400 15px '+FB;return{d:d,L:wrap(g,txt(c),W-2*P-DW)};});
var chartH=rows.reduce(function(a,r){return a+r.L.length*21+16;},0);
var sl=srcLines(g,srcT,W-2*P,FU);
var H=P+18+L1.length*31+(L2.length?6+L2.length*21:0)+24+chartH+20+56+(Math.max(sl.length,1)-1)*17;
cv.width=W*S;cv.height=H*S;g.scale(S,S);g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
var y=P;g.textBaseline='alphabetic';g.fillStyle='#56554f';g.font='400 13px '+FM;g.fillText(k,P,y+12);y+=22;
g.fillStyle=INK;g.font='500 24px '+FD;L1.forEach(function(s){y+=28;g.fillText(s,P,y);y+=3;});
if(L2.length){y+=6;g.fillStyle=INK2;g.font='400 16px '+FB;L2.forEach(function(s){y+=19;g.fillText(s,P,y);y+=2;});}
y+=24;g.fillStyle=INK;g.fillRect(P,y,W-2*P,1);
rows.forEach(function(r){y+=8;g.fillStyle='#56554f';g.font='400 13px '+FM;g.fillText(r.d,P,y+15);g.fillStyle=INK;g.font='400 15px '+FB;r.L.forEach(function(s,j){g.fillText(s,P+DW,y+15+j*21);});y+=r.L.length*21+8;g.fillStyle=LINE;g.fillRect(P,y,W-2*P,1);});
y+=20;g.fillStyle='#45443f';g.font='400 12.5px '+FU;sl.forEach(function(s,j){g.fillText(s,P,y+j*17);});y+=(Math.max(sl.length,1)-1)*17;
g.fillStyle='#56554f';g.font='400 12px '+FM;g.fillText(addr,P,y+20);
save(cv,fig,k);
}
/* parts inside a whole (15.7, numbered 15.3 until 1 Dec 2026; 29 Oct 2026): the whole's bracket and words, the total's, the bar (an outline to the whole's low
   end, hatched to its high end) with the parts carved inside it, and each part named under it on a leader, as the page draws them */
function pngWithin(fig){
var pw=fig.querySelector('.fig-body .pw');if(!pw)return;
var k=txt(fig.querySelector('.fig-k')),t1=txt(fig.querySelector('.fig-title')),t2=txt(fig.querySelector('.fig-sub'));
var dl=(/Data: (.+)\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1],src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var srcT=dl||(sc?txt(sc).replace(/\s*\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\/\//,'');
var wh=pw.querySelector('.pw-whole'),to=pw.querySelector('.pw-total');if(!wh||!to)return;
var hi=+wh.getAttribute('data-hi'),lo=+wh.getAttribute('data-v'),tv=+to.getAttribute('data-v');
var words=function(e){var c=e.querySelector('.pw-lab').cloneNode(true),b=c.querySelector('b'),bt=txt(b);if(b)b.remove();return{b:bt,r:txt(c)};},LW=words(wh),LT=words(to);
var parts=[].map.call(pw.querySelectorAll('.pw-part'),function(p){var r=pw.querySelector('.pw-row[data-k="'+p.getAttribute('data-k')+'"]');return{v:+p.getAttribute('data-v'),top:p.classList.contains('top'),nm:txt(r&&r.querySelector('.pw-nm')),vt:txt(r&&r.querySelector('.pw-v'))};});
var W=800,P=40,S=2,cv=el('canvas'),g=cv.getContext('2d');
var FD='"Fraunces",Georgia,serif',FB='"Source Serif 4",Georgia,serif',FU='"Hanken Grotesk","Helvetica Neue",Arial,sans-serif',FM='"Fragment Mono",Menlo,monospace';
var WINE='#7a1f2b',TINT='#d2d1cc',INK='#171716',INK2='#45443f',RULE='#8c8a84',LINE='#e1e0db';
var CW=W-2*P,X=function(v){return P+v/hi*CW;},BH=36,RH=26,G=14;
g.font='500 24px '+FD;var L1=wrap(g,t1,W-2*P);g.font='400 16px '+FB;var L2=t2?wrap(g,t2,W-2*P):[];
var chartH=22+10+22+10+BH+G+parts.length*RH;
var sl=srcLines(g,srcT,W-2*P,FU);
var H=P+18+L1.length*31+(L2.length?6+L2.length*21:0)+24+chartH+20+56+(Math.max(sl.length,1)-1)*17;
cv.width=W*S;cv.height=H*S;g.scale(S,S);g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
var y=P;g.textBaseline='alphabetic';g.fillStyle='#56554f';g.font='400 13px '+FM;g.fillText(k,P,y+12);y+=22;
g.fillStyle=INK;g.font='500 24px '+FD;L1.forEach(function(s){y+=28;g.fillText(s,P,y);y+=3;});
if(L2.length){y+=6;g.fillStyle=INK2;g.font='400 16px '+FB;L2.forEach(function(s){y+=19;g.fillText(s,P,y);y+=2;});}
y+=24;
var brk=function(x0,x1,yy){g.strokeStyle=INK2;g.lineWidth=1;g.beginPath();g.moveTo(x0+0.5,yy+5);g.lineTo(x0+0.5,yy+0.5);g.lineTo(x1-0.5,yy+0.5);g.lineTo(x1-0.5,yy+5);g.stroke();};
var say=function(L,x,yy,right){g.font='600 14px '+FU;var bw=g.measureText(L.b+' ').width;g.font='400 14px '+FU;var rw=g.measureText(L.r).width,x0=right?x-bw-rw:x;g.fillStyle=INK;g.font='600 14px '+FU;g.fillText(L.b,x0,yy);g.fillStyle=INK2;g.font='400 14px '+FU;g.fillText(L.r,x0+bw,yy);};
say(LW,P+CW,y+15,true);y+=22;brk(P,P+CW,y);y+=10;
say(LT,P,y+15,false);y+=22;brk(P,X(tv),y);y+=10;
var yb=y;
g.save();g.beginPath();g.rect(X(lo),yb,X(hi)-X(lo),BH);g.clip();g.strokeStyle=RULE;g.lineWidth=1.5;for(var i=-BH;i<X(hi)-X(lo)+BH;i+=6){g.beginPath();g.moveTo(X(lo)+i,yb+BH);g.lineTo(X(lo)+i+BH,yb);g.stroke();}g.restore();
var at=0;parts.forEach(function(p,i){p.x0=X(at);at+=p.v;p.x1=X(at);g.fillStyle=p.top?WINE:TINT;g.fillRect(p.x0+(i?0.6:1.5),yb+1.5,Math.max(1,p.x1-p.x0-(i?1.2:2.1)),BH-3);});
g.strokeStyle=RULE;g.lineWidth=1.5;g.strokeRect(P+0.75,yb+0.75,CW-1.5,BH-1.5);g.beginPath();g.moveTo(X(lo),yb);g.lineTo(X(lo),yb+BH);g.stroke();
var lx=X(at)+18;
parts.slice().reverse().forEach(function(p,i){var ry=yb+BH+G+i*RH+RH/2,cx=(p.x0+p.x1)/2;
g.strokeStyle=p.top?WINE:RULE;g.lineWidth=1;g.beginPath();g.moveTo(cx,yb+BH+2);g.lineTo(cx,ry);g.lineTo(lx-6,ry);g.stroke();
g.font=(p.top?'600':'400')+' 14px '+FU;g.fillStyle=p.top?INK:INK2;g.fillText(p.nm,lx,ry+5);var nw=g.measureText(p.nm).width;
g.font=(p.top?'700 15px ':'400 14px ')+FU;g.fillStyle=p.top?WINE:INK;g.fillText(p.vt,lx+nw+10,ry+5);});
y=yb+BH+G+parts.length*RH;
y+=14;g.fillStyle=LINE;g.fillRect(P,y,W-2*P,1);y+=22;
g.fillStyle='#45443f';g.font='400 12.5px '+FU;sl.forEach(function(s,j){g.fillText(s,P,y+j*17);});y+=(Math.max(sl.length,1)-1)*17;
g.fillStyle='#56554f';g.font='400 12px '+FM;g.fillText(addr,P,y+20);
save(cv,fig,k);
}
/* hovering a part, or its name, lights both and dims the rest (15.7) */
function pwLit(pw,key){[].forEach.call(pw.querySelectorAll('[data-k]'),function(x){x.classList.toggle('lit',x.getAttribute('data-k')===key);});pw.classList.toggle('has-lit',key!=null);}
D.addEventListener('pointerover',function(e){var pw=e.target.closest?e.target.closest('.figure .pw'):null;if(!pw)return;var t=e.target.closest('[data-k]');pwLit(pw,t&&pw.contains(t)?t.getAttribute('data-k'):null);});
D.addEventListener('pointerout',function(e){var pw=e.target.closest?e.target.closest('.figure .pw'):null;if(pw&&!(e.relatedTarget&&pw.contains(e.relatedTarget)))pwLit(pw,null);});
/* two series side by side (the pairs mode of columns, 1 Dec 2026): the legend, the gridlines and their labels, two columns a
   group in the series' gray and tint (the marked one wine), the printed values over their groups, the labels under the baseline */
function pngPairs(fig){
var cs=[].slice.call(fig.querySelectorAll('.cols.pairs .col.pair')),labs=fig.querySelectorAll('.cols-lab span');if(!cs.length)return;
var keys=[].map.call(fig.querySelectorAll('.cols-key span'),txt),hv=function(e){return e?parseFloat(e.style.getPropertyValue('--h'))||0:0;};
var rows=cs.map(function(r,i){var bs=r.querySelectorAll('.pv:not(.pv-off) b'),is=r.querySelectorAll('.pb i');return{l:txt(labs[i]),ha:hv(is[0]),hb:hv(is[1]),va:txt(bs[0]),vb:txt(bs[1]),ta:!!(is[0]&&is[0].classList.contains('top')),tb:!!(is[1]&&is[1].classList.contains('top'))};});
var grid=[].map.call(fig.querySelectorAll('.cols-grid'),function(s){return{g:parseFloat(s.style.getPropertyValue('--g'))||0,t:s.getAttribute('data-t')||''};});
var k=txt(fig.querySelector('.fig-k')),t1=txt(fig.querySelector('.fig-title')),t2=txt(fig.querySelector('.fig-sub'));
var src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var dl=(/Data: (.+)\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1];
var srcT=dl||(sc?txt(sc).replace(/\s*\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\/\//,'');
var W=800,P=40,S=2,cv=el('canvas'),g=cv.getContext('2d');
var FD='"Fraunces",Georgia,serif',FB='"Source Serif 4",Georgia,serif',FU='"Hanken Grotesk","Helvetica Neue",Arial,sans-serif',FM='"Fragment Mono",Menlo,monospace';
var WINE='#7a1f2b',TINT='#d2d1cc',INK='#171716',INK2='#45443f',GRAY='#8c8a84',LINE='#e1e0db';
g.font='500 24px '+FD;var L1=wrap(g,t1,W-2*P);g.font='400 16px '+FB;var L2=t2?wrap(g,t2,W-2*P):[];
var x0=P+(grid.length?70:0),n=rows.length,cw=Math.min(120,(W-P-x0-(n-1)*18)/n),sp=(W-P-x0-n*cw)/(n+1),bw=(cw-4)/2;
g.font='400 13.5px '+FU;var LL=rows.map(function(r){return wrap(g,r.l,cw+sp-6);});
var chartH=26+44+190+10+Math.max.apply(null,LL.map(function(l){return l.length;}))*18;
var sl=srcLines(g,srcT,W-2*P,FU);
var H=P+18+L1.length*31+(L2.length?6+L2.length*21:0)+24+chartH+20+56+(Math.max(sl.length,1)-1)*17;
cv.width=W*S;cv.height=H*S;g.scale(S,S);g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
var y=P;g.textBaseline='alphabetic';g.fillStyle='#56554f';g.font='400 13px '+FM;g.fillText(k,P,y+12);y+=22;
g.fillStyle=INK;g.font='500 24px '+FD;L1.forEach(function(s){y+=28;g.fillText(s,P,y);y+=3;});
if(L2.length){y+=6;g.fillStyle=INK2;g.font='400 16px '+FB;L2.forEach(function(s){y+=19;g.fillText(s,P,y);y+=2;});}
y+=24;
var lx=P;g.font='400 13px '+FU;keys.forEach(function(s,i){g.fillStyle=i?TINT:GRAY;g.fillRect(lx,y+2,12,12);g.fillStyle=INK2;g.fillText(s,lx+18,y+13);lx+=18+g.measureText(s).width+24;});
var yb=y+26+44+190;
grid.forEach(function(q){var gy=Math.round(yb-q.g*190);g.fillStyle=LINE;g.fillRect(x0,gy,W-P-x0,1);g.fillStyle='#56554f';g.font='400 12px '+FU;g.textAlign='right';g.fillText(q.t,x0-8,gy+4);g.textAlign='left';});
rows.forEach(function(r,i){var x=x0+sp*(i+1)+cw*i,cx=x+cw/2,h1=Math.max(1,r.ha*190),h2=Math.max(1,r.hb*190);
g.fillStyle=r.ta?WINE:GRAY;g.fillRect(x,yb-h1,bw,h1);g.fillStyle=r.tb?WINE:TINT;g.fillRect(x+bw+4,yb-h2,bw,h2);
if(r.va||r.vb){var vt=yb-Math.max(h1,h2)-27;[[r.va,r.ta,GRAY],[r.vb,r.tb,TINT]].forEach(function(v,j){if(!v[0])return;g.font=v[1]?'700 14px '+FU:'400 13px '+FU;var w=g.measureText(v[0]).width,tx=cx-w/2+7;g.fillStyle=v[1]?WINE:v[2];g.fillRect(tx-14,vt+j*17-9,9,9);g.fillStyle=v[1]?WINE:INK2;g.fillText(v[0],tx,vt+j*17);});}
g.textAlign='center';g.fillStyle=(r.ta||r.tb)?INK:INK2;g.font=((r.ta||r.tb)?'600 ':'400 ')+'13.5px '+FU;LL[i].forEach(function(s,j){g.fillText(s,cx,yb+20+j*18);});g.textAlign='left';});
g.fillStyle=INK;g.fillRect(x0,yb,W-P-x0,1);y+=chartH;
y+=14;g.fillStyle=LINE;g.fillRect(P,y,W-2*P,1);y+=22;
g.fillStyle='#45443f';g.font='400 12.5px '+FU;sl.forEach(function(s,j){g.fillText(s,P,y+j*17);});y+=(Math.max(sl.length,1)-1)*17;
g.fillStyle='#56554f';g.font='400 12px '+FM;g.fillText(addr,P,y+20);
save(cv,fig,k);
}
/* rows to one scale (15.8, 14 Dec 2026): each row's name, its track from zero (the band, the tint and the bar at the places the
   page drew them) with its amount after it, and its words under it, as the page draws them */
function pngScale(fig){
var sr=fig.querySelector('.fig-body .scl');if(!sr)return;
var k=txt(fig.querySelector('.fig-k')),t1=txt(fig.querySelector('.fig-title')),t2=txt(fig.querySelector('.fig-sub'));
var dl=(/Data: (.+)\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1],src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var srcT=dl||(sc?txt(sc).replace(/\s*\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\/\//,'');
var pf=function(e,p){return e?parseFloat(e.style[p])/100:null;};
var rows=[].map.call(sr.querySelectorAll('.scl-row'),function(r){var b=r.querySelector('.scl-band'),t=r.querySelector('.scl-tint');return{k:txt(r.querySelector('.scl-k')),v:txt(r.querySelector('.scl-v')),w:txt(r.querySelector('.scl-w')),f:+r.querySelector('.scl-v').style.getPropertyValue('--f'),at:pf(r.querySelector('.scl-bar'),'width'),b0:pf(b,'left'),bw:pf(b,'width'),t0:pf(t,'left'),tw:pf(t,'width'),top:r.classList.contains('top')};});
var W=800,P=40,S=2,cv=el('canvas'),g=cv.getContext('2d');
var FD='"Fraunces",Georgia,serif',FB='"Source Serif 4",Georgia,serif',FU='"Hanken Grotesk","Helvetica Neue",Arial,sans-serif',FM='"Fragment Mono",Menlo,monospace';
var WINE='#7a1f2b',SOFT='#f3e3e5',INK='#171716',INK2='#45443f',MUTED='#56554f',LINE='#e1e0db';
g.font='600 18.5px '+FB;var VW=Math.max.apply(null,rows.map(function(r){return g.measureText(r.v).width;}))+24,TW=W-2*P-VW,X=function(f){return P+f*TW;};
g.font='500 24px '+FD;var L1=wrap(g,t1,W-2*P);g.font='400 16px '+FB;var L2=t2?wrap(g,t2,W-2*P):[];
g.font='400 13px '+FU;rows.forEach(function(r){r.L=r.w?wrap(g,r.w,Math.min(W-2*P,480)):[];});
var chartH=rows.reduce(function(a,r){return a+18+6+22+(r.L.length?7+r.L.length*19:0);},0)+(rows.length-1)*28;
var sl=srcLines(g,srcT,W-2*P,FU);
var H=P+18+L1.length*31+(L2.length?6+L2.length*21:0)+24+chartH+20+56+(Math.max(sl.length,1)-1)*17;
cv.width=W*S;cv.height=H*S;g.scale(S,S);g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
var y=P;g.textBaseline='alphabetic';g.fillStyle=MUTED;g.font='400 13px '+FM;g.fillText(k,P,y+12);y+=22;
g.fillStyle=INK;g.font='500 24px '+FD;L1.forEach(function(s){y+=28;g.fillText(s,P,y);y+=3;});
if(L2.length){y+=6;g.fillStyle=INK2;g.font='400 16px '+FB;L2.forEach(function(s){y+=19;g.fillText(s,P,y);y+=2;});}
y+=24;
rows.forEach(function(r,i){if(i)y+=28;g.fillStyle=MUTED;g.font='400 12.5px '+FU;g.fillText(r.k,P,y+13);y+=24;
if(r.bw){g.fillStyle='rgba(23,23,22,0.14)';g.fillRect(X(r.b0),y+2,r.bw*TW,18);}
if(r.tw){g.fillStyle=SOFT;g.fillRect(X(r.t0),y+6,r.tw*TW,10);}
g.fillStyle=r.top?WINE:INK;g.fillRect(P,y+6,r.at*TW,10);g.fillStyle=INK2;g.fillRect(P,y-1,1,24);
g.fillStyle=r.top?WINE:INK;g.font='600 18.5px '+FB;g.fillText(r.v,X(r.f)+10,y+18);y+=22;
if(r.L.length){y+=7;g.fillStyle=INK2;g.font='400 13px '+FU;r.L.forEach(function(s,j){g.fillText(s,P,y+14+j*19);});y+=r.L.length*19;}});
y+=14;g.fillStyle=LINE;g.fillRect(P,y,W-2*P,1);y+=22;
g.fillStyle=INK2;g.font='400 12.5px '+FU;sl.forEach(function(s,j){g.fillText(s,P,y+j*17);});y+=(Math.max(sl.length,1)-1)*17;
g.fillStyle=MUTED;g.font='400 12px '+FM;g.fillText(addr,P,y+20);
save(cv,fig,k);
}
function png(fig){
if(fig.querySelector('.fig-body .scl'))return pngScale(fig);
if(fig.querySelector('.fig-body .cols.pairs'))return pngPairs(fig);
if(fig.querySelector('.fig-body .tl'))return pngTl(fig);
if(fig.querySelector('.fig-body .pw'))return pngWithin(fig);
var hb=[].slice.call(fig.querySelectorAll('.hbars .hb')),cl=[].slice.call(fig.querySelectorAll('.cols-plot .col')),cg=[].slice.call(fig.querySelectorAll('.cg-row:not(.cg-axis)'));
var kind=hb.length?'hb':cl.length?'cols':'cg',labs=fig.querySelectorAll('.cols-lab span');
var num=function(r,a){var v=r.getAttribute(a);return v==null||v===''?null:+v;};
var rows=(hb.length?hb:cl.length?cl:cg).map(function(r,i){return{l:kind==='hb'?txt(r.querySelector('.hb-l')):kind==='cols'?txt(labs[i]):txt(r.querySelector('.cg-l b')),s:kind==='cg'?txt(r.querySelector('.cg-l small')):'',v:txt(r.querySelector(kind==='hb'?'.hb-r > b':kind==='cols'?'b':'.cg-v')),n:num(r,'data-v')||0,hi:num(r,'data-hi'),ref:num(r,'data-ref'),rl:txt(r.querySelector('.hb-ref span,.col-ref span')),a:num(r,'data-a'),b:num(r,'data-b'),lo:num(r,'data-lo'),top:r.classList.contains('top'),rest:r.classList.contains('rest'),span:r.classList.contains('span'),open:r.classList.contains('open'),part:num(r,'data-part'),sub:kind==='hb'?txt(r.querySelector('.hb-s')):'',grp:kind==='hb'&&r.previousElementSibling&&r.previousElementSibling.classList.contains('hb-g')?(function(e){var c=e.cloneNode(true),t=c.querySelector('.hb-th');if(t)t.remove();return txt(c);})(r.previousElementSibling):'',term:kind==='hb'?txt(r.querySelector('.hb-t')):'',gopen:kind==='hb'&&r.previousElementSibling&&!!r.previousElementSibling.querySelector('.hb-sw.open')};});
if(!rows.length)return;
var k=txt(fig.querySelector('.fig-k')),t1=txt(fig.querySelector('.fig-title')),t2=txt(fig.querySelector('.fig-sub'));
var src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var dl=(/Data: (.+)\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1];
var srcT=dl||(sc?txt(sc).replace(/\s*\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\/\//,'');
var W=800,P=40,S=2,cv=el('canvas'),g=cv.getContext('2d');
var FD='"Fraunces",Georgia,serif',FB='"Source Serif 4",Georgia,serif',FU='"Hanken Grotesk","Helvetica Neue",Arial,sans-serif',FM='"Fragment Mono",Menlo,monospace';
var WINE='#7a1f2b',TINT='#d2d1cc',INK='#171716',INK2='#45443f',RULE='#8c8a84',LINE='#e1e0db';
var hi=function(r){return r.hi!=null?r.hi:r.n;},max=Math.max.apply(null,rows.map(hi))||1;
var vwid=function(){return Math.max.apply(null,rows.map(function(r){g.font=r.top?'700 15px '+FU:'400 13.5px '+FU;return g.measureText(r.v).width;}));};
function hatch(x,y,w,h,c){if(w<=0||h<=0)return;g.save();g.beginPath();g.rect(x,y,w,h);g.clip();g.strokeStyle=c;g.lineWidth=1.5;for(var i=-h;i<w+h;i+=6){g.beginPath();g.moveTo(x+i,y+h);g.lineTo(x+i+h,y);g.stroke();}g.restore();}
function range(r,x,y,w,h,lo,vert){var c=r.top?WINE:RULE;g.fillStyle=r.top&&!r.span?WINE:TINT;if(vert){g.fillRect(x,y+h-lo,w,lo);hatch(x,y,w,h-lo,c);}else{g.fillRect(x,y,lo,h);hatch(x+lo,y,w-lo,h,c);}g.strokeStyle=c;g.lineWidth=1.5;g.strokeRect(x+0.75,y+0.75,w-1.5,h-1.5);}
g.font='500 24px '+FD;var L1=wrap(g,t1,W-2*P);g.font='400 16px '+FB;var L2=t2?wrap(g,t2,W-2*P):[];
var lw=0,cw=0,sp=0,LL=[],hasRef=rows.some(function(r){return r.ref!=null;}),chartH;
if(kind==='hb'){g.font='400 14px '+FU;lw=Math.min(W*0.42,Math.max.apply(null,rows.map(function(r){return g.measureText(r.l).width;}))+8);chartH=rows.length*34+(hasRef?20:0);g.font='400 12.5px '+FU;rows.forEach(function(r){chartH+=(r.grp?34:0)+(r.sub?2+16*wrap(g,r.sub,W-2*P-lw-12).length:0);});}
else if(kind==='cols'){var n=rows.length;cw=Math.min(140,(W-2*P-(n-1)*18)/n);sp=(W-2*P-n*cw)/(n+1);g.font='600 13.5px '+FU;LL=rows.map(function(r){return wrap(g,r.l,cw+sp-6);});chartH=26+190+10+Math.max.apply(null,LL.map(function(l){return l.length;}))*18;}
else{g.font='600 14.5px '+FU;lw=Math.max.apply(null,rows.map(function(r){g.font='600 14.5px '+FU;var a=g.measureText(r.l).width;g.font='400 12.5px '+FU;return Math.max(a,g.measureText(r.s).width);}))+20;chartH=30+rows.length*50;}
var sl=srcLines(g,srcT,W-2*P,FU);
var H=P+18+L1.length*31+(L2.length?6+L2.length*21:0)+24+chartH+20+56+(Math.max(sl.length,1)-1)*17;
cv.width=W*S;cv.height=H*S;g.scale(S,S);g.fillStyle='#ffffff';g.fillRect(0,0,W,H);
var y=P;g.textBaseline='alphabetic';g.fillStyle='#56554f';g.font='400 13px '+FM;g.fillText(k,P,y+12);y+=22;
g.fillStyle=INK;g.font='500 24px '+FD;L1.forEach(function(s){y+=28;g.fillText(s,P,y);y+=3;});
if(L2.length){y+=6;g.fillStyle=INK2;g.font='400 16px '+FB;L2.forEach(function(s){y+=19;g.fillText(s,P,y);y+=2;});}
y+=24;
if(kind==='hb'){var th=txt(fig.querySelector('.hb-th')),tcw=0;if(th||rows.some(function(r){return r.term;})){g.font='400 13px '+FU;tcw=16+Math.max.apply(null,rows.map(function(r){return g.measureText(r.term).width;}).concat([g.measureText(th).width]));}
var x0=P+lw+12,bw=W-P-x0-Math.max(90,vwid()+14)-tcw;
rows.forEach(function(r,ri){var w=Math.max(1,hi(r)/max*bw);
if(r.grp){if(ri){g.fillStyle=LINE;g.fillRect(P,y+2,W-2*P,1);}var gy=y+12;if(r.gopen){g.save();g.beginPath();g.rect(P,gy,16,11);g.clip();g.strokeStyle=RULE;g.lineWidth=1;for(var q=-11;q<27;q+=5){g.beginPath();g.moveTo(P+q,gy+11);g.lineTo(P+q+11,gy);g.stroke();}g.restore();g.strokeStyle=RULE;g.lineWidth=1;g.strokeRect(P+0.5,gy+0.5,15,10);}g.fillStyle=INK2;g.font='500 13px '+FU;g.fillText(r.grp,r.gopen?P+24:P,gy+11);if(ri===0&&th){g.textAlign='right';g.fillStyle='#56554f';g.font='400 12.5px '+FU;g.fillText(th,W-P,gy+11);g.textAlign='left';}y+=34;}
g.textAlign='right';g.fillStyle=r.top?INK:INK2;g.font=(r.top?'600':'400')+' 14px '+FU;g.fillText(r.l,P+lw,y+16);g.textAlign='left';
if(r.part!=null){var pw=r.part/hi(r)*w;g.fillStyle=WINE;g.fillRect(x0+pw,y,w-pw,22);g.save();g.beginPath();g.rect(x0,y,pw,22);g.clip();g.strokeStyle=WINE;g.lineWidth=1;for(var q=-22;q<pw+22;q+=5){g.beginPath();g.moveTo(x0+q,y+22);g.lineTo(x0+q+22,y);g.stroke();}g.restore();g.strokeStyle=WINE;g.lineWidth=1;g.strokeRect(x0+0.5,y+0.5,w-1,21);}
else if(r.rest||r.open){g.save();g.beginPath();g.rect(x0,y,w,22);g.clip();g.strokeStyle=RULE;g.lineWidth=1;for(var i=-22;i<w+22;i+=5){g.beginPath();g.moveTo(x0+i,y+22);g.lineTo(x0+i+22,y);g.stroke();}g.restore();g.strokeRect(x0+0.5,y+0.5,w-1,21);}
else if(r.hi!=null){range(r,x0,y,w,22,r.n/r.hi*w,false);if(r.ref!=null){var rx=x0+r.ref/r.hi*w;g.fillStyle=INK;g.fillRect(rx-1,y-5,2,32);g.fillStyle=INK2;g.font='400 12.5px '+FU;g.textAlign='center';g.fillText(r.rl,rx,y+44);g.textAlign='left';}}
else{g.fillStyle=r.top?WINE:TINT;g.fillRect(x0,y,w,22);}
g.fillStyle=r.top?WINE:INK2;g.font=r.top?'700 15px '+FU:'400 13.5px '+FU;g.fillText(r.v,x0+w+10,y+16);if(r.term){g.textAlign='right';g.fillStyle='#56554f';g.font='400 13px '+FU;g.fillText(r.term,W-P,y+16);g.textAlign='left';}if(r.sub){g.fillStyle='#56554f';g.font='400 12.5px '+FU;wrap(g,r.sub,W-P-x0).forEach(function(s,j){g.fillText(s,x0,y+38+j*16);});}y+=34+(r.ref!=null?20:0)+(r.sub?2+16*wrap(g,r.sub,W-P-x0).length:0);});}
else if(kind==='cols'){var yb=y+26+190;
rows.forEach(function(r,i){var x=P+sp*(i+1)+cw*i,cx=x+cw/2,h=Math.max(1,hi(r)/max*190);
if(r.rest){g.save();g.beginPath();g.rect(x,yb-h,cw,h);g.clip();g.strokeStyle=RULE;g.lineWidth=1;for(var j=-h;j<cw+h;j+=5){g.beginPath();g.moveTo(x+j,yb);g.lineTo(x+j+h,yb-h);g.stroke();}g.restore();g.strokeRect(x+0.5,yb-h+0.5,cw-1,h-1);}
else if(r.hi!=null){range(r,x,yb-h,cw,h,r.n/r.hi*h,true);if(r.ref!=null){var ry=yb-r.ref/r.hi*h;g.fillStyle=INK;g.fillRect(x-5,ry-1,cw+10,2);g.fillStyle=INK2;g.font='400 12.5px '+FU;g.fillText(r.rl,x+cw+10,ry+4);}}
else{g.fillStyle=r.top?WINE:TINT;g.fillRect(x,yb-h,cw,h);}
g.textAlign='center';g.fillStyle=r.top?WINE:INK2;g.font=r.top?'700 15px '+FU:'400 13.5px '+FU;g.fillText(r.v,cx,yb-h-8);
g.fillStyle=r.top?INK:INK2;g.font=(r.top?'600':'400')+' 13.5px '+FU;LL[i].forEach(function(s,j){g.fillText(s,cx,yb+20+j*18);});g.textAlign='left';});
g.fillStyle=INK;g.fillRect(P,yb,W-2*P,1);y+=chartH;}
else{var vw=vwid()+16,x0=P+lw,x1=W-P-vw,lo=rows[0].lo,top=num(cg[0],'data-hi'),X=function(v){return x0+(x1-x0)*(v-lo)/((top-lo)||1);};
g.textAlign='center';g.fillStyle='#56554f';g.font='400 12px '+FU;[].forEach.call(fig.querySelectorAll('.cg-axis .cg-t span'),function(s){var p=parseFloat(s.style.left)/100;g.fillText(txt(s),x0+(x1-x0)*p,y+12);g.fillStyle=LINE;g.fillRect(Math.round(x0+(x1-x0)*p),y+22,1,rows.length*50);g.fillStyle='#56554f';});g.textAlign='left';y+=30;
var ends=[].map.call(fig.querySelectorAll('.cg-end'),txt);
rows.forEach(function(r,i){var cy=y+20,c=r.top?WINE:INK,xa=X(r.a),xb=X(r.b),d=xb<xa?-1:1,hl=r.top?11:8,hw=r.top?6:4.5;
g.fillStyle=INK;g.font=(r.top?'600':'500')+' 14.5px '+FU;g.fillText(r.l,P,cy-2);g.fillStyle='#56554f';g.font='400 12.5px '+FU;g.fillText(r.s,P,cy+15);
if(i===0&&ends.length===2){g.textAlign='center';g.fillStyle=INK2;g.font='400 12px '+FU;g.fillText(ends[0],xa,cy-12);g.fillText(ends[1],xb,cy-12);g.textAlign='left';}
g.strokeStyle=c;g.lineWidth=r.top?2.6:1.6;g.beginPath();g.moveTo(xa+d*5,cy);g.lineTo(xb-d*hl,cy);g.stroke();
g.fillStyle=c;g.beginPath();g.moveTo(xb,cy);g.lineTo(xb-d*hl,cy-hw);g.lineTo(xb-d*hl,cy+hw);g.closePath();g.fill();
g.fillStyle='#ffffff';g.strokeStyle=c;g.lineWidth=1.6;g.beginPath();g.arc(xa,cy,5,0,Math.PI*2);g.fill();g.stroke();
g.fillStyle=c;g.font=r.top?'700 15px '+FU:'400 13.5px '+FU;g.fillText(r.v,x1+16,cy+5);y+=50;});}
y+=14;g.fillStyle=LINE;g.fillRect(P,y,W-2*P,1);y+=22;
g.fillStyle='#45443f';g.font='400 12.5px '+FU;sl.forEach(function(s,j){g.fillText(s,P,y+j*17);});y+=(Math.max(sl.length,1)-1)*17;
g.fillStyle='#56554f';g.font='400 12px '+FM;g.fillText(addr,P,y+20);
save(cv,fig,k);
}
function add(acts){
if(acts.getAttribute('data-ready'))return;acts.setAttribute('data-ready','1');
var kind=acts.getAttribute('data-kind'),fig=acts.closest('.figure');if(!fig||['bars','stack','columns','change','timeline','within','explore','statement','scale-rows'].indexOf(kind)<0)return;
var tl=kind==='timeline'; /* a timeline takes a PNG but no Table: it is already its rows, each date beside its event (28 Oct 2026) */
var tb=tl?null:(acts.querySelector('.fs-tab')||el('button','fs-tab')); /* in the page from the first paint, unseen (figure(), 1 Dec 2026): it takes its word and shows as it is wired */
if(tb){tb.type='button';tb.textContent='Table';tb.removeAttribute('data-wait');tb.setAttribute('aria-pressed','false');
tb.addEventListener('click',function(){var on=!fig.classList.contains('is-table'),t=fig.querySelector('table.fig-table');fig.classList.toggle('is-table',on);if(t)t.classList.toggle('sr-only',!on);tb.setAttribute('aria-pressed',on?'true':'false');});}
var cite=acts.querySelector('.ch-cite-btn');if(tb&&!tb.parentNode)acts.insertBefore(tb,cite?cite.nextSibling:acts.firstChild);
if(kind==='explore'||kind==='statement')return; /* a statement (5 Dec 2026) takes Cite and Table too; an explorable (21 Nov 2026) takes Cite and Table: its drawing is the step the reader chose, and a PNG of one step would leave the others out */
var pb=acts.querySelector('.fs-png')||el('button','fs-png');pb.type='button';pb.textContent='PNG';pb.removeAttribute('data-wait');pb.setAttribute('aria-label','Save the figure as a PNG picture');
pb.addEventListener('click',function(){var go=function(){png(fig);};if(D.fonts&&D.fonts.ready)D.fonts.ready.then(go);else go();});
if(!pb.parentNode)acts.appendChild(pb);
}
[].forEach.call(D.querySelectorAll('.figure .fs-acts'),add);
})();
} catch (e) { console.warn('figure actions failed', e); }
/* rail toggle */
try {
(function(){
var D=document,H=D.documentElement,K='cp-rail';
var IC='<svg class="rt-ic" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M6 2.5v11"/></svg>';
function mk(cls,id,words,open){var b=D.createElement('button');b.type='button';b.className='rail-tog '+cls;b.setAttribute('aria-controls',id);b.setAttribute('aria-expanded',open?'true':'false');b.innerHTML=IC+'<span class="rt-t">'+words+'</span>';return b;}
[].forEach.call(D.querySelectorAll('nav.ch-rail'),function(n){var body=n.querySelector('.rail-body');if(!body||!body.id||n.querySelector('.rail-tog'))return;
var k=body.querySelector('.rail-on .rail-k')||body;k.appendChild(mk('rail-hide',body.id,'Hide contents',true));n.insertBefore(mk('rail-show',body.id,'Show contents',false),body);});
D.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('.ch-rail .rail-tog'):null;if(!b)return;
var off=b.classList.contains('rail-hide');H.classList.toggle('rail-off',off);try{if(off)localStorage.setItem(K,'off');else localStorage.removeItem(K);}catch(x){}
var n=b.closest('.ch-rail'),to=n&&n.querySelector(off?'.rail-show':'.rail-hide');if(to)try{to.focus({preventScroll:true});}catch(x){to.focus();}
try{window.dispatchEvent(new Event('resize'));}catch(x){}});
})();
} catch (e) { console.warn('rail toggle failed', e); }
