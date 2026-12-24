/* one record of makers for each part. Every view reads from here: the part's screen, a firm's screen, a country's items, the list
   of dominant firms. check.js compares the views and the CSET rows.
   R(part, { of: what the share is a share of, y: year of the data, n: how many makers the source gives, m: the makers })
   kind: makers whose share is of another product, which goes by its own name on their screens and in a list of its own.
   a maker: [firm, share or words, own basis]. '@Name, Country' is a maker a source names that is not on the list. A number is a
   percent of world sales. row: the CSET row, checked against its public table. by: who counted the numbers, where the first maker's share is
   its own count and stands above them. all: 1 where CSET's row adds up to 95 percent or more and the first share is not CSET's */
'use strict';
const M = {};
const R = (id, o) => { M[id] = Object.assign({ y: '2025' }, o); };
const L = (...a) => a.map((x) => (Array.isArray(x) ? x : [x]));
R('chip-design-software', { m: L(['Synopsys', 'one of the big three'], ['Cadence Design Systems', 'one of the big three'], ['Siemens EDA', 'one of the big three'], ['Empyrean Technology', 'for some steps'], ['Primarius Technologies', 'for some steps'], ['Semitronix', 'for some steps']) });
R('chip-checking-tools', { y: '2026', m: L(['Synopsys', 'over 90 percent of timing signoff at advanced nodes, 2026'], ['Siemens EDA', 'over 85 percent of physical verification at advanced nodes, 2026'], ['Cadence Design Systems', '55 to 60 percent of hardware emulation, 2026'], 'Empyrean Technology') });
R('licensed-circuit-designs', { m: L('Arm Holdings', 'Synopsys', 'Cadence Design Systems', 'Rambus', 'Alphawave Semi', 'SiFive', 'Imagination Technologies', 'Tenstorrent', 'Credo Technology', 'Broadcom') });
R('ai-chips', { m: L(['Nvidia', 'the leader'], 'AMD', 'Intel', 'Qualcomm', 'Cerebras Systems', 'Groq', 'SambaNova Systems', 'd-Matrix', 'Etched', 'Tenstorrent', 'Rebellions', 'FuriosaAI', 'HiSilicon', 'Cambricon Technologies', 'Hygon Information Technology', 'Moore Threads', 'Biren Technology', 'MetaX', 'Iluvatar CoreX'), verb: 'design' });
R('custom-ai-chips', { m: L('Broadcom', 'Marvell Technology', 'Google', 'Annapurna Labs', 'Microsoft Azure Silicon', 'Meta Platforms', 'Alchip Technologies', 'Global Unichip', 'MediaTek'), verb: 'design' });
R('server-processors', { m: L('Intel', 'AMD', 'Nvidia', 'Arm Holdings', 'Hygon Information Technology', 'Microsoft Azure Silicon'), verb: 'design' });
R('polysilicon', { m: L(['Wacker Chemie', 'one of five major makers in 2025, Siltronic says'], ['Hemlock Semiconductor', 'one of five major makers in 2025, Siltronic says'], ['OCI Holdings', 'one of five major makers in 2025, Siltronic says'], ['Tokuyama', 'one of five major makers in 2025, Siltronic says'], ['SUMCO', 'owns the former Mitsubishi Materials business, one of the five, since 2023']) });
R('silicon-wafers', { m: L(['Shin-Etsu Chemical', { v: 22.24, t: '22.24 percent of world capacity for 300 mm wafers at the end of 2024, Eswin estimated' }], ['SUMCO', { v: 20.31, t: '20.31 percent of world capacity for 300 mm wafers at the end of 2024, Eswin estimated' }], ['GlobalWafers', 'one of the five largest'], ['Siltronic', 'one of the five largest'], ['SK Siltron', 'one of the five largest'], 'National Silicon Industry Group', 'Eswin Material', '@Zhonghuan Advanced, China') });
R('soi-wafers', { m: L(['Soitec', 'nearly all are made with its process, it says'], 'GlobalWafers', 'National Silicon Industry Group') });
R('photoresist', { m: L(['Tokyo Ohka Kogyo', { v: 26.1, t: '26.1 percent of world shipments, by its own count, 2025' }], 'JSR Corporation', 'Shin-Etsu Chemical', 'Fujifilm', 'Sumitomo Chemical', 'Inpria', 'Dongjin Semichem', 'Qnity Electronics', '@Hubei Dinglong, China') });
R('polishing-slurry', { m: L('Fujimi Incorporated', 'Fujifilm', 'Resonac Holdings', 'AGC Inc.', 'Qnity Electronics', 'Entegris', 'Merck KGaA', 'Dongjin Semichem', '@Anji, China') });
R('hydrofluoric-acid', { m: L('Stella Chemifa', 'Morita Chemical Industries', 'Soulbrain', 'Fujifilm', 'Tokuyama', 'OCI Holdings', 'Tokyo Ohka Kogyo', '@BASF, Germany', '@Honeywell, United States', '@Kanto Chemical, Japan') });
R('bulk-gases', { m: L('Linde', 'Air Liquide', 'Air Products', 'Nippon Sanso Holdings') });
R('neon', { m: L('Linde', 'Air Products') });
R('process-gases', { m: L('SK Specialty', 'Kanto Denka Kogyo', 'Resonac Holdings', 'Merck KGaA', 'Air Liquide', 'Nippon Sanso Holdings', 'Air Products', 'Linde', 'Adeka', 'Soulbrain') });
R('sputtering-targets', { y: '2026', m: L(['JX Advanced Metals', 'about 65 percent of world sales of semiconductor targets, it says, fiscal 2026'], 'Sumitomo Chemical', '@KFMI, China') });
R('gallium-germanium', { m: [] }); R('rare-earths', { m: [] });
R('filters-and-carriers', { m: L('Entegris') });
R('euv-scanners', { n: 1, row: 'N20', m: L(['ASML', 'the only maker']) });
R('euv-mirrors', { n: 1, m: L(['Carl Zeiss SMT', 'ASML’s only supplier']) });
R('euv-light-source', { n: 1, m: L(['ASML', 'makes it for its own machines']) });
R('euv-drive-laser', { m: L(['Trumpf', 'makes it for ASML']) });
R('scanner-modules', { m: L('VDL Groep', 'Jenoptik') });
R('immersion-scanners', { row: 'N22', m: L(['ASML', 99.3], 'Nikon', ['@Shanghai Aishengna, China', 'reported to have started in 2026']) });
R('duv-lasers', { n: 2, m: L(['Cymer', 'one of two for the scanners ASML and Nikon sell'], ['Gigaphoton', 'one of two for the scanners ASML and Nikon sell']) });
R('older-lithography', { row: 'N105', m: L(['ASML', 66, 'KrF lithography tools'], ['Canon', 53.7, 'i-line lithography tools', 'N106'], ['Nikon', 5.6, 'dry ArF lithography tools', 'N21'], ['SMEE', 4.2, 'i-line lithography tools', 'N106'], ['SUSS MicroTec', 82.2, 'mask aligners', 'N123'], ['EV Group', 7.4, 'mask aligners', 'N123']), kind: { 'SUSS MicroTec': 'Mask aligners', 'EV Group': 'Mask aligners' } });
R('nanoimprint', { row: 'N107', of: 'imprint lithography tools', m: L(['EV Group', 90.8], 'Canon', ['@GigaLane, South Korea', 5.3]) });
R('coating-tracks', { row: 'N32', by: 'CSET’s count', all: 1, m: L(['Tokyo Electron', { v: 91, t: '91 percent of world sales, by its own calculation from Gartner data, 2025' }], ['SCREEN Holdings', 2.6], ['SEMES', 1.9], ['Lam Research', 1.4], 'SUSS MicroTec', ['@Kingsemi, China', 'controlled by Naura, said in April 2026 that it sells one for immersion scanners']) });
R('euv-mask-blanks', { y: '2026', m: L(['Hoya', { v: 80, t: 'about four-fifths of the market in the year to March 2026, by its own chart' }], ['AGC Inc.']) });
R('duv-mask-blanks', { m: L('Shin-Etsu Chemical', 'Hoya', 'AGC Inc.') });
R('photomasks', { m: L('Photronics', 'Dai Nippon Printing', ['Toppan Holdings', 'through Tekscend Photomask, a separate listed company'], 'Hoya', 'Shenzhen Qingyi Photomask', 'Shenzhen Newway Photomask', ['TSMC', 'for its own chips'], ['SMIC', 'for its own chips']) });
R('mask-writers', { n: 3, row: 'N29', of: 'electron-beam mask writers', m: L(['IMS Nanofabrication', 46.6], ['NuFlare Technology', 39.2], ['@JEOL, Japan', 14.2]) });
R('mask-inspection', { row: 'N62', m: L(['KLA', 45.9], ['Lasertec', 42], ['Carl Zeiss SMT', 10.1], 'NuFlare Technology') });
R('mask-print-test', { m: L(['Carl Zeiss SMT', 'calls its AIMS the only system of its kind'], ['@EUV Tech, United States', 'sells a microscope for EUV masks']) });
R('pellicles', { m: L('Mitsui Chemicals', 'Shin-Etsu Chemical') });
R('deposition-machines', { row: 'N36', m: L(['Applied Materials', 41.2], ['Lam Research', 16.9], ['ASM International', 10.9], ['Tokyo Electron', 9.7], ['Naura Technology', 6.3], ['Kokusai Electric', 3.3], ['Piotech', 2.6]) });
R('atomic-layer-deposition', { row: 'N41', m: L(['ASM International', 54.5], ['Tokyo Electron', 15.5], ['Lam Research', 10.5], ['Kokusai Electric', 7.6], ['Applied Materials', 3.9], ['@Jusung Engineering, South Korea', 2.4], ['Piotech', 2.2], 'Naura Technology') });
R('sputtering-machines', { row: 'N42', m: L(['Applied Materials', 82.4], ['Naura Technology', 14.7], ['@ULVAC, Japan', 1.3]) });
R('copper-plating-machines', { row: 'N45', m: L(['Lam Research', 92.2], ['ACM Research', 7.3], ['Applied Materials', 11.2, 'electroplating tools for advanced packaging', 'N113'], ['ASMPT', 4.3, 'electroplating tools for advanced packaging', 'N113']), kind: { 'Applied Materials': 'Electroplating tools for advanced packaging', ASMPT: 'Electroplating tools for advanced packaging' } });
R('etching-machines', { row: 'N103', m: L(['Lam Research', 41.1], ['Tokyo Electron', 23.4], ['Applied Materials', 17.4], ['AMEC', 6.3], ['Naura Technology', 5.9], ['Hitachi High-Tech', 2.3], ['KLA', 1.2], 'SEMES') });
R('wafer-cleaning-machines', { row: 'N49', m: L(['SCREEN Holdings', 32], ['Lam Research', 22.1], ['Tokyo Electron', 19.1], ['ACM Research', 9.8], ['SEMES', 5.5], ['Naura Technology', 3.5], ['SUSS MicroTec', 1.8]) });
R('vacuum-valves', { m: L(['VAT Group', { v: 71, t: 'about 71 percent of world sales for chipmaking and related uses, by early figures, 2025' }], ['MKS', { v: 6, t: '6 percent of world sales for chipmaking and related uses, by early figures, 2025' }], ['@V-Tex, Japan', '6 percent of world sales for chipmaking and related uses, by early figures, 2025'], ['@Kitz SCT, Japan', '3 percent of world sales for chipmaking and related uses, by early figures, 2025'], ['@Presys, South Korea', '3 percent of world sales for chipmaking and related uses, by early figures, 2025'], 'Pfeiffer Vacuum') });
R('vacuum-pumps', { m: L('Edwards Vacuum', 'Pfeiffer Vacuum') });
R('gas-delivery-parts', { m: L('Ichor Holdings', 'Ultra Clean Holdings', 'Horiba', 'MKS') });
R('plasma-power-units', { m: L('Advanced Energy Industries', 'MKS', 'Comet Group') });
R('chamber-parts', { m: L('Shinko Electric Industries', 'Ferrotec') });
R('inspection-machines', { row: 'N67', m: L(['KLA', 85.9], ['Applied Materials', 4.8], ['Camtek', 3.8], ['Hitachi High-Tech', 1.5], ['Onto Innovation', 1.2], 'ASML', 'Skyverse Technology', 'Wuhan Jingce Electronic', 'Comet Group') });
R('film-measuring-machines', { row: 'N65', m: L(['KLA', 45.6], ['Nova Ltd', 24.6], ['Onto Innovation', 10.9], ['@Rigaku, Japan', 7.2], ['@Bruker, United States', 4.9], ['@Semilab, Hungary', 2.4], ['@RSIC, China', 2], ['Park Systems', 1.4], 'Skyverse Technology', 'Wuhan Jingce Electronic') });
R('alignment-measuring-machines', { row: 'N114', m: L(['KLA', 51.5], ['ASML', 47.9]) });
R('line-width-microscopes', { row: 'N66', of: 'critical dimension metrology tools', m: L(['Hitachi High-Tech', 71.9], ['Applied Materials', 27.5]) });
R('leading-edge-chips', { n: 3, y: '2026', m: L(['TSMC', 'one of three'], ['Samsung Foundry', 'one of three'], ['Intel Foundry', 'one of three'], ['Rapidus', 'making prototypes']) });
R('older-chips', { m: L('SMIC', 'Hua Hong Semiconductor', 'GlobalFoundries', 'UMC', 'Tower Semiconductor') });
R('hbm', { y: 'first quarter of 2026', n: 3, m: L(['SK hynix', 56.4], ['Micron Technology', 23.1], ['Samsung Memory', 20.5], ['CXMT', 'began mass production of HBM3E in November 2026, Morgan Stanley said, according to Reuters'], ['@XMC, China', 'beginning to make it, Epoch AI said in September 2026']) });
R('dram', { y: '2026', m: L(['SK hynix', 'one of three that together took over 90 percent of world sales, early 2026'], ['Samsung Memory', 'one of three that together took over 90 percent of world sales, early 2026'], ['Micron Technology', 'one of three that together took over 90 percent of world sales, early 2026'], 'CXMT', 'Nanya Technology', 'Winbond Electronics') });
R('flash-storage', { m: L(['Samsung Memory', { v: 32.9, t: '32.9 percent of world sales, by figures published in 2025' }], ['SK hynix', { v: 19.7, t: '19.7 percent of world sales, by figures published in 2025' }], ['Kioxia', { v: 14.9, t: '14.9 percent of world sales, by figures published in 2025' }], ['Micron Technology', { v: 11.9, t: '11.9 percent of world sales, by figures published in 2025' }], ['Sandisk', { v: 10.1, t: '10.1 percent of world sales, by figures published in 2025' }], ['YMTC', { v: 8.9, t: '8.9 percent of world sales, by figures published in 2025' }]) });
R('advanced-packaging', { y: '2026', m: L(['TSMC', 'the leader'], 'ASE Technology Holding', 'Amkor Technology', 'Intel Foundry', 'JCET Group', 'Powertech Technology', 'Tongfu Microelectronics'), verb: 'do' });
R('memory-stacking-machines', { m: L(['ASMPT', 'the leader in 2025 across all uses, it says'], ['Hanmi Semiconductor', 'first in those that stack HBM, it said in 2024'], 'BE Semiconductor Industries', 'Kulicke and Soffa') });
R('hybrid-bonding-machines', { row: 'N10', m: L(['BE Semiconductor Industries', 'the leader for single chips, it says'], ['EV Group', 47.9, 'wafer bonders and aligners', 'N10'], ['Tokyo Electron', 25.6, 'wafer bonders and aligners', 'N10'], ['SUSS MicroTec', 20.9, 'wafer bonders and aligners', 'N10'], ['@Scientech, Taiwan', 4.5, 'wafer bonders and aligners', 'N10'], 'ASMPT', 'Applied Materials', 'Piotech') });
R('build-up-film', { y: '2026', m: L(['Ajinomoto', { v: 95, t: 'over 95 percent of the market for this film since its launch, Ajinomoto says' }], ['@WaferChem, Taiwan', 'sells a rival film, TBF']) });
R('glass-cloth', { m: L(['Nittobo', 'claims the lead in the low-expansion kind']) });
R('laminates', { y: '2024', m: L(['Mitsubishi Gas Chemical', 'about 40 percent of world sales of substrate materials, it says, 2024'], 'Panasonic Industry', 'Resonac Holdings') });
R('package-substrates', { m: L('Ibiden', 'Shinko Electric Industries', 'Unimicron', 'Kinsus Interconnect', 'Nan Ya PCB', 'AT&S', 'Samsung Electro-Mechanics', 'LG Innotek', 'Toppan Holdings', 'TTM Technologies') });
R('glass-core-substrates', { m: L(['Absolics', 'preparing to make them'], ['Samsung Electro-Mechanics', 'preparing to make them'], ['Corning', 'offers the glass']), verb: 'work' });
R('circuit-boards', { m: L('Victory Giant Technology', 'Unimicron', 'TTM Technologies', 'WUS Printed Circuit', 'Gold Circuit Electronics', 'Nan Ya PCB', 'AT&S') });
R('dicing-and-grinding-machines', { row: 'N71', m: L(['Disco Corporation', 87], ['Tokyo Seimitsu (Accretech)', 8.1], ['ASMPT', 2.5]) });
R('wire-bonders', { row: 'N74', m: L(['Kulicke and Soffa', 64.9], ['ASMPT', 21.3], ['@Yamaha Robotics, Japan', 4.9], ['@Hesse, Germany', 3.8]) });
R('chip-testers', { row: 'N120', m: L(['Advantest', 62.7], ['Teradyne', 21.8], ['@Hangzhou Changchuan, China', 4.3], ['@DI, South Korea', 2.1], ['@AccoTEST, China', 1.8], ['Chroma ATE', 1.5]) });
R('probe-cards', { y: '2024', m: L(['Technoprobe', 'first in 2024 excluding memory, and second overall, by TechInsights’ count'], ['FormFactor', 'first in 2024 overall, and second excluding memory, by TechInsights’ count'], ['Micronics Japan', 'third in 2024 overall, by TechInsights’ count'], ['MPI Corporation', 'fourth in 2024 overall, and third excluding memory, by TechInsights’ count']) });
R('test-handling-machines', { row: 'N83', m: L(['Tokyo Electron', 19.9], ['Tokyo Seimitsu (Accretech)', 17.1], ['@Hon Technologies, Taiwan', 13.5], ['@Semics, South Korea', 9.5], ['@Hangzhou Changchuan, China', 6.7], ['SEMES', 6.5], ['FormFactor', 4.5], ['Cohu', 4], ['Advantest', 3.3], ['Chroma ATE', 2.4], ['@Pentamaster, Malaysia', 2], ['ASMPT', 1.2], 'Aehr Test Systems', 'MPI Corporation') });
R('assembly-and-test', { m: L(['ASE Technology Holding', 'the leading provider, it says'], 'Amkor Technology', 'JCET Group', 'Powertech Technology', 'Tongfu Microelectronics', 'Hua Tian Technology', 'King Yuan Electronics', 'Chipbond Technology', 'UTAC Holdings'), verb: 'do' });
R('ai-chip-links', { m: L(['Nvidia', 'sells its own'], ['Broadcom', 'has shipped one since July 2025']) });
R('network-switches', { m: L('Broadcom', 'Marvell Technology', 'Nvidia', 'Arista Networks', 'Cisco Systems', 'Accton Technology', 'Celestica', 'Hewlett Packard Enterprise') });
R('optical-transceivers', { m: L('Innolight Technology', 'Eoptolink Technology', 'Coherent Corp', 'Lumentum', 'Fabrinet') });
R('laser-chips', { m: L('Coherent Corp', 'Lumentum', 'Broadcom') });
R('indium-phosphide-wafers', { m: L(['AXT', 'made in China'], ['JX Advanced Metals', 'made in Japan'], ['@Sumitomo Electric, Japan', 'named by AXT as a competitor']) });
R('cables-and-fiber', { m: L('Amphenol', 'Corning', 'Luxshare Precision', 'Credo Technology', 'Astera Labs', 'Marvell Technology') });
R('in-package-optics', { m: L('Broadcom', 'Nvidia', 'TSMC', 'Ayar Labs', 'Lightmatter', 'Tower Semiconductor', 'GlobalFoundries'), verb: 'develop' });
R('ai-servers', { y: '2026', m: L(['Hon Hai Precision', 'the largest, it says'], 'Quanta Computer', 'Wistron', 'Wiwynn', 'Inventec', 'Super Micro Computer', 'Dell Technologies', 'Hewlett Packard Enterprise', 'Lenovo', 'Celestica', 'Jabil', ['Nvidia', 'designs them'], ['AMD', 'designs them']) });
R('rack-power', { m: L('Delta Electronics', 'Vertiv', 'Schneider Electric', 'Eaton', 'Advanced Energy Industries') });
R('voltage-chips', { m: L(['Infineon', { v: 17.3, t: '17.3 percent of world sales of power discretes and modules, 2025' }], 'Monolithic Power Systems') });
R('transformers', { m: L('Hitachi Energy', 'Omterra', 'GE Vernova', 'Eaton', 'Schneider Electric', '@ABB, Switzerland') });
R('gas-turbines', { m: L('GE Vernova', 'Omterra', 'Mitsubishi Power') });
R('liquid-cooling', { m: L('CoolIT Systems', 'Vertiv', 'Delta Electronics', 'Schneider Electric', 'Nidec', 'Jabil', 'Super Micro Computer', 'Lenovo', 'Wistron', 'Eaton') });

