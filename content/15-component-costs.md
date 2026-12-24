---json
{
  "id": "component-costs",
  "number": 15,
  "title": "The Economics of the AI Buildout",
  "oneLiner": "Money paid for AI passes from labs such as Anthropic and OpenAI to cloud companies, then to Nvidia and its suppliers. Nvidia's data center revenue was $107.6 billion in the three months to October 2026. Anthropic's annualized run-rate revenue was about $81 billion at the end of October.",
  "plain": "Customers pay AI labs such as Anthropic to use their models. A lab pays mostly cloud companies for computing power, which is its largest operating cost ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)) ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). The cloud companies buy servers built around AI chips designed by firms such as Nvidia ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). The designers buy memory for the chips and pay manufacturing partners to make them ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). Much of the spending comes before the revenue, because labs contract for computing power and cloud companies buy chips and buildings in advance ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=162)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Some suppliers also invest in or lend to their customers ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)).",
  "openSection": "What an Nvidia AI chip costs to buy",
  "openLabel": "AI chip prices",
  "bridge": "The physical chain ends in a powered data center. The money that pays for it runs the other way, from the customer down to the parts makers.",
  "specimen": "wafer-cost",
  "specimenCaption": "Epoch AI’s December 2025 estimate of what it cost to build one Nvidia B200, about $6,400, drawn as a display drawer of the chip’s parts. The parts are drawn at the same scale, and each compartment’s floor area matches the part’s share of the cost. Epoch AI puts memory, 192 GB of HBM3E at $14 to $17 a gigabyte, at half the cost. The packages that fail testing add $1,000, since their dies and memory are lost. The parts’ sizes are estimated for the drawing, and the board and its power parts are drawn for illustration.",
  "keyFacts": [
    {
      "fact": "Anthropic's unaudited revenue was $33,242 million in the first nine months of 2026, and its compute and infrastructure expense $18,808 million",
      "source": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174"
    },
    {
      "fact": "Nvidia's supply commitments rose from $279 billion to $390 billion in the quarter to October 2026, mainly for memory",
      "source": "https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3"
    },
    {
      "fact": "Anthropic's cost of revenue, substantially all compute for serving customers, was $4,812 million in the first nine months of 2026",
      "source": "https://www.anthropic.com/document/prospectus-financial-statements#page=42"
    },
    {
      "fact": "Anthropic's revenue divided by its compute and infrastructure expense rose from 0.40 in the first quarter of 2025 to 1.72 in the third quarter of 2026",
      "source": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164"
    },
    {
      "fact": "Anthropic's committed spending under purchase agreements and leases was about $900.9 billion in November 2026, of which about $451.6 billion is expected before the end of 2030",
      "source": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165"
    },
    {
      "fact": "Anthropic's net loss was $104,039 million in the first nine months of 2026, of which $94,324 million came from changes in the fair value of convertible notes and similar instruments",
      "source": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174"
    },
    {
      "fact": "Nvidia's data center revenue was $107.6 billion in the quarter to 25 October 2026, $60.1 billion of it from hyperscale customers",
      "source": "https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2"
    },
    {
      "fact": "In Epoch AI's model, servers are $21,188 million of the $37,883 million up-front cost of a one-gigawatt AI data center",
      "source": "https://epoch.ai/data-insights/ai-datacenter-cost-breakdown"
    },
    {
      "fact": "Micron's gross margin was 86.8 percent in its quarter to 3 September 2026",
      "source": "https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx"
    }
  ],
  "figures": [
    {
      "id": "spending-before-revenue",
      "type": "animation",
      "src": "money-timing",
      "title": "Why the spending comes before the revenue",
      "note": "One batch of capacity, simplified. The spacing of the drawings and the length of the bands are not to scale and stand for no amounts. Some revenue starts once the capacity is online. A lab earns revenue on older capacity throughout. A lab can also pay some costs before the capacity is online. Anthropic's accounts show advance payments, called prepayments, for leased assets and equipment."
    },
    {
      "id": "anthropic-compute-headings",
      "type": "statement",
      "short": "Anthropic's compute and infrastructure expense under three of its four expense headings",
      "title": "Anthropic's operating expenses sorted by purpose, first nine months of 2026, unaudited",
      "finding": "Anthropic's compute and infrastructure expense of $18,808 million falls under three of its four expense headings",
      "unit": "$ millions",
      "head": "Operating expenses by purpose",
      "rows": [
        {
          "name": "Cost of revenue",
          "value": 4812,
          "holds": "Substantially all of it compute",
          "also": " for serving customers, plus some staff and overhead costs"
        },
        {
          "name": "Research and development",
          "value": 19240,
          "holds": "Compute for model development, research and Anthropic's own use of Claude",
          "also": ", plus staff, software and overhead costs"
        },
        {
          "name": "Sales and marketing",
          "value": 6619,
          "holds": "Compute for free users",
          "also": ", plus fees to channel partners, marketing and advertising, staff and overhead costs"
        },
        {
          "name": "General and administrative",
          "value": 3831,
          "also": "Matched charitable donations, staff, facilities, overhead, legal fees and taxes other than income tax"
        }
      ],
      "total": {
        "name": "Total operating expenses",
        "value": 34502
      },
      "line": {
        "by": "Sorted by kind",
        "name": "Compute and infrastructure",
        "shown": "$18,808 million",
        "words": "some of it under each of these three headings, in amounts Anthropic does not state"
      },
      "data": [
        [
          "Cost of revenue, substantially all of it compute for serving customers",
          4812
        ],
        [
          "Research and development, which holds compute for model development, research and Anthropic's own use of Claude",
          19240
        ],
        [
          "Sales and marketing, which holds compute for free users",
          6619
        ],
        [
          "General and administrative",
          3831
        ],
        [
          "Total operating expenses",
          34502
        ],
        [
          "Compute and infrastructure, sorted by kind, some of it under each of the first three headings",
          18808
        ]
      ],
      "source": {
        "label": "Anthropic's financial statements, note on operating expenses by function",
        "url": "https://www.anthropic.com/document/prospectus-financial-statements#page=42"
      },
      "sources": [
        {
          "label": "Anthropic prospectus, 11 November 2026, results of operations",
          "url": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174"
        },
        {
          "label": "its cloud partnerships",
          "url": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=128",
          "marks": [
            "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=117",
            "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=128"
          ]
        }
      ],
      "note": "Its description of general and administrative names no compute. Channel partners include Amazon, Google and Microsoft, which offer Claude on their cloud platforms. Anthropic pays each a fee."
    },
    {
      "id": "anthropic-commitments",
      "type": "bars",
      "title": "Anthropic's spending commitments under seven of its compute arrangements, as of November 2026",
      "finding": "Four of Anthropic's most significant compute arrangements set a rent or a minimum, and three set a ceiling or can be canceled",
      "unit": "$B",
      "groups": [
        {
          "at": "Broadcom",
          "name": "A fixed rent or a minimum it must pay"
        },
        {
          "at": "SpaceX",
          "name": "A ceiling, or an amount that can be canceled",
          "open": true
        }
      ],
      "open": [
        "SpaceX",
        "Nscale",
        "Lambda"
      ],
      "data": [
        [
          "Broadcom",
          161.2
        ],
        [
          "Google",
          121.3
        ],
        [
          "Amazon",
          110
        ],
        [
          "Microsoft",
          47.2
        ],
        [
          "SpaceX",
          120.5
        ],
        [
          "Nscale",
          44.6
        ],
        [
          "Lambda",
          41.3
        ]
      ],
      "shown": {
        "Broadcom": "about $161.2B",
        "Google": "at least about $121.3B",
        "Amazon": "at least $110.0B",
        "Microsoft": "at least $47.2B",
        "SpaceX": "up to $120.5B",
        "Nscale": "up to about $44.6B",
        "Lambda": "about $41.3B"
      },
      "subs": {
        "Broadcom": "rent, excluding interest",
        "Microsoft": "can rise to $49.2B",
        "SpaceX": "either party can cancel on 90 days' notice after January and March 2027",
        "Lambda": "Anthropic owes fees only as capacity is delivered, and either party can end about $34.9B of it"
      },
      "source": {
        "label": "Anthropic prospectus, 11 November 2026, infrastructure service arrangements",
        "url": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201"
      },
      "sources": [
        {
          "label": "equipment leases and the Nscale and Lambda agreements",
          "url": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202"
        }
      ],
      "note": "Two further commitments have no fixed amount. Anthropic expects to spend more than $20.0 billion under its AMD agreement if it takes all of the first tranche, or batch. It estimates more TPU capacity, delivered between 2028 and 2031, at about $125.0 billion to $150.0 billion. Neither is in its total commitments of about $900.9 billion, which also cover data center leases and other agreements.",
      "termsHead": "Term",
      "termsAt": "col",
      "terms": {
        "Broadcom": "five-year leases",
        "Google": "to Jul 2033",
        "Amazon": "to Apr 2036",
        "Microsoft": "to Jun 2033",
        "SpaceX": "into 2029",
        "Nscale": "into 2033",
        "Lambda": "into 2034"
      }
    },
    {
      "id": "h100-rental",
      "type": "columns",
      "title": "What renting one Nvidia H100 costs per hour, SemiAnalysis composite index, second half of 2023 to November 2026",
      "finding": "Renting an Nvidia H100 cost $3.44 an hour in November 2026 on SemiAnalysis's index, up from a low of $2.79 in July 2025",
      "unit": "$/hr",
      "mark": "Nov 2026",
      "data": [
        [
          "H2 2023",
          6.57
        ],
        [
          "Q2 2024",
          4.75
        ],
        [
          "Q4 2024",
          3.91
        ],
        [
          "Q2 2025",
          3.31
        ],
        [
          "Jul 2025",
          2.79
        ],
        [
          "Dec 2025",
          2.81
        ],
        [
          "Jun 2026",
          3.08
        ],
        [
          "Nov 2026",
          3.44
        ]
      ],
      "shown": {
        "H2 2023": "$6.57",
        "Q2 2024": "$4.75",
        "Q4 2024": "$3.91",
        "Q2 2025": "$3.31",
        "Jul 2025": "$2.79",
        "Dec 2025": "$2.81",
        "Jun 2026": "$3.08",
        "Nov 2026": "$3.44"
      },
      "source": {
        "label": "SemiAnalysis GPU rental price index, detailed pricing history, read 1 December 2026",
        "url": "https://gpu-index.semianalysis.com/"
      },
      "note": "Dollars per GPU-hour. The index combines rental prices seen across cloud companies and marketplaces with contract surveys. Its history gives a value for the second half of 2023, then one per quarter to mid-2025 and one per month since. Shown are one value per half year, the lowest month, July 2025, and the latest month, each labeled with its period. SemiAnalysis revises past values, and these are as its history showed them on 1 December 2026. The same page's current-pricing table gave $3.49 for November 2026, a separate reading. The price of one chip model also reflects its age."
    },
    {
      "id": "gw-cost-split",
      "type": "stack",
      "title": "Up-front cost of an AI data center with one gigawatt of power for its IT equipment, Epoch AI model, May 2026",
      "finding": "Servers are $21,188 million of the $37,883 million up-front cost in Epoch AI's model of a one-gigawatt AI data center",
      "unit": "$M",
      "data": [
        [
          "Servers",
          21188
        ],
        [
          "Facility",
          11433
        ],
        [
          "Network infrastructure",
          4925
        ],
        [
          "Land",
          172
        ],
        [
          "Utility works",
          164
        ]
      ],
      "source": {
        "label": "Epoch AI, total cost of ownership of a one-gigawatt AI data center, May 2026",
        "url": "https://epoch.ai/data-insights/ai-datacenter-cost-breakdown"
      },
      "note": "A stylized model of a data center owned and operated by a US hyperscaler, with 1 GW of power for its IT equipment and Nvidia GB200 NVL72 racks. Server costs are based on SemiAnalysis estimates. Epoch AI's table prints no unit. Its text gives the total as $38 billion, so the figures are millions of dollars."
    },
    {
      "id": "gross-margins",
      "type": "bars",
      "title": "Company-wide gross margin, quarters ended August to October 2026",
      "finding": "Gross margins were 53.1 to 86.8 percent at the memory maker, the chipmaker and the chip designers, and 6.02 to 21.0 percent at the four firms that build servers",
      "unit": "%",
      "data": [
        [
          "Micron, memory",
          86.8
        ],
        [
          "Nvidia, chip design",
          74.8
        ],
        [
          "TSMC, chipmaking",
          66.4
        ],
        [
          "AMD, chip design",
          54
        ],
        [
          "Marvell, chip design",
          53.1
        ],
        [
          "Dell, servers and PCs",
          21
        ],
        [
          "Supermicro, servers",
          12.7
        ],
        [
          "Wiwynn, servers",
          8.9
        ],
        [
          "Hon Hai, electronics assembly",
          6.02
        ]
      ],
      "shown": {
        "Dell, servers and PCs": "21.0%",
        "Hon Hai, electronics assembly": "6.02%"
      },
      "source": {
        "label": "Micron, fiscal fourth-quarter 2026 results, September 2026",
        "url": "https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx"
      },
      "sources": [
        {
          "label": "Nvidia",
          "url": "https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=1"
        },
        {
          "label": "TSMC",
          "url": "https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2026-10/f83780000ddc0c3b48e57a87eab6814c4ab35058/3Q26%20ManagementReport.pdf#page=1"
        },
        {
          "label": "AMD",
          "url": "https://ir.amd.com/news-events/press-releases/detail/1303/amd-reports-third-quarter-2026-financial-results"
        },
        {
          "label": "Marvell",
          "url": "https://investor.marvell.com/news-events/press-releases/detail/1031/mar"
        },
        {
          "label": "Dell",
          "url": "https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results"
        },
        {
          "label": "Supermicro",
          "url": "https://s204.q4cdn.com/707617056/files/content_files/FQ127-Prepared-Remarks.pdf#page=7"
        },
        {
          "label": "Wiwynn",
          "url": "https://www.wiwynn.com/news/wiwynn-reports-third-quarter-2026-financial-results"
        },
        {
          "label": "Hon Hai",
          "url": "https://www.honhai.com/en-us/press-center/press-releases/latest-news/2154"
        }
      ],
      "note": "Each figure is for the whole company, including products outside AI, and keeps the precision its company reports. The quarters are Marvell's to 1 August 2026, Micron's to 3 September, AMD's to 26 September, Nvidia's to 25 October and Dell's to 30 October. TSMC's, Wiwynn's and Hon Hai's are the third quarter of 2026, and Supermicro's is its first quarter of fiscal 2027. The six US firms' figures are under US accounting rules, known as GAAP."
    },
    {
      "id": "b200-price",
      "type": "scale-rows",
      "title": "Epoch AI's December 2025 estimate of what one Nvidia B200 cost to make, and the price Jensen Huang gave for it in March 2024",
      "finding": "Epoch AI says the B200's reported price implies a chip‑level gross margin of around 82 percent for Nvidia",
      "scale": "$40,000",
      "mark": "Reported price per chip",
      "rows": [
        {
          "name": "Cost to make one B200",
          "shown": "about $6,400",
          "at": 0.16,
          "band": [
            0.1425,
            0.1825
          ],
          "words": "Epoch AI's estimate, December 2025, within a range of $5,700 to $7,300. It counts only variable costs and leaves out fixed costs such as research and development."
        },
        {
          "name": "Reported price per chip",
          "shown": "$30,000 to $40,000",
          "at": 0.75,
          "to": 1,
          "words": "Jensen Huang, then Nvidia's chief executive, to CNBC in March 2024, as cited by Epoch AI."
        }
      ],
      "data": [
        [
          "Cost to make one B200, Epoch AI's estimate, December 2025",
          "about $6,400, within a range of $5,700 to $7,300"
        ],
        [
          "Reported price per chip, Jensen Huang to CNBC in March 2024, as cited by Epoch AI",
          "$30,000 to $40,000"
        ]
      ],
      "source": {
        "label": "Epoch AI, B200 cost model, December 2025, which cites the March 2024 CNBC report of its price",
        "url": "https://epoch.ai/data-insights/b200-cost-breakdown"
      },
      "sources": [
        {
          "label": "its method for AI chip sales",
          "url": "https://epoch.ai/data/ai-chip-sales-documentation/methodology"
        }
      ],
      "note": "Epoch AI says Nvidia's realized margin on Blackwell is likely lower than the chip-level estimate, since most Blackwell revenue comes from servers and rack systems, which may carry lower margins."
    }
  ]
}
---
# The Economics of the AI Buildout

