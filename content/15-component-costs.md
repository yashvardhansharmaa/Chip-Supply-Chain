---json
{
  "id": "component-costs",
  "number": 15,
  "title": "The Economics of the AI Buildout",
  "oneLiner": "Money paid for AI moves down a chain from labs to cloud companies to chip and parts makers. Gross margins along it ran from 86.8 percent at Micron to 6.02 percent at Hon Hai in quarters ended September 2026.",
  "plain": "Money paid for AI moves down a chain of firms. An AI lab such as Anthropic pays for computing power, its largest operating cost, mostly to cloud companies ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)) ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). The cloud companies buy servers built around AI chips from chip designers such as Nvidia ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)), and the designers pay manufacturing partners to make the chips and buy memory for them ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). Each firm keeps part of what it is paid. Much of the spending comes before the revenue, because labs contract computing power in advance and cloud companies buy chips and buildings in advance ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=162)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Some suppliers also send money back up the chain, investing in or lending to their customers ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)).",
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
      "id": "anthropic-revenue-compute",
      "type": "columns",
      "series": [
        "Revenue",
        "Compute and infrastructure expense"
      ],
      "title": "Anthropic's revenue and compute and infrastructure expense by quarter, first quarter of 2025 to third quarter of 2026",
      "finding": "Anthropic's quarterly revenue rose from $376 million to $16,956 million over seven quarters, and its compute and infrastructure expense from $944 million to $9,863 million. It had an operating loss in six of the seven",
      "unit": "$M",
      "mark": [
        "Q3 2026",
        "Revenue"
      ],
      "labels": [
        "Q1 2025",
        "Q3 2026"
      ],
      "axis": [
        5000,
        10000,
        15000
      ],
      "data": [
        [
          "Q1 2025",
          376,
          944
        ],
        [
          "Q2 2025",
          787,
          1390
        ],
        [
          "Q3 2025",
          1382,
          2047
        ],
        [
          "Q4 2025",
          2040,
          2945
        ],
        [
          "Q1 2026",
          4731,
          3387
        ],
        [
          "Q2 2026",
          11555,
          5558
        ],
        [
          "Q3 2026",
          16956,
          9863
        ]
      ],
      "source": {
        "label": "Anthropic prospectus, 11 November 2026, quarterly statements of operations",
        "url": "https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=185"
      },
      "note": "Unaudited quarterly figures. Compute and infrastructure expense covers research, model development, serving customers and Anthropic's own use of Claude. By quarter, it had operating losses of $935 million, $1,200 million, $3,089 million, $2,836 million and $1,667 million, operating income of $974 million, then a loss of $567 million in a quarter that included $5.0 billion of short-term compute."
    },
    {
      "id": "anthropic-commitments",
      "type": "bars",
      "title": "Anthropic's spending commitments under its most significant compute arrangements, as of November 2026",
      "finding": "The largest arrangement Anthropic's prospectus describes is about $161.2 billion of rent, excluding interest, under several five-year leases of TPU equipment from Broadcom",
      "unit": "$B",
      "data": [
        [
          "Broadcom, TPU equipment leases",
          161.2
        ],
        [
          "Google, at least",
          121.3
        ],
        [
          "SpaceX, up to",
          120.5
        ],
        [
          "Amazon, at least",
          110
        ],
        [
          "Microsoft, at least",
          47.2
        ],
        [
          "Nscale, up to",
          44.6
        ],
        [
          "Lambda, mostly terminable",
          41.3
        ]
      ],
      "shown": {
        "Amazon, at least": "$110.0B"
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
      "note": "Amounts as the prospectus words them. Broadcom's is rent over the life of several five-year leases, parts of which Broadcom has assigned to financing entities, excluding interest. Google's, Amazon's and Microsoft's are minimums Anthropic must pay whatever it uses, and Microsoft's can rise to $49.2 billion. The SpaceX agreements can be canceled on 90 days' notice after early periods ending in January and March 2027, and about $34.9 billion of Lambda's can currently be ended by either party. Nscale and Lambda rent out Nvidia GPUs, and their fees accrue only as capacity is delivered. Left out, because neither has a fixed amount: the AMD agreement, under which Anthropic expects to spend more than $20.0 billion if it takes all of the first tranche, or batch, and more TPU capacity delivered between 2028 and 2031, which it estimates at $125.0 billion to $150.0 billion. The bars do not add up to Anthropic's total of about $900.9 billion, which also covers data center leases and other agreements."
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
      "note": "Dollars per GPU-hour. The index combines rental prices seen across cloud companies and marketplaces with contract surveys. Its history gives a value for the second half of 2023, then one per quarter to mid-2025 and one per month since. Shown are one value per half year, the lowest month, July 2025, and the latest month, each labeled with its period. SemiAnalysis revises past values, and these are as its history showed them on 1 December 2026. The same page's current-pricing table gave $3.49 for November 2026, a separate reading the figure does not use. The price of one chip model also reflects its age."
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
      "note": "A stylized model of a data center owned and operated by a US hyperscaler, with 1 GW of power for its IT equipment and Nvidia GB200 NVL72 racks, with server costs based on SemiAnalysis estimates. Epoch AI's table prints no unit. Its text gives the total as $38 billion, so the figures are millions of dollars."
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
      "id": "b200-bom",
      "type": "stack",
      "title": "Where a B200's manufacturing cost of about $6,400 goes, Epoch AI estimate, December 2025",
      "finding": "Memory, $2,900, is the largest line in Epoch AI's 2025 B200 estimate",
      "unit": "$",
      "data": [
        [
          "Memory, HBM3E 192 GB",
          2900
        ],
        [
          "CoWoS-L packaging",
          1100
        ],
        [
          "Packaging yield loss",
          1000
        ],
        [
          "Logic dies, two on 4NP",
          900
        ],
        [
          "Power delivery, board, test",
          480
        ]
      ],
      "source": {
        "label": "Epoch AI B200 cost model, from a $17,000 4NP wafer, a modeled 40-70% yield for the B200's dies, $14-17 per GB of memory, and a packaging line derived from TSMC's advanced packaging revenue",
        "url": "https://epoch.ai/data-insights/b200-cost-breakdown"
      },
      "note": "The five lines are Epoch AI's table as it read on 1 December 2026, and its headline gives about $6,400. Epoch AI draws its inputs from ranges. Its table prints a total of $6,250, and its text a range of $5,700 to $7,300."
    },
    {
      "id": "b200-price",
      "type": "within",
      "short": "One B200, its build cost inside its price",
      "title": "One B200, drawn to scale. Epoch AI's December 2025 estimate of what it cost to build, inside the selling price reported in March 2024",
      "finding": "Epoch AI estimated that a B200 cost about $6,400 to build, against a selling price of $30,000 to $40,000 in a March 2024 report it cites",
      "unit": "$",
      "mark": "Memory, HBM3E 192 GB",
      "parts": 5,
      "total": "Build cost",
      "whole": "Selling price per chip",
      "about": [
        "Build cost"
      ],
      "data": [
        [
          "Memory, HBM3E 192 GB",
          2900
        ],
        [
          "CoWoS-L packaging",
          1100
        ],
        [
          "Packaging yield loss",
          1000
        ],
        [
          "Logic dies, two on 4NP",
          900
        ],
        [
          "Power delivery, board, test",
          480
        ],
        [
          "Build cost",
          6400
        ],
        [
          "Selling price per chip",
          30000,
          40000
        ]
      ],
      "source": {
        "label": "Epoch AI B200 cost model, December 2025, and the March 2024 CNBC report of its selling price, as cited by Epoch AI",
        "url": "https://epoch.ai/data-insights/b200-cost-breakdown"
      },
      "note": "The build cost is Epoch AI's headline figure, about $6,400. Its table prints a total of $6,250, and its text a range of $5,700 to $7,300. Most B200s are sold inside GB200 rack systems, and Epoch AI says Nvidia's realized margin on Blackwell is likely lower than the chip-level gap suggests."
    }
  ]
}
---
# The Economics of the AI Buildout

