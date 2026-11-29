#!/usr/bin/env node
/* FORWARD DATES THAT HAVE PASSED (28 Nov 2026), a content check that only warns. build/build.js prints its list under a
   heading in dist/build-report.txt, and node build/validate.js prints it above its last line. It never fails a build.

   What it lists: every sentence in content/*.md (front matter and body) and every text field in data/*.json and data/*.md
   that states an expectation for a period that has ended by the build date. "Due in the fourth quarter of 2026", "by the
   end of 2026", "later in 2026", "later that year", "in the second half of 2026", "expected in 2026", "planned for 2026",
   "suspended until 27 January 2027". Each line of the list gives the file, the line, the period, the day it ended and the
   sentence, for a person to source what happened. It rewrites nothing.

   How a sentence is judged. A period is a quarter, a half, a month, a day or a year with its year written out ("later
   that year" takes the year the sentence last named). A period counts when
     - it ended before the build date and on or after FLOOR (older history is told in the past tense already, as in
       qa/scripts/check-dates.js), and
     - the sentence looks forward to it: "by", "until", "through" or "before" stands right before it, or it is "later in"
       a year, or one of the CUE words (due, expected, plans, would, will, on track, suspended, extended ...) comes before
       it in the same sentence, at most REACH characters back.
   A period that only dates the statement ("said in July 2026", "since 19 November 2026", "published on ...") is left out.
   The check errs toward listing: a sentence that is still true as history is marked once and stays quiet.

   Marking a line as checked. Once a person has confirmed what happened and the words are right as they stand:
     - in a chapter's body, put {{checked:YYYY-MM-DD}} at the end of the paragraph's line (the build drops the marker from
       the page, as it reads {{figure:<id>}} lines; build/validate.js accepts it);
     - in JSON (a chapter's front matter or data/*.json), add "forwardChecked": "YYYY-MM-DD" to the object that holds the
       text, beside the field.
   The date is the day of the check. A marker quiets only the periods that had ended by that day, so a sentence that also
   looks forward to a later period is listed again when that one ends.

   usage: node build/forward-dates.js [--today YYYY-MM-DD] [--root <dir>]   (the build date can be set, to see what a later
   build will list) */
'use strict';
const fs = require('fs');
const path = require('path');

const FLOOR = '2026-01-01';
const REACH = 110;
const MARK = /\{\{checked:(\d{4}-\d\d-\d\d)\}\}/g; // also in build/validate.js and parseChapter in build/build.js
const KEY = 'forwardChecked';
// data files that hold no sentences of the site's own: titles copied from sources, the tier list, exchange rates
const SKIP_FILES = new Set(['bibliography.json', 'source-tiers.json', 'fx-rates.json']);
// fields that are addresses, ids or dates, never sentences
const SKIP_KEYS = new Set(['url', 'source', 'sources', 'id', 'event', 'date', 'href', 'src', 'costSources', 'chinaSources', 'usSources', 'testSources', 'whySources', KEY]);

const pad = (n) => String(n).padStart(2, '0');
const MONTHS = ['january', 'february', 'march', 'april', 'may', 'june', 'july', 'august', 'september', 'october', 'november', 'december'];
const MNAMES = 'January|February|March|April|May|June|July|August|September|October|November|December';
const monthEnd = (y, m) => `${y}-${pad(m)}-${pad(new Date(Date.UTC(+y, m, 0)).getUTCDate())}`;
const ORD = { first: 1, second: 2, third: 3, fourth: 4, '1st': 1, '2nd': 2, '3rd': 3, '4th': 4 };
const yy = (s) => (String(s).length === 2 ? '20' + s : String(s));