Anthropic, the company that makes the Claude AI models, published its accounts in the prospectus for its November 2026 share sale ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=161)). Anthropic's unaudited revenue in the first nine months of 2026 was $33,242 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Its compute and infrastructure expense, the cost of the computing power that trains and runs its models, was $18,808 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). The same prospectus put its committed spending under purchase agreements and leases at about $900.9 billion ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)).

## What an Nvidia AI chip costs to buy

A flagship Nvidia AI chip costs tens of thousands of dollars. The H100 and H200 sold for about $25,000 on average outside China through October 2025, by round totals from Jensen Huang, then Nvidia's chief executive ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). In March 2024, before the next generation, Blackwell, went on sale, he had put its B200 at $30,000 to $40,000 ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Morgan Stanley estimates that Rubin, the generation first sold in 2026, costs about $55,000 as part of a rack ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Making a chip [costs far less](#component-costs--one-chips-bill), about $6,400 for a B200 by the December 2025 estimate of Epoch AI, a research nonprofit ([source](https://epoch.ai/data-insights/b200-cost-breakdown)).

| Chip | Price | Whose figure, and when |
|---|---|---|
| **One Nvidia chip** | | |
| Rubin | about $55,000 | Morgan Stanley's estimate for a chip in a Vera Rubin rack, cited by Epoch AI ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)) |
| Blackwell B300 | $38,000 to $49,000 | Epoch AI's estimate for a chip in a rack, made by adding 10 to 20 percent to its B200 estimate ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)) |
| Blackwell B200 | $30,000 to $40,000 | Jensen Huang in March 2024, before the chip went on sale. Epoch AI later estimated $33,000 to $42,000 for a B200 in a rack ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)) |
| H100 and H200 | about $25,000 on average | Huang's round totals for sales outside China through October 2025, divided by Epoch AI, which estimates $22,000 to $30,000 for 2025 alone ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)) |
| **A server with eight Nvidia chips** | | Starting prices in Supermicro's US online store, 24 December 2026 |
| B300 | $572,376.34 ([source](https://store.supermicro.com/us_en/8u-gpu-superserver-sys-822gs-nb3rt.html)) | |
| B200 | $461,239.42 ([source](https://store.supermicro.com/us_en/10u-gpu-superserver-as-a126gs-tnbr.html)) | |
| **A rack with 72 Nvidia chips** | | |
| Vera Rubin NVL72 | $7 million to $8 million | Epoch AI's estimate for late 2026. Major cloud companies likely pay less than Morgan Stanley's estimate of $7.8 million, says SemiAnalysis, a research firm ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)) |
| GB200 NVL72 | $3.1 million | SemiAnalysis's estimate for a rack of B200s at a typical hyperscaler, August 2025. Networking, storage and other items bring it to about $3.9 million ([source](https://newsletter.semianalysis.com/p/h100-vs-gb200-nvl72-training-benchmarks)) |
| **From Google and Huawei** | | |
| Google TPU v7 | $9,800 to $14,700 | Epoch AI's estimate of what Google pays Broadcom for the chip, which entered production in the second half of 2025 ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)) |
| Huawei Ascend 950DT card | more than 250,000 yuan ($37,255) | An indicated price, from two people who spoke to Reuters, September 2026. Reuters converted it to dollars ([source](https://www.reuters.com/world/asia-pacific/chinas-ai-chipmakers-raise-prices-high-bandwidth-memory-shortage-bites-2026-09-10/)) |
| Huawei Ascend 910C board | more than 110,000 yuan (about $16,400) | Reuters, from unnamed sources, September 2026, at the rate it used for the 950DT ([source](https://www.reuters.com/world/asia-pacific/chinas-ai-chipmakers-raise-prices-high-bandwidth-memory-shortage-bites-2026-09-10/)) |

Most Nvidia AI chips go into servers, which are needed to train a model or run one at commercial scale ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Buyers therefore pay for a server's other components as well, though the chips are most of its cost ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Nvidia said in August 2026 that price increases it had already set would take effect in its first fiscal quarter after January 2027 ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)). {{checked:2026-12-24}}

## How it works

Customers pay AI labs such as Anthropic to use their models. A lab pays mostly cloud companies for computing power, which is its largest operating cost ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)) ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). The cloud companies buy servers built around AI chips designed by firms such as Nvidia ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). The designers buy memory for the chips and pay manufacturing partners to make them ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). Much of the spending comes before the revenue, because labs contract for computing power and cloud companies buy chips and buildings in advance ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=162)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Some suppliers also invest in or lend to their customers ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)).

