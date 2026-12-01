/* Explorable figures (the owner's "Build it" of 20 Nov 2026 on the ideas-nov mockups, lens "explorables"): a figure the
   reader steps through, each step a sourced value with its own sentence and source. Two so far: 10.3, "How big a package
   gets, counted in reticle fields" (src/modules/live-reticle.js), and 04.2, "The light each kind of scanner uses, and the
   finest line it prints" (src/modules/live-light.js). figure() in build/build.js gives one the figure's grammar (its number,
   title, source line with Cite and Table, note, rail entry and address); this file writes what sits inside it:
   - the stage, .xp-stage[data-live], that the module draws into: on screen the live drawing and its controls (.lv-screen),
     and for paper and the PDF a still of the step "print" names (.xp-still), so a page always prints the same step whatever
     the reader last chose;
   - every step as page text, in order (.xp-list, read by screen readers, as the explainers' transcripts are): its name, its
     sentence and its source, with the step's numbers in data-x for the module;
   - the sentences every step shares, as page text with their sources (.xp-why), where the figure has them ("why", 30 Nov 2026:
     04.2 says why a line can be finer than its light, and its module sets them under the numbers on every step);
   - for a module that has one (SIZE, below), the stage's room before the module draws it (.xp-size, 1 Dec 2026): an unseen
     copy of the parts that give the drawn stage its height, set by the same style rules, so the page under the figure stands
     at first paint where it will stand once the module has drawn, at any width and with any scrollbar. The copy carries
     its words in data-t attributes, which the style sheet prints (src/modules/live.css .xp-size [data-t]::before), so they are
     set as text is and yet add nothing to the page's text. The module takes the copy out as it draws;
   - the Table: one row per step, its cells filled from the figure's "table" pattern.

   A figure's fields, besides "id", "type": "explore", "title", "note", "source" and "sources" (figure() reads those):
   - "live": the module's name, src/modules/live-<live>.js;
   - "steps": [{ "k": the step's short name, "cap": its sentence, "sources": [{ "label", "url" }, ...], and the numbers its
     module draws (for 10.3 "v", the area in reticle fields; for 04.2 "wl", "na" and "ft", the wavelength, the numerical
     aperture and the finest feature) };
   - "why": { "text": the sentences every step shares, "sources": [{ "label", "url" }, ...] }, for a figure that has them;
   - "print": the step (1-based) a page prints, the one that tells the most; the last when it is left out;
   - "table": [["Column head", "pattern"], ...], each pattern a step's fields in braces ("{wl} nm"); the first column heads
     the rows. */
'use strict';

