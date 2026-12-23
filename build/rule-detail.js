/* "The rule in detail" on Export Controls: a closed line under a main rule's paragraph, for a reader who needs the particulars and the printed page they rest on.
 * The words are in data/rule-details.json, by the entry's id: rows of { k: label, p: [{ t: text, s: section, c: [{ label, url }], d: day, e: another entry's id }], table: { head, rows } }.
 * One drawing serves the interactive timeline, the board's history and the plain page (23 Dec 2026). */
'use strict';
module.exports = (details, timeline) => {
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tie = (s) => esc(String(s).replace(/(\d) (nm|GB\/s|TB\/s|TPP|percent|mm|kg)\b/g, '$1\u00a0$2').replace(/(§§?) /g, '$1\u00a0').replace(/'/g, '\u2019'))
    .replace(/((?:\bitems? |\bTables? (?:\d+ and )?|\())(\d+-\d+)/g, '$1<span class="law-n">$2</span>'); // "item 17-2" is one item's number: build/keep-ranges.js leaves its hyphen
  const known = new Set(timeline.map((e) => e.id)), bad = [];
  Object.keys(details).forEach((id) => {
    if (!known.has(id)) bad.push(`${id}: no such entry in the timeline`);
    details[id].forEach((r) => {
      if (!r.k || !(r.p || []).length && !r.table) bad.push(`${id}: a row without a label or a line`);
      (r.p || []).forEach((p) => {
        if (!p.t) bad.push(`${id}, ${r.k}: an empty line`);
        if (p.e && !known.has(p.e)) bad.push(`${id}, ${r.k}: no such entry ${p.e}`);
        (p.c || []).forEach((c) => { if (!c.label || (c.url && !/^https?:\/\//.test(c.url))) bad.push(`${id}, ${r.k}: a citation without a label, or with a broken address`); });
      });
      if (r.table && r.table.rows.some((x) => x.length !== r.table.head.length)) bad.push(`${id}, ${r.k}: a table row of another length than its head`);
      if (!(r.p || []).some((p) => (p.c || []).length)) bad.push(`${id}, ${r.k}: nothing cited`);
    });
  });
  if (bad.length) throw new Error('data/rule-details.json\n  ' + bad.join('\n  '));
  const line = (p, to) => {
    // pages and parts of one source are joined by commas, one source and the next by a semicolon, and "p." is written once
    const part = (l) => /^(\d+$|p\. ?\d|(art|arts|item|items|Table|Tables|para|paras|annex|part)\b)/.test(l), page = (l) => /(^|, )p\. ?\d+$|^\d+$/.test(l);
    const L = (p.c || []).map((c, i, all) => ({ url: c.url, sep: !i ? '' : part(c.label) ? ', ' : '; ', label: i && page(all[i - 1].label) ? c.label.replace(/^p\. ?(?=\d+$)/, '') : c.label }));
    const cites = L.map((c) => c.sep + (c.url ? `<a class="law-c" href="${esc(c.url)}" target="_blank" rel="noopener">${tie(c.label)}</a>` : `<span class="law-s">${tie(c.label)}</span>`)) /* a source whose site is not on the list yet is named and not linked */.join('');
    const sec = p.s ? p.s.split(/(?<=,) /).map((x) => ` <span class="law-s">${tie(x)}</span>`).join('') : '';
    const other = p.e ? ` <a class="law-e" href="${esc(to(p.e))}">Entry</a>` : '';
    return `<p${p.d ? ' class="law-a"' : ''}>${p.d ? `<b class="law-day">${tie(p.d)}</b>` : ''}<span>${tie(p.t)}${sec} ${cites}${other}</span></p>`;
  };
  const table = (t) => `<table class="law-t"><thead><tr>${t.head.map((h) => `<th scope="col">${tie(h)}</th>`).join('')}</tr></thead><tbody>${t.rows.map((r) => `<tr${r[0] ? ' class="law-g"' : ''}>${r.map((x) => `<td>${tie(x)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
  return {
    has: (id) => !!details[id],
    /* to: an entry's id to its address on the page the detail stands on */
    html: (id, to) => (details[id] ? `<details class="law-d"><summary>The rule in detail</summary><dl class="law">${details[id].map((r) => `<div class="law-r"><dt>${tie(r.k)}</dt><dd>${r.table ? table(r.table) : ''}${(r.p || []).map((p) => line(p, to)).join('')}</dd></div>`).join('')}</dl></details>` : ''),
  };
};
