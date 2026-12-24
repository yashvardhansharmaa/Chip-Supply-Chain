#!/usr/bin/env node
/* CONTENT CHECKS, run by build/build.js before it writes anything (and on their own: node build/validate.js).
   Each problem is one plain line naming the file and the field. Any problem stops the build with exit code 1, so a broken
   weekly edit never reaches dist/ or the deploy. What counts as a problem:
   - a data file (data/*.json) that is empty, cut off or not valid JSON, or one of the site's datasets in the wrong shape;
   - a chapter whose front matter is missing or not valid JSON, or that lacks number, title, oneLiner or plain;
   - a stage (every chapter but the two that look across the chain, build/stages.js) with no card, a card.concentration other than Extreme, High, Moderate or
     Low, or a card.substitutability.band other than Very hard, Hard, Moderate or Easy;
   - reader-facing text that uses a concentration band as a rating ("rated Extreme", "High concentration", "concentration
     band"): readers see one rating word since 22 Nov 2026, "chokepoint" for a stage in the Extreme band, and nothing for the
     others. The bands stay the method, in card.concentration. Checked in the chapters (front matter and body), the Glossary,
     the flashcards and the section headings;
   - "chokepoint" in a name that covers every stage ("chokepoint card", "chokepoint level"), in the same files: since 23 Nov
     2026 the word names only the chokepoint stages (the stage card, the suppliers' "Market position"); and a stage's
     section "The chokepoint" in a stage that is not a chokepoint, or "The narrowest step" in one that is;
   - a {{...}} marker in a chapter's body that is not a {{figure:<id>}} line naming one of the chapter's figures, or a
     {{checked:YYYY-MM-DD}} marker at the end of a paragraph (build/forward-dates.js);
   - a figure with no data: a bars, stack or timeline figure with no rows, an animation with no rendered steps in media/, a
     picture with no drawing or no files (build/machine-parts.js), or a figure of a type the build cannot draw; and a row of
     "machineParts" that names no heading of the chapter or no drawing;
   - a chapter's link to a place on the data pages that does not exist (30 Nov 2026, the links in the sentence): a rule's
     entry on the Export Controls timeline, [..](#/controls/<entry id>), a firm's China revenue chart, [..](china/#ex-<firm>),
     or a chip's card, [..](#/landscape?pick=<chip id>), in the body or the front matter (a figure's note).
   The allowed words match BANDS and SUBS in build/build.js; change both together.
   One more check only warns and never stops a build: sentences that look forward to a period that has ended ("due in the
   fourth quarter of 2026" once 2026 is over), build/forward-dates.js. Run from the command line, this file prints that
   list above its last line; --today YYYY-MM-DD sets the build date for it. */
'use strict';
const fs = require('fs');
const path = require('path');
const STAGES = require('./stages.js');