Anthropic, the company that makes the Claude AI models, published its accounts in the prospectus for its November 2026 share sale, audited for 2023 to 2025 and unaudited for the first nine months of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=161)). A prospectus is the document a company issues before it sells shares to the public. OpenAI said in June 2026 that it had submitted a draft prospectus to US regulators in confidence, and SpaceXAI, formerly xAI, reports inside a segment, or division, of SpaceX's accounts ([source](https://openai.com/index/openai-submits-confidential-s-1)) ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=8)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Anthropic's unaudited revenue in those nine months was $33,242 million, up from $2,545 million a year earlier ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Its compute and infrastructure expense, the cost of the computing power that trains and runs its models, was $18,808 million, up from $4,381 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). The company says it contracts most of its computing power under multi-year commitments, typically signed 12 to 18 months before the capacity arrives ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)).

In its prospectus of 11 November 2026, Anthropic put its committed spending under purchase agreements and leases at about $900.9 billion ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Of that, about $451.6 billion is expected before the end of 2030, including about $70.7 billion due in the 12 months after 30 September 2026, and substantially all of the rest between 2031 and 2045 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)).

## How it works

Money paid for AI moves down a chain of firms. An AI lab such as Anthropic pays for computing power, its largest operating cost, mostly to cloud companies ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)) ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). The cloud companies buy servers built around AI chips from chip designers such as Nvidia ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)), and the designers pay manufacturing partners to make the chips and buy memory for them ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). Each firm keeps part of what it is paid. Much of the spending comes before the revenue, because labs contract computing power in advance and cloud companies buy chips and buildings in advance ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=162)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Some suppliers also send money back up the chain, investing in or lending to their customers ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)).

Until 2026 Anthropic rented almost all of its computing power from three cloud companies, Amazon, Google and Microsoft ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=54)). In 2026 it also began leasing chips directly, housed in data centers that other firms run for it ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)).

A few terms from company accounts show what each firm earns, spends and keeps.

- **Revenue** is what a company earns for what it delivered in a period, including sales customers have not yet paid for. **Run-rate revenue** scales a recent stretch of sales up to a year, so it gives the pace of sales on a single date. Anthropic multiplies its usage fees for the latest 28 days by 13 and adds its monthly subscription fees multiplied by 12 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=48)).
- **Cost of revenue** is what it cost to deliver what was sold. At Anthropic it is substantially all compute used to serve customers, plus some staff and overhead costs ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)). **Gross margin** is the share of revenue left after cost of revenue, the part of each sale a firm keeps before its other costs.
- **Operating income** is what remains after all the costs of running the business, and **operating margin** is that amount as a share of revenue. A **net loss** also counts interest, taxes and changes in the value of financial instruments a company has issued.
- **Capital spending**, or capex, buys assets that last for years, such as servers and buildings. **Depreciation** spreads that cost over the asset's **useful life**, the years a company expects to use it.
- **Remaining performance obligations**, which Alphabet calls its revenue backlog, are revenue under signed contracts that customers cannot cancel and that the company has not yet earned ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=15)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=28)).
- **Free cash flow** is operating cash flow, the cash a business generates from its operations, minus its capital spending ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)). Firms differ in what they subtract, and Meta also subtracts its principal payments on finance leases ([source](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=5)).

A lab that rents computing power and a cloud company that buys chips record the same machines in different ways. A cloud company records the chips it buys as capital spending and depreciates them over the following years ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=10)). Anthropic records the cost of its cloud agreements as the computing power becomes available to it ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)). Its own chip leases go onto its balance sheet, the statement of what a company owns and owes, as each lease starts ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=20)). Anthropic says the timing creates a lag in its accounts, because compute is committed in advance, its expense begins as it comes online, and the full revenue it supports arrives later ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=162)).

Some of the money passes through the clouds twice, once on its way to Anthropic and again when Anthropic pays for computing power. When customers buy Claude through the marketplaces of Amazon, Google or Microsoft, those platforms bill the customers, collect the payments and pass them on after their fees ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=39)). Such sales made up about 44 percent of Anthropic's revenue in the first nine months of 2026 ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=16)). The company counts their full price as revenue because, it says, it holds the contract with the customer and sets the price ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=22)). OpenAI books only the share it receives from the cloud provider, Epoch AI notes, which raises Anthropic's reported revenue relative to OpenAI's ([source](https://epoch.ai/gradient-updates/an-update-on-ais-most-important-number)). Anthropic's fees to channel partners, the firms that resell its models, rose by $4.8 billion from the first nine months of 2025, the main reason its sales, marketing and partnership costs grew ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=176)).

## The labs

Anthropic comes first because its accounts are public ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=161)). OpenAI said on 8 June 2026 that it had submitted a draft prospectus to US regulators in confidence, and that it had not decided when to go public ([source](https://openai.com/index/openai-submits-confidential-s-1)). Zhipu, which now reports as Z.AI Co., Ltd., and MiniMax, two Chinese labs, have published audited accounts in their Hong Kong listing prospectuses ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1230/2025123000017.pdf#page=346)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1231/2025123100025.pdf#page=541)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=1)).

### Anthropic

Anthropic charges for its models in two ways. Usage fees, charged per token, a word or part of a word that a model reads or writes, made up 79 percent of revenue in the first nine months of 2026, and subscriptions the other 21 percent ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=166)). Its run-rate revenue was about $81 billion on 31 October 2026, up $10 billion from 30 September ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=129)).