// each kind of period: how it is written and the day it ends. Tried in this order, each on the text the earlier ones left
// (a matched stretch is blanked, so "the fourth quarter of 2026" is not also read as "of 2026"). self: the words look
// forward by themselves ("later in 2026"). A year alone is read only after one of the prepositions judge() knows
const PERIODS = [
  { re: /\b(first|second|third|fourth|1st|2nd|3rd|4th)[ -]quarter(?: of| in)? (20\d\d)\b/gi, end: (m) => monthEnd(m[2], ORD[m[1].toLowerCase()] * 3) },
  { re: /\bQ([1-4])(?: of)? (20\d\d)\b/g, end: (m) => monthEnd(m[2], m[1] * 3) },
  { re: /\b([1-4])Q ?(20\d\d|\d\d)\b/g, end: (m) => monthEnd(yy(m[2]), m[1] * 3) },
  { re: /\b(first|second) half of (20\d\d)\b/gi, end: (m) => monthEnd(m[2], ORD[m[1].toLowerCase()] * 6) },
  { re: /\bH([12]) (20\d\d)\b/g, end: (m) => monthEnd(m[2], m[1] * 6) },
  { re: /\b([12])H ?(20\d\d|\d\d)\b/g, end: (m) => monthEnd(yy(m[2]), m[1] * 6) },
  { re: /\b(?:later|earlier) in (20\d\d)\b/gi, end: (m) => `${m[1]}-12-31`, self: true },
  { re: /\b(?:the )?end of (20\d\d)\b/gi, end: (m) => `${m[1]}-12-31` },
  { re: /\byear[- ]end (20\d\d)\b/gi, end: (m) => `${m[1]}-12-31` },
  { re: /\b(early|mid|late)[- ](?:in )?(20\d\d)\b/gi, end: (m) => ({ early: `${m[2]}-04-30`, mid: `${m[2]}-08-31`, late: `${m[2]}-12-31` }[m[1].toLowerCase()]) },
  { re: new RegExp(`\\b(\\d{1,2}) (${MNAMES}) (20\\d\\d)\\b`, 'g'), end: (m) => `${m[3]}-${pad(MONTHS.indexOf(m[2].toLowerCase()) + 1)}-${pad(m[1])}` },
  { re: new RegExp(`\\b(${MNAMES}) (20\\d\\d)\\b`, 'g'), end: (m) => monthEnd(m[2], MONTHS.indexOf(m[1].toLowerCase()) + 1) },
  // "later that year", "by the end of the year": the year is the one the sentence last named before it
  { re: /\blater (?:that|this|in the) year\b/gi, end: (m, before) => yearBefore(before), self: true },
  { re: /\b(?:the )?end of (?:the|that|this) year\b|\byear[- ]end\b/gi, end: (m, before) => yearBefore(before) },
  { re: /(?<=\b(?:in|for|during|within|from|by|through|throughout|until|before|to) )(20\d\d)\b(?![-,]\d)/gi, end: (m) => `${m[1]}-12-31` },
];
const yearBefore = (before) => { const y = before.match(/\b20\d\d\b/g); return y ? `${y[y.length - 1]}-12-31` : null; };
const CUE = /\b(?:due|expect(?:s|ed|ing)?|plan(?:s|ned|ning)?|will|would|aim(?:s|ed|ing)?|target(?:s|ed|ing)?|scheduled|slated|set to|on track|forecast(?:s|ed)?|project(?:s|ed)|anticipat(?:es?|ed|ing)|intend(?:s|ed)?|promis(?:es?|ed)|is to|are to|was to|were to|to (?:begin|start|follow|open|ship|launch|deploy)|suspend(?:s|ed)|stay(?:s|ed)?|paus(?:es|ed)|extend(?:s|ed)|deadline|last day|licen[cs]e|generally available|dated (?:it|the|its))\b/gi;
// the words right before a period that make it the date of the statement, or the day something began
const DATES_THE_SAYING = /\b(?:said|says|reported|announced|wrote|published|noted|told|found|judged|warned|stated|estimated|forecast|counted|issued|released|updated|signed|filed|since|dated)$/i;
// a verb in the present tense that puts an end or a start "on" a day: "the stay ends on 9 November 2026"
const TURNS_ON = /\b(?:ends?|expires?|lapses?|returns?|resumes?|(?:is|are) due(?: to end)?|takes? effect|begins?|starts?)$/i;
// the words between a preposition and its period that carry no meaning of their own
const FILLER = /(?:^|\s)(?:the|about|around|roughly|at least|early|late|start of|middle of)$/i;

