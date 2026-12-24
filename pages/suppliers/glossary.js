/* What the Glossary says of each firm: the short version of its screen here, so that the two pages cannot tell a reader different things
   (owner, 24 December 2026: the Glossary "needs to be smaller, but it shouldn't be contradictory").
   Most firms have no line in this file: their entry is the sentence their screen opens with (content.js). A firm has its own line where that
   sentence gives only a share and not what the firm makes, runs past 40 words, leaves out the fact its screen turns on, or names a thing that
   no entry of the Glossary explains. A line says first
   what the firm makes, then at most one more thing. It says nothing that its screen does not say, with the same words for the same thing.
   exports.faults stops the build when a figure, a year or a counter's name here is not on the firm's screen, or stands there with another year.
   build/build.js asks for the entries (build.js "entry" in this folder) and data/suppliers.json keeps its longer "role", which the Glossary's
   search still finds a firm by. */
'use strict';
const OWN = exports.OWN = {
  /* the 24 with a full page. Three of them say it all in their opening: TSMC, Ajinomoto and Foxconn */
  Synopsys: 'Synopsys of the United States makes EDA software, used to design and check chips. It took 44 percent of world sales of EDA and simulation software and silicon IP in 2025, by SemiAnalysis’s count, which leaves out Arm.',
  Nvidia: 'Nvidia of the United States designs AI chips, which train and run AI models. It designed over 66 percent of the AI computing capacity in use at the end of 2025, Epoch AI says.',
  'Shin-Etsu Chemical': 'Shin-Etsu of Japan makes silicon wafers, the discs that chips are built on. It had 22.24 percent of world capacity for 300 mm wafers at the end of 2024, a rival, Eswin, estimated from year-old figures.',
  'Tokyo Ohka Kogyo': 'Tokyo Ohka Kogyo (TOK) of Japan makes photoresist, the light-sensitive coating that takes a chip’s pattern. It counts itself the largest supplier, with 26.1 percent of world shipments in 2025.',
  ASML: 'ASML of the Netherlands is the only firm that makes EUV scanners, the machines that print the most critical layers of the most advanced chips.',
  'Carl Zeiss SMT': 'Zeiss of Germany makes the mirrors that guide the light to the wafer in every EUV scanner. It also makes the lenses in ASML’s DUV scanners.',
  Trumpf: 'Trumpf of Germany makes the drive lasers that create the light in ASML’s EUV scanners, which print the finest details of the most advanced chips.',
  'VAT Group': 'VAT of Switzerland makes vacuum valves for the chambers where chips are made. It took about 71 percent of world sales in 2025, by early figures from TechInsights that also count valves for other goods.',
  Hoya: 'Hoya of Japan makes mask blanks, the coated glass plates that become photomasks. It has about four-fifths of the market for EUV mask blanks, by its own chart for the year to March 2026.',
  KLA: 'KLA of the United States makes machines that find flaws and take measurements on wafers and photomasks. It took 85.9 percent of world sales of defect inspection tools for wafers in 2025, by CSET’s count.',
  'Hitachi High-Tech': 'Hitachi High-Tech of Japan makes CD-SEMs, electron microscopes that measure the lines and holes on a wafer. It took 71.9 percent of world sales of tools that measure these critical dimensions in 2025, by CSET’s count.',
  'Applied Materials': 'Applied Materials of the United States makes deposition tools, which lay thin films on wafers, and etch tools. It took 82.4 percent of world sales of physical vapor deposition tools in 2025, by CSET’s count.',
  'Lam Research': 'Lam Research of the United States makes dry etch tools, which cut patterns into wafers. It took 41.1 percent of world sales in 2025, by CSET’s count, and also makes deposition and electroplating tools.',
  'Tokyo Electron': 'Tokyo Electron of Japan makes coater/developers, which coat wafers with photoresist and later wash part away, leaving the pattern. It took 91 percent of world sales in 2025, by its own calculation from Gartner data.',
  'SK hynix': 'SK hynix of South Korea makes memory chips, among them high-bandwidth memory (HBM). It took 56.4 percent of world sales of HBM in the first quarter of 2026, by IDC’s count.',
  'Disco Corporation': 'Disco of Japan makes saws that cut wafers into chips and grinders that thin them. It took 87 percent of world sales of dicing saws and grinders in 2025, by CSET’s count.',
  'Kulicke and Soffa': 'Kulicke and Soffa of Singapore makes wire bonders, which join a chip to its package with fine wire. It took 64.9 percent of world sales in 2025, by CSET’s count.',
  'EV Group': 'EV Group of Austria makes wafer bonders, which line up two whole wafers and fuse them. It took 47.9 percent of world sales of wafer bonders and aligners in 2025, by CSET’s count.',
  Advantest: 'Advantest of Japan makes automated test equipment, which sends electrical signals into a chip and checks what comes back. It took 62.7 percent of world sales in 2025, by CSET’s count.',
  Ibiden: 'Ibiden of Japan makes package substrates, which carry signals between large AI chips and the motherboard. It says it has the world’s largest share of those for AI servers.',
  'Innolight Technology': 'Innolight of China makes optical transceivers, which turn electrical signals into light and back. A study it paid for gives it 28.1 percent of world sales of 400-gigabit and faster data center optics in 2025.',
  /* firms with a short screen */
  Absolics: 'Absolics of the United States is preparing to make package substrates with a core of glass. The US standards agency expects it to start production in 2027.',
  AXT: 'AXT of the United States makes indium phosphide wafers, which lasers for optical links are grown on. It makes all of them in China.',
  'BE Semiconductor Industries': 'BE Semiconductor Industries (Besi) of the Netherlands makes die bonders, machines that attach single chips to a package or to other chips. It says it leads in hybrid bonders for single chips.',
  'Biren Technology': 'Biren Technology of China designs GPUs for AI. It has been on the US Entity List since October 2023.',
  'CoolIT Systems': 'CoolIT of Canada makes cold plates and coolant distribution units for liquid cooling. It is owned by Ecolab of the United States.',
  'Hemlock Semiconductor': 'Hemlock of the United States makes electronic-grade polysilicon, which is melted to grow the crystals that wafers are cut from. It was one of five major makers in 2025, Siltronic of Germany says.',
  'Hua Hong Semiconductor': 'Hua Hong of China is a foundry for mature-node chips. Reuters reported in March 2026 that Huali, a foundry of the same group, planned to make 7 nm chips in Shanghai.',
  'IMS Nanofabrication': 'IMS of Austria makes electron-beam mask writers, which draw a chip’s pattern onto the photomasks that print it. It took 46.6 percent of world sales in 2025, by CSET’s count.',
  Infineon: 'Infineon of Germany makes power semiconductors. It took 17.3 percent of world sales of power discretes (single power devices) and modules in 2025, for every use from cars to data centers, by Omdia’s count.',
  'Intel Foundry': 'Intel Foundry is the foundry business of Intel of the United States. Intel is one of three firms that make chips of the 2 nm class, with TSMC and Samsung.',
  'JSR Corporation': 'JSR of Japan makes photoresist, a light-sensitive coating for wafers. Its owner, a Japanese state-backed fund, agreed in November 2026 to sell it to Mitsui Chemicals and the Development Bank of Japan.',
  'Micron Technology': 'Micron of the United States makes DRAM, HBM and NAND flash. It took 23.1 percent of world sales of HBM in the first quarter of 2026, by IDC’s count.',
  'Micronics Japan': 'Micronics Japan makes probe cards, mostly for memory chips. TechInsights ranked it third in 2024 among makers of probe cards of all kinds.',
  'NuFlare Technology': 'NuFlare of Japan makes electron-beam mask writers, which draw a chip’s pattern onto the photomasks that print it. It took 39.2 percent of world sales in 2025, by CSET’s count.',
  'Tokyo Seimitsu (Accretech)': 'Accretech of Japan makes probers, which hold a wafer under a probe card for testing, and saws and grinders that cut and thin it.',
  'Samsung Foundry': 'Samsung Foundry is the foundry business of Samsung of South Korea. Samsung is one of three firms that make chips of the 2 nm class, with TSMC and Intel.',
  'Samsung Memory': 'Samsung of South Korea makes DRAM, HBM and NAND flash. It took 20.5 percent of world sales of HBM in the first quarter of 2026, by IDC’s count.',
  SUMCO: 'SUMCO of Japan makes silicon wafers. It was second to Shin-Etsu at the end of 2024, with 20.31 percent of world capacity for 300 mm wafers, a rival, Eswin, estimated from year-old figures.',
};
/* a firm's entry. Its name at the head is the one its screen carries, so Hon Hai Precision stands under Foxconn */
exports.entry = (D, n) => OWN[n] || D.F[n].s;
exports.head = (D, n) => D.F[n].n;

