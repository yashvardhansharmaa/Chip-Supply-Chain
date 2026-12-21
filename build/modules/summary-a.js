/* Build module: SUMMARY_A — the map-first summary at #/summary-a.
 *
 * A world map drawn from the same coastline rings the 3D globe specimen uses
 * (specimens/globe.js is parsed at build time, so the two never drift), the
 * chain's main sites pinned on it, and one panel per country built from
 * the chapter cards, the country-share matrix, the supplier list and the
 * China revenue series. Nothing here is typed from memory: every figure is
 * computed from ctx.data or the chapter front matter.
 *
 * The projection is a plain equirectangular one, cropped to the window that
 * holds every town in the chain (Hillsboro in the west, Tokyo in the east).
 * The land is filled and the coast drawn on top, as on the globe specimen.
 */
'use strict';
const path = require('path');

/* ---------- the map window, in degrees ---------- */
const W0 = -130, W1 = 156, N0 = 72, S0 = -46;
const LON = W1 - W0, LAT = N0 - S0;
const VW = 1000, U = VW / LON, VH = +(LAT * U).toFixed(1);
const px = (lon) => +(((lon - W0) * U).toFixed(1));
const py = (lat) => +(((N0 - lat) * U).toFixed(1));
const pctX = (lon) => +((px(lon) / VW) * 100).toFixed(2);
const pctY = (lat) => +((py(lat) / VH) * 100).toFixed(2);

/* Where each marker sits when it cannot sit on its own country: East Asia and
 * north-west Europe are too crowded at this scale, so those nine markers are
 * fanned out over open water and joined to the country by a leader line. */
const NUDGE = { CN: [41, 101], KR: [52, 131], JP: [33, 146], TW: [14, 134], SG: [-12, 120], MY: [-7, 92], NL: [60, -12], DE: [41, 25] };

/* Which country each pinned town stands in. The towns and their coordinates
 * come from specimens/globe.js; only this mapping is editorial. */
const TOWN_CC = {
  Veldhoven: 'NL', Oberkochen: 'DE', Dresden: 'DE', Hsinchu: 'TW', Tainan: 'TW', Kaohsiung: 'TW',
  Icheon: 'KR', Pyeongtaek: 'KR', Kumamoto: 'JP', Yokkaichi: 'JP', Tokyo: 'JP',
  Shanghai: 'CN', Beijing: 'CN', Wuhan: 'CN', Shenzhen: 'CN', Hefei: 'CN',
  Penang: 'MY', Singapore: 'SG', Bengaluru: 'IN', 'Abu Dhabi': 'AE',
  Hillsboro: 'US', Phoenix: 'US', Austin: 'US', Boise: 'US'
};

const COUNTRY = {
  US: 'United States', NL: 'Netherlands', DE: 'Germany', JP: 'Japan', TW: 'Taiwan', KR: 'South Korea',
  CN: 'China', MY: 'Malaysia', SG: 'Singapore', GB: 'United Kingdom', IL: 'Israel', IN: 'India',
  FR: 'France', AT: 'Austria', CH: 'Switzerland', TH: 'Thailand', CA: 'Canada', IE: 'Ireland',
  IT: 'Italy', DK: 'Denmark', AE: 'UAE'
};
/* The nine the map pins, then the rest the data supports. */
const PRIMARY = ['US', 'NL', 'DE', 'JP', 'TW', 'KR', 'CN', 'MY', 'SG'];
const SECONDARY = ['GB', 'IL', 'IN', 'FR', 'AT', 'CH', 'TH'];

/* One stop per stage for the home map's route: a main site of the stage in the country that leads it, the first named on
 * the stage's chapter card (a leader's headquarters or main site). Editorial, like TOWN_CC. Since the merge of
 * 27 Oct 2026 Foundries and Fabs, led by TSMC, stands at Hsinchu, where the front end stood; Tainan, the old
 * foundry stop, is no longer on the route. Since 28 Oct 2026 each stop stands in its stage's leading country, so one list
 * drives a country's count, its cards and the stops it lights: Systems and Networking (led by the United States) at Santa
 * Clara, home of Nvidia, in place of Taipei (the cities as data/suppliers.json gives them). Test and Assembly stood at
 * Kaohsiung, home of ASE, in place of Penang, until 23 Nov 2026, when its card named Japan first (owner): it stands at
 * Tokyo, home of Advantest, the main provider of test tools. The build warns when a stop leaves its leading country.
 * The last two numbers place the numbered disc, in map units from its town. Since 21 Dec 2026 a disc sits on its town wherever
 * there is room (Veldhoven, Milpitas, Hsinchu, Icheon, Ashburn). Where towns crowd, the disc stands beside its town, in the
 * same country or in open water, and a leader line runs back to a dot on the town. No disc may stand on another country: the
 * discs were pushed apart by the code until then, which put Hsinchu's on the mainland, Icheon's in North Korea and Milpitas's
 * in Mexico. */
const STOPS = [
  ['design-and-eda', 'San Jose', 37.34, -121.89, 'US', 0, -35],
  ['silicon-and-wafers', 'Tokyo', 35.68, 139.69, 'JP', 4.1, 17.5],
  ['chemicals-gases-and-photoresist', 'Kawasaki', 35.53, 139.70, 'JP', 38.9, 39],
  ['lithography', 'Veldhoven', 51.42, 5.40, 'NL', 0, 0],
  ['photomasks-and-pellicles', 'Yokohama', 35.44, 139.64, 'JP', 39.1, -17.8],
  ['deposition-and-etch', 'Santa Clara', 37.35, -121.95, 'US', 35, -35],
  ['metrology-and-inspection', 'Milpitas', 37.43, -121.90, 'US', 0, 0],
  ['foundries-and-fabs', 'Hsinchu', 24.80, 120.97, 'TW', 0, 0],
  ['memory-and-hbm', 'Icheon', 37.28, 127.44, 'KR', 0, 0],
  ['advanced-packaging', 'Kaohsiung', 22.63, 120.30, 'TW', 37.1, 27.4],
  ['substrates-and-pcbs', 'Ogaki', 35.36, 136.62, 'JP', -20, 28.3],
  ['test-and-assembly', 'Tokyo', 35.68, 139.69, 'JP', 4.1, -17.6],
  ['systems-and-networking', 'Santa Clara', 37.35, -121.95, 'US', 35, 0],
  ['data-centers-and-power', 'Ashburn', 39.04, -77.49, 'US', 0, 0]
];
/* One line on what each country makes, in the words the chapters use. Editorial. */
const ROLE = {
  US: 'Designs most AI chips, and leads in design software and in the tools that deposit, etch and measure',
  NL: 'The only maker of EUV scanners, the machines that print the finest layers',
  JP: 'Wafers, photoresist, masks and the substrates that chips are packaged on',
  TW: 'Most of the capacity for leading-edge chips, and TSMC, which also packages AI chips',
  KR: 'Memory, including the high-bandwidth stacks that most AI accelerators use',
  DE: 'The optics inside every EUV scanner, and specialty chemicals',
  CN: 'The largest market for chipmaking tools, now building its own tools, memory and chips',
  MY: 'Test and assembly, the last stage before the server',
  SG: 'Test, assembly and mature-node fabs',
  GB: 'Arm and the other processor designs that most chips license',
  IL: 'Metrology and inspection tools, and chip design centers',
  AT: 'The mask writers and substrates that two chokepoints depend on'
};

