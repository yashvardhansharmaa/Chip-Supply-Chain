/* The profile of a firm: who it is, what it does, why it leads and what limits it. One entry for each firm, under its name in records.js.
   A firm without an entry keeps the short screen. generate.js reads this file and stops the build on a sentence without a source, fewer than
   three or more than four reasons, a heading of more than five words, or more than 215 words, with up to 65 more for what stands under `more`.
     facts   [label, words, source], in the order Founded, Based, Employees, Sales, Owners. Only what is sourced
     does    what its products do inside chipmaking, or what the firm is where its lead sentence has said that
     why     [heading, sentences], three or four, the most direct reason first
     limits  whom it depends on, and the rules that touch its sales
     buyers  where the firm's own figures say more than a list of customers: head, title, source and rows [business, sales, a source of the row's
             own, a part's screen] of a small table, and the sentences under it. It stands in place of the list, and where a row leads to the
             firm's part, in place of "What it makes" too
     more    [heading, sentences], one more thing readers ask of this firm. It stands under what limits it. Most firms have none
     links   [words, address], where the site says more
     chapter [its name, the address of its section that says more]
   A sentence is followed by its source in brackets: 'A sentence.[key] Another.[key]'. The key is one of SRC below, of SRC3 in content.js or
   of the sources in words.js. The lead, the picture, the parts and the customers come from where they were */
