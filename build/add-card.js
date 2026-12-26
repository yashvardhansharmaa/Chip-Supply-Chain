#!/usr/bin/env node
/* Give a page its finished share picture (25 Dec 2026). One command per page, then build:

     node build/add-card.js <page> <picture.jpg> "<what is seen in it>" [--title "<the title painted on it>"]
     node build/build.js

   <page> is the card's name: home, chain, chips, suppliers, china, export-controls, introduction, glossary, summary or a chapter's
   address. The picture is a JPEG of 1200 x 630 under 300 KB (WhatsApp leaves out heavier ones). The text becomes the picture's alt text after the
   title, which is the page's own unless --title says otherwise. The script copies the picture to build/assets/cards/<page>.jpg,
   writes its title and text into finished.json there, and moves the drawn <page>.png to old/, where its address goes on working for
   previews already shared. The build gives the card its new version number (build/modules/social.js), and qa/scripts/check-seo.js
   checks every page's card. */
'use strict';
const fs = require('fs'), path = require('path');

// what a picture file is: { type, w, h }, read from its bytes, or null
function picture(b) {
  if (b.length > 24 && b.readUInt32BE(0) === 0x89504e47) return { type: 'image/png', w: b.readUInt32BE(16), h: b.readUInt32BE(20) };
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < b.length;) {
    if (b[i] !== 0xff) return null;
    const m = b[i + 1];
    if (m >= 0xc0 && m <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(m)) return { type: 'image/jpeg', h: b.readUInt16BE(i + 5), w: b.readUInt16BE(i + 7) };
    i += 2 + b.readUInt16BE(i + 2);
  }
  return null;
}
const W = 1200, H = 630, LIMIT = 300 * 1024;
module.exports = { picture, W, H, LIMIT };

if (require.main === module) {
  const args = process.argv.slice(2), at = args.indexOf('--title'), painted = at >= 0 ? args.splice(at, 2)[1] : '';
  const [slug, file, see] = args, stop = (m) => { console.error(m); process.exit(1); };
  if (!slug || !file || !see) stop('usage: node build/add-card.js <page> <picture.jpg> "<what is seen in it>" [--title "<the title painted on it>"]');
  const dir = path.join(__dirname, 'assets', 'cards'), list = path.join(dir, 'finished.json');
  // (/intro/ only forwards to the Introduction's page and wears its card)
  const page = require('./modules/social.js').manifest().find((p) => p.slug === slug && slug !== 'intro');
  if (!page) stop(`no page wears a card called ${slug}`);
  const bytes = fs.readFileSync(file), is = picture(bytes);
  if (!is || is.type !== 'image/jpeg' || is.w !== W || is.h !== H) stop(`${file} is ${is ? `${is.type}, ${is.w} x ${is.h}` : 'no picture'}, not a JPEG of ${W} x ${H}`);
  if (bytes.length > LIMIT) stop(`${file} is ${Math.round(bytes.length / 1024)} KB, over ${LIMIT / 1024} KB`);
  const all = JSON.parse(fs.readFileSync(list, 'utf8'));
  all[slug] = Object.assign({}, all[slug], { title: (painted || page.title).trim(), see: see.trim() }); // (geopolitics also lists its red chips there: change them by hand with its picture)
  // the text first: the site's list of pages stops at a picture that has none
  fs.writeFileSync(list, JSON.stringify(Object.fromEntries(Object.entries(all).sort((a, b) => (a[0] < b[0] ? -1 : 1))), null, 2).replace(/\[\n\s+([^\]]*?)\n\s+\]/g, (m, x) => `[${x.replace(/\n\s+/g, ' ')}]`) + '\n');
  fs.writeFileSync(path.join(dir, slug + '.jpg'), bytes);
  const drawn = path.join(dir, slug + '.png');
  if (fs.existsSync(drawn)) { fs.mkdirSync(path.join(dir, 'old'), { recursive: true }); fs.renameSync(drawn, path.join(dir, 'old', slug + '.png')); }
  console.log(`${slug}: ${Math.round(bytes.length / 1024)} KB, "${all[slug].title}. ${all[slug].see}"\nnow: node build/build.js`);
}