Anthropic's accounts sort the same spending two ways, so the figures that follow overlap. Sorted by kind, compute and infrastructure is one line. It covers research, model development, serving customers and Anthropic's own use of Claude, and it came to $18,808 million in the first nine months of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=172)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=176)). The income statement, the account of what a company earned and spent in a period, uses this sorting, so it has no line for gross profit, revenue less cost of revenue ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=14)). Sorted by purpose, in a note to the accounts, the compute for serving customers falls under cost of revenue, which was $4,812 million, substantially all of it compute ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)). The compute for model development, research and internal use falls under research and development, which also holds staff and software costs and was $19,240 million ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)).

Epoch AI, a research group, divided Anthropic's cost of revenue by its total compute spending and found that the share fell from 38 percent in 2025 to 26 percent in the first nine months of 2026 ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). It notes that cost of revenue slightly understates spending on inference for outside users, inference being the industry's word for running models, because Anthropic counts the compute for free users under sales and marketing ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)).

Anthropic measures what it calls compute efficiency, its revenue divided by its compute and infrastructure expense. That ratio rose from 0.40 in the first quarter of 2025 to 1.72 in the third quarter of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). Compute and infrastructure expense rose in every one of those quarters, which Anthropic attributes to the delivery of compute committed under its multi-year arrangements ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=186)).

{{figure:anthropic-revenue-compute}}

Anthropic says it manages its computing power as one shared pool and directs it to research, model development, customers or internal use, wherever it expects it to be most productive at the time ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=123)). It says model versions released in the six months to September 2026 brought in over 80 percent of its revenue in the third quarter ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=170)). It lists agentic work, in which a model carries out long chains of tasks, as structurally more compute-intensive than its other offerings, and names it among the risks to its compute efficiency ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=42)).

When demand or research needs exceed the capacity it contracted in advance, the company buys short-term compute, which it says currently costs significantly more than its multi-year compute ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). Anthropic bought $5.0 billion of short-term compute in the third quarter of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)) and $6.5 billion over the first nine months ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=176)). It expects its use of short-term compute to increase in the near term and to compress its operating margin ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). {{checked:2026-12-01}}

The short-term compute shows in Anthropic's operating result. It had operating income of $974 million in the second quarter of 2026 and an operating loss of $567 million in the third ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). It names two main causes, the $5.0 billion of short-term compute and $2.0 billion of non-cash charges for its program that matches employees' charitable donations ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)). Its operating loss for the first nine months of 2026 was $1,260 million, down from $5,224 million a year earlier ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)).

Its net loss for the nine months was $104,039 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Of that, $94,324 million came from changes in the fair value of convertible notes, loans that can turn into shares, and similar instruments ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). As Anthropic's valuation rose, so did the value of what it owed the noteholders, which it records as a loss ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). The notes were valued in its accounts at $130,502 million on 30 September 2026, up from $41,677 million at the end of 2025 ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=5)). That charge used no cash, and the cash flow statement adds it back in full ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)). Below the operating line, other expense was $10,397 million, net, and interest income $2,359 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). The other expense included $11,008 million from recognizing and revaluing what Anthropic calls partner financing arrangements, its agreements under which Google and Amazon may buy its notes or shares and AMD its shares ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=40)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=33)).

The same rise in value shows up as profit at some of Anthropic's investors. Amazon's net income included pre-tax gains of $16.8 billion from its investments in Anthropic in the first quarter of 2026, and $53.4 billion of non-operating income, primarily from them, in the second ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q1/earnings-result/AMZN-Q1-2026-Earnings-Release.pdf#page=1)) ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q2/earnings-result/AMZN-Q2-2026-Earnings-Release.pdf#page=1)). Microsoft reported a $3.2 billion gain from its investment in Anthropic in its quarter to June 2026 ([source](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q4)).

In cash terms, Anthropic's operations generated $6,569 million in the first nine months of 2026 ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)). It spent $925 million on property and equipment, $1,955 million on prepayments for leased assets and equipment and $40,318 million on short-term investments, while sales and maturities of short-term investments brought in $6,900 million ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)). Issuing preferred shares, sold to investors in its private funding rounds, brought in $110,432 million ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=12)).

Anthropic held $146.6 billion of cash, short-term investments and undrawn credit on 30 September 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Its share sale in November 2026 raised gross proceeds of about $91.6 billion for the company, before the discounts paid to the underwriting banks ([source](https://www.anthropic.com/news/ipo-close)). It expects its investments in compute to result in significant net cash used in operating and investing activities for the foreseeable future ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=189)). {{checked:2026-12-01}}

No single customer accounted for more than 10 percent of Anthropic's revenue in the first nine months of 2026, and the top five accounted for about 25 percent ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=39)). More than 11,900 customers each paid Anthropic $100,000 or more over the twelve months to 30 September 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=163)). Over half of the Fortune 500, the largest US companies by revenue, were among them ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). The company's revenue from the publicly traded Fortune 500 companies in that group averaged less than 0.1 percent of their total expenses in the third quarter of 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=170)). For its top 10 Fortune 500 customers the average was less than 1 percent ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). Anthropic says it believes it is in the early stages of expanding within these customers ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). It also says it expects its revenue growth rate to decline over time ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=166)). {{checked:2026-12-01}}

Anthropic's remaining performance obligations were $13.8 billion on 30 September 2026, about 75 percent of it to be recognized as revenue within 12 months ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=28)). It notes that its revenue is mostly charged by usage, and much of it is not under long-term contracts, while its compute commitments generally run for several years ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=19)).

### OpenAI

