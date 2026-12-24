/* AI Chips, /chips/ (22 December 2026): a page of its own that does not load the app. What it says, draws and lists comes from
   import.js's files (data.js, page.js, page.css, client/); this puts them in the site: the shared files, the head's facts, the search
   entries, and the plates' and pictures' addresses. */
'use strict';
const fs = require('fs'), path = require('path');
const CLIENT = ['lay', 'draw', 'words', 'view', 'mech', 'stacks', 'pair', 'rest', 'how', 'sections', 'parts-load']; // in the order they run; lay.js also stands in the page itself (page.js)

module.exports = function (ctx) {
  const { chips, plates, csv, csvName } = require('./data.js'), page = require('./page.js'), says = require('./parts.js')(chips, plates);
  const read = (f) => fs.readFileSync(path.join(__dirname, f), 'utf8'), esc = ctx.esc;
  const text = (h) => String(h).replace(/<sup>[\s\S]*?<\/sup>/g, '').replace(/<(button|span)[^>]*class="gl-term"[^>]*>([^<]*)<\/\1>/g, '$2').replace(/<button[\s\S]*?<\/button>/g, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/\s+/g, ' ').replace(/\s+([.,;:?])/g, '$1').trim();
  // the pictures of the chips, where this version draws them as files
  const pics = path.join(__dirname, 'pictures'), pictures = {};
  if (fs.existsSync(pics)) fs.readdirSync(pics).filter((f) => /\.webp$/.test(f)).forEach((f) => { pictures['chips/' + f] = path.join(pics, f); });
  { const gone = chips.flatMap((c) => (c.pic ? ['-l', '-d', '-l-s', '-d-s'] : []).concat(c.xp ? ['-x-l', '-x-d'] : []).map((k) => c.slug + k + '.webp')).filter((f) => !pictures['chips/' + f]); if (gone.length) throw new Error('AI Chips has no picture ' + gone.join(', ')); }
  // each question of the page, by its heading and the first thing it says
  const asks = [...page.main.matchAll(/<details class="q" id="([\w-]+)"[^>]*><summary><h3>([\s\S]*?)<\/h3><\/summary>([\s\S]*?)<\/details>(?=\n)/g)]
    .map((m) => ({ id: m[1], ask: text(m[2]), say: text((/<p class="lead">([\s\S]*?)<\/p>/.exec(m[3]) || [])[1] || '') }));
  const makers = new Set(chips.map((c) => c.maker)).size, byId = new Map((ctx.data.landscape || []).map((c) => [c.id, c]));
  return {
    slug: 'chips', h1: 'AI Chips', mainClass: 'pp', main: page.main, after: page.after,
    // a pair in the address is drawn by the scripts, so the first pair stays out of sight until then
    head: (page.style ? `<style>${page.style}</style>` : '') + (page.head ? `<script>${page.head.trim()}if(/^#\\/(landscape|ai-chips)/.test(location.hash))document.documentElement.className='wait';</script>` : ''),
    counts: [[/(\d+) AI chips/, chips.length, 'AI chips']], fallback: `Specs for ${chips.length} AI chips.`,
    ld: (url) => ({ '@type': 'Dataset', name: 'AI accelerator specifications',
      description: `${chips.length} AI accelerators from ${makers} makers: the foundry, process node, memory type, capacity and suppliers, package and assembler, memory bandwidth, dense speed at FP16, FP8 and FP4, and power of each, with the sources for every figure.`,
      creator: ctx.refs.person, author: ctx.refs.person, publisher: ctx.refs.org, isAccessibleForFree: true,
      distribution: [{ '@type': 'DataDownload', encodingFormat: 'text/csv', contentUrl: url + csvName }, { '@type': 'DataDownload', encodingFormat: 'application/json', contentUrl: ctx.refs.BASE + 'data/landscape.json' }],
      variableMeasured: ['Foundry', 'Process node', 'Memory', 'Memory bandwidth', 'Dense TFLOPS', 'Power'], mainEntityOfPage: url }),
    css: ['chips.css'], scripts: ['kit.js', 'chips-data.js', 'chips.js', 'terms.js'], early: ['chips-plates.json', 'chips-parts.js'],
    noscript: '.ix, .ix-a { display: none !important; } .d-q .pk { border: 0; padding: 0; box-shadow: none; } .d-q .pk svg, .pp .cp, .pp .tabs5, .pp .lk, .pp .lk2, .pp canvas, .pp .sk-s, .pp .sort5, .pop, .tip, .rf th [data-sort]::after, .rf .nmb::after, .rf .mini { display: none !important; } .sk-t { position: static; } .sk-n { height: auto; margin-top: 24px; } .sk-n > div { position: static; display: flex; justify-content: space-between; } .six .ad { display: none; } .hw[hidden] { display: block !important; } #job { min-height: 0 !important; } .hw h3 { position: static !important; width: auto !important; height: auto !important; clip-path: none !important; margin-top: 30px !important; } .sk-n [data-c] { position: static; width: auto; margin: 0; } @media (max-width: 899px) { .d-lab.a .d-cn b { transform: none; } }',
    assets: {
      'chips.css': read('../shell.css') + read('page.css') + read('parts.css') + read('site.css'),
      'chips-data.js': `/* the chips, from data/landscape.json (pages/chips/data.js) */\nwindow.PAIR_CHIPS = ${JSON.stringify(chips)};\n`,
      'chips-plates.json': JSON.stringify(plates),
      'chips-parts.js': `window.CHIP_PARTS = ${JSON.stringify(require('./parts.js').pack(says))};\n` + read('client/parts.js'), // fetched after the page is up (client/parts-load.js)
      'chips.js': ['old.js'].concat(CLIENT.map((n) => `client/${n}.js`), 'print.js').map((f) => read(f)).join('\n'),
    },
    files: { [csvName]: csv }, pictures,
    // for the site's search: each chip, by its maker and name, at its own plate, then the page's questions
    search: chips.map((c) => { const d = byId.get(c.id) || {}, m = d.memory || {}; return { kind: 'Chip', title: c.maker + ' ' + c.q, text: [(d.process || {}).node || '', m.type || '', d.status || ''].filter(Boolean).join(' · '), more: [d.name, d.family, d.vendor].filter(Boolean).join(' '), href: 'chips/#all/' + c.slug }; })
      .concat(asks.filter((q) => q.id !== 'all').map((q) => ({ kind: 'AI Chips', title: q.ask, text: q.say, href: 'chips/#' + q.id }))),
    say: `AI Chips: ${chips.length} chips, ${page.sources.length} sources`, esc
  };
};

