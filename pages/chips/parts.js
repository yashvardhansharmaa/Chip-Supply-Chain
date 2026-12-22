/* What each part of a chip says when it is pointed at (client/parts.js), made from data.js, so every figure and firm is the data's own and
   its sources stand on the chip's plate. { slug: { kind: [one of them, all of them, line, line] } }. A word in [key|word] opens the
   glossary. A kind a chip has no part for says so, where the data does. */
'use strict';
const NAMES = /as (?:SemiAnalysis|Epoch AI) reports|per Epoch AI/;
// the parts beside or under the compute dies, by chip: which of layout.base, what kind, one, all, and what they are for
const IO = { rubin: [['io', 'I/O die', 'I/O dies', 'Links to other chips']], '950dt': [['io', 'I/O die', 'I/O dies']], '950pr': [['io', 'I/O die', 'I/O dies']], jalapeno: [['io', 'I/O die', 'I/O dies']],
  'tpu-v7': [['io', 'Die for links', '']], 'tpu-8t': [['io', 'Die for links', '']], 'tpu-8i': [['io', 'Die for links and collectives', '']],
  mi355x: [['io', 'I/O die', 'I/O dies', 'Under the compute dies']], mi325x: [['io', 'I/O die', 'I/O dies', 'Under the compute dies']], mi300x: [['io', 'I/O die', 'I/O dies', 'Under the compute dies']],
  mi455x: [['fc', 'Fabric and cache die', 'fabric and cache dies', 'Under the compute dies'], ['io', 'I/O die', 'I/O dies']], 'mtia-300': [['io', 'Network die', 'network dies']], 'mtia-400': [['io', 'Network die', 'network dies'], ['ct', 'Control die', '', 'Links to the host']] };
// which of the base dies are of which kind, for the two chips that have two kinds
const WHICH = { mi455x: ['fc', 'fc', 'io', 'io'], 'mtia-400': ['ct', 'io', 'io'] };

