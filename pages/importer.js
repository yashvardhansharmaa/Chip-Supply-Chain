/* Brings a page's newest version from where it was designed into the site, for pages/<page>/import.js. Every change the site needs is a
   named replacement that must match exactly as often as it says; if one does not, nothing is written and it is named. So a new version
   comes in with one command, and nothing brought in is ever edited by hand. imported.json keeps where the files came from and a hash
   of each. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const CHECKS = path.resolve(__dirname, '../qa/scripts'), global = (re) => new RegExp(re.source, re.flags.replace('g', '') + 'g');
const inside = (dir, at) => (fs.existsSync(dir) ? fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? inside(path.join(dir, e.name), (at || '') + e.name + '/') : /\.(webp|avif|png|jpg)$/.test(e.name) ? [(at || '') + e.name] : [])) : []);
module.exports = function (here) {
  const problems = [], out = {}, from = {}, pictures = {};
  const hash = (b) => crypto.createHash('sha256').update(b).digest('hex').slice(0, 12);
  const I = {
    problem: (t) => { problems.push(t); return ''; },
    read: (dir, f) => { const s = fs.readFileSync(path.join(dir, f), 'utf8'); from[f] = hash(s); return s; },
    // a file and its replacements: [what it is for, what to find (text or a pattern), what to put there, how many times (1, 'any' for one or more, 'maybe' for none too)]
    take: (name, src, list) => {
      let s = src;
      (list || []).forEach(([why, find, put, n]) => {
        const want = n || 1, got = typeof find === 'string' ? s.split(find).length - 1 : (s.match(global(find)) || []).length;
        if (want === 'any' ? !got : want !== 'maybe' && got !== want) problems.push(`${name}: "${why}" found ${got} times, expected ${want}: ${String(find).slice(0, 110)}`);
        else s = typeof find === 'string' ? s.split(find).join(put) : s.replace(global(find), put);
      });
      out[name] = s;
    },
    between: (s, a, b, what) => { const i = s.indexOf(a), j = s.indexOf(b, i + a.length); return i < 0 || j < 0 ? I.problem(`${what} is not where it was (${a.slice(0, 50)})`) : s.slice(i + a.length, j); },
    // every picture inside a folder and its folders, by its path there
    inside: (dir) => inside(dir),
    // pictures: { name in <page>/pictures/: the file it comes from }
    pictures: (list) => Object.assign(pictures, list),
    // checks/<name> goes to qa/scripts/. forbidden: what must not be left in any file, apart from its first comment
    write: (source, forbidden) => {
      Object.keys(out).forEach((f) => { const m = forbidden.exec(out[f].replace(/^(?:#![^\n]*\n)?\/\*[\s\S]*?\*\/\n/, '')); if (m) problems.push(`${f}: still says ${m[0]} at ${out[f].slice(Math.max(0, m.index - 40), m.index + 60).replace(/\n/g, ' ')}`); });
      Object.keys(pictures).forEach((f) => { if (!fs.statSync(pictures[f]).size) problems.push(`${f}: an empty picture (still being made?)`); });
      // a file that asks for another one that is not brought in, and is not the site's own, would stop the build
      Object.keys(out).filter((f) => /\.js$/.test(f) && !/^checks\//.test(f)).forEach((f) => { for (const m of out[f].matchAll(/require\('(\.\.?\/[^']+)'\)/g)) { const at = path.posix.join(path.posix.dirname(f), m[1]); if (!out[at] && !fs.existsSync(path.join(here, at))) problems.push(`${f}: asks for ${m[1]}, which did not come with it`); } });
      if (problems.length) { console.error(`import: ${problems.length} problem${problems.length === 1 ? '' : 's'}, nothing written`); problems.forEach((p) => console.error('  ' + p)); process.exit(1); }
      Object.keys(out).forEach((f) => { const to = /^checks\//.test(f) ? path.join(CHECKS, f.slice(7)) : path.join(here, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.writeFileSync(to, out[f]); });
      const mine = path.join(here, 'pictures'); I.inside(mine).filter((f) => !pictures[f]).forEach((f) => fs.unlinkSync(path.join(mine, f)));
      Object.keys(pictures).forEach((f) => { const to = path.join(mine, f); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(pictures[f], to); });
      fs.writeFileSync(path.join(here, 'imported.json'), JSON.stringify({ from: source, on: new Date().toISOString().slice(0, 16), files: from }, null, 2) + '\n');
      console.log(`import: ${Object.keys(out).length} files and ${Object.keys(pictures).length} pictures from ${source}`);
    },
  };
  return I;
};
module.exports.inside = inside;