/* Which chapter each matrix segment belongs to. */
const SEG_CH = {
  'EDA software': 'design-and-eda', 'Core IP': 'design-and-eda', 'AI accelerator design': 'design-and-eda',
  'Silicon wafers': 'silicon-and-wafers', Photoresist: 'chemicals-gases-and-photoresist',
  'Specialty gases': 'chemicals-gases-and-photoresist', 'EUV lithography tools': 'lithography',
  'DUV lithography tools': 'lithography', 'Deposition tools': 'deposition-and-etch', 'Etch and clean tools': 'deposition-and-etch',
  'Metrology & inspection tools': 'metrology-and-inspection', Photomasks: 'photomasks-and-pellicles',
  'Leading-edge logic manufacturing (<10 nm)': 'foundries-and-fabs',
  'Mature logic manufacturing (≥28 nm)': 'foundries-and-fabs',
  'DRAM manufacturing': 'memory-and-hbm', HBM: 'memory-and-hbm',
  'Advanced packaging (2.5D/3D)': 'advanced-packaging', 'Assembly, test and packaging (ATP)': 'test-and-assembly',
  'IC substrates': 'substrates-and-pcbs', 'Server assembly': 'systems-and-networking'
};

/* Short names for the strip, one word where possible. */
const SHORT = {
  'design-and-eda': 'Design', 'silicon-and-wafers': 'Silicon', 'chemicals-gases-and-photoresist': 'Chemicals',
  lithography: 'Litho', 'photomasks-and-pellicles': 'Masks', 'deposition-and-etch': 'Dep / etch',
  'metrology-and-inspection': 'Metrology', 'foundries-and-fabs': 'Foundry',
  'memory-and-hbm': 'Memory', 'advanced-packaging': 'Packaging', 'substrates-and-pcbs': 'Substrate',
  'test-and-assembly': 'Test', 'systems-and-networking': 'Systems', 'data-centers-and-power': 'Power'
};

const EQUIPMENT = ['Lithography', 'Deposition and etch', 'Metrology and inspection', 'Test', 'Advanced packaging and OSAT', 'Equipment subsystems and components'];

/* Where a stop's town label sits when the country is chosen. The label is 11 px Hanken Grotesk on a 16 px line with 1 px of
 * padding above and below and 4 px at the sides (18 px tall, 6.6 px a character plus 8: Fragment Mono's width, which the
 * label had until the visual pass of 27 Oct 2026, so the room kept for it is a little more than it needs). The map is drawn 1000 units wide
 * but shown at its column's width, so a label covers more of the map on a narrow screen: the sides are solved for the map as
 * a 1280 px laptop shows it (about 830 px wide), and anything wider has more room. The offsets match summary-a.css: 16 px
 * from the stop's center to a side label, 13 px to a label above or below, 11 px from center to center for the corner
 * labels. Right is the default; the rest are tried in this order when right would cover another stop, another label or the
 * edge of the map. Each entry gives the label's top-left corner. */
const LAB_MAP_PX = 830, LAB_S = VW / LAB_MAP_PX;
const LAB_H = 18 * LAB_S, LAB_GAP = 16 * LAB_S, LAB_V = 13 * LAB_S, LAB_C = 11 * LAB_S, LAB_IN = 8 * LAB_S;
const labW = (name) => (name.length * 6.6 + 8) * LAB_S;
const LAB = {
  r: (x, y, w) => [x + LAB_GAP, y - LAB_H / 2], l: (x, y, w) => [x - LAB_GAP - w, y - LAB_H / 2],
  d: (x, y, w) => [x - w / 2, y + LAB_V], u: (x, y, w) => [x - w / 2, y - LAB_V - LAB_H],
  rd: (x, y, w) => [x + LAB_GAP, y + LAB_C - LAB_H / 2], ru: (x, y, w) => [x + LAB_GAP, y - LAB_C - LAB_H / 2],
  ld: (x, y, w) => [x - LAB_GAP - w, y + LAB_C - LAB_H / 2], lu: (x, y, w) => [x - LAB_GAP - w, y - LAB_C - LAB_H / 2],
  dr: (x, y, w) => [x - LAB_IN, y + LAB_V], dl: (x, y, w) => [x + LAB_IN - w, y + LAB_V],
  ur: (x, y, w) => [x - LAB_IN, y - LAB_V - LAB_H], ul: (x, y, w) => [x + LAB_IN - w, y - LAB_V - LAB_H]
};
const LAB_ORDER = Object.keys(LAB);
/* A side for every stop's label. Only one country's labels show at a time, so each country is solved on its own:
 * every combination of sides is tried (at most five stops a country, and a costly start is dropped early) and the one that covers the
 * least is kept, counting the area a label lays over a stop (its own country's at the ringed size), past the edge
 * of the map (ten times; the first 16 px run into the gutter and cost nothing) or over another label (twenty times, since two
 * labels on top of each other cannot be read). A label nearer to another of the country's stops than to its own costs a flat
 * 400, because it reads as that stop's name (21 Dec 2026).
 * Where nothing overlaps, that is the first clear layout in preference order. Japan's and the Bay Area's stops sit
 * close to their neighbors, so the edge of a label over a dimmed stop is the best there is; the warning fires when
 * two labels touch or a layout covers far more of the stops. */