module.exports = (chips, plates) => {
  const all = {};
  chips.forEach((c) => {
    const L = c.layout, p = plates[c.slug], o = {}; if (!L) return;
    const by = (t) => (NAMES.exec(t || '') || [''])[0].replace('per Epoch AI', 'as Epoch AI reports'), join = (l) => l.filter(Boolean).join(', '), clean = (t) => String(t || '').replace(/,? (?:as|per) (?:SemiAnalysis|Epoch AI)(?: reports.*)?$/, '').replace(/\s*\([^()]*\)$/, '').trim();
    const fab = p.foundry.replace(/ of (?:China|Taiwan)/g, ''), nodes = p.foundry ? p.node.replace(p.foundry + ' ', '') : p.node, two = /^(\S+(?: nm)?) for the (?:eight )?compute dies?(?: and (\S+(?: nm)?) for the )?/.exec(nodes);
    const node = two ? two[1] : clean(nodes.split('. ')[0]).replace(/, (?:from|a) .*$/, (t) => (/\d+ nm-class/.exec(t) || []).map((x) => ', ' + x).join('')), node2 = two && two[2] || '';
    const made = (n) => join([(fab ? fab + ' ' : '') + n.replace(/^(\d+ nm|[^\s,]+)/, '[node|$1]'), by(p.foundryBy || p.node)]);
    const die = fab || node ? [node ? made(node) : fab].concat(fab ? [] : 'Maker not published') : ['Maker and node not published'], nd = (L.dies || []).length, sram = c.onchip ? (c.gb < 1 ? c.gb * 1000 + ' MB' : c.gb + ' GB') + ' of [sram|SRAM] on the ' + (L.waferScale ? 'wafer' : 'die') : '';
    o.die = L.waferScale ? ['Wafer-scale [die|die]', '', ...die, sram] : ['Compute [die|die]', nd > 1 ? nd + ' compute [die|dies]' : '', ...die, sram];
    // the memory: its type, how many stacks and how much, and whose
    const hb = (L.hbm || []).filter((h) => !h.inactive).length, t = clean(p.memType.split('. ')[0]).replace(/, (\d+)-high$/, ', $1-high').replace(/, which Huawei calls its own HBM$/, ', Huawei’s HBM').replace(/, generation not published$/, ''), un = p.unit || 'stacks';
    if (hb) o.hbm = [t.replace(/HBM\w*/, '[hbm|$&]'), '', c.stacks != null ? c.stacks + ' ' + un + ', ' + c.gb + ' GB' : c.gb + ' GB, number of ' + un + ' not published',
      c.slug === 'maia-200' ? 'Stack count from its photograph' : /Epoch AI judges it closer to LPDDR/.test(p.memType) ? 'Epoch AI judges it closer to LPDDR' : by(p.memType) ? 'Memory type from SemiAnalysis' : (p.cite.table.length && c.slug !== '910c' ? 'Stack count from SemiAnalysis' : ''),
      /generation not published/.test(p.memType) ? 'Generation and maker not published' : p.sup.length ? p.sup.map((s) => s[0]).join(' and ') + (p.sup.length === 1 ? ', and possibly others' : '') : 'Maker not published'];
    else o.hbm = ['No [hbm|HBM]', '', sram || (/^(\w+) on the board, with (\d+ MB) on the chip$/.exec(p.memType) || []).slice(1).reduce((a, x, i) => a + (i ? ', and ' + x + ' of [sram|SRAM] on the die' : c.gb + ' GB of ' + x + ' on the board'), '')];
    if ((L.hbm || []).some((h) => h.inactive)) o.off = ['Sixth HBM site', '', 'Filled but not active'];
    (IO[c.slug] || []).forEach((q) => { const n = (WHICH[c.slug] || L.base.map(() => q[0])).filter((k) => k === q[0]).length; o[q[0]] = [q[1], n > 1 ? n + ' ' + q[2] : '', q[3], node2 ? made(node2) : c.slug === 'rubin' ? '' : fab && !/^950/.test(c.slug) && !/^(tpu|mtia)/.test(c.slug) ? fab : 'Maker not published']; });
    if (!o.io && c.slug && p.compute && !p.other) o.io = ['No separate I/O die', ''];
    // what joins them, and what is under it all
    const ni = L.interposer ? 1 : (L.interposers || []).length, k = /CoWoS(?:-\w)?/.exec(p.pkg), what = join([k ? (p.asm === 'TSMC' ? 'TSMC ' : '') + '[cowos|' + k[0] + ']' + (/version not stated/.test(p.pkg) ? ', version not stated' : /organic/.test(p.pkg) ? ', organic' : '') : '', by(p.pkg)]);
    if (ni) o.ip = ['[interposer|Interposer]', ni > 1 ? ni + ' [interposer|interposers]' : '', what || (/of silicon/.test(p.ipNote) ? 'Silicon' : ''), k && p.asm === 'TSMC' ? '' : p.asm ? 'Packaged by ' + p.asm : what || /of silicon/.test(p.ipNote) ? 'Assembler not published' : 'Material and assembler not published'];
    else o.ip = /^950/.test(c.slug) ? ['[interposer|Interposer]', '', 'Huawei has not published what joins the parts'] : ['No [interposer|interposer]', ''];
    if (/CoWoS-L/.test(p.pkg)) o.br = ['[silicon bridge|Silicon bridges]', '', p.asm, 'Number and placement not published'];
    o.sub = L.substrate ? ['Package [substrate|substrate]', '', L.noBoard ? 'Size not published' : L.substrate[0] + ' × ' + L.substrate[1] + ' mm' + (p.est ? ', estimated' : ''), 'Maker not published'] : ['No package [substrate|substrate]', ''];
    Object.keys(o).forEach((q) => { o[q] = o[q].filter((x, i) => i < 2 || x); }); if (WHICH[c.slug]) o.base = WHICH[c.slug]; all[c.slug] = o;
  });
  return all;
};
// every sentence, for the checks in qa/scripts
module.exports.lines = (all) => [...new Set(Object.values(all).flatMap((o) => Object.keys(o).filter((k) => k !== 'base').flatMap((k) => o[k])))].filter(Boolean).map((t) => t.replace(/\[[\w -]+\|([^\]]+)\]/g, '$1'));
// the same with each line written once: { s: lines, c: { slug: { kind: [numbers of lines] } } }
module.exports.pack = (all) => { const s = [''], n = (t) => { if (s.indexOf(t) < 0) s.push(t); return s.indexOf(t); }, c = {}; Object.keys(all).forEach((k) => { c[k] = {}; Object.keys(all[k]).forEach((q) => { c[k][q] = q === 'base' ? all[k][q] : all[k][q].map(n); }); }); return { s, c }; };
