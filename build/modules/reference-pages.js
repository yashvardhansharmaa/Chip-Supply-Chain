/* REFERENCE PAGES: /export-controls/ as a real page of its own, and the head and crawlable parts of /glossary/, which is the
   interactive page itself, for search engines, for citation and for anyone who reads without scripts. (/chips/ and /suppliers/
   were the other two until 22 Dec 2026.) Until 21 Oct 2026 these four addresses were forwarding pages
   (build/modules/social.js) whose canonical was the hash route, so a search engine read them as the home page.

   Each page is the view's content as plain HTML, generated from data/ with the board's states read as
   src/app.js reads them, so a weekly data edit updates it with the next build. Nothing here types a figure, rounds one or
   computes one: every number is printed as the main page prints it, with the source link and date the main page gives it. The words
   that are the main page's own (deks, labels, the board's key, the notes) are read from where the main page keeps them:
   build.js passes its strings on ctx, the template's static text is read from src/template.html, and the few client
   constants (the board's states) are read from src/app.js.

   The pages share the readable chapter pages' head, masthead, footer, type and tokens (social.js exports them, and
   build/assets/chapter-page.css is inlined with build/assets/reference-page.css after it). They open light; ?theme=dark or
   the site's saved choice turns them dark, as the chapter pages do. Each has its own canonical, the view's Open Graph and
   Twitter tags and card, structured data (a Dataset, or a DefinedTermSet for the Glossary) and a link near the top to the
   interactive view. The page's "Updated" day is its content's own (build.js page dates), and build.js lists the four in
   the sitemap (ctx.referencePages). This module runs before social.js, which skips the four views it writes.

   Since 30 Oct 2026 /glossary/ is the interactive Glossary itself, with every entry's words in its HTML: build/build.js
   writes it from src/template.html, as it writes the chapter pages, and this module gives it its head (ctx.glossaryHead)
   and the chapters each term is read in (DATA.glossaryRefs). The static copy, its columns and its lists, went with it.

   Suppliers' head, like AI Chips', takes its words and tags from here (ctx.refs) and is made in pages/ since 22 Dec 2026. */
'use strict';
const vm = require('vm');
const S = require('./social.js');
const SITE_CONFIG = require('../site.js');
const keepRanges = require('../keep-ranges.js');
const PAGE_TITLES = require('../page-titles.js');
const LATEST = require('../latest-rule.js');
const STRIP = require('../ec-strip.js');
const PRE = require('../../src/preroute.js'); // the China page's folder and its part on the firms

const BASE = S.BASE;
const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
const DAY = '{{REF:DAY}}', ASOF = '{{REF:ASOF}}'; // filled after the page is hashed for its date, so neither moves the date
const NEXT = '{{REF:NEXT}}'; // Export Controls' "Next date" row (build/latest-rule.js): it changes as days pass, so it goes in after the hash too
const PAGES = [['suppliers', 'Suppliers'], ['export-controls', 'Export Controls'], ['chips', 'AI Chips']].concat(require('../../pages/index.js').PAGES.includes('china') ? [['china', 'China']] : [], [['glossary', 'Glossary']]); // (the "Reference" list at a static page's foot)