/* for the checks in qa/scripts: an address of the page that has no element behind it, which its scripts answer (#all/h200, #b200-and-rubin/memory,
   #job/how/links), and every sentence they can put on it, for all 703 pairs both ways round and all the plates */
module.exports.address = (frag) => {
  const { chips } = require('./data.js'), has = (s) => chips.some((c) => c.slug === s), p = String(frag).split('/'), pair = p[0].split('-and-');
  if (pair.length === 2) return has(pair[0]) && has(pair[1]) && pair[0] !== pair[1] && (p.length === 1 || p.length === 2 && ['test', 'arithmetic', 'memory', 'links'].includes(p[1]));
  if (p[0] === 'all') return p.length === 1 || p.length === 2 && (has(p[1]) || /^by-(name|maker|date|arithmetic|memory-speed|memory|china)(-down)?$/.test(p[1]));
  if (p[0] === 'job') return p.length === 1 || p[1] === 'answers' && p.length === 2 || p[1] === 'how' && (p.length === 2 || ['memory', 'links', 'software'].includes(p[2]));
  return false;
};
module.exports.said = () => {
  const { chips, plates } = require('./data.js'), W = require('./client/words.js')(chips), V = require('./client/view.js')(W), out = new Set();
  const lines = (h) => String(h).replace(/<svg[\s\S]*?<\/svg>|<sup>[\s\S]*?<\/sup>/g, '').replace(/<(button|span)[^>]*class="gl-term"[^>]*>([^<]*)<\/\1>/g, '$2').replace(/<span class="nb">((?:(?!<\/?span)[\s\S])*)<\/span>/g, '$1').replace(/<\/(?:p|td|th|li|span|summary|b|small|div|a)>/g, '\n').replace(/<[^>]+>/g, '').split('\n').forEach((t) => { t = t.replace(/&amp;/g, '&').replace(/&quot;/g, '"').replace(/\s+/g, ' ').trim(); if (t.length > 20) out.add(t); });
  chips.forEach((a) => chips.forEach((b) => { if (a === b) return; const r = W.answer(a, b); lines(V.answer(r, '')); lines(`<p>${V.est(a, b)}</p>`); V.parts(r).forEach((q) => lines(V.panel(r, q[0]))); }));
  Object.values(plates).forEach((p) => ['target', 'basis', 'node', 'memType', 'pkg', 'dieNote', 'ipNote', 'gone'].forEach((k) => p[k] && lines(p[k])));
  require('./parts.js').lines(require('./parts.js')(chips, plates)).forEach(lines);
  return [...out];
};
