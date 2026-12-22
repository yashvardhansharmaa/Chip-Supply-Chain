/* The readable pages' masthead: the app's own bar (src/template.html .masthead), written into every static page (the readable
   chapters, the reference pages and the 404 page, through social.js) and /summary/ (summary-brief.js). Design round nine,
   revision 6 (28 Oct 2026): one masthead on every page. Intro first, then Supply Chain and the five other pages by their real
   paths, so a crawler follows them, and no Home: the wordmark is the way home, named for it (owner, 23 Nov 2026); the section
   the page belongs to carries aria-current, which
   build/assets/masthead.css draws as the wine rule. Search is a link into the app's search (src/app.js opens the dialog on
   ?search=1), and the theme button flips the page's theme and keeps the choice for the whole site (localStorage
   "cp-theme", which the app and every static page read before the first paint). */
'use strict';
const fs = require('fs');
const path = require('path');

const TILE = '<svg class="wm-tile" viewBox="0 0 27 27" aria-hidden="true" focusable="false"><rect width="27" height="27" rx="6.1"/><path d="M9.8 4h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM14.8 4h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM4.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM9.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM19.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM4.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM9.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM14.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM19.8 14h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM9.8 19h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8zM14.8 19h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8z"/><path class="wm-lit" style="fill:#f2184f" d="M14.8 9h2.4a0.8 0.8 0 0 1 0.8 0.8v2.4a0.8 0.8 0 0 1 -0.8 0.8h-2.4a0.8 0.8 0 0 1 -0.8 -0.8v-2.4a0.8 0.8 0 0 1 0.8 -0.8z"/></svg>';
// with China there are seven names, and on a phone the word Export then stands for screen readers alone, so that they share one line
const CHINA = require('../pages/index.js').PAGES.includes('china'), CONTROLS_LABEL = CHINA ? '<span class="nav-x">Export </span>Controls' : 'Export Controls';
// [path from the page's folder, label, the app view it names]
const NAV = [['../introduction/', 'Intro', 'walk'], ['../supply-chain/', 'Supply Chain', 'stack'], ['../chips/', 'AI Chips', 'chips'], ['../suppliers/', 'Suppliers', 'suppliers'],
  ['../export-controls/', CONTROLS_LABEL, 'controls']].concat(CHINA ? [['../china/', 'China', 'china']] : [], [['../glossary/', 'Glossary', 'glossary']]);
const SEARCH_ICON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg>';
const MOON = '<svg class="ic-moon" viewBox="0 0 24 24" aria-hidden="true"><path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5z"/></svg>';
const SUN = '<svg class="ic-sun" viewBox="0 0 24 24" aria-hidden="true" hidden><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg>';
// the theme button, as src/app.js Theme does it: the label names the other theme, the icon shows it
const THEME_TOGGLE_JS = `<script>(function(){var d=document.documentElement,b=document.querySelector('.masthead .theme-toggle');if(!b)return;
function sync(){var k=d.getAttribute('data-theme')==='dark';b.setAttribute('aria-label',k?'Switch to light mode':'Switch to dark mode');b.querySelector('.ic-moon').toggleAttribute('hidden',k);b.querySelector('.ic-sun').toggleAttribute('hidden',!k);}
var flip=function(){var t=d.getAttribute('data-theme')==='dark'?'light':'dark';d.setAttribute('data-theme',t);try{localStorage.setItem('cp-theme',t);}catch(e){}sync();};
b.addEventListener('click',function(){if(window.CP_FLIP)window.CP_FLIP(flip);else flip();});sync();})();</script>`; // a page that draws again in the new colors wraps the change itself (window.CP_FLIP; pages/)

// the bar for a page; current is the NAV path of the section it belongs to ('' for none), and to a section's other address (an
// interactive page leads to the interactive Export Controls, as the app's pages do)
function masthead(current, to) {
  const tabs = NAV.map(([href, text, view]) => `<a href="${(to || {})[href] || href}" data-view="${view}"${href === current ? ' aria-current="page"' : ''}>${text}</a>`).join('');
  return `<header class="masthead"><a class="wordmark" href="../" aria-label="Chip Supply Chain, home">${TILE}<span class="wm-name">Chip Supply Chain</span></a>`
    + `<nav class="tabs" aria-label="Sections">${tabs}<a class="search-btn" href="../?search=1" aria-label="Search" title="Search the site">${SEARCH_ICON}</a>`
    + `<button class="theme-toggle" type="button" aria-label="Switch to dark mode">${MOON}${SUN}</button></nav></header>${THEME_TOGGLE_JS}`;
}
// its sheet (build/assets/masthead.css), for the caller to inline
function mastheadCSS(root) {
  try { return fs.readFileSync(path.join(root, 'build', 'assets', 'masthead.css'), 'utf8'); } catch (e) { return ''; }
}

module.exports = { masthead, mastheadCSS, NAV, TILE, CONTROLS_LABEL };