The lab commits first. Anthropic says it contracts most of its computing power under multi-year commitments, typically signed 12 to 18 months before the capacity arrives ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). It says this creates a lag between committing the money and earning the full revenue ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=162)).

{{figure:spending-before-revenue}}

A cloud company records the chips it buys as capital spending, money spent on assets that last for years, such as servers and buildings ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=10)). Depreciation, a regular charge against profit, spreads that cost over the asset's useful life, the years the company expects to use it. A lab that rents computing power records the same machines differently. Anthropic records the cost of its cloud agreements as the computing power becomes available to it ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)).

Until 2026 Anthropic rented almost all of its computing power from three cloud companies, Amazon, Google and Microsoft ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=54)). In 2026 it also began directly leasing chips housed in data centers that other firms run for it ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)).

Some of the money passes through the cloud companies twice, once on its way to Anthropic and again when Anthropic pays for computing power. When customers buy Claude through the cloud marketplaces of Amazon, Google or Microsoft, those cloud companies bill the customers, collect the payments and pass them on minus their fees ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=39)). Such sales made up about 44 percent of Anthropic's revenue in the first nine months of 2026 ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)). Anthropic counts the full sale price as revenue because, it says, it holds the contract with the customer and sets the price ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=22)).

## The labs

Anthropic comes first because its accounts are public ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=161)). OpenAI said in June 2026 that it had submitted a draft prospectus to US regulators in confidence ([source](https://openai.com/index/openai-submits-confidential-s-1)). SpaceXSI, formerly xAI, reports inside a segment of SpaceX's accounts ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=8)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Zhipu and MiniMax, two Chinese labs, have published audited accounts in their Hong Kong listing prospectuses ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1230/2025123000017.pdf#page=346)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1231/2025123100025.pdf#page=541)).

### Anthropic

Anthropic sells access to its models through usage fees and subscriptions. It charges usage fees per token, a word or part of a word that a model reads or writes. Usage fees made up 79 percent of revenue in the first nine months of 2026, and subscriptions the other 21 percent ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=166)).