OpenAI gives its revenue as ARR, an annualized rate, of $2 billion in 2023, $6 billion in 2024 and more than $20 billion in 2025 ([source](https://openai.com/index/a-business-that-scales-with-the-value-of-intelligence/)). Its computing capacity, which it measures in gigawatts (GW) of power, grew from 0.2 GW to 0.6 GW to about 1.9 GW over the same years ([source](https://openai.com/index/a-business-that-scales-with-the-value-of-intelligence/)).

In March 2026 OpenAI said it was generating $2 billion of revenue a month, and that enterprise customers brought in more than 40 percent of it ([source](https://openai.com/index/accelerating-the-next-phase-ai/)). ChatGPT then had more than 900 million weekly users and more than 50 million subscribers ([source](https://openai.com/index/accelerating-the-next-phase-ai/)). Epoch AI, citing reports by The Information, puts OpenAI's compute spending in 2025 at $16,300 million ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). OpenAI's president, Greg Brockman, testified in May 2026 that it expected to spend about $50 billion on compute in 2026, Epoch AI reports ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). OpenAI's compute contracts with Microsoft and Oracle are described in [Data centers and power](#data-centers-and-power). {{checked:2026-12-01}}

Microsoft is both an owner of OpenAI and a firm OpenAI pays. It holds about 25 percent of OpenAI on an as-converted basis, counting its convertible holdings as shares ([source](https://www.microsoft.com/investor/reports/ar26/index.html)). It recorded $24.1 billion of revenue from its commercial arrangements with OpenAI, including OpenAI's revenue-sharing payments, in the twelve months to June 2026 ([source](https://www.microsoft.com/investor/reports/ar26/index.html)). Under terms the two announced in April 2026, those payments continue through 2030 at the same percentage, subject to a total cap ([source](https://openai.com/index/next-phase-of-microsoft-partnership/)). {{checked:2026-12-01}}

### SpaceXAI, formerly xAI

SpaceX bought xAI, now named SpaceXAI, in February 2026 ([source](https://x.ai/news/xai-joins-spacex)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). It reports the business, including the Grok models, in a segment it calls Super Intelligence ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=8)) ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)). The segment also holds advertising revenue and, since August 2026, the coding company Cursor, so its figures cover more than SpaceXAI ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)) ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=7)).

The segment's revenue and capital spending both rose during 2026. In the first quarter it had revenue of $818 million and an operating loss of $2,469 million, and its capital spending was $7,723 million ([source](https://s21.q4cdn.com/184289198/files/doc_financials/2026/q2/SpaceX-Reports-Second-Quarter-2026-Results.pdf#page=6)). In the third quarter its revenue was $7,560 million and its operating income $431 million, after counting as a cost $1.2 billion of share-based pay, compensation given in shares, tied to the Cursor purchase ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)). Over the first nine months it had revenue of $10,939 million, an operating loss of $3,295 million and capital spending of $39,995 million ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)).

SpaceX credits the revenue growth mainly to new cloud services agreements, under which it rents computing capacity to other firms, the purchase of Cursor and wider use of Grok ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)). The segment's nameplate computing capacity, the power its data centers are rated to draw, reached 1.7 GW on 30 September 2026, up from 0.6 GW a year earlier ([source](https://s21.q4cdn.com/184289198/files/content_files/SpaceX-Reports-Third-Quarter-2026-Results.pdf#page=6)). Anthropic is one of the firms renting that capacity ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Epoch AI estimates that Anthropic paid SpaceX around $5 billion for compute in the third quarter, about half of Anthropic's compute spending that quarter ([source](https://epoch.ai/data-insights/anthropic-openai-compute-spend-growth)). Epoch AI does not say how much of that was the short-term compute Anthropic reported for the quarter.

### Zhipu, MiniMax and Alibaba

Computing took most of the research budget at both Chinese labs. At Zhipu, fees for computing services were 70.7 percent of research and development spending in 2024 and 71.8 percent in the first half of 2025 ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1230/2025123000017.pdf#page=51)). At MiniMax, cloud services for training were 74.4 percent of research and development spending in 2024 and 79.0 percent in the first nine months of 2025 ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2025/1231/2025123100025.pdf#page=433)).

Their gross margins moved in opposite directions. Zhipu's fell from 50.0 percent in the first half of 2025 to 26.4 percent in the first half of 2026, which it put down to a shift in its revenue mix toward its cloud-based business ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=23)). MiniMax's rose from 12.1 percent to 17.9 percent over the same periods ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=6)).

Both reported losses in their unaudited results for the first half of 2026 ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=1)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=1)). Zhipu's revenue was RMB953.9 million and its net loss RMB2,072.0 million ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=21)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=29)). MiniMax's revenue was US$116.6 million and its loss US$358.0 million ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=5)) ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0826/2026082600680.pdf#page=7)).

Alibaba, which makes the Qwen models, reports a segment called AI Labs and Applications, with revenue of RMB4,435 million in the quarter to September 2026 ([source](https://data.alibabagroup.com/ecms-files/1532295521/e676aff4-e76d-489b-960a-47b9cf36485d/Alibaba%20Group%20Announces%20September%20Quarter%202026%20Results%20and%20Interim%20Results%20for%20the%20Six%20Months%20Ended%20September%2030,%202026.pdf#page=11)). Its adjusted earnings before interest, taxes and amortization, a measure of operating profit, were a loss of RMB10,503 million, which Alibaba attributed to its increased investment in AI and the higher cost of serving its Qwen app ([source](https://data.alibabagroup.com/ecms-files/1532295521/e676aff4-e76d-489b-960a-47b9cf36485d/Alibaba%20Group%20Announces%20September%20Quarter%202026%20Results%20and%20Interim%20Results%20for%20the%20Six%20Months%20Ended%20September%2030,%202026.pdf#page=11)).

### Training

By Epoch AI's estimates, final training runs, the ones that produce released models, took 9.6 percent of OpenAI's research and development compute spending in 2024, 22.6 percent of MiniMax's in the year to September 2025 and 12.3 percent of Zhipu's in the year to June 2025 ([source](https://epoch.ai/gradient-updates/r-and-d-vs-training-compute)). At OpenAI in 2024, Epoch AI found, the rest went to scaling experiments, synthetic data made by models to train other models, basic research and other research work ([source](https://epoch.ai/gradient-updates/r-and-d-vs-training-compute)).

### Token prices

The cost of reaching a fixed level of AI performance has fallen about 47 percent a quarter since 2023, a 13-fold fall each year, Epoch AI has measured ([source](https://epoch.ai/publications/the-plunging-price-of-thought)). The fall is fastest for capability that has just reached the frontier, the best any model offers, at 66 percent a quarter, and slows to 32 percent a quarter two years later ([source](https://epoch.ai/publications/the-plunging-price-of-thought)).

List prices for the newest, most capable models have moved both ways. Google raised the price of Gemini 4 Carbon from $2.00 to $4.00 per million input tokens, the text a model reads, and from $10.00 to $20.00 per million output tokens, the text it writes, on 1 December 2026 ([source](https://aistudio.google.com/docs/pricing)). Anthropic charges $8 per million input tokens and $40 per million output tokens for Claude Fable 5.2, against $10 and $50 for the earlier Fable 5 ([source](https://platform.claude.com/docs/en/about-claude/pricing)). OpenAI lists its gpt-6.2-astra at $8 and $40, against $10 and $50 for gpt-6-astra ([source](https://developers.openai.com/api/docs/pricing)). Zhipu said its average API selling price, what developers pay to use its models in their own software, rose by about 101 percent from the start of 2026 to the end of August ([source](https://www1.hkexnews.hk/listedco/listconews/sehk/2026/0831/2026083101539.pdf#page=13)).

Price cuts that came with new model versions, together with contract discounts, offset about $600 million of Anthropic's revenue growth from the second quarter of 2026 to the third ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=186)).

## The clouds

Anthropic's commitments show who the labs pay. The largest of the arrangements its prospectus describes is a set of five-year leases of equipment built on Google's TPU chips, the AI chips Google designs, with rent of about $161.2 billion, excluding interest, over their life ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)). The equipment is leased from Broadcom, Google's partner for those chips, which has passed parts of the leases on to financing entities ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=202)) ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Anthropic's agreements with Google, Amazon and Microsoft set minimums it must pay whatever it uses ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Its agreements with SpaceX run into 2029, and either side can cancel them on 90 days' notice after early periods ending in January and March 2027 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)).

{{figure:anthropic-commitments}}

The amounts can still move in either direction. About $186.2 billion of Anthropic's contractual obligations can be terminated, or depend on conditions such as a supplier securing financing, before they start ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=200)). The $900.9 billion total also leaves out arrangements with no fixed dollar amount, for which the company estimates payments of $150 billion to $175 billion ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=200)). It estimates about $125.0 billion to $150.0 billion for more TPU capacity delivered between 2028 and 2031 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). {{checked:2026-12-01}}

What the clouds keep shows in their cloud segments' results, which mix AI with their older cloud business. Amazon Web Services had sales of $46.0 billion in the third quarter of 2026, up 39 percent ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)), and an operating margin of 38.7 percent ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=12)). Google Cloud's revenue rose 103 percent to $30.7 billion, and its operating margin rose from 23.7 percent to 36.2 percent in a year ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=12)). Alphabet said sales of TPU systems were also a meaningful contributor to that growth ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=1)). An operating margin counts all running costs, so it is lower than a gross margin for the same business. Microsoft's Azure grew 48 percent in the same quarter, and Microsoft gives no separate margin for it ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)). The gross margin of its wider Microsoft Cloud fell to 66 percent, which it put down to the shift in its sales toward Azure, partly offset by better margins on its products ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)).

Oracle has published what one gigawatt of AI capacity earns it, as an illustration. In it, a one-gigawatt contract carries about $80 billion of remaining performance obligations, about $37 billion of capital spending and about $16 billion of revenue a year ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)). Once the site is fully running, Oracle puts the contract's gross margin at about 35 percent and its operating margin at about 34 percent, both on a non-GAAP basis, which departs from standard US accounting rules, with an average contract of five years ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)). It says these large contracts are priced on a cost-plus basis, at its costs plus a margin ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)). Its capital spending goes primarily on equipment for chips, memory and networking, and Oracle does not buy land or buildings for data centers ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)).

The clouds' backlogs show revenue they have signed for but not yet earned, over different horizons. Microsoft's commercial remaining performance obligations were $677 billion on 30 September 2026, up 73 percent in a year, and it expects roughly 30 percent of its backlog to become revenue within 12 months ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)). Google Cloud's backlog was $561 billion in the third quarter of 2026, and Alphabet expects to count just over 55 percent of it as revenue within 24 months ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=12)). Amazon said with its third-quarter results that its backlog was $578 billion, growing by triple digits from a year earlier ([source](https://www.aboutamazon.com/news/company-news/aws-growth-ai-demand-q3-2026-earnings)). See [Data centers and power](#data-centers-and-power) for Oracle's backlog and who owns the chips. {{checked:2026-12-01}}

