/* The frame of a page that is a file of its own and does not load the app (AI Chips, Suppliers, China; 22 Dec 2026): the head, the
   site's bar, the footer and the scripts, as every page has them. The page gives its main part, its sheet and its scripts; the words
   of the head come from build/page-titles.json, the tags, the bar and the footer from the modules the other pages use, and the day
   from the page dates in build/build.js.

   frame(ctx, p, url) returns { html(dates), main }. p:
     slug, h1         the folder and the page's plain name
     counts, fallback the counts the approved description states, set from the data, and a description if the file has none
     ld(url)          its structured data
     css, scripts     names of files in dist/assets/ (url[name] is each one's address, with its hash)
     head             a script or link for the head, before the first paint
     main, after      the main part and what follows it (dialogs)
     noscript         a sheet for a reader without scripts
     early            assets to fetch only when needed, by name (window.CP_ASSETS) */
'use strict';
const S = require('../build/modules/social.js');
const SITE_CONFIG = require('../build/site.js');
const { masthead } = require('../build/masthead.js');

/* the bar's search is a link to the home page's (build/masthead.js), so it works before any script and without one. With scripts it
   opens the same dialog here: dist/assets/find.js, fetched as the reader heads for it. Ctrl+K and / open it too, as in the app */
const SEARCH_JS = `<script>(function(){var b=document.querySelector('.masthead .search-btn'),A=window.CP_ASSETS||{},on=0,want=0;if(!b||!A['find.js'])return;
var get=function(){if(on||window.CP_FIND)return;on=1;var s=document.createElement('script');s.src=A['find.js'];s.onload=function(){on=0;if(want){want=0;CP_FIND.open();}};s.onerror=function(){on=0;if(want)location.href=b.href;};document.head.appendChild(s);};
var open=function(){if(window.CP_FIND)CP_FIND.open();else{want=1;get();}};
b.addEventListener('click',function(e){if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey||e.button)return;e.preventDefault();open();});
['pointerenter','focus','touchstart'].forEach(function(t){b.addEventListener(t,get,{passive:true});});
document.addEventListener('keydown',function(e){var k=e.key||'',a=document.activeElement||document.body;if(k==='Escape'){var x=document.getElementById('cp-search');if(x&&!x.hidden){e.preventDefault();e.stopImmediatePropagation();CP_FIND.close();}return;}
if((e.ctrlKey||e.metaKey)&&k.toLowerCase()==='k'||k==='/'&&!/INPUT|TEXTAREA|SELECT/.test(a.tagName||'')&&!a.isContentEditable){e.preventDefault();open();}},true);})();</script>`;

module.exports = function (ctx, p, url) {
  const { esc, root } = ctx, R = ctx.refs;
  const t = R.titled(p.slug, p.counts || [], p.fallback || '');
  const p0 = R.manifest.get(p.slug) || { slug: p.slug, kind: 'view', title: p.h1, eyebrow: S.SITE, line: t.description, description: t.description };
  const share = Object.assign({}, p0, { seo: { title: t.shareTitle, description: t.description } }); // the share tags say what the search result says
  const at = S.BASE + p.slug + '/';
  const analytics = SITE_CONFIG.analytics ? `\n<script async src="https://gc.zgo.at/count.js" data-goatcounter="${esc(SITE_CONFIG.analytics)}"></script>` : '';
  // China stays as it went live on 22 Dec 2026: its search opens on the home page, and its bar leads to /export-controls/. It takes the search
  // that opens in place, and the way to the interactive Export Controls, with its own next release
  const asLive = p.slug === 'china';
  const assets = {}; ['search.js'].concat(asLive ? [] : ['find.js'], p.early || []).forEach((n) => { assets[n] = '../' + url[n]; });
  const html = (dates) => {
    const day = ctx.dayStr(dates.modified), footer = String(ctx.footerKey || '').split(`Updated ${ctx.builtStr}`).join(`Updated ${day}`);
    const ld = Object.assign({ '@context': 'https://schema.org' }, p.ld(at), { url: at, inLanguage: 'en', datePublished: dates.published, dateModified: dates.modified, isPartOf: { '@type': 'WebSite', name: S.SITE, url: S.BASE } });
    return `<!doctype html>
<html lang="en" data-page="${esc(p.slug)}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(t.title)}</title>
<meta name="description" content="${esc(t.description)}">
<link rel="canonical" href="${esc(at)}">
<meta name="author" content="${esc(S.AUTHOR.name)}">
${S.shareTags(share, R.versions)}
${S.ICONS}
<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${S.FONTS}">
${['site.css'].concat(p.css || []).map((n) => `<link rel="stylesheet" href="../${url[n]}">`).join('\n')}
${S.THEME_JS}${p.head ? '\n' + p.head : ''}
<noscript><style>${S.minCSS('[data-js] { display: none !important; }' + (p.noscript || ''))}</style></noscript>${analytics}
</head>
<body>
<a class="skip" href="#main">Skip to content</a>
${masthead('../' + p.slug + '/', asLive ? {} : { '../export-controls/': '../#/controls' })}
<main id="main"${p.mainClass ? ` class="${esc(p.mainClass)}"` : ''} tabindex="-1">
${p.main}
</main>
${p.after || ''}
<footer class="site-footer ft-row ft-static">${S.FT_MARK}${S.staticFooter(footer)}</footer>
<script>window.CP_ASSETS=${JSON.stringify(assets)};</script>
${SEARCH_JS}
${(p.scripts || []).map((n) => `<script src="../${url[n]}"></script>`).join('\n')}
</body>
</html>
`;
  };
  return { html, main: p.main };
};
