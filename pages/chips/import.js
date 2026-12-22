#!/usr/bin/env node
/* Brings a version of the AI Chips page from where it was designed (qa/redesign-dec/round5/<name>/build and the mock it writes)
   into the site: node pages/chips/import.js <build folder> <mock folder>, then node build/build.js (pages/importer.js says how).
   It writes data.js, page.js, page.css, first-screen.json, client/*.js, pictures/, qa/scripts/chips-agree.js and
   qa/scripts/chips-pairs.js. The site's own files, which it never touches: build.js, old.js, print.js, site.css. */
'use strict';
const fs = require('fs'), path = require('path');
const [, , FROM, MOCK] = process.argv;
if (!FROM || !MOCK) { console.error('usage: node pages/chips/import.js <build folder> <mock folder>'); process.exit(1); }
const { read, take, between, problem, pictures, write } = require('../importer.js')(__dirname);

/* ---- the data: the 38 chips, the plates and the download, from data/*.json ---- */
take('data.js', read(FROM, 'data.js'), [
  ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* AI Chips: the 38 chips as the page needs them, each chip\'s parts, makers and sources, and the download, all from data/*.json.\n   Every figure, date and source is the data\'s own; qa/scripts/chips-agree.js checks that afterwards. Written by import.js. */\n'],
  ['the folders', /const W = process\.env\.WT, D = process\.env\.DATA, DIR = [^;]*;/, () => "const D = path.resolve(__dirname, '../../data');"],
  ['the chip\'s short name is the data\'s', "if (!n || !k) throw new Error('no entry ' + c.id);", "if (!n || !k) throw new Error('no entry ' + c.id); if (n[0] !== c.slug) throw new Error('data/landscape.json gives ' + c.id + ' the slug ' + c.slug + ', the page ' + n[0]);"],
  // three things the design worked out for itself stand in the site's data since 22 December 2026: the TPU v7's layout (landscape-layouts.json),
  // the A100's first shipment with the 80 GB version's, and the H200 in service since August 2024 with its first shipment to China
  // the layouts measured on the makers' pictures are the data's own since 22 December 2026 (landscape-layouts.json: "photo", places from a
  // photograph, whose sizes stay estimates, and "io", the input-output dies beside the processors, drawn as the dies under them are)
  ['the measured layouts', /\/\* layouts measured on the makers' own pictures[\s\S]*?\n(?=const BIB = )/, () => "Object.keys(LAY).forEach((k) => { const L = LAY[k]; if (L.io) { L.base = (L.base || []).concat(L.io); delete L.io; } if (L.photo) L.estimated = true; });\n", 'maybe'],
  // and so are the counts of stacks and dies, with AMD's and Meta's own papers behind them (landscape.json: "die.compute" and "die.other")
  ['the counts', /\/\* what the expert found published and the data leaves empty[\s\S]*?\nconst DIES = \{[^\n]*\};\n/, () => "// each chip's logic dies: those that compute, and the others\nconst DIES = {}; L.forEach((c) => { if (c.die.compute != null && (LAY[c.id] || {}).dies) DIES[c.id] = [c.die.compute, c.die.other || 0]; c.die.count = c.die.compute; });\n", 'maybe'],
  ['the TPU v7\'s layout', /  \/\/ the site's layout sets the TPU v7's memory[\s\S]*?if \(c\.id === 'google-tpu-v7-ironwood'\) \{[^\n]*\}\n/, '', 'maybe'],
  ['a document cited by its page', 'const b = BIB[s.url] || {}', "const b = BIB[s.url] || BIB[s.url.replace(/#.*$/, '')] || {}", 'any'],
  ['where Google\'s sales are cited', /Google delivers TPU systems to customers' data centers since the second quarter of 2026 \(Alphabet's earnings call, 22 July 2026\)/, 'Google delivers TPU systems to customers\' data centers since the second quarter of 2026 (data/landscape.json, the TPU v7\'s sources 9 and 10)', 'maybe'],
  ['a chip that was already shipping', "undefined: 'first shipped', service:", "undefined: 'first shipped', 'shipped-by': 'first shipped by', service:"],
  ['the same, in short', "o.short = wd + (wd === 'expected'", "o.short = (c.shippingKind === 'shipped-by' ? 'first shipped' : wd) + (wd === 'expected'"],
  ['the A100\'s two dates', /  \/\/ the data dates the 80 GB version[\s\S]*?if \(c\.id === 'nvidia-a100'\) \{[^\n]*\}\n/, '', 'maybe'],
  ['the H200\'s two dates', /  \/\/ the data dates this record by its first shipment to China[\s\S]*?if \(c\.id === 'nvidia-h200-china'\) \{[^\n]*\}\n/, () => "  // another version's date, or a first shipment to China, on which the export rules turn, is a second fact on a chip's plate\n  if (c.shippingAlso) o.when += ', and ' + c.shippingAlso;\n  if (c.shippingChina) o.when += ', and first shipped to China in ' + c.shippingChina;\n"],
  ['the source of the H200\'s date', "if (c.id === 'nvidia-h200-china') { all.push(N1); ct.status = all.length + ', ' + ct.status; }", "[['nvidia-h200-china', N1], ['nvidia-a100', typeof N2 === 'undefined' ? null : N2]].forEach(([id, s]) => { if (c.id !== id || !s) return; if (all[all.length - 1].u !== s.u) throw new Error(id + ' has lost the source of its date'); all[all.length - 1] = s; });"],
  ['the source of the A100\'s date', " if (c.id === 'nvidia-a100') { all.push(N2); ct.status = all.length + ', ' + ct.status; }", '', 'maybe'],
  ['the die area that the same three chips\' own sentence already gives', /(?<=node: c\.process\.node \|\| '', )die: c\.die,/, 'die: table ? Object.assign({}, c.die, { areaMm2Each: null }) : c.die,'],
  // the rendered chips: each picture's size and the point its labels are measured from (pictures.json, below)
  ['the sizes of the rendered chips', /const J = \(f\) => \{ const p = path\.join\(__dirname, '\.\.\/render\/out\/' \+ f\);[^\n]*?\}, R = J\('rendered\.json'\), X = J\('plates\.json'\),/, () => "const PIC = require('./pictures.json'), R = PIC.whole, X = PIC.apart,", 'maybe'],
  ['a build with half its pictures', "if (!process.env.HALF) throw new Error('no picture: ' + none.join(', ')); console.log('no picture yet: ' + none.join(', '));", "throw new Error('no picture: ' + none.join(', '));", 'maybe'],
  ['the table behind three chips\' stacks', '{ all.push(SAT); table = all.length; }', "{ table = all.findIndex((s) => s.u === SAT.u) + 1; if (!table) throw new Error(c.id + ' has lost the source of its stacks'); }", 'maybe'],
  ['the same in the download', /\(o\.id === 'nvidia-h200-china' \? N1\.u \+ ' ' : (?:o\.id === 'nvidia-a100' \? N2\.u \+ ' ' : )?''\) \+ /, ''],
  ['the plates', "fs.writeFileSync(path.join(DIR, 'plates.json'), JSON.stringify(plates));\n", ''],
  ['the download', /fs\.writeFileSync\(path\.join\(DIR, '(ai-chips-[\d-]+\.csv)'\), ([^\n]*)\);\n/, "const csvName = '$1', csv = $2;\n"],
  ['the chips', /fs\.writeFileSync\(OUT, '\/\* Generated[^\n]*\);\nconsole\.log\('chips\.js'[^\n]*\n?$/, () => "module.exports = { chips, plates, csv, csvName };\n"],
]);

/* ---- the page: every sentence, and the first pair already in place ---- */
{
  const src = read(FROM, 'make.js'), html = between(src, 'const html = `', '`;\nconst said', 'page.js: the page');
  const main = between(html, '<main id="main" class="pp">\n', '\n</main>', 'page.js: the main part'), after = between(html, '</main>\n', '\n<footer', 'page.js: the dialogs');
  const head = /<script>\(function\(\)\{try\{var q=[\s\S]*?\}catch\(e\)\{\}\}\)\(\);([\s\S]*?)<\/script>/.exec(html);
  if (!head) problem('page.js: the script in the head is not where it was');
  // which picture a chip shows, light or dark, stands in the page itself: an address in a style is read from where the rule is
  const style = /<style>([^<]*)<\/style>/.exec(html);
  const start = src.indexOf('const NAV = ['), end = src.indexOf('const said ='), upto = start > 0 && end > start ? src.slice(0, start) : (problem('page.js: the frame is not where it was'), src);
  take('page.js', upto + `module.exports = {\n  main: \`${main}\`,\n  after: \`${after}\`,\n  head: \`${head ? head[1] : ''}\`,\n  style: \`${style ? style[1] : ''}\`,\n  question: r.question, sources: W.SRC\n};\n`, [
    ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* AI Chips: the page\'s main part, with the first pair already in it. Written by import.js. */\n'],
    ['the folder', /const DIR = path\.join\(process\.env\.WT, '[^']*'\);\n/, ''],
    ['the parts', /const chips = require\(path\.join\(DIR, 'chips\.js'\)\), W = require\(path\.join\(DIR, 'words\.js'\)\)\(chips\), V = require\(path\.join\(DIR, 'view\.js'\)\)\(W\);\n/, () => "const { chips, csvName } = require('./data.js'), W = require('./client/words.js')(chips), V = require('./client/view.js')(W);\n"],
    ['another mock', /const china = fs\.readFileSync\([^\n]*\n/, ''],
    ['the bar\'s tile', /const TILE = \/[^\n]*?\.exec\(china\)\[0\], /, 'const '],
    ['the words again', "fs.readFileSync(path.join(DIR, 'words.js'), 'utf8')", "fs.readFileSync(path.join(__dirname, 'client/words.js'), 'utf8')"],
    ['the first screen', "path.join(__dirname, 'baked.json')", "path.join(__dirname, 'first-screen.json')"],
    ['the layout', "fs.readFileSync(path.join(DIR, 'lay.js'), 'utf8')", "fs.readFileSync(path.join(__dirname, 'client/lay.js'), 'utf8')"],
    ['the download', /href="ai-chips-[\d-]+\.csv"/, 'href="${csvName}"'],
    ['a link to Export Controls', 'href="/#/controls"', 'href="../#/controls"'],
    // the names stand by their width, so they are placed again when the faces are in, and not later, when the scripts are
    ['the first screen, once the faces are in', "if(document.querySelector('.ch'))SET(document.querySelector('.pic'));</script>", "if(document.querySelector('.ch')){SET(document.querySelector('.pic'));if(document.fonts)document.fonts.ready.then(function(){ASK(document.querySelector('.d-q'));SET(document.querySelector('.pic'));});}</script>"],
    ['the list of sources', "' sources</summary><ol>'", "' sources</summary><ol class=\"src-list\">'"],
  ]);
}
take('first-screen.json', read(FROM, 'baked.json'));

/* ---- what runs in the page ---- */
const client = (f, list) => take('client/' + f, read(MOCK, f), list || []);
client('words.js'); client('view.js'); client('lay.js'); client('draw.js'); client('stacks.js'); client('mech.js');
client('pair.js', [
  // the tab keeps the page's own title until a reader chooses a pair
  ['the tab\'s title', "D.title = S.r.question + ' · Chip Supply Chain';", "if (WN.PAGE && WN.PAGE.ready || !/^(950dt-and-b200)?$/.test(S.r.address)) D.title = S.r.question + ' · Chip Supply Chain';"],
]);
client('rest.js', [
  ['the glossary\'s address', "href=\"/glossary/#gl-'", "href=\"../glossary/#gl-'"],
  ['the plates', "WN.fetch('plates.json')", "WN.fetch(WN.CP_ASSETS['chips-plates.json'])"],
  ['the site\'s search, whose results are not sources', "var t = e.target.closest ? e.target : null, x, n, id; if (!t) return;", "var t = e.target.closest ? e.target : null, x, n, id; if (!t || t.closest('#cp-search')) return;"],
  ['the skip link', "&& !x.closest('.src5'))", "&& !x.closest('.src5, .skip'))"],
  // the site's own button changes the theme and keeps the choice (build/masthead.js); the page fades it and draws again
  ['the theme', /    \/\/ light or dark, by the site's own switch[\s\S]*?\n(?=  \};\n  PAGE\.start\(\);)/, () => `    // light or dark, by the site's own switch (build/masthead.js), which keeps the choice. Everything drawn is drawn again in the page's colors
    var html = D.documentElement;
    WN.CP_FLIP = function (flip) {
      var go = function () { flip(); hide(); again(); }; if (!D.startViewTransition || STILL) { go(); return; }
      html.classList.add('theme-fade'); var end = function () { html.classList.remove('theme-fade'); }; try { D.startViewTransition(go).finished.then(end, end); WN.setTimeout(end, 1500); } catch (e) { end(); go(); }
    };
`],
]);
take('page.css', read(MOCK, 'page.css'), [
  ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* AI Chips (pages/chips/, 22 December 2026). Type, colors and the masthead are the site\'s own. One pattern, used everywhere:\n   choices, then what to say on the left and one picture on the right. Written by import.js. */\n'],
  ['the bar\'s search', /^\.masthead \.search-btn \{[^\n]*\n/m, ''],
]);

/* ---- the page's own checks, from qa/scripts: they read what was built ---- */
const BUILT = "const root = path.resolve(__dirname, '../..'), P = require(path.join(root, 'pages/chips/data.js'));\n";
take('checks/chips-agree.js', read(FROM, 'agree.js'), [
  ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '#!/usr/bin/env node\n/* Every figure the AI Chips page prints for a chip is the one in data/landscape.json. It reads what was built (the page, the\n   comparison, the plates, the download), not the code that built it. node qa/scripts/chips-agree.js, after the build. Written by\n   pages/chips/import.js. */\n'],
  ['the folder', /const DIR = path\.join\(process\.env\.WT, '[^']*'\), read = \(f\) => fs\.readFileSync\(path\.join\(DIR, f\), 'utf8'\);\n/, () => BUILT + "const FILES = { 'index.html': 'dist/chips/index.html', 'plates.json': 'dist/assets/chips-plates.json', 'rest.js': 'dist/assets/chips.js' }, read = (f) => fs.readFileSync(path.join(root, FILES[f] || 'dist/chips/' + f), 'utf8');\n"],
  ['the parts', "const chips = require(path.join(DIR, 'chips.js')), W = require(path.join(DIR, 'words.js'))(chips), V = require(path.join(DIR, 'view.js'))(W)", "const chips = JSON.parse(/PAIR_CHIPS = (\\[[\\s\\S]*\\]);/.exec(read('../assets/chips-data.js'))[1]), W = require(path.join(root, 'pages/chips/client/words.js'))(chips), V = require(path.join(root, 'pages/chips/client/view.js'))(W)"],
  ['the data', "path.join(process.env.DATA, 'landscape.json')", "path.join(root, 'data/landscape.json')"],
  ['the H200\'s dates', /if \(c\.slug === 'h200'\) \{ seen\+\+; if \([^\n]*?\} else same\(/, () => "if (d.shippingChina) { seen++; if (!c.when.endsWith(', and first shipped to China in ' + d.shippingChina)) bad.push(c.slug + ' first shipment to China: ' + c.when); } same("],
  ['the A100\'s dates', /  \/\/ the data dates the A100's 80 GB version[^\n]*\n  if \(c\.slug === 'a100'\) \{[^\n]*\}\n/, () => "  if (d.shippingAlso) { seen++; if (!c.when.endsWith(', and ' + d.shippingAlso)) bad.push(c.slug + ' second date: ' + c.when); }\n", 'maybe'],
  ['the word of every date', /if \(y && c\.slug !== 'h200'(?: && c\.slug !== 'a100')?\) \{/, 'if (y) {'],
  ['a chip that was already shipping', "undefined: /^first shipped/, service:", "undefined: /^first shipped/, 'shipped-by': /^first shipped/, service:"],
  ['the sources of both', /p\.src\.length - \([^?]*\? 1 : 0\)/, 'p.src.length'],
  ['the counts, which the data now has', /\/\* by hand, from expert\/layouts\.md[^\n]*\nconst MORE = [^\n]*\n/, 'const MORE = {};\n', 'maybe'],
  ['the download', /read\('ai-chips-[\d-]+\.csv'\)/, 'read(P.csvName)'],
]);
take('checks/chips-pairs.js', read(FROM, 'test703.js'), [
  ['the counts, which the data now has', /c\.id === '(?:meta-mtia-400|openai-jalapeno)' \? [\d.]+ : /, '', 'any'],
  ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '#!/usr/bin/env node\n/* Reads the AI Chips page\'s answer to all 703 pairs, both ways round, and every panel, and says what is wrong with them. What a pair\n   should say is worked out here a second time, from the data and from lists written out by hand, never from words.js.\n   node qa/scripts/chips-pairs.js [print], after the build. Written by pages/chips/import.js. */\n'],
  ['the folder', /const DIR = path\.join\(process\.env\.WT, '[^']*'\);\n/, () => "const root = path.resolve(__dirname, '../..');\n"],
  ['the parts', "const chips = require(path.join(DIR, 'chips.js')), W = require(path.join(DIR, 'words.js'))(chips), V = require(path.join(DIR, 'view.js'))(W);", "const { chips } = require(path.join(root, 'pages/chips/data.js')), W = require(path.join(root, 'pages/chips/client/words.js'))(chips), V = require(path.join(root, 'pages/chips/client/view.js'))(W);"],
  ['the data', "path.join(process.env.DATA, 'landscape.json')", "path.join(root, 'data/landscape.json')"],
]);

{ // and their sizes, from where they were rendered
  const at = path.join(FROM, '../render/out'), few = (f) => Object.fromEntries(Object.entries(JSON.parse(read(at, f))).filter(([k]) => /-[ld]$/.test(k)).map(([k, v]) => [k, { w: v.w, h: v.h, mm: v.mm, ox: v.ox, oy: v.oy }]));
  if (fs.existsSync(path.join(at, 'rendered.json'))) take('pictures.json', JSON.stringify({ whole: few('rendered.json'), apart: few('plates.json') }, null, 1) + '\n');
}
// pictures of the chips, where the version draws them as files (chips/<slug>-l.webp and -d.webp)
const pics = path.join(MOCK, 'chips');
if (fs.existsSync(pics)) pictures(Object.fromEntries(fs.readdirSync(pics).filter((f) => /\.webp$/.test(f)).map((f) => [f, path.join(pics, f)])));
write(path.basename(path.resolve(MOCK)), /process\.env\.(?:WT|DATA)|dist\/mock|\bDIR\b|round5|:8845/);