const slug = (s) => String(s || '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
// "15 Jan 2026": day first, as the board prints its dates
const shortDate = (iso) => { const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(String(iso || '')); return m ? `${+m[3]} ${MON[+m[2] - 1]} ${m[1]}` : String(iso || ''); };
const hostOf = (u) => String(u || '').replace(/^https?:\/\//, '').split('/')[0];
const textOf = (html) => String(html || '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&#39;/g, "'").replace(/\s+/g, ' ').trim();

module.exports = function (ctx) {
  const { root, fs, path, warn, esc, data } = ctx;
  const safe = ctx.safeUrl || ((u) => (/^(https?:|mailto:|#|\/)/i.test(String(u || '').trim()) ? esc(String(u).trim()) : '#'));
  const ext = (u, text, attrs) => { const h = safe(u); return h && h !== '#' ? `<a href="${h}" target="_blank" rel="noopener"${attrs || ''}>${text}</a>` : text; };
  const template = ctx.read(path.join(root, 'src', 'template.html')) || '';
  const appSrc = ctx.read(path.join(root, 'src', 'app.js')) || '';

  /* ---------------- the main page's own words and constants ---------------- */
  // a literal from src/app.js (an object or array of plain strings and numbers), evaluated on its own with nothing in scope
  const literal = (name, re) => {
    const m = re.exec(appSrc);
    if (m) { try { return vm.runInNewContext('(' + m[1] + ')', Object.create(null), { timeout: 100 }); } catch (e) { /* reported below */ } }
    warn(`reference pages: could not read ${name} from src/app.js, so a fallback is used`);
    return null;
  };
  const STATE = literal('Geo.STATE', /\bSTATE: (\{[^}]*\})/) || { open: 'No license', restricted: 'Restricted', case: 'Case by case', denial: 'Presumption of denial', prohibited: 'Prohibited', policy: 'Policy' };
  const OLD_STATE = literal('Geo.OLD_STATE', /\bOLD_STATE: (\{[^}]*\})/) || {};
  const INSTRUMENT = literal('Geo.INSTRUMENT', /\bINSTRUMENT: (\{[^}]*\})/) || {};
  // static text in src/template.html
  const tmpl = (re, name) => { const m = re.exec(template); if (!m) { warn(`reference pages: ${name} is missing from src/template.html`); return ''; } return m[1].trim(); };
  const LEGEND = [];
  (tmpl(/<ul class="cf-legend"[^>]*>([\s\S]*?)<\/ul>/, 'the board key').match(/<li>[\s\S]*?<\/li>/g) || []).forEach((li) => {
    const m = /<span class="(cf-pill is-([a-z]+)|cf-susp)">([^<]*)<\/span><span>([\s\S]*?)<\/span>/.exec(li);
    if (m) LEGEND.push({ status: m[2] || 'suspended', word: m[3], text: m[4] });
  });

  /* ---------------- shared page furniture ---------------- */
  const manifest = new Map(S.manifest(root).map((p) => [p.slug, p]));
  const versions = S.cardVersions(root, fs, path);
  let css = '';
  for (const f of ['chapter-page.css', 'masthead.css', 'reference-page.css']) { // the masthead's sheet: build/masthead.js
    try { css += S.minCSS(fs.readFileSync(path.join(root, 'build', 'assets', f), 'utf8')); } catch (e) { warn(`reference pages: build/assets/${f} is missing, so they ship part-styled`); }
  }
  css += S.minCSS(S.footerCSS(root)); // the thin footer (src/modules/footer.css), as on every page
  const builtStr = ctx.builtStr, today = ctx.builtOn ? `${ctx.builtOn.getFullYear()}-${String(ctx.builtOn.getMonth() + 1).padStart(2, '0')}-${String(ctx.builtOn.getDate()).padStart(2, '0')}` : new Date().toISOString().slice(0, 10);
  const analytics = SITE_CONFIG.analytics ? `<script async src="https://gc.zgo.at/count.js" data-goatcounter="${esc(SITE_CONFIG.analytics)}"></script>` : '';
  const person = { '@type': 'Person', name: S.AUTHOR.name, url: S.AUTHOR.url };
  const org = { '@type': 'Organization', name: S.SITE, url: BASE };

  // a page: the head as the chapter pages have it, the masthead, the view's own head and button, the content, the footer
  function page(o) {
    const p0 = manifest.get(o.slug) || { slug: o.slug, kind: 'view', title: o.h1, eyebrow: S.SITE, line: o.description, description: o.description, route: o.route };
    const p = Object.assign({}, p0, { seo: { title: o.shareTitle || o.title, description: o.description } }); // the share tags say what the search result says
    const url = BASE + o.slug + '/', app = '../' + (p.route || o.route);
    const cta = (cls) => `<div class="cta${cls}"><a class="btn" href="${esc(app)}">Open the interactive page <span aria-hidden="true">→</span></a><p class="cta-note">${esc(o.ctaNote)}</p></div>`;
    const nav = `<nav class="refnav" aria-label="Reference pages"><span class="label">Reference</span><ul>${PAGES.map(([s, t]) => `<li>${s === o.slug ? `<span aria-current="page">${esc(t)}</span>` : `<a href="../${s}/">${esc(t)}</a>`}</li>`).join('')}</ul></nav>`;
    const main = `<header class="ch-head">
<p class="eyebrow"><b>Reference</b></p>
<h1 class="ch-title">${esc(o.h1)}</h1>
<p class="ch-lede">${o.dekHTML}</p>
<p class="ch-meta">${o.facts.map((f) => `<span>${esc(f)}</span>`).join('')}<span>Updated ${DAY}</span></p>
${o.headStrip || ''}${o.headAfter ? `<div class="cta-rows">${cta('')}${o.headAfter}</div>` : cta('')}
</header>
${o.body}
<nav class="endnav" aria-label="After the page">${cta(' cta--end')}${nav}</nav>`;
    // the day this page's content last changed: build.js keeps a hash of its text per page (page dates)
    const dates = ctx.pageDate ? ctx.pageDate('/' + o.slug + '/', main) : { published: today, modified: today };
    const day = ctx.dayStr ? ctx.dayStr(dates.modified) : builtStr;
    const footer = String(ctx.footerKey || '').split(`Updated ${builtStr}`).join(`Updated ${day}`);
    const ld = Object.assign({ '@context': 'https://schema.org' }, o.ld(url), { url, inLanguage: 'en', datePublished: dates.published, dateModified: dates.modified, isPartOf: { '@type': 'WebSite', name: S.SITE, url: BASE } });
    const body = main.split(DAY).join(esc(day)).split(ASOF).join(esc(ctx.dayStr ? ctx.dayStr(today) : today)).split(NEXT).join(o.next || '');
    return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
${o.headFirst || ''}<title>${esc(o.title)}</title>
<meta name="description" content="${esc(o.description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="author" content="${esc(S.AUTHOR.name)}">
${S.shareTags(p, versions)}
${S.ICONS}
<meta name="color-scheme" content="light dark">
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${S.FONTS}">
${S.THEME_JS}
<style>${css}${o.css || ''}</style>
${analytics}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${S.masthead ? S.masthead('../' + o.slug + '/') : S.MASTHEAD}
<main id="main" class="page ref">
${body}
</main>
<footer class="site-footer ft-row ft-static">${S.FT_MARK}${S.staticFooter(footer)}</footer>
</body>
</html>
`;
  }
  const dataset = (name, description, files, measured) => (url) => ({
    '@type': 'Dataset', name, description, creator: person, author: person, publisher: org, isAccessibleForFree: true,
    distribution: files.map((f) => ({ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: BASE + 'data/' + f })),
    variableMeasured: measured, mainEntityOfPage: url,
  });
  // the approved search title and description (build/page-titles.json), with each count in them set from the data so a weekly
  // edit keeps them right; a count the file states differently is reported, so the editor's file can be brought up to date
  const seoFor = (slug, counts) => {
    const e = PAGE_TITLES('/' + slug + '/');
    if (!e) { warn(`page titles: build/page-titles.json has no entry for /${slug}/`); return null; }
    const fix = (t) => counts.reduce((acc, [re, n, what]) => acc.replace(re, (m, k) => { if (+k !== n) warn(`page titles: /${slug}/ says ${k} ${what}, the data has ${n}; the page prints ${n}`); return m.replace(k, String(n)); }), String(t || ''));
    return { title: fix(e.title), description: fix(e.description) };
  };
  // { title, shareTitle, description } for page(): the approved words with the site name after the title, or the view's name
  const titled = (slug, counts, fallback) => { const t = seoFor(slug, counts); const name = (manifest.get(slug) || {}).title || slug; return t ? { title: `${t.title} · ${S.SITE}`, shareTitle: t.title, description: t.description } : { title: `${name} · ${S.SITE}`, shareTitle: name, description: fallback }; };
  // for the pages made in pages/ (pages/shell.js)
  ctx.refs = { titled, dataset, manifest, versions, person, org, BASE };
  // an id used twice on one page is renamed and reported, so every anchor lands where it says
  const idsFor = () => { const seen = new Set(); return (want, what) => { let id = want || 'x', k = 2; while (seen.has(id)) id = `${want}-${k++}`; if (id !== want) warn(`reference pages: two ${what} share the anchor #${want}; the second is #${id}`); seen.add(id); return id; }; };

  /* ================= /export-controls/ ================= */
  const timeline = (Array.isArray(data.timeline) ? data.timeline : ((data.timeline || {}).events || [])).slice().sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
  function controlsPage() {
    const uid = idsFor();
    const evIds = new Map(); timeline.forEach((e, i) => evIds.set(e, uid(e.id || 'entry-' + i, 'timeline entries')));
    const evById = new Map(timeline.filter((e) => e.id).map((e) => [e.id, e]));
    // the board (Geo in src/app.js): a flow's state on a date is the last state that took effect on or before it
    const raw = data.flows && (Array.isArray(data.flows) ? data.flows : data.flows.flows);
    const flows = (raw || []).filter((f) => f && f.id).slice().sort((a, b) => (a.order == null ? 99 : a.order) - (b.order == null ? 99 : b.order));
    const norm = (s) => { let k = String(s || 'open'); if (OLD_STATE[k]) k = OLD_STATE[k]; if (!STATE[k]) { warn(`reference pages: a board state "${k}" has no word, so it reads as open`); k = 'open'; } return k; };
    // the day the board's data was last checked (control-flows.json "checked"): past it nothing moves on its date alone, as on
    // the interactive board (Geo.stateAt in src/app.js, final QA B3)
    const lastEv = timeline.length ? String(timeline[timeline.length - 1].date) : today;
    const checked = data.flows && !Array.isArray(data.flows) && /^\d{4}-\d{2}-\d{2}$/.test(String(data.flows.checked || '')) ? String(data.flows.checked) : lastEv;
    // a state's other review policies: one { status, for } or a list of them (Geo.alsoOf in src/app.js)
    const alsoOf = (s) => { const raw = s && s.also, l = (Array.isArray(raw) ? raw : raw ? [raw] : []).filter((a) => a && a.status).map((a) => ({ status: norm(a.status), scope: a.for || '' })); return l.length ? l : null; };
    const stateAt = (f, date) => {
      const st = (f.states || []).slice().sort((a, b) => (String(a.date) < String(b.date) ? -1 : String(a.date) > String(b.date) ? 1 : 0));
      const upTo = String(date) > checked ? checked : date;
      let out = null, due = null; st.forEach((s) => { if (!s || !s.date) return; if (s.date <= upTo) out = s; else if (s.date <= date && !due) due = s; });
      const s = out || (f.initial && typeof f.initial === 'object' ? f.initial : null);
      const pending = due ? { date: due.date } : null;
      if (!s) { const k = norm(typeof f.initial === 'string' ? f.initial : 'open'); return { status: k, label: STATE[k], date: null, announced: null, published: null, effective: null, compliance: null, suspendedUntil: null, suspends: '', suspended: false, unconfirmed: false, also: null, scope: '', pending, cite: null, event: null }; }
      const until = s.suspendedUntil ? String(s.suspendedUntil) : null, holds = !!until && until >= String(date), unconfirmed = !!until && !holds && until >= checked;
      const k = norm(until && !holds && !unconfirmed && s.resumes ? s.resumes : s.status);
      return { status: k, label: s.label || STATE[k], date: out ? out.date : (s.date || null), announced: s.announced || null, published: s.published || null, effective: s.effective || null, compliance: s.compliance || null, suspendedUntil: until, suspends: s.suspends || '', suspended: holds || unconfirmed, unconfirmed, also: alsoOf(s), scope: s.for || '', pending, cite: s.cite || null, event: s.event || null };
    };
    const stayText = (st) => { if (!st.suspended || !st.suspendedUntil) return ''; const d = shortDate(st.suspendedUntil), w = st.suspends || ''; return `${w ? w + ' suspended' : 'Suspended'} until ${d}${st.unconfirmed ? ', extension not confirmed' : ''}`; }; // the end date is the stay's, never the measure's (src/app.js Geo.stayText)
    const citeText = (c) => (c ? [c.fr, c.cfr].filter(Boolean).join(' · ') : '');
    const cite = (c) => { const t = citeText(c) || (c && c.url ? hostOf(c.url) : ''); return t ? (c && c.url ? ext(c.url, esc(t)) : esc(t)) : ''; };
    const first = timeline.length ? String(timeline[0].date).slice(0, 4) : '2018';
    const flowHTML = (f) => {
      const st = stateAt(f, today), word = STATE[st.status];
      // the dates as the interactive board prints them (Geo.datesText in src/app.js): a state dated by the day compliance began
      // names the day the rule took effect, and a later compliance day follows the effective one (expert review F10)
      let when = st.date ? 'last change ' + shortDate(st.date) : st.status === 'open' && !st.also ? `open since ${first}` : `already in place in ${first}`;
      if (st.date && st.effective && st.effective !== st.date) when = 'compliance from ' + shortDate(st.date) + ' · effective ' + shortDate(st.effective);
      else {
        if (st.published && st.date && st.published !== st.date) when += ' · published ' + shortDate(st.published); // the Federal Register's day
        else if (st.announced && st.date && st.announced !== st.date) when += ' · announced ' + shortDate(st.announced);
        if (st.date && st.compliance && st.compliance > st.date) when += ' · compliance ' + shortDate(st.compliance);
      }
      const stay = stayText(st);
      const ev = st.event && evById.get(st.event);
      return `<li class="row" id="${uid('flow-' + slug(f.id), 'board rows')}"><div><h3 class="row-h">${esc(f.name || f.id)}</h3>${f.route ? `<p class="row-meta">${esc(f.route)}</p>` : ''}</div>`
        + `<div class="row-body"><p><span class="pill is-${esc(st.status)}${st.suspended && !st.suspends ? ' is-suspended' : ''}">${esc(word)}</span>${st.scope ? `<span class="susp">${esc(st.scope)}</span>` : ''}`
        + (st.also || []).map((a) => ` <span class="pill is-${esc(a.status)}">${esc(STATE[a.status])}</span>${a.scope ? `<span class="susp">${esc(a.scope)}</span>` : ''}`).join('')
        + `${stay ? `<span class="susp">${esc(stay)}</span>` : ''}${st.pending ? `<span class="susp">Change due ${esc(shortDate(st.pending.date))}, not confirmed</span>` : ''}</p>`
        + (st.label && st.label !== word ? `<p class="row-lead">${esc(st.label)}</p>` : '')
        + `<p class="row-meta">${esc(when)}${citeText(st.cite) || (st.cite && st.cite.url) ? ` · ${cite(st.cite)}` : ''}${ev ? ` · <a class="src-a" href="#${evIds.get(ev)}">Entry in the timeline</a>` : ''}</p>`
        + (f.what ? `<p class="row-fine">${esc(f.what)}</p>` : '') + '</div></li>';
    };
    const key = LEGEND.length ? `<ul class="key" aria-label="What each state means">${LEGEND.map((l) => `<li>${l.status === 'suspended' ? `<span class="susp">${esc(l.word)}</span>` : `<span class="pill is-${esc(l.status)}">${esc(l.word)}</span>`}<span>${esc(l.text)}</span></li>`).join('')}</ul>` : '';
    const board = flows.length ? `<section class="ref-sec" aria-labelledby="board"><h2 class="ref-h2" id="board">What can be sold <small>On ${ASOF}${today > checked ? ` · data checked ${esc(ctx.dayStr ? ctx.dayStr(checked) : checked)}` : ''}</small></h2>${key}<ol class="ledger">${flows.map(flowHTML).join('')}</ol></section>` : '';

    // the timeline, oldest first, by year (Geo.renderTimeline): each entry with its date, actor, kind, title, summary and source
    const instWord = (v) => { const k = String(v || ''); if (!k) return ''; if (INSTRUMENT[k]) return INSTRUMENT[k]; const w = k.replace(/-/g, ' '); return w.charAt(0).toUpperCase() + w.slice(1); };
    const years = [];
    timeline.forEach((e) => { const y = String(e.date || '').slice(0, 4); let g = years[years.length - 1]; if (!g || g.y !== y) years.push(g = { y, rows: [] }); g.rows.push(e); });
    const effText = (e) => {
      const ds = (Array.isArray(e.effectiveDates) && e.effectiveDates.length ? e.effectiveDates : (e.effectiveDate ? [e.effectiveDate] : [])).filter((d) => /^\d{4}-\d{2}-\d{2}$/.test(String(d)));
      const days = ds.length === 1 && ds[0] === e.date && !e.complianceDate ? [] : ds;
      const sameY = days.every((d) => d.slice(0, 4) === days[0].slice(0, 4)), sameM = sameY && days.every((d) => d.slice(0, 7) === days[0].slice(0, 7));
      const parts = days.map((d, i) => { const last = i === days.length - 1, full = shortDate(d); return sameM && !last ? String(+d.slice(8, 10)) : sameY && !last ? full.slice(0, -5) : full; });
      const out = [];
      if (parts.length) out.push('effective ' + (parts.length > 1 ? parts.slice(0, -1).join(', ') + ' and ' + parts[parts.length - 1] : parts[0]));
      if (e.complianceDate) out.push('compliance ' + shortDate(e.complianceDate));
      return out.join(' · ');
    };
    const entry = (e) => {
      const eff = effText(e);
      const ct = citeText({ fr: e.frCitation, cfr: e.cfr }), host = e.source ? hostOf(e.source) : '';
      const cu = (e.cite && e.cite.url) || e.source; // the legal citation's own text when the data gives it (cite.url)
      const src = e.source ? (ct ? `${ext(cu, esc(ct))}${cu !== e.source ? ` · ${ext(e.source, esc(host))}` : `<span class="host">${esc(host)}</span>`}` : ext(e.source, esc(host))) : esc(ct);
      return `<li class="row ev" id="${evIds.get(e)}"><p class="row-meta"><b>${esc(shortDate(e.date))}</b>${eff ? `<span class="eff">${esc(eff)}</span>` : ''}${esc(e.actor || '')}</p>`
        + `<div class="row-body"><p class="ev-tags">${[e.category, instWord(e.instrument)].filter(Boolean).map(esc).join(' · ')}</p><h4>${esc(e.title)}</h4>`
        + (e.gist ? `<p class="gist">${esc(e.gist)}</p>` : '') + (e.summary ? `<p class="sum">${esc(e.summary)}</p>` : '') + (ctx.ruleDetail ? ctx.ruleDetail.html(e.id, (id) => '#' + evIds.get(timeline.find((x) => x.id === id))) : '')
        + (src ? `<p class="row-src">${src}</p>` : '') + '</div></li>';
    };
    const last = timeline.length ? String(timeline[timeline.length - 1].date).slice(0, 4) : first;
    const tl = timeline.length ? `<section class="ref-sec" aria-labelledby="timeline"><h2 class="ref-h2" id="timeline">The timeline of AI chip export controls, ${esc(first)} to ${esc(last)} <small>${timeline.length} entries</small></h2>`
      + `<nav class="jump" aria-label="Years"><ol>${years.map((g) => `<li><a href="#year-${g.y}">${esc(g.y)}</a><span class="n">${g.rows.length}</span></li>`).join('')}</ol></nav>`
      + years.map((g) => `<h3 class="ref-h3" id="${uid('year-' + g.y, 'years')}">${esc(g.y)}<small>${g.rows.length} ${g.rows.length === 1 ? 'move' : 'moves'}</small></h3><ol class="ledger">${g.rows.map(entry).join('')}</ol>`).join('') + '</section>' : '';

    // the latest rule and the next date, under the button (build/latest-rule.js): each row links to its entry in the timeline below
    const lr = LATEST.rows(LATEST.pick(data, today), { esc, safe, cls: 'latest', nextToken: NEXT, entryHref: (e) => '#' + esc(evIds.get(e)) });
    // the history strip from 2018 to today, as the interactive page has it under its standfirst (build/ec-strip.js), drawn by the
    // same script and sheet (src/modules/ec-strip.js and .css), each mark linking to its entry below. The script follows the
    // strip and draws it where it stands, before the first paint (28 Nov 2026; it waited for the whole file until then, and
    // the page had painted the list by that time)
    const stripHTML = STRIP.html(data, { esc, warn, href: (e) => '#' + esc(evIds.get(e)) });
    const stripJS = ctx.read(path.join(root, 'src', 'modules', 'ec-strip.js')) || '';
    return page({
      slug: 'export-controls', route: '#/controls', h1: 'Export Controls',
      headStrip: (stripHTML ? stripHTML + (stripJS ? `<script>${stripJS.replace(/<\/script/gi, '<\\/script')}</script>` : '') : '')
        // paper shows every rule in detail: opened just before the page prints, and shut again after (Chrome prints a closed fold empty)
        + `<script>(function(){var o=[];addEventListener('beforeprint',function(){[].forEach.call(document.querySelectorAll('.law-d:not([open])'),function(d){d.open=true;o.push(d)})});addEventListener('afterprint',function(){o.splice(0).forEach(function(d){d.open=false})})})()</script>`,
      css: S.minCSS((ctx.read(path.join(root, 'src', 'modules', 'ec-strip.css')) || '') + '\n.ref .ch-head { max-width: none; }\n.ref .ch-head > :not(.ec-a) { max-width: 52rem; }\n.ref .ch-head .ec-a { margin: 30px 0 34px; }'),
      headAfter: lr.html ? lr.html + LATEST.SCRIPT : '', next: lr.next,
      ...titled('export-controls', [[/since (\d{4})/g, +first, 'as the first year']], ctx.controlsDek || ''),
      dekHTML: esc(ctx.controlsDek || ''),
      facts: [`${flows.length} rows on the board`, `${timeline.length} entries`],
      ctaNote: `The interactive page moves the board to any date since ${first}.`,
      // the firms' China revenue was this page's last section until 22 Dec 2026 (#china-revenue, a firm at #ex-<slug>): its old
      // addresses go to the China page before anything paints, by the rule src/preroute.js away() has for the home page's
      headFirst: `<script>(function(){var go=function(){var f=/^#ex-([a-z0-9-]+)$/i.exec(location.hash);if(f||location.hash==='#china-revenue')location.replace('../${PRE.CHINA}/'+location.search+'#'+(f?'ex-'+f[1].toLowerCase():'${PRE.FIRMS}'));};go();addEventListener('hashchange',go);})();</script>\n`,
      body: board + tl,
      ld: dataset('AI chip export controls', `The main export-control moves on AI chips and chipmaking since ${first} (${timeline.length} entries, each with its legal citation and source), and the state of ${flows.length} kinds of trade under them.`,
        ['export-controls-timeline.json', 'control-flows.json'], ['Date', 'Actor', 'Legal citation', 'License outcome']),
    });
  }

  /* ================= /glossary/ =================
     Since 30 Oct 2026 /glossary/ is the interactive Glossary itself, with every entry's words in its HTML (build/build.js
     writes it from src/template.html, as it writes the chapter pages). This module gives it what the static copy had: the
     chapters each term is read in (DATA.glossaryRefs, which the Glossary prints) and its head, with the approved title and
     description, the canonical, the Glossary's share card and the DefinedTermSet of every term (ctx.glossaryHead) */
  function glossaryPage() {
    const glossary = (ctx.data.glossary || ctx.readJSON(path.join(root, 'data', 'glossary.json'), []) || []).filter((g) => g && g.term);
    const terms = glossary.slice().sort((a, b) => a.term.localeCompare(b.term));
    // the chapters each term appears in, found as the Glossary finds its passages (src/modules/lookup.js): the term and its other
    // names, matched in the paragraphs and list items of each chapter's own text, a short name with capitals only as written
    const chapters = (ctx.all || []).filter((c) => c.rendered);
    const corpus = chapters.map((c) => {
      const r = c.rendered, html = [r.first, r.plain, r.inShort, r.prose].join('\n') // the prose holds the card, after the lead (build.js withCard)
        .replace(/<figure\b[\s\S]*?<\/figure>/g, ' ').replace(/<table\b[\s\S]*?<\/table>/g, ' ')
        .replace(/<sup class="cite(?:-sep)?">[\s\S]*?<\/sup>/g, '').replace(/<span class="(?:chip|lead-cn)"[^>]*>[\s\S]*?<\/span>/g, ' ');
      const paras = []; html.replace(/<(p|li)\b[^>]*>([\s\S]*?)<\/\1>/g, (m, t, inner) => { const s = textOf(inner).replace(/\s+([.,;:])/g, '$1'); if (s.length > 40) paras.push(s); return m; });
      return { c, paras };
    });
    const regex = (patterns) => {
      const parts = patterns.map((p) => {
        p = String(p).trim(); if (!p) return null;
        let e = p.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
        const bounded = /^[A-Za-z0-9]/.test(p) && /[A-Za-z0-9)]$/.test(p);
        if (p.length <= 4 && /[A-Z]/.test(p)) e = e.split('').map((ch) => (/[a-z]/i.test(ch) ? (/[A-Z]/.test(ch) ? ch : '[' + ch + ch.toUpperCase() + ']') : ch)).join('');
        return bounded ? '\\b' + e + '(?![A-Za-z0-9])' : e;
      }).filter(Boolean);
      if (!parts.length) return null;
      const short = patterns.some((p) => String(p).trim().length <= 4 && /[A-Z]/.test(p));
      return new RegExp(parts.join('|'), short ? '' : 'i');
    };
    const chapterOf = new Map(chapters.map((c) => [c.id, c]));
    // the chapters each term is read in: its own chapter, then the others whose text uses it. The Glossary prints these lines
    // (src/modules/lookup.js reads them from DATA.glossaryRefs, keyed by the term's own address)
    data.glossaryRefs = {};
    terms.forEach((g) => {
      // the other names the Glossary list searches by (build.js, the Glossary's rows): three letters or more, and not a plain lower-case word
      const akas = String(g.aka || '').split(/[;,]/).map((x) => x.trim()).filter((x) => x.length >= 3 && x.toLowerCase() !== g.term.toLowerCase() && !/^[a-z]+$/.test(x));
      const re = regex([g.term].concat(akas));
      const home = g.chapter && chapterOf.get(g.chapter);
      const used = re ? corpus.filter((k) => k.c !== home && k.paras.some((x) => re.test(x))).map((k) => k.c) : [];
      if (home || used.length) data.glossaryRefs['gl-' + slug(g.term)] = [home ? home.id : '', used.map((c) => c.id)];
    });
    // the page's head: as the static copy had it, with each term's address now its entry's (#gl-<slug>)
    const firstWord = (terms.find((g) => /^[A-Za-z]/.test(g.term)) || terms[0] || { term: '' }).term, lastWord = (terms[terms.length - 1] || { term: '' }).term;
    const t = titled('glossary', [[/(\d+) terms/, terms.length, 'terms']], `Plain definitions of ${terms.length} terms from the AI chip supply chain, from ${firstWord} to ${lastWord}.`);
    const p0 = manifest.get('glossary') || { slug: 'glossary', kind: 'view', title: 'Glossary', eyebrow: S.SITE, line: t.description, description: t.description, route: '#/glossary' };
    const p = Object.assign({}, p0, { seo: { title: t.shareTitle, description: t.description } }); // the share tags say what the search result says
    const url = BASE + 'glossary/';
    ctx.glossaryHead = (dates) => {
      const ld = {
        '@context': 'https://schema.org', '@type': 'DefinedTermSet', '@id': url + '#terms', name: 'Glossary of the AI chip supply chain', description: `Plain definitions of ${terms.length} terms from the AI chip supply chain.`,
        author: person, publisher: org, mainEntityOfPage: url,
        hasDefinedTerm: terms.map((g) => {
          const akas = String(g.aka || '').split(/[;,]/).map((x) => x.trim()).filter(Boolean);
          return Object.assign({ '@type': 'DefinedTerm', name: g.term, description: g.plain, url: url + '#gl-' + slug(g.term) }, akas.length ? { alternateName: akas } : {}); // nested in the set, so each term needs no id or set of its own
        }),
        url, inLanguage: 'en', datePublished: dates.published, dateModified: dates.modified, isPartOf: { '@type': 'WebSite', name: S.SITE, url: BASE },
      };
      return `<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="author" content="${esc(S.AUTHOR.name)}">
${S.shareTags(p, versions)}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
    };
    return null; // build/build.js writes the page
  }

  /* ---------------- write ---------------- */
  // the pages in pages/ (AI Chips, Suppliers, China) and the Glossary are written by build/build.js
  const built = require('../../pages/index.js').PAGES.map((d) => [d, () => null]).concat([['export-controls', controlsPage], ['glossary', glossaryPage]]);
  ctx.referencePages = [];
  const sizes = [];
  for (const [s, make] of built) {
    const html = make();
    ctx.referencePages.push('/' + s + '/');
    if (html === null) continue; // build/build.js writes them (glossaryPage, pages/)
    const dir = path.join(root, 'dist', s);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'index.html'), keepRanges(html));
    const kb = Buffer.byteLength(html) / 1024;
    sizes.push(`${s} ${kb.toFixed(0)} KB`);
    if (kb > 400) warn(`reference page /${s}/ weighs ${kb.toFixed(0)} KB, over the 400 KB budget`);
    if (/<button\b(?![^>]*\bclass="theme-toggle")/.test(html)) warn(`reference page /${s}/ carries a button from the app`); // the masthead's theme button is the page's own (build/masthead.js)
    if (/\{\{REF:/.test(html)) warn(`reference page /${s}/ kept a placeholder`);
  }
  console.log('reference pages: ' + sizes.join(' · '));
  return {};
};