One lab can account for much of a backlog. When Microsoft's stood at $625 billion in December 2025, Microsoft said about 45 percent came from OpenAI ([source](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q2)). In July 2026 it said that, excluding OpenAI, its backlog had grown 25 percent in the year to 30 June ([source](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q4)).

Neoclouds are newer cloud companies that focus on AI. One of them, CoreWeave, had revenue of $3,661 million in the third quarter of 2026, operating income of $207 million and a net loss of $709 million ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=9)). Its net interest expense, which leaves out the interest it added to the cost of assets it was building, was $846 million that quarter ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=9)), and its total debt was $47.5 billion on 30 September 2026 ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=89)). Its two largest customers brought in 30 percent and 24 percent of its third-quarter revenue ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=68)). Take-or-pay contracts, under which customers pay for capacity even if they leave it unused, made up 98 percent of its revenue ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2026/q3/CoreWeave-Inc-10-Q-Q3-2026.pdf#page=80)).

Rental prices give a market price for computing power. SemiAnalysis, a research firm, publishes an index of what it costs to rent one Nvidia H100 for an hour. The index fell from $6.57 in the second half of 2023 to $2.79 in July 2025, then rose to $3.44 in November 2026 ([source](https://gpu-index.semianalysis.com/)). It listed on-demand H100 capacity as sold out from February to April and from June to September 2026 ([source](https://gpu-index.semianalysis.com/)). Nebius, another neocloud, said its prices rose by more than 20 percent per GPU-hour, the price of one chip for one hour, on average from the second quarter of 2026 to the third ([source](https://assets.nebius.com/assets/51f8e479-732f-4e56-bade-a6bde21024ab/SHL%20%282%29.pdf#page=5)). {{checked:2026-12-01}}

{{figure:h100-rental}}

The useful life a firm gives its servers sets how fast their cost is charged against profit. In 2025 Amazon shortened the useful life of some of its servers and networking equipment from six years to five, citing the pace of technology development in AI, which added $1.4 billion of depreciation and amortization ([source](https://s2.q4cdn.com/299287126/files/doc_financials/2026/ar/Amazon-2025-Annual-Report.pdf#page=52)). Meta lengthened the useful life of most of its servers and network assets to 5.5 years, also in 2025, which cut its depreciation by $2.92 billion that year ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=95)). From July 2026 Microsoft extended the useful lives of its data centers and office buildings from 15 years to 25 ([source](https://www.microsoft.com/en-us/investor/events/fy-2026/earnings-fy-2026-q4)).

## The chip designers

The clouds' spending on chips becomes the chip designers' revenue. Nvidia's data center revenue was $107.6 billion in the quarter to 25 October 2026, up 110 percent from a year earlier ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). It put $60.1 billion of it under hyperscale customers, the largest cloud and internet companies, and $47.5 billion under AI clouds, industrial and enterprise customers ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=2)). Its gross margin that quarter was 74.8 percent ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=1)). Three direct customers accounted for 14 percent, 11 percent and 11 percent of its total revenue ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Supplemental-Financial-Information-NVDA-2027-Q3.pdf#page=7)).

Nvidia says the revenue it can earn from each gigawatt of data center capacity has grown with each chip generation. In August 2026 Colette Kress, its chief financial officer, put this revenue opportunity at roughly $18 billion per gigawatt with its Hopper chips, $25 billion with Blackwell and $40 billion with Vera Rubin, the platform built around its Rubin GPU ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=4)). On the same call Jensen Huang, then its chief executive, said each gigawatt of data center had "increased from, say, $30 billion about five years ago to now $60 billion today" ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=9)). Huang resigned in November 2026, and Kress has since also been interim chief executive ([source](https://s201.q4cdn.com/141608511/files/content_files/NVDA-3Q27-Earnings-Transcript.pdf#page=2)).

Epoch AI has modeled where the money for one gigawatt goes. Its model data center is owned by a US hyperscaler and has one gigawatt of power for its IT equipment, filled with Nvidia's GB200 NVL72 racks ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)). It needs $37,883 million of up-front capital spending, of which servers take $21,188 million, the facility $11,433 million and networking $4,925 million ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)). With servers that last five years, the model's total yearly cost is $8.5 billion, $5 billion of it for servers ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)).