function labelSides(stops, VW, VH, warn) {
  const overlap = (a, b) => Math.max(0, Math.min(a[2], b[2]) - Math.max(a[0], b[0])) * Math.max(0, Math.min(a[3], b[3]) - Math.max(a[1], b[1]));
  const box = (s, side) => { const p = LAB[side](s.x, s.y, s.w); return [p[0], p[1], p[0] + s.w, p[1] + LAB_H]; };
  const sides = {};
  const byCC = {};
  stops.forEach((s) => { (byCC[s.cc] = byCC[s.cc] || []).push(s); });
  Object.keys(byCC).forEach((cc) => {
    const own = byCC[cc].slice().sort((a, b) => a.x - b.x || a.y - b.y);
    const gap = (o, b) => Math.hypot(Math.max(b[0] - o.x, 0, o.x - b[2]), Math.max(b[1] - o.y, 0, o.y - b[3])); // from a stop's center to a label's box
    const cost = (s, b, placed) => {
      let c = 0;
      const room = [-16 * LAB_S, 0, VW + 16 * LAB_S, VH], area = (b[2] - b[0]) * (b[3] - b[1]);
      c += 10 * Math.max(0, area - overlap(b, room));
      if (own.some((o) => o !== s && gap(o, b) < gap(s, b) - 2)) c += 400;
      stops.forEach((o) => { if (o === s) return; const r = (o.cc === cc ? 13 : 7) * VW / LAB_MAP_PX; c += overlap(b, [o.x - r, o.y - r, o.x + r, o.y + r]); }); // a chosen stop and its halo; another country's stop is a small dot then (summary-a.css)
      placed.forEach((p) => { c += 20 * overlap(b, p); });
      return c;
    };
    let best = null, bestCost = Infinity;
    const walk = (i, placed, sofar, acc) => {
      if (acc >= bestCost) return;
      if (i === own.length) { best = sofar; bestCost = acc; return; }
      LAB_ORDER.forEach((side) => { const b = box(own[i], side); walk(i + 1, placed.concat([b]), sofar.concat([side]), acc + cost(own[i], b, placed)); });
    };
    walk(0, [], [], 0);
    const boxes = own.map((s, i) => box(s, best[i]));
    const clash = boxes.reduce((a, b, i) => a + boxes.slice(i + 1).reduce((t, o) => t + overlap(b, o), 0), 0);
    if (clash > 0) warn('summary-a: two town labels for ' + cc + ' overlap by ' + Math.round(clash) + ' square units at best');
    else if (bestCost > 900) warn('summary-a: the town labels for ' + cc + ' cover ' + Math.round(bestCost) + ' square units of the map at best');
    if (process.env.CP_LABCOST) console.log('labels', cc, Math.round(bestCost), own.map((s, i) => s.key.split('-')[0] + ':' + best[i] + '@' + Math.round(s.x) + ',' + Math.round(s.y)).join(' '));
    own.forEach((s, i) => { sides[s.key] = best[i]; });
  });
  return sides;
}