Anthropic's run-rate revenue was about $81 billion on 31 October 2026, up $10 billion from 30 September ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=129)). Run-rate revenue scales a recent stretch of sales up to a year, so it gives the pace of sales on a single date. Anthropic multiplies its usage fees for the latest 28 days by 13, the number of 28-day stretches in a year, and adds its monthly subscription fees multiplied by 12 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=48)). Its accounts instead give the revenue earned over a whole period: $33,242 million, unaudited, in the first nine months of 2026, up from $2,545 million a year earlier ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)).

Anthropic's accounts call computing power compute. They sort the spending on it two ways, by kind (what was bought) and by purpose (what it was for). A dollar of compute appears once in each sorting, so the two sets of figures overlap ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=172)). Sorted by kind, compute and infrastructure came to $18,808 million in the first nine months of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=176)). Sorted by purpose, one heading is cost of revenue, the direct cost of delivering what Anthropic sold to customers. Cost of revenue was $4,812 million, substantially all of it compute ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)).

{{figure:anthropic-compute-headings}}

Anthropic measures what it calls compute efficiency, its revenue divided by its compute and infrastructure expense. From the first quarter of 2025 to the third quarter of 2026 that ratio rose from 0.40 to 1.72 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). The ratio rose because revenue grew faster than the expense, which still rose in every one of those quarters ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=186)).

Operating income is what remains of revenue after all the costs of running the business, computing power among them. From the first quarter of 2025 to the third quarter of 2026, Anthropic had an operating loss in six of the seven quarters ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=185)). Its operating loss for the first nine months of 2026 was $1,260 million, down from $5,224 million a year earlier ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)).

When demand or research needs exceed the capacity Anthropic contracted in advance, it buys short-term compute ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). In its November 2026 prospectus Anthropic said such compute costs significantly more than multi-year compute ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). It bought $5.0 billion of short-term compute in the third quarter of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). Anthropic expects its use of short-term compute to increase in the near term and to compress its operating margin, which is operating income as a share of revenue ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). {{checked:2026-12-01}}