/* ---- the check ---- */
const WORDS = 'one|two|three|four|five|six|seven|eight|nine|ten|four-fifths|half|first|second|third|only|largest', COUNT = 'CSET|IDC|SemiAnalysis|Epoch AI|Omdia|TechInsights|Gartner|Eswin|Reuters|Morgan Stanley|CSIS|RAND|Siltronic';
/* a screen's words, one line for each paragraph, cell or list item, without the marks of its sources */
exports.lines = (V, slug) => { const r = V.render(V.state('#' + slug + '/all')) || { html: '', rest: '' };
  return (r.html + '\n' + (r.rest || '')).replace(/<svg[\s\S]*?<\/svg>|<div class="pr-so">[\s\S]*?<\/div>|<button type="button" class="cp"[\s\S]*?<\/button>|<button type="button" class="src"[\s\S]*?<\/button>/g, '').replace(/<\/(?:p|td|th|li|h[1-4]|div|dd|dt|figcaption)>/g, '\n').replace(/<\/(?:b|a|span|button)>/g, ' ').replace(/<[^>]+>/g, '').replace(/&amp;/g, '&').replace(/&quot;/g, '"').split('\n').map((x) => x.replace(/\s+/g, ' ').trim()).filter(Boolean); };
const figures = (t) => t.match(/\d+(?:,\d{3})*(?:\.\d+)?/g) || [], has = (l, x) => new RegExp('(^|[^\\d.,])' + x.replace(/[.,]/g, '\\$&') + '(?![\\d]|[.,]\\d)').test(l), isYear = (x) => /^20\d\d$/.test(x);
/* what an entry says that its screen does not. where: the names of the counters, which a screen may give in the name of a source alone */
exports.faults = (text, lines, sources) => {
  const out = [], all = lines.join('\n'), low = all.toLowerCase();
  text.split(/(?<=[.”]) (?=[A-Z])/).forEach((s) => {
    const fs = figures(s), years = fs.filter(isYear), shares = fs.filter((x) => !isYear(x));
    shares.forEach((x) => { const at = lines.filter((l) => has(l, x)); if (!at.length) out.push('the figure ' + x + ' is not on its screen'); else if (years.length && !at.some((l) => years.some((y) => has(l, y)))) out.push('the figure ' + x + ' stands on its screen with another year than ' + years.join(', ')); });
    years.forEach((y) => { if (!has(all, y)) out.push('the year ' + y + ' is not on its screen'); });
    (s.toLowerCase().match(new RegExp('\\b(?:' + WORDS + ')\\b', 'g')) || []).forEach((w) => { if (!new RegExp('\\b' + w + '\\b').test(low)) out.push('“' + w + '” is not on its screen'); });
    (s.match(new RegExp('\\b(?:' + COUNT + ')\\b', 'g')) || []).forEach((w) => { if (!all.includes(w) && !sources.includes(w)) out.push(w + ' is not named on its screen'); });
  });
  return out;
};