module.exports = function (esc, safeUrl) {
  const fs = require('fs'), path = require('path');
  const src = (name) => { try { return fs.readFileSync(path.join(__dirname, '..', 'src', 'modules', name), 'utf8'); } catch (e) { return ''; } };
  const srcs = (s) => (Array.isArray(s && s.sources) ? s.sources : s && s.source ? [s.source] : []).filter((x) => x && x.url);
  const steps = (f) => (Array.isArray(f && f.steps) ? f.steps.filter((s) => s && s.k && s.cap && srcs(s).length) : []);
  const at = (f) => { const n = steps(f).length, p = Math.round(+f.print); return p >= 1 && p <= n ? p : n; };
  const fill = (tpl, s) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (s[k] == null ? '' : String(s[k]))).replace(/\s+/g, ' ').trim();
  const cols = (f) => (Array.isArray(f.table) ? f.table.filter((c) => Array.isArray(c) && c.length === 2) : []);
  // the sentences every step shares, when the figure has them and they carry a source
  const why = (f) => (f && f.why && typeof f.why.text === 'string' && f.why.text.trim() && srcs(f.why).length ? f.why : null);
  // a step's numbers for the module: everything but its sentence and sources, which the module reads from the page text (so
  // they carry the page's typographer's quotes)
  const nums = (s) => { const o = {}; Object.keys(s).forEach((k) => { if (k !== 'cap' && k !== 'sources' && k !== 'source') o[k] = s[k]; }); return o; };
  // (out of the tab order: the list is for screen readers, and the stage shows the same links where a keyboard can see them)
  const links = (s) => srcs(s).map((a) => `<a href="${safeUrl(a.url)}" target="_blank" rel="noopener" tabindex="-1">${esc(a.label || a.url)}</a>`).reduce((t, l, i, all) => t + (i ? (i === all.length - 1 ? ' and ' : ', ') : '') + l, '');
  /* The stage's room before its module draws it, by module name. Each mirrors the parts of the module's own markup that take
     height (src/modules/live-<name>.js); qa/redesign/check-explain.js fails when the two stand at different heights. */
  const t = (tag, cls, text) => `<${tag}${cls ? ` class="${cls}"` : ''} data-t="${esc(text == null ? '' : String(text))}"></${tag}>`;
  const SIZE = {
    // 04.2 (live-light.js pick, panel, say, words): the six tabs, the two rows of the drawing with its ruler, the three numbers
    // of the light the page opens on, the sentences every light shares, and every light's words in one place, as the module's
    // hold sets them, so the room is the tallest light's
    light(f, s, on) {
      const o = s[on - 1] || s[s.length - 1], y = why(f);
      const tabs = s.map((st) => `<button type="button" class="pl-opt" tabindex="-1">${t('b', '', st.k)}${t('span', '', `${st.wl} nm`)}</button>`).join('');
      const row = (cls, lab, svg) => `<div class="pl-row ${cls}">${t('span', 'pl-lab', lab)}<div class="pl-plot"><svg class="pl-svg ${svg}"></svg></div></div>`;
      const fact = (k, v, unit, ucls) => `<div class="pl-fact">${t('span', 'pl-k', k)}<span class="pl-num">${t('span', '', v)}${t('small', ucls, unit)}</span></div>`;
      const how = (st) => {
        const a = srcs(st);
        const list = a.map((x, i) => (i ? t('span', '', i === a.length - 1 ? ' and ' : ', ') : '') + t('span', '', x.label || x.url)).join('');
        return `<div class="pl-how pl-size"><svg class="pl-glyph" viewBox="0 0 132 64"></svg>${t('p', 'pl-mech', st.mech || '')}<div class="pl-txt">${t('p', 'pl-cap', st.cap)}<p class="pl-src">${t('span', 'fs-k', a.length > 1 ? 'Sources:' : 'Source:')} <span class="pl-src-a">${list}</span></p></div></div>`;
      };
      return `<div class="xp-size lv-light" aria-hidden="true"><div class="pl-pick">${tabs}</div><div class="pl-panel">`
        + `<div class="pl-draw">${row('pl-row-light', 'Light', 'pl-wave')}${row('pl-row-lines', 'Finest line printed', 'pl-lines')}<div class="pl-ruler"><i></i>${t('span', '', '100 nm')}</div></div>`
        + `<div class="pl-facts">${fact('Wavelength', o.wl, 'nm', '')}${fact('Numerical aperture', o.na == null ? '' : o.na, '\u00a0', 'pl-nou')}${fact('Finest line', o.ft, o.ftU || 'nm', '')}</div>`
        + (y ? t('p', 'pl-why', y.text.trim()) : '')
        + `<div class="pl-hold">${s.map(how).join('')}</div></div></div>`;
    },
    // 04.3 (live-saqp.js mount): the two lanes, each its name, its drawing and its row of tiles, and the key under them. A
    // lane's drawing is as tall as its share of the stage's width (the module's X0, X1 and each lane's h, read from its file,
    // so the two cannot drift apart). The tiles come one by one as it plays, in a row that keeps its height
    saqp() {
      const js = src('live-saqp.js'), x = /var X0 = (-?[\d.]+), X1 = (-?[\d.]+)/.exec(js), hd = /duv: \{[^}]*\bh: ([\d.]+)/.exec(js), he = /euv: \{[^}]*\bh: ([\d.]+)/.exec(js);
      if (!x || !hd || !he) return null;
      const span = +x[2] - +x[1];
      const lane = (cls, h) => `<div class="lv-draw sq-draw${cls}"><div style="aspect-ratio:${span} / ${+h}"></div></div><ol class="sq-tiles"></ol>`;
      const key = (w) => `<span><span class="sq-tile sq-tile-s"></span>${t('span', '', w)}</span>`;
      return { stage: `<div class="xp-size" aria-hidden="true">`
        + `<p class="sq-lane-k">${t('span', '', 'Deep ultraviolet immersion scanner, 193 nm light')}<span class="sq-ghostkey"><svg viewBox="0 0 12 16"></svg>${t('span', '', 'The lines the chip needs')}</span></p>${lane('', hd[1])}`
        + `<p class="sq-lane-k sq-lane-euv">${t('span', '', 'Extreme ultraviolet scanner, 13.5 nm light')}</p>${lane(' sq-draw-euv', he[1])}`
        + `<p class="sq-legend">${key('Exposure')}${key('Deposition')}${key('Etch')}</p></div>`, after: '' };
    },
    // 07.1 (live-yield.js mount, readout): the wafer's square, the three rows of the model's output, and under the stage the
    // two sliders. The rows' numbers are the model's, made in the page; here each holds the room of four figures (the face
    // sets every figure to one width), which is what it prints at any setting below a hundred
    yield() {
      const nb = (s) => s.replace(/(\d) × (\d)/g, '$1\u00a0×\u00a0$2').replace(/(\d) (mm|cm)\b/g, '$1\u00a0$2');
      const row = (unit, name) => `<div class="yd-row">${t('span', 'yd-num', '00.0')}${t('span', 'yd-unit', unit)}${t('span', 'yd-name', nb(name))}</div>`;
      const ctl = (k, out) => `<div class="yd-ctl"><label class="yd-ctl-h">${t('span', 'yd-ctl-k', k)}${t('output', '', out)}</label><div class="yd-track"><input type="range" tabindex="-1"></div><div class="yd-ticks"></div></div>`;
      return { stage: `<div class="yd-wafer xp-size" aria-hidden="true"><canvas></canvas></div>`
        + `<div class="yd-read xp-size" aria-hidden="true">${t('p', 'yd-k', 'The model’s output')}${row('percent flawless', 'Small chips, 1 × 1 cm')}${row('percent flawless', 'Chips, 20 × 20 mm')}${row('times the cost', 'Per good chip, against 1 × 1 cm')}</div>`,
        after: `<div class="yd-ctls xp-size" aria-hidden="true">${ctl('Chip size', '20 × 20 mm')}${ctl('Defects per square centimeter', '0.8')}</div>` };
    },
    // 10.3 (live-reticle.js panel, say and its controls): the wafer's square with its width mark and key, the number, name,
    // sentence and source of the first step, which the page opens on, and the scrubber's three rows (its ticks stand in a row
    // of fixed height, so none is copied). This figure's height follows the step, so the room is the first step's
    reticle(f, s) {
      const o = s[0], a = srcs(o);
      const list = a.map((x, i) => (i ? t('span', '', i === a.length - 1 ? ' and ' : ', ') : '') + t('span', '', x.label || x.url)).join('');
      return `<div class="xp-size lv-reticle" aria-hidden="true"><div class="xr-panel">`
        + `<div class="xr-draw"><svg class="xr-svg" viewBox="-156 -156 312 312"></svg><div class="xr-dim">${t('span', '', '300 mm wafer')}</div>`
        + `<div class="xr-key"><span><i class="xr-sw"></i>${t('span', '', 'One reticle field, 26 × 33 mm')}</span><span><i class="xr-sw xr-sw-new"></i>${t('b', 'xr-key-new', 'Added at this step')}</span></div></div>`
        + `<div class="xr-top">${t('p', 'xr-k', 'Area')}<p class="xr-big">${t('span', 'xr-num', o.num)}${t('span', 'xr-unit', o.unit)}</p>${t('p', 'xr-what', o.what)}</div>`
        + `<div class="xr-more">${t('p', 'xr-cap', o.cap)}<p class="xr-src">${t('span', 'fs-k', a.length > 1 ? 'Sources:' : 'Source:')} <span class="xr-src-a">${list}</span></p></div>`
        + `<div class="xr-ctl"><div class="xr-ctl-h">${t('span', 'xr-ctl-k', 'Step through')}<span class="xr-step"><button type="button" class="xr-prev" tabindex="-1"></button>${t('output', 'xr-of', `1 of ${s.length}`)}<button type="button" class="xr-next" tabindex="-1"></button></span></div>`
        + `<div class="xr-track"><input type="range" tabindex="-1"></div><div class="xr-ticks"></div></div></div></div>`;
    },
  };
  function table(f) {
    const c = cols(f), s = steps(f);
    if (!c.length) return '';
    return `<table class="sr-only fig-table"><caption>${esc(String(f.title || '').split(/(?<=[a-z0-9)%])\.\s+(?=[A-Z])/)[0])}</caption>`
      + `<thead><tr>${c.map((x) => `<th scope="col">${esc(x[0])}</th>`).join('')}</tr></thead><tbody>`
      + s.map((st) => `<tr>${c.map((x, i) => (i ? `<td>${esc(fill(x[1], st))}</td>` : `<th scope="row">${esc(fill(x[1], st))}</th>`)).join('')}</tr>`).join('')
      + `</tbody></table>`;
  }
  return {
    steps, srcs, at, fill, why,
    // the room of a live explainer (an animation figure a module draws, 04.3 and 07.1): what stands in its stage, and after
    // its stage, before the module has drawn it; null for a module with none
    room(live) { const r = (live === 'saqp' || live === 'yield') && SIZE[live] ? SIZE[live]() : null; return r || null; },
    body(f) {
      const s = steps(f);
      const y = why(f);
      return `<div class="xp-stage" data-live="${esc(f.live)}" data-print="${at(f)}">${SIZE[f.live] ? SIZE[f.live](f, s, at(f)) : ''}</div>`
        + (y ? `<p class="xp-why"><span class="xp-why-t">${esc(y.text.trim())}</span> <span class="xp-li-src">${srcs(y).length > 1 ? 'Sources' : 'Source'}: ${links(y)}</span></p>` : '')
        + `<ol class="xp-list">${s.map((st) => `<li data-x="${esc(JSON.stringify(nums(st)))}"><b>${esc(st.label || st.k)}.</b> <span class="xp-li-cap">${esc(st.cap)}</span> <span class="xp-li-src">${srcs(st).length > 1 ? 'Sources' : 'Source'}: ${links(st)}</span></li>`).join('')}</ol>`
        + table(f);
    },
    // the checks the build makes (build/validate.js makes the same before it)
    problems(f) {
      const out = [], all = Array.isArray(f.steps) ? f.steps : [];
      if (!f.live) out.push('it has no "live" module');
      if (!all.length) out.push('it has no "steps"');
      all.forEach((st, i) => {
        if (!st || !st.k || !st.cap) out.push(`step ${i + 1} needs "k" and "cap"`);
        else if (!srcs(st).length) out.push(`step ${i + 1} (${st.k}) has no source`);
      });
      // every step's source is on the figure's source line too, so the chapter's notes list it
      const listed = new Set([f.source].concat(Array.isArray(f.sources) ? f.sources : []).filter((x) => x && x.url).map((x) => x.url));
      all.forEach((st, i) => srcs(st || {}).forEach((x) => { if (!listed.has(x.url)) out.push(`step ${i + 1}'s source ${x.url} is not among the figure's "source" and "sources"`); }));
      // the sentences every step shares are sourced as a step's sentence is
      if (f.why != null) {
        if (!f.why || typeof f.why.text !== 'string' || !f.why.text.trim()) out.push('"why" needs "text"');
        else if (!srcs(f.why).length) out.push('"why" has no source');
        srcs(f.why || {}).forEach((x) => { if (!listed.has(x.url)) out.push(`the source of "why", ${x.url}, is not among the figure's "source" and "sources"`); });
      }
      if (f.print != null && !(Math.round(+f.print) >= 1 && Math.round(+f.print) <= all.length)) out.push(`"print" ${f.print} names no step`);
      if (!cols(f).length) out.push('it has no "table" pattern');
      cols(f).forEach((c) => (String(c[1]).match(/\{(\w+)\}/g) || []).forEach((m) => { const k = m.slice(1, -1); all.forEach((st, i) => { if (st && st[k] == null) out.push(`step ${i + 1} has no "${k}" for the table's "${c[0]}"`); }); }));
      return out;
    },
  };
};