These per-gigawatt figures measure different things. Epoch AI's counts one gigawatt of power for IT equipment and prices the servers from SemiAnalysis estimates ([source](https://epoch.ai/data-insights/ai-datacenter-cost-breakdown)). Kress said Nvidia's $40 billion spans its processors, GPUs and networking along with Groq's inference chips, and the call does not say how the gigawatt is measured ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=4)). Huang called his $60 billion the investment in a gigawatt of data center today, without saying what it includes ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=9)). Oracle's $37 billion of capital spending per gigawatt is mainly equipment, and Oracle does not buy land or buildings ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=14)).

{{figure:gw-cost-split}}

Google and Amazon design AI chips of their own and buy them from manufacturing partners, Broadcom in Google's case ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)) ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Broadcom's AI semiconductor revenue, which includes networking chips as well as custom accelerators, was $16.7 billion in its quarter to 2 August 2026, up 221 percent in a year ([source](https://investors.broadcom.com/news-releases/news-release-details/broadcom-inc-announces-third-quarter-fiscal-year-2026-financial)) ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Amazon said in July 2026 that its chips business, which includes its Graviton server processors and Nitro cards as well as its Trainium AI chips, had passed a $25 billion annual revenue run-rate ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q2/earnings-result/AMZN-Q2-2026-Earnings-Release.pdf#page=2)) ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q1/earnings-result/AMZN-Q1-2026-Earnings-Release.pdf#page=1)). Broadcom's figure is revenue for one quarter, and Amazon's an annualized rate.

Epoch AI estimates that Google's TPU v7 costs $4,600 to $5,500 to make, and that Google pays $9,800 to $14,700 for each, with a median of $12,000 ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology)). Its sales model puts Broadcom's gross margin on TPU chips at 57 to 67 percent for Broadcom's first three fiscal quarters of 2026, a range it lowered from 60 to 70 percent on 30 September 2026 ([source](https://epoch.ai/data/ai-chip-sales-documentation/changelog)).

Epoch AI also scored the computing performance per dollar of chips bought in the last quarter of 2025, giving an H100 at its 2025 price a score of 1 for comparison ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)). Nvidia's GB200 scored 1.76 and GB300 2.33, against 4.38 for Amazon's Trainium2 and 5.88 for Google's TPU v6e ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)). Epoch AI prices Google's and Amazon's chips at what they pay their manufacturing partners, which favors them over chips priced for outside buyers ([source](https://epoch.ai/data-insights/chip-performance-per-dollar)).

Nvidia says its Blackwell systems serve tokens at a lower cost than its Hopper chips. In April 2026 it published a table, built on its own analysis and SemiAnalysis benchmark data for the DeepSeek-R1 model, that put the cost of serving a million tokens at $4.20 on its Hopper H200 and $0.12 on its Blackwell GB300 NVL72 ([source](https://blogs.nvidia.com/blog/lowest-token-cost-ai-factories)). The same table put the hourly cost of each GPU at $1.41 on the H200 and $2.65 on the GB300 ([source](https://blogs.nvidia.com/blog/lowest-token-cost-ai-factories)). Nvidia calculates cost per token as a GPU's hourly cost divided by the tokens it delivers, so the lower cost comes from each GPU delivering more tokens ([source](https://blogs.nvidia.com/blog/lowest-token-cost-ai-factories)).

## The parts makers

Each firm further down the chain keeps a different share of what it is paid. Across nine firms from memory to server assembly, company-wide gross margins in quarters ended August to October 2026 ran from 86.8 percent at Micron, a memory maker, to 6.02 percent at Hon Hai, the electronics assembler also called Foxconn ([source](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx)) ([source](https://www.honhai.com/en-us/press-center/press-releases/latest-news/2154)). TSMC, the chipmaker, had a gross margin of 66.4 percent ([source](https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2026-10/f83780000ddc0c3b48e57a87eab6814c4ab35058/3Q26%20ManagementReport.pdf#page=1)). High-performance computing, the TSMC business that includes AI chips, made up 68 percent of its revenue in the third quarter of 2026, up from 57 percent a year earlier ([source](https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2026-10/f83780000ddc0c3b48e57a87eab6814c4ab35058/3Q26%20ManagementReport.pdf#page=2)). TSMC put AI accelerators, a narrower category, at a high-teens percentage of its revenue in 2025 ([source](https://investor.tsmc.com/english/encrypt/files/encrypt_file/reports/2026-01/51d09df96cd89ac19d65af39032b038dc2896a24/TSMC%204Q25%20Transcript.pdf#page=5)).

{{figure:gross-margins}}

Memory makers' revenue and profit rose through 2026. SK hynix's revenue passed 100 trillion won for the first time in the third quarter of 2026, with an operating margin of 80 percent ([source](https://news.skhynix.com/en/q3-2026-business-results/)). Samsung's chip division had revenue of 147.1 trillion won and operating profit of 106.5 trillion won in the same quarter ([source](https://news.samsung.com/global/samsung-electronics-announces-third-quarter-2026-results)). Micron's revenue was $54.23 billion in its quarter to 3 September 2026, against $11.32 billion a year earlier ([source](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx)). SK hynix has signed long-term agreements with 14 major customers that cover more than half of its production capacity for 2027 and 2028 ([source](https://news.skhynix.com/en/q3-2026-business-results/)). {{checked:2026-12-01}}

The memory makers' gains are part of their customers' costs. Epoch AI estimates that Nvidia, AMD, Google and Amazon spent $52.1 billion on AI chip components in 2025, of which high-bandwidth memory, the stacked memory beside the chip, was $31.5 billion ([source](https://epoch.ai/data/ai-chip-components-documentation/methodology)). Nvidia's commitments to its suppliers rose from $279 billion to $390 billion in the quarter to October 2026, mainly for memory bought over several years ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). In August 2026 Nvidia said it faced extreme pricing conditions in memory, and that memory scarcity was being driven in large part by the AI buildout, the same surge in demand driving its own growth ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)). It expected its gross margin to bottom at 71 to 72 percent in the quarter to January 2027 and to settle at 72 to 73 percent in its next fiscal year, as price increases it had already set take effect ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)). {{checked:2026-12-01}}

Server makers keep a smaller share. Dell's gross margin was 21.0 percent in its quarter to 30 October 2026, and Supermicro's 12.7 percent in its first quarter of fiscal 2027 ([source](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results)) ([source](https://s204.q4cdn.com/707617056/files/content_files/FQ127-Prepared-Remarks.pdf#page=7)). Supermicro said large AI deployments carry lower gross margins than its other business ([source](https://s204.q4cdn.com/707617056/files/content_files/FQ127-Prepared-Remarks.pdf#page=7)), and one large data center customer brought in 44 percent of its revenue that quarter ([source](https://s204.q4cdn.com/707617056/files/content_files/FQ127-Prepared-Remarks.pdf#page=6)). Dell's revenue from AI servers was $22.0 billion in its quarter to October 2026, and it ended the quarter with an AI backlog of $132.3 billion after booking $60.2 billion of orders ([source](https://investors.delltechnologies.com/news-events/press-releases/detail/1665/dell-technologies-delivers-third-quarter-fiscal-2027-financial-results)).

## One chip's bill

The parts inside one Nvidia B200 show where a chip's money goes. Epoch AI estimated in December 2025 that a B200 cost about $6,400 to make, within a range of $5,700 to $7,300, counting only the cost of each chip made and leaving out research and development ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). Memory, 192 GB of HBM3E, a kind of high-bandwidth memory, was the largest line at $2,900 ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). TSMC's CoWoS-L packaging, which mounts the chips and memory on one base and wires them together, added $1,100 ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). Packages that fail testing lose their chips and memory, and spreading that loss over the good units added $1,000 ([source](https://epoch.ai/data-insights/b200-cost-breakdown)).

{{figure:b200-bom}}

Epoch AI cites a March 2024 CNBC report that put the B200's selling price at $30,000 to $40,000, which it says implies a chip-level gross margin of around 82 percent for Nvidia ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). Most B200s are sold inside Nvidia's GB200 rack systems, and Epoch AI's chip sales model puts Nvidia's revenue for the computing hardware per GPU in those racks at $33,000 to $42,000 ([source](https://epoch.ai/data/ai-chip-sales-documentation/methodology#nvidia)). Epoch AI notes that most Blackwell revenue comes from servers and rack systems, which may carry lower margins, so Nvidia's realized margin on Blackwell is likely lower than the chip-level estimate ([source](https://epoch.ai/data-insights/b200-cost-breakdown)).

{{figure:b200-price}}

Epoch AI priced the memory at $14 to $17 per gigabyte in December 2025 ([source](https://epoch.ai/data-insights/b200-cost-breakdown)). In August 2026 Nvidia said memory prices had risen more than it expected and were heading higher ([source](https://s201.q4cdn.com/141608511/files/content_files/TRANSCRIPT_-NVIDIA-Corp-NVDA-US-Q2-2027-Earnings-Call-26-August-2026-5_00-PM-ET.pdf#page=7)).

## Financing the data centers

Hyperscalers pay for their AI chips, and for the buildings around them, before the chips earn revenue. Amazon expects cash capital spending of about $220 billion in 2026 ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=4)). Alphabet expects $195 billion to $205 billion ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=12)). Microsoft expects about $170 billion for the calendar year, citing delays in capacity from third parties ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)). Meta expects $135 billion to $145 billion, including principal payments on finance leases ([source](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=2)). See [Data centers and power](#data-centers-and-power) for each firm's spending in the third quarter. {{checked:2026-12-01}}

Free cash flow was negative at Alphabet, Meta and Oracle in their latest quarters and positive at Microsoft. Alphabet's operations generated $42,290 million in the third quarter of 2026 and it spent $51,355 million on property and equipment, which left free cash flow of negative $9,065 million ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)). Over the twelve months to September its free cash flow was $19,747 million ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)). Meta's was negative $2.12 billion in the third quarter ([source](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=1)), and Oracle's negative $5 billion in its quarter to August 2026 ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)). Microsoft's was $18.6 billion in its quarter to September 2026, and it expects to remain positive for its fiscal year ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)). {{checked:2026-12-01}}

Amazon reports the measure over twelve months, and in the twelve months to September 2026 it was an outflow of $42.4 billion ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)). Amazon attributes that mainly to its purchases of property and equipment, net of proceeds from sales and incentives, which were $94.8 billion higher than a year earlier ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)).

Alphabet, Amazon and Oracle have borrowed or sold shares to help pay for their spending. Alphabet issued $45.0 billion of US dollar bonds and $35.8 billion of bonds in other currencies in the first nine months of 2026 ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=57)). In June 2026 it also sold shares, receiving $20.5 billion from a public offering and $10.0 billion from a private placement, a sale of shares directly to chosen investors ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=37)). Amazon's proceeds from long-term debt were $115,100 million in the first nine months of 2026 ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=6)). Oracle raised $43 billion of debt and $5 billion of equity in its fiscal year 2026 ([source](https://www.oracle.com/news/announcement/q4fy26-earnings-release-2026-06-10/)), then sold $20 billion of shares in the three months to August 2026 ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)).