const BANDS = ['Extreme', 'High', 'Moderate', 'Low'];
const SUB_BANDS = ['Very hard', 'Hard', 'Moderate', 'Easy'];
// a band used as a rating in reader-facing text (22 Nov 2026: the reader sees "chokepoint" for the Extreme band and no word for
// the others); "High NA", "high bandwidth" and the like never match
const BAND_AS_RATING = /\b(?:rated|rates|rating|rate)\s+(?:as\s+)?(?:Extreme|High|Moderate|Low)\b|\b(?:Extreme|High|Moderate|Low)\s+concentration\b|\bconcentration\s+bands?\b|\b(?:Extreme|High)\s+(?:band|stages?)\b|\bfour-bar\b/i;
function bandWords(text, at, problems) {
  String(text).split('\n').forEach((line, i) => {
    const m = BAND_AS_RATING.exec(line);
    if (m) problems.push(`${at(i)}: "${m[0]}" uses a concentration band as a rating; readers see "chokepoint" for the Extreme band and no rating word for the others`);
  });
}
// "chokepoint" as the name of something every stage or firm has (23 Nov 2026: the owner keeps the word for the chokepoint stages)
const CHOKE_AS_NAME = /\bchokepoint\s+(?:cards?|levels?|towns?)\b/i;
function chokeNames(text, at, problems) {
  String(text).split('\n').forEach((line, i) => {
    const m = CHOKE_AS_NAME.exec(line);
    if (m) problems.push(`${at(i)}: "${m[0]}" names something every stage has; "chokepoint" names only the chokepoint stages (the stage card, "Market position")`);
  });
}
const FIGURE_TYPES = ['picture', 'bars', 'stack', 'columns', 'change', 'timeline', 'animation', 'within', 'explore', 'statement', 'scale-rows']; // picture: build/machine-parts.js, none since 24 Dec 2026; scale-rows: 15.8, 14 Dec 2026; statement: chapter 15, 5 Dec 2026; columns and change: revision 5, 28 Oct 2026; within: 15.3, 29 Oct 2026; explore: 10.3 and 04.2, 21 Nov 2026
// the datasets the site cannot do without, and the shape each must have; every other data/*.json must still parse
const DATASETS = {
  'bibliography.json': { kind: 'object', what: 'source titles' },
  'suppliers.json': { kind: 'array', what: 'suppliers', needs: ['name', 'country', 'category'] },
  'landscape.json': { kind: 'array', what: 'chips', needs: ['id', 'name'] },
  'exposure.json': { kind: 'array', what: 'China revenue rows', needs: ['firm'] },
  'control-flows.json': { kind: 'object', what: 'export-control flows', list: 'flows' },
  'export-controls-timeline.json': { kind: 'array', what: 'timeline entries', needs: ['id', 'date'] },
  'glossary.json': { kind: 'array', what: 'glossary entries', needs: ['term', 'plain'] },
  'flashcards.json': { kind: 'object', what: 'flashcard decks' },
  'fx-rates.json': { kind: 'object', what: 'exchange rates' },
  'source-tiers.json': { kind: 'object', what: 'source tiers' },
};

const list = (words) => words.slice(0, -1).join(', ') + ' or ' + words[words.length - 1];
const show = (v) => (v === undefined ? 'missing' : JSON.stringify(v));

// "Unexpected token } in JSON at position 5120" also says where: line and column
function jsonError(text, e) {
  const m = /position (\d+)/.exec(e.message);
  if (!m) return e.message;
  const before = text.slice(0, +m[1]), line = before.split('\n').length, col = +m[1] - before.lastIndexOf('\n');
  return `${e.message.replace(/\s*\(line \d+ column \d+\)$/, '')} (line ${line}, column ${col})`;
}

// returns the parsed value, or undefined after recording the problem
function parseFile(file, rel, problems) {
  if (!fs.existsSync(file)) { problems.push(`${rel}: the file is missing`); return undefined; }
  const text = fs.readFileSync(file, 'utf8');
  if (!text.trim()) { problems.push(`${rel}: the file is empty`); return undefined; }
  try { return JSON.parse(text); } catch (e) { problems.push(`${rel}: not valid JSON, the file may be cut off or have a typo: ${jsonError(text, e)}`); return undefined; }
}

