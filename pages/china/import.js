#!/usr/bin/env node
/* Brings a version of the China page from where it was designed (qa/china/design/build2) into the site:
   node pages/china/import.js <build folder> <mock folder>, then node build/build.js (pages/importer.js says how). It also brings the
   words (the checked draft), the claims they rest on with their sources, the series behind the figures, and the designers' own
   markup of the opening, figure 5 and figure 9. The site's own files, which it never touches: build.js, print.js, site.css. */
'use strict';
const fs = require('fs'), path = require('path');
const [, , FROM, MOCK] = process.argv;
if (!FROM || !MOCK) { console.error('usage: node pages/china/import.js <build folder> <mock folder>'); process.exit(1); }
const { read, take, between, problem, pictures, inside, write } = require('../importer.js')(__dirname);
const QA = path.resolve(FROM, '../..'), MOCKS = path.dirname(path.resolve(MOCK));
// the opening and figure 5, and figure 9, each from its own designer's folder, as the builder's own build takes them: markup, sheet, script and pictures of one hour
const LIGHT = path.join(MOCKS, 'china-open-d'), OBJECT = path.join(MOCKS, 'china-open-c');

/* ---- the words, and what they rest on ---- */
const lib = read(FROM, 'lib.js'), code = ['build.js', 'lib.js', 'figs.js', 'figs2.js'].map((f) => fs.readFileSync(path.join(FROM, f), 'utf8')).join('\n');
const DRAFT = (/PAGE-DRAFT-v\d+\.md/.exec(lib) || [''])[0] || problem('lib.js names no draft'), words = read(QA, DRAFT).split('\n---\n')[1] || problem(DRAFT + ' has no page after its first line');
take('data/words.md', words);
{ // the claims the page cites, and no others: an id in the text can be short for its neighbor's ("compute-07, x12")
  const all = JSON.parse(read(QA, 'ledger.json')), ids = new Set(all.map((x) => x.id)), used = new Set();
  [...words.matchAll(/\[([a-z][^\]]*(?:\d|lead)[^\]]*)\]/g), ...code.matchAll(/[\['"]([a-z][\w-]*(?:, ?[\w-]+)+)[\]'"]/g)].forEach((m) => { let last = null; m[1].split(/[,;]/).map((s) => s.trim()).forEach((p) => { if (ids.has(p)) { last = p.replace(/-[^-]+$/, ''); used.add(p); } else if (last && ids.has(last + '-' + p)) used.add(last + '-' + p); }); });
  [...code.matchAll(/'([a-z][\w-]+)'/g)].forEach((m) => { if (ids.has(m[1])) used.add(m[1]); });
  take('data/claims.json', JSON.stringify(all.filter((x) => used.has(x.id)).map(({ id, source, publisher, title, date }) => ({ id, source, publisher, title, date })), null, 1) + '\n');
  const series = JSON.parse(read(QA, 'series.final.json')).filter((x) => code.includes("'" + x.id + "'")); take('data/series.json', JSON.stringify(series, null, 1) + '\n');
}
['sizes.json', 'light.json', 'row-before.json'].filter((f) => code.includes("'" + f + "'")).forEach((f) => take('data/' + f, read(FROM, f)));
{ // the designers' markup, cut to what the page lifts from it
  const o = read(LIGHT, 'index.html'), m = read(OBJECT, 'machines2.html');
  const a = '<div class="cxo-k">', b = '<nav class="cx-nav"', c = '<div class="tw-c" data-c="a">', d = '</figure>', e = '<figure class="mt"', f = '</ol>';
  take('data/opening.html', a + between(o, a, b, 'the opening') + b + '\n' + c + between(o, c, d, 'figure 5') + d + '\n');
  take('data/machines.html', e + between(m, e, f, 'figure 9') + f + '\n');
}

/* ---- the generator ---- */
const LINKS = [['the way to the site\'s other pages', /\.\.\/\.\.\/(?=#\/controls\/|glossary\/|media\/)/, '../', 'maybe'], ['the way to AI Chips', "'../../#/landscape'", "'../chips/'", 'maybe'], ['the way to Export Controls', "'../../#/controls'", "'../#/controls'", 'maybe']];
take('lib.js', lib, [
  ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* What every part of the China page is built with. The words come from data/words.md, cut by their first and last words, so the page\n   cannot drift from the checked text. Written by import.js. */\n'],
  ['the folders', /const ROOT = path\.resolve\(__dirname, [^\n]*\n/, () => "const DATA = path.join(__dirname, 'data'), SITE = path.resolve(__dirname, '../..');\n"],
  ['the words', /fs\.readFileSync\(path\.join\(QA, 'PAGE-DRAFT-v\d+\.md'\), 'utf8'\)\.split\('\\n---\\n'\)\[1\]/, "fs.readFileSync(path.join(DATA, 'words.md'), 'utf8')"],
  ['the claims', "path.join(QA, 'ledger.json')", "path.join(DATA, 'claims.json')"],
  ['the series', "path.join(QA, 'series.final.json')", "path.join(DATA, 'series.json')"],
  ['the Glossary, which has the page\'s own three words', /(?:\/\/ three entries are new[^\n]*\n)?const GLO = \(\(g\) => [\s\S]*?\)\)\(json\(path\.join\(FIX, 'data\/glossary\.json'\)\)\)/, "const GLO = json(path.join(SITE, 'data/glossary.json'))", 'maybe'],
  ['the site\'s data', "path.join(FIX, 'data/", "path.join(SITE, 'data/", 'any'],
  ['the work files', /function report\(dir\) \{[\s\S]*?\n\}\n/, ''],
  ['the same, not given on', /ROOT, QA, SITE, FIX, OUT, /, 'SITE, DATA, '],
  ['the same', ', check, report, ', ', check, '],
].concat(LINKS));
take('figs.js', read(FROM, 'figs.js'), LINKS);
take('figs2.js', read(FROM, 'figs2.js'), [
  ['the folders', /const OPEN = path\.join\(SITE, 'dist\/mock\/china-open-d'\), MACH = [^\n]*?, SIZE = json\(path\.join\(__dirname, 'sizes\.json'\)\);/, "const SIZE = json(path.join(DATA, 'sizes.json'));"],
  ['the site\'s data', "path.join(FIX, 'data/exposure.json')", "path.join(SITE, 'data/exposure.json')"],
  ['the names it takes', 'SITE, FIX, SER', 'SITE, DATA, SER'],
  ['the size of the soft drawings', "path.join(__dirname, 'light.json')", "path.join(DATA, 'light.json')", 'maybe'],
  ['figure 5', "path.join(OPEN, 'index.html')", "path.join(DATA, 'opening.html')"],
  ['figure 5\'s views', "path.join(OPEN, 'pic/as', d)", "path.join(__dirname, 'pictures/pic/as', d)"],
  ['which arrangement figure 5 shows', "path.join(OPEN, 'pic/as/al/13.webp')", "path.join(__dirname, 'pictures/pic/as/al/13.webp')", 'maybe'],
  ['figure 9', "path.join(MACH, 'machines2.html')", "path.join(DATA, 'machines.html')"],
  ['the two doors\' drawings', 'path.join(SITE, `dist/media/plate-${p}-door${k}.webp`)', 'path.join(SITE, `build/assets/plates/${p}-door${k}.webp`)'],
].concat(LINKS));
{
  const s = read(FROM, 'build.js'), at = s.indexOf('const html = read('), src = /replace\('__SOURCES__', \(\) => ([\s\S]*?)\)\.replace\('__DATA__'/.exec(s);
  if (at < 0 || !src) problem('build.js: the page is not put together where it was');
  take('generate.js', s.slice(0, at) + `const sources = ${src ? src[1] : "''"};\nconst main = K.tieHtml(K.gloss(S.join('\\n')) + '\\n' + sources);\nK.check(main);\nmodule.exports = { main, data, sources: docs.length, nav: NAV };\n`, [
    ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* The China page, from its words (data/words.md) and its figures (figs.js, figs2.js). It stops if a sentence has lost its place or its\n   source, or if a designer\'s markup has changed. Written by import.js. */\n'],
    ['the names it takes', 'pc, SITE, OUT, docs', 'pc, DATA, docs'],
    ['the folder of the opening', /const OPEN = path\.join\(SITE, 'dist\/mock\/china-open-d'\);/, "const PICS = path.join(__dirname, 'pictures/pic');"],
    ['the opening', "path.join(OPEN, 'index.html')", "path.join(DATA, 'opening.html')"],
    ['the pictures of its row', "path.join(OPEN, 'pic', n)", 'path.join(PICS, n)', 'maybe'],
    ['what the row was', "path.join(__dirname, 'row-before.json')", "path.join(DATA, 'row-before.json')", 'maybe'],
    ['the list of sources', '</summary><ol>${list_}</ol>', '</summary><ol class="src-list">${list_}</ol>'],
    ['a reader of files it has no more use for', /const read = \(f\) => fs\.readFileSync\(path\.join\(__dirname, f\), 'utf8'\);\n/, ''],
  ].concat(LINKS));
}
{ // the head's script: whether the picture follows the scroll, decided before the first paint. The theme is the site's own
  const h = between(read(FROM, 'head.html'), '<script>', '</script>', 'head.html: its script');
  take('head.js', h.trim() + '\n', [['the theme', /  try \{ var q = \/\[\?&\]theme=[^\n]*\n/, '']]);
}

{ // the gradients and the blur its sheet and its drawings share
  const a = '<svg width="0" height="0" class="df"', b = '</svg>'; take('data/defs.html', a + between(read(FROM, 'head.html'), a, b, 'head.html: the shared gradients') + b + '\n');
}

/* ---- what runs in the page, and its sheets ---- */
take('client/page.js', read(FROM, 'page.js'), [
  ['the theme, which the site\'s bar changes', /  \/\* -+ the theme, and the site's own menu -+ \*\/\n  var tb = \$\('\.theme-toggle'\);\n  function icons\(\)[^\n]*\n  if \(tb\)[^\n]*\n  icons\(\);\n/, '  /* ---------- the site\'s own menu ---------- */\n'],
]);
['opening.js', 'ascends.js'].forEach((f) => take('client/' + f, read(LIGHT, f))); take('client/machines2.js', read(OBJECT, 'machines2.js'));
take('page.css', read(FROM, 'page.css'), [
  ['the menu on a phone, which is the site\'s', / \.masthead \.tabs a \{ font-size: 13px !important;[^}]*\} \.masthead \.tabs \{ justify-content:[^}]*\}/, ''],
]);
['opening.css', 'ascends.css'].forEach((f) => take(f, read(LIGHT, f))); take('machines2.css', read(OBJECT, 'machines2.css'));

/* ---- its own checks: they read the page in a browser, node qa/scripts/china-page.js <address of the page> ---- */
const ADDRESS = "(process.argv.slice(2).find((a) => /^http/.test(a)) || 'http://127.0.0.1:8790/china/')";
const CHECK = [
  ['the browser', /ROOT = path\.resolve\(__dirname, '[^']*'\), C = require\(path\.join\(ROOT, 'chokepoints-b-ch15\/qa\/redesign\/cdp\.js'\)\)/, "ROOT = path.resolve(__dirname, '../..'), C = require('../redesign/cdp.js')"],
  ['the address', "'http://127.0.0.1:8845/mock/china2/'", ADDRESS],
];
take('checks/china-page.js', read(FROM, 'check.js'), CHECK.concat([
  ['the first line', /^/, '#!/usr/bin/env node\n'], ['how it is run', /node check\.js(?: \[[^\]]*\])*\./, 'node qa/scripts/china-page.js http://127.0.0.1:<port>/china/, with dist/ served. Written by pages/china/import.js.'],
  ['the house list', "path.join(ROOT, 'chokepoints-b-fix/qa/scripts/check-speak.js')", "path.join(__dirname, 'check-speak.js')"],
  ['the claims', "path.join(ROOT, 'chokepoints/qa/china/ledger.json')", "path.join(ROOT, 'pages/china/data/claims.json')"],
]));
take('checks/china-use.js', read(FROM, 'use.js'), CHECK.concat([
  ['the first line', /^/, '#!/usr/bin/env node\n'], ['how it is run', /node use\.js(?: \[[^\]]*\])*\./, 'node qa/scripts/china-use.js http://127.0.0.1:<port>/china/ [one width], with dist/ served. Written by pages/china/import.js.'],
  ['its picture', "process.argv[2] || __dirname", "require('os').tmpdir()", 'any'],
]));

/* ---- the pictures: img/ and pic/, as the page names them ---- */
pictures(Object.fromEntries(inside(path.join(MOCK, 'img')).map((f) => ['img/' + f, path.join(MOCK, 'img', f)])
  .concat(inside(path.join(OBJECT, 'img')).filter((f) => /^s-/.test(f)).map((f) => ['img/' + f, path.join(OBJECT, 'img', f)]), inside(path.join(LIGHT, 'pic')).map((f) => ['pic/' + f, path.join(LIGHT, 'pic', f)]))));
write(path.basename(path.resolve(FROM, '../..')) + '/' + path.basename(path.resolve(FROM)), /dist\/mock|china-open|8845|chokepoints-b-|\bQA\b|\bFIX\b/);