Anthropic had operating income of $974 million in the second quarter of 2026 and an operating loss of $567 million in the third ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). Anthropic names two main causes, the $5.0 billion of short-term compute and $2.0 billion of non-cash charges for a program matching employees' charitable donations ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)).

Anthropic's net loss for the first nine months of 2026 was $104,039 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). A net loss counts the operating result plus interest, taxes, changes in the value of financial instruments a company has issued and other items. Of the net loss, $94,324 million came from changes in the fair value, or estimated market value, of convertible notes and similar instruments ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Convertible notes are loans that can turn into shares, so their value rose as Anthropic's shares became worth more ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Anthropic's accounts carry the notes as a liability at that value. So Anthropic records a rise in their value as a loss ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). That charge used no cash ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)).

Anthropic takes in money from investors as well as from customers. In the first nine months of 2026 its operations generated $6,569 million of cash ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)). Sales of preferred shares, shares that rank ahead of ordinary shares for payouts, brought in $110,432 million in private funding rounds ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)). Anthropic held $146.6 billion of cash, short-term investments and undrawn credit on 30 September 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Its public share sale in November 2026 raised gross proceeds of about $91.6 billion for the company, before the discounts paid to the underwriting banks ([source](https://www.anthropic.com/news/ipo-close)). It expects its investments in compute to use significant net cash in its operating and investing activities for the foreseeable future ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=189)). {{checked:2026-12-01}}

Anthropic's revenue is spread across many customers. No single customer accounted for more than 10 percent of revenue in the first nine months of 2026, and the top five accounted for about 25 percent ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=39)). More than 11,900 customers each paid Anthropic $100,000 or more over the twelve months to 30 September 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). Over half of the Fortune 500, the largest US companies by revenue, were among them ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)).

What the publicly traded Fortune 500 companies among those customers paid Anthropic averaged less than 0.1 percent of their total expenses in the third quarter of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=170)). For Anthropic's top 10 Fortune 500 customers the average was less than 1 percent ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). Anthropic says it is in the early stages of expanding within these customers ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). But it also expects its revenue growth rate to decline over time ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=166)). {{checked:2026-12-01}}

Anthropic's customers are committed for shorter periods than Anthropic is. Its backlog, called remaining performance obligations in its accounts, is revenue under signed contracts that customers cannot cancel and that Anthropic has not yet earned. The backlog was $13.8 billion on 30 September 2026 ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=28)). Anthropic says most of its revenue comes from usage charges, and much of that revenue is not under long-term contracts ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=19)). Its compute commitments generally run for several years ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=19)).

Anthropic's own commitments to its suppliers are far larger, about $900.9 billion under purchase agreements and leases ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Anthropic expects to pay about $451.6 billion of that before the end of 2030, and substantially all of the rest between 2031 and 2045 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)).

Anthropic's largest disclosed arrangement is a set of five-year leases of equipment built on Google's TPU chips, the AI chips Google designs ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)). Anthropic leases the equipment from Broadcom, Google's partner for those chips ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)) ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Rent over the life of the leases comes to about $161.2 billion, excluding interest ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)). Anthropic's agreements with Google, Amazon and Microsoft set minimums it must pay whatever it uses ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)).

{{figure:anthropic-commitments}}

The $900.9 billion total can still fall or rise. About $186.2 billion of Anthropic's contractual obligations can be terminated, or depend on conditions such as a supplier securing financing, before they start ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=200)). The total also leaves out arrangements with no fixed dollar amount, for which Anthropic estimates payments of $150 billion to $175 billion ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=200)). {{checked:2026-12-01}}

### OpenAI

OpenAI gives its revenue as ARR, an annualized rate, of $2 billion in 2023, $6 billion in 2024 and more than $20 billion in 2025 ([source](https://openai.com/index/a-business-that-scales-with-the-value-of-intelligence/)). In March 2026 it said it was generating $2 billion of revenue a month ([source](https://openai.com/index/accelerating-the-next-phase-ai/)). OpenAI gives its computing capacity in gigawatts (GW), the electric power its computers can draw ([source](https://openai.com/index/a-business-that-scales-with-the-value-of-intelligence/)). Its capacity grew from 0.2 GW in 2023 to 0.6 GW in 2024 and about 1.9 GW in 2025 ([source](https://openai.com/index/a-business-that-scales-with-the-value-of-intelligence/)).

OpenAI and Anthropic count sales differently when customers buy through cloud marketplaces. Epoch AI, a research group, notes that OpenAI counts only the share it receives from the cloud company ([source](https://epoch.ai/gradient-updates/an-update-on-ais-most-important-number)). Anthropic counts the full price the customer pays, so the same sale adds more to Anthropic's reported revenue than to OpenAI's ([source](https://epoch.ai/gradient-updates/an-update-on-ais-most-important-number)).

Epoch AI, citing reports by The Information, puts OpenAI's compute spending in 2025 at $16,300 million ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). Epoch AI reports that OpenAI's president, Greg Brockman, testified in May 2026 that OpenAI expected to spend about $50 billion on compute in 2026 ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). OpenAI buys compute from firms including Microsoft and Oracle ([Data centers and power](#data-centers-and-power)). {{checked:2026-12-01}}

Microsoft is both an owner of OpenAI and a firm OpenAI pays. It holds about 25 percent of OpenAI on an as-converted basis, counting holdings that can turn into shares as already converted ([source](https://www.microsoft.com/investor/reports/ar26/index.html)). It recorded $24.1 billion of revenue from its commercial arrangements with OpenAI, including OpenAI's revenue-sharing payments, in the twelve months to June 2026 ([source](https://www.microsoft.com/investor/reports/ar26/index.html)). {{checked:2026-12-01}}

### SpaceXAI, formerly xAI

SpaceX bought xAI, now named SpaceXSI, in February 2026 ([source](https://x.ai/news/xai-joins-spacex)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). SpaceX reports the business, including the Grok models, in a segment it calls Super Intelligence ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=8)) ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)). The segment also holds advertising revenue and, since August 2026, the coding company Cursor, so its figures cover more than SpaceXSI ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)) ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=7)).

Over the first nine months of 2026 the segment had revenue of $10,939 million, an operating loss of $3,295 million and capital spending of $39,995 million ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)). In the third quarter its revenue was $7,560 million and its operating income $431 million ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)).

Part of that revenue comes from renting computing capacity to other firms, including Anthropic ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Epoch AI estimates that Anthropic paid SpaceX around $5 billion for compute in the third quarter, about half of Anthropic's compute spending that quarter ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). Epoch AI does not say how much of that was the short-term compute Anthropic reported for the quarter.

### Zhipu and MiniMax

In 2024 computing made up most of the research and development spending at the Chinese labs Zhipu and MiniMax. Fees for computing services were 70.7 percent of that spending at Zhipu ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1230/2025123000017.pdf#page=51)), and cloud services for training were 74.4 percent at MiniMax ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1231/2025123100025.pdf#page=433)).

Both labs reported losses in their unaudited results for the first half of 2026 ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=1)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=1)). Zhipu's revenue was RMB953.9 million and its net loss RMB2,072.0 million ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=21)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=29)). MiniMax's revenue was US$116.6 million and its net loss US$358.0 million ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=5)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=7)).

