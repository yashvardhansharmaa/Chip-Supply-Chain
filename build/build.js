#!/usr/bin/env node
/* CHOKEPOINTS build: content/*.md + data/*.json + specimens/*.js + src/* -> dist/index.html (the home page and the views), each
   chapter's own page dist/<id>/index.html, the print-only book dist/book/, and the shared files in dist/assets/ (the pages, below) */
const fs = require('fs');
const path = require('path');
const SITE = require('./site.js'); // the public address; see build/site.js
const STAGES = require('./stages.js'); // which chapters are stages of the chain (all but the two that look across it)
const RETIRED = require('./retired-chapters.js'); // the addresses of a chapter merged away, and where each now lands
const keepRanges = require('./keep-ranges.js'); // a figure range never breaks at its hyphen
// the work a citation names, and the token a cite line's day goes in as (filled once every page's date is known, below);
// up here because the figures' citations (figure()) are drawn while the chapters are read
const CITE_WORK = 'Chip Supply Chain: How AI Chips Are Made';
const CITE_DAY = (id) => `{{CITE_DAY:${id}}}`;
// the key at the head of a chapter's Sources: what the A and B beside each source mean, led by its own label
const SOURCE_KEY = `<p class="src-key"><span class="src-key-k">Source tiers</span> <span class="tier tier-A">A</span> company filings, governments, standards bodies, universities and research institutions. <span class="tier tier-B">B</span> SemiAnalysis, Reuters, the Financial Times and Nikkei Asia.</p>`;

const root = path.resolve(__dirname, '..');
const read = (p) => fs.existsSync(p) ? fs.readFileSync(p, 'utf8') : null;
// a {{checked:YYYY-MM-DD}} marker at the end of a paragraph says its forward dates were checked that day (build/forward-dates.js).
// It is for the people who keep the site, so it is dropped from every text the build prints or publishes
const unmarked = (s) => (s == null ? s : String(s).replace(/[ \t]*\{\{checked:\d{4}-\d\d-\d\d\}\}/g, ''));
const readJSON = (p, fallback) => { const s = read(p); if (!s) return fallback; try { return JSON.parse(s); } catch (e) { warn(`bad JSON in ${path.basename(p)}: ${e.message}`); return fallback; } };
const warnings = [];
const warn = (m) => { warnings.push(m); console.warn('warn: ' + m); };
// broken content stops the build here, before anything is written: bad or cut-off JSON, a chapter missing a field, a band
// outside its four words, a figure marker with no figure or a figure with no data (build/validate.js names the file and field)
{
  const problems = require('./validate.js')(root);
  if (problems.length) { console.error(`build failed: ${problems.length} content problem${problems.length === 1 ? '' : 's'}, nothing was written`); problems.forEach((p) => console.error('  ' + p)); process.exit(1); }
}
// failures found later (a build module that throws) are collected here; the build finishes its report, then exits 1
const fatal = [];
const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
// a film's caption: the one shown, and every step's caption laid unseen in the same grid cell, so the longest sets the
// caption's room and the text under a film holds still from step to step (visual QA, 1 Dec 2026). The unseen ones carry
// their words in an attribute, drawn by CSS, so no reader, search or word count meets them twice.
const animCaps = (steps, on, attrs) => `<div class="anim-caps"><p class="anim-cap"${attrs}>${esc(steps[on].cap)}</p>${steps.map((st) => `<p class="anim-cap anim-cap-g" aria-hidden="true" data-c="${esc(st.cap)}"></p>`).join('')}</div>`;
// the end of an explainer's step row, outside the frame so it never covers a label drawn in the picture: the Paused mark and, in
// its place once the film stands on its finished picture, the control that plays it again (23 Dec 2026: a film plays once). The
// control's word is in an attribute, drawn by CSS, so its room is kept from the first paint and no page's words change
const ANIM_END = '<span class="anim-end"><span class="anim-state" aria-hidden="true">Paused</span><button type="button" class="anim-replay" data-w="Replay" aria-label="Replay the animation"></button></span>';
/* Still pages (1 Dec 2026): what a script adds to the page as it boots, and that takes room, stands in the built page from the
   first paint, so nothing under it moves when the script comes.
   PRE(words): a control's words as data-pre on an empty span, which the style sheet prints (src/styles.css [data-pre]::before)
   until the script writes them as text. They give the control its size and add nothing to the page's text, so the search
   index and the page dates (contentKey, below) are as they were, and the booted page is the one the script always made.
   WAIT: the control is unseen, with its room kept, until its script wires it and takes the attribute off (src/styles.css
   [data-wait]). Without scripts it never shows, so nothing that needs a script looks broken. */