Oracle's one-gigawatt illustration also shows how the way a contract is funded changes the cash a cloud company must put up. Building the capacity with its own money takes about $37 billion of capital spending in the first two years ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=18)). With vendor financing, in which Oracle assumes the hardware seller finances 70 percent of the hardware, its capital spending and repayments to the seller over those two years come to about $18 billion ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=16)). When the customer brings its own hardware, the figure falls to about $6 billion, and annual revenue falls from about $16 billion to about $11 billion ([source](https://s23.q4cdn.com/440135859/files/doc_downloads/2026/10/Oracle-Investor-Day-Meeting/vFinal/2026-Investor-Day-CFO-presentation.pdf#page=18)).

Leases signed but not yet started are rent a firm has agreed to pay for data centers or equipment not yet delivered. They are not yet recorded on the balance sheet ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=26)). Alphabet had $152 billion of such leases and other obligations at the end of September 2026, alongside $924 billion of future purchase commitments under multiyear agreements for technical infrastructure, inventory and energy ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=11)). Alphabet says these are maximum amounts, and that variable pricing and volume terms in a number of the agreements could lower what it spends ([source](https://s206.q4cdn.com/479360582/files/doc_events/2026/Oct/28/2026_Q3_Earnings_Transcript.pdf#page=11)).

Meta holds 20 percent of a venture building a data center campus in Louisiana ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=107)). It does not consolidate the venture, that is, fold the venture's accounts into its own, and at the end of 2025 it carried its equity investment in it at $1.83 billion ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=108)). Meta put its maximum exposure to loss at $45.95 billion at the same date, including guarantees on the value of properties it has agreed to lease there from 2029, and it says payments under them are not probable ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=108)) ([source](https://d18rn0p25nwr6d.cloudfront.net/CIK-0001326801/b919eb05-86d9-4412-a8ff-308be1afb070.pdf#page=107)).

Some suppliers invest in their customers or stand behind their obligations. Nvidia said neoclouds and frontier labs are seeing extraordinary demand for AI infrastructure, yet many are growing faster than their balance sheets and long-term credit profiles can support ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). In August 2026 it agreed to provide credit support, a guarantee of payment, up to a maximum of $105 billion, for the land, power and buildings of about 4.25 gigawatts at SB Energy's campus in Ohio ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)). The campus will host Nvidia systems under 20-year leases to OpenAI ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)). The guarantees take effect building by building, the first expected in Nvidia's fiscal 2029, and its guarantees in all came to at most $118.0 billion on 25 October 2026 ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)). {{checked:2026-12-01}}