### Token prices

Epoch AI has measured that the cost of achieving a given level of AI performance has fallen about 47 percent a quarter since 2023, or 13-fold a year ([source](https://epoch.ai/publications/the-plunging-price-of-thought)). Price cuts that came with new model versions, together with contract discounts, reduced the growth in Anthropic's revenue from the second quarter of 2026 to the third by about $600 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=186)).

Yet some prices have risen. Zhipu sells access to its models over an application programming interface (API), the connection developers use to run the models inside their own software. Zhipu said its average selling price over the API rose by about 101 percent from the start of 2026 to the end of August ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=13)).

## The clouds

Amazon, Google and Microsoft report the AI computing they sell inside their cloud results, mixed with their older cloud business. Amazon Web Services had sales of $46.0 billion in the third quarter of 2026, up 39 percent ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)). Its operating margin was 38.7 percent ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=12)). Google Cloud's revenue rose 103 percent to $30.7 billion, and its operating margin rose from 23.7 percent to 36.2 percent in a year ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=12)). Microsoft's Azure grew 48 percent in the same quarter, and Microsoft gives no separate margin for Azure ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)).

Oracle has published an illustration of what one gigawatt of AI capacity earns it. In the illustration, a one-gigawatt contract carries about $80 billion of backlog, about $37 billion of capital spending and about $16 billion of revenue a year ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)). Gross margin is the share of revenue left after cost of revenue, the part of each sale a firm keeps before its other costs. An operating margin counts all running costs, so it is lower than a gross margin for the same business. Once the site is fully running, Oracle puts the contract's gross margin at about 35 percent and its operating margin at about 34 percent, with an average contract of five years ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)). Both margins are on a non-GAAP basis, which departs from standard US accounting rules. Oracle says these large contracts are priced on a cost-plus basis, at its costs plus a margin ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)).

The cloud companies' backlogs run to hundreds of billions of dollars. Microsoft's commercial backlog was $677 billion on 30 September 2026, and the company expects roughly 30 percent of that total to become revenue within 12 months ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)). Google Cloud's backlog was $561 billion in the third quarter of 2026, and Google's parent company, Alphabet, expects to count just over 55 percent of it as revenue within 24 months ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=12)). Andy Jassy, Amazon's chief executive, put the backlog of Amazon Web Services at $578 billion on the company's third-quarter earnings call ([source](https://www.aboutamazon.com/news/company-news/aws-growth-ai-demand-q3-2026-earnings)). {{checked:2026-12-01}}

One lab can account for much of a backlog. Microsoft said about 45 percent of the $625 billion backlog it had in December 2025 came from OpenAI ([source](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q2)). In July 2026 it said that, excluding OpenAI, its backlog had grown 25 percent in the year to 30 June ([source](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q4)).

Neoclouds are newer cloud companies that focus on AI. One of them, CoreWeave, had revenue of $3,661 million in the third quarter of 2026, operating income of $207 million and a net loss of $709 million ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=9)). Its net interest expense, the cost of its debt and other financing, was $846 million that quarter ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=50)). That figure leaves out the interest it added to the cost of assets it was building ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=50)). Its total debt was $47.5 billion on 30 September 2026 ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=89)). Take-or-pay contracts, under which customers pay for capacity even if they leave it unused, made up 98 percent of its revenue ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=80)).

SemiAnalysis, a research firm, publishes an index of the market price to rent one Nvidia H100 for an hour. The H100 is an AI chip called a graphics processing unit, or GPU. The index fell from $6.57 in the second half of 2023 to $2.79 in July 2025, then rose to $3.44 in November 2026 ([source](https://gpu-index.semianalysis.com/)). {{checked:2026-12-01}}

{{figure:h100-rental}}

A firm's reported profit changes with how many years it says its servers will last. A shorter useful life charges their cost against profit faster. In 2025 Amazon shortened the useful life of some of its servers and networking equipment from six years to five, citing the pace of technology development in AI ([source](https://s2.q4cdn.com/299287126/files/doc_financials/2026/ar/Amazon-2025-Annual-Report.pdf#page=52)). The change added $1.4 billion of depreciation and amortization ([source](https://s2.q4cdn.com/299287126/files/doc_financials/2026/ar/Amazon-2025-Annual-Report.pdf#page=52)). Meta lengthened the useful life of most of its servers and network assets to 5.5 years, also in 2025, which cut its depreciation by $2.92 billion that year ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=95)).

## The chip designers

Nvidia's data center revenue was $107.6 billion in the quarter to 25 October 2026, up 110 percent from a year earlier ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). Nvidia reported $60.1 billion of that data center revenue under hyperscale customers, the largest cloud and internet companies ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). Three direct customers, which buy straight from Nvidia, accounted for 14 percent, 11 percent and 11 percent of its total revenue ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Supplemental-Financial-Information-NVDA-2027-Q3.pdf#page=7)). Its company-wide gross margin that quarter was 74.8 percent ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=1)).

Nvidia says the revenue it can earn from each gigawatt of data center capacity has grown with each chip generation. In August 2026 Colette Kress, its chief financial officer, put this revenue opportunity at roughly $18 billion per gigawatt with its Hopper chips, $25 billion with Blackwell and $40 billion with Vera Rubin ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=4)). Vera Rubin is the platform built around Nvidia's Rubin GPU.

Epoch AI has modeled the cost of building an AI data center with one gigawatt of power for IT equipment, owned by a US hyperscaler ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)). The data center holds Nvidia's GB200 NVL72 racks, cabinets of AI chips wired to work as one machine ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)). In the model, up-front capital spending comes to $37,883 million, of which servers take $21,188 million ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)).

