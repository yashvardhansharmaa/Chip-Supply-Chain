/* CHIP SUPPLY CHAIN runtime: theme, router, the specimen stage (the chapters' plates, src/plate.js), section tracking, suppliers / geopolitics views. */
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
  var VIEWS = ['home', 'stack', 'chain', 'intro', 'walk', 'briefing', 'suppliers', 'geopolitics', 'controls', 'export-controls', 'thresholds', 'exposure', 'glossary', 'sources'];
  var ALIAS = { chain: 'stack', home: 'walk', intro: 'walk', briefing: 'walk', geopolitics: 'stack', thresholds: 'controls', sources: 'stack', 'export-controls': 'controls' }; // the tab names typed as routes land on their pages // the Sources page was retired; its sources sit at the end of each chapter // the licence-thresholds tab was retired; its route lands on the board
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
  // an address on a page that is not the app's (AI Chips, "chips/#all/h200"; pages/, 22 Dec 2026) is a path from the site's root
  var OWNPAGE = /^[a-z][a-z0-9-]*\/(#|$)/;
  var away = function (h) { return OWNPAGE.test(h) ? PAGE.root + h : window.CP_PRE && window.CP_PRE.away ? window.CP_PRE.away(h) : ''; };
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
    try { if (act && !OWNPAGE.test(href)) sessionStorage.setItem(AFTER, JSON.stringify(act)); } catch (e) { }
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
    /* the kept action (go()): a filter on Suppliers, a deck at one card, a passage flashed */
    after: function (act) {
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
      if (changed || turned) Sections.currentId = null; // a new view draws its own specimen on arrival: the chain its chapter's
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
      Stage.setVisible(v === 'stack' || (v === 'walk' && PAGE.kind !== 'home') || !!(mv && mv.stage)); // the home's walk view is the drawing alone, so the stage does not show there
      if (mv && mv.activate) { try { mv.activate(); } catch (err) { console.warn('view module failed', v, err); } }
      if (v === 'suppliers') Suppliers.activate();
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
      var page = { walk: PAGE.kind === INTRO ? '/' + INTRO + '/' : '/', suppliers: '/suppliers/', controls: '/export-controls/', glossary: '/glossary/', stack: '/supply-chain/' }[v];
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
        brief: s.forShort || '',
        pending: pending,
        cite: s.cite || null, // missing: nothing is printed
        event: s.event || null
      };
    },
    /* a state's other review policies: "also" is one { status, for } or a list of them (the tools row has three policies at once) */
    alsoOf: function (s) {
      var self = this, raw = s && s.also, list = Object.prototype.toString.call(raw) === '[object Array]' ? raw : (raw ? [raw] : []);
      list = list.filter(function (a) { return a && a.status; }).map(function (a) { return { status: self.norm(a.status), scope: a.for || '', brief: a.forShort || '' }; });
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
        Codes.clear(part); Codes.mark($$(':scope > p, .law-d[open] .law dd > p', part), Codes.RULES);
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
          html += '<li class="tl-year"><div class="year-label">' + esc(y) + '</div><span class="tl-n">' + counts[y] + (counts[y] === 1 ? ' move' : ' moves') + '</span>' + '</li>';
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
          '<div class="tl-panel" id="tl-p' + i + '" hidden><p>' + esc(e.summary || '') + '</p>' + (e.detail || '') +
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
    setOpen: function (btn, open) {
      btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      btn.textContent = open ? 'Less' : 'More';
      var p = document.getElementById(btn.getAttribute('aria-controls'));
      if (p) p.hidden = !open;
      // the rule in detail starts shut each time. Opening it marks its codes and measures the page again
      var fold = p && $('.law-d', p), me = this;
      if (fold) { fold.open = false; fold.ontoggle = function () { if (fold.closest('#timeline')) { me.terms(p); me.pad(); } }; }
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
    /* a state's dates: "last change 13 Jan 2025 · published 15 Jan 2025 · compliance 15 May 2025", or, for a state dated by the day
       compliance began, "compliance from 31 Dec 2024 · effective 2 Dec 2024" (expert review F10, 24 Nov 2026). The static
       /export-controls/ page prints the same (build/modules/reference-pages.js) */
    datesText: function (st) {
      if (!st.date) return st.status === 'open' && !st.also ? 'open since 2018' : 'already in place in 2018'; // a first state that asks for a license is not open
      if (st.effective && st.effective !== st.date) return 'compliance from ' + this.fmtDate(st.date) + ' · effective ' + this.fmtDate(st.effective);
      var dates = 'last change ' + this.fmtDate(st.date); // the day of the latest change to the row, which is seldom the day its policy began
      if (st.published && st.published !== st.date) dates += ' · published ' + this.fmtDate(st.published); // the Federal Register's day
      else if (st.announced && st.announced !== st.date) dates += ' · announced ' + this.fmtDate(st.announced);
      if (st.compliance && st.compliance > st.date) dates += ' · compliance ' + this.fmtDate(st.compliance);
      return dates;
    },
    /* the pill, the stay beside it, the label, the two dates and the citation */
    /* one review policy: its pill and whom it covers, kept together on a line of their own */
    /* brief: the scope in a few words, for the narrow board beside the dated list. controls.css shows one of the two */
    polHTML: function (status, scope, cls, brief) {
      return '<span class="cf-pol"><span class="cf-pill is-' + esc(status) + (cls || '') + '">' + esc(this.STATE[status]) + '</span>' +
        (scope ? '<span class="cf-for' + (brief ? ' is-full' : '') + '">' + esc(scope) + '</span>' : '') + (brief ? '<span class="cf-for is-brief">' + esc(brief) + '</span>' : '') + '</span>';
    },
    pillHTML: function (st) {
      var self = this, word = this.STATE[st.status];
      var dates = this.datesText(st);
      var stay = this.stayText(st);
      return '<span class="cf-pills">' +
        this.polHTML(st.status, st.scope, st.suspended && !st.suspends ? ' is-suspended' : '', st.brief) +
        (st.also || []).map(function (a) { return self.polHTML(a.status, a.scope, '', a.brief); }).join('') +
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
          // its name under the masthead (scroll-margin-top in controls.css), however long the history. The history is still opening (230 ms, toggleRow),
          // and the page is not yet long enough for the last row, so the page moves when it is
          var land = function () { row.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'start' }); };
          if (reduced) land(); else setTimeout(land, 260);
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
          '<div class="tl-panel" id="' + id + '" hidden><p>' + esc(e.summary || '') + '</p>' + (e.detail || '') +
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
      host.innerHTML = '<div class="cf-scrub-h"><p class="cf-asof">What can be sold, as of <b id="cf-asof">' + esc(this.fmtDate(this.asOf)) + '</b>' +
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
     Export Controls prints the rules' own codes (D:5, FDPR, TPP, 3A090, FP16, TFLOPS). Each code's first place in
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
         a page's head (that strip) always opens below, clear of the title. A panel with room on
         neither side takes the larger one and scrolls inside it */
      var mast = $('.masthead'), top0 = (mast ? Math.max(0, mast.getBoundingClientRect().bottom) : 0) + 8;
      var above = r.top - hh - 10, roomBelow = window.innerHeight - 8 - (r.bottom + 10), roomAbove = (r.top - 10) - top0, top;
      var head = !!(btn.closest && btn.closest('.ec-a'));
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
      var all = $$('a[href], summary, button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]', scope), i = all.indexOf(b);
      for (var k = i + 1; k < all.length; k++) { var x = all[k]; if (x.tabIndex < 0 || x.closest('[hidden], [inert], details:not([open]) > :not(summary)') || !x.getClientRects().length) continue; return x; }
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
    },
    /*</find>*/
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
      addExport('.tl-bar', 'export-control timeline', function () { return (Geo.visible || DATA.timeline).map(function (e) { var o = {}; Object.keys(e).forEach(function (k) { if (k !== 'detail') o[k] = e[k]; }); return o; }); }, 'append', 'timeline'); // without the rule in detail, which is the page's own HTML
      // on the filter row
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
  /* ---------- explainer animations (figure--anim) ----------
     A film plays once, when its figure comes on screen, waits while it is off, and stops on its finished picture (the owner's
     rule, 23 Dec 2026). The captions follow it. The file runs on for a moment and fades back to its first frame, so the film
     stops at data-hold, where that fade begins (build.js). Then Replay stands at the end of the step row (.anim-replay), and a
     click on the picture does the same. A step plays from there to the end, at any time. Under reduced motion the figure opens
     on the finished picture, and the control says Play. */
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
      var still = function (fig) { return reduced || fig._user || fig._done; }; // it does not start by itself
      /* On a phone (600 px and under) a film's own labels display at about 5 px. So a phone loads the label-free film
         (data-src-phone) and the page sets the labels over it as text: .anim-labels, written by build.js phoneLabels with each
         label's place and its opacity on the poster, so nothing moves when this starts. The timing (data-track, one small file
         per film) says how each label fades, counts, moves and changes ink, sampled from the film's own code ten times a second.
         A film with no layer, a wider screen, or a track that will not load keeps the film with its own labels. */
      var phoneMQ = window.matchMedia ? matchMedia('(max-width: 600px)') : null;
      // below 390 px the labels scale with the film, which takes container-query units. A browser without them (Safari before 16)
      // gets today's film there, as src/styles.css hides the layer for it
      var smallMQ = window.matchMedia ? matchMedia('(max-width: 389.98px)') : null, cqw = !!(window.CSS && CSS.supports && CSS.supports('width', '1cqw'));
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
        var again = $('.anim-replay', fig), hold = +v.getAttribute('data-hold') || Infinity;
        fig._v = v;
        var layer = $('.anim-labels', fig), L = null, shown = false; // the phone's labels, their timing once fetched, and whether the film (not its poster) is showing
        var phone = function () { return !!(layer && phoneMQ && phoneMQ.matches && !fig._plain && (cqw || !smallMQ.matches)); };
        var src = function () { return v.getAttribute(phone() ? 'data-src-phone' : 'data-src') + '-' + theme(); };
        fig._base = src;
        // the labels at the film's time; before the film shows a frame, at the poster's (its first frame, or its last under reduced motion)
        var labels = function (at) {
          if (!L || !phone()) return;
          var t = Math.min(typeof at === 'number' ? at : shown ? v.currentTime : fig._end ? L.hold - 0.001 : 0, L.hold);
          L.items.forEach(function (it) {
            var s = labelAt(it.k, t, L.hold);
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
          var done = function (u) { if (my !== fig._req) return; var t = v.currentTime, on = !v.paused; v.src = u; v.load(); if (then) then(t, on); }; // (the place the old file had reached, and whether it was playing)
          if (!window.fetch || !window.URL || !URL.createObjectURL) { done(url); return; }
          fetch(url).then(function (r) { if (!r.ok) throw new Error(r.status); return r.blob(); })
            .then(function (b) { if (my !== fig._req) return; if (fig._blob) URL.revokeObjectURL(fig._blob); fig._blob = URL.createObjectURL(b); done(fig._blob); })
            .catch(function () { done(url); });
        };
        fig._setSrc = setSrc;
        var load = function () { if (!fig._poster) poster(); if (!fig._src) setSrc(src() + '.mp4', function (t, on) { if (on) v.play().catch(function () { }); }); }; // (a file set on a film asked to play stops it, so it is asked again)
        var show = function (i) {
          if (i === cur) return; cur = i;
          btns.forEach(function (b, j) { if (j === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current'); });
          cap.textContent = caps[i] || '';
        };
        var sync = function () { var t = v.currentTime, i = 0; for (var j = 0; j < t0s.length; j++) if (t >= t0s[j] - 0.05) i = j; show(i); };
        // the film at rest on its finished picture, or not. It is played again from there, or first played under reduced motion
        var rest = function (on) {
          fig._done = on; fig.classList.toggle('is-done', on); if (!on) return;
          var w = fig._src ? 'Replay' : 'Play'; fig.classList.remove('is-paused');
          [again, stage].forEach(function (b) { if (b) b.setAttribute('aria-label', w + ' the animation'); }); if (again) again.setAttribute('data-w', w);
        };
        var stop = function () { // (a frame lasts 0.042 s: the one showing at 0.02 s before the fade is the finished picture)
          if (fig._done || v.currentTime < hold - 0.02) return;
          rest(true); v.pause(); if (v.currentTime > hold) v.currentTime = hold;
        };
        var tick = function () { stop(); sync(); labels(); if (!v.paused) raf = requestAnimationFrame(tick); };
        v.addEventListener('play', function () { cancelAnimationFrame(raf); rest(false); fig.classList.remove('is-paused'); stage.setAttribute('aria-label', 'Pause the animation'); tick(); });
        v.addEventListener('pause', function () { cancelAnimationFrame(raf); sync(); labels(); if (!fig._done) stage.setAttribute('aria-label', 'Play the animation'); });
        v.addEventListener('timeupdate', function () { if (!v.paused) stop(); }); // where a window behind others draws no frames
        v.addEventListener('ended', function () { stop(); if (!fig._done) rest(true); });
        v.addEventListener('seeked', function () { sync(); labels(); });
        if (layer) {
          // a video shows its poster until it first plays or is sought, and again once a new file is loaded
          v.addEventListener('playing', function () { shown = true; labels(); });
          v.addEventListener('seeked', function () { shown = true; labels(); });
          v.addEventListener('emptied', function () { shown = false; labels(); });
          v.addEventListener('timeupdate', function () { labels(); });
        }
        var toggle = function () {
          var over = fig._done;
          if (v.paused) { fig._user = false; fig.classList.remove('is-paused'); } else { fig._user = true; fig.classList.add('is-paused'); }
          withTrack(function () {
            load(); if (over) { try { v.currentTime = 0; } catch (e) { } }
            if (fig._user) v.pause(); else v.play().catch(function () { });
          });
        };
        stage.addEventListener('click', toggle);
        if (again) again.addEventListener('click', function () { stage.focus({ preventScroll: true }); toggle(); }); // the control goes as the film starts, so the focus moves to what pauses it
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
        if (reduced) { rest(true); show(btns.length - 1); }
      });
      var allPosters = function () { figs.forEach(function (fig) { if (!fig._poster && fig._setPoster) fig._setPoster(); }); };
      // theme: swap to the matching video, keeping the place (a poster not yet fetched stays unfetched)
      var swap = function (fig) {
        var v = fig._v, base = fig._base();
        if (!fig._src) { if (fig._poster) { fig._end = reduced; v.poster = base + (reduced ? '-end.jpg' : '-start.jpg'); } fig._labels(); return; }
        fig._end = !!fig._done; v.poster = base + (fig._done ? '-end.jpg' : '-start.jpg');
        fig._setSrc(base + '.mp4', function (t, playing) {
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
          else if (!v.paused) { v.pause(); if (reduced) { fig._user = true; fig.classList.add('is-paused'); } } // (under reduced motion it does not go on by itself, so it is marked)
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
    Suppliers: Suppliers, register: function (view, def) { MODULE_VIEWS[view] = def; if (Router.current === view && def.activate) def.activate(); } };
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
