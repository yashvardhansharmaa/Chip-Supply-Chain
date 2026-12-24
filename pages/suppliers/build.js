/* Suppliers, /suppliers/ (22 December 2026): a page of its own that does not load the app. What it says, draws and lists comes from
   import.js's files (generate.js, records.js, content.js, client/); this puts them in the site: the shared files, the head's facts,
   the pictures and the search entries. */
'use strict';
const fs = require('fs'), path = require('path');
module.exports = function (ctx) {
  const { data: D, main, after, pre, plants: PLANTS } = require('./generate.js'), read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8');
  const firms = Object.keys(D.F), parts = Object.keys(D.P), countries = Object.keys(D.C), live = new Map((ctx.data.suppliers || []).map((r) => [r.name, r]));
  if (firms.length !== live.size) throw new Error(`Suppliers prints ${firms.length} firms, data/suppliers.json has ${live.size}`);
  const pics = path.join(__dirname, 'pictures'), pictures = {};
  // only the pictures a screen shows go into the site
  fs.readdirSync(pics).filter((f) => /\.webp$/.test(f) && (D.I[f.replace(/(-d)?\.webp$/, '')] || main.includes('"img/' + f + '"'))).forEach((f) => { pictures['img/' + f] = path.join(pics, f); });
  // where a firm makes things stands in both, with one source: data/suppliers.json "plants" (which the Glossary prints) and the firm's screen
  firms.forEach((n) => { const same = (u) => String(u).replace(/^http:/, 'https:'), own = (PLANTS[n] || []).flatMap((x) => x[0].map((i) => same(D.S[i][3]))), r = live.get(n) || {}, all = [r.source].concat((r.moreSources || []).map((x) => x.url), r.plants ? [r.plants.source] : []).map(same);
    if (r.plants && !own.includes(same(r.plants.source))) ctx.warn(`Suppliers: ${n}'s plants rest on another source in data/suppliers.json than on its screen`);
    own.filter((u) => !all.includes(u)).forEach((u) => ctx.warn(`Suppliers: ${n}'s screen gives a source for its plants that data/suppliers.json does not have: ${u}`)); });
  const withRev = [...live.values()].filter((r) => r.revenueShown && r.revenueShown.filed).length;
  return {
    slug: 'suppliers', h1: 'Suppliers', mainClass: 'su', main, after,
    // a screen in the address is drawn by the scripts, so the first screen stays out of sight until then
    head: "<script>if(location.hash.length>1)document.documentElement.className+=' su-in';</script>" + (pre ? '\n' + pre : ''),
    counts: [[/(\d+) firms/, firms.length, 'firms']], fallback: `Who makes what for AI chips: ${firms.length} firms.`,
    ld: (url) => ({ '@type': 'Dataset', name: 'Suppliers to the AI chip supply chain',
      description: `The ${firms.length} firms in the AI chip supply chain and the ${parts.length} parts they make: what each makes, where it is based, who buys from it where a public document says so, and the latest annual revenue of ${withRev} of them as filed, each with its source.`,
      creator: ctx.refs.person, author: ctx.refs.person, publisher: ctx.refs.org, isAccessibleForFree: true,
      distribution: ['suppliers.json', 'customers.json', 'fx-rates.json'].map((f) => ({ '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: ctx.refs.BASE + 'data/' + f })),
      variableMeasured: ['Part', 'Country', 'Share of world sales', 'Named customers', 'Revenue as filed'], mainEntityOfPage: url }),
    css: ['suppliers.css'], scripts: ['suppliers-data.js', 'suppliers.js', 'terms.js'],
    noscript: '.su #v-few[hidden], .su #v-where[hidden], .su #v-list[hidden] { display: block !important; } .su .find, .su .back, .su .az, .su .cp { display: none !important; } main .few .fw-x, main .few .fw-so { display: block; } @media (max-width: 899px) { main .few .fw-v { top: 12px; bottom: auto; } main .few .fw-x { margin-top: 6px; padding: 0; } }',
    assets: {
      'suppliers.css': read('../shell.css') + read('page.css') + read('site.css'),
      'suppliers-data.js': `/* the parts, firms and countries of /suppliers/ (pages/suppliers/generate.js) */\nwindow.SUPDATA = ${JSON.stringify(D)};\n`,
      'suppliers.js': read('client/view.js') + '\n' + read('old.js') + '\n' + read('client/sup.js'),
    },
    pictures,
    // for the site's search: each firm, part and country, at its own screen, by the sentence that screen opens with
    search: firms.map((n) => { const f = D.F[n], r = live.get(n) || {}; return { kind: 'Supplier', title: n, text: f.s, more: [f.sh, r.nativeName, r.city, r.category, r.subcategory].concat(f.pr ? f.pr.do.concat(...f.pr.why.map((w) => [[w[0] + '.']].concat(w[1])), f.pr.li).map((x) => x[0]) : []).concat(r.folded || []).filter(Boolean).join(' '), href: 'suppliers/#' + D.L['f:' + n] }; })
      .concat(parts.map((p) => ({ kind: 'Part', title: D.P[p].h, text: D.P[p].s, more: D.P[p].k, href: 'suppliers/#' + p })),
        countries.map((c) => ({ kind: 'Country', title: D.N[c], text: (D.C[c].it[0] || {}).s || '', href: 'suppliers/#' + D.L['c:' + c] }))),
    // where the Glossary's firms and countries stand on this page
    at: { firm: (n) => D.L['f:' + n], country: (c) => D.L['c:' + c] || D.L['w:' + c] },
  };
};
/* for the checks in qa/scripts: an address of the page, which its scripts answer (#tsmc, #japan/all, #china/lithography, #sells-to-tsmc), and
   every sentence its screens show */
const view = () => { const { data } = require('./generate.js'); return [data, require('./client/view.js')(data)]; };
module.exports.address = (frag) => { const [, V] = view(), st = V.state('#' + frag); if (/^(few|where|list)$/.test(st.k)) return frag === st.k; if (!st.k) return false; const r = V.render(st); return !!(r && r.html); };
module.exports.said = () => {
  const [D, V] = view(), out = new Set();
  const lines = (h) => String(h).replace(/<div class="pr-so">[\s\S]*?<\/div>/g, '') /* titles of documents, for paper */.replace(/(<(?:h[1-4]|a)\b[^>]*>[^<?]*)\?/g, '$1').replace(/<svg[\s\S]*?<\/svg>|<button type="button" class="src"[\s\S]*?<\/button>/g, '').replace(/<\/(?:p|td|th|li|span|b|h[1-4]|button|a|div)>/g, '\n').replace(/<[^>]+>/g, '').split('\n').forEach((t) => { t = t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/\s+/g, ' ').trim(); if (t.length > 20) out.add(t); });
  Object.values(D.L).concat(Object.keys(D.B), ['china/lithography']).forEach((s) => [s, s + '/all'].forEach((a) => { const r = V.render(V.state('#' + a)); if (r) lines(r.html + r.rest); }));
  return [...out];
};
