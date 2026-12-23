/* REFERENCE PAGES: /export-controls/ as a real page of its own, and the heads and crawlable parts of /suppliers/ and
   /glossary/, which are the interactive pages themselves, for search engines,
   for citation and for anyone who reads without scripts. (/chips/ was the fourth until 22 Dec 2026; it is made by pages/chips/ now,
   and takes its head's words and tags from here, ctx.refs.) Until 21 Oct 2026 these four addresses were forwarding pages
   (build/modules/social.js) whose canonical was the hash route, so a search engine read them as the home page.

   Each page is the view's content as plain HTML, generated from data/ through the same helpers the main page uses (the
   revenue as build.js prints it, the China share as build/exposure.js names it, the board's states as src/app.js reads
   them), so a weekly data edit updates it with the next build. Nothing here types a figure, rounds one or computes one:
   every number is printed as the main page prints it, with the source link and date the main page gives it. The words
   that are the main page's own (deks, labels, the board's key, the notes) are read from where the main page keeps them:
   build.js passes its strings on ctx, the template's static text is read from src/template.html, and the few client
   constants (country names, the stage order) are read from src/app.js.

   The pages share the readable chapter pages' head, masthead, footer, type and tokens (social.js exports them, and
   build/assets/chapter-page.css is inlined with build/assets/reference-page.css after it). They open light; ?theme=dark or
   the site's saved choice turns them dark, as the chapter pages do. Each has its own canonical, the view's Open Graph and
   Twitter tags and card, structured data (a Dataset, or a DefinedTermSet for the Glossary) and a link near the top to the
   interactive view. The page's "Updated" day is its content's own (build.js page dates), and build.js lists the four in
   the sitemap (ctx.referencePages). This module runs before social.js, which skips the four views it writes.

   Since 30 Oct 2026 /glossary/ is the interactive Glossary itself, with every entry's words in its HTML: build/build.js
   writes it from src/template.html, as it writes the chapter pages, and this module gives it its head (ctx.glossaryHead)
   and the chapters each term is read in (DATA.glossaryRefs). The static copy, its columns and its lists, went with it.

   Since 23 Nov 2026 /suppliers/ is the interactive Suppliers page too (owner: "when somebody clicks on supplier, the map to be
   the actual first thing which they see. It should not be optional"): build/build.js writes it from src/template.html, with
   the route map first under the title, and this module gives it its head (ctx.suppliersHead: the approved title and
   description, the canonical, the Suppliers card and the Dataset), the four market positions and what each means, under
   the list's key (SUPPLIERS_DEFS), and every firm in the page's HTML for search engines and for anyone who reads without
   scripts, after the interactive parts (SUPPLIERS_STATIC; the app hides it once its own list is built). The static page's
   anchors (#stage-<segment>, #<firm>, #countries, #country-<cc>, #pos-k) are kept on those parts as data-old, and the app
   lands an old link on the same firm, segment or country (src/app.js Suppliers.landOld). */
