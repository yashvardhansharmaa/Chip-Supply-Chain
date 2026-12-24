/* The pages that are files of their own and do not load the app, in the menu's order (22 December 2026). Each folder's build.js gives
   its parts (pages/shell.js says which); build/build.js writes them, with their shared files, their day and their search entries. */
'use strict';
// a page is on the site, in its menu, its search and its sitemap, once it is listed here
const PAGES = ['chips', 'suppliers', 'china'];
module.exports = (ctx) => PAGES.map((d) => require(`./${d}/build.js`)(ctx));
module.exports.PAGES = PAGES;
