#!/usr/bin/env node
/* Brings a version of the Suppliers page from where it was designed (qa/redesign-dec/round5/suppliers-final/build) into the site:
   node pages/suppliers/import.js <build folder> [mock folder], then node build/build.js (pages/importer.js says how). It also brings
   what the page reads and the site did not have: the record of parts, the plants' claims, the approved customers (data/customers.json),
   the map's outlines and CSET's shares for 2025. The site's own files, which it never touches: build.js, old.js, site.css.
   The generator's work files stay behind (bake.js, film.js, plates.js): a drawing comes in as a picture. */
'use strict';
const fs = require('fs'), path = require('path');
const [, , FROM, MOCK0] = process.argv;
if (!FROM) { console.error('usage: node pages/suppliers/import.js <build folder> [mock folder]'); process.exit(1); }
const ROOT = path.resolve(__dirname, '../../..'), R5 = path.join(ROOT, 'chokepoints/qa/redesign-dec/round5'), MOCK = MOCK0 || path.join(ROOT, 'chokepoints-b-ch15/dist/mock/suppliers');
const { read, take, between, pictures, write } = require('../importer.js')(__dirname);
const have = (f) => fs.existsSync(path.join(FROM, f));

/* ---- what the page is made from ---- */
take('data/index.json', read(R5, 'suppliers.index.json'));
take('data/plants.claims.json', read(R5, 'plants.claims.json'));
// the plants found on 22 December 2026: each line's words and source. The researchers' own notes stay behind
['plants-sea.json', 'plants-eu.json'].forEach((f) => take('data/' + f, JSON.stringify(JSON.parse(read(path.join(ROOT, 'chokepoints/qa/customers'), f)).map((r) => ({ firm: r.firm, country: r.country, words: r.words, source: r.source, page: r.page, publisher: r.publisher, title: r.title, date: r.date, status: r.status })), null, 1) + '\n'));
take('data/answers.js', read(path.join(ROOT, 'chokepoints-b-ch15/dist/mock/sup6'), 'data.js'));
take('data/geo.js', read(path.join(ROOT, 'chokepoints-b-ch15/dist/mock/sup6'), 'geo.js'));
{ // CSET's table: the rows of 2025 alone
  const l = read(path.join(ROOT, 'chokepoints/qa/round2/scratch/expert-deposition-and-etch/eto'), 'provision.csv').split('\n'), cells = (x) => (x.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((c) => c.replace(/,$/, ''));
  take('data/provision-2025.csv', [l[0]].concat(l.slice(1).filter((x) => cells(x)[5] === '2025')).join('\n') + '\n');
}
{ // who buys from whom: the rows the owner has approved, and no others
  const all = JSON.parse(read(path.join(ROOT, 'chokepoints/qa/customers'), 'ready.json'));
  const keep = all.map((f) => ({ firm: f.firm, customers: f.customers.filter((c) => c.approved === true && c.source && c.by) })).filter((f) => f.customers.length);
  take('../../data/customers.json', JSON.stringify(keep, null, 1) + '\n');
}
// the files the generator reads, found by following its own requires
const own = new Set(['img.json']), MADE = ['build.js', 'page.js', 'map.js', 'view.js'];
(function follow(f) { for (const m of fs.readFileSync(path.join(FROM, f), 'utf8').matchAll(/(?:require\('\.\/|__dirname \+ '\/)([\w-]+\.(?:js|json))'/g)) if (have(m[1]) && !own.has(m[1]) && !/^(views|near|sources)\.json$/.test(m[1])) { own.add(m[1]); if (/\.js$/.test(m[1])) follow(m[1]); } })('build.js');
// Quanta's plants rest on its own annual report, as in data/suppliers.json: the page cited two papers the site does not use. The report
// names Taiwan, the United States and Mexico on page 116 and Thailand on page 78, and ties no product to one plant (coordinator, 22 Dec
// 2026). 'maybe': once the page says this itself, there is nothing left to replace
const AR = (page) => `['Quanta, annual report 2025', 'Quanta', 'Annual report 2025, page ${page}', 'https://doc.twse.com.tw/server-java/t57sb01?step=9&kind=F&co_id=2382&filename=2025_2382_20260529FE4.pdf#page=${page}']`;
const QUANTA = [
  ['Quanta, its sentence', "for large cloud companies, in Taiwan, the United States and Thailand.', ['f:Quanta Computer|large cloud companies', 'QUS|the United States', 'QTH|Thailand']", "for large cloud companies. It has plants in Taiwan, the United States, Mexico and Thailand.', ['f:Quanta Computer|large cloud companies', 'QAR|Mexico', 'QTH|Thailand']", 'maybe'],
  ['Quanta, its two papers', /  QUS: \['Taipei Times[^\n]*\n  QTH: \['TrendForce[^\n]*\n/, () => `  QAR: ${AR(116)},\n  QTH: ${AR(78)},\n`, 'maybe'],
  ['Quanta in the United States', "['Quanta Computer', 'Builds servers', 'QUS']", "['Quanta Computer', 'Has plants', 'QAR']", 'maybe'],
  ['Quanta in Thailand', "['Quanta Computer', 'Builds servers', 'QTH']", "['Quanta Computer', 'Has a plant', 'QTH']", 'maybe'],
  ['Quanta in Mexico', ", MX: ['Quanta Computer']", '', 'maybe'],
  ['Quanta in Mexico\'s list', "['Lenovo', 'Builds servers', 'LEN20']], CZ:", "['Quanta Computer', 'Has a plant', 'QAR'], ['Lenovo', 'Builds servers', 'LEN20']], CZ:", 'maybe'],
];
[...own].filter((f) => !MADE.includes(f) && f !== 'lift.js').forEach((f) => take(f, read(FROM, f), f === 'content.js' ? QUANTA : []));
/* the map cut from a wafer, which has a mock of its own (dist/mock/sup-map/): its markup, its sheet, its script and its pictures */
const WAFER = have('lift.js'), MAP = path.join(ROOT, 'chokepoints-b-ch15/dist/mock/sup-map');
if (WAFER) {
  ['index.html', 'countries.json', 'sup-map.css', 'sup-map.js'].forEach((f) => take('map/' + f, read(MAP, f)));
  take('lift.js', read(FROM, 'lift.js'), [
    ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* The first screen\'s map, lifted from the page it was drawn on (map/): its markup, its countries and the script that asks for the one\n   picture a reader needs. It stops if its countries differ from the page\'s. Written by import.js. */\n'],
    ['where it was drawn', "path.join(E.WT, 'dist/mock/sup-map')", "path.join(__dirname, 'map')"],
    ['its files, which build.js puts in the site', /\['sup-map\.css', 'sup-map\.js'\]\.forEach\([\s\S]*?(?=return \{)/, ''],
  ]);
}

/* ---- the generator ---- */
take('generate.js', read(FROM, 'build.js'), [
  ['the comment', /^\/\* [\s\S]*?\*\/\n/, () => '/* Suppliers: the page\'s data and its lists, from records.js (who makes what), content.js (the sentences), words.js (the sources),\n   data/ here and the site\'s data/*.json. It stops if a sentence has lost its source. Written by import.js. */\n'],
  ['the folders', "E = process.env, R5 = path.join(__dirname, '../..'),", "SITE = path.resolve(__dirname, '../..'), E = { PAGE6: __dirname + '/data', FX: SITE + '/data' }, R5 = __dirname + '/data',"],
  ['the first answers', "require(E.PAGE6 + '/data.js')", "require(E.PAGE6 + '/answers.js')"],
  ['the record of parts', "J(R5 + '/suppliers.index.json')", "J(R5 + '/index.json')"],
  ['the plants in Asia', "J(E.ROOT + '/chokepoints/qa/customers/plants-sea.json')", "J(E.PAGE6 + '/plants-sea.json')"],
  ['the plants in Europe', "J(E.ROOT + '/chokepoints/qa/customers/plants-eu.json')", "J(E.PAGE6 + '/plants-eu.json')"],
  ['who buys', "J(E.ROOT + '/chokepoints/qa/customers/ready.json')", "J(E.FX + '/customers.json')", 2],
  ['CSET\'s table', "E.ROOT + '/chokepoints/qa/round2/scratch/expert-deposition-and-etch/eto/provision.csv'", "E.PAGE6 + '/provision-2025.csv'"],
  ['the rules', "E.ROOT + '/chokepoints-b-fix/dist/export-controls/index.html'", "SITE + '/dist/export-controls/index.html'"],
  ['the drawings', "E.PF + '/img/'", "__dirname + '/pictures/'", 3],
  ['the way to the site\'s other pages', "'../../' +", "'../' +"],
  ['the way to chapter 16', "'../../geopolitics/'", "'../geopolitics/'"],
  ['the way to the glossary', "'../../glossary/#gl-'", "'../glossary/#gl-'"],
  ['what it writes', /fs\.writeFileSync\(E\.PF \+ '\/data\.js'[\s\S]*$/, () => "if (bad) throw new Error(bad + ' faults in the Suppliers page, listed above');\nmodule.exports = { data, main: page.main, after: page.after, pre: page.pre || '', views: page.views, sources: SRC.length };\n"],
]);
{
  const s = read(FROM, 'page.js'), i = s.indexOf('  const page0 = '), main = between(s, '<main class="su" id="main">\n', '\n</main>', 'page.js: the main part');
  take('page.js', s.slice(0, i) + `  return { main: \`${main}\`, after: '', views${WAFER ? ', pre: wafer.pre' : ''} };\n};\n`, [
    ['the folders', "E = process.env, ", 'E = {}, '],
    ['the screens', "require('./view.js')", "require('./client/view.js')"],
    ['the small pictures, checked where they are made', /age = \(f\) => \{ try \{[^}]*\} catch \(e\) \{ return 0; \} \}/, 'age = () => 0', 'maybe'],
  ]);
}
take('map.js', read(FROM, 'map.js'), [['the outlines', "require(process.env.PAGE6 + '/geo.js')", "require('./data/geo.js')"]]);

/* ---- what runs in the page ---- */
take('client/view.js', read(FROM, 'view.js'), [
  ['the way to the rules', '"../../export-controls/#', '"../export-controls/#'],
]);
take('client/sup.js', read(FROM, 'sup.js'), [
  ['the bar\'s own name leads to the first screen', "'.back a, a.hm'", "'.back a, .masthead .tabs a[aria-current=\"page\"]'"],
  ['the tab\'s title, which is the page\'s own on its first screen', "D.title = (scr === 'home' ? '' : h1.textContent + ' · ') + 'Suppliers · Chip Supply Chain';", "D.title = scr === 'home' ? TITLE : h1.textContent + ' · Suppliers · Chip Supply Chain';"],
  ['the same, kept', "var D = document, W = window,", "var D = document, TITLE = D.title, W = window,"],
  ['the theme, which the site\'s bar changes', /  var tg = \$\('\.theme-toggle'\);[^\n]*\n/, ''],
]);
take('page.css', read(FROM, 'sup.css'), [
  ['the bar\'s search', /^\.masthead \.search-btn \{[^\n]*\n/m, ''],
]);

/* ---- its own check ---- */
take('checks/suppliers-agree.js', read(FROM, 'check.js'), [
  ['the first line', /^/, '#!/usr/bin/env node\n'],
  ['how it is run', 'node build/build.js && node build/check.js.', 'node qa/scripts/suppliers-agree.js, after the build. Written by pages/suppliers/import.js.'],
  ['the parts', "E = process.env, D = require(E.PF + '/data.js'), V = require('./view.js')(D), REC = require('./records.js'), X = require('./content.js'), VW = JSON.parse(fs.readFileSync(__dirname + '/views.json', 'utf8'));", "SITE = path.resolve(__dirname, '../..'), P = SITE + '/pages/suppliers', E = { PF: SITE + '/dist/suppliers', FX: SITE + '/data' }, D = JSON.parse(/SUPDATA = (\\{[\\s\\S]*\\});/.exec(fs.readFileSync(SITE + '/dist/assets/suppliers-data.js', 'utf8'))[1]), V = require(P + '/client/view.js')(D), REC = require(P + '/records.js'), X = require(P + '/content.js'), VW = JSON.parse(JSON.stringify(require(P + '/generate.js').views));"],
  ['CSET\'s table', "E.ROOT + '/chokepoints/qa/round2/scratch/expert-deposition-and-etch/eto/provision.csv'", "P + '/data/provision-2025.csv'"],
  ['the plants', "path.join(__dirname, '../../plants.claims.json')", "P + '/data/plants.claims.json'"],
  ['the firms', "path.join(__dirname, '../../suppliers.index.json')", "P + '/data/index.json'"],
  ['the other files', /require\('\.\/((?!view\.js)[\w-]+\.js)'\)/, "require(P + '/$1')", 'any'],
  ['the sheet', /path\.join\(__dirname, 'sup\.css'\)|__dirname \+ '\/sup\.css'/, "P + '/page.css'", 'maybe'],
  ['the script', "__dirname + '/sup.js'", "P + '/client/sup.js'"],
]);

/* ---- the drawings ---- */
// (a name ending in 0 is a drawing before its reflections were changed, kept there and not used)
const inside = (img) => Object.fromEntries(fs.readdirSync(img).filter((f) => /\.(webp|avif|png|jpg)$/.test(f) && !/[a-z]0(-d)?\.webp$/.test(f)).map((f) => [f, path.join(img, f)]));
pictures(inside(path.join(MOCK, 'img'))); if (WAFER) pictures(inside(path.join(MAP, 'img')));
write(path.basename(path.resolve(FROM, '..')) + '/' + path.basename(path.resolve(FROM)), /process\.env|dist\/mock|round5|8845|chokepoints-b-|E\.ROOT|E\.WT/);