/* firms in a list whose source says they do not make the part yet. They never stand under "Others". The words are the
   sentence that may stand there instead, or '' */
exports.YET = { 'leading-edge-chips': { Rapidus: 'Rapidus is making prototypes.' }, 'immersion-scanners': { '@Shanghai Aishengna, China': 'Shanghai Aishengna is reported to have started.' }, 'glass-core-substrates': { Absolics: 'Absolics is preparing to make them.', 'Samsung Electro-Mechanics': 'Samsung Electro-Mechanics is preparing to make them.', Corning: '' } };
/* parts whose list of makers is whole, or nearly: a source counts them, or the shares in CSET's row add up to 95 percent or more. Elsewhere
   makers are missing, and a firm's screen does not name two or three others as if they were all */
exports.whole = (id) => { const r = M[id], s = r.m.filter((x) => typeof x[1] === 'number' && !x[2]).reduce((a, x) => a + x[1], 0); return !!r.n || !!r.all || s >= 95; };
/* firms that design and do not build. They never stand under "Others" where the part is something that is built */
exports.DESIGN = ['Nvidia', 'AMD'];
/* a heading over a list of makers whose source counts the major ones alone */
exports.HEAD = { polysilicon: 'Five major makers' };
/* a maker's standing in one line. full: with the year, for a list. short: for the line under a country's item */
exports.M = M;
exports.maker = (id, firm) => M[id].m.find((x) => x[0] === firm);
exports.how = (id, firm, full) => { const r = M[id], x = r.m.find((y) => y[0] === firm); if (!x || x[1] === undefined) return ''; if (typeof x[1] === 'string') return x[1]; if (typeof x[1] === 'object') return full ? x[1].t : x[1].t.replace(/, (by figures published in )?20\d\d$/, ''); const of = x[2] || r.of; return x[1] + ' percent of world sales' + (of ? ' of ' + of : '') + (r.by ? ', by ' + r.by : '') + (full ? ', ' + r.y : ''); };
exports.share = (id, firm) => { const x = exports.maker(id, firm); return !x ? null : typeof x[1] === 'number' ? x[1] : x[1] && x[1].v ? x[1].v : null; };
/* the parts one firm leads by far: over 60 percent of world sales, and no source gives a full count of makers */
exports.far = () => Object.keys(M).filter((id) => !M[id].n && M[id].m.length).map((id) => [id, M[id].m[0][0], exports.share(id, M[id].m[0][0])]).filter((x) => x[2] >= 60).sort((a, b) => b[2] - a[2]);
/* the same list as the screen Dominant firms has it. APART names the kinds of tool that AI chips do not need, which stand on their own screens and
   under Europe, and not there. Imprint lithography is all that EV Group leads by more than half, so its position stays "Major" (24 Dec 2026) */
exports.APART = ['nanoimprint'];
exports.ahead = () => exports.far().filter((x) => !exports.APART.includes(x[0]));