{{figure:gw-cost-split}}

These per-gigawatt figures measure different things. Epoch AI counts one gigawatt of power for IT equipment and prices the servers using SemiAnalysis estimates ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)). Kress said the $40 billion with Vera Rubin spans the Vera CPU, the Rubin GPU, NVLink and InfiniBand or Ethernet networking, and the Groq LPU, or language processing unit, a chip built to generate tokens at high speed ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=4)). Nvidia did not say on the call how it measures a gigawatt ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=4)). On the same call Jensen Huang, then Nvidia's chief executive, put the investment in a gigawatt of data center at $60 billion, without saying what it includes ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=9)). Oracle's $37 billion of capital spending per gigawatt is mainly equipment, and Oracle does not buy land or buildings ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)).

Google and Amazon design AI chips of their own and buy them from partners, paying the cost of making them plus the partner's margin ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)). Google draws up the high-level design of its TPU, and Broadcom handles the physical design (the chip's detailed layout) and places the manufacturing orders with TSMC ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Google buys its TPUs from Broadcom ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Epoch AI estimates that Google's TPU v7 chip costs $4,600 to $5,500 to make and that [Google pays](#component-costs--what-an-nvidia-ai-chip-costs-to-buy) a median of $12,000 for each ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)).

## The parts makers

Company-wide gross margins at nine parts and server makers ran from 86.8 percent at Micron, a memory maker, to 6.02 percent at Hon Hai, the electronics assembler also called Foxconn, in quarters ended August to October 2026 ([source](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx)) ([source](https://www.honhai.com/en-us/press-center/press-releases/latest-news/2154)).

{{figure:gross-margins}}

Memory makers' revenue rose through 2026. Micron's revenue was $54.23 billion in its quarter to 3 September 2026, against $11.32 billion a year earlier ([source](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx)). SK hynix's revenue passed 100 trillion won for the first time in the third quarter of 2026, with an operating margin of 80 percent ([source](https://news.skhynix.com/en/q3-2026-business-results/)). SK hynix has signed long-term agreements with 14 major customers that cover more than half of its production capacity for 2027 and 2028 ([source](https://news.skhynix.com/en/q3-2026-business-results/)). {{checked:2026-12-01}}

Memory is the largest component cost for AI chip designers, by Epoch AI's estimates. It estimates that Nvidia, AMD, Google and Amazon spent $52.1 billion on AI chip components in 2025, including $31.5 billion for high-bandwidth memory, the stacked memory beside the chip ([source](https://epoch.ai/data/ai-chip-components-documentation/methodology)). Nvidia's commitments to its suppliers rose from $279 billion to $390 billion in the quarter to October 2026, mainly for memory bought over several years ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). In August 2026 Nvidia expected its gross margin to bottom at 71 to 72 percent in the quarter to January 2027 ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)). It expected the margin to settle at 72 to 73 percent in its next fiscal year, as price increases it had already set take effect ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)). {{checked:2026-12-01}}

Server makers keep a smaller share. Dell's gross margin was 21.0 percent in its quarter to 30 October 2026, and Supermicro's was 12.7 percent in its first quarter of fiscal 2027 ([source](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results)) ([source](https://s204.q4cdn.com/707617056/files/content_files/FQ127-Prepared-Remarks.pdf#page=7)). Dell's revenue from AI servers was $22.0 billion in its quarter to October 2026 ([source](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results)). It booked $60.2 billion of orders and ended the quarter with an AI backlog of $132.3 billion ([source](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results)). Supermicro said large AI deployments carry lower gross margins than its other business ([source](https://s204.q4cdn.com/707617056/files/content_files/FQ127-Prepared-Remarks.pdf#page=7)).

## One chip's bill

Epoch AI estimated in December 2025 that an Nvidia B200, a Blackwell-generation AI chip, cost about $6,400 to make, within a range of $5,700 to $7,300 ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). The estimate counts only variable costs, those that come with each chip made, and leaves out fixed costs such as research and development ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). The largest cost was memory, at $2,900 for 192 gigabytes (GB) of HBM3E, a kind of high-bandwidth memory ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). Some packages, the finished units of chip and memory, fail testing, and their chips and memory are lost ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). Spreading that loss over the good units added $1,000 ([source](https://epoch.ai/data-insights/b200-cost-breakdown)).

Set against [the price Jensen Huang gave](#component-costs--what-an-nvidia-ai-chip-costs-to-buy) in March 2024, the estimate implies a chip-level gross margin of around 82 percent for Nvidia, Epoch AI says ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). Epoch AI notes that most Blackwell revenue comes from servers and rack systems, which may carry lower margins. So Nvidia's realized margin on Blackwell, the margin it earns on sales, is likely lower than the chip-level estimate, Epoch AI says ([source](https://epoch.ai/data-insights/b200-cost-breakdown)).

{{figure:b200-price}}

In that December 2025 estimate of the B200's cost, Epoch AI priced the memory at $14 to $17 per gigabyte ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). In August 2026 Nvidia said memory prices had risen more than it expected and were heading higher ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)).

## Financing the data centers

The largest cloud companies pay for their AI chips and buildings before they earn revenue from them. Amazon expects cash capital spending of about $220 billion in 2026 ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=4)). Alphabet expects $195 billion to $205 billion ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=12)). {{checked:2026-12-01}}

Free cash flow is operating cash flow, the cash a business brings in from its regular operations, minus its capital spending ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)). It was negative at Alphabet, Meta and Oracle in their latest quarters and positive at Microsoft ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)) ([source](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=1)) ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)) ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)). Alphabet generated $42,290 million from its operations in the third quarter of 2026 and spent $51,355 million on property and equipment, which left free cash flow of negative $9,065 million ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)). Over the twelve months to September, however, its free cash flow was $19,747 million ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)). Amazon reports free cash flow over twelve-month periods, and in the twelve months to September 2026 it had an outflow of $42.4 billion ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)). {{checked:2026-12-01}}

Alphabet and Amazon have borrowed or sold shares to help pay for their spending. Amazon raised $115,100 million from long-term debt in the first nine months of 2026 ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=6)). Alphabet issued $45.0 billion of US dollar bonds and $35.8 billion of bonds in other currencies over the same months ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=57)). In June 2026 it also sold shares, receiving $20.5 billion from a public offering and $10.0 billion from a private placement, a sale of shares directly to chosen investors ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=37)).