module.exports = function (ctx) {
  const esc = ctx.esc, word = ctx.word, warn = ctx.warn, data = ctx.data;
  // the chokepoint mark (build/build.js chokeMark): readers see one rating word, and a stage that is not a chokepoint none
  const mark = ctx.chokeMark || ((o = {}) => `<span class="cpk${o.cls ? ' ' + o.cls : ''}"><i aria-hidden="true"></i>${o.word === false ? '' : 'Chokepoint'}</span>`);
  const chapters = data.chapters || [];
  const stages = chapters.filter((c) => c.stage); // the stages of the chain (build/stages.js); the economics chapter and the essay are not
  const cardCount = chapters.filter((c) => c.concentration).length; // only the stage chapters carry a stage card
  const matrix = (data.matrix || []).filter((r) => r.shares);
  const suppliers = data.suppliers || [];
  const exposure = data.exposure || [];
  const href = (ch) => (ch.id === 'geopolitics' ? '#/geopolitics' : '#' + ch.id);
  const byId = (id) => chapters.find((c) => c.id === id);
  const num = (v) => (Math.round(v) === v ? String(v) : String(Math.round(v * 10) / 10));
  // lower-case a label for use inside a sentence, leaving acronyms alone
  const lc = (s) => (/^[A-Z]{2,}\b/.test(s) ? s : s.charAt(0).toLowerCase() + s.slice(1));
  // a segment's name inside a sentence, with its symbols in words: "(≥28 nm)" reads "(28 nm and up)", "(<10 nm)" "(below 10 nm)",
  // "&" "and" (the writing check of 24 Nov 2026: no %, ≥, < or & in prose)
  const segProse = (s) => lc(String(s).replace(/\(≥\s*(\d+) nm\)/, '($1 nm and up)').replace(/\(<\s*(\d+) nm\)/, '(below $1 nm)').replace(/ & /g, ' and '));
  const lcCat = (s) => String(s).replace(/&/g, 'and').split(/\s+/)
    .map((w) => (/^[A-Z0-9]{2,}s?$/.test(w) ? w : w.toLowerCase())).join(' ');
  // the country names that take a definite article in a sentence
  const THE = { US: 1, NL: 1, GB: 1, AE: 1 };
  const theName = (cc, cap) => (THE[cc] ? (cap ? 'The ' : 'the ') : '') + (COUNTRY[cc] || cc);

  /* ---------------- the coastline, the towns: parsed from the globe specimen ---------------- */
  const src = ctx.read(path.join(ctx.root, 'specimens', 'globe.js')) || '';
  function block(name) {
    const i = src.indexOf('var ' + name + ' = [');
    if (i < 0) return null;
    const start = src.indexOf('[', i);
    let d = 0, j = start;
    for (; j < src.length; j++) { if (src[j] === '[') d++; else if (src[j] === ']') { d--; if (!d) { j++; break; } } }
    return src.slice(start, j);
  }
  function parseArray(name) {
    const b = block(name);
    if (!b) return null;
    try { return JSON.parse(b.replace(/\/\/[^\n]*/g, '').replace(/'/g, '"')); } catch (e) { return null; }
  }
  const LAND = parseArray('LAND');
  if (!LAND || LAND.length < 20) { warn('summary-a: could not read the land polygons from specimens/globe.js'); return { SUMMARY_A: '' }; }

  // SITES carry the chapter they belong to in a trailing comment; SUBS carry the firms.
  const sitesRe = /\['([^']+)',\s*(-?[\d.]+),\s*(-?[\d.]+),\s*(\d+)\][^\n]*\/\/\s*(\d+)\s+([^\n]*)/g;
  const subsRe = /\['([^']+)',\s*(-?[\d.]+),\s*(-?[\d.]+)\][^\n]*\/\/\s*([^\n]*)/g;
  const towns = [];
  let m, sb = block('SITES') || '';
  while ((m = sitesRe.exec(sb))) {
    const key = (m[6] || '').toLowerCase().replace(/^(advanced|data)\s+/, (w) => w).split(/\s+/)[0];
    const ch = chapters.find((c) => c.id.split('-')[0] === key || c.id.startsWith(key)) || chapters.find((c) => c.number === +m[5]); // match by the comment's first word, so renumbering never misassigns a town
    towns.push({ name: m[1], lat: +m[2], lon: +m[3], score: +m[4], sub: false, ch: ch || null, cc: TOWN_CC[m[1]] || '' });
  }
  sb = block('SUBS') || '';
  while ((m = subsRe.exec(sb))) towns.push({ name: m[1], lat: +m[2], lon: +m[3], score: 2, sub: true, note: m[4].trim(), ch: null, cc: TOWN_CC[m[1]] || '' });
  const sites = towns.filter((t) => !t.sub);
  if (sites.length !== 19) warn('summary-a: expected 19 main sites in globe.js, found ' + sites.length);
  towns.forEach((t) => { if (!t.cc) warn('summary-a: no country for the town ' + t.name); });

  /* ---------------- projection ---------------- */
  function unwrap(list) {
    const out = [[list[0][0], list[0][1]]];
    let prev = list[0][1];
    for (let i = 1; i < list.length; i++) {
      let lon = list[i][1];
      while (lon - prev > 180) lon -= 360;
      while (lon - prev < -180) lon += 360;
      out.push([list[i][0], lon]); prev = lon;
    }
    return out;
  }
  const paths = [];
  LAND.forEach((ring, i) => {
    let pts = unwrap(ring);
    const lons = pts.map((p) => p[1]);
    let lo = Math.min.apply(null, lons), hi = Math.max.apply(null, lons);
    if (lo > W1) { pts = pts.map((p) => [p[0], p[1] - 360]); lo -= 360; hi -= 360; }
    else if (hi < W0) { pts = pts.map((p) => [p[0], p[1] + 360]); lo += 360; hi += 360; }
    if (hi < W0 || lo > W1) return; // outside the window: the empty Pacific
    const lats = pts.map((p) => p[0]);
    if (Math.max.apply(null, lats) < S0 || Math.min.apply(null, lats) > N0) return;
    const d = pts.map((p, k) => (k ? 'L' : 'M') + px(p[1]) + ' ' + py(p[0])).join(' ') + 'Z';
    paths.push({ d: d, hole: i === 1 || i === 2 }); // rings 1 and 2 are the Black Sea and the Caspian
  });

  /* ---------------- the drawing ---------------- */
  let g = '';
  for (let lon = -120; lon <= 150; lon += 30) g += `<line x1="${px(lon)}" y1="0" x2="${px(lon)}" y2="${VH}" class="sa-grat"/>`;
  for (let lat = -40; lat <= 60; lat += 20) g += `<line x1="0" y1="${py(lat)}" x2="${VW}" y2="${py(lat)}" class="sa-grat${lat === 0 ? ' sa-eq' : ''}"/>`;
  const land = paths.filter((p) => !p.hole).map((p) => `<path d="${p.d}" class="sa-land"/>`).join('') +
    paths.filter((p) => p.hole).map((p) => `<path d="${p.d}" class="sa-sea"/>`).join('');

  // one anchor per country: the mean of the towns pinned there
  const anchors = {};
  PRIMARY.forEach((cc) => {
    const own = towns.filter((t) => t.cc === cc);
    if (!own.length) return;
    anchors[cc] = [own.reduce((a, t) => a + t.lat, 0) / own.length, own.reduce((a, t) => a + t.lon, 0) / own.length];
  });
  let leaders = '';
  PRIMARY.forEach((cc) => {
    const a = anchors[cc], n = NUDGE[cc];
    if (!a || !n) return;
    leaders += `<line x1="${px(a[1])}" y1="${py(a[0])}" x2="${px(n[1])}" y2="${py(n[0])}" class="sa-leader" data-cc="${cc}"/>`;
  });

  const svg = `<svg class="sa-svg" viewBox="0 0 ${VW} ${VH}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="World map of the countries that hold the AI chip supply chain.">` +
    `<rect x="0" y="0" width="${VW}" height="${VH}" class="sa-ocean"/>${g}${land}${leaders}</svg>`;

  const townDots = towns.map((t) => {
    const label = t.sub ? `${t.name}, building substitutes: ${t.note}` : `${t.name}, ${t.ch ? t.ch.title + (t.ch.band ? ' (' + t.ch.band + ' concentration)' : '') : ''}`;
    const d = t.sub ? 7 : 4 + t.score; // pin size follows the chokepoint score, as the globe's pin height does
    const live = PRIMARY.concat(SECONDARY).includes(t.cc); // a town whose country has no panel is a marker, not a button
    return `<span class="sa-town${t.sub ? ' sa-town--sub' : ''}"${live ? '' : ' data-dead="1"'} data-cc="${esc(t.cc)}" style="left:${pctX(t.lon)}%;top:${pctY(t.lat)}%;--d0:${d}px" title="${esc(label)}" aria-hidden="true"></span>`;
  }).join('');

  /* ---------------- per-country figures ---------------- */
  // a source's short name, for a share row's basis line: the bibliography's publisher, cut to the name readers know
  const SHORT_PUB = [[/CSET|Center for Security and Emerging Technology/, 'CSET'], [/Boston Consulting Group and Semiconductor Industry Association/, 'SIA and BCG'],
    [/Semiconductor Industry Association/, 'SIA'], [/Ministry of Economy, Trade and Industry/, 'METI'], [/filing by ([^)]+)\)/, '$1']];
  let BIB = {}; try { BIB = JSON.parse(require('fs').readFileSync(require('path').join(ctx.root || require('path').resolve(__dirname, '..', '..'), 'data', 'bibliography.json'), 'utf8')); } catch (e) { warn('summary-a: data/bibliography.json could not be read, so share rows name their source by its address'); }
  const whoOf = (u) => {
    const pub = String((BIB[u] || {}).publisher || '');
    for (const [re, to] of SHORT_PUB) { const m = re.exec(pub); if (m) return to.replace('$1', m[1] || ''); }
    return pub || String(u || '').replace(/^https?:\/\/(www\.)?/, '').split('/')[0];
  };
  const totalFirms = suppliers.length;
  // the name a row prints, where the matrix's own is wider than what its figure measures: CSET's 2019 photomask split covers
  // merchant mask shops only (SHORTSEG in build/modules/supplier-shares.js says the same on the ribbons)
  const SEG_NAME = { Photomasks: 'Merchant photomasks', 'DRAM manufacturing': 'DRAM' }; // IDC's DRAM split is of sales, by firm
  function country(cc) {
    const name = COUNTRY[cc] || cc;
    const named = chapters.filter((c) => (c.countries || []).some((x) => x.code === cc));
    const segs = matrix.filter((r) => r.shares[cc] != null).map((r) => {
      const rank = Object.keys(r.shares).filter((c) => /^[A-Z]{2}$/.test(c)).sort((a, b) => r.shares[b] - r.shares[a]).indexOf(cc) + 1; // among countries: Other and Other EU are groups
      const basis = r.basis || (/estimate/i.test((r.metric || '') + ' ' + (r.note || '').slice(0, 40)) ? 'estimate' : '');
      // a measured row names who measured it, so every row says where its figure comes from on a phone too, where the
      // method in the hover title cannot be read (28 Oct 2026): the publisher the row cites, or the original its method names
      const taken = /\btaken from ([A-Z][A-Za-z&]+)/.exec(r.method || '');
      const flag = basis === 'estimate' ? 'estimate' : basis === 'relayed' ? (r.relayedVia || 'reported by a third party') : basis === 'derived' ? 'computed'
        : taken ? taken[1] + ', via ' + whoOf(r.source) : whoOf(r.source);
      return { seg: SEG_NAME[r.segment] || r.segment, v: r.shares[cc], year: r.asOf || r.year, rank: rank, ch: SEG_CH[r.segment] || null, estimate: basis === 'estimate', capacity: /^capacity/i.test(r.metric || ''), flag: flag, method: r.method || '' };
    }).sort((a, b) => b.v - a.v);
    const firms = suppliers.filter((s) => s.country === cc);
    const cats = {};
    firms.forEach((f) => { cats[f.category] = (cats[f.category] || 0) + 1; });
    const topCats = Object.keys(cats).sort((a, b) => cats[b] - cats[a]).slice(0, 3);
    const lead = [];
    chapters.forEach((c) => (c.leaders || []).forEach((l) => { if (l.country === cc && lead.indexOf(l.name) < 0) lead.push(l.name); }));
    const top5 = named.filter((c) => c.band === 'Extreme').length;
    return { cc, name, named, segs, firms, topCats, leaders: lead, top5 };
  }
  const info = {};
  PRIMARY.concat(SECONDARY).forEach((cc) => { info[cc] = country(cc); });
  matrix.forEach((r) => { if (!SEG_CH[r.segment]) warn('summary-a: no chapter mapped for the matrix segment "' + r.segment + '"'); });

  // the stages each country leads (its first-named on the card), for the panel's meta line and the order of the country buttons
  const ledBy = {}; stages.forEach((c) => { const first = (c.countries || [])[0]; if (first) (ledBy[first.code] = ledBy[first.code] || []).push(c); });
  const metaOf = (cc) => {
    const led = ledBy[cc] || [], cp = led.filter((c) => c.chokepoint).length;
    const of = !cp ? '' : led.length === 1 ? ', a chokepoint' : cp === 1 ? ', one of them a chokepoint' : cp === led.length ? `, ${led.length === 2 ? 'both' : 'all'} chokepoints` : `, ${word(cp)} of them chokepoints`;
    return led.length ? `leads ${word(led.length)} stage${led.length > 1 ? 's' : ''}${of}` : `named on ${word(info[cc].named.length)} stage card${info[cc].named.length === 1 ? '' : 's'}`;
  };

  function panel(cc, open) {
    const d = info[cc];
    const top = d.segs[0];
    const subject = theName(cc, true);
    const lede = top
      ? `${subject} holds ${num(top.v)} percent of world ${top.capacity ? 'capacity' : 'sales'} in ${segProse(top.seg)}${top.rank === 1 ? ', more than any other country' : ''}. It is named on ${word(d.named.length)} of the ${word(cardCount)} stage cards.`
      : `${subject} is named on ${word(d.named.length)} of the ${word(cardCount)} stage cards${d.firms.length ? `, and ${word(d.firms.length)} of the ${totalFirms} firms in the supplier list ${d.firms.length > 1 ? 'are' : 'is'} based there` : ''}.`;

    // up to three segment shares: anything it leads, or holds a tenth of
    const shares = d.segs.filter((s) => s.rank === 1 || s.v >= 10).slice(0, 3).map((s) => {
      const ch = s.ch ? byId(s.ch) : null;
      // what was measured, the basis and the year under the segment ("sales by firms based there · CSET · 2019"), inside the row, so
      // a share of sales does not read as a share of factories (21 Dec 2026); the year sat under the share and
      // dropped onto the divider where a row had no basis line
      const basisLine = [s.capacity ? 'capacity in the country' : 'sales by firms based there', s.flag, s.year ? String(s.year) : ''].filter(Boolean).join(' · ');
      const inner = `<span class="sa-fact-k"${s.method ? ` title="${esc(s.method)}"` : ''}>${esc(s.seg)}${basisLine ? ` <em class="sa-est${s.estimate ? '' : ' sa-est--basis'}">${esc(basisLine)}</em>` : ''}</span><span class="sa-fact-v">${num(s.v)}%</span>`;
      return `<li class="sa-fact sa-fact--share"><span class="sa-fact-bar" style="--w:${Math.min(100, s.v)}%"></span>${ch ? `<a href="${href(ch)}">${inner}</a>` : `<span class="sa-fact-in">${inner}</span>`}</li>`;
    });

    // the stages it leads, every one, in the order a chip is made (the count above and the stops it lights are the same list:
    // 28 Oct 2026, when three cards hid Japan's fourth); a country that leads none, up to three cards that name it, hardest first
    const led = ledBy[cc] || [];
    const cards = (led.length ? led.slice().sort((a, b) => a.number - b.number) : d.named.slice().sort((a, b) => (b.bandRank || 0) - (a.bandRank || 0) || a.number - b.number).slice(0, 3)).map((c) => {
      const note = (c.countries.find((x) => x.code === cc) || {}).note || '';
      // a chokepoint's mark beside its name; any other stage's name stands alone
      return `<li class="sa-fact sa-fact--card"><a href="${href(c)}"><span class="sa-fact-k">${esc(c.title)}${c.chokepoint ? mark({ cls: 'sa-sc' }) : ''}</span>${note ? `<span class="sa-fact-note">${esc(note)}</span>` : ''}</a></li>`;
    });

    let china = '';
    if (cc === 'CN') {
      const geo = byId('geopolitics'), lit = byId('lithography');
      const first5 = stages.filter((c) => c.band === 'Extreme' && (c.countries || []).some((x) => x.code === 'CN') && c.chinaStatus)[0];
      const rows = [geo, lit, first5].filter((c, i, a) => c && c.chinaStatus && a.indexOf(c) === i);
      // the first sentence of each card's China line; the chapter link carries the rest
      const first = (s) => { const m2 = String(s).match(/^[\s\S]*?[.!?](?=\s+[A-Z"'(]|$)/); return (m2 ? m2[0] : String(s)).trim(); };
      china = `<div class="sa-china"><span class="label">Where China stands</span>${rows.map((c) => `<p><a href="${href(c)}">${esc(c.title)}</a> ${esc(first(c.chinaStatus))}</p>`).join('')}</div>`;
    }

    // the panel's foot names the firms only: its "N main sites" line came from the globe specimen's town list, which no source
    // backs and which disagreed with the route map's stops (expert review, 23 Nov 2026); the route map keeps its own stops
    const firmLine = d.firms.length
      ? `<a href="#/suppliers">${d.firms.length} firm${d.firms.length > 1 ? 's' : ''} in the supplier list${d.topCats.length ? (d.firms.length > 1 ? `. Largest group${d.topCats.length > 1 ? 's' : ''}: ` : ', in ') + d.topCats.map((c) => esc(lcCat(c))).join('; ') : ''}</a>`
      : '<span>No firm in the supplier list</span>';

    return `<article class="sa-panel" data-cc="${cc}"${open ? '' : ' hidden'}>
<header class="sa-panel-head"><span class="sa-panel-cc">${cc}</span><h4>${esc(d.name)}</h4></header>
${ROLE[cc] ? `<p class="sa-panel-meta">${metaOf(cc)}</p><p class="sa-panel-role">${esc(ROLE[cc])}</p>` : ''}
<p class="sa-panel-lede">${esc(lede)}</p>
<ul class="sa-facts">${shares.join('')}${cards.join('')}</ul>
${china}
<p class="sa-panel-foot">${firmLine}</p>
</article>`;
  }

  const DEFAULT_CC = ''; // the plate opens with no country chosen (the owner, 21 Oct 2026); set a code such as 'TW' to open on one
  // marker area is proportional to the number of chapter cards that name the country, with a floor big enough to tap
  const markers = PRIMARY.map((cc) => {
    const a = anchors[cc], n = NUDGE[cc] || a;
    if (!a) return '';
    const d = info[cc];
    const dia = Math.max(22, Math.round(8.25 * Math.sqrt(d.named.length)));
    return `<button type="button" class="sa-marker" data-cc="${cc}" data-hard="${d.top5 ? 1 : 0}" style="left:${pctX(n[1])}%;top:${pctY(n[0])}%;--d0:${dia}px" aria-pressed="${cc === DEFAULT_CC}" aria-label="${esc(d.name)}: named on ${d.named.length} of the ${cardCount} stage cards"><span class="sa-marker-dot"><span class="sa-marker-cc" aria-hidden="true">${cc}</span></span></button>`;
  }).join('');

  const chip = (cc) => `<button type="button" class="sa-chip${PRIMARY.indexOf(cc) < 0 ? ' sa-chip--minor' : ''}" data-cc="${cc}" aria-pressed="${cc === DEFAULT_CC}" title="${esc(info[cc].name)} is named on ${info[cc].named.length} of the ${cardCount} stage cards">${esc(info[cc].name)}<small>${info[cc].named.length}</small></button>`;
  const chips = `<div class="sa-chiprow"><span class="label">Pinned on the map</span><div class="sa-chipset" role="group" aria-label="Countries pinned on the map">${PRIMARY.map(chip).join('')}</div></div>`
    + `<div class="sa-chiprow"><span class="label">Also in the chain</span><div class="sa-chipset" role="group" aria-label="Other countries in the chain">${SECONDARY.map(chip).join('')}</div></div>`;

  // the panel shown when the reader clears the chosen country (click it again); src/modules/summary-a.js shows and hides it
  const nonePanel = `<article class="sa-panel sa-panel--none" data-cc="none"${DEFAULT_CC ? ' hidden' : ''}>
<header class="sa-panel-head"><h4>All countries</h4></header>
<p class="sa-panel-lede">Choose a country to see what it makes and which stages it leads.</p>
</article>`;
  const panels = nonePanel + PRIMARY.concat(SECONDARY).map((cc) => panel(cc, cc === DEFAULT_CC)).join('');

  /* ---------------- the chain in one strip ---------------- */
  const DEFAULT_STAGE = stages.filter((c) => c.band === 'Extreme')[0] || stages[0];
  const tiles = stages.map((c) => `<li><button type="button" class="sa-tile" data-id="${esc(c.id)}" data-band="${c.bandRank || 0}" aria-pressed="${c.id === DEFAULT_STAGE.id}"><span class="sa-tile-n">${String(c.number).padStart(2, '0')}</span><span class="sa-tile-bar"><i></i></span><span class="sa-tile-t">${esc(SHORT[c.id] || c.title)}</span><span class="sr-only">${esc(c.title)}, chokepoint score ${c.score} of 5</span></button></li>`).join('');
  const details = stages.map((c) => {
    const led = (c.leaders || []).slice(0, 4).map((l) => `<li><span class="sa-cc">${esc(l.country || '')}${l.parentCC ? ` · parent ${esc(l.parentCC)}` : ''}</span>${esc(l.name)}</li>`).join('');
    return `<div class="sa-stage-detail" data-id="${esc(c.id)}"${c.id === DEFAULT_STAGE.id ? '' : ' hidden'}>
<h4><span class="sa-tile-n">${String(c.number).padStart(2, '0')}</span>${esc(c.title)}<b class="sa-sc" data-band="${c.bandRank || 0}">${esc(c.band || '')}</b></h4>
<p>${esc(c.plain)}</p>
${led ? `<div class="sa-stage-leaders"><span class="label">Who leads</span><ul>${led}</ul></div>` : ''}
<p class="sa-stage-link"><a href="${href(c)}">Read ${esc(c.title)} →</a></p>
</div>`;
  }).join('');

  /* ---------------- four numbers ---------------- */
  const hardest = stages.filter((c) => c.band === 'Extreme');
  const euvRow = matrix.find((r) => /^EUV lithography/i.test(r.segment));
  const euvNL = euvRow ? euvRow.shares.NL : null;
  const euvMakers = suppliers.filter((s) => s.category === 'Lithography' && /EUV/.test(s.subcategory || '') && /scanner/i.test(s.subcategory || ''));
  const tkTW = sites.filter((t) => t.cc === 'TW' || t.cc === 'KR');
  const tkPct = Math.round((tkTW.length / sites.length) * 100);
  // the largest equipment vendor in the supplier list that also files a China share
  const expFirms = {};
  exposure.forEach((r) => { if (r.chinaShare != null && r.fyEnd) (expFirms[r.firm] = expFirms[r.firm] || []).push(r); });
  let bigTool = null;
  Object.keys(expFirms).forEach((f) => {
    const s = suppliers.find((x) => x.name === f);
    if (!s || EQUIPMENT.indexOf(s.category) < 0 || s.revenueUSDb == null) return;
    if (!bigTool || s.revenueUSDb > bigTool.rev) {
      const rows = expFirms[f].slice().sort((a, b) => (a.fyEnd < b.fyEnd ? -1 : 1));
      // its revenue as the Suppliers page prints it (build/build.js, revenueShown): about how much in dollars for a firm that files in
      // another currency, the filed figure for a dollar filer, and the earlier dollar figure for a firm with no filed revenue yet
      const rs = s.revenueShown || {};
      bigTool = { firm: f, rev: s.revenueUSDb, revText: rs.about || (rs.filed && /^\$/.test(rs.filed) ? rs.filed : '$' + num(s.revenueUSDb) + 'bn'), country: s.country, row: rows[rows.length - 1] };
    }
  });
  const litho = byId('lithography'), geoCh = byId('geopolitics');
  const numbers = [
    { n: word(hardest.length), s: `of the ${stages.length} stages are extreme chokepoints: the tallest bars in the strip above, from ${esc(hardest[0].title)} to ${esc(hardest[hardest.length - 1].title)}.`, href: '#chain', link: 'The chain' },
    euvMakers.length ? { n: word(euvMakers.length), s: `firm in the supplier list builds extreme ultraviolet scanners: ${euvMakers.map((s) => esc(s.name) + (s.city ? ' of ' + esc(s.city) : '')).join(' and ')}${euvNL != null ? `. The Netherlands holds ${num(euvNL)}% of that segment` : ''}.`, href: href(litho), link: 'Lithography' } : null,
    { n: tkPct + '%', s: `of the chain's ${sites.length} main sites are on Taiwan or in South Korea: ${tkTW.map((t) => esc(t.name)).join(', ')}.`, href: '#/geopolitics', link: 'Geopolitics' },
    bigTool ? { n: num(bigTool.row.chinaShare) + '%', s: `of ${esc(bigTool.firm)}'s revenue came from China in ${esc(bigTool.row.fiscalYear)}. It is the largest equipment vendor in the supplier list, at ${esc(bigTool.revText)} a year.`, href: '#/exposure', link: 'China revenue share' } : null
  ].filter(Boolean).map((k) => `<li class="sa-num"><b>${k.n}</b><p>${k.s}</p><a href="${k.href}">${k.link} →</a></li>`).join('');

  /* ---------------- the lead ---------------- */
  const codes = {};
  stages.forEach((c) => (c.countries || []).forEach((x) => { codes[x.code] = 1; }));
  const nCodes = Object.keys(codes).length;
  const lead = `An AI accelerator is made in ${word(stages.length)} stages spread across ${word(nCodes)} countries, and ${word(hardest.length)} of those stages are extreme chokepoints: a handful of firms, in one or two countries, hold them.`;

  const html = `<div class="sa">
<div class="view-head">
<h2>Where AI chips are made</h2>
<p class="dek">${esc(lead)}</p>
</div>

<section class="sa-mapwrap" aria-label="The chain, country by country">
<div class="sa-map-head">
<h3 class="sa-h">Pick a country</h3>
<p class="sa-sub">Copper pins mark the chain's ${word(sites.length)} main sites, taller where the stage is harder to replace; dark pins mark the ${word(towns.length - sites.length)} towns building substitutes. Where a coast is crowded, the marker sits offshore on a line back to its country.</p>
</div>
<div class="sa-grid">
<div class="sa-map"${DEFAULT_CC ? ` data-cc="${DEFAULT_CC}"` : ''}>
${svg}
<div class="sa-overlay">${townDots}${markers}</div>
</div>
<div class="sa-panels" aria-live="polite">${panels}</div>
<div class="sa-chips">${chips}</div>
<p class="sa-legend"><span class="sa-lg sa-lg--big"></span>Marker area: how many of the ${cardCount} stage cards name the country<span class="sa-lg sa-lg--hard"></span>Heavier ring: named by a stage of extreme concentration<span class="sa-lg sa-lg--pin"></span>Main site<span class="sa-lg sa-lg--sub"></span>Town building a substitute</p>
</div>
</section>

<section class="sa-strip">
<div class="sa-map-head">
<h3 class="sa-h">The chain in one strip</h3>
<p class="sa-sub">Bar height is the stage's concentration: Extreme, High or Moderate.</p>
</div>
<ol class="sa-tiles">${tiles}</ol>
<div class="sa-details">${details}</div>
</section>

<section class="sa-numbers">
<div class="sa-map-head"><h3 class="sa-h">Four numbers that matter</h3></div>
<ul class="sa-nums">${numbers}</ul>
</section>

<section class="sa-cta">
<a class="sa-cta-main" href="#chain">Read the whole chain, stage by stage <span>${stages.length} stages · ${chapters.length} chapters</span></a>
<p class="sa-cta-links"><a href="#/landscape">AI Chips</a> <a href="#/controls">Export Controls</a></p>
</section>
</div>`;

  // the atlas on the Suppliers page: the route of one chip, its strip of stops, and what each country makes, with its panel
  const stopOf = {}; STOPS.forEach((st) => { stopOf[st[0]] = st; });
  const routeStops = stages.map((c) => ({ c, st: stopOf[c.id] })).filter((x) => { if (!x.st) warn('summary-a: no stop for ' + x.c.id); return !!x.st; });
  routeStops.forEach((x) => { const first = ((x.c.countries || [])[0] || {}).code; if (first && first !== x.st[4]) warn(`summary-a: stop ${x.c.number} (${x.st[1]}) stands in ${x.st[4]}, but its card names ${first} first, so ${first}'s count and its lit stops disagree`); });
  // Each stop stands where STOPS puts it. The check below is on the narrowest map that numbers them: 690 px wide (a 768 px
  // window; under 761 px the stops are small dots, summary-a.css). Their boxes are what must not meet (the layout sweep measures
  // boxes), so two stops are clear once they are a stop's width apart on either axis. STOP_PX is a 22 px stop and 2 px of air;
  // the stops are 20 px below 1200 px, so this holds there too. If two stops meet after an edit the loop still parts them, and
  // the build warns, because a pushed stop can land on another country.
  const STOP_PX = 24, MIN_MAP = 690, STOP_D = STOP_PX * VW / MIN_MAP, EDGE = 12 * VW / MIN_MAP; // EDGE: a 20 px stop and its 2 px halo stay on the map
  const pos = routeStops.map((x) => [px(x.st[3]) + x.st[5], py(x.st[2]) + x.st[6]]);
  const want = pos.map((p) => p.slice());
  for (let it = 0; it < 500; it++) {
    let moved = false;
    for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
      const dx = pos[j][0] - pos[i][0], dy = pos[j][1] - pos[i][1];
      if (Math.abs(dx) >= STOP_D - 0.01 || Math.abs(dy) >= STOP_D - 0.01) continue;
      moved = true;
      const nx = STOP_D - Math.abs(dx), ny = STOP_D - Math.abs(dy); // the smaller push clears the pair
      if (nx <= ny) { const k = (dx > 0 || (dx === 0 && j > i) ? 1 : -1) * (nx / 2 + 0.05); pos[i][0] -= k; pos[j][0] += k; }
      else { const k = (dy > 0 || (dy === 0 && j > i) ? 1 : -1) * (ny / 2 + 0.05); pos[i][1] -= k; pos[j][1] += k; }
    }
    pos.forEach((p) => { p[0] = Math.max(EDGE, Math.min(VW - EDGE, p[0])); p[1] = Math.max(EDGE, Math.min(VH - EDGE, p[1])); });
    if (!moved) break;
  }
  pos.forEach((p, i) => { if (Math.hypot(p[0] - want[i][0], p[1] - want[i][1]) > 0.2) warn(`summary-a: route stop ${routeStops[i].c.number} (${routeStops[i].st[1]}) was pushed off the place STOPS gives it; set the crowded stops' offsets by hand and look at the map`); });
  for (let i = 0; i < pos.length; i++) for (let j = i + 1; j < pos.length; j++) {
    if (Math.abs(pos[j][0] - pos[i][0]) < STOP_D - 0.1 && Math.abs(pos[j][1] - pos[i][1]) < STOP_D - 0.1) warn(`summary-a: route stops ${routeStops[i].c.number} and ${routeStops[j].c.number} still touch on a ${MIN_MAP} px map`);
  }
  const posOf = {}; routeStops.forEach((x, i) => { posOf[x.c.id] = pos[i]; });
  const XY = (x) => posOf[x.c.id];
  const arc = (a, b) => { const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], L = Math.hypot(dx, dy) || 1, k = 0.18;
    return `M${a[0].toFixed(1)},${a[1].toFixed(1)} Q${(mx - dy / L * L * k).toFixed(1)},${(my + dx / L * L * k).toFixed(1)} ${b[0].toFixed(1)},${b[1].toFixed(1)}`; };
  let route = '', tails = '', dots = '', routeAt = ''; // routeAt: the same arcs town to town, for the phone's map, whose dots have no numbers and stand on their towns
  const AT = (x) => [px(x.st[3]), py(x.st[2])];
  routeStops.forEach((x, i) => {
    const a = XY(x), t = AT(x);
    if (i < routeStops.length - 1) { route += `<path class="sa-route" d="${arc(a, XY(routeStops[i + 1]))}"/>`; routeAt += `<path class="sa-route" d="${arc(t, AT(routeStops[i + 1]))}"/>`; }
    if (Math.hypot(a[0] - t[0], a[1] - t[1]) > 3) { // a stop beside its town keeps a line back to a dot on it
      tails += `<line class="sa-tail" data-cc="${x.st[4]}" x1="${t[0]}" y1="${t[1]}" x2="${a[0].toFixed(1)}" y2="${a[1].toFixed(1)}"/>`;
      dots += `<circle class="sa-tail-at" data-cc="${x.st[4]}" cx="${t[0]}" cy="${t[1]}" r="2.4"/>`;
    }
  });
  // the route's map is the summary map without its country markers' leader lines, which point at markers this map does not have
  const routeSvg = svg.replace(/<line [^>]*class="sa-leader"[^>]*\/>/g, '').replace('</svg>', `<g class="sa-routes sa-routes--disc">${route}${tails}${dots}</g><g class="sa-routes sa-routes--at">${routeAt}</g></svg>`);
  // the chosen country's stops carry their town names; the label sides are solved so none covers a stop or another label
  const sides = labelSides(routeStops.map((x) => { const a = XY(x); return { key: x.c.id, cc: x.st[4], x: a[0], y: a[1], w: labW(x.st[1]) }; }), VW, VH, warn);
  // a stop is a solid ink disc for a chokepoint, the Frontispiece home's solid balloon, as the key beside the map says, and an
  // ink ring for any other stage, which the key leaves unnamed (owner, 22 Nov 2026)
  const stopBtns = routeStops.map((x) => {
    const a = XY(x), lead = ((x.c.leaders || [])[0] || {}).name || '', side = sides[x.c.id] || 'r';
    return `<a class="sa-stop${x.st[4] === DEFAULT_CC ? ' is-on' : ''}" data-cc="${x.st[4]}" href="${href(x.c)}" style="left:${(a[0] / VW * 100).toFixed(2)}%;top:${(a[1] / VH * 100).toFixed(2)}%;--at-x:${pctX(x.st[3])}%;--at-y:${pctY(x.st[2])}%" data-place="${esc(x.st[1])}"${side === 'r' ? '' : ` data-lab="${side}"`} data-title="${esc(x.c.title)}" data-town="${esc(x.st[1])}, ${esc(COUNTRY[x.st[4]] || x.st[4])}" data-lead="${esc(lead)}"${x.c.chokepoint ? ' data-cpk="1"' : ''} aria-label="Stop ${x.c.number}, ${esc(x.c.title)}${x.c.chokepoint ? ', a chokepoint' : ''}: ${esc(x.st[1])}${lead ? ', led by ' + esc(lead) : ''}."><span>${x.c.number}</span></a>`;
  }).join('');
  // each chokepoint in the strip carries the mark's dot beside its number, as the stop above it is solid (the rail's mark)
  const strip = routeStops.map((x) => `<li><a class="sa-stopcard${x.st[4] === DEFAULT_CC ? ' is-on' : ''}" data-cc="${x.st[4]}"${x.c.chokepoint ? ' data-cpk="1"' : ''} href="${href(x.c)}"><span class="sa-stopcard-n">${String(x.c.number).padStart(2, '0')}${x.c.chokepoint ? mark({ word: false, cls: 'sa-bmk' }) + '<span class="sr-only">, a chokepoint,</span>' : ''}</span><span class="sa-stopcard-t">${esc(x.c.title)}</span><span class="sa-stopcard-w">${esc(x.st[1])}&nbsp;·&nbsp;${x.st[4]}</span></a></li>`).join('');
  const roleOrder = Object.keys(ROLE).filter((cc) => info[cc]).sort((a, b) => ((ledBy[b] || []).length - (ledBy[a] || []).length) || (info[b].named.length - info[a].named.length));
  // the country buttons keep the meta and the role line in their markup (the reference page reads them); each country's
  // panel beside the map prints them
  const roles = roleOrder.map((cc) => `<li><button type="button" class="sa-role" data-cc="${cc}" aria-pressed="${cc === DEFAULT_CC}"><span class="sa-role-name">${esc(COUNTRY[cc] || cc)}</span><span class="sa-role-meta">${metaOf(cc)}</span><span class="sa-role-line">${esc(ROLE[cc])}</span></button></li>`).join('');
  const ex = routeStops.find((x) => x.c.chokepoint);
  const key = ex ? `<p class="atlas-key"><span><i class="sa-kstop" data-cpk="1" aria-hidden="true">${ex.c.number}</i>Chokepoint</span></p>` : '';
  const homeMap = `<div class="sa sa--home sa--atlas">
<section class="atlas" id="the-route" aria-labelledby="atlas-h">
<div class="sup-sec-h atlas-h"><h2 id="atlas-h">The route of one chip</h2><p class="sup-sec-sub">The ${routeStops.length} stages of the chain, each pinned at a main site in the country that leads it</p></div>
<ul class="sa-roles" aria-label="Countries">${roles}</ul>
<div class="atlas-body">
<div class="sa-map sa-map--route"${DEFAULT_CC ? ` data-cc="${DEFAULT_CC}"` : ''}>${routeSvg}<div class="sa-overlay">${stopBtns}</div></div>
<div class="atlas-side">${key}<div class="sa-panels" aria-live="polite">${panels}</div></div>
<ol class="sa-strip-stops">${strip}</ol>
</div>
</section>
</div>`;
  return { SUMMARY_A: html, HOME_MAP: homeMap };
};
module.exports.ROLE = ROLE; // the Index's country cards read the same lines (build.js, LOOKUP_LIST)