'use strict';
const AR25 = 'https://ourbrand.asml.com/m/8ab959d4926657b/original/asml-2025-annual-report-strategic-report-section.pdf#page=', AR25F = 'https://ourbrand.asml.com/m/71076aaad607de4d/original/asml-2025-annual-report-based-on-us-gaap.pdf#page=';
const TR26 = 'https://www.trumpf.com/filestorage/TRUMPF_Master/Corporate/Annual_report/Current/TRUMPF-Annual-Report-2025-26.pdf#page=';
const asml = (p) => ['ASML, annual report 2025', 'ASML', 'Annual report 2025, strategic report, PDF page ' + p, AR25 + p], asmlF = (p) => ['ASML, annual report 2025', 'ASML', 'Annual report 2025, US GAAP version, page ' + p, AR25F + p], trumpf = (p) => ['Trumpf, annual report 2025/26', 'Trumpf', 'Annual report 2025/26, October 2026, PDF page ' + p, TR26 + p];
/* [the short name under the pointer, publisher, document, address], as in SRC3 */
const SRC = {
  A4: asml(4), A17: asml(17), AF322: asmlF(322),
  AHIS: ['ASML, 2026', 'ASML', 'Its history, read 23 December 2026', 'https://www.asml.com/en/company/about-asml/history'],
  AEUV: ['ASML, 2026', 'ASML', 'EUV lithography systems, read 23 December 2026', 'https://www.asml.com/en/products/euv-lithography-systems'],
  C17: ['CSET, 2024', 'CSET, a research center at Georgetown University', 'Tracing the Emergence of Extreme Ultraviolet Lithography, July 2024, PDF page 17', 'https://cset.georgetown.edu/wp-content/uploads/CSET-Tracing-the-Emergence-of-Extreme-Ultraviolet-Lithography.pdf#page=17'],
  S6088: ['US Congress, 2026', 'US Congress', 'S. 6088, Export Controls Modernization Act of 2026, enrolled text, December 2026, section 3', 'https://www.govinfo.gov/content/pkg/BILLS-119s6088enr/html/BILLS-119s6088enr.htm'],
  T3: trumpf(3), T12: trumpf(12), T15: trumpf(15), T22: trumpf(22), T27: trumpf(27), T29: trumpf(29), T37: trumpf(37), T40: trumpf(40),
  TLAS: ['Trumpf, 2026', 'Trumpf', 'EUV drive laser, read 23 December 2026', 'https://www.trumpf.com/en_US/products/lasers/euv-drive-laser/'],
  TCO2: ['Trumpf, 2026', 'Trumpf', 'Wenn Licht zur Leidenschaft wird, in German, read 23 December 2026', 'https://www.trumpf.com/de_DE/newsroom/stories/wenn-licht-zur-leidenschaft-wird/download-pdf.html'],
  TFL: ['Trumpf, 2026', 'Trumpf', 'Flashes of light in a vacuum, read 23 December 2026', 'https://www.trumpf.com/en_US/newsroom/stories/flashes-of-light-in-a-vacuum/download-pdf.html'],
  ALAB: ['ASML, 2022', 'ASML', 'Making EUV: from lab to fab, 30 March 2022', 'https://www.asml.com/en/company/stories/2022/making-euv-lab-to-fab'],
  TCN: ['Trumpf, 2026', 'Trumpf', 'Taicang, read 24 December 2026', 'https://www.trumpf.com/en_GB/company/profile/sites/site/taicang/'],
  TBYD: ['Trumpf, undated', 'Trumpf', 'Laser welding of battery components, undated, read 24 December 2026', 'https://www.trumpf.com/en_US/newsroom/stories/laser-welding-of-battery-components/'],
  TAM: ['Applied Materials, 2025', 'Applied Materials', 'Supplier awards 2025, February 2025', 'https://ir.appliedmaterials.com/news-releases/news-release-details/applied-materials-awards-suppliers-outstanding-performance-0'],
  T05: ['Trumpf, 2026', 'Trumpf', 'Semiconductor manufacturing, read 23 December 2026', 'https://www.trumpf.com/en_GB/solutions/industries/semiconductor-manufacturing/'],
};
const PROFILES = {
  ASML: {
    facts: [['Founded', '1984, by Philips and ASM International', 'AHIS'], ['Based', 'Veldhoven, Netherlands, where it assembles its scanners', 'p31'], ['Employees', 'More than 44,000 in 2025', 'A4'], ['Sales', 'EUR 32.7 billion in 2025', 'A4']],
    does: 'Its EUV scanners print the most critical layers of the most advanced chips.[asml16] Its DUV scanners print the majority of layers.[A17]',
    why: [
      ['Rivals fell away', 'In 1999 ASML joined the US consortium developing EUV.[C17] The US government kept the consortium from licensing Japanese toolmakers.[C17] Canon left EUV by 2009 and Nikon, facing rising costs, in 2011.[WHYC] In immersion scanners Canon never reached viable production, and Nikon lost substantial share.[WHYN]'],
      ['Decades of shared cost', 'EUV took more than 30 years to reach commercial use.[ctse] ASML says it invested more than EUR 6 billion in EUV research and development over 17 years.[AEUV] In 2012 Intel, Samsung and TSMC agreed to help pay, in exchange for shares.[WHYC]'],
      ['An exclusive optics supplier', 'Zeiss of Germany sells its optical columns for lithography to ASML alone.[AF322]'],
    ],
    limits: 'ASML says Zeiss’s output of optics limits how many scanners it can build.[asml68] The Netherlands keeps ASML’s EUV and most advanced immersion scanners out of China, and licenses many of the next most advanced.[WHYN] Under a US bill Congress passed in December 2026, licenses for immersion scanners to China would normally be refused, except to existing foreign-owned fabs.[S6088] The Netherlands would have 150 days from enactment, extendable once by up to 90, to match those limits before US rules covered ASML’s machines.[S6088]',
    links: [['Dutch export controls', '../export-controls/#2023-09-01-dutch-licence'], ['The bill, S. 6088', '../export-controls/#2026-12-21-export-controls-act-passed'], ['Lithography tools made in China', '#china/lithography']],
    chapter: ['Lithography', '../lithography/#lithography--who-makes-it'],
  },
  Trumpf: {
    facts: [['Based', 'Ditzingen, Germany, where it assembles the laser', 'T22'], ['Employees', '17,583 in June 2026', 'T27'], ['Sales', 'EUR 4.34 billion in the year to June 2026', 'T27'], ['Owners', 'The Leibinger family and its foundation', 'T29']],
    does: 'Only ASML makes EUV scanners, which print the finest details of the most advanced chips.[asml16] Trumpf’s main business is machine tools that cut and bend sheet metal.[T3]',
    why: [
      ['A rival won no business', 'Gigaphoton of Japan built a pilot EUV light source around a laser it developed with Mitsubishi Electric.[GP17] By December 2022 it had yet to make a business of it.[GP22] It gave light sources for printing chips low priority, because its customer would be ASML, which makes its own.[GPQA]'],
      ['Decades of laser experience', 'In 1985 Trumpf showed its first self-built carbon dioxide lasers, for cutting sheet metal.[TCO2] The EUV laser is based on that technology.[TFL] Trumpf began developing it in 2005.[T05]'],
      ['It designs the whole laser', 'ASML once designed the laser with Trumpf’s specialists, then handed the whole job to Trumpf.[tno]'],
      ['Hard to build', 'Each laser has about 450,000 parts, and around 550 developers have worked on the technology over the years, Trumpf says.[T12]'],
    ],
    limits: 'Its EUV business depends on one customer, ASML.[T27] That business brought in 18.2 percent of Trumpf’s sales in the year to June 2026.[T40]',
    buyers: {
      head: 'Sales and customers', title: 'Trumpf’s four main businesses, year to June 2026, including sales between them', source: 'T40',
      rows: [['Machine tools for sheet metal', 'EUR 2,377 million'], ['Industrial lasers', 'EUR 1,169 million'], ['EUV drive lasers, for ASML', 'EUR 791 million', '', '#euv-drive-laser'], ['Plasma and heating generators, mainly for chipmaking and coating', 'EUR 458 million', 'T37']],
      text: 'The generators supply power for coating and etching wafers.[T05] The chip toolmaker Applied Materials gave the generator business a supplier award in 2025.[TAM]',
    },
    more: ['Sales in China', 'In China, its largest market in Asia, Trumpf sells machines that cut, bend and weld sheet metal, and lasers.[TCN][T27] BYD, the carmaker, installed 120 Trumpf laser machines in a battery plant, Trumpf says.[TBYD] Sales in China were about EUR 446 million in the year to June 2026.[T27] None of them were EUV lasers, which go to ASML in the Netherlands.[T40]'],
    links: [],
    chapter: ['Lithography', '../lithography/#lithography--who-makes-it'],
  },
};
module.exports = { SRC, PROFILES };