// is the period at [at, at + len) of the sentence one the sentence looks forward to
function judge(sentence, at, len) {
  let before = sentence.slice(0, at).replace(/\s+$/, ''), f;
  const after = sentence.slice(at + len);
  while ((f = FILLER.exec(before))) before = before.slice(0, f.index).replace(/\s+$/, '');
  const w = /([A-Za-z]+)$/.exec(before), word = w ? w[1].toLowerCase() : '';
  const rest = w ? before.slice(0, w.index).replace(/[\s,]+$/, '') : before;
  // "by", "until", "through", "before": forward, unless the sentence opens on it ("By June 2026 Rapidus had raised ..."),
  // tells it as done ("had built ... by", "until 19 November 2026, when"), or names an end since replaced ("at first until")
  if (/^(?:by|until|through|throughout|before)$/.test(word)) {
    if (/^(?:but|and|so|yet|meanwhile)?$/i.test(rest)) return false;
    if (/\bat first$/i.test(rest) || /\bhad\b[^.]{0,90}$/i.test(rest)) return false;
    if (/^,? (?:when|after which)\b/.test(after) || /^,?(?: [A-Za-z’']+){0,3} (?:had|was|were)\b/.test(after)) return false;
    return true;
  }
  if (word === 'on') return TURNS_ON.test(rest) && !/\bhad been\b[^,.]{0,30}$/i.test(rest);
  if (/^(?:due|expected|planned|scheduled)$/.test(word)) return !/\bhad been$/i.test(rest);
  // "in", "for", "during", "within", "to", "from": forward when a cue word comes before, close by
  if (!/^(?:in|for|during|within|to|from)$/.test(word)) return false; // "its September 2026 outlook", "the rule of 19 November 2026"
  if (DATES_THE_SAYING.test(rest)) return false;
  if (word === 'to' && /\b(?:year|years|months|quarter|weeks)$/i.test(rest)) return false; // an accounting period, "the year to March 2026"
  if (word === 'from' && /^ (?:to|until|through)\b/.test(after)) return false; // the start of a span, "from 28 November 2026 to ..."
  CUE.lastIndex = 0;
  let c;
  while ((c = CUE.exec(rest))) {
    if (rest.length - (c.index + c[0].length) > REACH) continue;
    if (/\bhad been $/i.test(rest.slice(0, c.index))) continue; // "had been due": already told as past
    return true;
  }
  return false;
}

// one sentence: the periods it looks forward to that have ended, each as { period, end }
function passedIn(sentence, today) {
  const out = [];
  let rest = sentence;
  for (const P of PERIODS) {
    P.re.lastIndex = 0;
    let m;
    const hits = [];
    while ((m = P.re.exec(rest))) hits.push(m);
    for (const h of hits) {
      const at = h.index, end = P.end(h, sentence.slice(0, at));
      rest = rest.slice(0, at) + ' '.repeat(h[0].length) + rest.slice(at + h[0].length); // later patterns do not read it again
      if (!end || end >= today || end < FLOOR) continue;
      if (P.self || judge(sentence, at, h[0].length)) out.push({ period: h[0], end, at });
    }
  }
  return out.sort((a, b) => a.at - b.at);
}

// prose from a line of Markdown or a JSON string: citations, link targets and addresses dropped, the words kept
const prose = (s) => String(s)
  .replace(MARK, ' ')
  .replace(/\(\[source\]\([^)]*\)\)/g, ' ')
  .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
  .replace(/https?:\/\/[^\s"')]+/g, ' ')
  .replace(/\*\*/g, '')
  .replace(/\s+/g, ' ').trim();
// sentences: a full stop, then a capital or a figure. "No. 59" and an initial ("U.S.") do not end one
const sentences = (text) => text.split(/(?<=[.!?])(?<!\bNo\.)(?<!\b[A-Z]\.)\s+(?=[A-Z0-9"“(])/).map((s) => s.trim()).filter(Boolean);
const short = (s) => (s.length > 230 ? s.slice(0, 228).trimEnd() + '…' : s);

// the periods of one text that have ended and that no marker covers
function findings(text, today, checkedOn) {
  const out = [];
  for (const s of sentences(prose(text))) for (const p of passedIn(s, today)) if (!(checkedOn && checkedOn > p.end)) out.push({ ...p, sentence: s });
  return out;
}

// a JSON value, walked for its strings: each with the nearest "forwardChecked" above it. The line is found in the raw text
function walkJSON(value, raw, rel, today, list, firstLine) {
  const lineOf = (str) => {
    const esc = JSON.stringify(str).slice(1, -1);
    let i = raw.indexOf(esc);
    if (i < 0) i = raw.indexOf(esc.slice(0, 48));
    return i < 0 ? firstLine : firstLine + raw.slice(0, i).split('\n').length - 1;
  };
  const visit = (v, key, checked) => {
    if (typeof v === 'string') {
      if (SKIP_KEYS.has(key) || v.length < 12 || !/\s/.test(v)) return;
      findings(v, today, checked).forEach((f) => list.push({ file: rel, line: lineOf(v), ...f }));
    } else if (Array.isArray(v)) v.forEach((x) => visit(x, key, checked));
    else if (v && typeof v === 'object') {
      const own = typeof v[KEY] === 'string' && /^\d{4}-\d\d-\d\d$/.test(v[KEY]) ? v[KEY] : checked;
      Object.keys(v).forEach((k) => visit(v[k], k, own));
    }
  };
  visit(value, '', null);
}

// lines of Markdown, each with its own {{checked:...}} marker
function walkLines(lines, rel, today, list, firstLine) {
  lines.forEach((line, i) => {
    if (!line.trim() || /^\s*\{\{figure:/.test(line) || /^\s*\|[-| ]+\|\s*$/.test(line)) return;
    let checked = null;
    for (const m of line.matchAll(MARK)) if (!checked || m[1] > checked) checked = m[1];
    findings(line.replace(/^#+\s*/, '').replace(/^\s*[-*]\s+/, ''), today, checked).forEach((f) => list.push({ file: rel, line: firstLine + i, ...f }));
  });
}

function forwardDates(root, today) {
  const list = [];
  const day = today || forwardDates.today();
  const cdir = path.join(root, 'content'), ddir = path.join(root, 'data');
  (fs.existsSync(cdir) ? fs.readdirSync(cdir).filter((f) => /\.md$/.test(f)).sort() : []).forEach((f) => {
    const rel = `content/${f}`, src = fs.readFileSync(path.join(cdir, f), 'utf8');
    const m = src.match(/^---json\s*\n([\s\S]*?)\n---\s*\n?/);
    if (!m) { walkLines(src.split('\n'), rel, day, list, 1); return; }
    try { walkJSON(JSON.parse(m[1]), m[1], rel, day, list, 2); } catch (e) { /* build/validate.js reports a front matter that does not parse */ }
    walkLines(src.slice(m[0].length).split('\n'), rel, day, list, m[0].split('\n').length);
  });
  (fs.existsSync(ddir) ? fs.readdirSync(ddir).sort() : []).forEach((f) => {
    if (SKIP_FILES.has(f)) return;
    const rel = `data/${f}`, raw = fs.readFileSync(path.join(ddir, f), 'utf8');
    if (/\.json$/.test(f)) { try { walkJSON(JSON.parse(raw), raw, rel, day, list, 1); } catch (e) { /* reported by build/validate.js */ } }
    else if (/\.md$/.test(f)) walkLines(raw.split('\n'), rel, day, list, 1);
  });
  return [...new Set(list.map((x) => `${x.file}:${x.line}: "${x.period}" ended ${x.end}: ${short(x.sentence)}`))]; // a sentence that names one period twice is listed once
}
// the list as the report prints it, under its heading
forwardDates.report = (lines, today) => (lines.length
  ? [`forward dates that have passed: ${lines.length} sentence${lines.length === 1 ? '' : 's'} look${lines.length === 1 ? 's' : ''} forward to a period that had ended by ${today} (warnings, the build goes on; build/forward-dates.js says how to mark a checked line)`].concat(lines.map((l) => '  ' + l))
  : [`forward dates that have passed: none by ${today}`]);
forwardDates.MARK = MARK;
// the build date: the local day, as build/build.js dates its pages
forwardDates.today = () => { const d = new Date(); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`; };
module.exports = forwardDates;

if (require.main === module) {
  const arg = (n) => { const i = process.argv.indexOf('--' + n); return i > 0 ? process.argv[i + 1] : null; };
  const today = arg('today') || forwardDates.today();
  const root = path.resolve(arg('root') || path.join(__dirname, '..'));
  console.log(forwardDates.report(forwardDates(root, today), today).join('\n'));
}
