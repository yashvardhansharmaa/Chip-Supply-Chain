/* SUMMARY  — dist/summary/index.html, the short version of The Chain: the stages at a glance, a card per stage
   (its one-line summary, who leads, where China and the United States stand) and the two chapters that look across the chain.
   Everything is taken from the chapters' own front matter and "In short", so it never says more than a chapter does; every
   figure is cited in the chapter each card links to.
   The page carries two layouts of the same content: a screen layout in the site's own design (masthead, the chain at a
   glance, stage cards, the site footer), and a compact print layout that build/summary_pdf.py prints to
   dist/pdf/summary.pdf, the file the "Download a short summary" button on The Chain serves. Each layout is
   hidden in the other medium, so a change to the screen design never moves the PDF. build/build.js lists /summary/ in the
   sitemap. */
const SITE = require('../site.js');
const keepRanges = require('../keep-ranges.js');
const MH = require('../masthead.js'); // the app's masthead, as every readable page carries it (design round nine, revision 6)

module.exports = function (ctx) {
  const { fs, path, root, stages = [], chapters = [], geo, esc, pad, word, builtStr, pageDate, dayStr } = ctx;
  // the page's "Updated" day is the day its content last changed (page dates in build/build.js): written as DAY until the
  // page is hashed, then replaced, so a rebuild with no change in the chapters leaves the summary's day alone
  const DAY = '{{DAY:SUMMARY}}';
  // (the footer's words; the citation's toggle and place are the app's, and this page loads no app: build/modules/social.js staticFooter)
  const footerKey = require('./social.js').staticFooter(String(ctx.footerKey || '').split(`Updated ${builtStr}`).join(`Updated ${DAY}`));
  if (!stages.length) return {};
  const stageIds = new Set(stages.map((c) => c.id));
  const across = chapters.filter((c) => !stageIds.has(c.id)).concat(geo ? [geo] : []);
  const url = (id) => `${SITE.url}${id}/`;
  const short = (id) => `${SITE.host}/${id}/`;
  const noCites = (h) => String(h || '').replace(/<sup class="cite(?:-sep)?"[^>]*>[\s\S]*?<\/sup>/g, '').replace(/\s+([.,;:])/g, '$1');
  const firstPara = (h) => (noCites(h).match(/<p>[\s\S]*?<\/p>/) || [''])[0];
  const COUNTRY = { US: 'United States', NL: 'Netherlands', JP: 'Japan', KR: 'South Korea', TW: 'Taiwan', CN: 'China', DE: 'Germany', GB: 'United Kingdom', FR: 'France', AT: 'Austria', IL: 'Israel', CH: 'Switzerland', MY: 'Malaysia', SG: 'Singapore', BE: 'Belgium', IT: 'Italy', IE: 'Ireland', IN: 'India', MX: 'Mexico' };
  // readers see one rating word (owner, 22 Nov 2026): a stage in the Extreme band is a chokepoint, and any other stage carries
  // no word and no mark (build/build.js chokeMark draws the mark, a solid dot and the word)
  const isChoke = ctx.isChoke || ((b) => b === 'Extreme');
  const mark = (o = {}) => (ctx.chokeMark ? ctx.chokeMark(o) : `<span class="cpk${o.cls ? ' ' + o.cls : ''}"><i aria-hidden="true"></i>Chokepoint</span>`);
  const leaders = (c, n) => (c.leaders || []).slice(0, n);
  const card = (ch) => ch.meta.card || {};
  const sub = (ch) => (card(ch).substitutability || {}).band || '';
  // the band in the words the chapter cards and the share cards use (SUBWORD in build/build.js and build/modules/social.js)
  const SUBWORD = { 'Very hard': 'Very hard to substitute', Hard: 'Hard to substitute', Moderate: 'Moderately hard to substitute', Easy: 'Easy to substitute' };
  const subWords = (ch) => SUBWORD[sub(ch)] || `${sub(ch)} to substitute`;
  // the band in a table's column under "Substitutability": the card's words without "to substitute", so Moderate reads
  // "Moderately hard" as the key and the cards say it (28 Oct 2026)
  const subShort = (ch) => subWords(ch).replace(/ to substitute$/, '');
  // the favicon's tile, as the masthead draws it beside the name
  const TILE = '<svg class="wm-tile" viewBox="0 0 27 27" aria-hidden="true" focusable="false"><rect width="27" height="27" rx="6.1"/><path d="M9.8 4h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM14.8 4h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM4.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM9.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM19.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM4.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM9.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM14.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM19.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM9.8 19h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM14.8 19h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8z"/><path class="wm-lit" style="fill:#f2184f" d="M14.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8z"/></svg>';
  const conc = (ch) => card(ch).concentration || '';
  const title = 'The AI chip supply chain in brief';
  // the page's search title and description, from the approved list (build/page-titles.js); the visible h1 stays the title above
  const seo = require('../page-titles.js')('/summary/') || { title, description: `The ${word(stages.length)} stages of the AI chip supply chain in one read: who leads each, how concentrated it is, and where China and the United States stand. A four-page PDF is included.` };
  const dek = `The ${word(stages.length)} stages that turn sand and software into an AI accelerator: who leads each one, how concentrated it is, and where China and the United States stand.`;

  /* ---------- screen layout ---------- */
  const ladder = stages.map((ch, i) => {
    const who = leaders(card(ch), 2).map((l) => `${esc(l.name)}${l.country ? ` <span class="cc">${esc(l.country)}${l.parentCC ? ` · parent ${esc(l.parentCC)}` : ''}</span>` : ''}`).join('<span class="sep">, </span>');
    return `<li${isChoke(conc(ch)) ? ' data-cpk="1"' : ''}><a href="#s-${esc(ch.id)}"><span class="n">${pad(i + 1)}</span><span class="t">${esc(ch.title)}</span><span class="c">${isChoke(conc(ch)) ? mark() : ''}</span><span class="s">${esc(subShort(ch))}<span class="s-x"> to substitute</span></span><span class="who">${who}</span></a></li>`;
  }).join('');
  const nChoke = stages.filter((ch) => isChoke(conc(ch))).length;
  // a sourced figure on a card links its source, as a chapter's marks do (final QA C13): a leader's share its own url, and the
  // lede's first percentage the key fact that carries the same figure, when one does
  const srcLink = (u) => (u ? ` <a class="src-l" href="${esc(u)}" target="_blank" rel="noopener">Source</a>` : '');
  const ledeSrc = (ch) => {
    const fig = (String(ch.meta.oneLiner || '').match(/\d[\d,.]*\s(?:to\s\d[\d,.]*\s)?percent/) || [''])[0].replace(/^.*\sto\s/, '');
    const re = fig ? new RegExp('(?<![\\d.,])' + fig.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) : null; // "7 percent" never matches "17 percent"
    const k = re ? (ch.meta.keyFacts || []).find((f) => re.test(String(f.fact || ''))) : null;
    return k ? k.source : '';
  };
  // the cards mark each glossary term's first use, as the chapters do, and a term opens its definition (the script below; 28 Oct 2026)
  const gw = (h, used) => (ctx.glossaryWrap ? ctx.glossaryWrap(h, used) : h);
  const stageCards = stages.map((ch, i) => {
    const c = card(ch), used = new Set();
    const who = leaders(c, 3).map((l) => `<li><b>${esc(l.name)}</b>${l.country ? ` <span class="cc" title="${esc(COUNTRY[l.country] || l.country)}">${esc(l.country)}${l.parentCC ? ` · parent ${esc(l.parentCC)}` : ''}</span>` : ''}${l.share ? `<span class="share">${esc(l.share)}${srcLink(l.source)}</span>` : ''}</li>`).join('');
    const sides = [['China', c.chinaStatus], ['United States', c.usStatus]].filter((x) => x[1]);
    return `<article class="card"${isChoke(conc(ch)) ? ' data-cpk="1"' : ''} id="s-${esc(ch.id)}">
<p class="card-k"><span class="n">${pad(i + 1)}</span>Stage ${i + 1} of ${stages.length}</p>
<h3><a href="${url(ch.id)}">${esc(ch.title)}</a></h3>
${isChoke(conc(ch)) || sub(ch) ? `<p class="pills">${isChoke(conc(ch)) ? `<span class="pill pill-c">${mark()}</span>` : ''}${sub(ch) ? `<span class="pill">${esc(subWords(ch))}</span>` : ''}</p>` : ''}
${ch.meta.oneLiner ? `<p class="lede">${gw(esc(ch.meta.oneLiner), used)}${srcLink(ledeSrc(ch))}</p>` : ''}
${who ? `<div class="who-block"><p class="lbl">Who leads</p><ul>${who}</ul></div>` : ''}
${sides.length ? `<div class="sides">${sides.map(([k, v]) => `<div><p class="lbl">${k}</p><p>${gw(esc(v), used)}</p></div>`).join('')}</div>` : ''}
<p class="more"><a href="${url(ch.id)}">Read the chapter, with its sources</a></p>
</article>`;
  }).join('');
  const acrossCards = across.map((ch) => `<article class="card wide" id="s-${esc(ch.id)}">
<p class="card-k"><span class="n">${pad(ch.number)}</span>Across the chain</p>
<h3><a href="${url(ch.id)}">${esc(ch.title)}</a></h3>
${ch.meta.oneLiner ? `<p class="lede">${esc(ch.meta.oneLiner)}</p>` : ''}
${ch.inShort ? `<div class="short">${firstPara(ch.inShort)}</div>` : ''}
<p class="more"><a href="${url(ch.id)}">Read the chapter, with its sources</a></p>
</article>`).join('');

  const screen = `${MH.masthead('')}
<main class="scr">
<section class="hero">
<p class="eyebrow"><b>Summary</b> · the whole chain in one read</p>
<h1>${title}</h1>
<p class="dek">${esc(dek)}</p>
<p class="cta"><a class="btn" href="../pdf/summary.pdf" download="chip-supply-chain-summary.pdf">Download the PDF <span>4 pages</span></a><a class="btn ghost" href="${SITE.url}supply-chain/">Read the full chain</a></p>
<p class="meta">Updated ${DAY} · Every figure is cited in the chapter each card links to</p>
</section>
<section class="glance" aria-labelledby="glance-h">
<div class="sec-head"><h2 id="glance-h">The chain at a glance</h2><p><b>${nChoke} of ${stages.length}</b> stages are chokepoints: three or fewer firms can supply each one, or one firm holds more than 65 percent of it.</p></div>
<p class="key"><b>Substitutability</b> rates how hard it would be for a well-funded state or firm to build an alternative: Very hard, Hard or Moderately hard.</p>
<div class="ladder-head" aria-hidden="true"><span>Stage</span><span></span><span>Substitutability</span><span>Who leads</span></div>
<ol class="ladder">${ladder}</ol>
</section>
<section class="stages-s" aria-labelledby="stages-h">
<div class="sec-head"><h2 id="stages-h">The ${word(stages.length)} stages</h2><p>In the order a chip is made.</p></div>
<div class="grid">${stageCards}</div>
</section>
<section class="across-s" aria-labelledby="across-h">
<div class="sec-head"><h2 id="across-h">Across the chain</h2><p>Two chapters that are not stages. They look across all ${word(stages.length)}, at how the money for AI moves down the chain and at the contest over who controls it.</p></div>
<div class="grid two">${acrossCards}</div>
</section>
</main>
<footer class="site-footer scr">${footerKey}</footer>
<button class="to-top" type="button" data-show="0">Back to top</button>
<script src="../assets/terms.js"></script>
<script>/* the glossary pop-up, as on the chapters (src/app.js Tip): a term's definition on hover, focus or tap, a sheet on a phone */
(function(){var T=(window.CP_TERMS||{}).defs||{},tip=null,cur=null,hT=0;
function E(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function panel(){if(tip)return tip;tip=document.createElement('div');tip.className='gl-tip';tip.id='gl-tip';tip.setAttribute('role','tooltip');tip.hidden=true;document.body.appendChild(tip);tip.addEventListener('mouseenter',function(){clearTimeout(hT);});tip.addEventListener('mouseleave',later);return tip;}
function place(b){var t=panel();if(innerWidth<700){t.classList.add('is-sheet');t.style.left='';t.style.top='';return;}t.classList.remove('is-sheet');var r=b.getBoundingClientRect(),w=t.offsetWidth,h=t.offsetHeight,l=Math.max(8,Math.min(r.left+r.width/2-w/2,innerWidth-w-8)),y=r.top-h-10;if(y<8)y=r.bottom+10;t.style.left=Math.round(l)+'px';t.style.top=Math.round(y)+'px';}
function show(b){var d=T[b.getAttribute('data-term')];if(!d)return;clearTimeout(hT);var t=panel(),slug=String(d[0]).toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');t.innerHTML='<b>'+E(d[0])+'</b><p>'+E(d[1])+'</p><a href="../glossary/#gl-'+slug+'">Look it up \u2192</a>';t.hidden=false;if(cur&&cur!==b)cur.removeAttribute('aria-describedby');cur=b;b.setAttribute('aria-describedby','gl-tip');place(b);}
function hide(){clearTimeout(hT);if(tip)tip.hidden=true;if(cur){cur.removeAttribute('aria-describedby');cur=null;}}
function later(){clearTimeout(hT);hT=setTimeout(hide,220);}
function term(e){return e.target.closest?e.target.closest('.gl-term'):null;}
document.addEventListener('mouseover',function(e){var b=term(e);if(b)show(b);});
document.addEventListener('mouseout',function(e){if(term(e))later();});
document.addEventListener('focusin',function(e){var b=term(e);if(b)show(b);else if(tip&&!tip.contains(e.target))hide();});
document.addEventListener('click',function(e){var b=term(e);if(b){show(b);return;}if(tip&&!tip.contains(e.target))hide();});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&tip&&!tip.hidden){var b=cur;hide();if(b)b.focus();}});
window.addEventListener('scroll',function(){if(cur&&tip&&!tip.hidden&&!tip.classList.contains('is-sheet'))place(cur);},{passive:true});})();</script>
<script>/* Back to top, as the app shows it (src/app.js): past most of a screen, and on a phone only while the reader heads back up */
(function(){var b=document.querySelector('.to-top');if(!b)return;var last=window.scrollY,up=false,t=0,mq=window.matchMedia&&matchMedia('(max-width: 899px)');
b.addEventListener('click',function(){window.scrollTo({top:0,behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth'});});
function upd(){var y=window.scrollY,dy=y-last;last=y;var far=y>window.innerHeight*0.8;if(mq&&mq.matches){if(!far||dy>6)up=false;else if(dy<-6){up=true;clearTimeout(t);t=setTimeout(function(){up=false;if(document.activeElement!==b)b.setAttribute('data-show','0');},3000);}far=far&&up;}b.setAttribute('data-show',far?'1':'0');}
window.addEventListener('scroll',upd,{passive:true});upd();})();</script>`;

  /* ---------- print layout (the PDF) ----------
     It opens on the wordmark (the tile and the name, as on every page of the site), then "Summary" as a label. */
  const rows = stages.map((ch, i) => {
    const c = card(ch);
    const who = leaders(c, 2).map((l) => `${esc(l.name)}${l.country ? ` <span class="cc">${esc(l.country)}${l.parentCC ? ` · parent ${esc(l.parentCC)}` : ''}</span>` : ''}`).join(', ');
    return `<tr><td class="n">${pad(i + 1)}</td><td class="t"><a href="${url(ch.id)}">${esc(ch.title)}</a></td><td>${who}</td><td class="band cpk-cell">${isChoke(c.concentration) ? mark({ word: false }) + '<span class="sr">Chokepoint</span>' : ''}</td><td class="band">${esc(subShort(ch))}</td></tr>`;
  }).join('');
  const blocks = stages.map((ch, i) => {
    const c = card(ch);
    const who = leaders(c, 2).map((l) => `<li><b>${esc(l.name)}</b>${l.country ? ` <span class="cc">${esc(COUNTRY[l.country] || l.country)}${l.parentCC ? `, parent ${esc(COUNTRY[l.parentCC] || l.parentCC)}` : ''}</span>` : ''}${l.share ? `. ${esc(l.share)}` : ''}</li>`).join('');
    return `<section class="stage">
<h3><span class="n">${pad(i + 1)}</span> ${esc(ch.title)}</h3>
${isChoke(c.concentration) || sub(ch) ? `<p class="tags">${[isChoke(c.concentration) ? mark() : '', sub(ch) ? esc(subWords(ch)) : ''].filter(Boolean).join(' · ')}</p>` : ''}
${ch.meta.oneLiner ? `<p class="lede">${esc(ch.meta.oneLiner)}</p>` : ''}
${who ? `<ul class="who">${who}</ul>` : ''}
${c.chinaStatus ? `<p><span class="k">China</span> ${esc(c.chinaStatus)}</p>` : ''}
${c.usStatus ? `<p><span class="k">United States</span> ${esc(c.usStatus)}</p>` : ''}
<p class="src">Sources: <a href="${url(ch.id)}">${short(ch.id)}</a></p>
</section>`;
  }).join('');
  const acrossHTML = across.map((ch) => `<section class="stage wide">
<h3><span class="n">${pad(ch.number)}</span> ${esc(ch.title)}</h3>
${ch.meta.oneLiner ? `<p class="lede">${esc(ch.meta.oneLiner)}</p>` : ''}
${ch.inShort ? `<div class="short">${firstPara(ch.inShort)}</div>` : ''}
<p class="src">Sources: <a href="${url(ch.id)}">${short(ch.id)}</a></p>
</section>`).join('');
  const print = `<div class="prt">
<header>
<p class="kicker wm">${TILE}<span class="wm-name">Chip Supply Chain</span><span class="wm-sub">Summary</span></p>
<p class="prt-title">${title}</p>
<p class="dek">${esc(dek)}</p>
<p class="meta">Updated ${DAY} · <a href="${SITE.url}">${SITE.host}</a> · Every figure is cited in the chapter each section links to.</p>
</header>
<div class="key">
<span>${mark({ word: false })} ${word(nChoke).replace(/^\w/, (m) => m.toUpperCase())} of the ${word(stages.length)} stages are chokepoints: three or fewer firms can supply each one, or one firm holds more than 65 percent of it.</span>
<span><b>Substitutability</b> rates how hard it would be for a well-funded state or firm to build an alternative: Very hard, Hard or Moderately hard.</span>
</div>
<table>
<thead><tr><th>#</th><th>Stage</th><th>Who leads</th><th>Chokepoint</th><th>Substitutability</th></tr></thead>
<tbody>${rows}</tbody>
</table>
<h2>Across the chain</h2>
<p class="h2-note">Two chapters look across all ${word(stages.length)} stages, at how the money for AI moves down the chain and at the contest over who controls it.</p>
<div class="across">${acrossHTML}</div>
<h2 class="stages-h">The ${word(stages.length)} stages</h2>
<p class="h2-note">In the order a chip is made.</p>
<div class="stages">${blocks}</div>
<p class="foot">Chip Supply Chain: How AI Chips Are Made, by Yashvardhan Sharma. Summary updated ${DAY}. The full chapters, with a source for every figure, are at ${SITE.host}.</p>
</div>`;

  const SCREEN_CSS = `
:root { --bg: #fcfcfa; --bg-2: #f4f4f2; --card: #f4f4f2; --ink: #171716; --ink-2: #45443f; --muted: #6b6a64; --line: #e1e0db; --line-2: #c4c3bd;
  --accent: #7a1f2b; --accent-fill: #7a1f2b; --accent-soft: #f3e3e5; --on-accent: #ffffff; --bar-4: #8c8a84; --bar-3: #b4b3ad; --bar-2: #d2d1cc;
  --display: "Fraunces", "Iowan Old Style", Georgia, serif; --body: "Source Serif 4", "Iowan Old Style", Georgia, serif; /* the hybrid, 28 Oct 2026 */
  --opsz: "opsz" 48, "SOFT" 0, "WONK" 0; --opsz-name: "opsz" 28, "SOFT" 0, "WONK" 0;
  --text-scale: calc(18 / 18.5); /* as src/styles.css sets it (28 Oct: the text at 18 px); the printed brief sets its own sizes in pt */
  /* the serif's seven steps, as src/styles.css sets them (design round nine, revision 1) */
  --tk: calc(var(--text-scale) * 18.5 / 18);
  --t-title: clamp(48px, 5.8vw, 84px); --t-section: clamp(28px, 2.4vw, 34px); --t-block: 26px;
  --t-lead: calc(21px * var(--tk)); --t-text: calc(18px * var(--tk)); --t-small: calc(15.5px * var(--tk)); --t-note: calc(13.5px * var(--tk));
  /* the masthead's tokens (build/assets/masthead.css) */
  --font-ui: var(--label); --font-display: var(--display); --margin: clamp(16px, 4.45vw, 64px); --accent-ink: var(--accent);
  --label: "Hanken Grotesk", "Helvetica Neue", Arial, sans-serif; --kicker: "Fragment Mono", ui-monospace, Menlo, monospace;
  --gutter: clamp(16px, 4vw, 40px); color-scheme: light; }
@media (max-width: 900px) { :root { --t-title: min(68px, 15vw); } } /* a phone's page titles, as src/styles.css sets them */
/* dark: the site's own bar inks (src/styles.css), High in --bar-4 above Moderate in --bar-3 */
:root[data-theme="dark"] { --bg: #121211; --bg-2: #1c1c1a; --card: #1c1c1a; --ink: #e8e7e3; --ink-2: #c6c4be; --muted: #8f8d87; --line: #2c2b28; --line-2: #45443f;
  --accent: #d98a95; --accent-fill: #a8414b; --accent-soft: rgba(217, 138, 149, 0.16); --on-accent: #fff; --bar-4: #8c8a84; --bar-3: #5a5953; --bar-2: #45443f; color-scheme: dark; }
@media screen {
  .prt { display: none; }
  *, *::before, *::after { box-sizing: border-box; }
  body { margin: 0; background: var(--bg); color: var(--ink); font-family: var(--body); font-size: var(--t-text); line-height: 1.55; -webkit-font-smoothing: antialiased; }
  a { color: inherit; }
  :focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
  .scr { max-width: 1080px; margin: 0 auto; padding: 0 var(--gutter); }
  .eyebrow, .meta, .lbl, .card-k, .pill, .ladder, .ladder-head, .key, .more, .cc, .site-footer { font-family: var(--label); }
  .hero { padding: clamp(40px, 7vh, 72px) 0 36px; max-width: 760px; }
  /* the redesign (stage 3): the head as the views' (the display face at 400 over a standfirst in the text face), each section a display heading
     over an ink rule, pill buttons in ink; a chokepoint carries the site's one rating mark, a solid dot and the word in ink, and any other
     stage none (owner, 22 Nov 2026; until then a four-bar meter, Extreme in wine) */
  .eyebrow { margin: 0 0 22px; font-family: var(--label); font-size: 11.5px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); } /* the site's label: small spaced capitals (the visual pass of 27 Oct 2026) */
  .eyebrow b { color: var(--ink); font-weight: 500; }
  h1 { font-family: var(--display); font-weight: 400; font-variation-settings: var(--opsz); font-size: var(--t-title); line-height: 0.95; letter-spacing: -0.03em; margin: 0 0 0 -0.04em; text-wrap: balance; }
  .dek { font-size: var(--t-lead); line-height: 1.42; color: var(--ink-2); margin: 24px 0 28px; max-width: 34em; text-wrap: pretty; }
  .cta { display: flex; flex-wrap: wrap; gap: 10px; margin: 0 0 18px; }
  .btn { display: inline-flex; align-items: baseline; gap: 9px; padding: 12px 20px 11px; border-radius: 999px; background: var(--ink); color: var(--bg); border: 1px solid var(--ink); font-family: var(--label); font-weight: 500; font-size: 15px; text-decoration: none; }
  .btn span { font-weight: 400; opacity: 0.8; }
  .btn:hover { background: var(--ink-2); border-color: var(--ink-2); }
  .btn.ghost { background: transparent; color: var(--ink); border-color: var(--line-2); }
  .btn.ghost:hover { border-color: var(--ink); background: transparent; }
  .meta { margin: 0; font-family: var(--label); font-size: 11.5px; font-weight: 500; color: var(--muted); letter-spacing: 0.08em; text-transform: uppercase; }
  section + section { margin-top: 72px; }
  .sec-head { display: grid; grid-template-columns: minmax(0, 1fr); gap: 10px; margin-bottom: 20px; }
  h2 { font-family: var(--display); font-weight: 500; font-variation-settings: var(--opsz); font-size: var(--t-block); line-height: 1.2; letter-spacing: -0.01em; margin: 0; padding-bottom: 12px; border-bottom: 1px solid var(--ink); }
  .sec-head p { margin: 0; color: var(--ink-2); max-width: 46em; font-size: var(--t-small); text-wrap: pretty; }
  .sec-head p b { color: var(--ink); font-weight: 700; }
  /* the chain at a glance: one row per stage, a chokepoint's mark in its own column */
  .ladder-head, .ladder a { display: grid; grid-template-columns: 34px minmax(170px, 1.35fr) 150px 120px minmax(0, 1.4fr); gap: 0 16px; align-items: baseline; }
  .ladder-head { font-size: 11.5px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); padding: 0 6px 8px; border-bottom: 1px solid var(--line-2); }
  .ladder-head span:first-child { grid-column: 1 / span 2; }
  .ladder { list-style: none; margin: 0; padding: 0; font-size: 14px; }
  .ladder li { border-bottom: 1px solid var(--line); }
  .ladder a { text-decoration: none; padding: 10px 6px; color: var(--ink-2); }
  .ladder a:hover { background: var(--bg-2); }
  .ladder .n { font-size: 12px; color: var(--muted); font-variant-numeric: tabular-nums; }
  .ladder .t { font-family: var(--body); font-size: var(--t-small); color: var(--ink); font-weight: 600; }
  .ladder .c { display: inline-flex; align-items: center; gap: 9px; }
  /* the chokepoint mark, as src/styles.css .cpk draws it on the site: a small solid dot, then the word in the label face, in ink */
  .cpk { display: inline-flex; align-items: center; gap: 6px; font-family: var(--label); font-size: 13px; font-weight: 500; line-height: 16px; letter-spacing: 0; color: var(--ink); white-space: nowrap; }
  .cpk > i { display: block; flex: none; width: 7px; height: 7px; border-radius: 50%; background: currentColor; }
  .cc { font-size: 11px; letter-spacing: 0.06em; color: var(--muted); }
  .ladder .who .sep { color: var(--muted); }
  .key { font-size: 12.5px; color: var(--muted); margin: 0 0 18px; max-width: 60em; } /* above the table, so a phone reads it before the fourteen rows (28 Oct 2026) */
  .ladder .s-x { display: none; } /* "to substitute": the column head says it on a wide screen */
  .key b { color: var(--ink-2); font-weight: 600; }
  /* stage cards */
  .grid { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 18px; }
  .card { background: var(--card); border: 0; border-top: 2px solid var(--line-2); padding: 20px 22px 18px; display: flex; flex-direction: column; scroll-margin-top: 16px; }
  .card-k { margin: 0 0 8px; font-family: var(--label); font-size: 11.5px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
  .card-k .n { color: var(--muted); font-weight: 500; margin-right: 10px; }
  h3 { font-family: var(--display); font-weight: 500; font-variation-settings: var(--opsz); font-size: var(--t-block); line-height: 1.15; margin: 0 0 12px; text-wrap: balance; }
  h3 a { text-decoration: none; }
  h3 a:hover { text-decoration: underline; text-decoration-thickness: 1px; text-underline-offset: 3px; }
  /* a chokepoint's mark, then the substitutability in plain words, as the chapters' kicker reads; substitutability plain ink-2 text */
  .pills { display: flex; flex-wrap: wrap; align-items: baseline; gap: 4px 16px; margin: 0 0 12px; }
  .pill { font-size: 13px; font-weight: 400; letter-spacing: 0; padding: 0; border: 0; color: var(--ink-2); }
  .pill-c { font-weight: 500; color: var(--ink); }
  .lede { margin: 0 0 14px; font-size: var(--t-small); line-height: 1.5; color: var(--ink); }
  .lbl { margin: 0 0 4px; font-size: 11.5px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--muted); }
  .who-block { margin: 0 0 14px; }
  .who-block ul { list-style: none; margin: 0; padding: 0; display: grid; gap: 5px; }
  .who-block li { font-size: var(--t-note); line-height: 1.4; color: var(--ink-2); }
  .who-block li b { color: var(--ink); font-weight: 600; }
  .who-block .cc { margin-left: 4px; }
  .who-block .share { display: block; font-size: var(--t-note); color: var(--muted); }
  .src-l { font-size: var(--t-note); color: var(--muted); text-decoration: underline; text-underline-offset: 2px; white-space: nowrap; }
  /* China and the United States at the card's full width, one under the other (page revision 7): about 60 characters a line */
  .sides { display: block; border-top: 1px solid var(--line); padding-top: 12px; margin: 0 0 12px; }
  .sides > div + div { margin-top: 14px; }
  .sides p { margin: 0; font-size: var(--t-small); line-height: 1.5; color: var(--ink-2); } /* the small step (28 Oct 2026; 15 px before) */
  .sides p.lbl { margin-bottom: 4px; font-size: 11.5px; color: var(--muted); }
  .short p { margin: 0 0 12px; font-size: var(--t-small); color: var(--ink-2); }
  .more { margin: auto 0 0; padding-top: 10px; font-size: 13px; font-weight: 600; }
  .more a { display: inline-block; padding: 8px 0; margin: -8px 0; color: var(--accent); text-decoration: none; } /* a 33 px tall target, the line's look unchanged (28 Oct 2026) */
  .more a::after { content: " \\2192"; }
  .more a:hover { text-decoration: underline; text-underline-offset: 3px; }
  .site-footer { max-width: 1080px; border-top: 1px solid var(--line-2); margin-top: 64px; padding-top: 26px; padding-bottom: 56px; font-size: 12.5px; line-height: 1.7; color: var(--muted); }
  .site-footer p { margin: 0; }
  .site-footer a { color: var(--ink-2); }
  .site-footer .updated { display: block; margin-top: 8px; font-weight: 500; font-size: 11px; letter-spacing: 0; }
  .site-footer .sources-key { margin-top: 10px; font-size: 11.5px; }
  .tier { display: inline-block; font-size: 11px; font-weight: 500; width: 18px; height: 18px; line-height: 16px; text-align: center; border: 1px solid var(--line-2); margin-right: 6px; color: var(--ink-2); }
  .tier-A { border-color: var(--ink); color: var(--ink); }
  @media (max-width: 860px) {
    .grid { grid-template-columns: minmax(0, 1fr); }
    .ladder-head { display: none; }
    /* a phone: the stage, then its two ratings on one line as the cards give them, then who leads it */
    .ladder a { grid-template-columns: 30px auto minmax(0, 1fr); grid-template-areas: "n t t" "n c s" "n who who"; gap: 4px 14px; }
    .ladder .n { grid-area: n; } .ladder .t { grid-area: t; font-size: var(--t-small); } .ladder .c { grid-area: c; } .ladder .who { grid-area: who; font-size: 13px; } .ladder .s { grid-area: s; font-size: 13px; color: var(--muted); }
    .ladder .s-x { display: inline; } /* no column heads here, so the cell says what it rates */
  }
  @media (max-width: 560px) {
    body { font-size: var(--t-text); }
    .scr, .site-footer { overflow-wrap: break-word; }
    .dek { font-size: var(--t-text); }
    h1 { font-size: min(46px, 11vw); line-height: 1.02; } /* a long title, as a long chapter title is set on a phone: two lines, not three */
    .card { padding: 16px 16px 14px; }
    h3 { font-size: var(--t-lead); }
  }
}
@media print { .scr, .masthead, .site-footer, .to-top { display: none !important; } }
@media screen {
  .to-top { position: fixed; right: 24px; bottom: 20px; z-index: 35; font-family: var(--label); font-weight: 500; font-size: 13px; color: var(--ink-2); border: 1px solid var(--line-2); background: var(--bg); padding: 7px 14px; border-radius: 999px; cursor: pointer; opacity: 0; visibility: hidden; transition: opacity 0.3s, visibility 0s 0.3s; }
  .to-top[data-show="1"] { opacity: 1; visibility: visible; transition: opacity 0.3s; }
  .to-top:hover { color: var(--ink); border-color: var(--ink); }
  /* glossary terms and their pop-up, as src/styles.css sets them on the chapters */
  .gl-term { font: inherit; color: inherit; background: none; border: 0; padding: 0; margin: 0; text-align: inherit; cursor: help; text-decoration: underline dotted; text-decoration-color: color-mix(in srgb, var(--muted) 75%, var(--bg)); text-decoration-thickness: 1.5px; text-underline-offset: 0.24em; }
  .gl-term:hover, .gl-term[aria-describedby] { text-decoration-style: solid; text-decoration-color: var(--accent); }
  .nw { white-space: nowrap; } .nw > .gl-term { white-space: normal; }
  .gl-tip { position: fixed; z-index: 50; width: max-content; max-width: min(340px, calc(100vw - 16px)); background: var(--bg); border: 1px solid var(--line-2); border-top: 2px solid var(--ink); padding: 12px 16px 13px; box-shadow: 0 6px 24px rgba(0, 0, 0, 0.12); }
  .gl-tip[hidden] { display: none; }
  .gl-tip b { display: block; font-family: var(--display); font-weight: 500; font-size: var(--t-text); line-height: 1.2; margin-bottom: 6px; }
  .gl-tip p { margin: 0 0 10px; font-size: var(--t-small); line-height: 1.45; color: var(--ink-2); }
  .gl-tip a { font-family: var(--label); font-weight: 500; font-size: 12.5px; color: var(--accent); text-decoration: none; }
  .gl-tip.is-sheet { left: 8px; right: 8px; bottom: 8px; top: auto; width: auto; max-width: none; }
  @media (max-width: 899px) { .to-top { right: 12px; bottom: 16px; } }
}
@media screen and (prefers-reduced-motion: reduce) { * { transition: none !important; } }`;

  const PRINT_CSS = `
@page { size: A4; margin: 14mm 15mm 14mm; } /* room to hold and write on; 15 or 16 mm at the sides tips the stages onto six pages */
/* the redesign's print (stage 4): Fraunces heads and Source Serif 4 text (the hybrid, 28 Oct 2026), Hanken Grotesk labels, Fragment Mono for numbers, codes and
   dates; ink on white, the wine only on the source links, the logo in its own ink and red; a band is a mark and a word, as on the site */
@media print {
:root, :root:not([data-theme="light"]), :root[data-theme="dark"] { --ink: #171716; --ink-2: #45443f; --muted: #56554f; --line: #e1e0db; --line-2: #c4c3bd; --rule-ink: #8c8a84; --wine: #7a1f2b; --bg: #fff;
  --display: "Fraunces", Georgia, serif; --body: "Source Serif 4", Georgia, serif; --label: "Hanken Grotesk", "Helvetica Neue", Arial, sans-serif; --kicker: "Fragment Mono", ui-monospace, Menlo, monospace; color-scheme: light; }
* { box-sizing: border-box; }
html { background: var(--bg); color: var(--ink); }
body { margin: 0; max-width: none; padding: 0; font: 9.2pt/1.45 var(--body); background: var(--bg); color: var(--ink); }
a { color: inherit; text-decoration: none; }
p, li, td { text-wrap: wrap; }
.kicker.wm { display: flex; align-items: center; gap: 2.6mm; margin: 0 0 5mm; color: var(--ink); }
.kicker.wm .wm-tile { display: block; width: 6mm; height: 6mm; flex: none; }
.kicker.wm .wm-tile rect { fill: #14181f; }
.kicker.wm .wm-tile path { fill: #fff; }
.kicker.wm .wm-name { font: 500 12pt "Fraunces Mark", var(--display); line-height: 1; }
.kicker.wm .wm-sub { padding-left: 2.6mm; margin-left: 0.4mm; border-left: 0.5pt solid var(--line-2); font: 400 7.4pt var(--kicker); line-height: 1.2; color: var(--muted); }
.prt-title { margin: 0 0 2.4mm; font: 400 23pt/1.06 var(--display); letter-spacing: -0.02em; text-wrap: balance; } /* a paragraph: the page's one h1 is the screen layout's (28 Oct 2026) */
.dek { margin: 0 0 2.6mm; max-width: 150mm; font-size: 11pt; line-height: 1.4; color: var(--ink-2); }
.meta { margin: 0 0 4.4mm; font: 400 7.4pt/1.4 var(--kicker); color: var(--muted); }
.key { display: grid; gap: 1mm; margin: 0 0 3.6mm; padding: 2.2mm 0; border-top: 0.6pt solid var(--ink); border-bottom: 0.3pt solid var(--line-2); font: 8pt/1.4 var(--label); color: var(--ink-2); }
.key b { font-weight: 600; color: var(--ink); }
table { width: 100%; border-collapse: collapse; font-size: 8.6pt; }
th { padding: 1.2mm 2.4mm 1.2mm 0; border-bottom: 0.6pt solid var(--ink); text-align: left; font: 600 7.4pt/1.3 var(--label); color: var(--ink); }
td { padding: 1.2mm 2.4mm 1.2mm 0; border-bottom: 0.3pt solid var(--line-2); vertical-align: baseline; }
td.n { width: 7mm; padding-top: 2.2mm; font: 400 7.4pt var(--kicker); color: var(--muted); }
td.t { padding-right: 4mm; white-space: nowrap; } /* the stage on one line, clear of who leads it; a wrapped row tips the page */
td.t a { font-family: var(--display); font-weight: 500; font-size: 9.2pt; }
td.band { font: 400 8pt var(--label); white-space: nowrap; color: var(--ink-2); }
/* the chokepoint mark as the site draws it (22 Nov 2026): a solid ink dot, then the word at 600; a stage that is not a
   chokepoint has an empty cell */
.cpk { display: inline-flex; align-items: center; gap: 1.2mm; font-weight: 600; color: var(--ink); white-space: nowrap; }
.cpk > i { display: inline-block; flex: none; width: 1.6mm; height: 1.6mm; border-radius: 50%; background: var(--ink); }
.key .cpk { vertical-align: 0.2mm; margin-right: 0.6mm; }
/* the table's column, headed Chokepoint: the dot alone in a chokepoint's row (the word stays in the text for search and copy) */
td.cpk-cell { padding-left: 6mm; }
td.cpk-cell .sr { position: absolute; width: 1px; height: 1px; overflow: hidden; clip-path: inset(50%); white-space: nowrap; }
.cc { font: 400 6.8pt var(--kicker); color: var(--muted); }
h2 { margin: 16pt 0 1mm; padding-top: 2mm; border-top: 0.6pt solid var(--ink); font: 400 14pt/1.15 var(--display); letter-spacing: -0.012em; break-after: avoid; }
.h2-note { margin: 0 0 3mm; font-size: 8.6pt; color: var(--ink-2); }
.stages, .across { columns: 2; column-gap: 22pt; }
.stage { break-inside: auto; padding: 5pt 0 6pt; border-top: 0.3pt solid var(--line-2); } /* a stage may run on into the next column, so the fourteen fit four pages (27 Oct) */
.stage h3, .stage .tags { break-after: avoid; } .stage p, .stage li { orphans: 3; widows: 3; }
.stage h3 { margin: 0 0 1mm; font: 500 10pt/1.25 var(--display); }
.stage h3 .n { margin-right: 1.2mm; font: 400 7.2pt var(--kicker); color: var(--muted); }
.tags { margin: 0 0 1.2mm; font: 400 7.4pt/1.35 var(--label); color: var(--ink-2); }
.stage p, .stage li, .short p { margin: 0 0 2.2pt; font-size: 8.1pt; line-height: 1.32; } /* 1.36 until 27 Oct: the longer China and US lines ran the brief onto a fifth page */
.lede { color: var(--ink); }
.who { margin: 0 0 2.5pt; padding-left: 4mm; }
.who b { font-weight: 600; }
.k { margin-right: 1mm; font: 600 7.2pt var(--label); color: var(--ink); }
.src { margin-top: 1mm !important; font: 400 7pt var(--label) !important; color: var(--muted); }
.src a { color: var(--wine); }
.stages-h { break-before: page; margin-top: 0; }
.foot { margin-top: 8mm; padding-top: 2mm; border-top: 0.6pt solid var(--ink); font: 400 8pt/1.45 var(--label); color: var(--ink-2); }
}`;

  // the share card (build/cards.py renders cards/summary.png from social.js manifest()) and its alt text, as the other views' read
  const SOC = require('./social.js');
  const cardImg = SOC.cardURLFor('summary', root);
  const cardAlt = `Summary. The ${stages.length} stages of the AI chip supply chain in one read, with who leads each and how concentrated it is. Small drawings of all ${stages.length} stages run along the bottom.`;
  const html = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(seo.title)} · Chip Supply Chain</title>
