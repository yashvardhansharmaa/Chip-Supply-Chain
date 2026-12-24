/* A machine and who makes its parts (23 Dec 2026: "The parts of an EUV scanner" in chapter 4). Two things, both from the
   chapter's front matter and both drawn here for build/build.js:
   - a figure of type "picture": a rendered picture with its labels set over it as page text, each on a leader. Its id names
     the drawing in PICTURES;
   - "machineParts": [{ "of", "by", "in", "picture" }], one row for each "###" heading it names. "by" is the part's maker and
     "in" the maker's town and country, one line under the heading. "picture" names a drawing in PICTURES, which floats beside
     the text, so the text runs on under a picture that ends before it. A part is its heading and the paragraph under it, or as many as "paragraphs" says.
   A drawing's files are media/<file>-light.webp and -dark.webp, copied to dist/media/ with the films. Coordinates of the
   leaders are the drawing's own ("box"). The styles are in src/styles.css (.lp-). */
'use strict';
const pc = (v, of) => (100 * v / of).toFixed(2) + '%';
// the light and the dark render of one drawing; the style sheet shows the theme's own, and paper the light one
const two = (p) => ['light', 'dark'].map((t) => `<img class="lp-${t}" src="media/${p.file}-${t}.webp" width="${p.size[0]}" height="${p.size[1]}" alt="${p.alt}" loading="lazy">`).join('');
// a leader: a line with a halo of the page's ground, and a dot on the part
const lead = (points) => {
  const d = 'M' + points.map((q) => q.join(' ')).join('L'), [x, y] = points[points.length - 1];
  return `<path class="h" d="${d}"/><path class="l" d="${d}"/><circle cx="${x}" cy="${y}" r="6"/>`;
};
// a label: the part in bold over its maker. "at" is the class that places it (up, dn, end, mid), "side" its left or right edge
const label = (l) => `<span class="lp-l ${l.at}" style="${l.side}">${`<b>${l.part}</b>${l.by}`}</span>`;
const pic = (p) => `<div class="lp-pic${p.cls ? ' ' + p.cls : ''}">${two(p)}`
  + (p.leads ? `<svg viewBox="0 0 ${p.box[0]} ${p.box[1]}" aria-hidden="true">${p.leads.map(lead).join('')}</svg>${p.labels.map(label).join('')}` : '') + '</div>';

const PICTURES = {
  'euv-parts': {
    file: 'euv-parts-scanner', size: [1600, 1103], box: [1084, 747], cls: 'lp-scan',
    alt: 'A long white machine with part of its front removed. Inside, a violet line runs from a steel light source over ten small mirrors down to a wafer',
    leads: [[[522, 0], [522, 274]], [[597, 0], [597, 376]], [[505, 747], [505, 497]], [[668, 747], [668, 598]]],
    labels: [
      { at: 'up end', side: `right:${pc(1084 - 527, 1084)}`, part: 'Mask stage', by: 'ASML' },
      { at: 'up', side: `left:${pc(592, 1084)}`, part: 'Mirrors', by: 'Zeiss SMT' },
      { at: 'dn end', side: `right:${pc(1084 - 510, 1084)}`, part: 'Wafer stage', by: 'clamps by ASML' },
      { at: 'dn', side: `left:${pc(663, 1084)}`, part: 'Light source', by: 'ASML, with <span>Trumpf’s laser</span>' },
    ],
  },
  source: {
    file: 'euv-parts-source', size: [1494, 1327], box: [1494, 1327], cls: 'lp-src',
    alt: 'An EUV light source cut open from top to bottom. A red laser comes up through a hole in a bowl-shaped mirror and meets a drop of tin, and a violet cone of light narrows to the exit at the top',
    leads: [[[250, 1327], [250, 1262], [520, 1112]], [[1360, 1327], [1360, 1000]]],
    labels: [
      { at: 'dn', side: 'left:0', part: 'Collector mirror', by: 'Zeiss SMT' },
      { at: 'dn mid', side: 'left:49.5%', part: 'Laser', by: 'Trumpf' },
      { at: 'dn end', side: 'right:0', part: 'Droplet generator', by: 'ASML' },
    ],
    caption: 'The light source cut open. The droplets are drawn far larger than they are, and most pipes and pumps are left out.',
  },
  laser: {
    file: 'euv-parts-laser', size: [1042, 901], box: [1042, 901], cls: 'lp-las',
    alt: 'Four large gray blocks with round fans on top stand below a stone floor. A red laser beam rises from them through the floor to a steel light source',
    leads: [[[180, 901], [180, 706]]],
    labels: [{ at: 'dn', side: 'left:0', part: 'Amplifiers', by: 'Trumpf' }],
    caption: 'Trumpf’s laser and, on the floor above it, the light source. The beam, drawn in red, is invisible. Not to scale.',
  },
  mirror: {
    file: 'euv-parts-mirror', size: [1085, 778],
    alt: 'A round, slightly hollow mirror on a block of brown glass-ceramic',
    caption: 'One of the mirrors that shrink the mask’s image onto the wafer, in a standard scanner.',
  },
  stage: {
    file: 'euv-parts-stage', size: [521, 358], cls: 'lp-crop',
    alt: 'Two square stages on a dark stone table, each with a wafer. A round measuring head stands over the left one, and a violet line of light comes down on the right one',
    caption: 'The two wafer stages. One wafer is measured while the other is printed.',
  },
};

module.exports = {
  has: (id) => Object.prototype.hasOwnProperty.call(PICTURES, id),
  file: (id) => PICTURES[id].file,
  // the body of a figure of type "picture"
  figure: (id) => pic(PICTURES[id]),
  // the row a part opens with: its picture, then its heading (html) and its maker's line. The build adds the paragraph and </div>
  open: (part, heading, esc) => `<div class="lp-r">`
    + (part.picture ? `<figure class="lp-p">${pic(PICTURES[part.picture])}<figcaption>${PICTURES[part.picture].caption}</figcaption></figure>` : '')
    + heading + `<p class="lp-m"><b>${esc(part.by)}</b>${part.in ? ` ${esc(part.in)}` : ''}</p>`,
  // what is wrong with a chapter's "machineParts", for the content check. heads: its "###" headings as written
  problems: (parts, heads) => {
    if (parts === undefined) return [];
    if (!Array.isArray(parts)) return ['"machineParts" should be a list'];
    return parts.flatMap((p, i) => {
      const at = `"machineParts" row ${i + 1}`;
      if (!p || !p.of || !p.by) return [`${at} needs "of", the heading of its part, and "by", its maker`];
      return (heads.includes(p.of) ? [] : [`${at} names "${p.of}", which is no "###" heading of the chapter`])
        .concat(p.picture && !(Object.prototype.hasOwnProperty.call(PICTURES, p.picture) && PICTURES[p.picture].caption) ? [`${at} names the picture "${p.picture}", which build/machine-parts.js does not have`] : []);
    });
  },
};
