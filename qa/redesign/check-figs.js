#!/usr/bin/env node
/* The page revisions of 28 Oct 2026 (MAIN/qa/design9/BUILD-PAGES.md, revisions 4 and 5): every changed figure's values read
   back from the page and compared with its data in content/*.md. For each figure it checks
   - each mark the page draws (bars, columns, change rows) against the data's rows, value by value, and its label;
   - which mark is wine (the chart rule as amended: the mark the figure names, else the largest, else the largest change) and
     that wine is on that one mark only, by the computed colour;
   - the Table (the screen-reader table the Table button shows) and the CSV against the data, row by row;
   - the PNG: the export runs, is 1,600 px wide, and is saved to the shots folder so the new forms can be seen on it.
   usage: node qa/redesign/check-figs.js [base] [outdir]   (base http://127.0.0.1:8778)
   Prints one line per check and a count of mismatches; exits 1 on any. */
'use strict';
const fs = require('fs');
const path = require('path');
const { launch, open, sleep } = require('./cdp.js');
const root = path.resolve(__dirname, '..', '..');
const base = (process.argv[2] || 'http://127.0.0.1:8778').replace(/\/$/, '');
const outdir = process.argv[3] || path.join(root, 'qa', 'redesign', 'shots', 'stage-pages');
const FIGS = [['lithography', 'tool-price'], ['lithography', 'euv-shipments'], ['memory-and-hbm', 'hbm-bandwidth'], ['data-centers-and-power', 'us-dc-electricity'],
  ['geopolitics', 'china-tool-revenue'], ['chemicals-gases-and-photoresist', 'germanium-price'], ['deposition-and-etch', 'equipment-billings'], ['memory-and-hbm', 'hbm-revenue'],
  ['substrates-and-pcbs', 'abf-layers'], ['test-and-assembly', 'ase-testers'], ['systems-and-networking', 'scale-up-out'],
  ['geopolitics', 'ascend-memory'], ['data-centers-and-power', 'turbine-output'],
  ['component-costs', 'b200-price']]; // quick win A, 29 Oct 2026: 15.3, parts inside a whole (type "within")
// 21 Nov 2026: 10.3, cowos-reticles, left the columns for an explorable (type "explore", build/explore.js), checked below with
// the new 04.2, pick-the-light, in EXPLORE: each step's values against content/*.md, the Table against the figure's pattern,
// the wine on the active thing only (10.3: the squares a step adds; 04.2: the chosen light's tab), the citation, and no CSV or
// PNG (an explorable shows one step at a time; its Table holds them all)
const EXPLORE = [['lithography', 'pick-the-light', 'light'], ['advanced-packaging', 'cowos-reticles', 'reticle']];
// 29 Oct 2026 (the figures build): 13.2 and 13.3 (nvlink-bandwidth, switch-bandwidth) left the site for one 13.2, scale-up-out,
// and 16.2, ascend-memory, is new; both are stepped bars figures (build/figsteps.js). A row the source words ("shown":
// "1.6 million") is read back in those words, beside its bar and in the Table, and its number in the CSV

function figData(ch, id) {
  const file = fs.readdirSync(path.join(root, 'content')).find((f) => f.replace(/^\d+-/, '').replace(/\.md$/, '') === ch);
  const src = fs.readFileSync(path.join(root, 'content', file), 'utf8'), a = src.indexOf('---json\n') + 8, b = src.indexOf('\n---', a);
  return JSON.parse(src.slice(a, b)).figures.find((f) => f.id === id);
}
const near = (a, b) => Math.abs(+a - +b) < 1e-9;
const num = (s) => (s == null || s === '' ? null : +s);