'use strict';
const vm = require('vm');
const S = require('./social.js');
const SITE_CONFIG = require('../site.js');
const keepRanges = require('../keep-ranges.js');
const EXPOSURE = require('../exposure.js');
const PAGE_TITLES = require('../page-titles.js');
const LATEST = require('../latest-rule.js');
const STRIP = require('../ec-strip.js');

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
  const COUNTRY = Object.assign({}, ctx.COUNTRY || {}, literal('COUNTRY', /var COUNTRY = (\{[^;]*?\});/) || {});
  const cname = (c) => COUNTRY[c] || c;
  const ORDER = literal('Suppliers.ORDER', /\bORDER: (\[[^\]]*\])/) || [];
  const RANK = literal('Suppliers.RANK', /\bRANK: (\{[^}]*\})/) || { Critical: 0, Important: 1, Contested: 2, Diversified: 3 };
  // each firm's market position as readers see it, and what each means (the data keeps its four values)
  const POSITION = literal('Suppliers.POSITION', /\bPOSITION: (\{[^}]*\})/) || { Critical: 'Critical', Important: 'Important', Contested: 'Contested', Diversified: 'Diversified' };
  const POSITION_DEF = literal('Suppliers.POSITION_DEF', /\bPOSITION_DEF: (\{[^}]*\})/) || {};
  const pos = (lv) => POSITION[lv] || lv || '';
  const SHORT = literal('Suppliers.SHORT', /\bSHORT: (\{[^}]*\})/) || {};
  const STATE = literal('Geo.STATE', /\bSTATE: (\{[^}]*\})/) || { open: 'No license', restricted: 'Restricted', case: 'Case by case', denial: 'Presumption of denial', prohibited: 'Prohibited', policy: 'Policy' };
  const OLD_STATE = literal('Geo.OLD_STATE', /\bOLD_STATE: (\{[^}]*\})/) || {};
  const INSTRUMENT = literal('Geo.INSTRUMENT', /\bINSTRUMENT: (\{[^}]*\})/) || {};
  // static text in src/template.html
  const tmpl = (re, name) => { const m = re.exec(template); if (!m) { warn(`reference pages: ${name} is missing from src/template.html`); return ''; } return m[1].trim(); };
  const ladderLabel = tmpl(/id="sup-ladder-h">([^<]*)</, 'the Suppliers ladder heading');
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
<title>${esc(o.title)}</title>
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

  /* ================= /suppliers/ ================= */
  const suppliers = (data.suppliers || []).slice();
  const firmIds = new Map(); // firm name -> its anchor on /suppliers/, for the Glossary's links
  const countryIds = new Map();
  function suppliersPage() {
    const uid = idsFor();
    // the stages as the ladder groups and ranks them (Suppliers.groupStages and ladderOrder in src/app.js): fewest firms first,
    // then the stage with more dominant (Critical) firms, then chain order
    const by = {};
    suppliers.forEach((r) => { const s = by[r.category] || (by[r.category] = { name: r.category, rows: [], crit: 0 }); s.rows.push(r); if (r.chokepoint === 'Critical') s.crit++; });
    const order = ORDER.filter((c) => by[c]);
    Object.keys(by).sort().forEach((c) => { if (order.indexOf(c) < 0) order.push(c); });
    const stages = order.map((c, i) => Object.assign(by[c], { i, id: uid('stage-' + slug(c), 'stages') }));
    const ladder = stages.slice().sort((a, b) => a.i - b.i); // the list's own order, from design to power, as the app's ladder
    const rank = (r) => (RANK[r.chokepoint] != null ? RANK[r.chokepoint] : 9);
    suppliers.forEach((r) => firmIds.set(r.name, uid(slug(r.name), 'firms')));

    // a firm's revenue as the drawer prints it (Suppliers.revenueHTML): the filed figure linked to the filing, the fiscal year,
    // and about how much in dollars for a firm that does not file in dollars, with the rates behind it as the figure's title
    const revenue = (r) => {
      const s = r.revenueShown;
      if (s && s.filed) {
        return (s.href ? ext(s.href, esc(s.filed), ' class="rev-filed"') : esc(s.filed)) + (s.year ? ` (${s.group ? 'group revenue, ' : ''}${esc(s.year)})` : '')
          + (s.about ? `, <span class="rev-usd"${r.revenueUSDBasis ? ` title="${esc(r.revenueUSDBasis)}"` : ''}>${esc(s.about)}</span>` : '');
      }
      if (r.revenueUSDb != null) { const v = (r.revenueUSDb >= 10 ? r.revenueUSDb.toFixed(1) : r.revenueUSDb.toFixed(2)).replace(/0+$/, '').replace(/\.$/, ''); return '$' + v + 'B' + (r.revenueYear ? ' (' + esc(r.revenueYear) + ')' : ''); }
      return '';
    };
    const exHref = (h) => { const m = /#\/exposure\/([a-z0-9-]+)/.exec(String(h || '')); return m ? `../export-controls/#ex-${m[1]}` : '../export-controls/#china-revenue'; };
    const firm = (r) => {
      const facts = [];
      // what a dominant firm dominates (src/app.js Suppliers.domLine, the same words)
      const d = r.chokepoint === 'Critical' && r.dominantIn && r.dominantIn.product ? r.dominantIn : null;
      if (d) facts.push(['Dominant in', esc(`${d.product}, ${d.only ? 'as its only supplier' : d.share} (${[d.year, d.by].filter(Boolean).join(', ')})`) + (d.source ? ' ' + ext(d.source, 'Source') : '')]);
      if (r.shareNote) facts.push(['Share', esc(r.shareNote)]);
      if (r.founded) facts.push(['Founded', esc(r.founded)]);
      if (r.ownership) facts.push(['Ownership', esc(r.ownership)]);
      const rev = revenue(r); if (rev) facts.push(['Revenue', rev]);
      if (r.china) facts.push(['From China', `<a href="${esc(exHref(r.china.href))}">${esc(String(r.china.label).replace(/^China /, ''))}</a>`]);
      // a parent based abroad beside the firm's own home (src/app.js Suppliers.parentLine), and the sources after the first
      const par = r.parent && r.parent.country && r.parent.country !== r.country ? `, parent ${r.parent.name} (${cname(r.parent.country)})` : '';
      const where = [cname(r.country) + (r.city ? ', ' + r.city : '') + par, /^private$/i.test(r.ticker || '') ? '' : r.ticker].filter(Boolean).join(' · ');
      const more = (r.moreSources || []).filter((s) => s && s.url).map((s) => ' ' + ext(s.url, esc(s.label || 'Source'))).join('');
      const note = r.revenueShown && r.revenueShown.note ? `<p class="row-fine"><b>About the revenue figure.</b> ${esc(r.revenueShown.note)}</p>` : '';
      return `<li class="row" id="${firmIds.get(r.name)}"><div><h3 class="row-h">${esc(r.name)}${r.nativeName ? `<span class="native" lang="${/[\u3040-\u30ff]/.test(r.nativeName) ? 'ja' : /[\uac00-\ud7af]/.test(r.nativeName) ? 'ko' : /[\u4e00-\u9fff]/.test(r.nativeName) ? 'zh' : 'en'}">${esc(r.nativeName)}</span>` : ''}</h3>`
        + `<p class="row-meta">${esc(where)}</p>${r.chokepoint ? `<p class="row-meta"><span class="sr-only">Market position: </span><span class="lv lv-${esc(r.chokepoint)}"${POSITION_DEF[r.chokepoint] ? ` title="${esc(POSITION_DEF[r.chokepoint])}"` : ''}>${esc(pos(r.chokepoint))}</span></p>` : ''}</div>`
        + `<div class="row-body">${r.subcategory ? `<p class="row-lead">${esc(r.subcategory)}</p>` : ''}${r.role ? `<p>${esc(r.role)}</p>` : ''}`
        + (facts.length ? `<dl class="facts">${facts.map((f) => `<dt>${f[0]}</dt><dd>${f[1]}</dd>`).join('')}</dl>` : '') + note
        + (r.source ? `<p class="row-src">${ext(r.source, 'Source', ` aria-label="Source for ${esc(r.name)}"`)}${more}</p>` : '') + '</div></li>';
    };
    // what each country makes: the Suppliers atlas's own lines (build/modules/summary-a.js HOME_MAP), in its order, with the
    // number of firms each has in the supplier list, as the Glossary's country card counts them
    let roles = [];
    try {
      const out = require('./summary-a.js')(Object.assign({}, ctx, { warn: () => { } })) || {};
      String(out.HOME_MAP || '').replace(/class="sa-role" data-cc="([^"]+)"[^>]*><span class="sa-role-name">([\s\S]*?)<\/span><span class="sa-role-meta">([\s\S]*?)<\/span><span class="sa-role-line">([\s\S]*?)<\/span>/g, (m, cc, name, meta, line) => { roles.push({ cc, name, meta, line }); return m; });
    } catch (e) { warn('reference pages: the Suppliers atlas did not build, so /suppliers/ has no country summary: ' + e.message); }
    if (!roles.length) warn('reference pages: no country lines found in the Suppliers atlas');
    roles.forEach((c) => countryIds.set(c.cc, uid('country-' + c.cc.toLowerCase(), 'countries')));
    const countries = roles.length ? `<section class="ref-sec" aria-labelledby="countries"><h2 class="ref-h2" id="countries">What each country makes</h2><p class="ref-sub">Each country's firms are counted under the country of the firm's own headquarters.</p><dl class="cards">${roles.map((c) => {
      const n = suppliers.filter((r) => r.country === c.cc).length;
      return `<div class="card" id="${countryIds.get(c.cc)}"><dt>${c.name}</dt><dd><p class="row-meta">${c.meta}${n ? ` · ${n} ${n === 1 ? 'firm' : 'firms'} in the supplier list` : ''}</p>${c.line}.</dd></div>`;
    }).join('')}</dl></section>` : '';

    const withRev = suppliers.filter((r) => r.revenueShown && r.revenueShown.filed).length;
    /* the interactive page's own parts (23 Nov 2026). The list for search engines and for reading without scripts: the
       segments in the ladder's order, each firm as the static page had it, and what each country makes. Its ids carry the
       sup- prefix the page's other ids have (src/preroute.js OWN), and data-old the static page's own anchor, with what it
       named: data-stage, data-firm or data-cc (src/app.js Suppliers.landOld) */
    const old = (id) => ` id="sup-x-${esc(id)}" data-old="${esc(id)}"`;
    // a firm folded into this one keeps its old anchor here, so /suppliers/#ansys and #zt-systems land on Synopsys and AMD
    const folded = (r) => (r.folded || []).map((n) => `<span${old(slug(n))} data-firm="${esc(r.name)}" hidden></span>`).join('');
    const sxFirm = (r) => firm(r).replace(/^<li class="row" id="([^"]+)">/, (m, id) => `<li class="sx-row"${old(id)} data-firm="${esc(r.name)}">${folded(r)}`)
      .replace(/class="row-h"/g, 'class="sx-h"').replace(/class="row-meta"/g, 'class="sx-meta"').replace(/class="row-body"/g, 'class="sx-body"').replace(/class="row-lead"/g, 'class="sx-lead"')
      .replace(/class="row-fine"/g, 'class="sx-fine"').replace(/class="row-src"/g, 'class="sx-src"').replace(/class="facts"/g, 'class="sx-facts"').replace(/class="native"/g, 'class="sx-native"')
      .replace(/<span class="lv lv-([A-Za-z]+)"/g, '<span class="chk $1"');
    const sxStage = (st) => {
      const rows = st.rows.slice().sort((x, y) => (rank(x) - rank(y)) || String(x.name).localeCompare(String(y.name)));
      return `<section class="sx-sec" aria-labelledby="sup-x-${esc(st.id)}"><h3 class="sx-seg"${old(st.id)} data-stage="${esc(st.name)}">${esc(st.name)} <small>${st.rows.length} ${st.rows.length === 1 ? 'firm' : 'firms'}${st.crit ? ` · ${st.crit} ${esc(pos('Critical').toLowerCase())}` : ''}</small></h3><ol class="sx-list">${rows.map(sxFirm).join('')}</ol></section>`;
    };
    const sxCountries = roles.length ? `<section class="sx-sec" aria-labelledby="sup-x-countries"><h3 class="sx-seg"${old('countries')} data-at="atlas">What each country makes</h3><dl class="sx-cards">${roles.map((c) => {
      const n = suppliers.filter((r) => r.country === c.cc).length;
      return `<div${old(countryIds.get(c.cc))} data-cc="${esc(c.cc)}"><dt>${c.name}</dt><dd><p class="sx-meta">${c.meta}${n ? ` · ${n} ${n === 1 ? 'firm' : 'firms'} in the supplier list` : ''}</p>${c.line}.</dd></div>`;
    }).join('')}</dl></section>` : '';
    const STATIC = `<section class="sup-static" aria-labelledby="sup-x-h"><h2 class="label sup-x-h" id="sup-x-h">${esc(ladderLabel || 'Segments from chip design to power')}</h2>${ladder.map(sxStage).join('')}${sxCountries}</section>`;
    /* the four market positions and what each means (owner, 23 Nov 2026: "the new definition seems fine"), one calm band under
       the list's key, in the interface type; the static page's anchor #pos-k lands on it */
    const DEFS = `<dl class="sup-defs" id="sup-defs" data-old="pos-k" aria-label="Market position">${['Critical', 'Important', 'Contested', 'Diversified'].map((lv) => `<div><dt class="k-${lv}">${esc(pos(lv))}</dt><dd>${esc(POSITION_DEF[lv] || '')}</dd></div>`).join('')}</dl>`;
    // the page's head: the approved words, the canonical, the Suppliers card and the Dataset, dated by the page (build/build.js)
    const t = titled('suppliers', [[/(\d+) firms/, suppliers.length, 'firms']], `What each of the ${suppliers.length} firms in the AI chip supply chain makes, where it is based and its position in its market.`);
    const p0 = manifest.get('suppliers') || { slug: 'suppliers', kind: 'view', title: 'Suppliers', eyebrow: S.SITE, line: t.description, description: t.description, route: '#/suppliers' };
    const p = Object.assign({}, p0, { seo: { title: t.shareTitle, description: t.description } }); // the share tags say what the search result says
    const url = BASE + 'suppliers/';
    const ds = dataset('Suppliers to the AI chip supply chain', `The ${suppliers.length} firms in the AI chip supply chain across ${stages.length} segments: what each makes, where it is based, its position in its market, and the latest annual revenue of ${withRev} of them as filed, each with its source.`,
      ['suppliers.json', 'fx-rates.json'], ['Segment', 'Country', 'Market position', 'Revenue as filed', 'Revenue in US dollars', 'China share of revenue']);
    ctx.suppliersHead = (dates) => {
      const ld = Object.assign({ '@context': 'https://schema.org' }, ds(url), { url, inLanguage: 'en', datePublished: dates.published, dateModified: dates.modified, isPartOf: { '@type': 'WebSite', name: S.SITE, url: BASE } });
      return `<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${esc(url)}">
<meta name="author" content="${esc(S.AUTHOR.name)}">
${S.shareTags(p, versions)}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>`;
    };
    sup.STATIC = STATIC; sup.DEFS = DEFS;
    return null; // build/build.js writes the page
  }
  const sup = { STATIC: '', DEFS: '' };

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

    // China's share of revenue by fiscal year, one cell a filing (Controls.build in src/app.js, the table behind the charts)
    const ex = (data.exposure || []).filter((r) => r && r.firm);
    const firms = {}, yrs = {}, meta = {};
    ex.forEach((r) => { (firms[r.firm] = firms[r.firm] || {})[r.fiscalYear] = r; yrs[r.fiscalYear] = 1; meta[r.firm] = r; });
    const ys = Object.keys(yrs).sort(), lastY = ys[ys.length - 1];
    const fOrder = Object.keys(firms).sort((a, b) => ((firms[b][lastY] || {}).chinaShare || 0) - ((firms[a][lastY] || {}).chinaShare || 0));
    const basisShort = (b) => { b = String(b || '').toLowerCase(); if (!b) return ''; if (/ship-to|ship to|destination|fab\)/.test(b)) return 'counted where it ships'; if (/bill|invoice/.test(b)) return 'counted where it is billed'; if (/headquarters/.test(b)) return 'counted by headquarters'; if (/seat|licen/.test(b)) return 'counted by license seats'; if (/used|usage/.test(b)) return 'counted where it is used'; if (/own operating|operating units|own units/.test(b)) return 'counted by own units'; return 'counted by customer location'; };
    const firstLine = (b) => { const t = String(b || ''), i = t.indexOf('. '); return i > 0 ? t.slice(0, i + 1) : t; };
    const exRow = (f) => {
      const m = meta[f], segs = [];
      ys.forEach((y) => { const r = firms[f][y]; if (!r || r.chinaShare == null || !r.basis) return; const k = basisShort(r.basis), l = segs[segs.length - 1]; if (!l || l.k !== k) segs.push({ k, from: y, to: y, text: firstLine(r.basis) }); else l.to = y; });
      const starts = {}; segs.forEach((sg, i) => { if (i) starts[sg.from] = 1; });
      const label = segs.length > 1 ? segs.map((sg, i) => { const w = i ? sg.k.replace(/^counted /, '') : sg.k; return i === segs.length - 1 ? w + ' from ' + sg.from : (i ? w + ' ' + sg.from + ' to ' + sg.to : w + ' to ' + sg.to); }).join(', ') : (m.basis ? basisShort(m.basis) : '');
      const rowTitle = segs.length > 1 ? segs.map((sg) => sg.from + (sg.to !== sg.from ? ' to ' + sg.to : '') + ': ' + sg.text).join(' ') : (m.basis || '');
      // the highest year among those counted the way the firm counts now, as the panels mark it (exposureViz in build/build.js)
      const since = segs.length ? segs[segs.length - 1].from : ys[0];
      let peak = 0; ys.forEach((y) => { const r = firms[f][y]; if (y >= since && r && r.chinaShare != null) peak = Math.max(peak, r.chinaShare); });
      const pnote = ys.map((y) => firms[f][y]).filter((r) => r && r.panelNote).map((r) => r.panelNote).pop() || ''; // what the share measures (final QA B10)
      return `<tr id="${uid('ex-' + EXPOSURE.slug(f), 'China revenue rows')}"><th scope="row" title="${esc(rowTitle)}">${esc(f)}<span class="sub">${esc([m.category, cname(m.country), label].filter(Boolean).join(' · '))}</span>${pnote ? `<span class="sub">${esc(pnote)}</span>` : ''}</th>` + ys.map((y) => {
        const r = firms[f][y];
        if (!r || r.chinaShare == null) return '<td><span class="sh none" aria-hidden="true">·</span><span class="sr-only">Not filed for this year</span></td>';
        const brk = starts[y], basis = r.basis ? 'Counted: ' + firstLine(r.basis) : '';
        const tip = [r.chinaRevenue != null ? r.chinaRevenue.toLocaleString('en-US') + ' of ' + (r.totalRevenue || 0).toLocaleString('en-US') + ' ' + (r.currency || '') : '', r.note || '', (brk ? 'New basis from this year. ' : '') + basis].filter(Boolean).join(' · ');
        const v = (r.chinaRevenue != null ? Number(r.chinaShare).toFixed(1) : String(r.chinaShare)) + '%'; // as build/exposure.js shareText prints it
        return `<td${brk ? ' class="brk"' : ''}>${brk ? '<span class="sr-only">The firm counts China differently from this year. </span>' : ''}${ext(r.source, esc(v), ` class="sh${y >= since && r.chinaShare === peak ? ' peak' : ''}" title="${esc(tip)}" aria-label="${esc(f)} ${esc(y)}: ${esc(String(r.chinaShare))} percent from China, opens the filing"`)}</td>`;
      }).join('') + '</tr>';
    };
    const exNote = String(ctx.exposureNote || '').replace(/^The charts cover/, 'The table covers');
    const exposure = fOrder.length ? `<section class="ref-sec" aria-labelledby="china-revenue"><h2 class="ref-h2" id="china-revenue">China share of revenue, from company filings <small>${fOrder.length} firms · ${esc(ys[0])} to ${esc(lastY)}</small></h2>`
      + `<p class="ex-key"><span>Each share links to the firm's filing for that year.</span><span><i class="k-peak" aria-hidden="true"></i>The year it peaked, by the firm's current way of counting</span><span><i class="k-brk" aria-hidden="true"></i>The firm changed how it counts China</span></p>`
      + `<p class="tbl-cue" aria-hidden="true">Scroll the table sideways to see every year.</p><div class="tbl ex" role="region" aria-labelledby="china-revenue" tabindex="0"><table><thead><tr><th scope="col">Firm</th>${ys.map((y) => `<th scope="col">${esc(y)}</th>`).join('')}</tr></thead><tbody>${fOrder.map(exRow).join('')}</tbody></table></div>`
      + (exNote ? `<p class="ref-note">${esc(exNote)}</p>` : '') + '</section>' : '';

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
      ...titled('export-controls', [[/since (\d{4})/g, +first, 'as the first year'], [/at (\d+) firms/, fOrder.length, 'firms']], ctx.controlsDek || ''),
      dekHTML: esc(ctx.controlsDek || ''),
      facts: [`${flows.length} rows on the board`, `${timeline.length} entries`, `${fOrder.length} firms`],
      ctaNote: `The interactive page moves the board to any date since ${first} and draws each firm's China share as a chart.`,
      body: board + tl + exposure,
      ld: dataset('AI chip export controls and China revenue shares', `The main export-control moves on AI chips and chipmaking since ${first} (${timeline.length} entries, each with its legal citation and source), the state of ${flows.length} kinds of trade under them, and China's share of revenue at ${fOrder.length} firms by fiscal year, from their filings.`,
        ['export-controls-timeline.json', 'control-flows.json', 'exposure.json'], ['Date', 'Actor', 'Legal citation', 'License outcome', 'China share of revenue']),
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
      const r = c.rendered, html = [r.plain, r.inShort, r.prose].join('\n') // the prose holds the card, after the lead (build.js withCard)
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
  // Suppliers first (its anchors are made first); Suppliers, the pages in pages/ and the Glossary are written by build/build.js
  const built = [['suppliers', suppliersPage], ['export-controls', controlsPage], ['chips', () => null], ['glossary', glossaryPage]].concat(require('../../pages/index.js').PAGES.filter((d) => d !== 'chips').map((d) => [d, () => null]));
  ctx.referencePages = [];
  const sizes = [];
  for (const [s, make] of built) {
    const html = make();
    ctx.referencePages.push('/' + s + '/');
    if (html === null) continue; // build/build.js writes them (suppliersPage, glossaryPage, pages/chips/)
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
  return { SUPPLIERS_STATIC: sup.STATIC, SUPPLIERS_DEFS: sup.DEFS };
};