The International Monetary Fund (IMF) found that hyperscalers' share of global investment-grade bond issuance rose from less than 1 percent at the end of 2024 to 10 percent by July 2026 ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=3)). Investment-grade bonds come from borrowers that rating agencies judge at relatively low risk of failing to repay. The Federal Reserve, using Bank of America and Bloomberg data, counted more than $680 billion of debt issued for advanced computing in 2026 through October, against $130 billion in all of 2023 ([source](https://www.federalreserve.gov/publications/files/financial-stability-report-20261113.pdf#page=31)). {{checked:2026-12-01}}

In Oracle's one-gigawatt illustration, the capital spending Oracle needs in the first two years after a contract is signed depends on how the hardware is funded. When Oracle funds the hardware itself, that spending is about $37 billion ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=18)). With vendor financing, in which Oracle assumes the hardware seller finances 70 percent of the hardware, Oracle's capital spending and its repayments of principal, the amount financed, to the hardware seller come to about $18 billion over those two years ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=16)). Oracle repays the rest of the hardware cost over the contract's term, and the $18 billion leaves out the interest ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=16)). When the customer brings its own hardware, the capital spending is about $6 billion, and annual revenue falls from about $16 billion to about $11 billion ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=18)).

Some obligations do not yet appear on a firm's balance sheet. These off-balance-sheet items include leases that a firm has signed for data centers or equipment not yet delivered ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=26)). Alphabet had $152 billion of such leases and other obligations at the end of September 2026, alongside $924 billion of future purchase commitments under multiyear agreements for technical infrastructure, inventory and energy ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=11)). Alphabet says these are maximum amounts, and that variable pricing and volume terms in a number of the agreements could lower what it spends ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=11)).

Meta holds 20 percent of a venture building a data center campus in Louisiana ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=107)). It has agreed to lease properties there from 2029 ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=108)) ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=107)). If Meta ends or does not renew a lease, it has guaranteed to make up a shortfall in that property's value, up to a limit ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=108)) ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=107)). At the end of 2025 Meta put its maximum exposure to loss at $45.95 billion, including those guarantees ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=108)) ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=107)). It says payments under the guarantees are not probable ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=108)).

Some suppliers guarantee their customers' payments, or invest in those customers. Nvidia said neoclouds and frontier labs, the AI labs building the most capable models, are seeing extraordinary demand for AI infrastructure ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). It said many are growing faster than their balance sheets and long-term credit profiles can support ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). In August 2026 it agreed to provide credit support, a guarantee of payment, up to a maximum of $105 billion ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)). The support covers the land, power and buildings of about 4.25 gigawatts at SB Energy's campus in Ohio, which will host Nvidia systems under 20-year leases to OpenAI ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)). Earlier, in February 2026, OpenAI's funding round had included $30 billion from Nvidia and $50 billion from Amazon ([source](https://openai.com/index/scaling-ai-for-everyone/)). {{checked:2026-12-01}}

Anthropic says its cloud and chip partners have provided capital or credit for part of its buildout ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). In March and April 2026 Google and Amazon agreed to provide financing through shares or notes, up to $30.0 billion from Google and up to $20.0 billion from Amazon ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=68)). After the two invested in a funding round in May, $20.0 billion from Google and $15.0 billion from Amazon remained available ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=43)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=45)). Anthropic had drawn none of that money on 30 September 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=193)). AMD, Broadcom, Google, Micron, Microsoft, Nvidia and TSMC bought about $26.0 billion of Anthropic's shares in a private placement alongside its November 2026 share sale, separate from that sale's proceeds ([source](https://www.anthropic.com/news/ipo-close)).

Broadcom has agreed to lend Anthropic money to pay rent on the equipment Broadcom leases to it. Broadcom agreed to buy up to $42.0 billion of Anthropic's convertible notes ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=194)). Anthropic may issue them only to pay rent under its 2026 lease arrangement with Broadcom, one of its five-year TPU equipment leases ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=194)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=55)). The notes carry interest of 9.00 percent a year, or 13.00 percent on notes issued while certain revenue conditions are not met, and the interest is added to the amount owed ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=194)).

The IMF counted 14 deals since 2023 in which hyperscalers led about $300 billion of equity investments in AI firms it describes as financially weaker ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=4)). The deals also included $650 billion of debt, and in return the AI firms committed $1.4 trillion of future purchases of services or chips ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=4)). The IMF described the investors themselves as generally financially sound ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=4)). {{checked:2026-12-01}}

Each kind of contract leaves the cost of unused capacity with a different party. Anthropic must pay Google or Amazon the difference whenever its spending falls short of the agreed minimum ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Some of Alphabet's TPU sales contracts require Alphabet to buy the hardware back under specified conditions, with maximum potential payments of $6.6 billion on 30 September 2026 ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=34)). Alphabet does not believe the buyers have an economic incentive to make it do so ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=34)). Under its guarantees, Nvidia may have to pay third parties if certain of its partners default, and it says it has made no such payments to date ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)).

## Takeaways

AI labs and cloud companies commit and spend money before it brings in revenue. They fund that spending from cash, borrowing and sales of shares.

Anthropic's run-rate revenue, an annualized figure for a single date, was about $81 billion on 31 October 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=129)). In the first nine months of 2026 its unaudited revenue was $33,242 million and its compute and infrastructure expense $18,808 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Its cost of revenue, substantially all of it compute that served its customers, was $4,812 million ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)). Its revenue grew faster than its compute and infrastructure expense. For each dollar of that expense, revenue went from 40 cents in the first quarter of 2025 to $1.72 in the third quarter of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). Anthropic had an operating loss of $567 million in that third quarter ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). In November 2026 its committed spending was about $900.9 billion, of which it expects to pay about $451.6 billion before the end of 2030 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)).

Nvidia's data center revenue was $107.6 billion in the quarter to 25 October 2026 ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). Company-wide gross margins ran from 86.8 percent at Micron to 6.02 percent at Hon Hai in quarters ended August to October 2026 ([source](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx)) ([source](https://www.honhai.com/en-us/press-center/press-releases/latest-news/2154)). Free cash flow was negative at Alphabet, Meta and Oracle in their latest quarters and positive at Microsoft. Over twelve months it was positive at Alphabet and negative at Amazon ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)) ([source](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=1)) ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)) ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)) ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)).