<meta name="description" content="${esc(seo.description)}">
<meta name="robots" content="noindex">
<link rel="canonical" href="${SITE.url}introduction/">
<script>/* the summary's screen page was folded into home (owner, 28 Oct 2026), whose walk is the Introduction's page since 23 Nov 2026. It stays as the page build/summary_pdf.py prints, which asks for ?print, and a reader who follows an old link lands on the Introduction */ if (!/[?&]print(=|&|$)/.test(location.search)) location.replace('../introduction/' + location.hash);</script>
<meta property="og:title" content="${esc(seo.title)}">
<meta property="og:description" content="${esc(seo.description)}">
<meta name="twitter:title" content="${esc(seo.title)}">
<meta name="twitter:description" content="${esc(seo.description)}">
<meta property="og:url" content="${SITE.url}summary/">
<meta property="og:type" content="article">
<meta property="og:site_name" content="Chip Supply Chain">
<meta property="og:locale" content="en_US">
<meta property="og:image" content="${esc(cardImg)}">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${esc(cardAlt)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:image" content="${esc(cardImg)}">
<meta name="twitter:image:alt" content="${esc(cardAlt)}">
<script type="application/ld+json">{{LD:SUMMARY}}</script>
<link rel="icon" href="../favicon.svg" type="image/svg+xml">
<script>(function(){try{var q=/[?&]theme=(light|dark)/.exec(location.search);var t=q?q[1]:localStorage.getItem('cp-theme');if(t)document.documentElement.setAttribute('data-theme',t);}catch(e){}})();</script>
<link rel="preconnect" href="https://fonts.googleapis.com"><link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght,SOFT,WONK@9..144,300..600,0,0&family=Source+Serif+4:ital,opsz,wght@0,8..60,300..700;1,8..60,400&family=Hanken+Grotesk:wght@400..700&family=Fragment+Mono&display=swap">
<style>${SCREEN_CSS}
${MH.mastheadCSS(root)}
${PRINT_CSS}
</style>
</head>
<body>
${screen}
${print}
</body>
</html>`;
  const dir = path.join(root, 'dist', 'summary');
  fs.mkdirSync(dir, { recursive: true });
  const dated = pageDate ? pageDate('/summary/', html) : null;
  // the structured data: the summary as an Article (its headline the h1, its description the meta description, its dates the
  // page's own "Updated" day and the day it first appeared, its image the share card)
  const u = `${SITE.url}summary/`;
  const ld = { '@context': 'https://schema.org', '@type': 'Article', '@id': u + '#article', headline: title, description: seo.description, url: u,
    mainEntityOfPage: { '@type': 'WebPage', '@id': u, url: u, name: `${seo.title} · Chip Supply Chain` },
    image: { '@type': 'ImageObject', url: cardImg, width: 1200, height: 630 }, inLanguage: 'en',
    ...(dated ? { datePublished: dated.published, dateModified: dated.modified } : {}),
    author: { '@type': 'Person', name: SOC.AUTHOR.name, url: SOC.AUTHOR.url },
    publisher: { '@type': 'Organization', '@id': SITE.url + '#publisher', name: 'Chip Supply Chain', url: SITE.url, logo: { '@type': 'ImageObject', url: SITE.url + 'apple-touch-icon.png', width: 180, height: 180 } },
    isPartOf: { '@type': 'WebSite', '@id': SITE.url + '#website', name: 'Chip Supply Chain', url: SITE.url },
    hasPart: stages.map((ch) => ({ '@type': 'WebPage', name: ch.title, url: url(ch.id) })) };
  const out = html.split(DAY).join(esc(dated && dayStr ? dayStr(dated.modified) : builtStr)).split('{{LD:SUMMARY}}').join(JSON.stringify(ld).replace(/</g, '\\u003c'));
  fs.writeFileSync(path.join(dir, 'index.html'), keepRanges(out));
  return {};
};
