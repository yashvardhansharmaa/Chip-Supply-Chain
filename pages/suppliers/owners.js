/* who owns a firm, in a sentence with its source (audit of 22 December, f1/cities-owners.json), and where it is based, where one town does
   not say it. OWNER: [the sentence, the source's few words, publisher, document, address]. '' where the firm's own sentence names the
   owner. A firm whose owner has no approved source has the sentence alone, and stands in NONE */
'use strict';
const TW = 'https://openapi.twse.com.tw/v1/opendata/t187ap02_L', twse = ['Taiwan Stock Exchange, 2026', 'Taiwan Stock Exchange', 'List of holders above 10 percent, read 22 December 2026', TW];
const SAM = ['Samsung, 2025', 'Samsung Electronics', 'Financial statements 2025, December 2025', 'https://images.samsung.com/kdp/ir/financial-info/2025/2025_quarter04_all.pdf'];
exports.OWNER = {
  'Arm Holdings': ['Owned mostly by SoftBank Group of Japan', 'Arm, 2026', 'Arm', 'Annual report for the year to March 2026, page 170', 'https://investors.arm.com/static-files/29742a1f-33e5-4320-9a45-4079efcdb321#page=170'],
  'Alphawave Semi': ['Owned by Qualcomm of the United States', 'Qualcomm, 2025', 'Qualcomm', 'Qualcomm Completes Acquisition of Alphawave Semi, 18 December 2025', 'https://www.qualcomm.com/news/releases/2025/12/qualcomm-completes-acquisition-of-alphawave-semi'],
  'Imagination Technologies': ['Owned by Canyon Bridge Capital Partners'],
  Google: ['Part of Alphabet', 'Alphabet, 2026', 'Alphabet', 'Earnings call for the third quarter of 2026, 28 October 2026', 'https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf'],
  'Annapurna Labs': ['Owned by Amazon', 'Amazon, 2026', 'Amazon', 'Take a look inside the lab where AWS makes custom chips, read in 2026', 'https://www.aboutamazon.com/news/aws/take-a-look-inside-the-lab-where-aws-makes-custom-chips'],
  'Microsoft Azure Silicon': ['Part of Microsoft', 'Microsoft, 2026', 'Microsoft', 'Company blog, 12 October 2026', 'https://blogs.microsoft.com/blog/2026/10/12/microsoft-to-expand-azure-maia-system-to-multi-gigawatt-deployments/'],
  'Global Unichip': ['Its largest shareholder is TSMC', ...twse],
  HiSilicon: ['Owned by Huawei Technologies', 'CSET, 2024', 'CSET, a research center at Georgetown University', 'Pushing the Limits: Huawei’s AI Chip Tests U.S. Export Controls, June 2024', 'https://cset.georgetown.edu/publication/pushing-the-limits-huaweis-ai-chip-tests-u-s-export-controls/'],
  GlobalWafers: ['Controlled by Sino-American Silicon Products', 'GlobalWafers, 2026', 'GlobalWafers', 'Annual report 2025, page 13', 'https://www.sas-globalwafers.com/wp-content/uploads/2026/04/GlobalWafers_2025-Annual-Report-EN.pdf#page=13'],
  'SK Siltron': ['SK agreed in July 2026 to sell 70.6 percent of it to Doosan', 'Doosan, 2026', 'Doosan', 'Press release, July 2026', 'https://www.doosan.com/en/media-center/press-release_view?id=20172812'],
  'Hemlock Semiconductor': ['Owned mostly by Corning', 'Hemlock, 2026', 'Hemlock Semiconductor', 'Release on its new chief operating officer, January 2026', 'https://www.hscpoly.com/hsc-appoints-new-chief-operating-officer/'],
  'JSR Corporation': ['Owned by Japan Investment Corporation', 'JIC Capital, 2026', 'JIC Capital', 'On its plan to sell JSR, 9 November 2026', 'https://www.jiccapital.co.jp/en/news/.assets/E_20261109_JIC_JICC_PressRelease%2B-ebef2bde.pdf'],
  Inpria: ['Owned by JSR Corporation of Japan', 'Inpria, 2026', 'Inpria', 'Company website, read in 2026', 'https://www.inpria.com/'],
  'SK Specialty': ['Owned mostly by Hahn & Company', 'SK Specialty, 2026', 'SK Specialty', 'Business report for 2025, page 33, in Korean, 31 March 2026', 'https://www.skspecialty.com/new/jpn/pdf/ir4/25/[%EC%97%90%EC%8A%A4%EC%BC%80%EC%9D%B4%EC%8A%A4%ED%8E%98%EC%85%9C%ED%8B%B0]%205%EA%B8%B0%20%EC%82%AC%EC%97%85%EB%B3%B4%EA%B3%A0%EC%84%9C(2026.03.31).pdf#page=33'],
  SMEE: ['An affiliate of Shanghai Electric, a group the city of Shanghai controls', 'F10'],
  Cymer: [''], 'Siemens EDA': [''], 'Intel Foundry': [''], 'Hon Hai Precision': ['Its formal name is Hon Hai Precision Industry', 'f:Hon Hai Precision'], Eaton: [''],
  Gigaphoton: ['Owned by Komatsu', 'Gigaphoton, 2026', 'Gigaphoton', 'Company profile, read in 2026', 'https://www.gigaphoton.com/company'],
  'Carl Zeiss SMT': ['Part of Zeiss Group', 'Zeiss, 2026', 'Zeiss', 'About its semiconductor business, read in 2026', 'https://www.zeiss.com/semiconductor-manufacturing-technology/about-us.html'],
  'Edwards Vacuum': ['Owned by Atlas Copco of Sweden', 'Edwards, 2026', 'Edwards', 'About the company, read in 2026', 'https://www.edwardsvacuum.com/en-uk/about-us'],
  'Pfeiffer Vacuum': ['Owned mostly by Busch Group', 'Pfeiffer, 2026', 'Pfeiffer Vacuum', 'Annual report 2025, page 133, in German', 'https://s1.q4cdn.com/944141433/files/doc_financials/2025/ar/Pfeiffer-Vacuum_Geschaeftsbericht-2025.pdf#page=133'],
  'IMS Nanofabrication': ['Owned mostly by Intel of the United States', 'IMSOWN'],
  'NuFlare Technology': ['Owned by Toshiba', 'NuFlare, 2026', 'NuFlare', 'About the company, read in 2026', 'https://www.nuflare.co.jp/english/corporate/about/'],
  'Hitachi High-Tech': ['Owned by Hitachi', 'Hitachi, 2020', 'Hitachi', 'Result of its tender offer, 7 April 2020', 'https://www.hitachi.com/en/press/articles/2020/04/0407/'],
  SEMES: ['Owned mostly by Samsung Electronics', 'Samsung, 2026', 'Samsung Electronics', 'Half-year report 2026, page 60', 'https://images.samsung.com/is/content/samsung/assets/global/ir/docs/2026_Half_Interim_Report.pdf#page=60'],
  'Samsung Foundry': ['Part of Samsung Electronics', ...SAM], 'Samsung Memory': ['Part of Samsung Electronics', ...SAM],
  GlobalFoundries: ['Its largest shareholder is Mubadala of Abu Dhabi', 'GlobalFoundries, 2026', 'GlobalFoundries', 'Release on a share sale, 11 March 2026', 'https://www.globenewswire.com/news-release/2026/03/11/3254190/0/en/GlobalFoundries-Announces-Launch-of-Public-Secondary-Offering-and-Concurrent-Share-Repurchase.html'],
  'SK hynix': ['Part of SK Group', 'SK Square, 2026', 'SK Square', 'Business report for 2025, in Korean, 17 March 2026', 'https://dart.fss.or.kr/report/viewer.do?rcpNo=20260317000635&dcmNo=11132576&eleId=9&offset=0&length=0&dtd=dart4.xsd'],
  'Nanya Technology': ['Part of Formosa Plastics Group', ...twse], 'Nan Ya PCB': ['Part of Formosa Plastics Group', ...twse],
  'UTAC Holdings': ['Bought by Wise Road Capital in 2020'],
  'Shinko Electric Industries': ['Taken private in 2025. Under the plan, funds of the state-backed Japan Investment Corporation hold 80 percent, Dai Nippon Printing 15 and Mitsui Chemicals 5', 'F14'],
  Unimicron: ['Its largest shareholder is United Microelectronics, with 13 percent of it', 'UMC, 2026', 'UMC', 'Annual report for 2025 (Form 20-F), page 141', 'https://www.umc.com/upload/media/08_Investors/Annual_Reports/Form-20_pdf_eng/Form_20-F_December_31_2025.pdf#page=141'],
  'Samsung Electro-Mechanics': ['Part of Samsung group', 'Samsung Electro-Mechanics, 2026', 'Samsung Electro-Mechanics', 'Business report for 2025, in Korean, 2026', 'https://m.samsungsem.com/resources/file/kr/ir/archive/25_Business_Report.pdf'],
  'LG Innotek': ['Part of LG group', 'LG Innotek, 2026', 'LG Innotek', 'Business report for 2025, in Korean, 12 March 2026', 'https://dart.fss.or.kr/report/viewer.do?rcpNo=20260312001270&dcmNo=11116775&eleId=9&offset=0&length=0&dtd=dart4.xsd'],
  'Panasonic Industry': ['Part of Panasonic Holdings', 'Panasonic, 2026', 'Panasonic Holdings', 'Group companies, read in 2026', 'https://holdings.panasonic/global/corporate/about/group-companies.html'],
  Absolics: ['A subsidiary of SKC of South Korea', 'NIST, 2024', 'NIST, the US standards agency', 'Absolics (Georgia), 5 July 2024', 'https://www.nist.gov/chips/absolics-georgia-covington'],
  Wiwynn: ['Its largest shareholder is Wistron', 'Wiwynn, 2026', 'Wiwynn', 'Its ten largest shareholders, March 2026', 'https://www.wiwynn.com/hubfs/Investors/Shareholders_Services/2026_Top10_Shareholders_EN.pdf'],
  'CoolIT Systems': ['Owned by Ecolab of the United States', 'Ecolab, 2026', 'Ecolab', 'Ecolab Closes CoolIT Acquisition, July 2026', 'https://www.ecolab.com/en-us/media-center/news/ecolab-closes-coolit-acquisition-and-expands-ai-cooling-platform'],
  'Hitachi Energy': ['Owned by Hitachi of Japan', 'ABB, 2022', 'ABB, the former co-owner', 'ABB completes sale of remaining stake in Hitachi Energy to Hitachi, December 2022', 'https://new.abb.com/news/detail/98507/abb-completes-sale-of-remaining-stake-in-hitachi-energy-to-hitachi'],
  'Mitsubishi Power': ['Part of Mitsubishi Heavy Industries', 'Mitsubishi Power, 2026', 'Mitsubishi Power', 'About the company, read in 2026', 'https://power.mhi.com/about/outline'],
};
/* no approved source states it. The checker found the fact in trade press alone */
exports.NONE = ['Imagination Technologies', 'UTAC Holdings'];
/* where one town and one country do not say it. '' where no page of the firm's own gives its town */
exports.BASE = {
  GlobalFoundries: 'Based in Malta, New York, United States', Eaton: 'Registered in Ireland', Fabrinet: 'Registered in the Cayman Islands', Groq: '',
  'Kulicke and Soffa': 'Based in Singapore and in Fort Washington, United States', Lenovo: 'Based in Beijing, China, and in Morrisville, United States',
};