const PRE = (words) => `<span data-pre="${esc(words)}"></span>`;
const WAIT = ' data-wait';
// a URL from a data file may only be http(s), mailto, a fragment or a site-relative path; anything else becomes a dead fragment
const safeUrl = (u) => { const v = String(u == null ? '' : u).trim(); return /^(https?:|mailto:|#|\/)/i.test(v) ? esc(v) : '#'; };
const slug = (s) => String(s).toLowerCase().replace(/[’'"]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
const COUNTRY = { US: 'United States', NL: 'Netherlands', JP: 'Japan', TW: 'Taiwan', KR: 'South Korea', CN: 'China', DE: 'Germany', CH: 'Switzerland', GB: 'United Kingdom', FR: 'France', IL: 'Israel', SG: 'Singapore', MY: 'Malaysia', AT: 'Austria', IT: 'Italy', BE: 'Belgium', IN: 'India', AE: 'UAE', SA: 'Saudi Arabia', CA: 'Canada', SE: 'Sweden', FI: 'Finland', IE: 'Ireland', TH: 'Thailand', VN: 'Vietnam', PH: 'Philippines', MX: 'Mexico', 'EU-other': 'Other Europe', Other: 'Other' };
const COUNTRY_COLOR = { US: 1, NL: 2, TW: 3, JP: 4, KR: 5, CN: 6, DE: 7, 'EU-other': 8, Other: 8, 'United States': 1, Netherlands: 2, Taiwan: 3, Japan: 4, 'South Korea': 5, Korea: 5, China: 6, Germany: 7, Europe: 8, 'Other Europe': 8, Other: 8, 'Rest of world': 8, 'Others': 8 };

/* ---------------- source tiers ---------------- */
const tiersRaw = readJSON(path.join(root, 'data', 'source-tiers.json'), {});
const tierOf = require('./tiers.js')(tiersRaw);
const TIER_LABEL = { A: 'Primary or institutional', B: 'SemiAnalysis, Reuters, the Financial Times or Nikkei Asia', C: 'Not cited under the current policy', D: 'Not cited under the current policy', '?': 'Unclassified' };
const tierTag = (url) => { const t = tierOf(url); return `<span class="tier tier-${t}" title="${TIER_LABEL[t]}">${t}</span>`; };
const tierCounts = (cites) => { const c = { A: 0, B: 0, C: 0, D: 0, '?': 0 }; cites.forEach((x) => { c[tierOf(x.url)]++; }); return c; };

/* ---------------- bibliography: url -> { title, publisher, date, type, accessed } ---------------- */
const bibliography = readJSON(path.join(root, 'data', 'bibliography.json'), {});
const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];
// A citation into a long PDF carries its page as a fragment, #page=N (qa/round2/SCHEMA.md §2). The entry is the document's,
// so a url is looked up as written first (one entry keys a #section of its own), then without its fragment.
const bibOf = (url) => { const u = String(url).replace(/&amp;/g, '&'); return bibliography[url] || bibliography[u] || bibliography[u.replace(/#.*$/, '')] || null; };
// the page a citation points at: the N of #page=N when it is a positive integer, else ''
const pageOf = (url) => { const m = String(url).match(/#(?:[^#]*&)?page=([^&#]*)/); return m && /^[1-9]\d*$/.test(m[1]) ? m[1] : ''; };
const bibDate = (d) => {
  const p = String(d || '').split('-');
  if (p.length === 3) return `${+p[2]} ${MONTHS[+p[1] - 1] || p[1]} ${p[0]}`;
  if (p.length === 2) return `${MONTHS[+p[1] - 1] || p[1]} ${p[0]}`;
  return p[0] || '';
};
// what sits in the date's place: the date the source carries, or, when it shows none, the day it was read
const bibWhen = (b) => (b && b.date ? bibDate(b.date) : b && b.accessed ? 'Accessed ' + bibDate(b.accessed) : '');
const bibLabel = (url) => { const b = bibOf(url); return b && b.title ? b.title : ''; };
// One citation as a reference line: the title, then publisher, date and page in small type. A url with no entry stays a url.
function sourceLine(url) {
  const b = bibOf(url), pg = pageOf(url);
  const label = b && b.title ? b.title : (url.length > 96 ? url.slice(0, 94) + '…' : url);
  const meta = (b ? [b.publisher, bibWhen(b)] : [host(url)]).concat(pg ? ['p. ' + pg] : []).filter(Boolean).join(' · ');
  return `<a href="${esc(url)}" target="_blank" rel="noopener">${esc(label)}</a>${meta ? `<span class="src-meta">${esc(meta)}</span>` : ''}`;
}

/* ---------------- front matter ---------------- */
function parseChapter(src, file) {
  const m = src.match(/^---json\s*\n([\s\S]*?)\n---\s*\n?/);
  if (!m) { warn(`${file}: no ---json front matter`); return { meta: {}, body: src }; }
  let meta = {};
  try { meta = JSON.parse(m[1]); } catch (e) { warn(`${file}: front matter JSON error: ${e.message}`); }
  return { meta, body: unmarked(src.slice(m[0].length)) };
}

/* ---------------- inline markdown ---------------- */
const DATE_WORDS = /^\d{1,2} [A-Z][a-z]+ \d{4}$/;
// a figure's note may hold one link to a page of the site, [words](#/route), and nothing else of markdown (30 Nov 2026:
// figure 04.7's note opens ASML's chart on Export Controls); noteText is the note without it, for the figure's CSV
const noteHTML = (t) => esc(t).replace(/\[([^\]]+)\]\(#([^)\s]+)\)/g, (_, w, id) => `<a href="#${id}">${w}</a>`);
const noteText = (t) => String(t || '').replace(/\[([^\]]+)\]\(#[^)\s]+\)/g, '$1');
function inline(text, ctx) {
  let s = esc(text);
  // code spans
  s = s.replace(/`([^`]+)`/g, (_, c) => `<code>${c}</code>`);
  // citations: ([source](url)) or [source](url); the space before one goes too, so the mark sits on its word and a line
  // never breaks between them (the readable pages already set it so, plainCites in build/modules/social.js)
  s = s.replace(/\s*\(\s*\[(?:source|Source|src)\]\((https?:[^)\s]+)\)\s*\)/g, (_, url) => cite(url, ctx));
  s = s.replace(/\s*\[(?:source|Source|src)\]\((https?:[^)\s]+)\)/g, (_, url) => cite(url, ctx));
  // two sources cited at one point get a comma between their numbers, or "24" and "82" read as "2482" (1 Dec 2026)
  s = s.replace(/<\/sup>(?=<sup class="cite">)/g, '</sup><sup class="cite-sep" aria-hidden="true">,</sup>');
  // links
  s = s.replace(/\[([^\]]+)\]\((https?:[^)\s]+)\)/g, (_, t, url) => `<a href="${url}" target="_blank" rel="noopener">${t}</a>`);
  // internal anchors [text](#id); a link whose words are a date ("1 September 2023", to its rule on Export Controls) never
  // breaks across lines (owner, 30 Nov 2026: the links in the sentence; design review, 28 Nov: a lone underlined "1" at 390)
  s = s.replace(/\[([^\]]+)\]\(#([^)\s]+)\)/g, (_, t, id) => `<a${DATE_WORDS.test(t) ? ' class="nw"' : ''} href="#${id}">${t}</a>`);
  // bold / italic, with every tag made so far held aside: a URL's underscore must never open an italic
  const held = [];
  s = s.replace(/<[^>]+>/g, (m) => { held.push(m); return '\u0001' + (held.length - 1) + '\u0001'; });
  s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
  s = s.replace(/(^|[^*\w])\*([^*\n]+)\*(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/(^|[^_\w])_([^_\n]+)_(?!\w)/g, '$1<em>$2</em>');
  s = s.replace(/\u0001(\d+)\u0001/g, (_, i) => held[+i]);
  // leftover google-docs heading anchors
  s = s.replace(/\s*\{#[^}]*\}/g, '');
  return s;
}
function cite(url, ctx) {
  url = url.replace(/&amp;/g, '&');
  let i = ctx.cites.findIndex((c) => c.url === url);
  if (i < 0) { ctx.cites.push({ url }); i = ctx.cites.length - 1; }
  // the same document at two pages is two sources (two urls); data-pg carries the page to the popover and the printed note
  const b = bibOf(url) || {}, tier = tierOf(url), when = bibWhen(b), pg = pageOf(url);
  const label = [b.title || host(url), b.publisher, when, pg ? 'p. ' + pg : ''].filter(Boolean).join(' · ');
  return `<sup class="cite"><a href="${esc(url)}" target="_blank" rel="noopener" data-t="${esc(b.title || '')}" data-p="${esc(b.publisher || '')}" data-d="${esc(when)}"${pg ? ` data-pg="${pg}"` : ''} data-tier="${esc(tier)}" aria-label="Source ${i + 1}: ${esc(label)}">${i + 1}</a></sup>`;
}
// an archived page (web.archive.org/web/<stamp>/<original>) is rated and labelled by its original publisher
function host(url) { try { const m = String(url).match(/^https?:\/\/web\.archive\.org\/web\/[^/]+\/(https?:\/\/.+)$/); return new URL(m ? m[1] : url).hostname.replace(/^www\./, ''); } catch (e) { return url; } }

/* ---------------- figures ---------------- */
function fmtNum(v) { if (typeof v !== 'number') return esc(v); return Math.abs(v) >= 1000 ? v.toLocaleString('en-US') : (Number.isInteger(v) ? String(v) : v.toFixed(1)); }
const USED_MEDIA = new Set(); // animations placed in a chapter; only their files are copied to dist/media
const FS = require('./figsteps.js')(esc); // a bars figure that steps, 13.2 and 16.2 (29 Oct 2026): build/figsteps.js, src/modules/figsteps.js
const XP = require('./explore.js')(esc, safeUrl); // an explorable figure, 10.3 and 04.2 (21 Nov 2026): build/explore.js, src/modules/live-reticle.js and live-light.js
const MP = require('./machine-parts.js'); // a rendered picture with its labels, and the rows of a machine's parts (chapter 4, 23 Dec 2026): build/machine-parts.js
/* A figure's unit (decision 11, 21 Oct 2026). A unit of eight characters or fewer travels with every value, and the tag after
   the title goes: "%" gives 56.8%, a currency unit puts its sign before the figure and the rest after it ($60M, $2,900,
   $1,187/kg), and a word follows the figure (48 tools, 1,200 GB/s). A longer unit ("million 8-inch-equivalent wafers per
   month") stays a tag after the title and the values stand bare. */
const unitOnValue = (u) => !!u && String(u).length <= 8;
function withUnit(v, unit) {
  const n = fmtNum(v), u = String(unit || '');
  if (!unitOnValue(u)) return n;
  if (u === '%') return n + '%';
  const sign = u.match(/^[$€£¥]/);
  if (sign) return sign[0] + n + esc(u.slice(1));
  return n + '\u00a0' + esc(u); // a no-break space: the figure and its unit never part
}
/* The chart rule (the owner's of 21 Oct 2026, "garnet on the largest only", brought back in the visual pass of 27 Oct over the
   redesign's rule B of 25 Oct, which drew it in ink), as the owner amended it on 28 Oct 2026 (design round nine's page review,
   revisions 4 and 5). Wine marks the one value that matters:
   - the largest value, by default;
   - the value the chart's title names, where the title names one (the figure's "mark": a row's label, or a range's);
   - the largest change, for change charts.
   The rest take the site's tint, --ctx, with their values in ink-2. A remainder ("Other", "All others", "… and all others")
   is hatched, and is never marked. Ranges are drawn as ranges: a solid bar to the low end and a hatched span to the high end
   inside a 1.5 px outline (figMarks below). A stack (shares of one whole) is drawn as bars, one per share in the data's order,
   as the hybrid mockup draws them, so each share keeps its label and no legend is needed. figure() applies the rule; app.js
   Figs and the PNG (FIG_JS) read the marks it drew. */
const STACK_REST = /^(other|others|all others|everyone else|rest of world|.* and all others|.*other companies)$/i;
// a unit that moves onto the values leaves the title, and so does any copy of it the title spells out ("2022 ($M)", "price in Europe ($/kg)", decision 11)
const figTitle = (f) => (unitOnValue(f.unit) ? String(f.title || '').split(` (${f.unit})`).join('') : String(f.title || ''));
// the figure's short name in the chapter's contents rail, its citation and its CSV: its title's first sentence, or its own
// "short" where that sentence would not name it (the B200 figure's title, 15.7 since 1 Dec 2026, opens "One B200, drawn to scale", 29 Oct 2026)
const figFirst = (f) => figTitle(f).split(/(?<=[a-z0-9)%])\.\s+(?=[A-Z])/)[0].replace(/\.$/, '');
const figShort = (f) => (f.short ? String(f.short) : figFirst(f));
// the figure's data as a CSV file, a data: link the browser saves without any script (the readable pages carry it too)
// The table comes first, so a spreadsheet reads its header row as one; under it, after a blank row, what the file is: the
// figure, its title, its source and the source's date, any note (an estimate says so there) and the figure's address
// (28 Oct 2026). A first column of years is headed Year.
/* Two series side by side (the pairs mode of columns, 1 Dec 2026: 15.1's revenue and compute by quarter, 15.8's financing beside
   commitments): "series" names the two, each row is ["label", value of series 1, value of series 2], both on one axis from zero.
   Series 1 is drawn in --bar-4 and series 2 in --ctx, always in that order; the one column the figure's "mark" names, [row label,
   series name], is wine (the chart rule above). A legend names the series. "axis" draws hairline gridlines at those values,
   labelled at the left. Values print over the rows "labels" names (the last row by default; on a phone, where more than four groups
   leave each too narrow for them, only the last of them, or the rows "phone" names); every other group's values show while the
   pointer is on it, and the rest dim (the hover grammar of 15.7, 2 Dec 2026),
   and every column carries its own value as a title, for hover. The Table and the CSV give one column to each series. A value the
   source words more exactly than fmtNum keeps ("$42.0 billion") is "shown" under "<row label>|1" or "<row label>|2". */
const isPairs = (f) => !!f && f.type === 'columns' && Array.isArray(f.series) && f.series.length === 2;
const pairText = (f, d, i) => FS.shown(f, `${d[0]}|${i}`) || withUnit(d[i], f.unit);
function figCSV(f, data, meta) {
  const q = (v) => { const s = String(v == null ? '' : v); return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s; };
  const years = data.length && data.every((d) => /^(FY ?)?\d{4}$/.test(String(d[0]).trim()));
  const head = f.type === 'timeline' ? ['Date', 'Event'] : f.type === 'scale-rows' ? ['Item', 'Amount'] : [years ? 'Year' : 'Item', f.unit ? `Value (${f.unit})` : 'Value'];
  // a row with its own range (["High-NA EUV", 350, 400]) gives its high end in a third column; a figure of two series (pairs,
  // below) gives one column to each series, headed by its name
  const pair = isPairs(f);
  if (pair) head.splice(1, 1, ...f.series.map((s) => (f.unit ? `${s} (${f.unit})` : String(s))));
  const hasHi = !pair && f.type !== 'timeline' && data.some((d) => typeof d[2] === 'number');
  if (hasHi) head.push(f.unit ? `High end of range (${f.unit})` : 'High end of range');
  const rows = [head].concat(data.map((d) => (pair ? [d[0], d[1], d[2]] : hasHi ? [d[0], d[1], typeof d[2] === 'number' ? d[2] : ''] : [d[0], d[1]])));
  if (f.terms && !pair) rows.forEach((r, i) => r.push(i ? (f.terms[r[0]] || '') : (f.termsHead || 'Term'))); // a row's term, as the source states it
  if (f.part && f.part.label && !pair) rows.push(hasHi ? [f.part.label, +f.part.value, ''] : [f.part.label, +f.part.value]); // the part of a row that used no cash (3 Dec 2026)
  const m = meta || {};
  const about = [['Figure', m.num ? `Figure ${m.num}` : ''], ['Title', figShort(f)], ['Source', m.source || ''], ['Source date', m.when || ''], ['Source address', m.url || ''], ['Note', noteText(f.note)], ['Figure address', m.page || '']].filter((r) => r[1]);
  const all = about.length ? rows.concat([[]], about) : rows;
  return 'data:text/csv;charset=utf-8,' + encodeURIComponent('﻿' + all.map((r) => r.map(q).join(',')).join('\r\n') + '\r\n');
}
/* The marks a bars or columns figure draws, in the data's order (the owner's chart rule as amended on 28 Oct 2026, above).
   A row is ["label", value], or ["label", low, high] for a value known only as a range (04.4's "$350–400M"). A figure's
   "range" joins rows that are the cases of one estimate into one mark ({ label, low, high, ref, refLabel }, each naming a
   row: 14.4's 2030 low, reference and high cases), drawn where its first row stood; the rows stay as they are in the Table
   and the CSV. Each mark is { label, v (its value or low end), hi (high end or null), ref (a reference value inside the
   range, or null), span (true for a joined range: the span, not the bar under it, is what the title names), rest, top }.
   top is the figure's "mark" when it names a mark, else the largest (by its high end) that is not a remainder (ties mark each). */
function figMarks(f, data) {
  const rg = f.range && typeof f.range === 'object' ? f.range : null;
  const row = (lab) => data.find((d) => String(d[0]) === String(lab));
  const joined = rg ? [rg.low, rg.high, rg.ref].filter(Boolean).map(String) : [];
  if (rg && (!row(rg.low) || !row(rg.high) || (rg.ref && !row(rg.ref)))) { warn(`figure ${f.id}: its range names a row it does not have`); return figMarks({ ...f, range: null }, data); }
  const marks = []; let placed = false;
  data.forEach((d) => {
    if (joined.includes(String(d[0]))) {
      if (placed) return; placed = true;
      marks.push({ label: rg.label, v: +row(rg.low)[1], hi: +row(rg.high)[1], ref: rg.ref ? +row(rg.ref)[1] : null, refLabel: rg.refLabel || '', span: true, rest: false });
      return;
    }
    marks.push({ label: String(d[0]), v: +d[1] || 0, hi: typeof d[2] === 'number' ? d[2] : null, ref: null, refLabel: '', span: false, rest: STACK_REST.test(String(d[0]).trim()) });
  });
  const named = f.mark != null ? marks.findIndex((m) => m.label === String(f.mark)) : -1;
  if (f.mark != null && named < 0) warn(`figure ${f.id}: its mark "${f.mark}" names no row`);
  const top = Math.max(...marks.filter((m) => !m.rest).map((m) => (m.hi != null ? m.hi : m.v)), -Infinity);
  marks.forEach((m, i) => { m.top = named >= 0 ? i === named : !m.rest && (m.hi != null ? m.hi : m.v) === top; });
  return marks;
}
// a value known as a range, or a change from one value to another: "$350–400M" with a currency unit, otherwise "521 to 843 TWh"
// and "44.4 to 34.1%" (the unit once, at the end, as decision 11 writes a single value)
function spanText(a, b, unit, dash) {
  const u = String(unit || '');
  if (!unitOnValue(u)) return `${fmtNum(a)} to ${fmtNum(b)}`;
  const sign = u.match(/^[$€£¥]/);
  if (sign && dash) return sign[0] + fmtNum(a) + '\u2013' + fmtNum(b) + esc(u.slice(1));
  if (sign) return withUnit(a, u) + ' to ' + withUnit(b, u);
  return fmtNum(a) + ' to ' + withUnit(b, u);
}
const markText = (m, unit) => (m.hi != null ? spanText(m.v, m.hi, unit, !m.span) : withUnit(m.v, unit));
/* ---------- explainer films on a phone: the page sets the labels (owner, 30 Nov 2026) ----------
   On a screen 600 px wide or less a film's own labels display at about 5 px. So a phone loads the label-free film
   (media/<name>-nolabels-<theme>.mp4, build/animate.py --phone) and the page sets the labels over it as text, at 11.5 px.
   Where and when each label shows is the film's own: media/<name>-labels.json records every fillText the scene makes.
   animations/phone/<name>.js is the film's table: it moves, rewraps or merges the labels that would collide at that size,
   marks the measures and hides what the step tab and the caption already say. A film with no table, or no label-free
   render, keeps its own labels on a phone, as before. The labels are written into the markup with their place and their
   opacity on the film's first frame (--a) and on its last (--z, the poster under reduced motion), so the poster has its
   labels at first paint and nothing moves when the scripts start. The timing goes to dist/media/<name>-phone.json, which
   app.js Anim fetches on a phone only. Wider screens never show the layer and never fetch the track. */
const PHONE_TRACKS = {}, PHONE_CACHE = {};
const FILM_TONE = { '#7a1f2b': 'wine', '#5a4bb0': 'violet', '#14181f': 'ink', '#3b424c': '', '#5c636d': '', '#a4a9b0': 'dim', '#f7f6f2': 'ground' }; // the films' light palette (animations/lib.js) in the page's label inks
const FILM_KEEP = { ai: 'AI', gpu: 'GPU', hbm3e: 'HBM3E', hbm4: 'HBM4', pc: 'PC', sia: 'SIA', euv: 'EUV', blackwell: 'Blackwell', '°c': '°C' }; // what sentence case must not lower
const filmSentence = (w) => { if (w !== w.toUpperCase() || !/[A-Z]/.test(w)) return w; const s = w.toLowerCase().replace(/[a-z0-9°]+/g, (m) => FILM_KEEP[m] || m); return s.charAt(0).toUpperCase() + s.slice(1); }; // capitals to sentence case; words set in mixed case stay as they are
function filmTone(light, dark, changes) {
  if (light in FILM_TONE) return FILM_TONE[light];
  if (!changes) return { c: light, cd: dark }; // one color all through, and none of the film's inks: a color of its own
  const rgb = (c) => { const m = /^#([0-9a-f]{6})$/i.exec(c); if (m) { const n = parseInt(m[1], 16); return [n >> 16, (n >> 8) & 255, n & 255]; } const r = /^rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c); return r ? [+r[1], +r[2], +r[3]] : null; };
  const c = rgb(light); if (!c) return '';
  // a color on its way from one of the film's inks to another (mixc in a scene) takes the nearer of the two.
  // Anything off those lines is a color of the film's own (a material, a signal), kept as it is in each theme.
  const inks = Object.keys(FILM_TONE); let best = '', bd = 6;
  for (const ka of inks) for (const kb of inks) {
    if (ka === kb) continue;
    const A = rgb(ka), B = rgb(kb), ab = B.map((v, i) => v - A[i]), p = Math.max(0, Math.min(1, c.reduce((t, v, i) => t + (v - A[i]) * ab[i], 0) / ab.reduce((t, v) => t + v * v, 0)));
    const d = Math.hypot(...c.map((v, i) => v - (A[i] + ab[i] * p)));
    if (d < bd) { bd = d; best = FILM_TONE[p < 0.5 ? ka : kb]; }
  }
  return bd < 6 ? best : { c: light, cd: dark };
}
function phoneLabels(name) {
  if (name in PHONE_CACHE) return PHONE_CACHE[name];
  const done = (v) => (PHONE_CACHE[name] = v);
  const tableFile = path.join(root, 'animations', 'phone', name + '.js'), trackFile = path.join(root, 'media', name + '-labels.json');
  if (!fs.existsSync(tableFile)) return done(null);
  if (!fs.existsSync(trackFile) || !['light', 'dark'].every((t) => fs.existsSync(path.join(root, 'media', `${name}-nolabels-${t}.mp4`)))) { warn(`animation ${name} has a phone table but no label-free render (run build/animate.py ${name} --phone)`); return done(null); }
  const track = readJSON(trackFile, null); let table;
  try { delete require.cache[require.resolve(tableFile)]; table = require(tableFile); } catch (e) { warn(`animations/phone/${name}.js: ${e.message}`); return done(null); }
  if (!track || !Array.isArray(track.labels)) return done(null);
  if (table.held && !process.env.CP_PHONE_HELD) return done(null); // a table kept back (its file says why): the film keeps its own labels on a phone. CP_PHONE_HELD=1 builds it anyway, to look at
  const W = track.W, H = track.H, hold = track.duration - track.fade, T = table.labels || {};
  const pct = (v, of) => +(v / of * 100).toFixed(3);
  const items = [], spans = [];
  for (const k of Object.keys(T)) if (!track.labels[k]) warn(`animations/phone/${name}.js names label ${k}, which the track does not have`);
  track.labels.forEach((l, i) => {
    const o = T[i] || {}, first = l.words[l.keys[0][2]];
    if (o.is != null && o.is !== first) warn(`animations/phone/${name}.js: label ${i} is "${first}" in the track, and the table expects "${o.is}" (the scene changed: check the table)`);
    if (l.scale !== 1 || l.turn) warn(`animation ${name}: label ${i} ("${first}") is drawn scaled or turned, which the page's labels do not follow`);
    // the headline and its line are left to the step tab and the caption, unless the table keeps one (a viewpoint note no caption says)
    const head = table.heads === 'hide' && l.keys[0][3] === 40 && (l.keys[0][4] === 62 || l.keys[0][4] === 86) && /Fraunces|Source Serif/.test(l.font);
    if (o.hide || (head && !o.keep)) return;
    const unit = /^500 13px/.test(l.font) || /^500 14px "Instrument/.test(l.font); // the unit set after a large numeral
    const mid = l.base === 'middle';
    const say = (w) => (o.text == null ? filmSentence(w) : typeof o.text === 'string' ? o.text : (w in o.text ? o.text[w] : filmSentence(w)));
    const words = l.words.map(say);
    // a table entry may change from a given time on (then: [{ from: seconds, ... }]): the film thins a band, say, and the label no longer fits in it
    const phases = Array.isArray(o.then) ? o.then : [];
    const optAt = (t) => { let r = o; for (const ph of phases) if (t >= ph.from - 1e-6) r = Object.assign({}, r, ph); return r; };
    const lits = new Set();
    const clsOf = (k) => {
      const q = optAt(k[0]), c = l.colors[k[5]], tone = q.tone != null ? q.tone : filmTone(c[0], c[1], l.colors.length > 1), align = q.align || l.align, m = q.m != null ? !!q.m : unit;
      if (tone && typeof tone === 'object') lits.add(tone.c + ' ' + tone.cd);
      // a unit keeps its number's ink: wine while the number is the current one, the film's gray once the film dims it (.n2)
      return [align === 'center' ? 'c' : align === 'right' ? 'r' : '', m ? 'm' : '', mid ? 'mid' : '', q.plate ? 'pl' : '', typeof tone === 'object' ? 'lit' : (tone === '' && unit && m ? 'n2' : tone)].filter(Boolean).join(' ');
    };
    // the film's place, moved by the table: x and y set a new place, dx and dy shift it, and travel scales how far the film itself moves the label
    const x0 = l.keys[0][3], y0 = l.keys[0][4];
    const px = (k) => { const q = optAt(k[0]); return pct((q.x != null ? q.x : x0) + (k[3] - x0) * (q.travel != null ? q.travel : 1) + (q.dx || 0), W); };
    const py = (k) => { const q = optAt(k[0]); return pct((q.y != null ? q.y : y0) + (k[4] - y0) * (q.travel != null ? q.travel : 1) + (q.dy || 0), H); };
    // a timed change needs a sample on each side of its moment: the film may hold a label still for seconds there, with no sample between
    const src = l.keys.slice();
    for (const ph of phases) for (const t of [+(ph.from - 0.1).toFixed(3), +(+ph.from).toFixed(3)]) {
      if (t <= src[0][0] || t >= src[src.length - 1][0] || src.some((k) => Math.abs(k[0] - t) < 1e-6)) continue;
      let n = 0; while (n < src.length - 1 && src[n + 1][0] <= t) n++;
      const k0 = src[n], k1 = src[n + 1], u = k1[0] - k0[0] > 0.11 ? 0 : (t - k0[0]) / (k1[0] - k0[0]);
      src.splice(n + 1, 0, [t, +(k0[1] + (k1[1] - k0[1]) * u).toFixed(3), k0[2], k0[3] + (k1[3] - k0[3]) * u, k0[4] + (k1[4] - k0[4]) * u, k0[5]]);
    }
    const classes = [], ci = (k) => { const c = clsOf(k); let n = classes.indexOf(c); if (n < 0) { n = classes.length; classes.push(c); } return n; };
    const keyed = src.map((k) => [k[0], k[1], k[2], px(k), py(k), ci(k)]);
    if (lits.size > 1) warn(`animation ${name}: label ${i} ("${first}") takes more than one color of the film's own, and the page keeps one`);
    const full = keyed.some((k) => k[3] !== keyed[0][3] || k[4] !== keyed[0][4] || k[5] !== keyed[0][5] || words[k[2]] !== words[keyed[0][2]]);
    const keys = keyed.map((k) => (full ? k : [k[0], k[1]]));
    // the state a key list gives at time t, as app.js reads it (no blending needed here: the first and last frames are samples)
    const at = (t) => { let k = keyed[0]; for (const q of keyed) if (q[0] <= t + 1e-6) k = q; return t + 1e-6 < keyed[0][0] || t > keyed[keyed.length - 1][0] + 0.11 ? [k[0], 0, k[2], k[3], k[4], k[5]] : k; };
    const a = at(0), z = at(hold), show = a[1] > 0.004 ? a : z;
    if (a[1] > 0.004 && z[1] > 0.004 && (words[a[2]] !== words[z[2]] || a[3] !== z[3] || a[4] !== z[4] || a[5] !== z[5])) warn(`animation ${name}: label ${i} ("${first}") shows on the first frame and on the last in two states, so one of the posters cannot have it right at first paint`);
    const st = [`left:${show[3]}%`, `top:${show[4]}%`];
    if (a[1] > 0.004) st.push(`--a:${+a[1].toFixed(3)}`);
    if (z[1] > 0.004) st.push(`--z:${+z[1].toFixed(3)}`);
    if (lits.size) { const [c, cd] = [...lits][0].split(' '); st.push(`--c:${c}`, `--cd:${cd}`); }
    let lead = '';
    const vis = `${a[1] > 0.004 ? `--a:${+a[1].toFixed(3)};` : ''}${z[1] > 0.004 ? `--z:${+z[1].toFixed(3)};` : ''}`;
    if (o.swatch) lead = `<i class="sw${o.swatch === 'right' ? ' rt' : ''}" style="left:${show[3]}%;top:${show[4]}%;${vis}"></i>`; // a key's swatch: before the first line, or after it ('right') where the label is set flush right
    if (o.lead) { const [x1, y1, x2, y2] = o.lead; lead = `<i class="ld" style="left:${pct(x1, W)}%;top:${pct(y1, H)}%;width:${pct(Math.hypot(x2 - x1, y2 - y1), W)}%;rotate:${+(Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI).toFixed(2)}deg;${vis}"></i>`; }
    spans.push(`${lead}<span${classes[show[5]] ? ` class="${classes[show[5]]}"` : ''} style="${st.join(';')}">${esc(words[show[2]])}</span>`);
    const it = { k: keys }; if (full) { it.w = words; it.c = classes; } if (lead) it.l = 1;
    items.push(it);
  });
  PHONE_TRACKS[name] = JSON.stringify({ hold: +hold.toFixed(3), items });
  return done(`<div class="anim-labels" aria-hidden="true" data-track="media/${esc(name)}-phone.json">${spans.join('')}</div>`);
}
/* One grammar for every figure (the hybrid's): a head with the figure's number ("Figure 04.5"), a link to the figure's own
   address, a large line and, when the figure has a finding, the title under it; then the chart; then one quiet source line,
   as the live site sets it (the visual pass of 27 Oct 2026): "Source:", the linked title and its footnote number, and the
   actions as small text links, Cite (a citation that opens in place, as the chapter's does, with the figure's full address),
   Table and PNG (added by the runtime, src/app.js Figs, and by the readable pages' script) and CSV (a plain download); any
   note is one more quiet line. The typed address line under the source was dropped in that pass: the number links to the
   address and Cite gives it in full. A figure without a finding shows its title as the large line and nothing under it. */
function figure(f, ctx) {
  if (!f) return '';
  let liveClass = ''; // a live explainer's module class, where the figure carries its stage's room (below)
  ctx.figNo = (ctx.figNo || 0) + 1;
  const num = `${String(ctx.number || 0).padStart(2, "0")}.${ctx.figNo}`, fid = `fig-${ctx.id}-${f.id}`;
  const shortUnit = unitOnValue(f.unit);
  const unitTag = f.unit && !shortUnit && f.type !== 'statement' ? `<span class="unit">${esc(f.unit)}</span>` : ''; // a statement names its unit in its own head
  const finding = String(f.finding || '').trim();
  const isAnim = f.type === 'animation';
  (ctx.figList = ctx.figList || []).push({ id: fid, num, label: isAnim ? figTitle(f) : figShort(f) });
  // the source's footnote number is the chapter's own (the figure registers its source as it always has)
  const srcMark = f.source && f.source.url ? cite(f.source.url, ctx) : '';
  const data = Array.isArray(f.data) ? f.data.filter((d) => Array.isArray(d) && d.length >= 2) : [];
  let body = '', kick = `Figure ${num}`;
  if (f.type === 'bars' || f.type === 'stack') {
    // HTML rows, so a label is never cut and wraps at a readable size on a phone: the label beside its bar from 641 px up
    // (its column as wide as the longest label, at most 45 percent), above it below that. --lw and --vw size the label column
    // and the room for the value. The marked value is wine (.top, the chart rule above), a remainder is hatched, and a range
    // (.range) is solid to its low end (--lo, a share of the bar) and hatched to its high end.
    const marks = figMarks(f, data);
    const max = Math.max(...marks.map((m) => (m.hi != null ? m.hi : m.v)), 1e-9);
    const vals = marks.map((m) => FS.shown(f, m.label) || markText(m, f.unit));
    const lw = Math.max(...marks.map((m) => m.label.length)), vw = Math.max(...vals.map((v) => v.replace(/&[a-z]+;/g, '&').length));
    FS.problems(f).forEach((p) => warn(`${ctx.id}: figure ${f.id}: ${p}`));
    /* Rows in groups, rows that are not fixed, and a part that used no cash (3 Dec 2026: 15.2's commitments in two groups, the
       net loss with its no-cash part). All four fields are a bars figure's own and optional:
       - "groups": [{ "at": the label of the group's first row, "name": the group's heading, "open": true where its rows are hatched }];
       - "open": [row labels] drawn hatched inside an outline: a ceiling, or an amount that can be canceled;
       - "subs": { "<row label>": a few words set under that row's bar };
       - "part": { "row", "value", "shown", "words" }: the first "value" of that row's bar is hatched, and "shown" and "words"
         name it under the bar.
       Hatching always says the same thing: an amount that is not fixed, or that used no cash. A solid bar is a stated amount. */
    const openRows = Array.isArray(f.open) ? f.open.map(String) : [], subs = f.subs && typeof f.subs === 'object' ? f.subs : {};
    const groups = Array.isArray(f.groups) ? f.groups.filter((g) => g && g.at != null && g.name) : [], part = f.part && typeof f.part === 'object' ? f.part : null;
    [...openRows, ...Object.keys(subs), ...groups.map((g) => String(g.at)), ...(part ? [String(part.row)] : [])].forEach((k) => { if (!marks.some((m) => m.label === k)) warn(`${ctx.id}: figure ${f.id}: "${k}" names no row`); });
    /* "terms": { "<row label>": the term the source states for that row's amount }, a quiet column at the right headed by
       "termsHead" ("termsAt": "value" sets it after the amount instead). A row whose term the source does not state has none.
       The Table, the CSV and the PNG carry it too (owner, 3 Dec 2026: an amount with no term can mislead). */
    const terms = f.terms && typeof f.terms === 'object' ? f.terms : null, termsAt = f.termsAt === 'value' ? 'value' : 'col';
    const tw = terms ? Math.max(...Object.values(terms).map((t) => String(t).length), String(f.termsHead || 'Term').length) : 0;
    body = FS.head(f) + `<div class="hbars${terms ? ' has-terms t-' + termsAt : ''}${groups.length ? ' has-groups' : ''}${Object.keys(subs).length || part ? ' has-subs' : ''}" aria-hidden="true" style="--lw:${(lw * 0.56 + 0.4).toFixed(1)}em;--vw:${((vw + (terms && termsAt === 'value' ? tw + 1 : 0)) * 0.62 + 0.9).toFixed(1)}em${terms ? `;--tw:${(tw * 0.52 + 0.6).toFixed(1)}em` : ''}">`
      + marks.map((m, i) => {
        const isOpen = openRows.includes(m.label), pt = part && String(part.row) === m.label ? part : null;
        const hi = m.hi != null ? m.hi : m.v, cls = (m.rest ? ' rest' : m.top ? ' top' : '') + (m.hi != null ? ' range' : '') + (m.span ? ' span' : '') + (isOpen ? ' open' : '') + (pt ? ' part' : '');
        const lo = m.hi != null ? `;--lo:${(m.v / hi * 100).toFixed(1)}%` : pt ? `;--lo:${(+pt.value / hi * 100).toFixed(1)}%` : '';
        const ref = m.ref != null ? `<span class="hb-ref" style="left:${(m.ref / hi * 100).toFixed(1)}%"><span>${esc(m.refLabel)} ${fmtNum(m.ref)}</span></span>` : '';
        const g = groups.find((x) => String(x.at) === m.label);
        const gh = g ? `<div class="hb-g">${g.open ? '<em class="hb-sw open"></em>' : ''}${esc(g.name)}${terms && termsAt === 'col' && i === 0 ? `<span class="hb-th">${esc(f.termsHead || 'Term')}</span>` : ''}</div>` : '';
        const tm = terms && terms[m.label] ? esc(terms[m.label]) : '';
        const sub = pt ? `<small class="hb-s hb-ps"><em class="hb-sw part"></em><b>${esc(pt.shown)}</b> ${esc(pt.words || '')}</small>` : subs[m.label] ? `<small class="hb-s">${esc(subs[m.label])}</small>` : '';
        return `${gh}<div class="hb${cls}" data-v="${m.v}"${m.hi != null ? ` data-hi="${m.hi}"` : ''}${m.ref != null ? ` data-ref="${m.ref}"` : ''}${pt ? ` data-part="${+pt.value}"` : ''}><span class="hb-l">${esc(m.label)}</span><span class="hb-r"><i style="width:${Math.max(0.6, hi / max * 100).toFixed(1)}%${lo}">${ref}</i><b>${vals[i]}${tm && termsAt === 'value' ? ` <span class="hb-tv">${tm}</span>` : ''}</b></span>${terms && termsAt === 'col' ? `<span class="hb-t">${tm}</span>` : ''}${sub}</div>`;
      }).join('')
      + `</div>` + FS.tail(f) + tableFallback(data, f);
    body = FS.rows(f, body, marks, f.unit && !unitOnValue(f.unit) ? ' ' + esc(f.unit) : '');
    // the Table names the part under its row, in the source's words
    if (part && part.label) body = body.replace(/(<th scope="row">)/g, '\u0001$1').split('\u0001').map((r) => (r.startsWith(`<th scope="row">${esc(part.row)}</th>`) ? r.replace('</tr>', `</tr><tr><th scope="row">${esc(part.label)}</th><td>${esc(part.shown)}</td></tr>`) : r)).join('');
  } else if (isPairs(f)) {
    // two series side by side, one group of two columns a row (isPairs above)
    const S = f.series.map(String), mk = Array.isArray(f.mark) ? [String(f.mark[0]), S.indexOf(String(f.mark[1])) + 1] : null;
    const ticks = Array.isArray(f.axis) ? f.axis.filter((t) => typeof t === 'number' && t > 0) : [];
    const max = Math.max(...data.map((d) => Math.max(+d[1] || 0, +d[2] || 0)), ...ticks, 1e-9);
    const lab = Array.isArray(f.labels) ? f.labels.map(String) : data.length ? [String(data[data.length - 1][0])] : [];
    const top = (d, i) => !!mk && mk[0] === String(d[0]) && mk[1] === i;
    // "phone" (14 Dec 2026: 15.3 prints the wine quarter and the last on a phone) names the labelled rows whose values still print
    // on a phone where the groups are many; without it only the last group's do, as before. A group it names other than the last
    // takes .ph, and its values end at the group's right edge
    const ph = Array.isArray(f.phone) ? f.phone.map(String) : null;
    const phOn = (d, i) => !!ph && i < data.length - 1 && ph.includes(String(d[0])) && lab.includes(String(d[0]));
    body = `<div class="cols pairs${ticks.length ? ' has-axis' : ''}${data.length > 4 ? ' many' : ''}" aria-hidden="true" style="--n:${data.length}"><div class="cols-key">${S.map((s, i) => `<span><em class="s${i + 1}"></em>${esc(s)}</span>`).join('')}</div><div class="cols-plot">`
      + ticks.map((t) => `<span class="cols-grid" style="--g:${(t / max).toFixed(3)}" data-t="${withUnit(t, f.unit)}"></span>`).join('')
      + data.map((d, k) => {
        const on = lab.includes(String(d[0])), pv = `<span class="pv${on ? '' : ' pv-off'}">${[1, 2].map((i) => `<b class="v${i}${top(d, i) ? ' top' : ''}"><em></em>${pairText(f, d, i)}</b>`).join('')}</span>`;
        return `<div class="col pair${on ? ' has-v' : ''}${phOn(d, k) ? ' ph' : ''}" data-v="${+d[1] || 0}" data-v2="${+d[2] || 0}">${pv}<span class="pb">${[1, 2].map((i) => `<i class="s${i}${top(d, i) ? ' top' : ''}" style="--h:${Math.max(0.004, (+d[i] || 0) / max).toFixed(3)}" title="${esc(S[i - 1])}, ${esc(d[0])}: ${pairText(f, d, i)}"></i>`).join('')}</span></div>`;
      }).join('')
      + `</div><div class="cols-lab">` + data.map((d) => `<span${mk && mk[0] === String(d[0]) ? ' class="top"' : ''}>${esc(d[0])}</span>`).join('') + `</div></div>` + tableFallback(data, f);
  } else if (f.type === 'columns') {
    // a series over time or generations (revision 5, 28 Oct 2026): columns in the data's order, years left to right, on an ink
    // baseline, each value over its column and each label under it; the marked column wine (the chart rule above). A range is
    // a column solid to its low end and hatched to its high end, its reference value an ink tick named beside it.
    const marks = figMarks(f, data);
    const max = Math.max(...marks.map((m) => (m.hi != null ? m.hi : m.v)), 1e-9);
    body = `<div class="cols" aria-hidden="true" style="--n:${marks.length}"><div class="cols-plot">`
      + marks.map((m) => {
        const hi = m.hi != null ? m.hi : m.v, cls = (m.rest ? ' rest' : m.top ? ' top' : '') + (m.hi != null ? ' range' : '') + (m.span ? ' span' : '');
        const lo = m.hi != null ? `;--lo:${(m.v / hi * 100).toFixed(1)}%` : '';
        const ref = m.ref != null ? `<span class="col-ref" style="bottom:${(m.ref / hi * 100).toFixed(1)}%"><span>${esc(m.refLabel)} ${fmtNum(m.ref)}</span></span>` : '';
        // a value the source words more exactly than the one decimal fmtNum keeps ("shown", as a bars figure has it: 15.3's
        // H100 rental prices, "$6.57") prints in those words, on the column, in the Table and in the PNG (1 Dec 2026)
        return `<div class="col${cls}" data-v="${m.v}"${m.hi != null ? ` data-hi="${m.hi}"` : ''}${m.ref != null ? ` data-ref="${m.ref}"` : ''}><b>${FS.shown(f, m.label) || markText(m, f.unit)}</b><i style="--h:${Math.max(0.004, hi / max).toFixed(3)}${lo}">${ref}</i></div>`;
      }).join('')
      + `</div><div class="cols-lab">` + marks.map((m) => `<span${m.top ? ' class="top"' : ''}>${esc(m.label)}</span>`).join('') + `</div></div>` + tableFallback(data, f);
    body = FS.rows(f, body, marks, f.unit && !unitOnValue(f.unit) ? ' ' + esc(f.unit) : '');
  } else if (f.type === 'change') {
    // a change, before and after (revision 5, 28 Oct 2026): one row per subject, the data's rows taken in pairs ("ASML,
    // FY2024" then "ASML, FY2025"). An open circle marks the earlier value and an arrow runs to the later one, on one axis
    // with hairline ticks; the figure's "ends" ("peak", "latest") name the two marks once, on the first row; the change is
    // written at the right. Wine goes on the largest change (the chart rule above), or on the figure's "mark".
    const pairs = [];
    for (let i = 0; i + 1 < data.length; i += 2) {
      const a = String(data[i][0]).match(/^(.*?),\s*(.+)$/) || [null, String(data[i][0]), ''], b = String(data[i + 1][0]).match(/^(.*?),\s*(.+)$/) || [null, String(data[i + 1][0]), ''];
      if (a[1] !== b[1]) warn(`figure ${f.id}: rows "${data[i][0]}" and "${data[i + 1][0]}" are not one subject's pair`);
      pairs.push({ name: a[1], when: a[2] && b[2] ? `${a[2]} to ${b[2]}` : '', a: +data[i][1], b: +data[i + 1][1] });
    }
    if (data.length % 2) warn(`figure ${f.id}: a change figure needs its rows in pairs`);
    const named = f.mark != null ? pairs.findIndex((p) => p.name === String(f.mark)) : -1;
    const most = Math.max(...pairs.map((p) => Math.abs(p.b - p.a)));
    pairs.forEach((p, i) => { p.top = named >= 0 ? i === named : Math.abs(p.b - p.a) === most; });
    const vs = pairs.flatMap((p) => [p.a, p.b]), step = f.step || 10;
    const lo = Math.floor(Math.min(...vs) / step) * step, hi = Math.ceil(Math.max(...vs) / step) * step;
    const x = (v) => ((v - lo) / (hi - lo || 1) * 100).toFixed(2) + '%';
    const ticks = []; for (let t = lo; t <= hi + 1e-9; t += step) ticks.push(t);
    const tickHTML = ticks.map((t) => `<i class="cg-tick" style="left:${x(t)}"></i>`).join('');
    const ends = Array.isArray(f.ends) ? f.ends : [];
    const vals = pairs.map((p) => spanText(p.a, p.b, f.unit));
    const lw = Math.max(...pairs.map((p) => Math.max(p.name.length, p.when.length * 0.86))), vw = Math.max(...vals.map((v) => v.replace(/&[a-z]+;/g, '&').length));
    body = `<div class="cg" aria-hidden="true" style="--lw:${(lw * 0.58 + 0.6).toFixed(1)}em;--vw:${(vw * 0.62 + 1).toFixed(1)}em">`
      + `<div class="cg-row cg-axis"><span class="cg-l"></span><span class="cg-t">${ticks.map((t) => `<span style="left:${x(t)}">${withUnit(t, f.unit)}</span>`).join('')}</span><span class="cg-v"></span></div>`
      + pairs.map((p, i) => {
        const l = Math.min(p.a, p.b), dir = p.b < p.a ? 'down' : 'up';
        const endsHTML = i === 0 && ends.length === 2 ? `<span class="cg-end" style="left:${x(p.a)}">${esc(ends[0])}</span><span class="cg-end" style="left:${x(p.b)}">${esc(ends[1])}</span>` : '';
        return `<div class="cg-row${p.top ? ' top' : ''}${endsHTML ? ' has-ends' : ''}" data-a="${p.a}" data-b="${p.b}" data-lo="${lo}" data-hi="${hi}"><span class="cg-l"><b>${esc(p.name)}</b>${p.when ? `<small>${esc(p.when)}</small>` : ''}</span>`
          + `<span class="cg-t">${tickHTML}${endsHTML}<span class="cg-arrow" data-dir="${dir}" style="left:${x(l)};width:${(Math.abs(p.b - p.a) / (hi - lo || 1) * 100).toFixed(2)}%"></span><span class="cg-from" style="left:${x(p.a)}"></span></span>`
          + `<b class="cg-v">${vals[i]}</b></div>`;
      }).join('')
      + `</div>` + tableFallback(data, f);
  } else if (f.type === 'within') {
    // parts inside a whole, on one scale (quick win A, 29 Oct 2026: 15.7 since 1 Dec 2026, one B200's build cost inside its selling price). The
    // data's first rows ("parts" of them) are the parts, from the left; then the row that totals them ("total"), a bracket over
    // the parts, and the whole ("whole"), a range drawn as one bar: an outline to its low end, hatched to its high end, with a
    // bracket over it all. The parts are carved inside the bar and named under it, each on a leader, the rightmost first so no
    // leader crosses another. Wine marks the part the title names ("mark"), as the chart rule says; the rest take the tint. A
    // row named in "about" reads "about" before its value. Hovering a part or its name lights both (FIG_JS).
    const np = Math.max(0, +f.parts || 0), find = (lab) => data.find((d) => String(d[0]) === String(lab));
    const tot = find(f.total), whole = find(f.whole);
    if (!np || np > data.length || !tot || !whole || typeof whole[2] !== 'number') { warn(`figure ${f.id}: a within figure needs its parts, its total and its whole as a range`); return ''; }
    const max = whole[2], pc = (v) => `${(v / max * 100).toFixed(3)}%`;
    let at = 0;
    const parts = data.slice(0, np).map((d, k) => { const p = { k, label: String(d[0]), v: +d[1], x0: at }; at += p.v; p.top = f.mark != null && String(f.mark) === p.label; return p; });
    if (f.mark != null && !parts.some((p) => p.top)) warn(`figure ${f.id}: its mark "${f.mark}" names no part`);
    body = `<div class="pw" aria-hidden="true" style="--b:${pc(+tot[1])};--lo:${pc(+whole[1])}">`
      + `<div class="pw-whole" data-v="${+whole[1]}" data-hi="${whole[2]}"><span class="pw-lab"><b>${esc(whole[0])}</b> ${aboutOf(f, whole[0])}${spanText(whole[1], whole[2], f.unit)}</span><i class="pw-brk"></i></div>`
      + `<div class="pw-total" data-v="${+tot[1]}"><span class="pw-lab"><b>${esc(tot[0])}</b> ${aboutOf(f, tot[0])}${withUnit(+tot[1], f.unit)}</span><i class="pw-brk"></i></div>`
      + `<div class="pw-bar"><i class="pw-range"></i>${parts.map((p) => `<i class="pw-part${p.top ? ' top' : ''}" data-k="${p.k}" data-v="${p.v}" style="--x0:${pc(p.x0)};--w:${pc(p.v)}"></i>`).join('')}</div>`
      + `<div class="pw-rows">${parts.slice().reverse().map((p, i) => `<div class="pw-row${p.top ? ' top' : ''}" data-k="${p.k}" style="--i:${i};--x:${pc(p.x0 + p.v / 2)}"><i class="pw-lead"></i><span class="pw-nm">${esc(p.label)}</span> <b class="pw-v">${aboutOf(f, p.label)}${withUnit(p.v, f.unit)}</b></div>`).join('')}</div>`
      + `</div>` + tableFallback(data, f);
  } else if (f.type === 'scale-rows') {
    /* amounts from different sources, each on its own row, drawn to one scale (14 Dec 2026: 15.8, one B200's cost to make and its
       reported price). Each of "rows" is { name, shown, at, band, to, words }: "shown" is the amount as the source gives it, printed
       as text and never computed; "at" is where its solid bar ends, "band" [from, to] a faint band behind it (a range around the
       estimate) and "to" where a light tint carries the bar on (a range above it). All three are fractions of the track, whose
       full width is the amount "scale" names, so the figure's author sets every position and nothing is worked out from the
       amounts. "words" goes under the row: its source and date. The figure's "mark" names the row drawn in wine. Every row starts
       at zero on one left edge. The Table and the CSV are the figure's "data" rows, [item, amount as text]. */
    const rows = Array.isArray(f.rows) ? f.rows.filter((r) => r && r.name && r.shown && typeof r.at === 'number') : [];
    if (!rows.length || !data.length) { warn(`${ctx.id}: figure ${f.id}: a scale-rows figure needs its rows, each with a name, its amount shown and where its bar ends ("at"), and its data`); return ''; }
    if (f.mark != null && !rows.some((r) => r.name === String(f.mark))) warn(`${ctx.id}: figure ${f.id}: its mark "${f.mark}" names no row`);
    const pc = (v) => `${+(v * 100).toFixed(3)}%`, ends = (r) => Math.max(r.at, Array.isArray(r.band) ? +r.band[1] : 0, typeof r.to === 'number' ? r.to : 0);
    body = `<div class="scl" aria-hidden="true">` + rows.map((r) => `<div class="scl-row${String(f.mark) === r.name ? ' top' : ''}">`
        + `<span class="scl-k">${esc(r.name)}</span>`
        + `<span class="scl-track">${Array.isArray(r.band) ? `<i class="scl-band" style="left:${pc(+r.band[0])};width:${pc(r.band[1] - r.band[0])}"></i>` : ''}${typeof r.to === 'number' ? `<i class="scl-tint" style="left:${pc(r.at)};width:${pc(r.to - r.at)}"></i>` : ''}<i class="scl-bar" style="width:${pc(r.at)}"></i></span>`
        + `<b class="scl-v" style="--f:${+ends(r).toFixed(4)}">${esc(r.shown)}</b>`
        + (r.words ? `<span class="scl-w">${esc(r.words)}</span>` : '') + `</div>`).join('')
      + `</div><table class="sr-only fig-table"><caption>${esc(figTitle(f))}</caption><tbody>${data.map((d) => `<tr><th scope="row">${esc(d[0])}</th><td>${esc(d[1])}</td></tr>`).join('')}</tbody></table>`;
  } else if (f.type === 'statement') {
    /* a note from a firm's accounts, set as a page of accounts and marked up (5 Dec 2026: 15.2, Anthropic's operating expenses
       sorted by purpose, with the three headings that hold compute bracketed). "head" names the note and "unit" its amounts;
       each of "rows" is { name, value, holds, also }: "holds" is the clause the mark underlines (a row without one stands
       outside the bracket, and such rows come last), "also" the rest of what the heading holds; "total" is { name, value };
       "line" is the amount the bracket names ({ by, name, shown, words }), a line from another sorting of the same accounts.
       Nothing is to scale and nothing is split. On a phone the bracket runs down the left edge of the rows it holds and its
       label goes above them. The Table and the CSV are the figure's "data" rows; it takes no PNG. */
    const rows = Array.isArray(f.rows) ? f.rows.filter((r) => r && r.name && typeof r.value === 'number') : [], L = f.line || {}, T = f.total || {};
    const inside = rows.filter((r) => r.holds).length;
    if (!rows.length || !inside || !L.name) { warn(`${ctx.id}: figure ${f.id}: a statement figure needs its rows, at least one that the line falls under ("holds"), and its line`); return ''; }
    if (rows.slice(0, inside).some((r) => !r.holds)) warn(`${ctx.id}: figure ${f.id}: the rows the line falls under come first, so the bracket can span them`);
    // every amount drawn is one of the figure's data rows, so the drawing, the Table and the CSV cannot differ
    rows.map((r) => r.value).concat(typeof T.value === 'number' ? [T.value] : []).forEach((v) => { if (!data.some((d) => d[1] === v)) warn(`${ctx.id}: figure ${f.id}: ${v} is drawn and is not in the figure's data`); });
    const amt = (v) => v.toLocaleString('en-US');
    body = `<div class="sm" aria-hidden="true" style="--in:${inside}">`
      + `<div class="sm-hd"><span>${esc(f.head || '')}</span><span>${esc(f.unit || '')}</span></div>`
      + rows.map((r, i) => `<div class="sm-r${r.holds ? '' : ' sm-out'}${i === rows.length - 1 ? ' sm-last' : ''}" style="--r:${i + 1}"><span class="sm-n">${esc(r.name)}</span><span class="sm-v">${amt(r.value)}</span><span class="sm-d">${r.holds ? `<span class="sm-u">${esc(r.holds)}</span>` : ''}${esc(r.also || '')}</span></div>`).join('')
      + (T.name ? `<div class="sm-tot" style="--r:${rows.length + 1}"><span class="sm-n">${esc(T.name)}</span><span class="sm-v">${amt(T.value)}</span></div>` : '')
      + `<div class="sm-bk"></div><div class="sm-bl"><span class="sm-k">${esc(L.by || '')}</span><b>${esc(L.name)}</b><span class="sm-x">${esc(L.shown || '')}</span><span class="sm-w">${esc(L.words || '')}</span></div>`
      + `</div><table class="sr-only fig-table"><caption>${esc(figTitle(f))}${f.unit ? ', ' + esc(f.unit) : ''}</caption><tbody>${data.map((d) => `<tr><th scope="row">${esc(d[0])}</th><td>${amt(d[1])}</td></tr>`).join('')}</tbody></table>`;
  } else if (f.type === 'explore') {
    // an explorable (21 Nov 2026): the reader steps through sourced values, each with its sentence and source; the module
    // src/modules/live-<live>.js draws the stage, and paper prints the step "print" names (build/explore.js)
    XP.problems(f).forEach((p) => warn(`${ctx.id}: figure ${f.id}: ${p}`));
    if (!XP.steps(f).length) return '';
    kick += ' · Interactive explainer';
    body = XP.body(f);
  } else if (isAnim && f.live) {
    // a live explainer (29 Oct 2026): drawn in the page by src/modules/live-<live>.js into the stage, from the figure's own
    // steps. A timed one ("seconds") plays and pauses as the videos do; an interactive one opens on its last step. Paper and
    // the PDF take its still, media/<live>-print-end.jpg (qa/redesign/live-stills.js shoots it), above the list of steps.
    const steps = (Array.isArray(f.steps) ? f.steps : []).filter((st) => st && st.k && st.cap), live = esc(f.live), timed = +f.seconds > 0;
    if (!steps.length) { warn(`${ctx.id}: live explainer ${f.id} has no steps`); return ''; }
    if (!fs.existsSync(path.join(root, 'media', f.live + '-print-end.jpg'))) warn(`${ctx.id}: live explainer ${f.id} has no print still (run node qa/redesign/live-stills.js)`);
    USED_MEDIA.add(f.live);
    kick += timed ? ` · Explainer, ${Math.round(+f.seconds)} seconds` : ' · Interactive explainer';
    const on = timed ? 0 : steps.length - 1;
    // the stage's room before its module draws it (build/explore.js SIZE, 1 Dec 2026): unseen, set by the module's own rules,
    // which is why the figure carries the module's class from here (liveClass, below)
    const room = XP.room(f.live) || { stage: '', after: '' };
    if (room.stage) liveClass = ` lv-${live}`;
    body = `<div class="anim-bar"><ol class="anim-steps">${steps.map((st, i) => `<li><button type="button" data-i="${i}"${i === on ? ' aria-current="step"' : ''}><span class="n">${String(i + 1).padStart(2, "0")}</span>${esc(st.k)}</button></li>`).join('')}</ol>${timed ? ANIM_END : ''}</div>`
      + `<div class="anim-stage" data-live="${live}"${timed ? ' role="button" tabindex="0" aria-label="Pause the animation"' : ''}>${room.stage}<img class="anim-print" src="media/${live}-print-end.jpg" alt="" loading="lazy"></div>${room.after}`
      + animCaps(steps, on, timed ? ' aria-hidden="true"' : ' aria-live="polite"')
      + `<ol class="anim-transcript">${steps.map((st) => `<li><b>${esc(st.k)}.</b> ${esc(st.cap)}</li>`).join('')}</ol>`;
  } else if (isAnim) {
    // an explainer animation rendered by build/animate.py: the step names and captions are page text, kept in time
    // with the video by app.js; the transcript is read by screen readers and printed in place of the video
    const meta = readJSON(path.join(root, 'media', f.src + '.json'), null);
    if (!meta || !Array.isArray(meta.steps)) { warn(`${ctx.id}: animation ${f.src} has not been rendered (run build/animate.py ${f.src})`); return ''; }
    USED_MEDIA.add(f.src);
    const m = `media/${esc(f.src)}`, steps = meta.steps, phone = phoneLabels(f.src);
    if (meta.duration) kick += ` · Explainer, ${Math.round(meta.duration)} seconds`;
    // data-hold is where the film stands on its finished picture. After it the file fades back to its first frame, for the loop
    // it no longer makes (23 Dec 2026), so app.js stops it there
    const hold = +(meta.duration - (meta.fade || 0)).toFixed(3);
    body = `<div class="anim-bar"><ol class="anim-steps">${steps.map((st, i) => `<li><button type="button" data-t="${+st.t0}"${i ? '' : ' aria-current="step"'}><span class="n">${String(i + 1).padStart(2, "0")}</span>${esc(st.k)}</button></li>`).join('')}</ol>${ANIM_END}</div>`
      + `<div class="anim-stage" role="button" tabindex="0" aria-label="Pause the animation" style="aspect-ratio:${meta.width}/${meta.height}">`
      + `<video muted playsinline preload="none" aria-hidden="true" data-hold="${hold}" data-src="${m}"${phone ? ` data-src-phone="${m}-nolabels"` : ''}></video>` // no poster attribute: app.js sets it (theme-matched) once the figure nears the screen, and for print
      + (phone || '') // a phone's labels, set by the page over the label-free film (phoneLabels, above)
      + `<img class="anim-print" src="${m}-print-end.jpg" alt="" loading="lazy"></div>`
      + animCaps(steps, 0, ' aria-hidden="true"')
      + `<ol class="anim-transcript">${steps.map((st) => `<li><b>${esc(st.k)}.</b> ${esc(st.cap)}</li>`).join('')}</ol>`;
  } else if (f.type === 'timeline') {
    // a row's date is a day (2019-05-16), a month (2028-03) or a bare year (2028), written as the source gave it; a year sits
    // at the start of that year and is labelled with the year alone. Rows are put in date order (ties keep their order).
    const dated = data.map((d, k) => ({ d, k, t: figDate(d[0]) }));
    if (dated.every((r) => r.t)) dated.sort((a, b) => a.t.key.localeCompare(b.t.key) || a.k - b.k);
    body = `<ol class="tl">` + dated.map((r) => `<li><span class="d">${r.t ? `<time datetime="${esc(r.t.iso)}">${esc(r.t.label)}</time>` : esc(r.d[0])}</span>${esc(r.d[1])}</li>`).join('') + `</ol>`;
  } else if (f.type === 'picture') {
    // a rendered picture with its labels set over it as page text (build/machine-parts.js). It holds no figures to cite or export
    if (!MP.has(f.id)) { warn(`${ctx.id}: picture ${f.id} has no drawing in build/machine-parts.js`); return ''; }
    USED_MEDIA.add(MP.file(f.id));
    body = MP.figure(f.id);
  } else {
    warn(`${ctx.id}: unknown figure type ${f.type}`);
    return '';
  }
  // the large line is the finding when the figure has one, with the title under it; without one, the title's first sentence,
  // with any sentences after it under it ("What one lithography system costs" over "The DUV bar is one figure …")
  const tt = figTitle(f), first = figFirst(f), rest =tt.length > first.length ? tt.slice(first.length).replace(/^\.\s*/, '').trim() : '';
  const [big, small] = finding ? [finding, tt] : rest ? [first, /[.!?)]$/.test(rest) ? rest : rest + '.'] : [tt, ''];
  const head = `<div class="fig-head"><a class="fig-k" href="#${fid}">${esc(kick)}</a>`
    + `<p class="fig-title${finding ? ' fig-find' : ''}">${esc(big)}${small ? '' : unitTag}</p>${small ? `<p class="fig-sub">${esc(small)}${unitTag}</p>` : ''}</div>`;
  // the source line: Source (or a note) first, then the actions
  const src = f.source && f.source.url ? `<span class="fs-src"><span class="fs-k">${Array.isArray(f.sources) && f.sources.some((x) => x && x.url) ? 'Sources:' : 'Source:'}</span> <a href="${safeUrl(f.source.url)}" target="_blank" rel="noopener">${esc(f.source.label || host(f.source.url))}</a>&nbsp;${srcMark}${FS.more(f, (u) => cite(u, ctx), safeUrl)}</span>`
    : (f.source && f.source.label ? `<span class="fs-src"><span class="fs-k">Source:</span> ${esc(f.source.label)}</span>` : '');
  const note = f.note ? `<span class="fs-note fig-source"><span class="fs-k">Note:</span> ${noteHTML(f.note)}</span>` : '';
  const box = `cite-${fid}`;
  // the figure's source by name and date, for the citation's Data line and the CSV (28 Oct 2026): the bibliography's date, or none
  const srcB = f.source && f.source.url ? bibOf(f.source.url) : null;
  // a chart with more sources than its main one names them all, joined by semicolons, so the Data line and the CSV credit
  // each (23 Nov 2026: 14.3 draws each hyperscaler's figure from its own results); an explorable keeps its main source here
  const allSrc = f.source ? [f.source].concat(f.type !== 'explore' && Array.isArray(f.sources) ? f.sources : []).filter((x) => x && (x.url || x.label)) : [];
  const srcName = allSrc.map((x) => String(x.label || (x.url ? host(x.url) : ''))).filter(Boolean).join('; ');
  // (a label that already gives a day, or names more than one source, keeps its own words: one date would be wrong for it)
  const srcWhen = srcB && srcB.date && !/\b(January|February|March|April|May|June|July|August|September|October|November|December) \d{4}|;/.test(srcName) ? bibDate(srcB.date) : '';
  const figURL = SITE.url + ctx.id + '/#' + fid;
  const csv = data.length && !isAnim ? `<a class="fs-csv" href="${figCSV(f, data, { num, source: srcName, when: srcWhen, url: allSrc.filter((x) => x.url).flatMap((x) => (Array.isArray(x.marks) && x.marks.length ? x.marks : [x.url]).map(String)).join('; '), page: figURL })}" download="chip-supply-chain-figure-${num.replace('.', '-')}-${esc(f.id)}.csv">CSV</a>` : '';
  // an explainer animation has no Cite (owner, 27 Oct): it explains a process and holds no figures of its own to cite
  // Table and PNG are the script's (FIG_JS). They stand in the page from the first paint, unseen and with their room kept
  // (WAIT), so the source line beside them does not wrap again as the script wires them (1 Dec 2026). The kinds that take
  // each are FIG_JS's own: no Table for a timeline, no PNG for an explorable
  const takesActs = ['bars', 'stack', 'columns', 'change', 'timeline', 'within', 'explore', 'statement', 'scale-rows'].includes(f.type);
  const tabBtn = takesActs && f.type !== 'timeline' ? `<button type="button" class="fs-tab" aria-pressed="false"${WAIT}>${PRE('Table')}</button>` : '';
  const pngBtn = takesActs && f.type !== 'explore' && f.type !== 'statement' ? `<button type="button" class="fs-png" aria-label="Save the figure as a PNG picture"${WAIT}>${PRE('PNG')}</button>` : '';
  const acts = isAnim || f.type === 'picture' ? '' : `<span class="fs-acts" data-kind="${esc(f.type)}"><button type="button" class="ch-cite-btn" aria-expanded="false" aria-controls="${box}">Cite</button>${tabBtn}${csv}${pngBtn}</span>`;
  // the citation names the figure by its title's first sentence (the sentences after it, and the note, are not its title) and
  // ends on the data it shows: "Data: <source>, <date>." (28 Oct 2026)
  const dataLine = srcName ? ` Data: ${esc(srcName)}${srcWhen ? ', ' + esc(srcWhen) : ''}.` : '';
  const citeText = isAnim || f.type === 'picture' ? '' : `<div class="ch-cite-box fig-cite-box" id="${box}" role="region" aria-label="Citation for figure ${num}" hidden><p class="ch-cite-text">Sharma, Yashvardhan. “Figure ${num}: ${esc(figShort(f))}.” <i>${CITE_WORK}</i>. Updated ${CITE_DAY(ctx.id)}. <a href="${esc(figURL)}">${esc(figURL)}</a>.${dataLine}</p></div>`;
  const strip = `<div class="fig-strip">${src}${acts}${note}${citeText}</div>`;
  return `<figure class="figure${isAnim ? ' figure--anim' : ''}${f.type === 'explore' ? ' figure--explore' : ''}${FS.figClass(f)}${liveClass}" id="${fid}" data-num="${num}"${FS.figAttrs(f)}>${head}<div class="fig-body">${body}</div>${strip}</figure>`;
}
// A date in a figure: { key, the day it sorts as; iso, for <time datetime>; label, what the reader sees }. A full day reads day
// first, "16 May 2019" (final QA B8: never the data's ISO form); a month reads "March 2028"; a bare year reads "2028" and sorts as
// 1 January. Anything else is not a date.
function figDate(s) {
  const v = String(s == null ? '' : s).trim();
  const m = v.match(/^(\d{4})(?:-(\d{2})(?:-(\d{2}))?)?$/);
  if (!m || (m[2] && (+m[2] < 1 || +m[2] > 12)) || (m[3] && (+m[3] < 1 || +m[3] > 31))) return null;
  return { key: `${m[1]}-${m[2] || '01'}-${m[3] || '01'}`, iso: v, label: m[3] ? `${+m[3]} ${MONTHS[+m[2] - 1]} ${m[1]}` : m[2] ? `${MONTHS[+m[2] - 1]} ${m[1]}` : m[1] };
}
// "about " before a value the figure gives as approximate (its "about" names the rows: 15.7's build cost, "about $6,400")
const aboutOf = (f, label) => (Array.isArray(f.about) && f.about.map(String).includes(String(label)) ? 'about ' : '');
function tableFallback(data, f) {
  // two series: a column for each, headed by its name (isPairs above)
  if (isPairs(f)) return `<table class="sr-only fig-table fig-table--pairs"><caption>${esc(figTitle(f))}</caption><thead><tr><td></td>${f.series.map((s) => `<th scope="col">${esc(s)}</th>`).join('')}</tr></thead><tbody>${data.map((d) => `<tr><th scope="row">${esc(d[0])}</th><td>${pairText(f, d, 1)}</td><td>${pairText(f, d, 2)}</td></tr>`).join('')}</tbody></table>`;
  const T = f.terms && typeof f.terms === 'object' ? f.terms : null;
  return `<table class="sr-only fig-table${T ? ' fig-table--terms' : ''}"><caption>${esc(figTitle(f))}</caption>${T ? `<thead><tr><td></td><th scope="col">Amount</th><th scope="col">${esc(f.termsHead || 'Term')}</th></tr></thead>` : ''}<tbody>${data.map((d) => `<tr><th scope="row">${esc(d[0])}</th><td>${aboutOf(f, d[0])}${typeof d[2] === 'number' ? spanText(d[1], d[2], f.unit, true) + (unitOnValue(f.unit) || !f.unit ? '' : ' ' + esc(f.unit)) : unitOnValue(f.unit) ? withUnit(d[1], f.unit) : fmtNum(d[1]) + (f.unit ? ' ' + esc(f.unit) : '')}</td>${T ? `<td class="t-term">${esc(T[d[0]] || '')}</td>` : ''}</tr>`).join('')}</tbody></table>`;
}

/* ---------------- block markdown ---------------- */
// a table cell that is a figure: an amount, a share or a range, with an optional sign, unit and bracketed note ("$2,900",
// "86.8%", "$2,800-3,100", "~$6,400", "about 40 percent" is prose and does not count)
const TABLE_FIGURE = /^[~≈<>+\-−]?\s?(about\s)?[$€£¥]?\s?\d[\d.,]*(\s?(%|bn|billion|million|M|B|k|x|×|nm|mm|W|kW|MW|GW|TWh|GB|TB\/s|GB\/s|mm2|mm²|pp))?(\s?[-–]\s?[$€£¥]?\d[\d.,]*(\s?(%|bn|M|B|k|x|nm|mm|W|GB))?)?\s*(\(.*\))?$/i;
/* A chapter's own words for its section headings (data/section-headings.json, 29 Oct 2026): { "<chapter id>": { "<the heading
   as content/*.md writes it>": "<the words the reader sees>" } }, so the stages' shared "How it works" can read "How EUV
   lithography works". Only the visible heading takes them: its id, its data-k, the rail's On this page and the phone's sheet
   keep the short heading, so every link and the rail stay as they were. A heading with no entry reads as written. The
   chapter loop warns on a chapter or a heading the file names that does not exist. */
const SECTION_HEADINGS = readJSON(path.join(root, 'data', 'section-headings.json'), {});
function markdown(src, ctx) {
  const lines = src.replace(/\r/g, '').split('\n');
  const out = [];
  const headings = [];
  const named = []; // every heading's text as written, for the check of data/section-headings.json
  const subs = []; // the ids of its "###" subsections, which a parts line may link to (partsHTML, 25 Nov 2026)
  // a "##" section's level: h2 on a chapter's page, under its h1 title (29 Oct 2026; it was h3, from when every chapter sat under
  // a page's h2), and h3 for any other Markdown (the AI Chips notes); "###" and "####" sit one and two levels below it
  const top = ctx.sectionLevel || 3;
  const renamed = SECTION_HEADINGS[ctx.id] || {};
  // a chapter's sections and subsections end on their permalink, the "#" that shows on hover (src/app.js wires its click, which
  // copies the address). It is in the page from the first paint (1 Dec 2026), so a heading that fills its line does not take
  // a second one as the script adds it; without scripts it is an ordinary link to the section. Its "#" is printed by the
  // style sheet from data-pre until the script writes it as text (PRE, below), so the page's text is as it was
  const perma = (id) => (ctx.sectionLevel === 2 ? `<a class="permalink" href="#${id}" aria-label="Copy a link to this section" title="Copy link">${PRE('#')}</a>` : '');
  let i = 0, inTakeaways = false, para = [];
  // a part of a machine (the chapter's "machineParts", build/machine-parts.js) is a row that holds its picture, its heading, its
  // maker's line and the paragraph under it, or as many as the part's "paragraphs" says, so the row closes with the last of them
  let inPart = 0;
  const closePart = (all) => { if (inPart && (all || !--inPart)) { out.push('</div>'); inPart = 0; } };
  const flushPara = () => { if (para.length) { out.push(`<p>${inline(para.join(' '), ctx)}</p>`); para = []; closePart(); } };
  const closeTakeaways = () => { if (inTakeaways) { out.push('</div>'); inTakeaways = false; } };
  while (i < lines.length) {
    let line = lines[i];
    const t = line.trim();
    if (!t) { flushPara(); i++; continue; }
    // headings
    let hm = t.match(/^(#{1,4})\s+(.*)$/);
    if (hm) {
      flushPara(); closePart(true);
      const level = hm[1].length;
      let text = hm[2].replace(/\s*\{#[^}]*\}\s*$/, '').replace(/\*\*/g, '').trim();
      if (level === 1) { i++; continue; } // chapter title comes from front matter
      const id = `${ctx.id}--${slug(text)}`;
      // the words shown: the chapter's own, when data/section-headings.json gives them; the id and data-k keep the short heading
      const shown = typeof renamed[text] === 'string' && renamed[text].trim() ? renamed[text].trim() : text;
      if (level === 2) {
        closeTakeaways();
        if (/^takeaways?$/i.test(text)) { out.push(`<div class="takeaways"><h${top} id="${id}">Takeaways</h${top}>`); inTakeaways = true; i++; continue; }
        headings.push({ id, text, shown }); // shown: the words the heading prints, which the contents rail prints too
        named.push(text);
        // data-k: the section's name in plain words, for its kicker ("05 · The chokepoint", src/modules/chapter.css)
        const kick = text.replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').trim();
        out.push(`<h${top} id="${id}" data-k="${esc(kick)}">${inline(shown, ctx)}${perma(id)}</h${top}>`);
      } else if (level === 3) {
        named.push(text); subs.push(id);
        const h = `<h${top + 1} id="${id}">${inline(shown, ctx)}${perma(id)}</h${top + 1}>`, part = (ctx.machineParts || []).find((p) => p.of === text);
        if (part) { if (part.picture) USED_MEDIA.add(MP.file(part.picture)); out.push(MP.open(part, h, esc, (t) => inline(t, ctx))); inPart = part.paragraphs || 1; } else out.push(h);
      }
      else { named.push(text); out.push(`<h${top + 2} id="${id}">${inline(shown, ctx)}</h${top + 2}>`); }
      i++; continue;
    }
    // figure marker
    let fm = t.match(/^\{\{\s*figure:\s*([\w-]+)\s*\}\}$/);
    if (fm) {
      flushPara();
      // the explainer the chapter opens on is drawn in the head (openingExplainer), so its marker places nothing here
      if (ctx.openFig && fm[1] === ctx.openFig) { i++; continue; }
      const f = (ctx.figures || []).find((x) => x.id === fm[1]);
      if (!f) warn(`${ctx.id}: figure ${fm[1]} not found in front matter`);
      out.push(figure(f, ctx));
      i++; continue;
    }
    // hr
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(t)) { flushPara(); out.push('<hr>'); i++; continue; }
    // table
    if (t.startsWith('|') && i + 1 < lines.length && /^\|?\s*:?-{2,}/.test(lines[i + 1].trim())) {
      flushPara();
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith('|')) { rows.push(lines[i].trim()); i++; }
      const cells = (r) => r.replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
      // every cell is read in reading order first, so the footnotes number as before; then a column whose filled body cells
      // are at least 60 percent figures (footnote marks aside), or that the Markdown aligns right (---:), is a figure column,
      // class "n": right-aligned on tabular digits, and a number range in its cells takes an en dash, $2,800–3,100 (decision 11)
      const head = cells(rows[0]).map((h) => inline(h, ctx));
      const body = rows.slice(2).map((r) => cells(r).map((c) => inline(c, ctx)));
      const align = cells(rows[1]);
      const plainCell = (h) => h.replace(/<sup class="cite[^"]*">[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/&nbsp;|\u00a0/g, ' ').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&').trim();
      const isFig = (h) => TABLE_FIGURE.test(plainCell(h));
      const numCol = head.map((_, c) => {
        if (/^-+:$/.test(align[c] || '')) return true;
        if (!c) return false; // the first column names the rows
        const filled = body.map((r) => r[c]).filter((h) => h != null && plainCell(h) !== '');
        return filled.length > 0 && filled.filter(isFig).length / filled.length >= 0.6;
      });
      const dashRanges = (h) => h.split(/(<[^>]+>)/).map((part, k) => (k % 2 ? part : part.replace(/(\d)-(?=[$€£¥]?\d)/g, '$1\u2013'))).join('');
      let html = `<div class="table-wrap${plainCell(head[1] || '') === 'When' ? ' tw-when' : ''}" tabindex="0"><table><thead><tr>${head.map((h, c) => `<th${numCol[c] ? ' class="n"' : ''}>${h}</th>`).join('')}</tr></thead><tbody>`;
      // a short name with a hyphen ("CoWoS-S") stays whole on a narrow screen: it broke at its hyphen (28 Oct 2026)
      const keepNames = (h) => h.split(/(<[^>]+>)/).map((part, k) => (k % 2 ? part : part.replace(/(^|[\s(])([A-Za-z0-9]+-[A-Za-z0-9]{1,3})(?=$|[\s,.;:)])/g, '$1<span class="nw">$2</span>'))).join('');
      body.forEach((cs) => { html += `<tr>${cs.map((h, c) => (numCol[c] ? `<td class="n">${dashRanges(h)}</td>` : `<td>${keepNames(h)}</td>`)).join('')}</tr>`; });
      out.push(html + '</tbody></table></div>');
      continue;
    }
    // blockquote
    if (t.startsWith('>')) {
      flushPara();
      const q = [];
      while (i < lines.length && lines[i].trim().startsWith('>')) { q.push(lines[i].trim().replace(/^>\s?/, '')); i++; }
      out.push(`<blockquote><p>${inline(q.join(' '), ctx)}</p></blockquote>`);
      continue;
    }
    // lists
    let lm = line.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
    if (lm) {
      flushPara();
      const items = [];
      while (i < lines.length) {
        const l = lines[i];
        const mm = l.match(/^(\s*)([-*+]|\d+[.)])\s+(.*)$/);
        if (mm) { items.push({ depth: mm[1].replace(/\t/g, '  ').length >= 2 ? 1 : 0, ordered: /\d/.test(mm[2]), text: mm[3] }); i++; }
        else if (l.trim() && /^\s{2,}/.test(l) && items.length) { items[items.length - 1].text += ' ' + l.trim(); i++; }
        else break;
      }
      const tag = items[0].ordered ? 'ol' : 'ul';
      let html = `<${tag}>`, open = false;
      items.forEach((it, k) => {
        if (it.depth === 1) {
          if (!open) { html = html.replace(/<\/li>$/, ''); html += `<${it.ordered ? 'ol' : 'ul'}>`; open = true; }
          html += `<li>${inline(it.text, ctx)}</li>`;
          const next = items[k + 1];
          if (!next || next.depth === 0) { html += `</${it.ordered ? 'ol' : 'ul'}></li>`; open = false; }
        } else {
          html += `<li>${inline(it.text, ctx)}</li>`;
        }
      });
      out.push(html + `</${tag}>`);
      continue;
    }
    para.push(t);
    i++;
  }
  flushPara(); closePart();
  closeTakeaways();
  return { html: out.join('\n'), headings, named, subs };
}

function wordCount(body) {
  return body.replace(/\{\{[^}]*\}\}/g, '').replace(/\(\[source\]\([^)]*\)\)/g, '').replace(/https?:\S+/g, '').split(/\s+/).filter((w) => /\w/.test(w)).length;
}

/* ---------------- nameplate ---------------- */
/* The concentration method: four bands by how many firms could credibly supply a stage today, judged by the whole market for
   the stage's main tools or products and, where the most advanced AI chips need one particular tool or product, by that one too
   (EUV). Sub-kinds of tools never qualify a stage. Extreme, the chokepoint band, is three or fewer firms or one firm above 65
   percent (owner, 23 Nov 2026: "Let's stick with the 65% figure", which leaves Metrology and Test out; the Glossary's
   "Chokepoint" entry; card.concentration in content/*.md, checked by build/validate.js; BAND_NOTE below defines each band). Where a
   figure exists for the top country's share of the segment it is a second check, and when the two disagree the supplier
   count wins (the Glossary's "Concentration" entry said so until 22 Nov 2026). Readers see one word of it (owner, 22 Nov 2026: "keep everything as unlabeled
   and the seven as choke points", then "chokepoint is good, apply it site-wide"): a stage in the Extreme band is a
   chokepoint, and a stage in any other band carries no rating word and no mark. The bands stay here for the logic only. */
const BANDS = { Extreme: 4, High: 3, Moderate: 2, Low: 1 };
const CHOKE_BAND = 'Extreme';
const isChoke = (b) => b === CHOKE_BAND;
const SUBS = { 'Very hard': 4, Hard: 3, Moderate: 2, Easy: 1 };
const SUBWORD = { 'Very hard': 'Very hard to substitute', Hard: 'Hard to substitute', Moderate: 'Moderately hard to substitute', Easy: 'Easy to substitute' };
// one sentence per band, the method's own definitions (data/glossary.json "chokepoint" gives the reader the Extreme one)
const BAND_NOTE = { Extreme: 'Three or fewer firms can supply this stage, or one firm holds more than 65 percent of it.', High: 'Four to six firms could supply this stage today, and the top two take most of the revenue.', Moderate: 'Seven or more firms could supply this stage today, none of them dominant.', Low: 'Many firms could supply this stage today, and the scarce input is something another industry sells at volume.' };
// what "chokepoint" means on this site, the Extreme band's sentence: on the chapter's card, beside the mark
const CHOKE_NOTE = BAND_NOTE[CHOKE_BAND];
/* The chokepoint mark, one component wherever a stage is listed (the home's list, the chapter's kicker and rail, the Supply
   Chain page, the summary, the Glossary's country cards): a small solid dot, the Frontispiece home's solid balloon, then the
   word in the interface type, in ink (.cpk in src/styles.css). The dot is decoration, the word says it. tag sets the element
   (a span by default) and attrs any attributes of its own, so the mark can be a glossary button */
const chokeMark = (o = {}) => `<${o.tag || 'span'} class="cpk${o.cls ? ' ' + o.cls : ''}"${o.attrs || ''}><i aria-hidden="true"></i>${o.word === false ? '' : 'Chokepoint'}</${o.tag || 'span'}>`;
const SUB_NOTE = { 'Very hard': 'No second supplier exists at the leading node, and the path to one depends on physics, decades of unwritten know-how or protected intellectual property. No one has yet repeated what the leaders did, and closing the gap takes ten years or more.', Hard: 'No second supplier exists at the leading node. The path to one is known, and closing the gap takes five to ten years.', Moderate: 'A second supplier exists but is not yet qualified at the leading node. Closing the gap takes two to five years.', Easy: 'A qualified second supplier ships today at the leading node.' };
// each plate's one name (22 Nov 2026, plates critique system 8): the subject its caption opens with, on the chapter's meta line,
// the phone strip's tag and the canvas's accessible name alike (src/app.js Stage.a11y). A caption that changes its subject
// changes its name here
const SPECIMEN_NAME = { 'boule-and-wafer': 'silicon ingot', 'cowos-exploded': 'CoWoS-L package', 'die-floorplan': 'GPU die', 'euv-scanner': 'EUV scanner', foup: 'wafer carrier (FOUP)', 'gaa-transistor': 'gate-all-around transistor', 'gas-cabinet': 'specialty gas cabinet', globe: 'globe', 'gpu-baseboard': 'eight-GPU baseboard', 'hbm-stack': 'HBM stack', package: 'chip package', photomask: 'EUV photomask', 'probe-card': 'vertical probe card', 'process-chamber': 'plasma etch chamber', rack: 'liquid-cooled rack', 'sem-column': 'electron-beam inspection column', 'substrate-layers': 'build-up substrate', 'wafer-cost': 'cost of one B200', wafer: 'wafer' };
/* The card's footnote marks (qa/round2/SCHEMA.md §1). The card's text carries no citations. Beside each text sits a list of
   urls, one per sentence, each one also cited in the chapter's body, so a mark is the chapter's own footnote number and a
   url cited on the card and in the body has one number. The chapter loop numbers sources in the order a reader meets them
   (readingOrderCites): In plain terms and In short, then the card (cardCites), then the body. */
// a sentence ends at . ! or ? followed by a space and a capital, a digit, a currency sign or an opening quote, or at the end
const cardSentences = (t) => String(t || '').replace(/\s+/g, ' ').trim().split(/(?<=[.!?])\s+(?=[\p{Lu}\p{Nd}\p{Sc}"“‘'])/u).filter(Boolean);
const CARD_STOP = /[.!?]["”’)\]]*$/; // a sentence's closing stop; its mark goes just before it, as the body's marks do
// the card's sourced texts in reading order: the substitutability test, the cost slot, each leader's share, the reason, the
// China line, the US line
function cardFields(card) {
  const sb = card.substitutability && card.substitutability.band ? card.substitutability : {};
  return [['substitutability test', sb.test, sb.testSources], ['costSignal', card.costSignal, card.costSources]]
    .concat((card.leaders || []).map((l) => [`${l.name} share`, l.share, l.source ? [l.source] : []]))
    .concat([['substitutability why', sb.why, sb.whySources], ['chinaStatus', card.chinaStatus, card.chinaSources], ['usStatus', card.usStatus, card.usSources]])
    .map(([what, text, urls]) => ({ what, text: String(text || ''), urls: (Array.isArray(urls) ? urls : []).map((u) => (u ? String(u) : '')) }));
}
// called by the chapter loop before the body is read; warns when a field's url count differs from its sentence count
function cardCites(card, ctx) {
  if (!card) return;
  const off = [];
  let any = false;
  cardFields(card).forEach((f) => {
    const urls = f.urls.filter(Boolean), n = f.text ? cardSentences(f.text).length : 0;
    if (f.urls.length) any = true;
    urls.forEach((u) => cite(u, ctx));
    if (n !== urls.length) off.push(`${f.what} ${n} sentence${n === 1 ? '' : 's'} / ${urls.length} url${urls.length === 1 ? '' : 's'}`);
  });
  if (!any) warn(`${ctx.id}: the card has no source fields (qa/round2/SCHEMA.md §1)`);
  else if (off.length) warn(`${ctx.id}: card url and sentence counts differ: ${off.join(', ')}`);
}
// The chapter is numbered in the order the page shows it (the column, design round five, 27 Oct 2026): In plain terms
// (meta.plain, the first paragraph of How it works), In short (the body's Takeaways section, which splitTakeaways moves to the
// head), the lead (the body's text before its first section), then the stage card, which stands in the text after the
// lead and before section 01 (chapterHTML). Their sources are numbered first, in that order, before markdown() numbers the
// rest of the body as it reads it; a source met again keeps its number, and every mark looks its number up by its url (cite).
// A chapter that opens on its explainer (openingExplainer, below) shows that figure right after In plain terms: afterPlain
// draws it there, so its number and any source it cites come next in reading order.
function readingOrderCites(meta, body, ctx, hasCard, afterPlain) {
  if (meta.plain) inline(String(meta.plain), ctx);
  if (afterPlain) afterPlain();
  const lines = String(body || '').replace(/\r/g, '').split('\n');
  const at = lines.findIndex((l) => /^##\s+takeaways?\s*(\{#[^}]*\})?\s*$/i.test(l.trim().replace(/\*\*/g, '')));
  if (at >= 0) {
    const rest = lines.slice(at + 1), end = rest.findIndex((l) => /^#{1,2}\s/.test(l.trim()));
    inline((end < 0 ? rest : rest.slice(0, end)).join('\n'), ctx);
  }
  if (!hasCard) return;
  // the lead: every line before the first section heading (the chapter's # title aside; a lead holds no figure)
  const first = lines.findIndex((l) => /^##\s/.test(l.trim()));
  inline((first < 0 ? [] : lines.slice(0, first)).filter((l) => !/^#\s/.test(l.trim())).join('\n'), ctx);
  cardCites(meta.card, ctx);
}
/* The chapters that open on their first explainer (the owner's choice of 21 Nov 2026, from round two of the ideas,
   MAIN/qa/ideas-nov2/chapter-open "rule", in its simpler layout): seven chapters whose In plain terms already tells the
   explainer's steps. "openOnExplainer": true in a chapter's front matter moves its first explainer, the first figure its text
   places of type animation or explore, to the head, right after In plain terms, at the width and in the style of every
   figure; a figure's id in place of true names another explainer. The figure leaves the text, so it shows once, and the
   chapter's figures number in the order the page shows them. A chapter without the flag keeps its order. */
const isExplainer = (f) => !!f && (f.type === 'animation' || f.type === 'explore');
function openingExplainer(meta, body, id) {
  const want = meta.openOnExplainer;
  if (!want) return null;
  const placed = [...String(body || '').matchAll(/^\s*\{\{\s*figure:\s*([\w-]+)\s*\}\}\s*$/gm)].map((m) => m[1]);
  const byId = (x) => (meta.figures || []).find((f) => f.id === x);
  const pick = typeof want === 'string' ? want : placed.find((x) => isExplainer(byId(x)));
  const f = pick ? byId(pick) : null;
  if (!f || !placed.includes(pick)) { warn(`${id}: openOnExplainer finds no ${typeof want === 'string' ? `placed figure "${want}"` : 'explainer placed in the text'}, so the chapter keeps its order`); return null; }
  if (!isExplainer(f)) { warn(`${id}: openOnExplainer names ${pick}, which is no explainer (animation or explore), so the chapter keeps its order`); return null; }
  if (!meta.plain) { warn(`${id}: openOnExplainer needs In plain terms (plain) to open after, so the chapter keeps its order`); return null; }
  // the figure becomes the chapter's first: any placed before it number one higher, and the text's "figure NN.N" links must follow
  if (placed.indexOf(pick) > 0) warn(`${id}: it opens on ${pick}, placed after ${placed.slice(0, placed.indexOf(pick)).join(', ')}, so those figures number one higher: check every "figure ${String(meta.number || 0).padStart(2, '0')}.n" in content/`);
  return f;
}
// the card in the text: after the lead, before the first section heading (an <h2> since 29 Oct 2026, under the chapter's h1)
const withCard = (prose, card, tag) => { if (!card) return prose; const i = prose.search(new RegExp('<' + (tag || 'h2') + '[\\s>]')); return i < 0 ? prose + card : prose.slice(0, i) + card + '\n' + prose.slice(i); };
// The marks for one place in the text. More urls than sentences: the extras sit with the last sentence, a comma between
// marks so that 1 and 2 never read as 12. A sentence with no url gets no mark.
const cardMarks = (urls, ctx) => (ctx ? urls.filter(Boolean).map((u) => cite(u, ctx)).join('<sup class="cite-sep" aria-hidden="true">,</sup>') : '');
// a card text with its marks, sentence by sentence; g wraps glossary terms (escaped HTML in and out)
function cardText(text, urls, ctx, g) {
  const ss = cardSentences(text), us = urls || [];
  return ss.map((s, i) => {
    const stop = (s.match(CARD_STOP) || [''])[0];
    return g(esc(s.slice(0, s.length - stop.length))) + cardMarks(i < ss.length - 1 ? [us[i]] : us.slice(i), ctx) + esc(stop);
  }).join(' ');
}
// a figure at the head of the cost slot: an amount, a range or a share, with its unit
const COST_LEAD = /^((?:about |roughly |up to |from |over |under |~|≈)?(?:US)?[$€£¥]?\d[\d,.]*\+?(?:\s?(?:-|–|to)\s?[$€£¥]?\d[\d,.]*)?\s?(?:[kKMBT]n?|bn|mn|billion|million|trillion|%)?)\s+(.+)$/i;
// gl, when given, marks glossary terms in the card's prose (the substitutability test, the reason and the China and US
// lines), the first use of each across the card; it takes and returns escaped HTML. ctx is the chapter's citation context
// ({ id, cites }); without it the card is drawn without marks.
// where, when given, names the stage at the card's head ("Lithography")
function nameplate(card, title, gl, ctx, where) {
  if (!card) return '';
  const g = gl || ((s) => s), plain = (s) => s;
  const F = {}; cardFields(card).forEach((f) => { F[f.what] = f.urls; });
  // a leader's share with its mark (the firm's China share of revenue is not repeated here, decision 13 of 21 Oct 2026: it stays
  // in the Suppliers drawer, the Glossary's firm card and the Export Controls chart)
  const leaders = (card.leaders || []).map((l) => `<li><span class="chip">${esc(l.country || '')}</span><span class="who">${esc(l.name)}${l.parentCC ? `<small class="who-par">parent ${esc(l.parentCC)}</small>` : ''}</span>${l.share ? ` <span class="note">${cardText(l.share, l.source ? [String(l.source)] : [], ctx, plain)}</span>` : ''}</li>`).join('');
  const countries = (card.countries || []).map((c) => `<li><span class="chip">${esc(c.code)}</span><span class="who">${esc(COUNTRY[c.code] || c.code)}</span>${c.note ? ` <span class="note">${esc(c.note)}</span>` : ''}</li>`).join('');
  const sub = card.substitution || {};
  const sb = card.substitutability && card.substitutability.band ? card.substitutability : null;
  const conc = card.concentration || '';
  // Cost signal: lead with the number when the first sentence starts with one, the rest of that sentence and any others in
  // small type below; a first sentence that does not gets the small reading face, never the display size. The first mark
  // goes at the end of the first sentence, wherever that falls, and each later sentence carries its own.
  const costSS = cardSentences(card.costSignal), costU = F.costSignal || [];
  const first = costSS[0] || '', firstStop = (first.match(CARD_STOP) || [''])[0], firstBody = first.slice(0, first.length - firstStop.length);
  const firstMarks = cardMarks(costSS.length > 1 ? [costU[0]] : costU, ctx);
  const numLead = firstBody.match(COST_LEAD), lead = !!(numLead && firstBody.length > 30);
  const costLong = !lead && firstBody.length > 30;
  const restHTML = costSS.length > 1 ? cardText(costSS.slice(1).join(' '), costU.slice(1), ctx, plain) : '';
  // a figure set large drops its full stop; a first sentence in the reading face keeps it
  const costHeadHTML = lead ? esc(numLead[1]) : first ? esc(firstBody) + firstMarks + (costLong ? esc(firstStop) : '') : '—';
  const costSubHTML = lead ? esc(numLead[2]) + firstMarks + esc(firstStop) + (restHTML ? ' ' + restHTML : '') : restHTML;
  const costLabel = card.costLabel ? esc(card.costLabel) : 'Price or market size';
  return `<section class="plate" aria-label="Stage card${title ? ' for ' + esc(title) : ''}">
<header class="plate-head"><span class="label">Stage card</span>${where ? `<span class="plate-where">${esc(where)}</span>` : ''}</header>
${isChoke(conc) ? `<p class="plate-cpk">${chokeMark({ tag: 'button', cls: 'gl-term', attrs: ' type="button" data-term="chokepoint"' })}<span class="sub">${esc(CHOKE_NOTE)}</span></p>` : ''}
<div class="plate-kpis">
${sb ? `<div><span class="k">Substitutability</span><b class="v sub-${SUBS[sb.band] || 0}"><button type="button" class="gl-term v-btn" data-band="${SUBS[sb.band] || 0}" data-term="substitutability" data-head="${esc(SUBWORD[sb.band] || sb.band)}" data-note="${esc(SUB_NOTE[sb.band] || '')}" data-test="${esc(sb.test || '')}">${esc(sb.band)}</button></b>${sb.test ? `<span class="sub">${cardText(sb.test, F['substitutability test'], ctx, g)}</span>` : ''}</div>` : `<div><span class="k">Substitution time</span><b class="v">${esc(sub.years || '—')}${sub.years && !/year/i.test(sub.years) ? '<small>years</small>' : ''}</b></div>`}
<div><span class="k">${costLabel}</span><b class="v cost${costLong ? ' long' : ''}">${costHeadHTML}</b>${costSubHTML ? `<span class="sub">${costSubHTML}</span>` : ''}</div>
</div>
<dl class="plate-rows">
${leaders ? `<div class="row row--leads"><dt>Who leads</dt><dd><ul>${leaders}</ul></dd></div>` : ''}
${countries ? `<div class="row row--where"><dt>Where it is made</dt><dd><ul>${countries}</ul></dd></div>` : ''}
${(sb && sb.why) || sub.why ? `<div class="row row--why"><dt>Why substitution is ${sb && SUBS[sb.band] <= 2 ? 'possible' : 'slow'}</dt><dd class="why">${sb && sb.why ? cardText(sb.why, F['substitutability why'], ctx, g) : g(esc(sub.why))}</dd></div>` : ''}
</dl>
${card.chinaStatus || card.usStatus ? `<div class="plate-status">${card.chinaStatus ? `<div><span class="k">Where China stands</span><p>${cardText(card.chinaStatus, F.chinaStatus, ctx, g)}</p></div>` : ''}${card.usStatus ? `<div><span class="k">Where the US stands</span><p>${cardText(card.usStatus, F.usStatus, ctx, g)}</p></div>` : ''}</div>` : ''}
</section>`;
}

/* ---------------- chapters ---------------- */
const contentDir = path.join(root, 'content');
const files = fs.existsSync(contentDir) ? fs.readdirSync(contentDir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort() : [];
const chapters = [];
let geo = null;
const headingsOf = new Map(); // each chapter's headings as written, for the check of data/section-headings.json below
for (const f of files) {
  const { meta, body } = parseChapter(read(path.join(contentDir, f)), f);
  const id = meta.id || f.replace(/^\d\d-/, '').replace(/\.md$/, '');
  // sectionLevel: the chapter's sections are h2 under its h1 title (markdown(), 29 Oct 2026)
  const ctx = { id, cites: [], figures: meta.figures || [], machineParts: meta.machineParts || [], number: meta.number || chapters.length + 1, figList: [], sectionLevel: 2 };
  // the explainer the chapter opens on, drawn after In plain terms (its number and sources in that place), then left out of the text
  const open = openingExplainer(meta, body, id);
  let openFig = '';
  readingOrderCites(meta, body, ctx, STAGES.isStage({ id, number: meta.number }), open ? () => { openFig = figure(open, ctx).replace(/^<figure class="figure/, '<figure class="figure fig-open'); ctx.openFig = open.id; } : null);
  const { html, headings, named, subs } = markdown(body, ctx);
  headingsOf.set(id, named);
  const words = wordCount(body);
  // figList: the figures in the order the page shows them, numbered "04.1" on, for the contents rail (chapterHTML)
  const ch = { file: f, id, meta, html, openFig, headings, subHeadings: subs, words, cites: ctx.cites, figList: ctx.figList, number: meta.number || chapters.length + 1, title: meta.title || id };
  (meta.figures || []).forEach((fig) => { if (!body.includes(`{{figure:${fig.id}}}`)) warn(`${id}: figure ${fig.id} defined but never placed`); });
  if (id === 'geopolitics') geo = ch; else chapters.push(ch);
}
chapters.sort((a, b) => a.number - b.number);
if (!chapters.length) warn('no chapters found; building with a placeholder');
/* a card's leader owned by a company based in another country carries its parent's country (parentCC), which every "Who leads"
   prints beside the leader's own ("US · parent DE"): the supplier list's rule, a subsidiary under the country where it is based
   with its parent shown (UX test, 24 Nov 2026). The parent is data/suppliers.json's, matched by name or its first word(s) */
{
  const SUP0 = readJSON(path.join(root, 'data', 'suppliers.json'), []) || [];
  const supOf = (n) => SUP0.find((s) => s.name === n) || SUP0.find((s) => s.name.startsWith(n + ' '));
  chapters.concat(geo ? [geo] : []).forEach((ch) => ((ch.meta.card || {}).leaders || []).forEach((l) => {
    const s = l && l.name ? supOf(l.name) : null;
    if (s && s.parent && s.parent.country && s.parent.country !== (l.country || s.country)) l.parentCC = s.parent.country;
  }));
}
// data/section-headings.json names only chapters that exist, and only headings each of them has, as content/*.md writes them
// (a "Takeaways" heading leads the chapter as In short, so it is not one); each entry's words are a line of text
if (!SECTION_HEADINGS || typeof SECTION_HEADINGS !== 'object' || Array.isArray(SECTION_HEADINGS)) warn('section headings: data/section-headings.json is not an object keyed by chapter id');
else Object.entries(SECTION_HEADINGS).forEach(([cid, map]) => {
  if (!headingsOf.has(cid)) { warn(`section headings: no chapter "${cid}" (chapters: ${[...headingsOf.keys()].join(', ')})`); return; }
  if (!map || typeof map !== 'object' || Array.isArray(map)) { warn(`section headings: ${cid} is not an object of heading: words`); return; }
  Object.entries(map).forEach(([key, words]) => {
    if (!headingsOf.get(cid).includes(key)) warn(`section headings: ${cid} has no heading "${key}" (its headings: ${headingsOf.get(cid).join(' · ')})`);
    if (typeof words !== 'string' || !words.trim()) warn(`section headings: ${cid} "${key}" has no words, so it reads as written`);
    else if (/[<>\n]/.test(words)) warn(`section headings: ${cid} "${key}" holds markup or a line break`);
  });
});

const pad = (n) => String(n).padStart(2, '0');
const SHORT = { 'design-and-eda': 'Design', 'silicon-and-wafers': 'Silicon', 'chemicals-gases-and-photoresist': 'Chem­icals', lithography: 'Litho', 'photomasks-and-pellicles': 'Masks', 'deposition-and-etch': 'Dep / etch', 'metrology-and-inspection': 'Metro­logy', 'foundries-and-fabs': 'Foundry', 'memory-and-hbm': 'Memory', 'advanced-packaging': 'Pack­aging', 'substrates-and-pcbs': 'Sub­strate', 'test-and-assembly': 'Test', 'systems-and-networking': 'Systems', 'data-centers-and-power': 'Power', 'introduction-and-goals': 'Intro', 'component-costs': 'Costs', geopolitics: 'Geopolitics' };
const WORDS = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten', 'eleven', 'twelve', 'thirteen', 'fourteen', 'fifteen', 'sixteen', 'seventeen', 'eighteen', 'nineteen', 'twenty'];
const word = (n) => WORDS[n] || String(n);
const cap = (t) => t.charAt(0).toUpperCase() + t.slice(1);
const isStage = (ch) => STAGES.isStage(ch); // every chapter but the economics chapter and the essay is a stage (build/stages.js)
const stages = chapters.filter(isStage);
const textOf = (html) => String(html || '').replace(/<sup class="cite(?:-sep)?"[^>]*>[\s\S]*?<\/sup>/g, '').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/\s+/g, ' ').trim();
const norm = (t) => textOf(t).toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
// Pull the Takeaways block out of the body so it can lead the chapter as "In short" (its heading is a section's, h2).
function splitTakeaways(html) {
  const m = html.match(/<div class="takeaways"><h2[^>]*>Takeaways<\/h2>([\s\S]*?)<\/div>\s*$/) || html.match(/<div class="takeaways"><h2[^>]*>Takeaways<\/h2>([\s\S]*?)<\/div>/);
  if (!m) return { body: html, inShort: '' };
  return { body: html.replace(m[0], ''), inShort: m[1].trim() };
}
// Replace the paragraph that repeats meta.plain with a highlighted "In plain terms" box (or insert one after the first h3).
// Remove the paragraph that repeats meta.plain from the body; the head shows it as the "In plain terms" box, whose heading
// is a section's, h2 (29 Oct 2026)
function plainBox(html, plain, ctx) {
  if (!plain) return { html, box: '' };
  const key = norm(plain).slice(0, 60);
  let done = false;
  html = html.replace(/<p>([\s\S]*?)<\/p>/g, (whole, inner) => { if (!done && key && norm(inner).slice(0, 60) === key) { done = true; return ''; } return whole; });
  return { html, box: `<div class="plain" id="${esc(ctx.id)}--plain"><h2 class="label">In plain terms</h2><p>${inline(plain, ctx)}</p></div>` };
}
// the main page's "In plain terms" box, with the first use of each glossary term in its paragraph marked (the label is left alone)
const glPlain = (box) => String(box || '').replace(/<p>([\s\S]*)<\/p>/, (m, inner) => `<p>${glossaryWrap(inner)}</p>`);
/* ---------------- glossary terms in the prose ----------------
   The first time a chapter uses a glossary term, it is wrapped in a button the runtime hangs a
   definition popover on. Headings, links, code, citation marks, figures and the card are left alone. */
const glossary = readJSON(path.join(root, 'data', 'glossary.json'), []);
const GL_SKIP = /^(a|code|sup|button|svg|figure|h1|h2|h3|h4|h5|h6|dt|dd)$/i;
const glVariants = (() => {
  const marked = glossary.filter((g) => g.mark !== false); // "mark": false keeps an entry's word plain in the prose ("semiconductor" in a firm's name, HBM's "channels")
  const canon = new Set(marked.map((g) => String(g.term).toLowerCase()));
  const map = new Map();
  marked.forEach((g) => map.set(String(g.term).toLowerCase(), g.term));
  marked.forEach((g) => String(g.aka || '').split(/,\s*/).forEach((a) => {
    a = a.trim();
    // some aka fields carry a gloss rather than an alternate name ("singular of dice", "for example N2 or 18A")
    if (!a || a.includes(';') || /^(part of|singular of|when |for example|also )/i.test(a)) return;
    if (canon.has(a.toLowerCase()) || map.has(a.toLowerCase())) return;
    map.set(a.toLowerCase(), g.term);
  }));
  return [...map.entries()].map(([v, term]) => ({ v, term })).sort((a, b) => b.v.length - a.v.length);
})();
const glRE = glVariants.length
  ? new RegExp('(?<![A-Za-z0-9])(' + glVariants.map((t) => t.v.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/\s+/g, '\\s+')).join('|') + ')(?![A-Za-z0-9])', 'gi')
  : null;
const glTermOf = new Map(glVariants.map((t) => [t.v, t.term]));
// `used` lets several pieces of one block share a single first use (the card's test, reason and China and US lines)
function glossaryWrap(html, used) {
  if (!glRE) return html;
  used = used || new Set();
  // a term's button keeps the punctuation after it on its line: a button is a box of its own, so the browser could otherwise
  // start a line with the comma (font check, 27 Oct)
  const keepLine = (s) => s.replace(/(<button type="button" class="gl-term" data-term="[^"]*">[^<]*<\/button>)([,.;:!?)\]]+)/g, '<span class="nw">$1$2</span>');
  const wrapText = (text) => keepLine(text.split(/(&[a-zA-Z#][a-zA-Z0-9]*;)/).map((part, i) => {
    if (i % 2) return part; // an HTML entity: leave it whole
    return part.replace(glRE, (match, _v, offset, str) => {
      const term = glTermOf.get(match.toLowerCase().replace(/\s+/g, ' '));
      if (!term || used.has(term)) return match;
      if (/^lot$/i.test(match) && /\ba\s+$/i.test(str.slice(Math.max(0, offset - 3), offset))) return match; // "a lot" is not a wafer lot
      if (/^interconnect$/i.test(match) && /\bsilicon\s+$/i.test(str.slice(Math.max(0, offset - 9), offset))) return match; // TSMC's local silicon interconnect lies inside a package
      if (/^package$/i.test(match) && /^\s+(?:and test|includes|specification)\b/.test(str.slice(offset + match.length))) return match; // firms that package and test chips, a package of bills, the package of an HBM stack
      if (/^advanced-node$/i.test(match) && /^\s+capacity\b/.test(str.slice(offset + match.length))) return match; // chapter 8: SemiAnalysis ties that figure to no node size, and the entry gives one
      used.add(term);
      return `<button type="button" class="gl-term" data-term="${esc(term.toLowerCase())}">${match}</button>`;
    });
  }).join(''));
  let out = '', last = 0, m, depth = 0;
  const tag = /<(\/?)([a-zA-Z][\w-]*)\b[^>]*?(\/?)>/g;
  while ((m = tag.exec(html))) {
    const text = html.slice(last, m.index);
    out += depth ? text : wrapText(text);
    out += m[0];
    last = tag.lastIndex;
    if (GL_SKIP.test(m[2]) && !m[3]) depth += m[1] ? -1 : 1;
    if (depth < 0) depth = 0;
  }
  out += depth ? html.slice(last) : wrapText(html.slice(last));
  return out;
}
// a term button is an atomic inline, so a line may break after it and start with its footnote mark. On every written page
// (writePage, below) the button, its marks and any closing punctuation stay on one line. The card's marks go in after
// glossaryWrap has run, so this waits for the finished page (design10 chapter P1.2, 29 Oct 2026; 21 October's P1.2 had come back)
const keepMarks = (h) => h.replace(/(?<!<span class="nw">)(<button type="button" class="gl-term" data-term="[^"]*">[^<]*<\/button>)((?:<sup class="cite(?:-sep)?"[^>]*>[\s\S]*?<\/sup>)+[,.;:!?)\]]*)/g, '<span class="nw">$1$2</span>');

// The reading spine: the numbered chapters, then the geopolitics essay, which sits on its own route.
const chapterHref = (c) => '#' + esc(c.id); // the essay is the last chapter inside the chain
/* The end of a chapter is a door to the next one (the hybrid mockup's .nextx, approved in design round three): where the next
   chapter sits in the chain, its title large, its one line, a button and a still of its specimen, with Previous as a small
   second link. The Chain shows one chapter at a time, so the door is the way on. The last chapter's door leads back to the
   contents. prevNext passes how a chapter is linked (attrs), the element the door is (tag) and where the media folder is
   (media); the readable pages, which drew it too until 28 Oct 2026, passed their own. The last two chapters are not stages, and the site groups them as "Across the chain" (the
   contents, the phone's sheet), so their doors say so. */
// the still of a chapter's plate, with no labels or dimensions (build/plate-stills.js)
function chapterDoor(ch, attrs, tag, media) {
  const seq = chapters.concat(geo ? [geo] : []);
  const i = seq.findIndex((c) => c.id === ch.id);
  if (i < 0) return '';
  const prev = seq[i - 1], next = seq[i + 1];
  // the door numbers a chapter as the kicker does: "Stage 5 of 14", or "Across the chain" (28 Oct 2026)
  const where = (c) => { const si = stages.findIndex((x) => x.id === c.id); return si >= 0 ? `Stage ${si + 1} of ${stages.length}` : 'Across the chain'; };
  const go = (words) => `<span class="go">${words}<span class="circ" aria-hidden="true">→</span></span>`;
  // the drawing is the title's picture, so it has no words of its own; the two chapters that are not stages keep their night ground
  const st = next ? plateImg(next.id, 'door') : '';
  const ex = st ? `<span class="ex">${media ? st.replace(/src="media\//g, `src="${media}`) : st}</span>` : '';
  const nx = next
    ? `<a class="pn next" ${attrs(next)}><span class="label">Next · ${where(next)}</span><span class="t">${esc(next.title)}</span>${next.meta.oneLiner ? `<span class="ol">${esc(next.meta.oneLiner)}</span>` : ''}${go('Continue reading')}${ex}</a>`
    : `<a class="pn next" href="#/chain"><span class="label">Contents</span><span class="t">All ${word(seq.length)} chapters</span><span class="ol">The ${word(stages.length)} stages run from chip design to the data center. The last ${word(seq.length - stages.length)} chapters cover how the money for AI moves down the chain and who controls it.</span>${go('Back to the contents')}</a>`;
  const pv = prev ? `<a class="pn prev" ${attrs(prev)}><span class="label">Previous · ${where(prev)}</span><span class="t">${esc(prev.title)}</span></a>` : '';
  return tag === 'div' ? `<div class="prevnext">${nx}${pv}</div>` : `<nav class="prevnext" aria-label="Next chapter">${nx}${pv}</nav>`;
}
const prevNext = (ch) => chapterDoor(ch, (c) => `href="${esc(c.id)}/" data-route="${chapterHref(c)}"`, 'nav', 'media/');
// End-of-chapter flashcards: four cards (question on the front, answer and reason on the back), then the four things to
// remember (data/flashcards.json, keyed by chapter id). Start here ends with a deck of its own, "intro" in the same file,
// built by the same deckHTML in build/modules/walk.js (ctx.deckHTML).
const flashcards = readJSON(path.join(root, 'data', 'flashcards.json'), {});
const NUM_WORD = ['', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'];
function reviewHTML(ch) {
  const fc = flashcards[ch.id];
  if (!fc || !Array.isArray(fc.cards) || !fc.cards.length) return '';
  // each card's reason ends with a link back to the section of the chapter that covers it
  // the deck's title is one of the chapter's sections, h2 (29 Oct 2026)
  // a card whose idea is stated only on the stage card names "Stage card", which links to the card (29 Oct 2026; "Chokepoint card"
  // until 23 Nov 2026, when the owner kept the word for the chokepoint stages)
  return deckHTML(fc, { id: ch.id, title: ch.title, level: 2, more: (c, i) => {
    if (c.section === 'Stage card') return { href: `#${ch.id}--card`, text: 'Reread: Stage card' };
    const anchor = c.section ? `${ch.id}--${slug(c.section)}` : '';
    if (anchor && !ch.html.includes(`id="${anchor}"`)) warn(`flashcards ${ch.id} #${i + 1}: no section "${c.section}"`);
    // the link names the section as its heading prints it (data/section-headings.json), the anchor keeps the short key's id
    const shown = (SECTION_HEADINGS[ch.id] || {})[c.section];
    return anchor ? { href: '#' + anchor, text: 'Reread: ' + (typeof shown === 'string' && shown.trim() ? shown.trim() : c.section) } : null;
  } });
}
// the days a card marked "Knew it" for the first time stays away, from the app's own table (src/app.js FC_DAYS)
const FC_FIRST_DAYS = (() => { const m = /var FC_DAYS = \[(\d+)/.exec(read(path.join(root, 'src', 'app.js'))); if (!m) warn('flashcards: src/app.js gives no FC_DAYS, so the cards keep 3 days in their unseen line'); return m ? +m[1] : 3; })();
// one deck, wherever it sits: o.id makes its address ("<id>--flashcards"), o.title its label, o.more(card, i) the link that
// ends a card's reason ({ href, text } or null), o.attrs any attributes of its own (Start here's names its storage key),
// o.sub the line beside its title and o.level its title's heading level (h3, or a chapter's h2), the things to remember one below
function deckHTML(fc, o) {
  const n = fc.cards.length, lv = o.level || 3;
  // a chapter's deck is spaced (src/app.js FC.spaced: every deck but one with a data-deck of its own), and the script writes a
  // line over each card's two marks, when each brings the card back. The line stands in the card from the first paint with
  // the words a first reading gets, unseen (PRE, WAIT), so the card is as tall before the script as after
  const spaced = !/\sdata-deck=/.test(o.attrs || '');
  const when = spaced ? `<p class="fc-when"${WAIT}>${PRE(`Knew it: back in ${FC_FIRST_DAYS} days. Didn’t know: back tomorrow.`)}</p>` : '';
  const cards = fc.cards.map((c, i) => {
    if (!c.q || !c.a) warn(`flashcards ${o.id} #${i + 1}: needs q and a`);
    const link = o.more(c, i);
    const more = link ? ` <a class="fc-more" href="${esc(link.href)}">${esc(link.text)}</a>` : '';
    // the squares under the deck show the place; a screen reader hears it here. Clipped in place, not moved off to the left as
    // .sr-only is: on the turned card's back a left offset becomes a right one and widened the page by 10,000 px
    const count = `<span class="fc-n">Card ${i + 1} of ${n}. </span>`;
    return `<div class="fc-card" data-i="${i}"${i ? ' hidden' : ''}>`
      + `<div class="fc-face fc-front"><div class="fc-row">${count}<span class="label">Question</span></div><p class="fc-q">${esc(c.q)}</p><div class="fc-row fc-row--end"><button type="button" class="fc-btn fc-btn--solid fc-show">Show answer</button></div></div>`
      + `<div class="fc-face fc-back" inert><div class="fc-row">${count}<span class="label">Answer</span></div><p class="fc-a">${esc(c.a)}</p>${c.why || more ? `<p class="fc-why">${esc(c.why || '')}${more}</p>` : ''}${when}<div class="fc-row fc-row--foot"><button type="button" class="fc-link fc-flipback">Show question</button><span class="fc-marks"><button type="button" class="fc-btn fc-mark" data-known="0">Didn’t know</button><button type="button" class="fc-btn fc-btn--solid fc-mark" data-known="1">Knew it</button></span></div></div>`
      + `</div>`;
  }).join('');
  const dots = `<span class="fc-dots" aria-hidden="true">${fc.cards.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>`;
  const keep = Array.isArray(fc.takeaways) && fc.takeaways.length ? `<div class="rv-keep"><h${lv + 1} class="label">${NUM_WORD[fc.takeaways.length] || fc.takeaways.length} things to remember</h${lv + 1}><ul>${fc.takeaways.map((t) => `<li>${esc(t)}</li>`).join('')}</ul></div>` : '';
  // the deck's id is the address search links to (src/app.js opens the deck at the card that was found)
  return `<section class="review fc" id="${esc(o.id)}--flashcards"${o.attrs || ''} aria-label="Flashcards: ${esc(o.title)}"><header class="rv-head"><h${lv} class="rv-title">Flashcards</h${lv}><p class="rv-sub">${esc(o.sub || 'Recall each answer, then turn the card.')}</p></header>`
    + `<div class="fc-deck"><div class="fc-behind fc-behind--2"></div><div class="fc-behind"></div>${cards}</div>`
    + `<div class="fc-nav">${dots}<span class="fc-steps"><button type="button" class="fc-link fc-prev" disabled>Previous card</button><button type="button" class="fc-link fc-next" disabled>Next card</button></span></div>`
    + `<div class="fc-end" hidden><p class="fc-score"><span class="fc-big"></span><span class="fc-score-t"></span></p>${keep}<p class="fc-row fc-row--gap"><button type="button" class="fc-btn fc-back-to-cards">Previous card</button><button type="button" class="fc-btn fc-reset">Start over</button></p></div></section>`;
}
// the chapter's share link: a plain link to its own page; a click copies the address
// (src/app.js). It leads the cite line's actions (citeBlock).
const copyLink = (id) => `<a class="ch-copy ch-cite-copylink" href="${esc(id)}/" data-copy="${SITE.url}${esc(id)}/" aria-label="Copy a link to this chapter">Link to chapter</a>`;
/* ---------------- the cite line under each chapter title ----------------
   The chapter head is one line of facts (.ch-meta: words / minutes, the specimen, "Updated <day>") and one line of actions,
   this one: "Link to chapter · Cite this chapter · Chapter PDF" (lead, the copy link). The day is the chapter's own (page
   dates, below). The citation names the chapter and its page; Chapter PDF downloads the chapter's own PDF. The toggle is a
   button (CITE_JS). Until 28 Oct 2026 the readable pages drew it as a link to the citation too. */
// each chapter's PDF, dist/pdf/<id>.pdf (written by build/chapter_pdfs.py, not by the build): the cite line links it and the
// sitemap lists it once the file exists, so a chapter not yet printed never shows a broken link
const chapterPDFs = new Map();
function chapterPDF(id) {
  if (!chapterPDFs.has(id)) {
    let v = null;
    try {
      const bytes = fs.readFileSync(path.join(root, 'dist', 'pdf', id + '.pdf'));
      v = { href: 'pdf/' + id + '.pdf', bytes, pages: (bytes.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length };
    } catch (e) { v = null; }
    chapterPDFs.set(id, v);
  }
  return chapterPDFs.get(id);
}
function citeBlock(ch, day, lead) {
  const url = SITE.url + ch.id + '/', box = 'cite-' + ch.id;
  const toggle = `<button type="button" class="ch-cite-btn" aria-expanded="false" aria-controls="${box}">Cite this chapter</button>`;
  // saved under a name that says what it is: chip-supply-chain-lithography.pdf, not lithography.pdf
  const pdf = chapterPDF(ch.id);
  const pdfLink = pdf ? `<span class="ch-cite-sep" aria-hidden="true">·</span><a class="ch-cite-pdf" href="${pdf.href}" download="chip-supply-chain-${esc(ch.id)}.pdf" type="application/pdf" title="${esc(ch.title)} as a PDF${pdf.pages ? `, ${pdf.pages} pages` : ''}">Chapter PDF</a>` : '';
  return `<div class="ch-cite"><p class="ch-cite-line">${lead ? lead + '<span class="ch-cite-sep" aria-hidden="true">·</span>' : ''}${toggle}${pdfLink}</p>`
    + `<div class="ch-cite-box" id="${box}" role="region" aria-label="Citation for this chapter" hidden><p class="ch-cite-text">Sharma, Yashvardhan. “${esc(ch.title)}.” <i>${CITE_WORK}</i>. Updated ${esc(day)}. <a href="${esc(url)}">${esc(url)}</a></p></div></div>`;
}
// the toggle and the copy control, part of the shared app (dist/assets/app.js; the readable pages carried it too until 28 Oct 2026)
const CITE_JS = `(function(){
function copyBtn(b){if(b.querySelector('.ch-cite-copy')||!(navigator.clipboard&&navigator.clipboard.writeText))return;var c=document.createElement('button');c.type='button';c.className='ch-cite-copy';c.textContent='Copy citation';b.appendChild(c);}
function set(t,open){var b=document.getElementById(t.getAttribute('aria-controls'));if(!b)return;t.setAttribute('aria-expanded',open?'true':'false');b.hidden=!open;b.classList.toggle('is-open',open);if(open)copyBtn(b);}
document.addEventListener('click',function(e){var t=e.target.closest?e.target.closest('.ch-cite-btn, .ch-cite-copy'):null;if(!t)return;
if(t.classList.contains('ch-cite-btn')){e.preventDefault();set(t,t.getAttribute('aria-expanded')!=='true');return;}
var p=t.parentNode.querySelector('.ch-cite-text'),text=p?p.textContent.replace(/\\s+/g,' ').trim():'';
navigator.clipboard.writeText(text).then(function(){t.textContent='Copied';setTimeout(function(){t.textContent='Copy citation';},1600);},function(){t.textContent='Copy failed';});});
document.addEventListener('keydown',function(e){if(e.key!==' ')return;var t=e.target.closest?e.target.closest('a.ch-cite-btn'):null;if(!t)return;e.preventDefault();set(t,t.getAttribute('aria-expanded')!=='true');});
Array.prototype.forEach.call(document.querySelectorAll('a.ch-cite-btn'),function(a){a.setAttribute('role','button');a.setAttribute('aria-expanded','false');});
try{var o=location.hash.length>1?document.getElementById(location.hash.slice(1)):null;if(o&&o.classList.contains('ch-cite-box')){var t=document.querySelector('.ch-cite-btn[aria-controls="'+o.id+'"]');if(t)set(t,true);}}catch(e){}
})();`;
// A figure's Table and PNG actions (figure() above draws Cite and CSV, which need no script). Part of the shared app, as
// CITE_JS is. Table shows the figure's own rows in place of its chart, and back; PNG draws the figure, always on the light
// ground, to a 1,600 px wide picture and saves it: bars (with their ranges), columns and change rows, read back from the marks
// figure() drew, with the chart rule's wine where the page has it.
const FIG_JS = `(function(){
var D=document;
function el(t,c,x){var e=D.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e;}
function wrap(g,s,w){var out=[],line='';String(s).split(/\\s+/).forEach(function(word){var t=line?line+' '+word:word;if(g.measureText(t).width>w&&line){out.push(line);line=word;}else line=t;});if(line)out.push(line);return out;}
// the source line: wrapped over up to three lines, with an ellipsis where a longer one is cut, never a bare cut mid-phrase (visual QA, 1 Dec 2026)
function srcLines(g,srcT,w,F){g.font='400 12.5px '+F;var a=wrap(g,(srcT?'Source: '+srcT:''),w);if(a.length>3){a=a.slice(0,3);var t=a[2];while(t.length>1&&g.measureText(t+'\u2026').width>w)t=t.slice(0,-1);a[2]=t.replace(/[\\s,;]+$/,'')+'\u2026';}return a;}
function txt(n){return n?n.textContent.replace(/\\s+/g,' ').trim():'';}
function save(cv,fig,k){cv.toBlob(function(b){if(!b)return;var a=el('a');a.href=URL.createObjectURL(b);a.download='chip-supply-chain-'+(k.replace(/^Figure\\s*/,'figure-').replace(/[^0-9a-z]+/gi,'-').toLowerCase())+'-'+(fig.id.replace(/^fig-/,'').replace(((fig.closest('article.chapter')||{}).id||'x')+'-','')||'chart')+'.png';D.body.appendChild(a);a.click();setTimeout(function(){URL.revokeObjectURL(a.href);a.remove();},2000);},'image/png');}
/* a timeline (08.2, 16.1; 28 Oct 2026): its dates in the code face down the left, each event beside its date, on hairlines */
function pngTl(fig){
var items=[].slice.call(fig.querySelectorAll('.fig-body .tl li'));if(!items.length)return;
var k=txt(fig.querySelector('.fig-k')),t1=txt(fig.querySelector('.fig-title')),t2=txt(fig.querySelector('.fig-sub'));
var dl=(/Data: (.+)\\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1],src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var srcT=dl||(sc?txt(sc).replace(/\\s*\\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\\/\\//,'');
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
var dl=(/Data: (.+)\\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1],src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var srcT=dl||(sc?txt(sc).replace(/\\s*\\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\\/\\//,'');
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
var dl=(/Data: (.+)\\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1];
var srcT=dl||(sc?txt(sc).replace(/\\s*\\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\\/\\//,'');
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
var dl=(/Data: (.+)\\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1],src=fig.querySelector('.fs-src'),sc=src?src.cloneNode(true):null;if(sc)[].forEach.call(sc.querySelectorAll('.fs-k'),function(x){x.remove();});
var srcT=dl||(sc?txt(sc).replace(/\\s*\\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\\/\\//,'');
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
var dl=(/Data: (.+)\\.$/.exec(txt(fig.querySelector('.fig-cite-box .ch-cite-text')))||[])[1];
var srcT=dl||(sc?txt(sc).replace(/\\s*\\d+$/,''):''),addr=txt(fig.querySelector('.fig-cite-box a')).replace(/^https?:\\/\\//,'');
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
})();`;
/* Hide contents: a quiet button at the end of the rail's first line ("On this page") hides the rail's parts, and the text column
   moves to the middle of the page (src/modules/chapter.css, html.rail-off). Show contents, a small pill at the top of the left
   margin, stays in view while the rail is hidden and brings it back. Focus goes from the button pressed to the one that takes
   its place, so a keyboard reader stays on the control. Both name the rail's parts (aria-controls) and say whether they show
   (aria-expanded). The choice is the reader's on this device (localStorage "cp-rail"), the same for every chapter, in the app
   on every chapter's page; the head of each page sets html.rail-off before the first paint. Wide screens only (1200 px and
   up): narrower, the rail is a line of links and neither button shows. The script adds the buttons, so a page read without
   scripts has none, and their words stay out of the text the page dates are taken from. Part of the shared app, as CITE_JS
   is. */
const RAIL_TOGGLE_JS = `(function(){
var D=document,H=D.documentElement,K='cp-rail';
var IC='<svg class="rt-ic" viewBox="0 0 16 16" aria-hidden="true" focusable="false"><rect x="1.5" y="2.5" width="13" height="11" rx="1.5"/><path d="M6 2.5v11"/></svg>';
function mk(cls,id,words,open){var b=D.createElement('button');b.type='button';b.className='rail-tog '+cls;b.setAttribute('aria-controls',id);b.setAttribute('aria-expanded',open?'true':'false');b.innerHTML=IC+'<span class="rt-t">'+words+'</span>';return b;}
[].forEach.call(D.querySelectorAll('nav.ch-rail'),function(n){var body=n.querySelector('.rail-body');if(!body||!body.id||n.querySelector('.rail-tog'))return;
var k=body.querySelector('.rail-on .rail-k')||body;k.appendChild(mk('rail-hide',body.id,'Hide contents',true));n.insertBefore(mk('rail-show',body.id,'Show contents',false),body);});
D.addEventListener('click',function(e){var b=e.target.closest?e.target.closest('.ch-rail .rail-tog'):null;if(!b)return;
var off=b.classList.contains('rail-hide');H.classList.toggle('rail-off',off);try{if(off)localStorage.setItem(K,'off');else localStorage.removeItem(K);}catch(x){}
var n=b.closest('.ch-rail'),to=n&&n.querySelector(off?'.rail-show':'.rail-hide');if(to)try{to.focus({preventScroll:true});}catch(x){to.focus();}
try{window.dispatchEvent(new Event('resize'));}catch(x){}});
})();`;
/* ---------------- the chapter page (redesign stage 2, qa/redesign/BRIEF.md; its opener is "the column" of design round five,
   chosen 27 Oct 2026, MAIN/qa/design5/opener/b) ----------------
   The contents rail on the left (On this page, Figures, The chain) from the article's first line, beside one column of text:
   1. the opener: a kicker (the chapter, the stage and the card's verdict in the card's own words, "Chokepoint · Very hard
      to substitute", or the substitutability alone for a stage that is not a chokepoint), the title, the standfirst (oneLiner), the facts line and the cite line (Link to chapter, Cite
      this chapter, Chapter PDF);
   2. the specimen, the chapter's first plate: a slot the live 3D drawing moves into while it is on screen (src/app.js
      Stage.host), and under it its plain caption (a mono label and the chapter's own specimenCaption) beside the parts list,
      where data/specimen-parts.json has one;
   3. In plain terms, then in the chapters that open on their explainer that figure (openingExplainer), and In short;
   4. the prose: the lead, then the stage card, the chapter's first table (withCard), then the sections, the flashcards,
      the sources and the door to the next chapter.
   The head keeps its class (.chapter-head) and the prose stays the article's own child, which the search index and the print
   path read (src/app.js Tools, src/modules/print.js). The title is the page's h1 since each chapter has a page of its own (28
   Oct 2026; it was an h2 under the home page's views), and its styles go by its class, so it looks as it did. Since 29 Oct
   2026 the sections are h2 under it (In plain terms, In short, each section of the text and the flashcards) and their
   subsections h3; until then they kept the h3 and h4 they had under that h2. The styles and the print path moved with them
   (src/styles.css, src/modules/chapter.css, print.css, print.js), so the page looks and prints as it did. */
// the chapters whose drawing carries numbered parts (the owner's decision of 25 Oct 2026: Lithography; 29 Oct 2026: Silicon and
// Wafers, Memory and HBM, Advanced Packaging). The file is keyed by chapter id; each part has its number, its name, the shorter
// name its balloon carries where the list's is long (label), either its maker (with a link to a section of the chapter that
// covers it, link: [href, words]) or the stage that covers it, and its light table ("light"). The slot carries each part's
// number, the name its label on the plate takes and what its light table keeps it to (only: the ink or the accents), which the
// plate reads (src/app.js Stage.readParts, src/plate.js names); the plate's model sets the shapes each part lights to match the
// table. Each list item carries its number (data-n), which the plate answers
const specimenParts = readJSON(path.join(root, 'data', 'specimen-parts.json'), {});
// the specimens are plates since 21 Nov 2026: the plate kit (build/plates.js: src/plate.js, the globe's data and every
// plates/<name>.js) is the one file every page shares for them (dist/assets/kit.js, below). Until then it was the point-cloud
// kit, src/kit.js, with every specimens/<name>.js; those files stay for the tools that still read them (the globe's coast,
// the PDF cover's wafer) and as the sources of the plates' sizes, and no page loads them
const platesKit = require('./plates.js')(root, warn);
// each plate's slot height in a 666 px column, trimmed to the drawing (src/app.js Stage.fit sets it again for the width the slot
// has), worked out by running the kit here, so a chapter's page lays out at its final height before the plate draws
const plateH = {};
try {
  const PL = platesKit.load();
  // laid out once first (a still at that size), so a label the layout moves to its other column counts in the height
  platesKit.names.forEach((n) => { try { const pl = new PL.Plate(n, {}); pl.svg(666, pl.heightFor(666, 160, 470)); plateH[n] = pl.heightFor(666, 160, 470); } catch (e) { warn(`plates: ${n} does not draw in Node: ${e.message}`); } });
} catch (e) { warn(`plates: the kit does not run in Node: ${e.message}`); }
// each chapter's stills of its plate (build/plate-stills.js writes build/assets/plates/: <id>-thumb, -line, -door and -lineart,
// each light and dark, and plates.json with their sizes, at twice the pixels shown, and a hash of the plate's code they were
// drawn from), copied to dist/media/plate-<id>-<kind>[-dark].webp: the phone strip's thumbnail, The Chain's contents (its
// colour still and, since 25 Nov 2026, the same plate in line, which the rows show at rest on a screen that can point) and
// the door that leads to the chapter
const PLATE_DIR = path.join(root, 'build', 'assets', 'plates');
const plateStills = readJSON(path.join(PLATE_DIR, 'plates.json'), {});
const plateHash = (spec) => require('crypto').createHash('sha256').update((read(path.join(root, 'src', 'plate.js')) || '') + (read(path.join(root, 'plates', spec + '.js')) || '')).digest('hex').slice(0, 16);
/* The slot's height where the column is narrower than 666 px (1 Dec 2026). From a 640 px window to about 744 px the slot is the
   window less the page's two margins, and src/app.js Stage.fit gives it the height the plate asks for at that width, up to
   97 px under the 666 px height the page was built with, so everything under the slot moved up as the plate drew. The kit
   is run here at 14 such widths, and the heights are given to the page as one or two straight lines under a cap, written
   as the slot's --draw-h in terms of its own width (slotH), so the slot stands at the plate's height from the first paint.
   A line is kept when it is within 1 px of every height sampled; a plate no line fits keeps its 666 px height, as before.
   The answers are kept in build/plate-slots.json by the plate's code (plateHash), so a build draws only plates that changed. */
const slotFile = path.join(root, 'build', 'plate-slots.json');
const slotKept = readJSONSafe(slotFile) || {}, slotFit = {};
try {
  const PL = platesKit.load();
  const slotW = (V) => Math.min(666, V - 2 * Math.max(16, Math.min(64, 0.0445 * V))); // the page's --margin, clamp(16px, 4.45vw, 64px)
  const line = (pts) => { const m = pts.length; if (m < 2) return null; const sx = pts.reduce((a, p) => a + p[0], 0), sy = pts.reduce((a, p) => a + p[1], 0), sxx = pts.reduce((a, p) => a + p[0] * p[0], 0), sxy = pts.reduce((a, p) => a + p[0] * p[1], 0), d = m * sxx - sx * sx; if (!d) return null; const a = (m * sxy - sx * sy) / d; return [a, (sy - a * sx) / m]; };
  platesKit.names.forEach((n) => {
    const cap = plateH[n], src = plateHash(n);
    if (!cap) return;
    if (slotKept[n] && slotKept[n].src === src && slotKept[n].cap === cap) { slotFit[n] = slotKept[n]; return; }
    try {
      const pts = []; for (let V = 640; V <= 744; V += 8) { const w = slotW(V), pl = new PL.Plate(n, {}); pl.svg(w, pl.heightFor(w, 160, 470)); pts.push([w, pl.heightFor(w, 160, 470)]); }
      const free = pts.filter((p) => p[1] < cap - 0.01);
      const worstOf = (f) => pts.reduce((x, p) => Math.max(x, Math.abs(Math.min(cap, f(p[0])) - p[1])), 0);
      let best = { lines: [], join: 'flat', worst: worstOf(() => cap) };
      // one height under the cap (a plate that fills its 666 px height from just past 640 px): the line from it to the first capped one
      if (free.length === 1) { const k = pts.indexOf(free[0]), nx = pts[k + 1] || pts[k - 1], one = nx ? line([free[0], nx]) : null; if (one) { const w1 = worstOf((w) => one[0] * w + one[1]); if (w1 < best.worst) best = { lines: [one], join: 'one', worst: w1 }; } }
      if (free.length >= 2) {
        const one = line(free);
        if (one) { const w1 = worstOf((w) => one[0] * w + one[1]); if (w1 < best.worst) best = { lines: [one], join: 'one', worst: w1 }; }
        // a plate whose labels change its floor part way takes two lines, joined at the higher or at the lower of them
        for (let k = 2; k <= free.length - 2 && best.worst > 0.6; k++) {
          const l1 = line(free.slice(0, k)), l2 = line(free.slice(k)); if (!l1 || !l2) continue;
          [['max', Math.max], ['min', Math.min]].forEach(([join, pick]) => { const w2 = worstOf((w) => pick(l1[0] * w + l1[1], l2[0] * w + l2[1])); if (w2 < best.worst) best = { lines: [l1, l2], join, worst: w2 }; });
        }
      }
      // in the 666 px column, where nearly every reader meets it, the slot must be its 666 px height to the pixel: a line that
      // ends a hair under the cap there is lifted by that hair (and the worst miss is counted again)
      if (best.lines.length) {
        const val = (ls, w) => (ls.length === 1 ? ls[0][0] * w + ls[0][1] : (best.join === 'max' ? Math.max : Math.min)(ls[0][0] * w + ls[0][1], ls[1][0] * w + ls[1][1]));
        let ls = best.lines.map((l) => [+l[0].toFixed(4), +l[1].toFixed(2)]);
        const short = cap + 0.05 - val(ls, 666);
        if (short > 0) ls = ls.map((l) => [l[0], +(l[1] + short).toFixed(2)]);
        best = { lines: ls, join: best.join, worst: worstOf((w) => val(ls, w)) };
      }
      slotFit[n] = { src, cap, join: best.join, lines: best.lines, worst: +best.worst.toFixed(2) };
      if (best.worst > 1) warn(`plates: ${n}'s slot height between 640 and 744 px is ${best.worst.toFixed(1)} px off its line at worst, so its page keeps the 666 px height there`);
    } catch (e) { warn(`plates: ${n}'s slot heights could not be worked out in Node: ${e.message}`); }
  });
  fs.writeFileSync(slotFile, JSON.stringify(Object.keys(slotFit).sort().reduce((o, k) => { o[k] = slotFit[k]; return o; }, {}), null, 1) + '\n');
} catch (e) { warn(`plates: the slot heights were not worked out: ${e.message}`); }
// a plate's --draw-h for its page: its height in a 666 px column, or, where a narrower column gives it less, the line through
// those heights in terms of the slot's width (the window less the page's two margins, 666 px at most), capped at that height
const slotH = (n) => {
  const f = slotFit[n], cap = plateH[n];
  if (!f || !f.lines.length || f.worst > 1) return `${cap}px`;
  const w = 'min(666px, 100vw - 2 * var(--margin))';
  const one = (l) => `${l[0]} * ${w} ${l[1] < 0 ? '-' : '+'} ${Math.abs(l[1])}px`;
  return f.lines.length === 1 ? `min(${cap}px, calc(${one(f.lines[0])}))` : `min(${cap}px, ${f.join}(calc(${one(f.lines[0])}), calc(${one(f.lines[1])})))`;
};
// a still in both themes: the light one, and the dark one the night edition shows (src/styles.css .pl-dk)
const plateImg = (id, kind, extra) => {
  const s = plateStills[id], sz = s && s[kind];
  if (!sz) return '';
  const a = `width="${Math.round(sz[0] / 2)}" height="${Math.round(sz[1] / 2)}" alt="" loading="lazy" decoding="async"${extra || ''}`;
  return `<img class="pl-lt" src="media/plate-${esc(id)}-${kind}.webp" ${a}><img class="pl-dk" src="media/plate-${esc(id)}-${kind}-dark.webp" ${a}>`;
};
// the line drawing a contents row shows at rest (the owner's choice of 25 Nov 2026, "J, line at rest"), the size of its colour
// still, light and dark under classes of its own: the site's .pl-lt and .pl-dk rules are !important and would show the dark one
// on a phone, which keeps the colour still at rest (src/modules/contents.css)
const plateLineImg = (id) => {
  const s = plateStills[id], sz = s && s.lineart;
  if (!sz) return '';
  const a = `width="${Math.round(sz[0] / 2)}" height="${Math.round(sz[1] / 2)}" alt="" loading="lazy" decoding="async"`;
  return `<img class="ct-ln ct-ln-lt" src="media/plate-${esc(id)}-lineart.webp" ${a}><img class="ct-ln ct-ln-dk" src="media/plate-${esc(id)}-lineart-dark.webp" ${a}>`;
};
const partsOf = (ch) => { const e = specimenParts[ch.id]; return e && Array.isArray(e.parts) ? e.parts : []; };
const chapterById = (id) => chapters.find((c) => c.id === id) || (geo && geo.id === id ? geo : null);
function partsHTML(ch) {
  const ps = partsOf(ch);
  if (!ps.length) return '';
  const e = specimenParts[ch.id];
  if (e.specimen && e.specimen !== (ch.meta.specimen || '')) warn(`specimen-parts: ${ch.id} lists parts for ${e.specimen}, but the chapter shows ${ch.meta.specimen}`);
  const line = (p) => {
    if (p.stage) {
      const c = chapterById(p.stage), si = stages.findIndex((x) => x.id === p.stage);
      if (!c) { warn(`specimen-parts: ${ch.id} part ${p.n} names no chapter ${p.stage}`); return esc(p.name); }
      return `${esc(p.name)}: <a href="${esc(c.id)}/" data-route="#${esc(c.id)}">see stage ${pad(si >= 0 ? si + 1 : c.number)}, ${esc(c.title)}</a>`;
    }
    if (Array.isArray(p.link)) {
      const [href, words] = p.link;
      // (a section or, since 25 Nov 2026, one of its "###" subsections: both carry ids on the page)
      if (/^#/.test(href) && !(ch.headings || []).some((h) => '#' + h.id === href) && !(ch.subHeadings || []).some((id) => '#' + id === href)) warn(`specimen-parts: ${ch.id} part ${p.n} links to ${href}, which is no section or subsection of the chapter`);
      return `${esc(p.name)}: ${esc(p.maker || '')}, <a href="${esc(href)}">${esc(words)}</a>`;
    }
    return `${esc(p.name)}: ${esc(p.maker || '')}`;
  };
  return `<p class="ch-parts-k">Parts, as numbered on the drawing</p><ol class="ch-parts">${ps.map((p) => `<li data-n="${+p.n}"><b aria-hidden="true">${+p.n}</b><span>${line(p)}</span></li>`).join('')}</ol>`;
}
// the card's verdict in the kicker, in the words the card uses: a chokepoint's mark, then the substitutability rating
// ("Chokepoint · Very hard to substitute"); a stage that is not a chokepoint shows its substitutability alone. The mark is the
// button that opens the word's glossary entry, as on the Introduction and the stage card (UX test, 24 Nov 2026: it was plain text)
const verdictHTML = (b, sub) => {
  const subW = sub ? `<span>${esc(SUBWORD[sub] || sub)}</span>` : '';
  if (isChoke(b)) return `<span class="ch-band ch-verdict">${chokeMark({ tag: 'button', cls: 'gl-term', attrs: ' type="button" data-term="chokepoint"' })}${subW ? `<span class="sep" aria-hidden="true">·</span>${subW}` : ''}</span>`;
  return subW ? `<span class="ch-band ch-verdict">${subW}</span>` : '';
};
const TILE_WORD = { 'component-costs': 'The economics', geopolitics: 'The contest' }; // the second item of the kicker for the two chapters that are not stages
// the contents rail: the chapter's sections, its figures by number, and the chain (the stages, each chokepoint with the mark's
// dot at its line's end, the current one in wine, then the two chapters that look across them). Under 1200 px only On this
// page shows, as a line of links
function railHTML(ch, stageIdx, toc) {
  const figs = ch.figList || [];
  const item = (c, i) => {
    const cp = i != null && isChoke((c.meta.card || {}).concentration), cur = c.id === ch.id;
    return `<li class="stage-cell"${cp ? ' data-cpk="1"' : ''}${cur ? ' aria-current="true"' : ''}><a href="${esc(c.id)}/" data-route="#${esc(c.id)}" aria-label="${pad(c.number)} ${esc(c.title)}${cp ? ', chokepoint' : ''}"${cur ? ' aria-current="page"' : ''}><span class="n">${pad(c.number)}</span><span class="t">${esc(c.title)}</span>${cp ? chokeMark({ word: false, attrs: ' title="Chokepoint"' }) : ''}</a></li>`;
  };
  const across = chapters.filter((c) => !isStage(c)).concat(geo ? [geo] : []);
  return `<nav class="ch-rail ch-ledger" aria-label="${esc(ch.title)}: contents">`
    // the chapter's number and stage, for paper only (src/modules/print.css sets it in the ledger column)
    + `<div class="ch-tile print-only"><span class="k">Chapter</span><span class="v">${pad(ch.number)}</span><span class="of">${stageIdx >= 0 ? `Stage ${stageIdx + 1} of ${stages.length}` : esc(TILE_WORD[ch.id] || '')}</span></div>`
    // the three parts sit in one box, which the reader can hide (RAIL_TOGGLE_JS adds Hide contents to its first line)
    + `<div class="rail-body" id="${esc(ch.id)}--rail">`
    + `<div class="rail-part rail-on"><p class="rail-k">On this page</p><ol class="rail-toc">${toc.map(([id, t]) => `<li><a href="#${esc(id)}">${t}</a></li>`).join('')}</ol></div>`
    + (figs.length ? `<div class="rail-part rail-figs-w"><p class="rail-k">Figures</p><ol class="rail-figs">${figs.map((f) => `<li><a href="#${esc(f.id)}"><span class="n">${esc(f.num)}</span><span class="t">${esc(f.label)}</span></a></li>`).join('')}</ol></div>` : '')
    + `<div class="rail-part rail-chain-w"><p class="rail-k">The chain</p>`
    + `<ol class="chain-track rail-chain">${stages.map((c, i) => item(c, i)).join('')}</ol>`
    + (across.length ? `<ol class="rail-chain rail-across">${across.map((c) => item(c, null)).join('')}</ol>` : '') + `</div></div></nav>`;
}
// Every plate prints as a vector still in place of the live one: src/modules/print.js draws it from the kit at print time (since
// 21 Nov 2026; until then only the chapters with numbered parts printed an annotated still, from a <template> the build wrote)
function chapterHTML(ch) {
  const m = ch.meta, mins = Math.max(1, Math.round(ch.words / 230));
  const specimen = m.specimen || (ch.id === 'geopolitics' ? 'globe' : 'wafer');
  const parts = splitTakeaways(ch.html);
  const pb = plainBox(parts.body, m.plain, { id: ch.id, cites: ch.cites, figures: [] });
  ch.inShort = parts.inShort;
  // each source has an address of its own (<chapter>--source-<n>, n its footnote number), and the list opens with the key to
  // its tier marks (28 Oct 2026)
  const sources = ch.cites.length ? `<details class="chapter-sources" id="${esc(ch.id)}--sources"><summary>Sources (${ch.cites.length})</summary>${SOURCE_KEY}<ol>${ch.cites.map((c, i) => `<li id="${esc(ch.id)}--source-${i + 1}">${tierTag(c.url)}${sourceLine(c.url)}</li>`).join('')}</ol></details>` : '';
  const stageIdx = stages.findIndex((c) => c.id === ch.id);
  const conc = stageIdx >= 0 ? (m.card || {}).concentration || '' : '';
  const where = stageIdx >= 0 ? ch.title : ''; // the card names its stage; the kicker above gives its number (28 Oct 2026)
  const cardCtx = { id: ch.id, cites: ch.cites, figures: [] }; // the card's marks number with the body's (its urls were registered in reading order)
  // the card has an address of its own (On this page lists it), and stands in the text after the lead (withCard)
  const cardId = (h) => h.replace('<section class="plate"', `<section class="plate" id="${esc(ch.id)}--card"`);
  const plate = isStage(ch) ? cardId(nameplate(m.card, ch.title, null, cardCtx, where)) : '';
  // the same pieces, kept on the chapter (its minutes for the chapter page's JSON-LD, build/modules/social.js); the prose is the
  // copy before glossary buttons, with the card in its place after the lead
  ch.rendered = { plain: pb.box, inShort: parts.inShort, plate, prose: withCard(pb.html, plate), mins, parts: partsHTML(ch) };
  // the main page's blocks (In plain terms, In short, the card's prose) each mark the first use of each glossary term in them
  const cardUsed = new Set();
  const plateGl = isStage(ch) ? cardId(nameplate(m.card, ch.title, (h) => glossaryWrap(h, cardUsed), cardCtx, where)) : '';
  // one numbering (28 Oct 2026): a stage is "Stage 4 of 14" (its chapter number is the same, so "Chapter 04" went); the two
  // chapters across the chain keep their chapter number and their word
  const kick = `<p class="ch-kick">${stageIdx >= 0 ? `<span>Stage ${stageIdx + 1} of ${stages.length}</span>` : `<span>Chapter ${pad(ch.number)}</span><span>${esc(TILE_WORD[ch.id] || '')}</span>`}${verdictHTML(conc, ((m.card || {}).substitutability || {}).band)}</p>`;
  const facts = `<p class="ch-meta"><span class="label">${ch.words.toLocaleString('en-US')} words / ${mins} min</span><span class="label">Specimen: ${esc(SPECIMEN_NAME[specimen] || specimen.replace(/-/g, ' '))}</span><span class="label">Updated ${CITE_DAY(ch.id)}</span>${ch.cites.length ? `<span class="label">${ch.cites.length} sources</span>` : ''}</p>`;
  // the specimen's slot and its caption; the two chapters that are not stages set their drawing on the night ground (data-night)
  // since 20 Nov 2026 chapters 15 and 16 draw on the page's own ground like the stages (owner: "white as well, not black"), so no page sets data-night
  const ps = partsOf(ch), night = false;
  const spec = `<figure class="ch-spec"${plateH[specimen] ? ` style="--draw-h:${slotH(specimen)}"` : ''}${night ? ' data-night="1"' : ''}${ps.length ? ` data-parts="${esc(JSON.stringify(ps.map((p) => Object.assign({ n: +p.n, name: p.label || p.name }, Array.isArray(p.light) && p.light.length ? { light: p.light.map((h) => (h.only ? { only: h.only } : {})) } : {}))))}"` : ''}>`
    + `<div class="ch-spec-draw"></div>`
    + `<figcaption class="ch-spec-cap${ch.rendered.parts ? ' has-parts' : ''}"><span class="label">Specimen ${pad(ch.number)} · ${esc(ch.title)}</span>${m.specimenCaption ? `<p>${esc(m.specimenCaption)}</p>` : ''}${ch.rendered.parts}</figcaption></figure>`;
  // On this page: In plain terms, the stage card, the chapter's own sections, the flashcards and the sources. Each section is named
  // as its heading prints it (data/section-headings.json), not by the short key its id keeps (UX test, 24 Nov 2026: "The shape of the
  // contest" opened "How chip export controls work"); the ids stay as they were, so old links land
  const fc = flashcards[ch.id], hasDeck = fc && Array.isArray(fc.cards) && fc.cards.length;
  const toc = (m.plain ? [[`${ch.id}--plain`, 'In plain terms']] : []).concat(plate ? [[`${ch.id}--card`, 'Stage card']] : []).concat((ch.headings || []).map((h) => [h.id, inline(h.shown || h.text, { id: ch.id, cites: [], figures: [] }).replace(/<sup[\s\S]*?<\/sup>/g, '')]))
    .concat(hasDeck ? [[`${ch.id}--flashcards`, 'Flashcards']] : []).concat(ch.cites.length ? [[`${ch.id}--sources`, 'Sources']] : []);
  // data-open: the chapter opens on its explainer (openingExplainer), which follows In plain terms in the head (.fig-open)
  return `<article class="chapter" id="${esc(ch.id)}" data-specimen="${esc(specimen)}" data-number="${pad(ch.number)}" data-title="${esc(ch.title)}" data-caption="${esc(m.specimenCaption || '')}"${ch.openFig ? ' data-open="explainer"' : ''}>
<header class="chapter-head">
<div class="ch-open">${kick}<h1 class="ch-title${ch.title.length > 16 ? ' is-long' : ''}"><span class="sr-only">Chapter ${ch.number}: </span>${esc(ch.title)}</h1>${m.oneLiner ? `<p class="ch-lede">${esc(m.oneLiner)}</p>` : ''}<div class="ch-omet">${facts}${citeBlock(ch, CITE_DAY(ch.id), copyLink(ch.id))}</div></div>
${spec}
${glPlain(pb.box)}
${ch.openFig ? ch.openFig + '\n' : ''}${parts.inShort ? `<section class="inshort"><h2 class="label">In short</h2>${glossaryWrap(parts.inShort)}</section>` : ''}
</header>
${railHTML(ch, stageIdx, toc)}
<div class="prose">${withCard(glossaryWrap(pb.html), plateGl)}${reviewHTML(ch)}${sources}${prevNext(ch)}</div>
</article>`;
}
// each chapter's article, by id: on its own page alone, and all of them in the book (the pages, below)
const articleOf = new Map(chapters.map((c) => [c.id, chapterHTML(c)]));
const chaptersHTML = chapters.length ? chapters.map((c) => articleOf.get(c.id)).join('\n') : `<article class="chapter" id="placeholder" data-specimen="wafer" data-number="01" data-title="Placeholder"><header class="chapter-head"><div class="chapter-num">01</div><h2 class="chapter-title">No chapters yet</h2></header><div class="prose"><p>No chapters found. This is a shell build.</p></div></article>`;

/* The Chain's contents page (design round eight, option 3 "clean", chosen by the owner on 28 Oct 2026; MAIN/qa/design8/b/
   b1-clean.html, its builder src/build_clean.py and the "B1 clean" section of its notes.md). Under the head (src/template.html
   .howto: the title with the three downloads, and one sentence that is also the key, chainStandfirst below) one row per
   chapter: its drawing in a fixed box on the page's ground, its number with the chokepoint dot, its title, and its one line in
   quieter ink. The stages run in two columns, the first half on the left (one column on a phone); the two chapters across
   the chain follow as the same rows under a small label. src/modules/contents.css lays it out.
   The rows are the list the book PDF reads (.contents-grid .item, .n and .t with href="#<id>", src/modules/print.css, which
   turns them into its contents with page numbers). The drawings and the label are not printed, and the group heads that only
   the book prints (.print-only) stand where the label is on screen. Every count comes from the chapters. */
// the chokepoint's mark beside a row's number: the mark's dot alone, which the standfirst's key names (a stage that is not a
// chokepoint has none)
const bandOf = (ch) => ((ch.meta && ch.meta.card) || {}).concentration || '';
const contentsMark = (band) => (isChoke(band) ? chokeMark({ word: false, cls: 'ct-cpk' }) : '');
const stageIds = new Set(stages.map((c) => c.id));
const acrossChapters = chapters.filter((c) => !stageIds.has(c.id)).concat(geo ? [geo] : []);
// the drawings: each chapter's plate, small and with no labels, light and dark, in colour and in line (build/plate-stills.js),
// copied with the strip's thumbnail and the door's still to dist/media/plate-<id>-<kind>[-dark].webp; the build warns when a
// plate's code has changed since its stills were drawn (until 21 Nov 2026 the rows showed line drawings made from the point
// clouds' stills; since 25 Nov 2026 they show the plates' own line drawings at rest)
{
  const stale = [], missing = [];
  fs.mkdirSync(path.join(root, 'dist', 'media'), { recursive: true });
  stages.concat(acrossChapters).forEach((c) => {
    const s = plateStills[c.id], spec = c.meta.specimen;
    const files = ['thumb', 'line', 'door', 'lineart'].reduce((a, k) => a.concat([`${c.id}-${k}.webp`, `${c.id}-${k}-dark.webp`]), []);
    if (!s || files.some((f) => !fs.existsSync(path.join(PLATE_DIR, f)))) { missing.push(c.id); return; }
    if (spec && s.src !== plateHash(spec)) stale.push(c.id);
    files.forEach((f) => fs.copyFileSync(path.join(PLATE_DIR, f), path.join(root, 'dist', 'media', 'plate-' + f)));
  });
  if (missing.length) warn(`plate stills: none for ${missing.join(', ')} in build/assets/plates/ (build, serve dist/, then run node build/plate-stills.js and build again)`);
  if (stale.length) warn(`plate stills: the plate of ${stale.join(', ')} changed since its stills were drawn (run node build/plate-stills.js)`);
}
// a row: the drawing (its colour still, then its line drawing, which shows at rest where the reader can point and gives way to
// the colour on the row pointed at or focused: src/modules/contents.css), the number with the mark, the title (the link, which
// covers the row) and the chapter's one line
const contentsItem = (ch) => {
  const b = bandOf(ch), img = plateImg(ch.id, 'line') + plateLineImg(ch.id);
  return `<li class="item" data-ch="${esc(ch.id)}"${isChoke(b) ? ' data-cpk="1"' : ''}><span class="ct-tile">${img}</span><span class="n">${pad(ch.number)}${contentsMark(b)}</span>`
    + `<a class="t" href="#${esc(ch.id)}" aria-label="${pad(ch.number)} ${esc(ch.title)}${isChoke(b) ? ', chokepoint' : ''}">${esc(ch.title)}</a>`
    + `${ch.meta.oneLiner ? `<p class="ol">${esc(ch.meta.oneLiner)}</p>` : ''}</li>`;
};
const contentsHTML = (() => {
  const n = stages.length, half = Math.ceil(n / 2);
  const col = (list, from) => `<ol class="contents-grid ct-col"${from > 1 ? ` start="${from}"` : ''}>${list.map(contentsItem).join('')}</ol>`;
  const note = `These ${word(acrossChapters.length)} chapters are not stages. They look across all ${word(n)}, at how the money for AI moves down the chain and at the contest over who controls each stage.`;
  // the book's own heads (print only): the stages with the key, then Across the chain with its note
  const bookK = `<div class="contents-kr print-only"><h3 class="contents-k">The ${word(n)} stages of the chain</h3>${stages.some((c) => isChoke(bandOf(c))) ? `<p class="ct-key">${chokeMark()}</p>` : ''}</div>`;
  const list = `<section class="ct-st" aria-label="The ${word(n)} stages">${col(stages.slice(0, half), 1)}${col(stages.slice(half), half + 1)}</section>`;
  const xlist = acrossChapters.length ? `<section class="ct-x" aria-labelledby="ct-xk"><h3 class="ct-xk" id="ct-xk">Across the chain</h3>`
    + `<div class="print-only"><h3 class="contents-k">Across the chain</h3><p class="contents-note">${note}</p></div>`
    + `<div class="ct-st">${acrossChapters.map((c, i) => col([c], n + i + 1)).join('')}</div></section>` : '';
  return bookK + list + xlist;
})();
/* The standfirst under the title: one finding, how many stages are chokepoints, with what the word means (the Extreme band's
   sentence, CHOKE_NOTE), the count from the chapters' cards. Under it the key to the rows' one mark, the chokepoint's dot
   before its word (the owner's option 2 of 28 Oct 2026 kept the standfirst and the key apart; since 22 Nov 2026 the rows
   carry one mark, so the key has one entry). The printed contents keep their own standfirst (src/template.html .howto-lede) */
const nChoke = stages.filter((c) => isChoke(bandOf(c))).length;
// "Three or fewer firms can supply this stage, or one firm holds more than 65 percent of it." as a clause after "chokepoints:"
const chokeClause = /this stage/.test(CHOKE_NOTE) ? CHOKE_NOTE.replace('this stage', 'each').replace(/ of it\.$/, '.').replace(/^\w/, (m) => m.toLowerCase()) : '';
const chainStandfirst = nChoke ? `${cap(word(nChoke))} of the ${word(stages.length)} stages are chokepoints${chokeClause ? `: ${chokeClause}` : '.'}` : '';
const chainKey = nChoke ? chokeMark() : '';
const thesisHTML = 'How AI chips are made';
const subtitleHTML = 'Every stage of the supply chain, and who controls it.';

/* ---------------- data ---------------- */
function readJSONSafe(f) { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch (e) { return null; } }
const landscape = readJSON(path.join(root, 'data', 'landscape.json'), []);
// per-chip package layouts live in their own file so the specimen designers and the data editors never touch the same JSON
const landscapeLayouts = readJSONSafe(path.join(root, 'data', 'landscape-layouts.json')) || {};
landscape.forEach((c) => { if (landscapeLayouts[c.id]) c.layout = landscapeLayouts[c.id]; }); // the researched layouts file wins over the inline field
const suppliers = readJSON(path.join(root, 'data', 'suppliers.json'), []);
const timeline = readJSON(path.join(root, 'data', 'export-controls-timeline.json'), []);
// the closed line "The rule in detail" under the main rules (data/rule-details.json), drawn once for the interactive page and once for the plain one
const ruleDetail = require('./rule-detail.js')(readJSON(path.join(root, 'data', 'rule-details.json'), {}), timeline);
timeline.forEach((e) => { if (ruleDetail.has(e.id)) e.detail = ruleDetail.html(e.id, (id) => '#/controls/' + encodeURIComponent(id)); });
const matrix = readJSON(path.join(root, 'data', 'chokepoint-matrix.json'), []);
const matrixNotes = unmarked(read(path.join(root, 'data', 'chokepoint-matrix-notes.md')));
const controls = readJSON(path.join(root, 'data', 'control-thresholds.json'), []);
const flows = readJSON(path.join(root, 'data', 'control-flows.json'), null); // the nine things that move across the chokepoint, with dated states (may not exist yet)
const exposure = readJSON(path.join(root, 'data', 'exposure.json'), []);
const controlsNotes = unmarked(read(path.join(root, 'data', 'control-thresholds-notes.md')));
const exposureNotes = unmarked(read(path.join(root, 'data', 'exposure-notes.md')));
// the China revenue panel joined to the supplier list by build/exposure.js (aliases, divisions, slugs, labels), so src/app.js needs no name logic
const exposureJoin = require('./exposure.js').exposureIndex(exposure), exSlug = require('./exposure.js').slug;
/* ---------------- China exposure: one bar chart per firm, China's share of revenue by fiscal year (static SVG; app.js adds the tooltips) ---------------- */
function exposureViz(rows) {
  const ok = rows.filter((r) => r.chinaShare != null && r.fyEnd);
  if (!ok.length) return '';
  const byFirm = {};
  ok.forEach((r) => { (byFirm[r.firm] = byFirm[r.firm] || []).push(r); });
  const tx = (fy) => { const [y, m] = fy.split('-').map(Number); return y + (m - 0.5) / 12; };
  // the toolmakers first, front end to back end, then materials, the chipmakers and design software; a category the data adds
  // later goes after these in alphabetical order, and the sort keeps each category's firms together under its one heading
  const CAT_ORDER = ['Lithography', 'Deposition', 'Etch', 'Process Control', 'Metrology', 'Packaging', 'Assembly', 'Test', 'Photomask', 'Materials', 'Chemicals', 'Foundry', 'Memory', 'AI Accelerator Vendor', 'EDA'];
  const catRank = (c) => { const i = CAT_ORDER.findIndex((k) => String(c || '').toLowerCase().includes(k.toLowerCase())); return i < 0 ? CAT_ORDER.length : i; };
  // a long name squeezes its caption into four lines; the chart shows the firm's own short name, and the full one on hover
  const SHOWN = { 'BE Semiconductor Industries': 'Besi' };
  // how a firm counts China, as one word for the chart; the same reading as the table's labels in src/app.js (basisShort)
  const basisWord = (b) => { b = String(b || '').toLowerCase(); if (!b) return ''; if (/ship-to|ship to|destination|fab\)/.test(b)) return 'ship-to'; if (/bill|invoice/.test(b)) return 'billing'; if (/headquarters/.test(b)) return 'headquarters'; if (/seat|licen/.test(b)) return 'seats'; if (/used|usage/.test(b)) return 'use'; if (/own operating|operating units|own units/.test(b)) return 'own units'; return 'customer'; };
  const firms = Object.keys(byFirm).map((f) => {
    const rs = byFirm[f].slice().sort((a, b) => tx(a.fyEnd) - tx(b.fyEnd));
    // a firm can change how it counts China between years (Nvidia: billing location to FY2023, customer headquarters from FY2024);
    // the dashed line marks where the counting changed; the garnet bar is the highest year counted the way the firm counts now, since
    // years counted two ways cannot be ranked against each other (21 Dec 2026)
    const breaks = rs.map((r, i) => i).filter((i) => i && basisWord(rs[i].basis) !== basisWord(rs[i - 1].basis));
    const same = rs.slice(breaks.length ? breaks[breaks.length - 1] : 0);
    const peak = same.reduce((m, r) => (r.chinaShare > m.chinaShare ? r : m), same[0]);
    // a line under the chart saying what the share measures, where a firm's other published share counts differently (final QA B10: ASML)
    const pnote = (rs.slice().reverse().find((r) => r.panelNote) || {}).panelNote || '';
    return { firm: f, rows: rs, first: rs[0], last: rs[rs.length - 1], peak, breaks, meta: rs[0], pnote, hasMoney: rs.every((r) => r.chinaRevenue != null) };
  }).sort((a, b) => catRank(a.meta.category) - catRank(b.meta.category) || String(a.meta.category || '').localeCompare(String(b.meta.category || '')) || b.last.chinaShare - a.last.chinaShare || a.firm.localeCompare(b.firm));
  const anyBreak = firms.some((f) => f.breaks.length);
  // a bar stands for a whole fiscal year, so it is centered on the middle of that year (six months before it ends); the rule lines
  // then fall inside the year in which each rule came
  const mid = (fy) => tx(fy) - 0.5;
  // one time axis for every panel, widened only when a firm files a year outside it, so no bar falls off the edge
  const mids = ok.map((r) => mid(r.fyEnd));
  const T0 = Math.min(2020.2, Math.min(...mids) - 0.34), T1 = Math.max(2026.3, Math.max(...mids) + 0.34);
  const MON = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  // a fiscal year that does not end in December is named by its end month, so firms whose years end in March are not read as calendar years
  const fyName = (r) => { const [y, m] = String(r.fyEnd).split('-').map(Number); return m === 12 ? r.fiscalYear : `year to ${MON[m - 1]} ${y}`; };
  const rules = [[tx('2022-10'), 'Oct 2022'], [tx('2023-10'), 'Oct 2023'], [tx('2024-12'), 'Dec 2024']];
  const pct = (v) => (v >= 10 ? Math.round(v) : Math.round(v * 10) / 10) + '%';
  const unit = (cur) => { const c = String(cur || '').toUpperCase(); if (c.startsWith('USD')) return ['$', 'bn', 1000]; if (c.startsWith('EUR')) return ['€', 'bn', 1000]; if (c.startsWith('JPY')) return ['¥', 'bn', 1000]; if (c.startsWith('KRW')) return ['₩', 'tn', 1000000]; return [c.split(' ')[0] + ' ', 'm', 1]; };
  const money = (v, cur) => { const [sym, suf, div] = unit(cur); const n = v / div; return sym + (n >= 100 ? Math.round(n) : n >= 10 ? Math.round(n * 10) / 10 : Math.round(n * 100) / 100) + suf; };
  const attrs = (r) => `data-firm="${esc(r.firm)}" data-fy="${esc(r.fiscalYear)}" data-share="${r.chinaShare}" data-china="${r.chinaRevenue != null ? r.chinaRevenue : ''}" data-total="${r.totalRevenue != null ? r.totalRevenue : ''}" data-cur="${esc(r.currency || '')}" data-basis="${esc(r.basis || '')}"`;
  // one panel per firm: bars of China's share of revenue by fiscal year on a shared 0 to 60% scale, the peak year in garnet
  // (the scale runs higher, in steps of 20, only if a share on file passes 60%)
  const YMAX = Math.max(60, Math.ceil(Math.max(...ok.map((r) => r.chinaShare)) / 20) * 20);
  const PW = 240, PH = 122, px0 = 10, px1 = 232, py0 = 18, py1 = 98;
  const X = (t) => px0 + ((t - T0) / (T1 - T0)) * (px1 - px0), Y = (v) => py1 - (Math.min(v, YMAX) / YMAX) * (py1 - py0);
  let d = `<div class="ex-legend"><span><i class="lg-bar"></i>China's share of the firm's revenue, by fiscal year</span><span><i class="lg-top"></i>The year it peaked${anyBreak ? ", by the firm's current way of counting" : ''}</span><span><i class="lg-rule"></i>US export rules of Oct 2022, Oct 2023 and Dec 2024</span>${anyBreak ? `<span><svg width="8" height="12" viewBox="0 0 8 12" aria-hidden="true" style="vertical-align:middle;margin-right:7px"><line x1="4" y1="0" x2="4" y2="12" stroke="currentColor" stroke-width="1.8" stroke-dasharray="3 2"/></svg>The firm changed how it counts China</span>` : ''}<span>Same scale on every panel, 0 to ${YMAX}%</span></div><div class="ex-grid">`;
  // each category is a group as wide as its panels (--n), so the grid can set small categories side by side (src/styles.css);
  // every bar prints its value, so the panels carry no gridlines
  const nIn = {}; firms.forEach((f) => { const c = f.meta.category || ''; nIn[c] = (nIn[c] || 0) + 1; });
  let lastCat = null;
  firms.forEach((f) => {
    const cat = f.meta.category || '';
    if (cat !== lastCat) { d += `${lastCat === null ? '' : '</div>'}<div class="ex-group" style="--n:${nIn[cat]}"><h4 class="ex-cat">${esc(cat)}</h4>`; lastCat = cat; }
    const changes = f.breaks.map((i) => `${basisWord(f.rows[i - 1].basis)} to ${f.rows[i - 1].fiscalYear}, ${basisWord(f.rows[i].basis)} from ${f.rows[i].fiscalYear}`).join('; ');
    // each chart has its own address, #/exposure/<slug> (build/exposure.js names the slug); the router scrolls to the id and focuses the figure
    let s = `<figure class="ex-panel" id="ex-${esc(exSlug(f.firm))}" tabindex="-1"><figcaption><b${SHOWN[f.firm] ? ` title="${esc(f.firm)}"` : ''}>${esc(SHOWN[f.firm] || f.firm)}</b><span${changes ? ` title="Counted by ${esc(changes)}."` : ''}>${f.meta.country ? esc(f.meta.country) + ' · ' : ''}peak ${pct(f.peak.chinaShare)} in ${esc(fyName(f.peak))}</span></figcaption>`;
    s += `<svg viewBox="0 0 ${PW} ${PH}" role="group" aria-label="${esc(f.firm)}: China share of revenue by fiscal year, ${esc(f.first.fiscalYear)} to ${esc(f.last.fiscalYear)}${changes ? `, counted by ${esc(changes)}` : ''}">`;
    rules.forEach((r) => { s += `<line x1="${X(r[0]).toFixed(1)}" y1="${py0 - 8}" x2="${X(r[0]).toFixed(1)}" y2="${py1}" class="rule"/>`; });
    s += `<line x1="${px0}" y1="${py1}" x2="${px1}" y2="${py1}" class="axis"/>`;
    const n = f.rows.length, slot = (px1 - px0) / Math.max(n, 5), bw = Math.min(26, slot * 0.62);
    f.rows.forEach((r) => {
      const cx = X(mid(r.fyEnd)), y = Y(r.chinaShare), h = py1 - y, isTop = r === f.peak;
      s += `<a href="${safeUrl(r.source || '#')}" target="_blank" rel="noopener" aria-label="${esc(f.firm)} ${esc(r.fiscalYear)}: ${pct(r.chinaShare)} of revenue from China, opens the filing"><rect x="${(cx - bw / 2).toFixed(1)}" y="${y.toFixed(1)}" width="${bw.toFixed(1)}" height="${h.toFixed(1)}" class="bar${isTop ? ' top' : ''}" ${attrs(r)}/></a>`;
      s += `<text x="${cx.toFixed(1)}" y="${(y - 4).toFixed(1)}" class="share${isTop ? ' top' : ''}" text-anchor="middle">${pct(r.chinaShare)}</text>`;
    });
    // a change of counting basis: a dashed line between the two years, the old basis named to its left and the new to its right
    f.breaks.forEach((i) => {
      const bx = (X(mid(f.rows[i - 1].fyEnd)) + X(mid(f.rows[i].fyEnd))) / 2, was = basisWord(f.rows[i - 1].basis), now = basisWord(f.rows[i].basis), cw = 6.1;
      s += `<line x1="${bx.toFixed(1)}" y1="${py0 - 8}" x2="${bx.toFixed(1)}" y2="${py1}" class="line basis" stroke-dasharray="3 2"/>`;
      s += `<text x="${Math.max(2 + was.length * cw, bx - 3).toFixed(1)}" y="${py0 - 10}" class="tick" text-anchor="end">${esc(was)}</text>`;
      s += `<text x="${Math.min(PW - 2 - now.length * cw, bx + 3).toFixed(1)}" y="${py0 - 10}" class="tick">${esc(now)}</text>`;
    });
    // the first and last fiscal years sit under their own bars, so a label never claims the empty years at the axis ends
    // (design10 data P1.2, 29 Oct 2026). Every firm has three bars or more, so the two never meet
    const fx = Math.max(22, X(mid(f.first.fyEnd))), lx = Math.min(PW - 22, X(mid(f.last.fyEnd)));
    s += `<text x="${fx.toFixed(1)}" y="${PH - 4}" class="tick" text-anchor="middle">${esc(f.first.fiscalYear)}</text><text x="${lx.toFixed(1)}" y="${PH - 4}" class="tick" text-anchor="middle">${esc(f.last.fiscalYear)}</text></svg>${f.pnote ? `<p class="ex-pnote">${esc(f.pnote)}</p>` : ''}</figure>`;
    d += s;
  });
  return d + (lastCat === null ? '' : '</div>') + '</div>';
}


/* ---------------- geopolitics view ---------------- */
let geoArticle = '', geoDek = 'Who leads each segment of the chain, how the export-control campaign has unfolded since 2018, and where the chips go.';
// the essay, the last chapter, is drawn by the same chapterHTML as the others (redesign stage 2): the opener, its specimen on the night ground and
// the rail; it has no card, being no stage
if (geo) { geoDek = geo.meta.oneLiner || geoDek; geoArticle = chapterHTML(geo); articleOf.set(geo.id, geoArticle); }

/* ---------------- sources view ---------------- */
const all = chapters.concat(geo ? [geo] : []);
const sourcesHTML = `<div class="tier-key"><span class="tier tier-A">A</span> primary or institutional: company filings and investor materials, governments and regulators, standards bodies, universities and national labs, and research institutions that publish their methods. <span class="tier tier-B">B</span> four named exceptions: SemiAnalysis, Reuters, the Financial Times and Nikkei Asia. Nothing else is cited.</div>` +
  all.map((ch) => { const tc = tierCounts(ch.cites); return `<h3>${pad(ch.number)} · ${esc(ch.title)} <span class="label">${ch.cites.length} sources · A ${tc.A} · B ${tc.B}${tc.C + tc.D ? ' · disallowed ' + (tc.C + tc.D) : ''}${tc['?'] ? ' · unclassified ' + tc['?'] : ''}</span></h3><ol>${ch.cites.map((c) => `<li>${tierTag(c.url)}${sourceLine(c.url)}</li>`).join('')}</ol>`; }).join('');

/* ---------------- briefing (all the "in short" blocks on one page) ---------------- */
const briefingHTML = all.map((ch) => {
  const c = ch.meta.card || {};
  const leaders = (c.leaders || []).slice(0, 3).map((l) => `${esc(l.name)}${l.country ? ` <span class="chip">${esc(l.country)}${l.parentCC ? ` · parent ${esc(l.parentCC)}` : ''}</span>` : ''}`).join(' · ');
  const href = ch.id === 'geopolitics' ? '#geopolitics' : `#${esc(ch.id)}`;
  return `<article class="brief-card" id="brief-${esc(ch.id)}">
<div class="brief-head"><span class="n">${pad(ch.number)}</span><a href="${href}" class="t">${esc(ch.title)}</a>
<span class="brief-meta">${isChoke(c.concentration) ? chokeMark() : ''}</span></div>
${ch.meta.oneLiner ? `<p class="brief-lede">${esc(ch.meta.oneLiner)}</p>` : ''}
${ch.inShort ? `<div class="brief-short">${ch.inShort.replace(/<sup class="cite(?:-sep)?"[^>]*>[\s\S]*?<\/sup>/g, '').replace(/\s+([.,;:])/g, '$1')}</div>` : ''}
${leaders ? `<p class="brief-leaders"><span class="label">Who leads</span> ${leaders}</p>` : ''}
</article>`;
}).join('');

/* ---------------- glossary ---------------- */
const chapterTitle = (id) => { const c = all.find((x) => x.id === id); return c ? c.title : null; };
const glossaryHTML = glossary.length ? glossary.slice().sort((a, b) => a.term.localeCompare(b.term)).map((g) => `<div class="gl-entry" id="gl-${esc(String(g.term).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))}" data-term="${esc(String(g.term).toLowerCase())}" data-text="${esc((g.term + ' ' + (g.aka || '') + ' ' + g.plain + ' ' + (g.why || '')).toLowerCase())}">
<dt>${esc(g.term)}${g.aka ? `<span class="aka">${esc(g.aka)}</span>` : ''}</dt>
<dd><p>${esc(g.plain)}</p>${g.why ? `<p class="why">${esc(g.why)}</p>` : ''}${g.chapter && chapterTitle(g.chapter) ? `<a class="gl-link" href="${g.chapter === 'geopolitics' ? '#geopolitics' : '#' + esc(g.chapter)}">Read it in ${esc(chapterTitle(g.chapter))} →</a>` : ''}</dd>
</div>`).join('') : '<p>The glossary is not written yet.</p>';

/* ---------------- assemble ---------------- */
const totalWords = all.reduce((a, c) => a + c.words, 0);
const credits = `Made by <b><a href="https://www.linkedin.com/in/yashvardhan07/" target="_blank" rel="noopener">Yashvardhan Sharma</a></b>. Corrections and questions: <a href="mailto:contact@chipsupplychain.org">contact@chipsupplychain.org</a>.`;
const builtOn = new Date(); const builtStr = `${builtOn.getDate()} ${MONTHS[builtOn.getMonth()]} ${builtOn.getFullYear()}`;
/* the thin footer (owner, 23 Nov 2026: "reduce the width and add the citation line / updated date on the right empty side ...
   otherwise, it stays thin"): one line as wide as the masthead, the tile (ftLead, below) and the made-by line at the left, the
   "Updated" day and the "How to cite" toggle at the right, the citation under the toggle once it is opened (src/modules/
   footer.css, footer.js). src/app.js names the toggle and writes the citation as it boots, as it always wrote the citation,
   so the words a page is dated by are the credits and the day alone, as before */
const footer = `<p class="credits">${credits}</p><p class="ft-meta"><span class="updated">Updated ${builtStr}</span><button type="button" class="ft-cite-btn" aria-expanded="false"${WAIT}><span class="ft-pre"></span></button></p><div class="ft-cite" hidden></div>`;

/* ---------------- page dates ----------------
   The day each page last changed. build/page-dates.json keeps, for each page, a hash of its content, the day that hash
   last changed and the day the page first appeared, so a rebuild that changes nothing leaves the dates, the footer's
   "Updated" day and the sitemap's lastmod alone. Days are local, like builtStr, so all three name the same day.
   Commit the file with the build: a fresh checkout (the deploy) then keeps the same dates.
   The rule: a page's date moves only when its words, figures or data change, never for markup, CSS or JS. So the hash is
   taken over what a reader reads (contentKey): <style> and <script> blocks, comments, every tag and all whitespace are
   dropped and entities decoded, keeping the text (figures are text: bar values, table cells, captions), the address of each
   outside link (a changed source counts) and each image's alt text. The main page adds DATA, the data its views draw from.
   A renamed class, a new wrapper, a CSS or JS edit or a reindented template leave every date alone. The day is written into
   a page through the DAY_TOKEN after hashing, never found by its text, so a figure dated the build day cannot hide a change.
   A PDF is hashed by its bytes. Entries hashed by the old whole-page rule ("hash", before 21 Oct 2026) take the new hash once
   and keep their day. */
const DAY_TOKEN = '{{DAY:UPDATED}}'; // has a colon, so the sweep of unfilled {{PLACEHOLDERS}} leaves it for the step after hashing
const ENTITY = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ', shy: '' };
const contentKey = (html) => String(html)
  .replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1\s*>/gi, ' ')
  .replace(/<div class="anim-labels"[\s\S]*?<\/div>/g, ' ') // a film's labels set as page text for phones (phoneLabels): the film's own words, so setting or moving them is no change to what a page says
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<\/?[a-zA-Z][^>]*>/g, (tag) => {
    const keep = [], href = /\shref=\\?"((?:https?|mailto):[^"\\]*)/i.exec(tag), alt = /\salt=\\?"([^"\\]+)/i.exec(tag);
    if (href) keep.push(href[1]); if (alt) keep.push(alt[1]);
    return ' ' + keep.join(' ') + ' ';
  })
  .replace(/&(#x[0-9a-f]+|#\d+|[a-z]+);/gi, (m, e) => (e[0] === '#' ? String.fromCodePoint(e[1] === 'x' || e[1] === 'X' ? parseInt(e.slice(2), 16) : +e.slice(1)) : ENTITY[e.toLowerCase()] != null ? ENTITY[e.toLowerCase()] : m))
  .replace(/[\s\u00ad\u200b\u2060]+/g, '');
const isoOf = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
const dayStr = (iso) => { const [y, m, d] = String(iso).split('-').map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
const today = isoOf(builtOn);
const datesFile = path.join(root, 'build', 'page-dates.json');
const pageDates = readJSONSafe(datesFile) || {};
// the day a chapter first appeared: the commit that added its Markdown file, when git can say; asked once per page
const firstDay = (file) => {
  if (!file) return today;
  try {
    const out = require('child_process').execFileSync('git', ['log', '--follow', '--diff-filter=A', '--format=%as', '--', path.join('content', file)], { cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim().split('\n').pop();
    return /^\d{4}-\d\d-\d\d$/.test(out) ? out : today;
  } catch (e) { return today; }
};
// content: a page's HTML (hashed by contentKey) or a PDF's bytes (hashed as they are)
const pageDate = (key, content, file) => {
  const hash = require('crypto').createHash('sha256').update(Buffer.isBuffer(content) ? content : contentKey(content.replace(/<header class="masthead">[\s\S]*?<\/header>|<nav class="refnav"[\s\S]*?<\/nav>/g, ''))).digest('hex').slice(0, 16);
  const e = pageDates[key] || (pageDates[key] = { published: firstDay(file) });
  if (e.content === undefined && e.hash && e.modified) e.content = hash; // the one-time switch from the whole-page hash
  delete e.hash;
  if (e.content !== hash) { e.content = hash; e.modified = today; }
  if (!e.published || e.published > e.modified) e.published = e.modified;
  e.seen = true;
  return e;
};

// the source-tier key sits at the top of each chapter's Sources list (SOURCE_KEY), where the A and B marks are; the footer no longer
// repeats it (owner, 11 Nov 2026: "i'd like for it to be shorter"). The name stays for the pages that take the footer from here
const footerKey = footer;
const suppliersIntro = suppliers.length ? `What each of the ${suppliers.length} firms makes, where it is based, and its position in its market.` : 'The supplier list is not compiled yet.';
// each firm's market position as readers see it (owner, 23 Nov 2026), read from src/app.js Suppliers.POSITION so the page and
// the app use the same words: the data keeps Critical, Important, Contested and Diversified, and readers see these
const POSITION = (() => { const m = /\bPOSITION: (\{[^}]*\})/.exec(read(path.join(root, 'src', 'app.js')) || ''); try { if (m) return new Function('return ' + m[1])(); } catch (e) { /* reported below */ } warn('suppliers: src/app.js Suppliers.POSITION could not be read, so the data\'s level names show'); return { Critical: 'Critical', Important: 'Important', Contested: 'Contested', Diversified: 'Diversified' }; })();
// the four counts beside the Suppliers title, from the list itself: firms, the countries they are based in, the segments (the
// list's 20 categories) and the dominant firms (data "Critical"), whose mark is the page's one red wine
const suppliersFacts = suppliers.length ? `<dl class="sup-facts-row">${[
  // "home countries": where the firms are based (the Glossary counts its country entries, a different number; 28 Oct 2026)
  [suppliers.length, 'firms'], [new Set(suppliers.map((r) => r.country)).size, 'home countries'], [new Set(suppliers.map((r) => r.category)).size, 'segments'],
  [suppliers.filter((r) => r.chokepoint === 'Critical').length, POSITION.Critical]
].map(([n, k], i) => `<div><dt>${i === 3 ? '<i class="sup-mk" aria-hidden="true"></i>' : ''}${esc(k)}</dt><dd>${n}</dd></div>`).join('')}</dl>` : '';
// the firm filter's market positions (the values stay the data's, which the app matches on) and the key to the names' colors
// under the tab row: red wine for dominant, ink for major or challenger, gray for one of many (src/modules/suppliers.css)
const suppliersPositionOptions = `<option value="">All market positions</option>${['Critical', 'Important', 'Contested', 'Diversified'].map((lv) => `<option value="${lv}">${esc(POSITION[lv])}</option>`).join('')}`;
const suppliersKey = `<p class="sup-key" id="sup-key" aria-hidden="true"><b class="k-crit">${esc(POSITION.Critical)}</b><b>${esc(POSITION.Important)} or ${esc(POSITION.Contested.toLowerCase())}</b><b class="k-div">${esc(POSITION.Diversified)}</b></p>`;
// the Export Controls dek and the note under the China revenue charts, printed by the main page and by /export-controls/ (build/modules/reference-pages.js)
const exposureFirms = new Set(exposure.map((r) => r.firm)).size;
const controlsDek = `The main rules since 2018, what can still be sold to and from China, and China's share of revenue at ${exposureFirms} firms, from their filings.`;
const exposureNote = exposure.length ? `The charts cover ${exposureFirms} firms, each of which gives a figure for China in its own filings. Other firms are not shown, and some, such as Lasertec, AGC and Axcelis, give no China figure. Each share is computed from the revenue amounts the firm filed, except Nova's, which its filings give only as a rounded percentage. Firms count China differently, for example by where the goods ship, where they are billed, or where the customer is based. Fiscal years are labeled by the calendar year in which they end.` : '';

const specNames = new Set(platesKit.names);
all.forEach((ch) => { const s = ch.meta.specimen; if (s && !specNames.has(s)) warn(`${ch.id}: specimen "${s}" has no plate in plates/`); });

/* ---------------- supplier revenue: as filed, and about how much in dollars (qa/round3/SPEC.md section 2) ----------------
   A supplier's revenue object (data/suppliers.json) holds its latest annual revenue exactly as its filing prints it. Here, in
   memory only, each such supplier gains revenueShown, what the Suppliers rows and the Index card print ("¥2,443,533 million",
   "year to March 2026", "about $16.2 billion", the filing's link and its note), and the dollar figure build/fx.js converts: the
   filed amount over the mean of the Federal Reserve's G.5 monthly rates across the fiscal year (data/fx-rates.json), as
   revenueUSD (dollars) with revenueUSDBasis (the months, series and mean rate, for the export). revenueUSDb, which the home page's
   comparison reads, becomes that figure in billions, or null when the currency or a month has no rate. No data file is written.
   A supplier with no revenue object keeps its earlier revenueUSDb, and the build report names it. */
const fxConv = require('./fx.js')(readJSON(path.join(root, 'data', 'fx-rates.json'), {}));
const CUR_SIGN = { USD: '$', EUR: '€', GBP: '£', JPY: '¥', CNY: 'CN¥', TWD: 'NT$', KRW: '₩', HKD: 'HK$', SGD: 'S$', CAD: 'C$', AUD: 'A$', INR: '₹' }; // any other code prints as itself: "CHF 1,073,516 thousand"
// each amount as data/suppliers.json types it, by supplier name, since JSON.parse drops a filed trailing zero ("2054.0")
const filedText = {};
(read(path.join(root, 'data', 'suppliers.json')) || '').split(/\n  \{\n/).forEach((chunk) => {
  const n = /"name": ("(?:[^"\\]|\\.)*")/.exec(chunk), a = /"revenue": \{\s*"amount": (\d+(?:\.\d+)?)[,\s]/.exec(chunk);
  if (n && a) filedText[JSON.parse(n[1])] = a[1];
});
const groupDigits = (t) => { const [i, f] = String(t).split('.'); return i.replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (f != null ? '.' + f : ''); };
// the fiscal year by the month it ends, since firms name the same April-to-March year FY2025 or FY2026: "year to March 2026", or "2025"
const fyShown = (v) => { const m = /^(\d{4})-(\d{2})$/.exec(v.fyEnd || ''); return !m ? String(v.fiscalYear || '') : +m[2] === 12 ? m[1] : `year to ${MONTHS[+m[2] - 1]} ${m[1]}`; };
// the note for the Index card, less the sentences and clauses that speak to the editors (how a filing was fetched, how the figure
// compares with the one the page used to print); what stays is word for word, so no figure in it changes
const NOTE_INTERNAL = /\bthis machine\b|\brefused\b|\bWebFetch\b|\bHTTP 403\b|\bcould not be opened\b|\bqa\/|\bscratch\b|\bearlier agents\b|revenueUSDb|\bthe site(?:'s)?\b|\bsite figure\b/i;
const NOTE_TAIL = /,\s*(?:which matches|matching) the (?:scale|scope) of the site(?:'s)? (?:current )?figure(?: \([^)]*\))?|,\s*if the row should[^.;]*|:\s*the site's current figure[^.;]*/gi;
const NOTE_ABBR = /\b(?:U\.S|Inc|Ltd|Pte|Co|Corp|No|p|pp|plc|e\.g|i\.e|vs|S\.A|N\.V)$/; // a full stop after these does not end a sentence
// split at a separator outside parentheses, so "(accession ...; primary document ...)" stays one piece
const splitTop = (s, re) => { const out = []; let depth = 0, from = 0; for (let i = 0; i < s.length; i++) { const c = s[i]; if (c === '(' || c === '（') depth++; else if ((c === ')' || c === '）') && depth) depth--; else if (!depth) { const m = re.exec(s.slice(i, i + 4)); if (m) { out.push(s.slice(from, i + m[1].length)); from = i + m[0].length; i = from - 1; } } } out.push(s.slice(from)); return out.filter((x) => x.trim()); };
const readerNote = (note) => {
  const sents = [];
  splitTop(String(note || '').replace(NOTE_TAIL, '').trim(), /^([.!?])\s+(?=[A-Z(“"])/).forEach((p) => { const last = sents[sents.length - 1]; if (last != null && NOTE_ABBR.test(last.replace(/[.!?]$/, ''))) sents[sents.length - 1] = last + ' ' + p; else sents.push(p); });
  return sents.map((s) => { const cl = splitTop(s.replace(/[.!?]$/, ''), /^(;)\s+/).map((c) => c.replace(/;$/, '')); return NOTE_INTERNAL.test(cl[0]) ? '' : cl.filter((c) => !NOTE_INTERNAL.test(c)).join('; ') + '.'; }).filter(Boolean).join(' ');
};
const revenueOld = [];
suppliers.forEach((r) => {
  const v = r.revenue;
  if (!v || typeof v !== 'object') { if (r.revenueUSDb != null) revenueOld.push(r.name); return; }
  const code = String(v.currency || '').toUpperCase(), out = typeof v.amount === 'number' ? fxConv.toUSD(v) : null;
  r.revenueUSDb = out ? Math.round(out.usd / 1e6) / 1e3 : null;
  r.revenueUSD = out ? Math.round(out.usd) : null;
  r.revenueUSDBasis = out ? out.basis : null;
  const y = /^(\d{4})-\d{2}$/.exec(v.fyEnd || ''); if (y) r.revenueYear = +y[1];
  if (typeof v.amount !== 'number') return; // no public filing: no figure on the page, and the note in the data says why
  if (!out) warn(`revenue: ${r.name} (${code || 'no currency'}, ${v.fyStart} to ${v.fyEnd}) has no Federal Reserve rate for every month, so it shows only its filed figure`);
  const t = filedText[r.name] != null && +filedText[r.name] === v.amount ? filedText[r.name] : String(v.amount);
  r.revenueShown = { amount: t, filed: (CUR_SIGN[code] || code + ' ') + groupDigits(t) + (v.unit && v.unit !== 'one' ? ' ' + v.unit : ''), year: fyShown(v), about: code !== 'USD' && out ? fxConv.label(out.usd) : '', href: v.source || '', note: readerNote(v.note), group: v.scope === 'group' };
});
if (revenueOld.length) warn(`revenue: ${revenueOld.length} suppliers have no filed revenue yet and show their earlier dollar figure: ${revenueOld.join(', ')}`);
// the method note under the Suppliers list: the first paragraph of data/suppliers-revenue-notes.md
const revNotePara = (unmarked(read(path.join(root, 'data', 'suppliers-revenue-notes.md'))) || '').split(/\n\s*\n/).map((p) => p.trim()).find((p) => p && !p.startsWith('#')) || '';
const suppliersRevenueNote = revNotePara ? inline(revNotePara.replace(/\s+/g, ' '), { id: 'suppliers-revenue', cites: [], figures: [] }) : '';

// each supplier the China revenue panel covers carries its latest China share, ready to print: label for its detail ("China 29.1% of
// revenue, FY2025"), short for its line in the list ("China 29.1%", or "China 14.2% of Samsung Electronics" for a division, whose
// figure is its parent's) and href for its chart. A supplier the panel does not cover goes in unchanged.
const suppliersData = suppliers.map((r) => {
  const href = exposureJoin.href(r.name); if (!href) return r;
  const firm = exposureJoin.firmOf(r.name), share = require('./exposure.js').shareText(exposureJoin.latest(r.name)); // "33%" where only a percentage was filed
  return Object.assign({}, r, { china: { label: exposureJoin.label(r.name), short: 'China ' + share + (require('./exposure.js').PARENTS[r.name] ? ' of ' + firm : ''), href } });
});
// each firm's chart address, for the search entries of the China revenue rows (the rows themselves stay as filed, since the page exports them)
const exposureLinks = {}; Object.keys(exposureJoin.byFirm).forEach((f) => { exposureLinks[f] = exposureJoin.href(f); });
const data = { specimenNames: SPECIMEN_NAME, landscape, suppliers: suppliersData, timeline, matrix, flows, exposure, exposureLinks, chapters: all.map((c) => { const card = c.meta.card || {}; return { id: c.id, number: c.number, stage: isStage(c), title: c.title, specimen: c.meta.specimen, oneLiner: c.meta.oneLiner || '', plain: String(c.meta.plain || '').replace(/\s*\(\[source\]\([^)\s]*\)\)/g, ''), score: +card.chokepointScore || 0, concentration: card.concentration || '', band: card.concentration || '', bandRank: BANDS[card.concentration] || 0, chokepoint: isChoke(card.concentration), substitutability: card.substitutability || null, leaders: card.leaders || [], countries: card.countries || [], substitution: card.substitution || {}, chinaStatus: card.chinaStatus || '', usStatus: card.usStatus || '' }; }) };
let html = read(path.join(root, 'src', 'template.html'));
const fill = (k, v) => { html = html.split(`{{${k}}}`).join(v); };
// the route before boot, inlined in <head>: it shows the routed view while the rest of the page arrives (src/preroute.js),
// and on The Chain the chapter the address names, from the chapters' ids
const chainIds = chapters.concat(geo ? [geo] : []).map((c) => c.id);
const PRE_CHAPTERS = 'var CHAPTERS = []; // the chapters of The Chain, in order: build/build.js writes their ids here';
const preSrc = read(path.join(root, 'src', 'preroute.js'));
if (!preSrc.includes(PRE_CHAPTERS)) warn('preroute: src/preroute.js has lost the line the build writes the chapter ids into');
// ...and the addresses of a chapter merged away, each with the merged chapter's nearest anchor (build/retired-chapters.js). A
// target must be on the page, and an old address must not be one, or the swap would hide a live anchor
const PRE_MOVED = 'var MOVED = {}; // the addresses of a chapter merged away: build/build.js writes { chapters: { old: new }, anchors: { old: new } } here';
if (!preSrc.includes(PRE_MOVED)) warn('preroute: src/preroute.js has lost the line the build writes the retired chapters into');
const movedMap = { chapters: {}, anchors: RETIRED.ANCHORS || {} };
Object.entries(RETIRED.chapters || {}).forEach(([old, e]) => {
  if (!chapterById(e.to)) warn(`retired chapter ${old}: it forwards to ${e.to}, which is not a chapter`);
  if (chapterById(old)) warn(`retired chapter ${old} is still a chapter in content/`);
  movedMap.chapters[old] = e.to;
});
{
  const onPage = (id) => chaptersHTML.includes(` id="${id}"`) || geoArticle.includes(` id="${id}"`);
  Object.entries(movedMap.anchors).forEach(([from, to]) => {
    if (!onPage(to)) warn(`retired chapters: #${from} forwards to #${to}, which is not on the page`);
    if (onPage(from)) warn(`retired chapters: #${from} is still an anchor on the page, so it must not be forwarded`);
  });
}
// the page's own line (its kind, its chapter and the way to the root) goes in page by page (the pages, below)
const PRE_PAGE = "var PAGE = { kind: 'book', chapter: '', root: '' }; // this page: build/build.js writes its kind (home, contents, chapter or book), its chapter and the way to the site's root here";
if (!preSrc.includes(PRE_PAGE)) warn('preroute: src/preroute.js has lost the line the build writes the page into');
const preBase = preSrc.replace(PRE_CHAPTERS, `var CHAPTERS = ${JSON.stringify(chainIds)};`).replace(PRE_MOVED, `var MOVED = ${JSON.stringify(movedMap)};`);
// one chapter at a time on The Chain (src/template.html, the style after the pre-boot rules): for each value of
// html[data-chain], what of The Chain stays hidden on screen, for the chapters a page holds
const chainOne = (ids) => {
  const S = '.view[data-view="stack"] >';
  const off = [`html[data-chain]:not([data-chain="contents"]) ${S} .howto`, `html[data-chain]:not([data-chain="contents"]) ${S} .contents`,
    `html[data-chain="contents"] ${S} article.chapter`, `html[data-chain="pending"] ${S} article.chapter`]
    .concat(ids.map((id) => `html[data-chain="${id}"] ${S} article.chapter:not(#${id})`));
  return `@media screen {\n${off.join(',\n')} { display: none; }\nhtml[data-chain] ${S} article.chapter { content-visibility: visible; border-top: 0; }\n}`;
};
const modDir = (d) => (fs.existsSync(d) ? fs.readdirSync(d).filter((f) => !f.startsWith('.')).sort() : []);
const moduleCSS = modDir(path.join(root, 'src', 'modules')).filter((f) => f.endsWith('.css')).map((f) => `\n/* module: ${f} */\n` + read(path.join(root, 'src', 'modules', f))).join('\n');
const siteCSS = read(path.join(root, 'src', 'styles.css')) + moduleCSS; // dist/assets/site.css (the shared files, below)
// build modules: build/modules/*.js each export a function (ctx) returning { PLACEHOLDER: html, ... }
const ctx = { ruleDetail, root, fs, path, all, chapters, geo, stages, data, esc, pad, word, cap, read, readJSON, markdown, inline, tierOf, wordCount, warn, glossaryWrap, BAND_NOTE, SUB_NOTE, isChoke, chokeMark, CHOKE_NOTE,
  // the footer and the dates as the main page prints them, for the reference pages and the summary
  slug, footerKey, builtOn, builtStr, flashcards, pageDate, dayStr,
  // the flashcard deck, for the one that ends Start here (build/modules/walk.js), and the glossary (the home search field that showed its count went on 27 Oct 2026)
  deckHTML, glossary,
  // the numbered parts of a specimen and the stills of the others, which social.js copies to dist/media
  specimenParts,
  // for the reference pages (build/modules/reference-pages.js): the views' own words and helpers, as the main page uses them
  suppliersIntro, suppliersRevenueNote, controlsDek, exposureNote, safeUrl, COUNTRY };
for (const f of modDir(path.join(root, 'build', 'modules')).filter((x) => x.endsWith('.js'))) {
  try { const out = require(path.join(root, 'build', 'modules', f))(ctx) || {}; Object.keys(out).forEach((k) => fill(k, String(out[k]))); }
  catch (e) { warn(`build module ${f} failed: ${e.message}`); fatal.push(`build/modules/${f} threw: ${e.message}`); }
}
// the pages that are files of their own (pages/: AI Chips and China), made here so the search can list what they hold, and written below. The
// pages the reference pages give their head (ctx.refs) are made first
let ownPages = [];
try { ownPages = require('../pages/index.js')(ctx); } catch (e) { warn(`pages/ failed: ${e.message}`); fatal.push(`pages/ threw: ${e.stack || e.message}`); }
fill('SITE_URL', SITE.url); fill('SITE_HOST', SITE.host);
// the template's counts of the chain (the home card's alt text, the printed title page, The Chain's standfirst): never typed
fill('N_STAGES', String(stages.length)); fill('STAGES_WORD', word(stages.length)); fill('CHAPTERS_WORD', word(all.length));
// the counter: each hash route counts as its own page ("/lithography", "/suppliers"), and the query string is dropped;
// the walk's step addresses (#/walk/<chapter>, replaced as the reader scrolls the walk) count as the page they are on: the
// Introduction's page, /introduction/, since 23 Nov 2026 (an old link to the home's /#/walk/<chapter> forwards there first); a
// chapter's own page counts as its address, /lithography/, whatever section it is at (as the readable pages counted until 28 Oct 2026)
fill('ANALYTICS', SITE.analytics ? `<script>window.goatcounter={path:function(){var p=location.pathname.replace(/index\\.html$/,'');if(p!=='/')return p;return (location.hash||'').replace(/^#\\/?/,'/').replace(/\\?.*$/,'').replace(/^\\/walk\\/.*$/,'/')||'/';}};</script>\n<script async src="https://gc.zgo.at/count.js" data-goatcounter="${esc(SITE.analytics)}"></script>` : ''); fill('THESIS', thesisHTML); fill('SUBTITLE', subtitleHTML);
// the pages, as the masthead names them (owner, 23 Nov 2026): the Introduction first, as "Intro", and no Home, since the
// wordmark is the way home
const sheetPages = [['#/intro', 'Intro'], ['#/chain', 'Supply Chain'], ['chips/', 'AI Chips'], ['#/suppliers', 'Suppliers'], ['#/controls', 'Export Controls']].concat(ownPages.some((p) => p.slug === 'china') ? [['china/', 'China']] : [], [['#/glossary', 'Glossary']]).map((p) => `<a href="${p[0]}">${p[1]}</a>`).join('');
const sheetItem = (ch) => `<li><a href="${ch.id === 'geopolitics' ? '#geopolitics' : '#' + esc(ch.id)}"><span class="n">${pad(ch.number)}</span><span class="t">${esc(ch.title)}</span></a></li>`;
const sheetChapters = stages.map(sheetItem).join('') + (acrossChapters.length ? `<li class="sheet-k" aria-hidden="true">Across the chain</li>` + acrossChapters.map(sheetItem).join('') : '');
fill('CONTROLS_LABEL', require('./masthead.js').CONTROLS_LABEL);
fill('CHINA_TAB', ownPages.some((p) => p.slug === 'china') ? '<a href="china/">China</a>\n      ' : ''); // (pages/index.js lists the page, and with it its tab)
fill('SHEET_PAGES', sheetPages); fill('SHEET_CHAPTERS', sheetChapters);
fill('CONTENTS', contentsHTML); fill('CHAIN_STANDFIRST', chainStandfirst); fill('CHAIN_KEY', chainKey); fill('CREDITS', credits); // the chapters go in page by page (the pages, below)
// the footer opens with the masthead's own tile (src/template.html), which signs off in the ledger column on the walk and
// The Chain (styles.css .ft-mark) and stays hidden elsewhere. It is added here, so footer and footerKey, which the readable
// pages and the summary reuse, keep their words and markup.
const ftMark = (html.match(/<svg class="wm-tile"[\s\S]*?<\/svg>/) || [])[0] || '';
const ftLead = ftMark ? `<span class="ft-mark" aria-hidden="true">${ftMark}</span>` : '';
fill('FOOTER', ftLead + footer); fill('FOOTER_KEY', ftLead + footerKey);
fill('SUPPLIERS_INTRO', suppliersIntro); fill('SUPPLIERS_FACTS', suppliersFacts); fill('SUPPLIERS_POSITION_OPTIONS', suppliersPositionOptions); fill('SUPPLIERS_KEY', suppliersKey); fill('SUPPLIERS_REVENUE_NOTE', suppliersRevenueNote); fill('BUILT', builtStr);
// the PDF title page's art ships beside the page
// explainer animations: the rendered videos and stills go to dist/media, and so do the pictures of build/machine-parts.js
{ const md = path.join(root, 'media'); if (fs.existsSync(md)) { fs.mkdirSync(path.join(root, 'dist', 'media'), { recursive: true }); fs.readdirSync(md).filter((f) => /\.(mp4|jpg|webp)$/.test(f) && [...USED_MEDIA].some((u) => f.startsWith(u + '-') && (!f.startsWith(u + '-nolabels-') || u in PHONE_TRACKS))).forEach((f) => fs.copyFileSync(path.join(md, f), path.join(root, 'dist', 'media', f)));
  for (const n of Object.keys(PHONE_TRACKS)) fs.writeFileSync(path.join(root, 'dist', 'media', n + '-phone.json'), PHONE_TRACKS[n]); // and each phone film's label timing
  // a film whose table is gone or held leaves no phone files behind in dist
  for (const f of fs.readdirSync(path.join(root, 'dist', 'media'))) { const m = /^(.+?)-(?:phone\.json|nolabels-(?:light|dark)(?:-start|-end)?\.(?:mp4|jpg))$/.exec(f); if (m && !(m[1] in PHONE_TRACKS)) fs.unlinkSync(path.join(root, 'dist', 'media', f)); } } }
for (const asset of ['print-title.png']) { const from = path.join(root, 'build', 'assets', asset); if (fs.existsSync(from)) fs.copyFileSync(from, path.join(root, 'dist', asset)); }
// the site icons (drawn by `python3 build/icons.py`) go to the root of dist/, where browsers look for /favicon.ico
for (const icon of ['favicon.ico', 'favicon.svg', 'apple-touch-icon.png']) { const from = path.join(root, 'build', 'assets', 'icons', icon); if (fs.existsSync(from)) fs.copyFileSync(from, path.join(root, 'dist', icon)); else warn(`icon ${icon} is missing; run python3 build/icons.py`); }
fill('BRIEFING', briefingHTML); fill('GLOSSARY_COUNT', String(glossary.length)); // the Glossary's two lists go to dist/assets/glossary.js (below)
// the Look up page: one list of every term, firm and chip, alphabetical, each with the kind a reader would call it
const lkSlug = (s) => String(s).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const lkItems = [];
// the list's labels sit on one line in sentence case: a firm's stage by the short name the Suppliers ribbons print
// (Suppliers.SHORT in src/app.js), any other stage name with its later words in lower case unless they are acronyms
// ("Optics & photonics", "Substrates & PCBs"); data-text keeps the full category, so search still finds it
const LK_SHORT = {
  'Equipment subsystems and components': 'Equipment subsystems', 'Advanced packaging and OSAT': 'Advanced packaging',
  'Interconnect and networking': 'Interconnect', 'AI accelerator vendors': 'Accelerator vendors',
  'Photoresist and materials': 'Photoresist', 'Metrology and inspection': 'Metrology',
  'Deposition and etch': 'Deposition and etch', 'Chemicals and gases': 'Chemicals and gases',
  'Systems and servers': 'Systems and servers', 'Power and cooling': 'Power and cooling',
  'Silicon and wafers': 'Silicon wafers', 'IP and architecture': 'IP and architecture'
};
const lkStage = (c) => LK_SHORT[c] || String(c || 'Firm').split(' ').map((w, i) => (i && !/[A-Z].*[A-Z]/.test(w) ? w.toLowerCase() : w)).join(' ');
// what the prose calls each entry: the name minus its corporate tail, a known nickname, a chip's model code and codename, a term's acronyms
const LK_SUFFIX = /\s+(Holdings?|Inc\.?|Incorporated|Corporation|Corp\.?|Co\.?|Ltd\.?|Limited|Group|Technologies|Technology|Electronics|Semiconductors?|Industries|International|Systems|Design|Precision|Information|Chemical|Semi)$/i;
const LK_NICK = { 'Hon Hai Precision': 'Foxconn', 'Carl Zeiss SMT': 'Zeiss', 'Hewlett Packard Enterprise': 'HPE', 'Tokyo Ohka Kogyo': 'TOK', 'Samsung Electronics': 'Samsung', 'Taiwan Semiconductor Manufacturing': 'TSMC', 'Semiconductor Manufacturing International': 'SMIC', 'Advanced Micro Devices': 'AMD', 'BE Semiconductor Industries': 'Besi', 'Yangtze Memory Technologies': 'YMTC', 'ChangXin Memory Technologies': 'CXMT', 'Shanghai Micro Electronics Equipment': 'SMEE', 'Alphawave Semi': 'Alphawave', 'Nippon Sanso Holdings': 'Nippon Sanso', 'Shin-Etsu Chemical': 'Shin-Etsu', 'Super Micro Computer': 'Supermicro' };
const lkAliases = (name) => { const out = []; let n = name; for (let i = 0; i < 3; i++) { const m = n.replace(LK_SUFFIX, ''); if (m === n) break; n = m; if (n.length >= 3 && n !== name) out.push(n); } if (LK_NICK[name]) out.push(LK_NICK[name]); return out; };
glossary.forEach((g) => { const akas = String(g.aka || '').split(/[;,]/).map((x) => x.trim()).filter((x) => x.length >= 3 && x.toLowerCase() !== g.term.toLowerCase() && !/^[a-z]+$/.test(x)); lkItems.push({ kind: 'term', id: 'lk-term-' + lkSlug(g.term), key: 'gl-' + lkSlug(g.term), name: g.term, alias: akas, label: g.label || 'Term', find: String(g.find || '').split(/,\s*/).filter(Boolean), g, text: [g.term, g.aka || '', g.plain].join(' ') }); });
suppliers.forEach((r) => lkItems.push({ kind: 'firm', id: 'lk-firm-' + lkSlug(r.name), name: r.name, alias: lkAliases(r.name).concat(r.nativeName ? [r.nativeName] : [], r.folded || []), label: lkStage(r.category), key: r.name, native: r.nativeName || '', def: r.role || '', text: [r.name, r.nativeName || '', r.city || '', COUNTRY[r.country] || r.country || '', r.ticker || '', r.category || '', r.subcategory || '', LK_NICK[r.name] || ''].join(' ') })); // and its role, which its row holds under its link (lkWords, below)
landscape.forEach((c) => { const al = []; const bare = c.name.replace(/\s*\(.*\)$/, ''); al.push(bare); bare.split(/\s+/).forEach((t) => { if (/\d/.test(t) && t.length >= 3 && t !== bare) al.push(t); }); const paren = (c.name.match(/\(([^)]*)\)/) || [])[1] || ''; paren.split(/[\s,]+/).forEach((t) => { if ((/^[A-Z][a-z]{3,}$/.test(t) && !/variant|configuration|China|licensed|of|the/i.test(t)) || (/\d/.test(t) && t.length >= 4)) al.push(t); }); if (c.family && c.family.length >= 5 && !/^(TPU|Ascend|Siyuan|Pinghu)\b/.test(c.family) && !/\(/.test(c.family)) al.push(c.family); lkItems.push({ kind: 'chip', id: 'lk-chip-' + lkSlug(c.id), name: `${c.vendor} ${c.name}`, alias: al.filter((x, i, arr) => arr.indexOf(x) === i), label: 'AI chip', key: c.id, def: c.notes || '', text: [c.vendor, c.name, c.family || '', (c.process || {}).node || '', (c.memory || {}).type || ''].join(' ') }); });
// countries: any with three or more firms in the supplier list, a share in the country-share matrix, or a line on the home page's leverage table.
// The role line is the home page's own (build/modules/summary-a.js exports ROLE), never retyped here; the card reads it from DATA.countries.
const LK_CC_ALIAS = { US: ['US', 'USA', 'American'], CN: ['CN', 'PRC', 'Chinese'], TW: ['TW', 'Taiwanese'], KR: ['KR', 'ROK', 'Korea', 'Korean', 'South Korean'], JP: ['JP', 'Japanese'], NL: ['NL', 'Dutch', 'Holland'], DE: ['DE', 'German'], GB: ['GB', 'UK', 'Britain', 'British'], CA: ['CA', 'Canadian'], FR: ['FR', 'French'], CH: ['CH', 'Swiss'], AT: ['AT', 'Austrian'], IL: ['IL', 'Israeli'], SG: ['SG', 'Singaporean'], MY: ['MY', 'Malaysian'], IN: ['IN', 'Indian'], TH: ['TH', 'Thai'], IT: ['IT', 'Italian'], IE: ['IE', 'Irish'], DK: ['DK', 'Danish'] };
let LK_ROLE = {}; try { LK_ROLE = require(path.join(root, 'build', 'modules', 'summary-a.js')).ROLE || {}; } catch (e) { }
if (!Object.keys(LK_ROLE).length) warn('lookup: the home page does not export its ROLE table, so the country cards carry no role line');
const lkSupByCC = {}; suppliers.forEach((r) => { lkSupByCC[r.country] = (lkSupByCC[r.country] || 0) + 1; });
const lkMatrixCC = new Set(); matrix.forEach((r) => Object.keys(r.shares || {}).forEach((c) => { if (/^[A-Z]{2}$/.test(c)) lkMatrixCC.add(c); }));
data.countries = Object.keys(COUNTRY).filter((cc) => /^[A-Z]{2}$/.test(cc) && ((lkSupByCC[cc] || 0) >= 3 || lkMatrixCC.has(cc) || LK_ROLE[cc]))
  .map((cc) => ({ code: cc, name: COUNTRY[cc], role: LK_ROLE[cc] || '', panel: html.indexOf(`class="sa-panel" data-cc="${cc}"`) >= 0, aliases: LK_CC_ALIAS[cc] || [cc] }));
data.countries.forEach((c) => lkItems.push({ kind: 'country', id: 'lk-country-' + c.code.toLowerCase(), key: c.code, name: c.name, alias: c.aliases, label: 'Country', def: c.role || '', text: [c.name, c.code, c.aliases.join(' '), 'country'].join(' ') })); // and its role, as a firm's
lkItems.sort((a, b) => a.name.localeCompare(b.name, 'en', { sensitivity: 'base' }));
/* the Glossary's Browse A to Z ("Kinds and letters", the owner's choice of 30 Oct 2026; src/modules/lookup.js): every entry
   under its letter, one link each, written into the Glossary's page (/glossary/, the pages below) in its #lk-items. Each row
   keeps the entry's addresses (the row's lk- id, and a term's link its gl- id, which the chapters' pop-ups and the site
   search link to) and the data the Glossary's search reads: the kind, the key, the other names, the label and the words.
   Under its link, hidden until the entry opens, each row holds the entry's own words, which the Glossary reads them from
   (30 Oct 2026), so every name and definition is in the page as delivered, for search engines: its kind; a term's other
   names, definition, reason and the chapter it is read in, as data/glossary.json gives them; a firm's own name in its own
   script and its role, a chip's notes, a country's role, as DATA has them. A term's search words are its name, other names
   and definition, which the Glossary reads from these, so its row carries no data-text; a firm's and a country's are its
   data-text and its role. A letter's head takes focus when a letter is chosen */
const LK_LETTERS = ['0-9'].concat('ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split(''));
const lkLetter = (n) => { const c = String(n).charAt(0).toUpperCase(); return /[A-Z]/.test(c) ? c : '0-9'; };
const lkPara = (cls, t) => (t ? `<p class="${cls}">${esc(t)}</p>` : '');
// a term read on a page that is not a chapter ("page" in data/glossary.json) names that page the same way
const LK_PAGES = { 'export-controls': 'Export Controls', china: 'the China page', chips: 'AI Chips', suppliers: 'Suppliers' };
const lkWords = (i) => {
  if (i.kind === 'term') { const g = i.g, t = g.chapter ? chapterTitle(g.chapter) : null; return lkPara('gl-rk', i.label) + lkPara('gl-ra', g.aka) + lkPara('gl-rp', g.plain) + lkPara('gl-rw', g.why) + (t ? `<p class="gl-rc">Read it in <a href="${esc(g.chapter)}/" data-ch="${esc(g.chapter)}">${esc(t)}</a></p>` : LK_PAGES[g.page] ? `<p class="gl-rc">Read it in <a href="${esc(g.page)}/">${esc(LK_PAGES[g.page])}</a></p>` : ''); }
  return lkPara('gl-rk', i.kind === 'firm' ? 'Firm · ' + i.label : i.label) + lkPara('gl-ra', i.native) + lkPara('gl-rp', i.def);
};
const lkRow = (i) => `<li class="gl-r" id="${esc(i.id)}" data-kind="${i.kind}" data-key="${esc(i.key || i.name)}"${i.alias && i.alias.length ? ` data-alias="${esc(i.alias.join('|'))}"` : ''}${i.find && i.find.length ? ` data-find="${esc(i.find.join('|'))}"` : ''}${i.g && i.g.mark === false ? ' data-nolink' : ''} data-label="${esc(i.label)}"${i.kind === 'term' ? '' : ` data-text="${esc(i.text.toLowerCase().replace(/\s+/g, ' '))}"`}><a href="#${esc(i.kind === 'term' ? i.key : i.id)}"${i.kind === 'term' ? ` id="${esc(i.key)}"` : ''}>${esc(i.name)}</a><div class="gl-rd" hidden>${lkWords(i)}</div></li>`;
const lookupListHTML = LK_LETTERS.map((L) => { const rows = lkItems.filter((i) => lkLetter(i.name) === L); return rows.length ? `<li class="gl-g" data-l="${L}"><h3 class="gl-lh" id="gl-lh-${L}" tabindex="-1">${L === '0-9' ? '0–9' : L}</h3><ul class="gl-rows">${rows.map(lkRow).join('')}</ul></li>` : ''; }).join('');
fill('GL_ENTRIES', String(lkItems.length)); // the Glossary's count and its search's hint, in the page before the list arrives
// what the Glossary holds, under its field at rest (src/template.html): each kind with its count, then the letters, each a link
// to Browse A to Z at that kind or letter (#a-z/firms, #a-z/s). The counts and the letters come from the entries, never typed;
// a letter no entry starts with shows muted and opens nothing
const lkKinds = (k) => lkItems.filter((i) => i.kind === k).length;
const LK_KINDS = [['term', 'terms', 'term', 'terms'], ['firm', 'firms', 'firm', 'firms'], ['chip', 'AI chips', 'AI chip', 'ai-chips'], ['country', 'countries', 'country', 'countries']];
fill('GL_KINDS', LK_KINDS.map(([k, many, one, slug]) => { const n = lkKinds(k); return `<li><a href="#a-z/${slug}" data-azk="${k}"><span class="n">${n}</span><span class="w">${n === 1 ? one : many}</span></a></li>`; }).join(''));
fill('GL_ABC', LK_LETTERS.map((L) => {
  const n = lkItems.filter((i) => lkLetter(i.name) === L).length, shown = L === '0-9' ? '0–9' : L;
  return n ? `<a href="#a-z/${L.toLowerCase()}" data-azl="${L}" aria-label="${L === '0-9' ? '0 to 9' : L}, ${n} ${n === 1 ? 'entry' : 'entries'}">${shown}</a>` : `<span aria-hidden="true">${shown}</span>`;
}).join(''));
fill('CONTROLS_DEK', controlsDek);
// the latest rule and the next date under the board's head (build/latest-rule.js), as /export-controls/ has them under its
// button; each row opens its entry in the timeline (#/controls/<id>, Geo.focusEvent). The next date goes in after the home
// page is dated (LATEST_NEXT, below): it changes as days pass, never as the data changes, so it must not move the day
const LATEST_RULE = require('./latest-rule.js'), LATEST_NEXT = '{{LATEST:NEXT}}'; // a colon: the sweep of unfilled placeholders leaves it
const latestRows = LATEST_RULE.rows(LATEST_RULE.pick(data, today), { esc, safe: safeUrl, cls: 'cf-latest', nextToken: LATEST_NEXT, entryHref: (e) => (e.id ? esc('#/controls/' + encodeURIComponent(e.id)) : '') });
// the rows' own script counts the days and hides a passed date where the list stands, before the first paint, as on
// /export-controls/ (28 Nov 2026: counted at boot, the next-date row changed height and a passed one went, under the reader's eyes)
fill('CONTROLS_LATEST', latestRows.html ? latestRows.html + LATEST_RULE.SCRIPT : '');
// the history strip from 2018 to today above them (build/ec-strip.js; the owner's choice of mock A, 24 Nov 2026), each mark
// opening its entry in the timeline as the rows do. Its script (src/modules/ec-strip.js) stands right after it, as on
// /export-controls/, and draws it before the first paint (28 Nov 2026: in the app's bundle it drew the line at boot, half a
// second after the list had painted, and everything under it jumped). The bundle leaves the file out (EC_STRIP_JS, below)
const EC_STRIP = require('./ec-strip.js'), EC_STRIP_JS = 'ec-strip.js';
// (terms: the codes in its labels carry the Glossary's term marks, which this page's app opens; 30 Nov 2026)
const ecStripHTML = EC_STRIP.html(data, { esc, warn, href: (e) => (e.id ? esc('#/controls/' + encodeURIComponent(e.id)) : ''), terms: new Set(glossary.map((g) => String(g.term).toLowerCase())) });
const ecStripJS = read(path.join(root, 'src', 'modules', EC_STRIP_JS)) || '';
if (ecStripHTML && !ecStripJS) warn('history strip: src/modules/ec-strip.js is missing, so the strip stays a list on the board');
fill('CONTROLS_STRIP', ecStripHTML + (ecStripHTML && ecStripJS ? `<script>${ecStripJS.replace(/<\/script/gi, '<\\/script')}</script>` : ''));
const exposureVizHTML = exposureViz(exposure); // the China revenue panels, on Export Controls and, for its firms' entries, in glossary.js (below)
fill('EXPOSURE_VIZ', exposureVizHTML);
fill('EXPOSURE_NOTE', exposureNote);
/* ---------------- search, the glossary's terms and its passages, as shared data ----------------
   While the home page held every chapter, the app read these from the page: the search index from the chapters, the
   Glossary and the data (src/app.js Tools.buildIndex), the pop-ups' definitions from the Glossary's list (Tip.def), and the
   Glossary's "Where it appears" from the chapters' paragraphs (src/modules/lookup.js corpus). Now each chapter has its own
   page, so the build reads the same parts of the same markup by the same rules (build/page-text.js) and ships them:
   - search.js, the whole index, in the order and words the app made it, fetched when the search opens (Tools.need);
   - terms.js, every glossary term's definition and the names the empty search suggests, on every page;
   - glossary.js, every chapter's paragraphs, fetched when the Glossary opens (src/modules/lookup.js), and the China revenue
     panels its firms' entries copy their small charts from (src/app.js Suppliers.exMini), which on the home page are Export
     Controls'. Its rows and its entries' words are in its own page's HTML since 30 Oct 2026, so they no longer come with it. */
const PT = require('./page-text.js');
// the app's own country names (src/app.js COUNTRY, "United Arab Emirates" where the build says "UAE"), as the index wrote them
const APP_COUNTRY = (() => { const m = /var COUNTRY = (\{[^;]*\});/.exec(read(path.join(root, 'src', 'app.js')) || ''); try { return m ? new Function('return ' + m[1])() : COUNTRY; } catch (e) { warn('search: src/app.js COUNTRY could not be read, so the build\'s country names stand in'); return COUNTRY; } })();
const ptFind = (n, test) => PT.all(n).find(test) || null;
const chArticle = (id) => ptFind(PT.parse(articleOf.get(id) || ''), (n) => n.tag === 'article');
const chTitle = (art) => { const t = art && ptFind(art, (n) => PT.hasClass(n, 'ch-title')); return (t ? PT.textContent(t) : '').replace(/^Chapter \d+: /, ''); };
const glossaryDoc = PT.parse(glossaryHTML);
const glEntries = PT.all(glossaryDoc).filter((n) => PT.hasClass(n, 'gl-entry')).map((el) => {
  const dt = ptFind(el, (n) => n.tag === 'dt'), dd = ptFind(el, (n) => n.tag === 'dd'), p = dd && ptFind(dd, (n) => n.tag === 'p');
  return { id: el.attrs.id, key: el.attrs['data-term'], term: dt && dt.kids[0] ? PT.textContent(dt.kids[0]) : '', plain: p ? PT.textContent(p) : '' };
});
const searchData = (() => {
  const idx = [];
  // the walk is the Introduction's (its page, introduction/, since 23 Nov 2026; until then the home page's, "Home" in the results)
  idx.push({ kind: 'Introduction', title: 'Introduction', text: 'One plain paragraph per stage, in order, with the specimens', href: '#/intro' });
  data.chapters.forEach((c) => { if (c.plain && c.id !== 'introduction-and-goals') idx.push({ kind: 'Introduction', title: c.title + ', in plain terms', text: c.plain, href: '#/walk/' + c.id }); });
  const arts = all.map((c) => chArticle(c.id)).filter(Boolean);
  arts.forEach((art) => {
    const title = chTitle(art), lede = ptFind(art, (n) => PT.hasClass(n, 'ch-lede'));
    idx.push({ kind: 'Chapter', title, text: lede ? PT.textContent(lede) : '', href: '#' + art.attrs.id });
    // each section (h2) and subsection (h3, until 29 Oct 2026 h3 and h4), by the words its heading shows
    PT.all(art).filter((h) => (h.tag === 'h2' || h.tag === 'h3') && h.attrs.id && PT.closest(h.parent, (x) => PT.hasClass(x, 'prose'))).forEach((h) => {
      // the snippet is the reading text: each block after the heading, to the next, without its footnote marks
      // a table reads row by row, its cells joined by " · " and its rows by "; ". A header row goes to `more`, which the search
      // matches but never shows, so a snippet never runs the column names together (design10 frame P1-1, 29 Oct 2026)
      let t = '', more = '', p = PT.nextElement(h);
      const plain = (n) => PT.textContent(PT.without(n, (k) => k.tag === 'sup' && PT.hasClass(k, 'cite'))).trim();
      while (p && !/^h[1-3]$/.test(p.tag) && t.length < 900) {
        if (/^(p|div|ul|ol|table)$/.test(p.tag)) {
          const tables = p.tag === 'table' ? [p] : PT.all(p).filter((k) => k.tag === 'table');
          if (tables.length) tables.forEach((tb) => {
            const rows = [];
            PT.all(tb).filter((r) => r.tag === 'tr').forEach((r) => {
              const cells = PT.elementKids(r).filter((c) => c.tag === 'td' || c.tag === 'th'), line = cells.map(plain).join(' · ');
              if (cells.length && cells.every((c) => c.tag === 'th')) more += ' ' + line; else if (line) rows.push(line);
            });
            t += ' ' + rows.join('; ') + '.';
          });
          else t += ' ' + PT.textContent(PT.without(p, (k) => k.tag === 'sup' && PT.hasClass(k, 'cite')));
        }
        p = PT.nextElement(p);
      }
      idx.push({ kind: title, title: PT.textContent(h), text: t.replace(/\s+/g, ' ').replace(/\s+([.,;:)])/g, '$1').trim().slice(0, 900), ...(more.trim() ? { more: more.trim() } : {}), href: '#' + h.attrs.id });
    });
  });
  glEntries.forEach((g) => idx.push({ kind: 'Term', title: g.term, text: g.plain, href: '#' + g.id }));
  (data.suppliers || []).forEach((r) => idx.push({ kind: 'Supplier', title: r.name, text: r.category + ' · ' + (APP_COUNTRY[r.country] || r.country) + (r.role ? ' · ' + r.role : ''), href: '#/suppliers', q: r.name }));
  ownPages.forEach((p) => (p.search || []).forEach((e) => idx.push(e))); // each chip at its own place on AI Chips, with that page's questions, and China's sections (pages/)
  (data.timeline || []).forEach((e) => idx.push({ kind: 'Event ' + e.date, title: e.title, text: e.summary || '', href: e.id ? '#/controls/' + encodeURIComponent(e.id) : '#/controls' }));
  (data.exposure || []).forEach((r) => { if (r.chinaShare != null) idx.push({ kind: 'China revenue', title: r.firm + ' ' + r.fiscalYear, text: 'China was ' + r.chinaShare + '% of revenue' + (r.basis ? ' · ' + r.basis : ''), href: (data.exposureLinks || {})[r.firm] || '#/exposure' }); });
  // each flashcard: Start here's deck (the Introduction's walk, the template's intro part), then each chapter's
  const walkDoc = PT.parse(html.slice(html.indexOf('<!--intro-->'), html.indexOf('<!--/intro-->')));
  const decks = PT.all(walkDoc).filter((n) => PT.hasClass(n, 'fc') && n.attrs.id).map((fc) => [fc, fc.attrs['data-name'] || ''])
    .concat(...arts.map((art) => PT.all(art).filter((n) => PT.hasClass(n, 'fc') && n.attrs.id).map((fc) => [fc, chTitle(art)])));
  decks.forEach(([fc, name]) => {
    const cards = PT.all(fc).filter((n) => PT.hasClass(n, 'fc-card'));
    cards.forEach((c, k) => {
      const q = ptFind(c, (n) => PT.hasClass(n, 'fc-q')), a = ptFind(c, (n) => PT.hasClass(n, 'fc-a'));
      idx.push({ kind: 'Flashcard', title: q ? PT.textContent(q) : '', text: name + ' · card ' + (k + 1) + ' of ' + cards.length, more: 'flashcards ' + (a ? PT.textContent(a) : ''), href: '#' + fc.attrs.id, card: { id: fc.attrs.id, i: k } });
    });
  });
  return idx;
})();
// the definitions the pop-ups show, by the term's key (its data-term), the specimens' names, and the names the empty search suggests: two short
// terms, two firms that matter (a dominant or major market position: data Critical or Important), a chip by its own name and a country (src/app.js Tools.tryNames)
const termsData = (() => {
  const defs = {}; glEntries.forEach((g) => { defs[g.key] = [g.term.trim(), g.plain]; });
  const big = new Set(suppliers.filter((r) => r.chokepoint === 'Critical' || r.chokepoint === 'Important').map((r) => r.name));
  const chipName = {}; landscape.forEach((c) => { chipName[c.id] = c.name; });
  const of = (k) => lkItems.filter((i) => i.kind === k);
  // ...and each specimen's own name, which the phone's strip shows ("EUV scanner"), since a chapter's page loads no data.js
  // ...and the chapter whose plate's thumbnail stands for each specimen in the phone's collapsed strip
  // (media/plate-<id>-thumb[-dark].webp), a still at 52 px, as the line drawing was from 28 Oct 2026
  const specimenChapter = {}; all.forEach((c) => { if (c.meta.specimen && plateStills[c.id] && !specimenChapter[c.meta.specimen]) specimenChapter[c.meta.specimen] = c.id; });
  return { defs, specimenNames: SPECIMEN_NAME, specimenChapter, try: { term: of('term').map((i) => i.name.trim()).filter((n) => n.length <= 22), firm: of('firm').filter((i) => big.has(i.key)).map((i) => i.name.trim()),
    chip: of('chip').map((i) => chipName[i.key] || i.name.trim()), country: of('country').map((i) => i.name.trim()) } };
})();
// every chapter's paragraphs and list items, as the Glossary's "Where it appears" reads them (src/modules/lookup.js corpus):
// [chapter, its k-th passage's text], with each chapter's title and number once
const passagesData = (() => {
  const SKIP = (n) => n.tag === 'figure' || n.tag === 'nav' || ['chapter-sources', 'plate-head', 'ch-meta', 'ch-cite', 'chain', 'chapter-nav'].some((c) => PT.hasClass(n, c));
  const chs = {}, paras = [];
  all.forEach((c) => {
    const art = chArticle(c.id); if (!art) return;
    chs[c.id] = [art.attrs['data-title'] || c.id, art.attrs['data-number'] || ''];
    PT.all(art).filter((n) => n.tag === 'p' || n.tag === 'li').forEach((el) => {
      if (PT.closest(el, SKIP)) return;
      const clone = PT.without(el, (k) => (k.tag === 'sup' && (PT.hasClass(k, 'cite') || PT.hasClass(k, 'cite-sep'))) || PT.hasClass(k, 'gl-tip') || PT.hasClass(k, 'chip'));
      const text = PT.text(clone).replace(/\s+/g, ' ').replace(/\s+([.,;:])/g, '$1').trim();
      if (text.length > 40) paras.push([c.id, text]);
    });
  });
  return { chapters: chs, paras };
})();

// (the history strip's script is not in the bundle: the home page inlines it after the strip, above)
const moduleJS = modDir(path.join(root, 'src', 'modules')).filter((f) => f.endsWith('.js') && f !== EC_STRIP_JS).map((f) => `\n/* module: ${f} */\ntry {\n${read(path.join(root, 'src', 'modules', f))}\n} catch (e) { console.warn('module ${f} failed', e); }`).join('\n');

/* ---------------- the shared files ----------------
   What every page shares is written once to dist/assets/, so a reader's browser fetches it once and keeps it: the styles, the
   specimen kit with every specimen, the app with its modules, and the data the views draw from. Each is linked with ?v= and
   a hash of its bytes, so a changed file is fetched afresh and an unchanged one stays cached. Until 28 Oct 2026 all of it was
   inlined into index.html. The app's parts keep a try each, as their separate <script> tags kept them apart: one that throws
   as it loads leaves the others running. A file this build did not write is removed. */
const ASSET_DIR = path.join(root, 'dist', 'assets'), assetURL = {};
const assetHash = (s) => require('crypto').createHash('sha256').update(s).digest('hex').slice(0, 10);
const writeAsset = (name, text) => { fs.mkdirSync(ASSET_DIR, { recursive: true }); fs.writeFileSync(path.join(ASSET_DIR, name), text); assetURL[name] = `assets/${name}?v=${assetHash(text)}`; return assetURL[name]; };
const tryPart = (name, code) => `/* ${name} */\ntry {\n${code}\n} catch (e) { console.warn('${name} failed', e); }\n`;
writeAsset('site.css', siteCSS);
writeAsset('kit.js', platesKit.code);
// the chips are the Glossary's entries alone (AI Chips has its own data, pages/chips/): the parts of each record an entry prints
const homeData = Object.assign({}, data); delete homeData.landscape;
const entryChips = landscape.map((c) => { const k = c.compute || {}, m = c.memory || {}, p = c.process || {}; return { id: c.id, slug: c.slug, name: c.name, vendor: c.vendor, vendorCountry: c.vendorCountry, announced: c.announced, shipping: c.shipping, shippingKind: c.shippingKind, shippingAlso: c.shippingAlso, shippingChina: c.shippingChina, status: c.status, target: c.target, process: p, memory: { type: m.type, stacks: m.stacks, capacityGB: m.capacityGB, bandwidthTBs: m.bandwidthTBs }, compute: { fp16TFLOPS: k.fp16TFLOPS, fp8TFLOPS: k.fp8TFLOPS, fp4TFLOPS: k.fp4TFLOPS }, tdpW: c.tdpW, exportStatus: c.exportStatus, notes: c.notes }; });
writeAsset('data.js', `window.CP_DATA = ${JSON.stringify(homeData)};\n`);
// (and the line that tells two names apart, for "EUV vs DUV": the pairs whose two names have entries)
const glNames = new Set(glossary.map((g) => g.term)), glPairs = readJSON(path.join(root, 'data', 'glossary-pairs.json'), []).filter((p) => p.slice(0, 2).every((k) => k.split('|').some((n) => glNames.has(n))));
writeAsset('entries.js', `window.CP_DATA.landscape = ${JSON.stringify(entryChips)};\nwindow.CP_PAIRS = ${JSON.stringify(glPairs)};\n`);
writeAsset('terms.js', `window.CP_TERMS = ${JSON.stringify(termsData)};\n`);
writeAsset('search.js', `window.CP_SEARCH = ${JSON.stringify(searchData)};\n`);
writeAsset('app.js', read(path.join(root, 'src', 'app.js')) + moduleJS + '\n' + tryPart('cite line', CITE_JS) + tryPart('figure actions', FIG_JS) + tryPart('rail toggle', RAIL_TOGGLE_JS));
// what the pages in pages/ add: the site's search without the app, and each page's own shared files
writeAsset('find.js', require('./find.js')(read(path.join(root, 'src', 'app.js')), preSrc, chainIds));
// (a page's sheet names its pictures from the page's folder; the sheet itself stands in assets/)
ownPages.forEach((p) => Object.keys(p.assets || {}).forEach((n) => writeAsset(n, /\.css$/.test(n) ? p.assets[n].replace(/url\((["']?)(?!data:|https?:|\/|\.\.\/|#)/g, (m, q) => `url(${q}../${p.slug}/`) : p.assets[n])));
fill('STYLESHEET', `<link rel="stylesheet" href="${assetURL['site.css']}">`);

/* ---------------- the pages ----------------
   One template, four kinds of page (28 Oct 2026; src/template.html marks the parts that differ):
   - the home page, dist/index.html: home and Export Controls, and no chapter's text;
   - The Chain's contents, dist/supply-chain/index.html: its title, the downloads, the standfirst and a row per chapter,
     under their own head (social.js contentsHead);
   - each chapter's own page, dist/<id>/index.html: The Chain with that chapter alone, under the chapter's own head
     (social.js chapterHead), so it is the full chapter at its own address, and the one page that carries its text;
   - the book, dist/book/index.html: The Chain's cover, contents and every chapter, which build/pdf.py prints. It is for
     print only: noindex, linked from nowhere;
   - the Glossary's page, dist/glossary/index.html (30 Oct 2026): the Glossary alone, with its rows and every entry's words
     in the HTML, under its own head (reference-pages.js glossaryHead). Until 30 Oct 2026 the Glossary was the home page's,
     and dist/glossary/ a static copy of it for search engines.
   Each page's preroute line says which page it is (src/preroute.js PAGE), and relink settles its links for where it sits.
   Until 28 Oct 2026 dist/index.html held every chapter and dist/<id>/ a static readable copy of it. */
const pre = require(path.join(root, 'src', 'preroute.js'));
const unmark = (h) => h.replace(/[ \t]*<!--\/?(head|home|intro|chain|book|cover|suppliers|glossary)-->\n?/g, '');
const cutOut = (h, mark) => h.replace(new RegExp(`[ \\t]*<!--${mark}-->[\\s\\S]*?<!--/${mark}-->\\n?`, 'g'), '');
// the page's scripts, in order, after the addresses of the two the app fetches when it needs them (src/app.js need())
const scriptTags = (names, up) => `<script>window.CP_ASSETS = ${JSON.stringify({ 'search.js': up + assetURL['search.js'], 'glossary.js': up + assetURL['glossary.js'] })};</script>\n`
  + names.map((n) => `<script src="${up}${assetURL[n]}"></script>`).join('\n');
/* Links, settled for the page they sit on (the same rules src/preroute.js away() applies at run time, and src/app.js addr()
   to the links the app writes): a fragment whose place is on this page stays; one whose place is elsewhere becomes that
   place's address (a chapter's anchor from the home page, <id>/#<anchor>; a view's route from a chapter's page, ../#/<view>);
   a relative path gains the way to the root (../media/, ../pdf/, ../<id>/). A chapter's link to its own page goes to its
   top in place. data-route, which kept a chapter link in the app while every chapter was on one page, stays only on the
   book. The scripts' and styles' own text is left alone. */
function relink(h, page) {
  const ids = new Set(), held = [];
  for (const m of h.matchAll(/\sid="([^"]+)"/g)) ids.add(m[1]);
  h = h.replace(/(<(script|style)\b[^>]*>)([\s\S]*?)(<\/\2>)/gi, (m, open, tag, body, close) => { held.push(body); return `${open}\u0000${held.length - 1}\u0000${close}`; });
  const fix = (v, routed) => {
    // a chip or a pair on AI Chips, by the data's ids (#/landscape?pick=nvidia-h20, as the chapters write it): its place on that page
    const pick = /^#\/landscape(?:\?pick=([a-z0-9-]+)(?:,([a-z0-9-]+))?)?$/.exec(v);
    if (pick) { const at = (id) => (landscape.find((c) => c.id === id) || {}).slug; return page.root + 'chips/' + (pick[2] ? `#${at(pick[1])}-and-${at(pick[2])}` : pick[1] ? '#all/' + at(pick[1]) : ''); }
    if (v.charAt(0) === '#') {
      let id = v.slice(1).replace(/&amp;/g, '&'); try { id = decodeURIComponent(id); } catch (e) { }
      if (v.length < 2 || ids.has(id)) return v;
      const to = pre.away(v.replace(/&amp;/g, '&'), '', page, chainIds);
      if (!to && page.kind === 'contents' && v.charAt(1) === '/') return page.root + pre.CONTENTS + '/'; // its own route (the Supply Chain tab): its own address
      if (!to && page.kind === pre.GLOSSARY && /^#\/glossary\b/.test(v)) return page.root + pre.GLOSSARY + '/'; // and the Glossary's (its tab, its name)
      if (!to && page.kind === pre.INTRO && /^#\/(intro|walk)$/.test(v)) return page.root + pre.INTRO + '/'; // and the Introduction's (its tab)
      if (!to && page.kind === pre.SUPPLIERS && v === '#/suppliers') return page.root + pre.SUPPLIERS + '/'; // and Suppliers' (its tab)
      return to ? esc(to) : v;
    }
    if (routed && page.chapter && v === page.chapter + '/') return '#' + page.chapter; // the chapter's own page: its top, in place
    if (!page.root || /^([a-z][a-z0-9+.-]*:|\/|\?|\.\.\/)/i.test(v)) return v;
    return page.root + v;
  };
  h = h.replace(/<[a-zA-Z][^>\u0000]*>/g, (tag) => {
    const routed = /\sdata-route="/.test(tag);
    let t = tag.replace(/(\s(?:href|src|data-src|data-src-phone|data-track|poster))="([^"]*)"/g, (m, a, v) => `${a}="${fix(v, routed)}"`);
    if (page.kind !== 'book') t = t.replace(/\sdata-route="[^"]*"/, '');
    return t;
  });
  return h.replace(/\u0000(\d+)\u0000/g, (m, i) => held[+i]);
}
// the chapters' passages (the shared data, above) and the China revenue panels; the Glossary's rows and its entries' words are in its page
writeAsset('glossary.js', `window.CP_GLOSSARY = ${JSON.stringify({ passages: passagesData, charts: exposureVizHTML })};\n`);
// the page from the template: the parts it does not hold cut, its own head, preroute line, chapters and scripts in
function makePage(kind, o) {
  let h = html;
  const put = (k, v) => { h = h.split(`{{${k}}}`).join(v); };
  if (kind !== 'home') h = cutOut(h, 'home');
  if (kind !== pre.INTRO) h = cutOut(h, 'intro'); // the Introduction's walk is its own page's alone (23 Nov 2026)
  if (kind !== pre.SUPPLIERS) h = cutOut(h, 'suppliers'); // and Suppliers its own page's (23 Nov 2026)
  if (kind === 'home' || kind === 'glossary' || kind === pre.INTRO || kind === pre.SUPPLIERS) h = cutOut(h, 'chain'); // the home page holds no part of The Chain: its contents have their own page
  if (kind !== 'glossary') h = cutOut(h, 'glossary'); // the Glossary is its own page's alone
  if (kind === 'chapter') h = cutOut(h, 'book');
  if (kind === 'contents') h = cutOut(h, 'cover'); // the cover is the book's
  if (o.head) h = h.replace(/<!--head-->[\s\S]*?<!--\/head-->/, () => o.head); // as a function: a head's "$6,400" is text
  h = unmark(h);
  // the page's kind on <html>, for the few styles that are one page's own (the home's drawing, the Introduction's stage)
  h = h.replace('<html lang="en">', () => `<html lang="en" data-page="${kind}">`);
  const page = { kind, chapter: o.chapter || '', root: o.root };
  put('PREROUTE', preBase.replace(PRE_PAGE, `var PAGE = ${JSON.stringify(page)};`).replace(/<\/script/gi, '<\\/script'));
  put('CHAIN_ONE', chainOne(o.ids));
  put('CHAPTERS', o.chapters); put('GEO_ARTICLE', ''); put('GL_ITEMS', o.items || '');
  put('SCRIPTS', scriptTags(o.scripts, o.root));
  // any placeholder no module filled is removed rather than shipped as braces
  h = h.replace(/\{\{[A-Z_]+\}\}/g, () => '');
  return { h, page };
}
// a page's "Updated" day: the footers and the printed title page say "Updated <build day>" until the page is dated, then the
// day its content last changed (page dates, above); and each cite line its chapter's own day, which goes in last, so that
// no page's hash or "Updated" rewrite ever sees a chapter's day
const citeDays = (h) => h.replace(/\{\{CITE_DAY:([a-z0-9-]+)\}\}/g, (m, id) => { const e = pageDates['/' + id + '/']; if (!e || !e.modified) warn(`cite line: chapter ${id} has no page date`); return dayStr((e && e.modified) || today); });
const writePage = (rel, h) => { fs.mkdirSync(path.dirname(path.join(root, 'dist', rel)), { recursive: true }); fs.writeFileSync(path.join(root, 'dist', rel), keepRanges(keepMarks(h))); };

// the contents page, /supply-chain/ (The Chain's title, standfirst and a row per chapter; until 28 Oct 2026 the home page's
// #/chain): dated by its text, headed by social.js
if (pre.CONTENTS !== 'supply-chain') warn(`preroute: src/preroute.js names the contents page ${pre.CONTENTS}/, but the build writes supply-chain/`);
{
  const { h, page } = makePage('contents', { root: '../', chapters: '', ids: [], scripts: ['kit.js', 'terms.js', 'app.js'], head: '<!--contents-head-->' });
  const x = h.split(`Updated ${builtStr}`).join(`Updated ${DAY_TOKEN}`);
  const dates = pageDate('/supply-chain/', x.slice(x.indexOf('<main'), x.indexOf('</main>')));
  const head = ctx.contentsHead ? ctx.contentsHead(dates) : '';
  if (!head) warn('contents page: social.js gave it no head');
  writePage('supply-chain/index.html', relink(citeDays(x.split(DAY_TOKEN).join(dayStr(dates.modified)).replace('<!--contents-head-->', () => head)), page));
}
// the Glossary's page, /glossary/ (the Glossary with its rows and every entry's words; until 30 Oct 2026 the home page's
// #/glossary): dated by its text, headed by reference-pages.js
if (pre.GLOSSARY !== 'glossary') warn(`preroute: src/preroute.js names the Glossary's page ${pre.GLOSSARY}/, but the build writes glossary/`);
let glossaryPageHTML = '';
{
  const { h, page } = makePage('glossary', { root: '../', chapters: '', ids: [], items: lookupListHTML, scripts: ['kit.js', 'data.js', 'entries.js', 'terms.js', 'app.js'], head: '<!--glossary-head-->' });
  const x = h.split(`Updated ${builtStr}`).join(`Updated ${DAY_TOKEN}`);
  const dates = pageDate('/glossary/', x.slice(x.indexOf('<main'), x.indexOf('</main>')));
  const head = ctx.glossaryHead ? ctx.glossaryHead(dates) : '';
  if (!head) warn('glossary page: reference-pages.js gave it no head');
  glossaryPageHTML = relink(citeDays(x.split(DAY_TOKEN).join(dayStr(dates.modified)).replace('<!--glossary-head-->', () => head)), page);
  writePage('glossary/index.html', glossaryPageHTML);
}
// the Introduction's page, /introduction/ (23 Nov 2026; until then the home page's walk, under its hero, at #/intro): the walk
// through the stages with their specimens, the flashcards and Other pages, dated by its text, headed by social.js. Its view is
// the walk, so the router, the stage and src/modules/walk.js serve it as they served the home's
if (pre.INTRO !== 'introduction') warn(`preroute: src/preroute.js names the Introduction's page ${pre.INTRO}/, but the build writes introduction/`);
let introPageHTML = '';
{
  const { h, page } = makePage(pre.INTRO, { root: '../', chapters: '', ids: [], scripts: ['kit.js', 'terms.js', 'app.js'], head: '<!--intro-head-->' });
  const x = h.split(`Updated ${builtStr}`).join(`Updated ${DAY_TOKEN}`);
  const dates = pageDate('/introduction/', x.slice(x.indexOf('<main'), x.indexOf('</main>')));
  const head = ctx.introHead ? ctx.introHead(dates) : '';
  if (!head) warn('introduction page: social.js gave it no head');
  introPageHTML = relink(citeDays(x.split(DAY_TOKEN).join(dayStr(dates.modified)).replace('<!--intro-head-->', () => head)), page);
  writePage('introduction/index.html', introPageHTML);
}
// Suppliers' page, /suppliers/ (23 Nov 2026; until then the home page's #/suppliers, with a static reference page at this address
// whose button opened it): the interactive page itself, the route map first under the title (owner: "when somebody clicks on
// supplier, the map to be the actual first thing which they see. It should not be optional"), with every firm in its HTML after
// the interactive parts, dated by its text, headed by reference-pages.js
if (pre.SUPPLIERS !== 'suppliers') warn(`preroute: src/preroute.js names Suppliers' page ${pre.SUPPLIERS}/, but the build writes suppliers/`);
let suppliersPageHTML = '';
{
  const { h, page } = makePage(pre.SUPPLIERS, { root: '../', chapters: '', ids: [], scripts: ['kit.js', 'data.js', 'terms.js', 'app.js'], head: '<!--suppliers-head-->' });
  const x = h.split(`Updated ${builtStr}`).join(`Updated ${DAY_TOKEN}`);
  const dates = pageDate('/suppliers/', x.slice(x.indexOf('<main'), x.indexOf('</main>')));
  const head = ctx.suppliersHead ? ctx.suppliersHead(dates) : '';
  if (!head) warn('suppliers page: reference-pages.js gave it no head');
  suppliersPageHTML = relink(citeDays(x.split(DAY_TOKEN).join(dayStr(dates.modified)).replace('<!--suppliers-head-->', () => head)), page);
  writePage('suppliers/index.html', suppliersPageHTML);
}
// the pages in pages/ (AI Chips, Suppliers): each written whole, in the frame pages/shell.js gives it, dated by its main part, with its
// downloads and pictures beside it. What an earlier build left in its folder goes
const ownSizes = [];
// (a page that pages/index.js no longer lists, or not yet, has no folder)
fs.readdirSync(path.join(root, 'pages'), { withFileTypes: true }).filter((e) => e.isDirectory() && !require('../pages/index.js').PAGES.includes(e.name)).forEach((e) => fs.rmSync(path.join(root, 'dist', e.name), { recursive: true, force: true }));
ownPages.forEach((p) => {
  const dir = path.join(root, 'dist', p.slug), kept = new Set(['index.html']);
  const f = require('../pages/shell.js')(ctx, p, assetURL), h = f.html(pageDate(`/${p.slug}/`, f.main));
  writePage(`${p.slug}/index.html`, h); ownSizes.push(`${p.slug} ${(Buffer.byteLength(h) / 1024).toFixed(0)} KB`);
  Object.keys(p.files || {}).forEach((n) => { fs.writeFileSync(path.join(dir, n), p.files[n]); kept.add(n); });
  Object.keys(p.pictures || {}).forEach((n) => { const to = path.join(dir, n); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(p.pictures[n], to); kept.add(n); });
  (function sweep(d) { fs.readdirSync(d, { withFileTypes: true }).forEach((e) => { const at = path.join(d, e.name); if (e.isDirectory()) { sweep(at); if (!fs.readdirSync(at).length) fs.rmdirSync(at); } else if (!kept.has(path.relative(dir, at))) fs.unlinkSync(at); }); })(dir);
  // every picture the page's HTML and its sheet name is there. A page and its pictures are brought in together (pages/importer.js)
  const named = [...h.matchAll(/\s(?:src|srcset)="([^"]+)"/g)].flatMap((m) => m[1].split(',').map((s) => s.trim().split(/\s+/)[0]))
    .concat(Object.keys(p.assets || {}).filter((n) => /\.css$/.test(n)).flatMap((n) => [...p.assets[n].matchAll(/url\(["']?([^"')]+)/g)].map((m) => m[1]))).filter((u) => /\.(webp|avif|png|jpg|svg)$/.test(u) && !/^(https?:|data:|\/)/.test(u));
  // and every gradient, filter or clip its sheet or its HTML names by url(#id) is in the page: a missing one leaves a shape with no fill
  const lost = [...new Set((h + Object.keys(p.assets || {}).filter((n) => /\.css$/.test(n)).map((n) => p.assets[n]).join('\n')).match(/url\(["']?#[\w-]+/g) || [])].map((u) => u.replace(/^.*#/, '')).filter((id) => !h.includes(` id="${id}"`));
  if (lost.length) { warn(`/${p.slug}/ names what it does not define: ${lost.join(', ')}`); fatal.push(`/${p.slug}/ is missing url(#${lost[0]})`); }
  const gone = [...new Set(named)].filter((u) => !fs.existsSync(path.join(dir, u))); if (gone.length) { warn(`/${p.slug}/ names ${gone.length} picture(s) that did not come with it: ${gone.slice(0, 4).join(', ')}`); fatal.push(`/${p.slug}/ is missing pictures`); }
});
// the home page: dated by its text and DATA, the data its views draw from
let homeHTML;
{
  const { h, page } = makePage('home', { root: '', chapters: '', ids: [], scripts: ['kit.js', 'data.js', 'terms.js', 'app.js'] });
  let x = h.split(`Updated ${builtStr}`).join(`Updated ${DAY_TOKEN}`);
  const homeDates = pageDate('/', x + JSON.stringify(homeData));
  x = x.split(LATEST_NEXT).join(latestRows.next); // the board's next date, after the hash (above)
  // a view with a page of its own (build/modules/reference-pages.js, which runs first) gives its footer that page's day, so
  // #/controls and /export-controls/ say the same "Updated" day for the same data (28 Oct 2026; the views all said the home
  // page's); the rest say the home page's
  const VIEW_PAGE = { controls: '/export-controls/' };
  const homeDay = dayStr(homeDates.modified);
  x = x.split(/(?=<section class="view\b)/).map((part) => {
    const v = (/^<section class="view\b[^"]*" data-view="([a-z-]+)"/.exec(part) || [])[1], e = v && VIEW_PAGE[v] ? pageDates[VIEW_PAGE[v]] : null;
    return e && e.modified ? part.split(DAY_TOKEN).join(dayStr(e.modified)) : part;
  }).join('');
  homeHTML = relink(citeDays(x.split(DAY_TOKEN).join(homeDay)), page);
  writePage('index.html', homeHTML);
}
// each chapter's page: dated by its article (the chapter's own text, figures and sources, as the readable page was), headed
// by social.js, and carrying, for print, the annotated still of a drawing with numbered parts (src/modules/print.js)
for (const ch of all) {
  const art = articleOf.get(ch.id);
  if (!art || !ctx.chapterHead) { warn(`chapter page ${ch.id}: no article or no head, so it has no page`); continue; }
  const dates = pageDate('/' + ch.id + '/', art, ch.file);
  const { h, page } = makePage('chapter', { root: '../', chapter: ch.id, chapters: art, ids: [ch.id], head: ctx.chapterHead(ch, dates), scripts: ['kit.js', 'terms.js', 'app.js'] });
  writePage(ch.id + '/index.html', relink(citeDays(h.split(`Updated ${builtStr}`).join(`Updated ${dayStr(dates.modified)}`)), page));
}
// the book: every chapter, for print only, dated by the latest of the home page and its chapters
{
  const last = ['/'].concat(all.map((c) => '/' + c.id + '/')).map((k) => (pageDates[k] || {}).modified || today).sort().pop();
  const head = `<title>How AI chips are made · Chip Supply Chain</title>\n<meta name="robots" content="noindex">\n<link rel="canonical" href="${SITE.url}">`;
  const { h, page } = makePage('book', { root: '../', chapters: all.map((c) => articleOf.get(c.id)).filter(Boolean).join('\n'), ids: chainIds, head, scripts: ['kit.js', 'terms.js', 'app.js'] });
  writePage('book/index.html', relink(citeDays(h.split(`Updated ${builtStr}`).join(`Updated ${dayStr(last)}`)), page));
}

// the route before boot: an address that names an id in one view must not show another view while the page loads (checked
// over the home page's views and the book's chapters, which between them hold every view and every chapter)
{
  const full = unmark(html).split('{{CHAPTERS}}').join(all.map((c) => articleOf.get(c.id)).filter(Boolean).join('\n'));
  const main = full.slice(full.indexOf('<main'), full.indexOf('</main>'));
  const cuts = [...main.matchAll(/<section class="view\b[^"]*" data-view="([a-z]+)"/g)], wrong = [], strays = [];
  cuts.forEach((c, i) => {
    const part = main.slice(c.index, i + 1 < cuts.length ? cuts[i + 1].index : main.length);
    for (const m of part.matchAll(/\sid="([^"']+)"/g)) { const got = pre.route('#' + m[1]).view; if (got !== c[1]) wrong.push(`#${m[1]} (in ${c[1]}, opens ${got})`); }
    // on The Chain, each id must name its own chapter (an id outside the chapters, as the contents', may name none; it then
    // waits for its element, as an unknown id does)
    if (c[1] !== 'stack') return;
    const arts = [...part.matchAll(/<article class="chapter[^"]*" id="([^"]+)"/g)];
    for (const m of part.matchAll(/\sid="([^"']+)"/g)) {
      const home = arts.filter((a) => a.index <= m.index).pop(), end = home ? part.indexOf('</article>', home.index) : -1;
      const want = home && m.index < end ? home[1] : '', got = pre.chapterOf(m[1], chainIds);
      if (got !== want) strays.push(`#${m[1]} (in ${want || 'the contents'}, shows ${got || 'none'})`);
    }
  });
  if (cuts.length < 6) warn(`preroute: found ${cuts.length} views on the page, expected 6`);
  if (wrong.length) warn(`preroute: ${wrong.length} ids would show the wrong view while the page loads, so add their prefix to OWN in src/preroute.js: ${wrong.slice(0, 8).join(', ')}`);
  if (strays.length) warn(`preroute: ${strays.length} ids in The Chain would show the wrong chapter while the page loads, so start them with their chapter's id (src/preroute.js chapterOf): ${strays.slice(0, 8).join(', ')}`);
}
if (SITE.cname) fs.writeFileSync(path.join(root, 'dist', 'CNAME'), SITE.cname + '\n'); else if (fs.existsSync(path.join(root, 'dist', 'CNAME'))) fs.unlinkSync(path.join(root, 'dist', 'CNAME'));
// for search engines: everything may be crawled, and the sitemap lists the HTML pages that carry their own content
// (the site itself, the Introduction's page, each chapter's page, the two reference pages that reference-pages.js writes and
// Suppliers' and the Glossary's pages, which it heads and lists (ctx.referencePages); the summary, which forwards to the Introduction, the
// other view share pages only forward to the site, and the book is for print, so they are left out). The PDFs are still dated
// here, by their bytes. Each with the day its content last changed (page dates, above): a chapter's page hashes its article,
// a PDF its bytes
const chapterPages = (ctx.chapterPages || []).map((id) => '/' + id + '/'); // social.js lists the chapters that have a page
if (chapterPages.length !== all.length) warn(`sitemap: ${all.length - chapterPages.length} of ${all.length} chapters have no page`);
const pdfName = 'pdf/how-ai-chips-are-made.pdf', pdfFile = path.join(root, 'dist', pdfName);
if (fs.existsSync(pdfFile)) pageDate('/' + pdfName, fs.readFileSync(pdfFile)); else warn(`sitemap: dist/${pdfName} is missing`);
const summaryPdf = 'pdf/summary.pdf', summaryPdfFile = path.join(root, 'dist', summaryPdf);
if (fs.existsSync(summaryPdfFile)) pageDate('/' + summaryPdf, fs.readFileSync(summaryPdfFile));
// the two PDFs' first addresses (until 26 Oct 2026) keep working for links already shared: each is a copy of the renamed
// file, so search engines take the two as one document. A chapter merged away
// (build/retired-chapters.js) keeps its PDF address the same way, as a copy of the merged chapter's PDF
const OLD_PDFS = { 'chip-supply-chain-the-chain.pdf': pdfFile, 'chip-supply-chain-summary.pdf': summaryPdfFile };
Object.entries(RETIRED.chapters || {}).forEach(([old, e]) => { OLD_PDFS[`pdf/${old}.pdf`] = path.join(root, 'dist', 'pdf', e.to + '.pdf'); });
Object.entries(OLD_PDFS).forEach(([old, now]) => { if (fs.existsSync(now)) fs.copyFileSync(now, path.join(root, 'dist', old)); });
// each chapter's own PDF that has been printed (chapterPDF, above), dated by its bytes as the chain's is
const chapterPdfs = all.filter((c) => chapterPDF(c.id)).map((c) => { const p = chapterPDF(c.id); pageDate('/' + p.href, p.bytes); return '/' + p.href; });
if (chapterPdfs.length < all.length) warn(`chapter PDFs: ${all.length - chapterPdfs.length} of ${all.length} are not in dist/pdf/ yet (python3 build/chapter_pdfs.py), so their cite lines carry no PDF link: ${all.filter((c) => !chapterPDF(c.id)).map((c) => c.id).join(', ')}`);
const lastmod = (key) => (pageDates[key] || {}).modified || today;
// nothing is disallowed (23 Dec 2026): a blocked address can still be listed, without its text, because the crawler never
// sees its noindex. The book (dist/book/) carries noindex, and the old PDF addresses are exact copies of the new ones
fs.writeFileSync(path.join(root, 'dist', 'robots.txt'), `User-agent: *\nAllow: /\n\nSitemap: ${SITE.url}sitemap.xml\n`);
fs.writeFileSync(path.join(root, 'dist', 'sitemap.xml'), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
  // HTML pages only (the owner, 21 Oct 2026): the PDFs stay on the site and are linked from their pages, but are not listed
  ['/', '/introduction/', '/supply-chain/', ...chapterPages, ...(ctx.referencePages || [])].map((k) => `  <url><loc>${SITE.url}${k.slice(1)}</loc><lastmod>${lastmod(k)}</lastmod></url>`).join('\n') + `\n</urlset>\n`);
// keep the dates of the pages this build wrote (a retired page drops out); the file is rewritten only when a date or hash moved
{
  const kept = {};
  Object.keys(pageDates).sort().forEach((k) => { const e = pageDates[k]; if (e.seen) kept[k] = { published: e.published, modified: e.modified, content: e.content }; });
  const text = JSON.stringify(kept, null, 2) + '\n';
  if (read(datesFile) !== text && !fatal.length) fs.writeFileSync(datesFile, text); // (a build that failed wrote only some pages: the others would lose the day they first appeared)
}
// the datasets are served next to the page so the method notes' links resolve and researchers can fetch them directly
fs.mkdirSync(path.join(root, 'dist', 'data'), { recursive: true });
const dataFiles = fs.readdirSync(path.join(root, 'data')).filter((f) => /\.(json|md)$/.test(f));
fs.readdirSync(path.join(root, 'dist', 'data')).forEach((f) => { if (!dataFiles.includes(f)) fs.unlinkSync(path.join(root, 'dist', 'data', f)); }); // a retired dataset must not linger in the published folder
dataFiles.forEach((f) => { // the notes are published without the keepers' {{checked:...}} markers
  if (/\.md$/.test(f)) fs.writeFileSync(path.join(root, 'dist', 'data', f), unmarked(read(path.join(root, 'data', f))));
  else fs.copyFileSync(path.join(root, 'data', f), path.join(root, 'dist', 'data', f));
});
// and a shared file this build did not write (renamed or retired) leaves dist/assets/
fs.readdirSync(ASSET_DIR).forEach((f) => { if (!assetURL[f]) fs.unlinkSync(path.join(ASSET_DIR, f)); });
const tierTotal = tierCounts([].concat(...all.map((c) => c.cites)));
// sentences that look forward to a period that has ended by the build date (build/forward-dates.js): listed under their own
// heading at the foot of the report, with file and line. Warnings only: they never stop the build
let forwardLines = [];
try { const FD = require('./forward-dates.js'); forwardLines = FD.report(FD(root, today), today); } catch (e) { warn(`forward dates: the check did not run: ${e.message}`); }
const report = [`built ${new Date().toISOString()}`, `source tiers: A ${tierTotal.A} · B ${tierTotal.B} · disallowed ${tierTotal.C + tierTotal.D} · unclassified ${tierTotal['?']}`, `chapters: ${chapters.length}${geo ? ' + geopolitics' : ''}`, `words: ${totalWords}`, `sources: ${all.reduce((a, c) => a + c.cites.length, 0)}`,
  `landscape: ${landscape.length} chips · suppliers: ${suppliers.length} · timeline: ${timeline.length} · matrix: ${matrix.length} · glossary: ${glossary.length} · controls: ${controls.length} · exposure: ${exposure.length}`, `specimens: ${[...specNames].join(', ')}`,
  `size: home ${(homeHTML.length / 1024).toFixed(0)} KB · introduction ${(Buffer.byteLength(introPageHTML) / 1024).toFixed(0)} KB · suppliers ${(Buffer.byteLength(suppliersPageHTML) / 1024).toFixed(0)} KB · glossary ${(Buffer.byteLength(glossaryPageHTML) / 1024).toFixed(0)} KB${ownSizes.map((x) => ' · ' + x).join('')}`, ...all.map((c) => { const tc = tierCounts(c.cites); return `  ${pad(c.number)} ${c.id}: ${c.words} words, ${c.cites.length} sources (D ${tc.D}, ? ${tc['?']}), ${(c.meta.figures || []).length} figures`; }), ...warnings.map((w) => 'WARN ' + w), ...forwardLines].join('\n');
fs.writeFileSync(path.join(root, 'dist', 'build-report.txt'), report);
console.log(report);
if (fatal.length) { console.error(`build failed: ${fatal.length} problem${fatal.length === 1 ? '' : 's'}; dist/ is incomplete, do not deploy it`); fatal.forEach((p) => console.error('  ' + p)); process.exit(1); }
