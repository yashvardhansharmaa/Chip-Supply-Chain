/* China, /china/ (22 December 2026): a page of its own that does not load the app. What it says and draws comes from import.js's files
   (generate.js, lib.js, figs.js, figs2.js, data/, client/); this puts them in the site: the shared files, the head's facts, the
   pictures and the search entries. */
'use strict';
const fs = require('fs'), path = require('path');
const inside = require('../importer.js').inside, text = (h) => String(h || '').replace(/<sup[\s\S]*?<\/sup>|<span class="cm">[\s\S]*?<\/span>|<svg[\s\S]*?<\/svg>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').replace(/ ([.,?])/g, '$1').trim();
/* the opening's frames go into the site as one file for each picture set (client/opening.js): how many, how long each is, then one after the
   other in the order of the move. A phone gets every second frame of the first move, up to the whole chip at frame 39 */
const pack = (dir, phone) => { const list = fs.readdirSync(dir).filter((f) => /^\d\d\.webp$/.test(f)).sort().filter((f) => !phone || parseInt(f, 10) >= 39 || parseInt(f, 10) % 2 === 0).map((f) => fs.readFileSync(path.join(dir, f))), head = Buffer.alloc(4 + 4 * list.length); head.writeUInt32LE(list.length, 0); list.forEach((b, i) => head.writeUInt32LE(b.length, 4 + 4 * i)); return Buffer.concat([head].concat(list)); };
module.exports = function (ctx) {
  const { main, data, sources, nav } = require('./generate.js'), files = require('./figs2.js').files(), read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8'), pics = path.join(__dirname, 'pictures');
  // for the site's search: each section, by its heading and the first thing it says
  const part = (id) => { const i = main.indexOf(`<section class="s" id="${id}"`), j = main.indexOf('</section>', i), h = main.slice(i, j); const t = (/<h2[^>]*>([\s\S]*?)<\/h2>/.exec(h) || [])[1] || '', k = /<span class="q">([\s\S]*?)<\/span>([\s\S]*)/.exec(t); return { h: text(k ? k[1] : t), a: text(k ? k[2] : ''), p: text((/<div class="tx[^"]*"><p[^>]*>([\s\S]*?)<\/p>/.exec(h) || [])[1]) }; };
  return {
    slug: 'china', h1: 'China', mainClass: 'cx', main: read('data/defs.html') + main,
    after: '<div class="ct-tip tip" id="tip" role="dialog" aria-label="Source" hidden></div>',
    head: `<script>${read('head.js').trim()}</script>`, counts: [], fallback: 'China: AI models, chips and computing power.',
    ld: (url) => ({ '@type': 'Article', headline: 'China: AI models, chips and computing power', articleSection: nav.map((n) => n[1]), about: ['Artificial intelligence in China', 'Semiconductors', 'Export controls'],
      author: ctx.refs.person, publisher: ctx.refs.org, isAccessibleForFree: true, mainEntityOfPage: url,
      hasPart: ctx.refs.dataset("China's share of revenue at 24 firms", "China's share of revenue by fiscal year at 24 firms that supply AI chips, from their filings.", ['exposure.json'], ["China's share of revenue"])(url + '#all-24-firms') }),
    css: ['china.css'], scripts: ['china-data.js', 'china.js', 'terms.js'],
    noscript: '.cx .bar-b, .cx .cx-all, .cx .copy { display: none !important; }',
    assets: {
      'china.css': ['../shell.css', 'page.css', 'opening.css', 'ascends.css', 'machines2.css', 'site.css'].map(read).join('\n'),
      'china-data.js': `/* the sources, the figures' steps and the glossary's words on /china/ (pages/china/generate.js) */\nwindow.CXDATA = ${JSON.stringify(data)};\n`,
      'china.js': ['client/opening.js', 'client/ascends.js', 'client/machines2.js', 'client/page.js', 'print.js'].map(read).join('\n'),
    },
    files: Object.assign({}, files, Object.fromEntries(['wl', 'wd', 'pl', 'pd'].map((k) => [`pic/${k}.pack`, pack(path.join(pics, 'pic', k), k[0] === 'p')]))), pictures: Object.fromEntries(inside(pics).filter((f) => !/^pic\/(wl|wd|pl|pd)\//.test(f)).map((f) => [f, path.join(pics, f)])),
    search: nav.map(([id, name]) => { const q = part(id), long = q.h.length > 64; return { kind: 'China', title: long || !q.h ? name : q.h, text: [long ? q.h : q.a, q.p].filter(Boolean).join(' '), more: 'China ' + name, href: 'china/#' + id }; }),
    say: `China: ${nav.length} sections, ${sources} sources`,
  };
};
/* for the checks in qa/scripts: every place on this page has an element of its own, and the words its scripts can put on it */
module.exports.address = () => false;
module.exports.said = () => { const { data } = require('./generate.js'); return data.gap.map((s) => text(s.say)).concat(data.copy.map(text), Object.values(data.gl).map((g) => g[1])); };