(async () => {
  const chrome = launch();
  let bad = 0, n = 0;
  const check = (name, pass, info) => { n++; if (!pass) bad++; console.log(`${pass ? 'PASS' : 'FAIL'} ${name}${!pass && info ? '  ' + info : ''}`); };
  try {
    for (const [ch, id] of FIGS) {
      const f = figData(ch, id), fid = `fig-${ch}-${id}`, rows = f.data;
      const t = await open(chrome, `${base}/#${ch}`, { width: 1440, wait: 2000 });
      await t.ev(`(function(){var e=document.getElementById('${fid}');document.documentElement.style.scrollBehavior='auto';e.scrollIntoView({block:'center'});return 1;})()`); await sleep(500);
      // the pages set typographer's quotes (build/keep-ranges.js, 29 Oct 2026) and the data keeps straight ones: T() reads them as straight
      const got = await t.ev(`(function(){var f=document.getElementById('${fid}');var T=function(n){return n?n.textContent.replace(/\\s+/g,' ').replace(/[\u2018\u2019]/g,"'").replace(/[\u201c\u201d]/g,'"').trim():'';};
        var wine=function(el){var c=getComputedStyle(el);return c.backgroundColor==='rgb(122, 31, 43)'||/rgb\\(122, 31, 43\\)/.test(c.backgroundImage)||/rgb\\(122, 31, 43\\)/.test(c.boxShadow);};
        var marks=[].map.call(f.querySelectorAll('.hbars .hb'),function(r){return {kind:'bars',label:T(r.querySelector('.hb-l')),v:r.getAttribute('data-v'),hi:r.getAttribute('data-hi'),ref:r.getAttribute('data-ref'),text:T(r.querySelector('.hb-r > b')),top:r.classList.contains('top'),wine:wine(r.querySelector('.hb-r i'))};})
          .concat([].map.call(f.querySelectorAll('.cols-plot .col'),function(r,i){return {kind:'columns',label:T(f.querySelectorAll('.cols-lab span')[i]),v:r.getAttribute('data-v'),hi:r.getAttribute('data-hi'),ref:r.getAttribute('data-ref'),text:T(r.querySelector('b')),top:r.classList.contains('top'),wine:wine(r.querySelector('i'))};}))
          .concat((function(){var pw=f.querySelector('.pw');if(!pw)return [];var to=pw.querySelector('.pw-total'),wh=pw.querySelector('.pw-whole');
            return [].map.call(pw.querySelectorAll('.pw-part'),function(p){var r=pw.querySelector('.pw-row[data-k="'+p.getAttribute('data-k')+'"]');return {kind:'within',label:T(r.querySelector('.pw-nm')),v:p.getAttribute('data-v'),hi:null,ref:null,text:T(r.querySelector('.pw-v')),top:p.classList.contains('top'),wine:wine(p)};})
              .concat([{kind:'within',label:T(to.querySelector('.pw-lab b')),v:to.getAttribute('data-v'),hi:null,ref:null,text:T(to.querySelector('.pw-lab')),top:to.classList.contains('top'),wine:wine(to.querySelector('.pw-brk'))},
                {kind:'within',label:T(wh.querySelector('.pw-lab b')),v:wh.getAttribute('data-v'),hi:wh.getAttribute('data-hi'),ref:null,text:T(wh.querySelector('.pw-lab')),top:wh.classList.contains('top'),wine:wine(pw.querySelector('.pw-range'))}]);})())
          .concat([].map.call(f.querySelectorAll('.cg-row:not(.cg-axis)'),function(r){var a=r.querySelector('.cg-arrow');return {kind:'change',label:T(r.querySelector('.cg-l b')),when:T(r.querySelector('.cg-l small')),a:r.getAttribute('data-a'),b:r.getAttribute('data-b'),text:T(r.querySelector('.cg-v')),top:r.classList.contains('top'),wine:getComputedStyle(a).backgroundColor==='rgb(122, 31, 43)',from:parseFloat(r.querySelector('.cg-from').style.left),to:parseFloat(a.style.left)+(a.getAttribute('data-dir')==='down'?0:parseFloat(a.style.width)),lo:+r.getAttribute('data-lo'),hi:+r.getAttribute('data-hi')};}));
        var table=[].map.call(f.querySelectorAll('table.fig-table tr'),function(tr){return [T(tr.querySelector('th')),T(tr.querySelector('td'))];});
        var csv=decodeURIComponent((f.querySelector('.fs-csv')||{}).href||'').replace(/^data:text\\/csv;charset=utf-8,\\uFEFF?/,'');
        return {marks:marks,table:table,csv:csv,sub:T(f.querySelector('.fig-sub')),title:T(f.querySelector('.fig-title'))};})()`);
      const tag = `${id} (${f.type})`;
      const kind = f.type === 'stack' ? 'bars' : f.type;
      check(`${tag}: drawn as ${kind}`, got.marks.length && got.marks.every((m) => m.kind === kind), got.marks.map((m) => m.kind).join(','));
      // the marks the data asks for
      const want = [];
      if (f.type === 'change') {
        for (let i = 0; i < rows.length; i += 2) want.push({ label: String(rows[i][0]).split(', ')[0], a: rows[i][1], b: rows[i + 1][1], when: `${String(rows[i][0]).split(', ')[1]} to ${String(rows[i + 1][0]).split(', ')[1]}` });
      } else {
        const rg = f.range, joined = rg ? [rg.low, rg.high, rg.ref].filter(Boolean) : []; let placed = false;
        rows.forEach((d) => {
          if (joined.includes(d[0])) { if (!placed) { placed = true; const r = (l) => rows.find((x) => x[0] === l)[1]; want.push({ label: rg.label, v: r(rg.low), hi: r(rg.high), ref: rg.ref ? r(rg.ref) : null }); } return; }
          want.push({ label: d[0], v: d[1], hi: typeof d[2] === 'number' ? d[2] : null, ref: null });
        });
      }
      check(`${tag}: ${want.length} marks for ${rows.length} data rows`, got.marks.length === want.length, `${got.marks.length} drawn`);
      let mism = 0; const notes = [];
      want.forEach((w, i) => {
        const g = got.marks[i] || {};
        if (g.label !== w.label) { mism++; notes.push(`label ${i}: ${g.label} vs ${w.label}`); }
        if (f.type === 'change') {
          if (!near(g.a, w.a) || !near(g.b, w.b)) { mism++; notes.push(`${w.label}: ${g.a}->${g.b} vs ${w.a}->${w.b}`); }
          if (g.when !== w.when) { mism++; notes.push(`${w.label} years: ${g.when} vs ${w.when}`); }
          // the circle and the arrow's tip sit at the values on the axis
          const pos = (v) => (v - g.lo) / (g.hi - g.lo) * 100;
          if (Math.abs(g.from - pos(w.a)) > 0.05 || Math.abs(g.to - pos(w.b)) > 0.05) { mism++; notes.push(`${w.label} drawn at ${g.from}%->${g.to}%, want ${pos(w.a).toFixed(2)}%->${pos(w.b).toFixed(2)}%`); }
          // the written change carries both numbers
          if (!g.text.includes(String(w.a)) || !g.text.includes(String(w.b))) { mism++; notes.push(`${w.label} text "${g.text}"`); }
        } else {
          if (!near(g.v, w.v)) { mism++; notes.push(`${w.label}: ${g.v} vs ${w.v}`); }
          if ((w.hi == null) !== (num(g.hi) == null) || (w.hi != null && !near(g.hi, w.hi))) { mism++; notes.push(`${w.label} high: ${g.hi} vs ${w.hi}`); }
          if ((w.ref == null) !== (num(g.ref) == null) || (w.ref != null && !near(g.ref, w.ref))) { mism++; notes.push(`${w.label} ref: ${g.ref} vs ${w.ref}`); }
          // the value text names the value (and the range's high end), as the data gives it
          const digits = (x) => String(x).replace(/[^0-9.]/g, '');
          const fmt = (x) => (Math.abs(x) >= 1000 ? x.toLocaleString('en-US') : String(x)).replace(/[^0-9.]/g, '');
          const tx = g.text.replace(/,/g, '');
          const said = f.shown && f.shown[w.label];
          if (said ? g.text !== said : (!digits(tx).includes(fmt(w.v).replace(/,/g, '')) || (w.hi != null && !digits(tx).includes(fmt(w.hi))))) { mism++; notes.push(`${w.label} text "${g.text}"`); }
        }
      });
      check(`${tag}: every mark's values match the data`, mism === 0, notes.join('; '));
      // which mark is wine
      let expect;
      if (f.type === 'change') {
        const ch2 = want.map((w) => Math.abs(w.b - w.a)), top = Math.max(...ch2);
        expect = f.mark ? want.map((w) => w.label === f.mark) : ch2.map((c) => c === top);
      } else if (f.mark) expect = want.map((w) => w.label === f.mark);
      else { const tops = want.map((w) => (w.hi != null ? w.hi : w.v)), top = Math.max(...tops); expect = tops.map((v) => v === top); }
      check(`${tag}: wine on ${want.filter((w, i) => expect[i]).map((w) => w.label).join(', ')} only`, got.marks.every((m, i) => m.top === expect[i] && m.wine === expect[i]),
        got.marks.map((m) => `${m.label}:${m.top ? 'top' : '-'}/${m.wine ? 'wine' : '-'}`).join(' '));
      // the Table and the CSV hold the data's own rows
      const tOK = got.table.length === rows.length && rows.every((d, i) => got.table[i][0] === String(d[0]) && (f.shown && f.shown[d[0]] ? got.table[i][1].startsWith(f.shown[d[0]]) : got.table[i][1].replace(/[^0-9.]/g, '').startsWith(String(d[1]).replace(/[^0-9.]/g, ''))));
      check(`${tag}: Table rows match the data (${rows.length})`, tOK, JSON.stringify(got.table));
      // fix-d D11: the CSV's table comes first, then a blank row and what the file is (figure, title, source, date, note, address)
      const lines = got.csv.trim().split(/\r?\n\r?\n/)[0].split(/\r?\n/).slice(1);
      const cOK = lines.length === rows.length && rows.every((d, i) => { const cells = []; let s = lines[i], m; while (s.length) { if (s[0] === '"') { m = s.match(/^"((?:[^"]|"")*)"(,|$)/); cells.push(m[1].replace(/""/g, '"')); s = s.slice(m[0].length); } else { m = s.match(/^([^,]*)(,|$)/); cells.push(m[1]); s = s.slice(m[0].length); } if (!m[2]) break; } return cells[0] === String(d[0]) && near(cells[1], d[1]) && (typeof d[2] !== 'number' || near(cells[2], d[2])); });
      check(`${tag}: CSV rows match the data`, cOK, got.csv.slice(0, 300));
      // the PNG export draws the figure (its new form) at 1,600 px wide; saved for a look
      const png = await t.ev(`new Promise(function(res){var orig=HTMLCanvasElement.prototype.toBlob;HTMLCanvasElement.prototype.toBlob=function(cb,type){HTMLCanvasElement.prototype.toBlob=orig;res({w:this.width,h:this.height,type:type,url:this.toDataURL('image/png')});};var b=document.querySelector('#${fid} .fs-png');if(!b)return res(null);b.click();setTimeout(function(){res(null)},4000);})`);
      check(`${tag}: PNG exports at 1,600 px wide`, png && png.w === 1600 && png.type === 'image/png', png ? `${png.w}x${png.h}` : 'no PNG');
      if (png && png.url) { fs.mkdirSync(outdir, { recursive: true }); fs.writeFileSync(path.join(outdir, `png-${id}.png`), Buffer.from(png.url.split(',')[1], 'base64')); }
      check(`${tag}: no page errors`, !t.errors.length, t.errors.join(' | '));
      await t.close();
    }
    for (const [ch, id, live] of EXPLORE) {
      const f = figData(ch, id), fid = `fig-${ch}-${id}`, tag = `${id} (explore)`;
      const t = await open(chrome, `${base}/#${ch}`, { width: 1440, wait: 2000 });
      await t.ev(`(function(){var e=document.getElementById('${fid}');document.documentElement.style.scrollBehavior='auto';e.scrollIntoView({block:'center'});return 1;})()`); await sleep(500);
      const T = (x) => String(x == null ? '' : x).replace(/[\u2018\u2019]/g, "'").replace(/\s+/g, ' ').trim();
      const fill = (tpl, st) => String(tpl).replace(/\{(\w+)\}/g, (m, k) => (st[k] == null ? '' : String(st[k]))).replace(/\s+/g, ' ').trim();
      const got = await t.ev(`(function(){var f=document.getElementById('${fid}'),L=(CP_LIVE['${live}']||{figs:{}}).figs['${fid}'];var T=function(n){return n?n.textContent.replace(/\\s+/g,' ').trim():''};
        return {steps:L?L.steps.map(function(s){var o={};Object.keys(s).forEach(function(k){if(k!=='src')o[k]=s[k]});o.src=s.src.map(function(x){return x.label+' '+x.url}).join(' | ');return o}):null,print:L?L.print:null,
          head:[].map.call(f.querySelectorAll('table.fig-table thead th'),T),rows:[].map.call(f.querySelectorAll('table.fig-table tbody tr'),function(r){return [].map.call(r.children,T)}),
          acts:[].map.call(f.querySelectorAll('.fs-acts > *'),T).join(' '),csv:!!f.querySelector('.fs-csv'),png:!!f.querySelector('.fs-png'),cite:T(f.querySelector('.fig-cite-box .ch-cite-text')),k:T(f.querySelector('.fig-k'))};})()`);
      check(`${tag}: drawn by its module, ${f.steps.length} steps`, !!got.steps && got.steps.length === f.steps.length, JSON.stringify(got.steps && got.steps.length));
      if (!got.steps) { await t.close(); continue; }
      const keys = live === 'light' ? ['k', 'wl', 'na', 'ft', 'ftU', 'mech'] : ['k', 'sub', 'v', 'num', 'unit', 'what', 'die'];
      const mism = [];
      f.steps.forEach((st, i) => {
        const g = got.steps[i] || {};
        keys.forEach((k) => { if (T(g[k]) !== T(st[k])) mism.push(`${st.k} ${k}: ${g[k]} vs ${st[k]}`); });
        if (T(g.cap) !== T(st.cap)) mism.push(`${st.k} sentence`);
        if (T(g.src) !== T(st.sources.map((x) => x.label + ' ' + x.url).join(' | '))) mism.push(`${st.k} sources: ${g.src}`);
      });
      check(`${tag}: every step's values, sentence and sources match content/*.md`, !mism.length, mism.join('; '));
      check(`${tag}: it prints step ${f.print}`, got.print === f.print - 1, String(got.print));
      const want = f.steps.map((st) => f.table.map((c) => fill(c[1], st)));
      check(`${tag}: Table rows match the steps (${f.steps.length}), under its heads`, JSON.stringify(got.head) === JSON.stringify(f.table.map((c) => c[0])) && JSON.stringify(got.rows.map((r) => r.map(T))) === JSON.stringify(want.map((r) => r.map(T))), JSON.stringify(got.rows));
      check(`${tag}: Cite and Table, no CSV or PNG`, got.acts === 'Cite Table' && !got.csv && !got.png, got.acts);
      const num = got.k.replace(/^Figure ([0-9.]+).*$/, '$1'), first = f.title.split(/(?<=[a-z0-9)%])\.\s+(?=[A-Z])/)[0];
      check(`${tag}: the citation names the figure by its title and its main source`, T(got.cite).includes(T(`Figure ${num}: ${first}.`)) && T(got.cite).includes(T(`Data: ${f.source.label}`)), got.cite);
      // the wine: on the active thing only
      const W = `function(e){var c=getComputedStyle(e),w='rgb(122, 31, 43)',w2='rgba(122, 31, 43, 0.46)';return c.color===w&&e.childElementCount===0&&e.textContent.trim()||c.fill===w2||c.backgroundColor===w||c.borderBottomColor===w&&c.borderBottomStyle!=='none'&&parseFloat(c.borderBottomWidth)>0;}`;
      if (live === 'reticle') {
        const bad2 = [];
        for (let k = 0; k < f.steps.length; k++) {
          const r = await t.ev(`(function(){var L=CP_LIVE.reticle.figs['${fid}'];L.set(${k});var p=document.querySelector('#${fid} .xr-panel.lv-screen'),w=${W};
            return {sq:[].filter.call(p.querySelectorAll('.xr-tiles rect'),function(e){return getComputedStyle(e).fill==='rgba(122, 31, 43, 0.46)'}).length,n:L.count(${k}),other:[].filter.call(p.querySelectorAll('*'),function(e){return w(e)&&!e.closest('.xr-tiles')&&!e.closest('.xr-key')&&!e.closest('.xr-tick.on')&&!e.classList.contains('xr-num')}).map(function(e){return e.className.baseVal!=null?e.className.baseVal:e.className}).join(',')};})()`);
          const st = f.steps[k], wantN = st.die ? 1 : r.n.n - r.n.before;
          if (r.sq !== wantN || r.other) bad2.push(`${st.k}: ${r.sq} wine squares (want ${wantN}) ${r.other}`);
        }
        check(`${tag}: at every step the wine is on the squares the step adds (and its number and tick), nowhere else`, !bad2.length, bad2.join('; '));
      } else {
        const r = await t.ev(`(function(){var f=document.getElementById('${fid}'),w=${W};return [].filter.call(f.querySelectorAll('.xp-stage .lv-screen *'),function(e){return w(e)}).map(function(e){return (e.closest('.pl-opt')?'tab:'+e.closest('.pl-opt').getAttribute('aria-checked'):'')+' '+e.tagName}).join(',')})()`);
        check(`${tag}: the wine is on the chosen light's tab only`, r.split(',').every((x) => /^tab:true /.test(x)) && r.length > 0, r);
      }
      check(`${tag}: no page errors`, !t.errors.length, t.errors.join(' | '));
      await t.close();
    }
  } finally { await chrome.close(); }
  console.log(`\n${n - bad} of ${n} checks pass; ${bad} mismatch${bad === 1 ? '' : 'es'}`);
  process.exit(bad ? 1 : 0);
})();