function checkData(root, problems) {
  const dir = path.join(root, 'data');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => f.endsWith('.json')) : [];
  for (const f of new Set(files.concat(Object.keys(DATASETS)))) {
    const rel = `data/${f}`, spec = DATASETS[f];
    const v = parseFile(path.join(dir, f), rel, problems);
    if (v === undefined || !spec) continue;
    const isArr = Array.isArray(v), isObj = v && typeof v === 'object' && !isArr;
    if (spec.kind === 'array' && !isArr) { problems.push(`${rel}: should be a list of ${spec.what}, found ${isObj ? 'an object' : typeof v}`); continue; }
    if (spec.kind === 'object' && !isObj) { problems.push(`${rel}: should be an object of ${spec.what}, found ${isArr ? 'a list' : typeof v}`); continue; }
    const rows = spec.list ? v[spec.list] : v;
    if (spec.list && !Array.isArray(rows)) { problems.push(`${rel}: "${spec.list}" should be a list of ${spec.what}`); continue; }
    if ((Array.isArray(rows) ? rows.length : Object.keys(rows).length) === 0) { problems.push(`${rel}: holds no ${spec.what}`); continue; }
    (spec.needs || []).forEach((k) => rows.forEach((r, i) => {
      if (!r || typeof r !== 'object' || r[k] == null || r[k] === '') problems.push(`${rel}: entry ${i + 1}${r && (r.name || r.term || r.id || r.firm) ? ` (${r.name || r.term || r.id || r.firm})` : ''} has no "${k}"`);
    }));
  }
  // a supplier's customers: every name carries its own source (the owner, 21 Dec 2026: the unsourced lists came off the site)
  const sup = fs.existsSync(path.join(dir, 'suppliers.json')) ? safeParse(path.join(dir, 'suppliers.json')) : null;
  if (Array.isArray(sup)) sup.forEach((r) => (r && r.customers || []).forEach((c) => {
    if (!c || typeof c !== 'object' || !c.name || !/^https:\/\//.test(c.source || '')) problems.push(`data/suppliers.json: ${r.name} lists the customer ${show(c && c.name || c)} with no source`);
  }));
  // the bibliography maps each cited url to its title; a value that is not an entry means the file was mangled
  const bib = DATASETS['bibliography.json'] && fs.existsSync(path.join(dir, 'bibliography.json')) ? safeParse(path.join(dir, 'bibliography.json')) : null;
  if (bib && typeof bib === 'object' && !Array.isArray(bib)) {
    Object.keys(bib).forEach((u) => { const b = bib[u]; if (!b || typeof b !== 'object' || !b.title) problems.push(`data/bibliography.json: the entry for ${u} has no "title"`); });
  }
  // the reader-facing data: no concentration band as a rating
  ['glossary.json', 'flashcards.json', 'section-headings.json'].forEach((f) => {
    const file = path.join(dir, f);
    if (fs.existsSync(file)) { const t = fs.readFileSync(file, 'utf8'); bandWords(t, (i) => `data/${f} line ${i + 1}`, problems); chokeNames(t, (i) => `data/${f} line ${i + 1}`, problems); }
  });
  const gl = safeParse(path.join(dir, 'glossary.json'));
  if (Array.isArray(gl)) {
    const seen = new Set();
    gl.forEach((g) => { const t = String((g && g.term) || '').toLowerCase(); if (t && seen.has(t)) problems.push(`data/glossary.json: the term "${g.term}" appears twice`); seen.add(t); });
  }
}
function safeParse(file) { try { return JSON.parse(fs.readFileSync(file, 'utf8')); } catch (e) { return null; } }