Nvidia had also committed $32 billion under agreements with neoclouds that take effect only if they secure financing to buy its infrastructure and Nvidia accepts the resulting computing capacity ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)) ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)). It had committed $20 billion to equity investments in frontier labs, infrastructure financiers and other private companies ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=3)). AMD issued OpenAI a warrant, a right to buy shares, for up to 160 million AMD shares that OpenAI can claim in stages as it deploys AMD chips, up to 6 gigawatts, and as AMD's share price reaches set targets ([source](https://ir.amd.com/news-events/press-releases/detail/1260/amd-and-openai-announce-strategic-partnership-to-deploy-6-gigawatts-of-amd-gpus)). OpenAI's funding round of February 2026 included $30 billion from Nvidia and $50 billion from Amazon ([source](https://openai.com/index/scaling-ai-for-everyone/)).

Anthropic says part of its own buildout has been funded or supported by capital or credit from its cloud and chip partners ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=169)). In March and April 2026 Google and Amazon agreed to provide financing in notes or shares, up to $30.0 billion from Google and up to $20.0 billion from Amazon. Google also bought $10.0 billion of Anthropic's preferred shares, and Amazon $5.0 billion ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=68)). In May Google invested $10.0 billion and Amazon $5.0 billion in its Series H funding round, which cut the amounts still available to $20.0 billion and $15.0 billion ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=43)) ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=45)). None of that had been drawn on 30 September 2026, and Google's part fell to $10.0 billion when a private placement alongside the November share sale closed ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=193)) ([source](https://www.anthropic.com/news/ipo-close)). In that placement, separate from the share sale's proceeds, AMD, Broadcom, Google, Micron, Microsoft, Nvidia and TSMC bought about $26.0 billion of Anthropic's shares ([source](https://www.anthropic.com/news/ipo-close)). AMD had agreed in July 2026 to buy up to $5.0 billion of its shares as AMD GPUs are delivered and deployed, and its $2.5 billion in the placement counts toward that ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=191)).

Broadcom agreed to buy up to $42.0 billion of Anthropic's convertible notes, which Anthropic may issue only to pay rent under its 2026 lease arrangement with Broadcom, one of its five-year TPU equipment leases, whose rent comes to about $125.2 billion, excluding interest ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=194)) ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=55)). The notes carry 9.00 percent a year, added to the principal, or 13.00 percent if certain revenue conditions are not met ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=194)).

The International Monetary Fund (IMF) found that hyperscalers' share of global investment-grade bond issuance, bonds from borrowers that rating agencies judge at relatively low risk of default, rose from less than 1 percent at the end of 2024 to 10 percent by July 2026 ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=3)). It counted 14 deals since 2023 in which hyperscalers led equity investments of about $300 billion in AI firms it describes as financially weaker ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=4)). The deals also included $650 billion of debt, and in return the AI firms committed $1.4 trillion of future purchases of services or chips ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=4)). The IMF described the investors themselves as generally financially sound ([source](https://www.imf.org/-/media/files/publications/gfsr/2026/october/english/ch1.pdf#page=4)). The Federal Reserve, using Bank of America and Bloomberg data, counted more than $680 billion of debt issued for advanced computing in 2026 through October, against $130 billion in all of 2023 ([source](https://www.federalreserve.gov/publications/files/financial-stability-report-20261113.pdf#page=31)). {{checked:2026-12-01}}

By a broad measure, the European Central Bank put euro area banks' AI-related lending at around €75 billion, 1.1 percent of the loans and credit lines they have committed to companies ([source](https://www.ecb.europa.eu/press/financial-stability-publications/fsr/html/ecb.fsr202611~e03b919d36.en.html)). In November the Bank of England estimated the total potential exposure of hyperscalers, a group it says includes Alphabet, Amazon, Microsoft, Meta, Oracle and SpaceX, at just over $4 trillion, counting debt and off-balance-sheet commitments together ([source](https://www.bankofengland.co.uk/-/media/boe/files/financial-stability-report/2026/financial-stability-report-november-2026.pdf#page=30)) ([source](https://www.bankofengland.co.uk/-/media/boe/files/financial-stability-report/2026/financial-stability-report-november-2026.pdf#page=95)). J.P. Morgan, in analysis the Bank of England cites, found that five of them, all but SpaceX, accounted for 3 percent of outstanding US investment-grade debt at the end of 2025 but for over 15 percent of issuance in 2026 to early May ([source](https://www.bankofengland.co.uk/-/media/boe/files/financial-stability-report/2026/financial-stability-report-july-2026.pdf#page=28)) ([source](https://www.bankofengland.co.uk/-/media/boe/files/financial-stability-report/2026/financial-stability-report-july-2026.pdf#page=129)).

Each kind of contract leaves the cost of unused capacity with a different party. Anthropic must pay Google or Amazon the difference whenever its spending falls short of the minimum ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=201)). Some of Alphabet's TPU sales contracts require it to buy the hardware back under specified conditions, with maximum potential payments of $6.6 billion on 30 September 2026 ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=34)). Alphabet does not believe the buyers have an economic incentive to make it do so ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/GOOG-10-Q-Q3-2026.pdf#page=34)). Under its guarantees, Nvidia may have to pay third parties if certain of its partners default, and it says it has made no such payments to date ([source](https://s201.q4cdn.com/141608511/files/doc_financials/2027/Q327/Q3FY27-CFO-Commentary.pdf#page=4)).

## Takeaways

Company-wide gross margins, the share of each sale left after the cost of what was sold, ran from 86.8 percent at Micron to 6.02 percent at Hon Hai across nine firms from memory to server assembly, in quarters ended August to October 2026 ([source](https://investors.micron.com/news/press-release/2026/Micron-Technology-Inc--Reports-Record-Fiscal-Fourth-Quarter-and-Full-Year-2026-Results/default.aspx)) ([source](https://www.honhai.com/en-us/press-center/press-releases/latest-news/2154)). Free cash flow was negative at Alphabet, Meta and Oracle in their latest quarters and positive at Microsoft, while over twelve months Alphabet's was positive and Amazon's negative ([source](https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=8)) ([source](https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=1)) ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)) ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)) ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)).

Anthropic's run-rate revenue, an annualized figure for a single date, was about $81 billion on 31 October 2026 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=129)). In the first nine months of 2026 its unaudited revenue was $33,242 million and its compute and infrastructure expense $18,808 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=174)). Its cost of revenue, mostly the compute that served its customers, was $4,812 million ([source](https://www.anthropic.com/document/prospectus-financial-statements#page=42)). Its committed spending was about $900.9 billion in November 2026, of which about $451.6 billion is expected before the end of 2030 ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=165)). Anthropic's compute efficiency, its revenue divided by its compute and infrastructure expense, rose from 0.40 in the first quarter of 2025 to 1.72 in the third quarter of 2026, a quarter with an operating loss of $567 million ([source](https://investor.anthropic.com/files/doc_downloads/EU-Prospectus.pdf#page=164)).