// the places on the data pages a chapter's sentence may link to: the timeline's entries, the firms with a China revenue
// chart (on the China page, named as build/exposure.js names them) and the chips with a card
function dataPlaces(root) {
  const J = (f) => safeParse(path.join(root, 'data', f));
  const tl = J('export-controls-timeline.json'), ex = J('exposure.json'), chips = J('landscape.json');
  const firm = require('./exposure.js').slug;
  return {
    controls: new Set((Array.isArray(tl) ? tl : (tl && tl.events) || []).map((e) => e && e.id).filter(Boolean)),
    exposure: new Set((Array.isArray(ex) ? ex : []).filter((r) => r && r.firm && r.chinaShare != null && r.fyEnd).map((r) => firm(r.firm))),
    landscape: new Set((Array.isArray(chips) ? chips : []).map((c) => c && c.id).filter(Boolean)),
  };
}
const VIEW_LINK = /\]\(#\/([a-z-]+)(?:\/([^)\s?]*))?(?:\?([^)\s]*))?\)/g;
function dataLinks(src, rel, places, problems) {
  src.split('\n').forEach((line, i) => {
    for (const m of line.matchAll(VIEW_LINK)) {
      const at = `${rel} line ${i + 1}`, view = m[1], id = m[2], q = m[3] || '';
      if (view === 'controls' && id && !places.controls.has(id)) problems.push(`${at}: the link to #/controls/${id} names no entry in data/export-controls-timeline.json`);
      if (view === 'exposure') problems.push(`${at}: the China revenue charts are on the China page; link to china/#ex-${id || '<firm>'}, not #/exposure${id ? '/' + id : ''}`);
      if (view === 'landscape') {
        const pick = /(?:^|&)pick=([^&]*)/.exec(q);
        (pick ? pick[1].split(',') : []).forEach((c) => { if (!places.landscape.has(c)) problems.push(`${at}: the link to #/landscape?pick=${c} names no chip in data/landscape.json`); });
      }
    }
    for (const m of line.matchAll(/\]\(china\/#ex-([^)\s]*)\)/g)) if (!places.exposure.has(m[1])) problems.push(`${rel} line ${i + 1}: the link to china/#ex-${m[1]} names no firm with a China revenue chart (data/exposure.json)`);
  });
}

function checkChapters(root, problems) {
  const places = dataPlaces(root);
  const dir = path.join(root, 'content');
  const files = fs.existsSync(dir) ? fs.readdirSync(dir).filter((f) => /^\d\d-.*\.md$/.test(f)).sort() : [];
  if (!files.length) { problems.push('content/: no chapters found (files named like 04-lithography.md)'); return; }
  const numbers = {}, ids = {};
  for (const f of files) {
    const rel = `content/${f}`;
    const src = fs.readFileSync(path.join(dir, f), 'utf8');
    const m = src.match(/^---json\s*\n([\s\S]*?)\n---\s*\n?/);
    if (!m) { problems.push(`${rel}: no front matter; the file must start with a ---json block`); continue; }
    let meta;
    try { meta = JSON.parse(m[1]); } catch (e) { problems.push(`${rel}: the front matter is not valid JSON: ${jsonError(m[1], e)}`); continue; }
    if (!meta || typeof meta !== 'object' || Array.isArray(meta)) { problems.push(`${rel}: the front matter should be one JSON object`); continue; }
    const id = meta.id || f.replace(/^\d\d-/, '').replace(/\.md$/, '');
    // the fields every chapter needs
    if (!Number.isInteger(meta.number) || meta.number < 1) problems.push(`${rel}: "number" is ${show(meta.number)}; it must be a whole number, 1 or more`);
    else (numbers[meta.number] = numbers[meta.number] || []).push(f);
    (ids[id] = ids[id] || []).push(f);
    ['title', 'oneLiner', 'plain'].forEach((k) => { if (typeof meta[k] !== 'string' || !meta[k].trim()) problems.push(`${rel}: "${k}" is ${meta[k] === undefined ? 'missing' : 'empty'}`); });
    // the stages carry a stage card (build/stages.js: every chapter but the economics chapter and the geopolitics essay)
    if (STAGES.isStage({ id, number: meta.number })) {
      const c = meta.card;
      if (!c || typeof c !== 'object') problems.push(`${rel}: "card" is missing; every chapter but the economics chapter and the essay is a stage and needs a stage card`);
      else {
        if (!BANDS.includes(c.concentration)) problems.push(`${rel}: card.concentration is ${show(c.concentration)}; it must be ${list(BANDS)}`);
        const band = c.substitutability && c.substitutability.band;
        if (!SUB_BANDS.includes(band)) problems.push(`${rel}: card.substitutability.band is ${show(band)}; it must be ${list(SUB_BANDS)}`);
        // the section on the stage's narrowest point is "The chokepoint" in a chokepoint (the Extreme band) and "The narrowest
        // step" in any other stage (23 Nov 2026); build/retired-chapters.js forwards a renamed section's old address
        const choke = c.concentration === 'Extreme', secs = src.match(/^## (The chokepoint|The narrowest step)\s*$/gm) || [];
        secs.forEach((h) => {
          if (choke && /narrowest/.test(h)) problems.push(`${rel}: the stage is a chokepoint, so its section "${h.slice(3).trim()}" should be "The chokepoint" (and its old address forwarded in build/retired-chapters.js)`);
          if (!choke && /chokepoint/.test(h)) problems.push(`${rel}: the stage is not a chokepoint, so its section "The chokepoint" should be "The narrowest step" (and its old address forwarded in build/retired-chapters.js)`);
        });
      }
    }
    // the chapter's own words, front matter and body, never use a band as a rating (card.concentration itself is the method)
    bandWords(src, (i) => `${rel} line ${i + 1}`, problems);
    chokeNames(src, (i) => `${rel} line ${i + 1}`, problems);
    dataLinks(src, rel, places, problems);
    // figures: every marker names a figure, and every figure has something to draw
    const figures = Array.isArray(meta.figures) ? meta.figures : [];
    if (meta.figures !== undefined && !Array.isArray(meta.figures)) problems.push(`${rel}: "figures" should be a list`);
    const figIds = new Set(figures.map((x) => x && x.id));
    const body = src.slice(m[0].length);
    require('./machine-parts.js').problems(meta.machineParts, [...body.matchAll(/^###\s+(.+?)\s*$/gm)].map((x) => x[1])).forEach((p) => problems.push(`${rel}: ${p}`));
    body.split('\n').forEach((line, i) => {
      const at = `${rel} line ${src.slice(0, m[0].length).split('\n').length + i}`;
      for (const mk of line.matchAll(/\{\{([^}]*)\}\}/g)) {
        if (/^checked:\d{4}-\d\d-\d\d$/.test(mk[1])) { // a paragraph's forward dates, checked on that day (build/forward-dates.js)
          if (line.trim() === mk[0]) problems.push(`${at}: ${mk[0]} stands alone; put it at the end of the paragraph it checks`);
          continue;
        }
        const fm = /^\s*figure:\s*([\w-]+)\s*$/.exec(mk[1]);
        if (!fm) problems.push(`${at}: ${mk[0]} is not a figure marker; write {{figure:<id>}} on a line of its own`);
        else if (line.trim() !== mk[0]) problems.push(`${at}: ${mk[0]} must sit on a line of its own, or the figure is not drawn`);
        else if (!figIds.has(fm[1])) problems.push(`${at}: ${mk[0]} names no figure; "figures" in the front matter has ${figures.length ? figures.map((x) => x && x.id).join(', ') : 'none'}`);
      }
    });
    figures.forEach((fig, i) => {
      const name = `figure ${fig && fig.id ? `"${fig.id}"` : i + 1}`;
      if (!fig || typeof fig !== 'object') { problems.push(`${rel}: ${name} is not an object`); return; }
      if (!fig.id) problems.push(`${rel}: ${name} has no "id"`);
      if (!FIGURE_TYPES.includes(fig.type)) { problems.push(`${rel}: ${name} has type ${show(fig.type)}; it must be ${list(FIGURE_TYPES)}`); return; }
      if (fig.type === 'animation' && fig.live) {
        // a live explainer (29 Oct 2026): drawn in the page by src/modules/live-<live>.js, its steps and captions here
        if (!fs.existsSync(path.join(root, 'src', 'modules', `live-${fig.live}.js`))) problems.push(`${rel}: ${name} is live, but src/modules/live-${fig.live}.js does not exist`);
        if (!(Array.isArray(fig.steps) && fig.steps.length && fig.steps.every((st) => st && st.k && st.cap))) problems.push(`${rel}: ${name} is live and needs "steps", each with "k" and "cap"`);
        return;
      }
      if (fig.type === 'explore') {
        // an explorable (21 Nov 2026): drawn in the page by src/modules/live-<live>.js from its steps, each with its sentence and
        // source (build/explore.js, whose own list of problems this is)
        if (fig.live && !fs.existsSync(path.join(root, 'src', 'modules', `live-${fig.live}.js`))) problems.push(`${rel}: ${name} is an explorable, but src/modules/live-${fig.live}.js does not exist`);
        require('./explore.js')((x) => String(x), (x) => String(x)).problems(fig).forEach((p) => problems.push(`${rel}: ${name}: ${p}`));
        return;
      }
      if (fig.type === 'animation') {
        if (!fig.src) { problems.push(`${rel}: ${name} is an animation with no "src"`); return; }
        const mediaRel = `media/${fig.src}.json`, meta2 = parseFile(path.join(root, mediaRel), mediaRel, problems);
        if (meta2 !== undefined && !(meta2 && Array.isArray(meta2.steps) && meta2.steps.length)) problems.push(`${mediaRel}: has no "steps", so ${rel} ${name} has nothing to show (run python3 build/animate.py ${fig.src})`);
        return;
      }
      if (fig.type === 'picture') { // a rendered picture, drawn by build/machine-parts.js from its files in media/
        const MP = require('./machine-parts.js');
        if (!MP.has(fig.id)) problems.push(`${rel}: ${name} is a picture, but build/machine-parts.js has no drawing of that name`);
        else ['light', 'dark'].forEach((t) => { if (!fs.existsSync(path.join(root, 'media', `${MP.file(fig.id)}-${t}.webp`))) problems.push(`${rel}: ${name} is a picture, but media/${MP.file(fig.id)}-${t}.webp does not exist`); });
        return;
      }
      const rows = Array.isArray(fig.data) ? fig.data.filter((d) => Array.isArray(d) && d.length >= 2) : [];
      if (!rows.length) problems.push(`${rel}: ${name} has no data; "data" needs rows like ["label", value]`);
      else if (rows.length < fig.data.length) problems.push(`${rel}: ${name} has ${fig.data.length - rows.length} row(s) in "data" that are not ["label", value]`);
      // a figure's mark and range name its rows; a change figure takes its rows in pairs (figure() in build/build.js)
      const labels = new Set(rows.map((d) => String(d[0])));
      if (fig.range) ['low', 'high', 'ref'].forEach((k) => { if (fig.range[k] != null && !labels.has(String(fig.range[k]))) problems.push(`${rel}: ${name}'s range ${k} "${fig.range[k]}" names no row`); });
      // two series side by side (the pairs mode of columns, 1 Dec 2026, isPairs in build/build.js): "series" names two, each row
      // gives a number for each, the mark is [row, series], "labels" names rows and "axis" lists positive values
      const pairs = fig.type === 'columns' && fig.series != null;
      if (pairs) {
        const S = Array.isArray(fig.series) ? fig.series.map(String) : [];
        if (!(S.length === 2 && S.every((s) => s.trim()))) problems.push(`${rel}: ${name}'s "series" must name two series`);
        rows.forEach((d) => { if (!(typeof d[1] === 'number' && typeof d[2] === 'number')) problems.push(`${rel}: ${name} row "${d[0]}" needs a number for each series, ["label", number, number]`); });
        if (fig.mark != null && !(Array.isArray(fig.mark) && fig.mark.length === 2 && labels.has(String(fig.mark[0])) && S.includes(String(fig.mark[1])))) problems.push(`${rel}: ${name}'s mark must be [row label, series name], naming a row and a series it has`);
        if (fig.labels != null && !Array.isArray(fig.labels)) problems.push(`${rel}: ${name}'s "labels" must be a list of row labels`);
        (Array.isArray(fig.labels) ? fig.labels : []).forEach((l) => { if (!labels.has(String(l))) problems.push(`${rel}: ${name}'s labels name "${l}", which is not a row`); });
        if (fig.axis != null && !(Array.isArray(fig.axis) && fig.axis.every((t) => typeof t === 'number' && t > 0))) problems.push(`${rel}: ${name}'s "axis" must be a list of positive numbers`);
        Object.keys(fig.shown || {}).forEach((k) => { const m = String(k).match(/^(.*)\|([12])$/); if (!m || !labels.has(m[1])) problems.push(`${rel}: ${name}'s "shown" key "${k}" must be "<row label>|1" or "<row label>|2" for a row it has`); });
        if (fig.phone != null && !(Array.isArray(fig.phone) && fig.phone.every((l) => (fig.labels || []).map(String).includes(String(l))))) problems.push(`${rel}: ${name}'s "phone" must be a list of rows its "labels" names`);
      }
      // rows to one scale (scale-rows, 14 Dec 2026): each row has a name, its amount as text ("shown") and fractions of the track
      // for its bar ("at"), any band ([from, to]) and any tint ("to"), all from 0 to 1; the mark names a row; the data rows are
      // [item, amount as text], for the Table and the CSV
      const scale = fig.type === 'scale-rows';
      if (scale) {
        const R = Array.isArray(fig.rows) ? fig.rows : [], frac = (v) => typeof v === 'number' && v >= 0 && v <= 1;
        if (!R.length) problems.push(`${rel}: ${name} is a scale-rows figure with no "rows"`);
        R.forEach((r, i) => {
          const who = `${name} row ${i + 1}${r && r.name ? ` "${r.name}"` : ''}`;
          if (!r || !r.name || typeof r.shown !== 'string' || !r.shown.trim()) problems.push(`${rel}: ${who} needs a "name" and its amount as text, "shown"`);
          if (!r || !frac(r.at)) problems.push(`${rel}: ${who}'s "at" must be a fraction of the track, 0 to 1`);
          if (r && r.band != null && !(Array.isArray(r.band) && r.band.length === 2 && r.band.every(frac) && r.band[0] < r.band[1])) problems.push(`${rel}: ${who}'s "band" must be [from, to], fractions of the track with from below to`);
          if (r && r.to != null && !(frac(r.to) && r.to > r.at)) problems.push(`${rel}: ${who}'s "to" must be a fraction of the track past its "at"`);
        });
        if (fig.mark != null && !R.some((r) => r && r.name === String(fig.mark))) problems.push(`${rel}: ${name}'s mark "${fig.mark}" names no row`);
        rows.forEach((d) => { if (typeof d[1] !== 'string') problems.push(`${rel}: ${name} data row "${d[0]}" gives its amount as text, as the source words it`); });
      }
      if (!pairs && !scale && fig.mark != null && fig.type !== 'change' && !labels.has(String(fig.mark)) && !(fig.range && fig.range.label === fig.mark)) problems.push(`${rel}: ${name}'s mark "${fig.mark}" names no row`);
      if (fig.type === 'within') { // its first "parts" rows are the parts; "total" names the row that totals them and "whole" a range row
        const np = +fig.parts, whole = rows.find((d) => String(d[0]) === String(fig.whole));
        if (!(np >= 1 && np < rows.length)) problems.push(`${rel}: ${name} is a within figure; "parts" must count its first rows, the parts`);
        if (!labels.has(String(fig.total))) problems.push(`${rel}: ${name}'s total "${fig.total}" names no row`);
        if (!whole || typeof whole[2] !== 'number') problems.push(`${rel}: ${name}'s whole "${fig.whole}" must name a row with a range, ["label", low, high]`);
        if (Array.isArray(fig.about)) fig.about.forEach((a) => { if (!labels.has(String(a))) problems.push(`${rel}: ${name}'s about "${a}" names no row`); });
      }
      if (fig.type === 'change' && rows.length % 2) problems.push(`${rel}: ${name} is a change figure with ${rows.length} rows; it needs them in pairs, earlier then later`);
      if (!pairs) rows.forEach((d) => { if (d.length > 2 && typeof d[2] === 'number' && !(d[2] > d[1])) problems.push(`${rel}: ${name} row "${d[0]}" has a range whose high end ${d[2]} is not above its low end ${d[1]}`); });
    });
  }
  Object.keys(numbers).filter((n) => numbers[n].length > 1).forEach((n) => problems.push(`content/: chapter number ${n} is used by ${numbers[n].join(' and ')}`));
  Object.keys(ids).filter((k) => ids[k].length > 1).forEach((k) => problems.push(`content/: chapter id "${k}" is used by ${ids[k].join(' and ')}`));
}

function validate(root) {
  const problems = [];
  checkData(root, problems);
  checkChapters(root, problems);
  return problems;
}
module.exports = validate;

if (require.main === module) {
  const args = process.argv.slice(2), ti = args.indexOf('--today');
  const today = ti >= 0 ? args[ti + 1] : null;
  if (ti >= 0) args.splice(ti, 2);
  const root = path.resolve(args[0] || path.join(__dirname, '..'));
  const problems = validate(root);
  // warnings only, printed before the result so the last line stays the content check's
  try { const FD = require('./forward-dates.js'), day = today || FD.today(); console.log(FD.report(FD(root, day), day).join('\n')); } catch (e) { console.log(`forward dates: the check did not run: ${e.message}`); }
  if (problems.length) {
    console.error(`content check: ${problems.length} problem${problems.length === 1 ? '' : 's'}`);
    problems.forEach((p) => console.error('  ' + p));
    process.exit(1);
  }
  console.log('content check: no problems');
}
