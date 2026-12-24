---json
{
  "id": "data-centers-and-power",
  "number": 14,
  "title": "Data Centers and Power",
  "oneLiner": "Amazon, Google, Meta, Microsoft and Oracle owned an estimated 71 percent of the world's AI computing power at the end of 2025. New sites wait years for power.",
  "plain": "A data center is a building full of computers, and an AI data center holds racks of AI chips. Five companies owned most of the world's AI computing power at the end of 2025, Epoch AI estimates ([source](https://epoch.ai/data-insights/hyperscalers-control-most-compute)). Four of them rent part of it to other firms ([source](https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer)). One rack, a cabinet taller than a door, can draw 142 kilowatts ([source](https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html)). Every watt of it comes back out as heat, and liquid piped through the rack carries most of that heat away ([source](https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html)). Fans cool the rest, such as the networking and storage devices ([source](https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html)). The newest sites are planned in gigawatts ([source](https://openai.com/index/five-new-stargate-sites/)). One gigawatt is the whole output of a large power station. In advanced economies a new transmission line can take four to eight years to build, the International Energy Agency found ([source](https://www.iea.org/reports/energy-and-ai/executive-summary)).",
  "bridge": "Racks like that need a building designed around the power they draw and the heat they give off.",
  "specimen": "rack",
  "specimenCaption": "A liquid-cooled rack of 72 GPUs, Nvidia's GB200 NVL72, drawn to scale from Supermicro's February 2025 datasheet. Its eight power shelves feed the trays through a copper busbar at the back, as in Nvidia's DGX GB200 user guide.",
  "card": {
    "concentration": "High",
    "chokepointScore": 4,
    "leaders": [
      {
        "name": "Google",
        "country": "US",
        "share": "24.8 percent of the world's AI computing power at the end of 2025, Epoch AI estimates",
        "source": "https://epoch.ai/data-insights/hyperscalers-control-most-compute"
      },
      {
        "name": "Microsoft",
        "country": "US",
        "share": "16.8 percent of the world's AI computing power at the end of 2025, Epoch AI estimates",
        "source": "https://epoch.ai/data-insights/hyperscalers-control-most-compute"
      },
      {
        "name": "Amazon",
        "country": "US",
        "share": "12.1 percent of the world's AI computing power at the end of 2025, Epoch AI estimates",
        "source": "https://epoch.ai/data-insights/hyperscalers-control-most-compute"
      },
      {
        "name": "Meta",
        "country": "US",
        "share": "11.3 percent of the world's AI computing power at the end of 2025, Epoch AI estimates",
        "source": "https://epoch.ai/data-insights/hyperscalers-control-most-compute"
      },
      {
        "name": "Oracle",
        "country": "US",
        "share": "5.6 percent of the world's AI computing power at the end of 2025, Epoch AI estimates",
        "source": "https://epoch.ai/data-insights/hyperscalers-control-most-compute"
      },
      {
        "name": "CoreWeave",
        "country": "US",
        "share": "$132.5 billion of revenue backlog, contracted revenue still to come, at the end of September 2026",
        "source": "https://s205.q4cdn.com/133937190/files/content_files/CoreWeave-3Q-2026-Infographic.pdf#page=1"
      }
    ],
    "countries": [
      {
        "code": "US",
        "note": "The five hyperscalers, CoreWeave, and GE Vernova's turbines and grid equipment"
      },
      {
        "code": "CH",
        "note": "Hitachi Energy (parent Hitachi, Japan) transformers and switchgear, and ABB switchgear"
      },
      {
        "code": "DE",
        "note": "Omterra (formerly Siemens Energy) grid technologies and turbines"
      },
      {
        "code": "JP",
        "note": "Mitsubishi Power equipment, including gas turbines"
      }
    ],
    "chinaStatus": "Chinese companies together owned just over 5 percent of the world's AI computing power at the end of 2025, by Epoch AI's estimate, which leaves out chips smuggled past US export controls. China used 25 percent of the world's data center electricity in 2024, second to the United States, by the International Energy Agency's estimate.",
    "chinaSources": [
      "https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer",
      "https://www.iea.org/reports/energy-and-ai/executive-summary"
    ],
    "usStatus": "The five US hyperscalers owned 71 percent of the world's AI computing power at the end of 2025, by Epoch AI's estimate. US factories supplied 29.2 percent of the large power transformers, those rated 60 MVA and above, bought in the United States in 2023, measured by capacity.",
    "usSources": [
      "https://epoch.ai/data-insights/hyperscalers-control-most-compute",
      "https://www.usitc.gov/publications/701_731/pub5531.pdf#page=90"
    ],
    "costSignal": "$565 billion of data center investment worldwide in 2025, in the International Energy Agency's November 2026 outlook",
    "costSources": [
      "https://www.iea.org/files/c214ef29-fde5-4f8b-889a-4f64ea4bd5e6/WorldEnergyOutlook2026.pdf#page=82"
    ],
    "substitutability": {
      "band": "Moderate",
      "test": "Nvidia named nine data center power system providers in October 2025 for its 800-volt designs for gigawatt-scale data centers.",
      "testSources": [
        "https://blogs.nvidia.com/blog/gigawatt-ai-factories-ocp-vera-rubin"
      ],
      "why": "Buyers of grid equipment can choose among suppliers, and GE Vernova's 2025 annual report names Hitachi Energy, Omterra (formerly Siemens Energy), Schneider Electric and ABB among its key competitors. But in the United States in 2024 the longest large power transformer lead times reached 60 months. An International Energy Agency survey published in 2025 found waits of up to four years worldwide.",
      "whySources": [
        "https://www.gevernova.com/sites/default/files/gevernova_2025_form10-k.pdf#page=5",
        "https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%20signed%20by%20Secretary%20Granholm%20on%207-10-24.pdf#page=8",
        "https://www.iea.org/reports/building-the-future-transmission-grid/executive-summary"
      ]
    }
  },
  "keyFacts": [
    {
      "fact": "Amazon, Google, Meta, Microsoft and Oracle owned 71 percent of the world's AI computing power at the end of 2025, up from 63 percent in the first quarter of 2024, by Epoch AI's estimate",
      "source": "https://epoch.ai/data-insights/hyperscalers-control-most-compute"
    },
    {
      "fact": "OpenAI and Anthropic rented almost all of the computing power they used. Cloud companies provided it, mainly Microsoft, Oracle and CoreWeave for OpenAI and Amazon and Google for Anthropic, Epoch AI found",
      "source": "https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer"
    },
    {
      "fact": "Microsoft supplied about 67 percent of CoreWeave's revenue in 2025",
      "source": "https://s205.q4cdn.com/133937190/files/doc_financials/2025/ar/2025-Annual-Report.pdf#page=26"
    },
    {
      "fact": "In 2024, large power transformer lead times of 36 months were commonly quoted, and the longest reached 60 months. Before the pandemic an order took under a year, and 82 percent of the units put into US service in 2019 were imported",
      "source": "https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%20signed%20by%20Secretary%20Granholm%20on%207-10-24.pdf"
    },
    {
      "fact": "Measured by capacity, US producers supplied 29.2 percent of the large power transformers of 60 MVA and above bought in the US in 2023, down from 32.5 percent in 2021. Their lead times averaged three years in 2023, against one and a half years for importers",
      "source": "https://www.usitc.gov/publications/701_731/pub5531.pdf"
    },
    {
      "fact": "A GB300 NVL72 rack draws up to 142 kW, fed by eight 33 kW power shelves",
      "source": "https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html"
    },
    {
      "fact": "Nvidia said in May 2025 that its 800-volt DC architecture would serve racks from 100 kW to over 1 MW, starting in 2027. It said 54-volt distribution begins to hit physical limits once racks exceed 200 kW",
      "source": "https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/"
    },
    {
      "fact": "In March 2026 Nvidia said its planned Kyber rack would hold 144 GPUs and would first be introduced with its Rubin Ultra chips",
      "source": "https://developer.nvidia.com/blog/nvidia-vera-rubin-pod-seven-chips-five-rack-scale-systems-one-ai-supercomputer/"
    },
    {
      "fact": "US data centers used 192 TWh in 2024, 4.7 percent of US electricity. Lawrence Berkeley National Laboratory's reference case projects 649 TWh in 2030, or 11.8 percent, within a range of 521 to 843 TWh",
      "source": "https://www.energy.gov/documents/united-states-data-center-energy-usage-report-2025-update"
    },
    {
      "fact": "Amazon's purchases of property and equipment came to $77.259 billion in the three months to September 2026",
      "source": "https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=6"
    },
    {
      "fact": "ERCOT, the grid operator for most of Texas, was tracking about 474 GW of large loads seeking a grid connection in June 2026, about 90 percent of it data centers. In a preliminary review in July 2026, ERCOT found that about 205 GW of large load requests had the studies and data needed to enter Batch Zero, the first batch of requests it studies together",
      "source": "https://www.ercot.com/files/docs/2026/07/29/ERCOT-Senate-July-29-Panel-1-Assessing-The-Grid.pdf"
    },
    {
      "fact": "On 3 August 2026 Texas Governor Greg Abbott ordered the Public Utility Commission and ERCOT to audit all data centers in ERCOT's interconnection process before any data center project moves forward",
      "source": "https://gov.texas.gov/news/post/governor-abbott-directs-comprehensive-data-center-audit"
    },
    {
      "fact": "ERCOT's operational overview for October 2026, published on 17 November 2026, counted 9,456 MW approved to energize. Judging by peak monthly use in October, ERCOT believed 5,115 MW of it was operating",
      "source": "https://www.ercot.com/files/docs/2026/11/17/ERCOT-Monthly-Operational-Overview-October-2026.pdf#page=9"
    },
    {
      "fact": "GE Vernova's gas power equipment backlog and reserved factory slots grew from 116 GW to 122 GW in the third quarter of 2026",
      "source": "https://www.gevernova.com/news/ge-vernova-reports-strong-third-quarter-2026-financial-performance"
    },
    {
      "fact": "In July 2026 GE Vernova expected annual gas turbine output of 20 GW in the third quarter of 2026 and 24 GW in 2028, and was taking steps to reach 30 GW in 2030",
      "source": "https://www.gevernova.com/news/press-releases/ge-vernova-reports-second-quarter-2026-financial-results-raises-2026-financial",
      "forwardChecked": "2026-11-28"
    },
    {
      "fact": "In its November 2026 Short-Term Energy Outlook, the US Energy Information Administration expects US electricity sales of 4,170.8 TWh in 2026 and 4,231.5 TWh in 2027",
      "source": "https://www.eia.gov/outlooks/steo/archives/nov26.pdf#page=48"
    },
    {
      "fact": "In its October 2026 outlook, the US Energy Information Administration expected electricity demand from the commercial sector, which includes data centers, to grow 2.8 percent in 2027",
      "source": "https://www.eia.gov/outlooks/steo/archives/oct26.pdf#page=12"
    }
  ],
  "figures": [
    {"id": "power-in-heat-out", "type": "animation", "src": "power", "title": "Power in, heat out", "note": "Simplified diagram, with illustrative sizes. An Nvidia GB300 NVL72 rack needs up to 142 kW, by Nvidia's figure. The count of GPUs at Colossus 1 is Anthropic's."},
    {"id": "who-owns-what", "type": "animation", "src": "owners", "title": "Who owns what in an AI data center", "note": "Simplified diagram of the arrangement CoreWeave describes in its 2025 annual report, with illustrative sizes. One firm can hold more than one layer, and in some of Oracle's large AI contracts the customer prepays for the chips or supplies them."},
    {
      "id": "hyperscaler-capex",
      "type": "bars",
      "title": "Cash spent on property and equipment by the five US hyperscalers, July to September 2026",
      "finding": "Amazon spent the most of the five hyperscalers, $77.259 billion in the three months to September 2026",
      "unit": "$M",
      "data": [
        [
          "Amazon",
          77259
        ],
        [
          "Alphabet",
          51355
        ],
        [
          "Microsoft",
          39367
        ],
        [
          "Meta",
          33942
        ],
        [
          "Oracle, June to August",
          28499
        ]
      ],
      "source": {
        "label": "Amazon, third-quarter 2026 results, October 2026",
        "url": "https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=6"
      },
      "sources": [
        {"label": "Alphabet, third-quarter 2026 results, October 2026", "url": "https://s206.q4cdn.com/479360582/files/doc_financials/2026/q3/2026q3-alphabet-earnings-release.pdf#page=6"},
        {"label": "Microsoft, first-quarter fiscal 2027 results, October 2026", "url": "https://www.microsoft.com/en-us/investor/earnings/FY-2027-Q1/press-release-webcast"},
        {"label": "Microsoft, first-quarter fiscal 2027 earnings call, October 2026", "url": "https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1"},
        {"label": "Meta, third-quarter 2026 results, October 2026", "url": "https://s21.q4cdn.com/399680738/files/content_files/Meta-09-30-2026-Exhibit-99-1_FINAL.pdf#page=8"},
        {"label": "Oracle, first-quarter fiscal 2027 results, September 2026", "url": "https://investor.oracle.com/investor-news/news-details/2026/Oracle-Announces-Q1-Results-Driven-by-Triple-Digit-Growth-in-Cloud-Infrastructure-Revenues/default.aspx"}
      ],
      "note": "Each firm's cash spending on property and equipment, from its own cash flow statement. Amazon, Alphabet and Meta call it purchases of property and equipment, Microsoft additions to property and equipment, and Oracle capital expenditures. It leaves out equipment taken on finance leases, leases recorded much like purchases paid for over time. Counting finance leases, Microsoft put its capital expenditures at $45.2 billion. Meta put its capital expenditures, including principal payments on finance leases, at $34.91 billion. The figures for Amazon, Alphabet, Microsoft and Meta cover July to September 2026, which is Microsoft's first quarter of fiscal 2027. Oracle's covers June to August 2026, its first quarter of fiscal 2027. Alphabet is Google's parent company."
    },
    {
      "id": "turbine-output",
      "type": "columns",
      "title": "GE Vernova's planned annual gas turbine output, as of July 2026",
      "finding": "In July 2026 GE Vernova was taking steps to reach 30 GW of annual gas turbine output in 2030",
      "unit": "GW/yr",
      "data": [
        [
          "Q3 2026 (annual rate)",
          20
        ],
        [
          "2028",
          24
        ],
        [
          "2030",
          30
        ]
      ],
      "source": {
        "label": "GE Vernova second-quarter 2026 results, July 2026",
        "url": "https://www.gevernova.com/news/press-releases/ge-vernova-reports-second-quarter-2026-financial-results-raises-2026-financial"
      }
    },
    {
      "id": "us-dc-electricity",
      "type": "columns",
      "mark": "2030, projected",
      "range": {"label": "2030, projected", "low": "2030 low case", "high": "2030 high case", "ref": "2030 reference case", "refLabel": "reference case"},
      "title": "US data center electricity use, 2024 and 2030 projection range",
      "finding": "US data centers' projected 2030 use ranges from 521 to 843 TWh",
      "unit": "TWh",
      "data": [
        [
          "2024",
          192
        ],
        [
          "2030 low case",
          521
        ],
        [
          "2030 reference case",
          649
        ],
        [
          "2030 high case",
          843
        ]
      ],
      "source": {
        "label": "Lawrence Berkeley National Laboratory, June 2026",
        "url": "https://www.energy.gov/documents/united-states-data-center-energy-usage-report-2025-update#page=11"
      }
    }
  ]
}
---
# Data Centers and Power

OpenAI and Anthropic, two leading AI labs, rented almost all of the computing power they used, the research group Epoch AI found in April 2026 ([source](https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer)). OpenAI's came mainly from Microsoft, Oracle and CoreWeave, and Anthropic's mainly from Amazon and Google ([source](https://epoch.ai/data/ai-chip-owners)).

## How it works

A data center is a building full of computers, and an AI data center holds racks of AI chips. Five companies owned most of the world's AI computing power at the end of 2025, Epoch AI estimates ([source](https://epoch.ai/data-insights/hyperscalers-control-most-compute)). Four of them rent part of it to other firms ([source](https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer)). One rack, a cabinet taller than a door, can draw 142 kilowatts ([source](https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html)). Every watt of it comes back out as heat, and liquid piped through the rack carries most of that heat away ([source](https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html)). Fans cool the rest, such as the networking and storage devices ([source](https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html)). The newest sites are planned in gigawatts ([source](https://openai.com/index/five-new-stargate-sites/)). One gigawatt is the whole output of a large power station. In advanced economies a new transmission line can take four to eight years to build, the International Energy Agency found ([source](https://www.iea.org/reports/energy-and-ai/executive-summary)).

{{figure:power-in-heat-out}}

Nvidia's GB300 NVL72 rack draws up to 142 kW through eight 33 kW power shelves, the rack's own power supplies ([source](https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html)). Its successor, the Vera Rubin NVL72, needs up to 227 kW and has four 110 kW shelves ([source](https://docs.nvidia.com/reference-architectures/vera-rubin-nvl72-ai-factory/system-hardware)). In a May 2026 datasheet Vertiv, an American maker of data center power equipment, offers a 33 kW power shelf for the GB200 and GB300 NVL72 ([source](https://www.vertiv.com/4a861a/globalassets/shared/vertiv-powerdirect-3000-33kw-nvidia-gb200-gb300-nvl72_datasheet_global_english.pdf)). As of November 2026, Delta Electronics, a Taiwanese maker of power supplies, lists a 33 kW power shelf for the same racks ([source](https://www.deltaww.com/en-GB/landing/Power-and-Cooling-Solutions-for-Data-Center)). Supermicro's datasheet of February 2025 gives the GB200 NVL72, the rack before the GB300, as 2,236 mm tall and 600 mm wide ([source](https://www.supermicro.com/datasheet/datasheet_SuperCluster_GB200_NVL72.pdf)).

Power reaches the rack through a chain of heavy equipment, and each piece has its own lead time, the wait between order and delivery. Between the grid and the rack, a substation steps the high voltage down with transformers. Switchgear, the building's heavy circuit breakers, can cut any part of the site off in a fault. Battery-backed supplies keep the racks running for the seconds it takes backup generators to start. Distribution boards split the feed among the rows of racks.

At the back of each rack, a busbar carries the current down to the server trays ([source](https://docs.nvidia.com/dgx/dgxgb200-user-guide/hardware.html)). It is a solid copper bar, because an ordinary cable would overheat at that current.

Heat leaves in water. Cold plates, metal blocks with coolant running through them, sit on the GPU packages and pass the heat to the building's water loop, which releases it outdoors ([source](https://blogs.nvidia.com/blog/liquid-cooling-ai-factories/)). Nvidia's Rubin racks run coolant at up to 45 °C, warm enough that in many climates the loop can release its heat without turning on chillers, the refrigeration machines that cool water ([source](https://blogs.nvidia.com/blog/liquid-cooling-ai-factories/)). Lenovo also allows supply water of up to 45 °C for its version of the earlier GB300 NVL72 ([source](https://lenovopress.lenovo.com/lp2357-lenovo-nvidia-gb300-nvl72-rack-scale-ai)).

Nvidia is also moving the power that feeds its racks to 800 volts of direct current ([source](https://blogs.nvidia.com/blog/800-vdc-power-architecture-ai-factory/)). Raising the voltage cuts the current needed for the same power, and the heat in copper comes from current. Inside racks such as the GB300 NVL72, power runs at 54 volts, and at that voltage a one-megawatt rack would need up to 200 kg of copper busbar ([source](https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/)).

## Who owns the compute

One firm can build a data center, a second can own the chips inside it, and a third can use the chips' computing time. Abilene, Texas, is the flagship site of OpenAI's Stargate data center program ([source](https://openai.com/index/five-new-stargate-sites/)). The developer Crusoe designed and built the campus ([source](https://www.crusoe.ai/resources/newsroom/crusoe-expands-ai-data-center-campus-in-abilene-to-1-2-gigawatts)). Oracle owns the AI chips there, and OpenAI uses them, Epoch AI found ([source](https://epoch.ai/data/ai-data-centers/directory/openai-stargate-abilene)).

{{figure:who-owns-what}}

The largest owners of AI chips are the hyperscalers, the companies that run data centers on the largest scale ([source](https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer)). Amazon, Google, Meta, Microsoft and Oracle held 71 percent of the world's AI computing power at the end of 2025, Epoch AI estimates ([source](https://epoch.ai/data-insights/hyperscalers-control-most-compute)). The estimate adds up the rated speed of the AI chips each firm had bought in recent years ([source](https://epoch.ai/data-insights/hyperscalers-control-most-compute)). Google held the most, 24.8 percent ([source](https://epoch.ai/data-insights/hyperscalers-control-most-compute)).

All the hyperscalers except Meta are cloud companies, which rent part of their computing power to other firms ([source](https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer)). Meta has no cloud business and uses its chips for its own AI models and for the systems that choose the posts and ads its apps show ([source](https://epoch.ai/data/ai-chip-owners)).

Oracle rents out its AI chips through its cloud. In September 2026 it said it had delivered more than 300,000 GPUs to its AI cloud customers since the end of May ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)). In July 2025 OpenAI agreed with Oracle to develop up to 4.5 GW of further Stargate capacity, a partnership OpenAI said would exceed $300 billion over five years ([source](https://openai.com/index/five-new-stargate-sites/)).

In the three months to August 2026 Oracle booked more than $30 billion of new AI cloud contracts ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)). They raised its remaining performance obligations, revenue under contract that it has yet to earn, to $664 billion ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)). Oracle said most of the rise in those obligations in the six months to May 2026 came from large AI contracts ([source](https://www.oracle.com/news/announcement/q4fy26-earnings-release-2026-06-10/)). In those contracts the customer prepaid for the chips or bought and supplied them itself ([source](https://www.oracle.com/news/announcement/q4fy26-earnings-release-2026-06-10/)). Those terms reduce the capital Oracle must raise to build its AI data centers, the company said ([source](https://www.oracle.com/news/announcement/q4fy26-earnings-release-2026-06-10/)).

Epoch AI judges that neoclouds, smaller and newer cloud companies that generally focus on AI, are probably the most important owners of AI chips after the hyperscalers ([source](https://epoch.ai/data/ai-chip-owners)). SemiAnalysis, a research firm, tracked 323 cloud companies renting out AI chips in September 2026 and counted CoreWeave among the neoclouds ([source](https://newsletter.semianalysis.com/p/clustermax-30-the-industry-standard)). CoreWeave ran 52 data centers with more than 1.7 GW of active power at the end of September 2026 ([source](https://s205.q4cdn.com/133937190/files/content_files/CoreWeave-3Q-2026-Infographic.pdf#page=1)).

CoreWeave's 2025 annual report says it leases all of its data centers ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2025/ar/2025-Annual-Report.pdf#page=59)). It pays for its buildout mostly with debt backed by customer contracts ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2025/ar/2025-Annual-Report.pdf#page=12)). Those contracts usually run one to six years, and customers pay for all the capacity even if they use less, often paying part in advance ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2025/ar/2025-Annual-Report.pdf#page=107)).

Two hyperscalers, Microsoft and Meta, rent from neoclouds too. Microsoft supplied about 67 percent of CoreWeave's revenue in 2025 ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2025/ar/2025-Annual-Report.pdf#page=26)). Microsoft buys some computing power from neoclouds and rents it out again to its own customers, Epoch AI found ([source](https://epoch.ai/data/ai-chip-owners)). Nebius, a neocloud headquartered in Amsterdam, agreed in March 2026 to supply Meta with capacity worth up to about $27 billion over five years ([source](https://nebius.com/newsroom/nebius-signs-new-ai-infrastructure-agreement-with-meta)).

AI labs sign large contracts for computing power. In October 2025 OpenAI contracted to buy a further $250 billion of cloud services from Microsoft's Azure ([source](https://openai.com/index/next-chapter-of-microsoft-openai-partnership/)). When it announced Stargate in January 2025, OpenAI committed to securing 10 GW of AI infrastructure in the United States by 2029 ([source](https://openai.com/index/building-the-compute-infrastructure-for-the-intelligence-age/)). In April 2026 it said it had already passed that goal ([source](https://openai.com/index/building-the-compute-infrastructure-for-the-intelligence-age/)). Epoch AI projects that the planned power capacity of the program's seven US sites alone will exceed 9 GW by 2029 ([source](https://epoch.ai/publications/openai-stargate-where-the-us-sites-stand)).

Until February 2026 xAI was the only major stand-alone AI lab that owned most of the computing power it used, Epoch AI found ([source](https://epoch.ai/data/ai-chip-owners)). That month SpaceX bought it ([source](https://x.ai/news/xai-joins-spacex)). In May 2026 Anthropic agreed to use all of the computing capacity of SpaceX's Colossus 1, a data center in Memphis, Tennessee ([source](https://epoch.ai/data/ai-data-centers/directory/colossus-1)). The site held over 220,000 Nvidia GPUs, Anthropic said ([source](https://www.anthropic.com/news/higher-limits-spacex)).

Firms in the Gulf and in China are building too. In May 2025 Abu Dhabi's media office said that G42, an Emirati AI company, would build a 1 GW cluster there called Stargate UAE, which OpenAI and Oracle would operate ([source](https://www.mediaoffice.abudhabi/en/technology/global-tech-alliance-launches-stargate-uae/)). Alibaba said in February 2025 that it would invest at least RMB 380 billion ($53 billion) in cloud computing and AI infrastructure over three years ([source](https://www.alibabagroup.com/en-US/document-1830678592242057216)). Chinese companies together owned just over 5 percent of the world's AI computing power at the end of 2025, by Epoch AI's estimate, which leaves out chips smuggled past US export controls ([source](https://epoch.ai/latest/introducing-the-ai-chip-owners-explorer)).

The hyperscalers pay for their chips and buildings through capital spending. Amazon said the year-on-year rise in its spending on property and equipment over the twelve months to September 2026 mainly reflects its investment in artificial intelligence ([source](https://s2.q4cdn.com/299287126/files/doc_earnings/2026/q3/earnings-result/AMZN-Q3-2026-Earnings-Release.pdf#page=1)). Microsoft said roughly three quarters of its capital spending in the three months to September 2026 went on short-lived assets, mainly CPUs and GPUs ([source](https://www.microsoft.com/en-us/investor/events/fy-2027/earnings-fy-2027-q1)).

{{figure:hyperscaler-capex}}

## Variants and trade-offs

### Cooling

- **Air.** Heat exchangers in the rack door work when density, the power each rack draws, is moderate, but Nvidia's GB300 NVL72 rack is liquid cooled ([source](https://docs.nvidia.com/enterprise-reference-architectures/nvl72-ai-factory/latest/components.html)).
- **Direct-to-chip liquid.** Nvidia's Rubin platform is 100 percent liquid cooled, and Nvidia says every cloud provider and data center operator building for it is moving to liquid ([source](https://blogs.nvidia.com/blog/liquid-cooling-ai-factories/)).
- **Immersion.** The servers sit in a bath of fluid, which makes them hard to service.

Motivair, Schneider Electric's cooling division, follows Nvidia's product roadmap and has worked with Nvidia for nearly a decade ([source](https://blogs.nvidia.com/blog/liquid-cooling-ai-factories/)).

### Rack power

Nvidia said in May 2025 that its 800-volt DC architecture would serve racks from 100 kW to more than a megawatt, starting in 2027 ([source](https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/)). The 54-volt distribution inside racks begins to hit physical limits once they exceed 200 kW, it said then ([source](https://developer.nvidia.com/blog/nvidia-800-v-hvdc-architecture-will-power-the-next-generation-of-ai-factories/)). In August 2026 Nvidia said that a power rack for existing data centers, which feeds 800 volts to the computing racks in its row, would arrive in the second half of 2026 ([source](https://blogs.nvidia.com/blog/800-vdc-power-architecture-ai-factory/)). It expected an 800-volt power center for whole rows of racks, supporting up to 2 MW a row, to be available in 2027 ([source](https://blogs.nvidia.com/blog/800-vdc-power-architecture-ai-factory/)).

Nvidia's Vera Rubin NVL72 rack needs up to 227 kW ([source](https://docs.nvidia.com/reference-architectures/vera-rubin-nvl72-ai-factory/system-hardware)). It still distributes power at 54 volts, through a liquid-cooled busbar ([source](https://docs.nvidia.com/dgx/dgxvr-user-guide/hardware.html)). The rack design also adds energy storage to keep power steady ([source](https://blogs.nvidia.com/blog/gigawatt-ai-factories-ocp-vera-rubin)).

In October 2025 Nvidia named nine data center power system providers for its 800-volt designs for gigawatt-scale data centers, among them ABB, Eaton, Hitachi Energy, Mitsubishi Electric, Schneider Electric, Siemens and Vertiv ([source](https://blogs.nvidia.com/blog/gigawatt-ai-factories-ocp-vera-rubin)). By August 2026 more than 80 companies were building products to the 800-volt specification Nvidia is developing with Google and Microsoft, it said ([source](https://blogs.nvidia.com/blog/800-vdc-power-architecture-ai-factory/)).

### Where the electrons come from

- **Grid interconnection.** The slow path in the United States, where the queues to connect are long ([source](https://epoch.ai/publications/openai-stargate-where-the-us-sites-stand)).
- **Behind-the-meter gas**, generation on the site itself. The fast path, which at least three of OpenAI's seven US Stargate sites will use to avoid grid queues ([source](https://epoch.ai/publications/openai-stargate-where-the-us-sites-stand)).
- **Nuclear.** Existing plants already sell power to data centers ([source](https://www.sec.gov/Archives/edgar/data/1622536/000162828025030559/a20250611pressreleasebusin.htm)). Talen Energy supplies Amazon's data centers in Pennsylvania with power from its Susquehanna nuclear plant, under a June 2025 contract expected to reach 1,920 MW no later than 2032 ([source](https://www.sec.gov/Archives/edgar/data/1622536/000162828025030559/a20250611pressreleasebusin.htm)). Constellation signed a power purchase agreement with Microsoft to restart Three Mile Island Unit 1 as the 835 MW Crane Clean Energy Center ([source](https://www.constellationenergy.com/news/2025/constellation-ahead-of-schedule-for-launch-of-crane-clean-energy-center.html)). In August 2026 Constellation said it expects to restart the plant in 2027 ([source](https://www.constellationenergy.com/news/2026/08/constellation-reports-second-quarter-2026-results.html)).

## Capacity and demand

US data center electricity use is projected to rise steeply by 2030. US data centers used 192 TWh in 2024, 4.7 percent of national electricity, according to a June 2026 estimate by Lawrence Berkeley National Laboratory that leaves out cryptocurrency mining ([source](https://www.energy.gov/documents/united-states-data-center-energy-usage-report-2025-update#page=10)). The lab's reference case, its main scenario, projects 464 TWh in 2028 and 649 TWh in 2030, which would be 11.8 percent of forecast US electricity use ([source](https://www.energy.gov/documents/united-states-data-center-energy-usage-report-2025-update#page=10)). Its scenarios for 2030 range from 521 to 843 TWh, or 9.5 percent to 15.3 percent ([source](https://www.energy.gov/documents/united-states-data-center-energy-usage-report-2025-update#page=11)).

The US Energy Information Administration expects electricity demand to keep rising, but its September 2026 outlook cut the 2027 electricity sales forecast for the region that includes Texas by 4.7 percent from August ([source](https://www.eia.gov/outlooks/steo/archives/sep26.pdf#page=4)).

{{figure:us-dc-electricity}}

By the International Energy Agency's estimate, China accounted for 25 percent of the world's data center electricity use in 2024, second to the United States at 45 percent ([source](https://www.iea.org/reports/energy-and-ai/executive-summary)). Data centers made up around 3 percent of the growth in China's electricity demand from 2022 to 2024, the agency found ([source](https://www.iea.org/reports/electricity-2025/executive-summary)).

Worldwide investment in data centers reached $565 billion in 2025, the International Energy Agency said in November 2026 ([source](https://www.iea.org/files/c214ef29-fde5-4f8b-889a-4f64ea4bd5e6/WorldEnergyOutlook2026.pdf#page=82)). SemiAnalysis forecast in October 2026 that 50 GW of data center capacity would be added in 2027 ([source](https://newsletter.semianalysis.com/p/datacenters-2027-the-year-of-acceleration)). It said that was about as much as the world's data center market had built in total through 2024 ([source](https://newsletter.semianalysis.com/p/datacenters-2027-the-year-of-acceleration)). Just 40 campuses in an advanced stage of construction held more than 24 GW, most of it to be delivered in 2027, it found ([source](https://newsletter.semianalysis.com/p/datacenters-2027-the-year-of-acceleration)).

## The narrowest step

Strained electricity grids can delay data center projects. In April 2025 the International Energy Agency estimated that around 20 percent of planned data center projects could be at risk of delay unless that strain is addressed ([source](https://www.iea.org/reports/energy-and-ai/executive-summary)). The agency also found that a new transmission line can take four to eight years to build in advanced economies ([source](https://www.iea.org/reports/energy-and-ai/executive-summary)).

On the Texas grid, big power users have asked for far more electricity than is connected and running. ERCOT, the grid operator for most of Texas, was tracking about 474 GW of large loads seeking a connection in June 2026, roughly 90 percent of it data centers ([source](https://www.ercot.com/files/docs/2026/07/29/ERCOT-Senate-July-29-Panel-1-Assessing-The-Grid.pdf#page=6)). In its operational overview for October 2026, ERCOT counted 9,456 MW of large loads approved to energize, that is, cleared to switch on ([source](https://www.ercot.com/files/docs/2026/11/17/ERCOT-Monthly-Operational-Overview-October-2026.pdf#page=9)). Judging by peak monthly use in October, it believed only 5,115 MW of it was operating ([source](https://www.ercot.com/files/docs/2026/11/17/ERCOT-Monthly-Operational-Overview-October-2026.pdf#page=9)).

By September 2026 Texas had paused new connections for large data centers while it audited them. On 3 August 2026 Texas Governor Greg Abbott ordered the state's Public Utility Commission and ERCOT to audit every data center waiting to connect to the grid before any data center project moves forward ([source](https://gov.texas.gov/news/post/governor-abbott-directs-comprehensive-data-center-audit)). ERCOT then paused approvals to energize data centers and crypto mining sites of 75 MW or more until the audit and a review of their impact on local communities are complete ([source](https://www.ercot.com/files/docs/2026/09/11/14-Batch-Zero-Update.pdf)).

Data center projects also wait on power equipment from makers such as GE Vernova. GE Vernova builds large gas turbines, and its 2025 annual report names Omterra (formerly Siemens Energy) and Mitsubishi Power among the key competitors of its power generation business ([source](https://www.gevernova.com/sites/default/files/gevernova_2025_form10-k.pdf#page=5)). Its electrification business makes power transformers and switchgear, and the report names Hitachi Energy, Omterra, Schneider Electric and ABB among that business's key competitors ([source](https://www.gevernova.com/sites/default/files/gevernova_2025_form10-k.pdf#page=5)).

- **Gas turbines.** GE Vernova's gas equipment backlog and reserved factory slots grew from 116 GW to 122 GW in the third quarter of 2026 ([source](https://www.gevernova.com/news/ge-vernova-reports-strong-third-quarter-2026-financial-performance)). In July 2026 it expected yearly gas turbine output of 20 GW in the third quarter of 2026 and 24 GW in 2028, and it was taking steps to reach 30 GW in 2030 ([source](https://www.gevernova.com/news/press-releases/ge-vernova-reports-second-quarter-2026-financial-results-raises-2026-financial)). It shipped 5 GW of gas equipment in the third quarter of 2026 ([source](https://www.gevernova.com/sites/default/files/gev_webcast_pressrelease_10282026.pdf)). {{checked:2026-11-28}}
- **Grid equipment for data centers.** In the first half of 2026, data center orders for GE Vernova's electrification business passed $5 billion, more than double that business's data center orders for all of 2025 ([source](https://www.gevernova.com/news/press-releases/ge-vernova-reports-second-quarter-2026-financial-results-raises-2026-financial)).

{{figure:turbine-output}}

Large power transformers can take years to arrive. In the United States in 2024, lead times of 36 months were commonly quoted and the longest reached 60 months ([source](https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%20signed%20by%20Secretary%20Granholm%20on%207-10-24.pdf#page=8)). Before the pandemic, a large transformer could be ordered with a lead time of under a year ([source](https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%20signed%20by%20Secretary%20Granholm%20on%207-10-24.pdf#page=18)). In an industry survey published in 2025, the International Energy Agency found that large power transformers took up to four years to secure worldwide ([source](https://www.iea.org/reports/building-the-future-transmission-grid/executive-summary)). It also found that their average lead times had almost doubled since 2021 ([source](https://www.iea.org/reports/building-the-future-transmission-grid/executive-summary)).

Most large power transformers used in the United States are imported. By a US Commerce Department estimate, 82 percent of the units put into US service in 2019 were imported ([source](https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%20signed%20by%20Secretary%20Granholm%20on%207-10-24.pdf#page=20)). A transformer's size is given as a power rating in megavolt-amperes (MVA), a measure of how much power it can handle ([source](https://www.energy.gov/sites/default/files/2024-10/EXEC-2022-001242%20-%20Large%20Power%20Transformer%20Resilience%20Report%20signed%20by%20Secretary%20Granholm%20on%207-10-24.pdf#page=8)). Measured by capacity, US factories supplied 29.2 percent of the transformers rated 60 MVA and above bought in the US in 2023, and imports supplied the rest ([source](https://www.usitc.gov/publications/701_731/pub5531.pdf#page=90)).

## Takeaways

The research group Epoch AI judges that neoclouds, smaller and newer cloud companies that generally focus on AI, are probably the most important owners of AI chips after the hyperscalers ([source](https://epoch.ai/data/ai-chip-owners)). Cloud companies also rent from one another, and Microsoft supplied about 67 percent of the revenue of the cloud company CoreWeave in 2025 ([source](https://s205.q4cdn.com/133937190/files/doc_financials/2025/ar/2025-Annual-Report.pdf#page=26)). Oracle booked more than $30 billion of new AI cloud contracts in the three months to August 2026, which raised the revenue under contract that it had yet to earn to $664 billion ([source](https://www.oracle.com/news/announcement/q1fy27-earnings-release-2026-09-10/)).

ERCOT, the grid operator for most of Texas, was tracking about 474 GW of demand from big power users seeking a grid connection in June 2026, roughly 90 percent of it from data centers ([source](https://www.ercot.com/files/docs/2026/07/29/ERCOT-Senate-July-29-Panel-1-Assessing-The-Grid.pdf#page=6)). In September 2026 ERCOT said it had paused approvals to energize data centers of 75 MW or more until a state audit and a review of their impact on local communities are complete ([source](https://www.ercot.com/files/docs/2026/09/11/14-Batch-Zero-Update.pdf)). The gas turbine maker GE Vernova held 122 GW of gas equipment backlog and reserved factory slots at the end of September 2026 ([source](https://www.gevernova.com/news/ge-vernova-reports-strong-third-quarter-2026-financial-performance)). In July 2026 it planned output of 20 GW a year from the third quarter of 2026 ([source](https://www.gevernova.com/news/press-releases/ge-vernova-reports-second-quarter-2026-financial-results-raises-2026-financial)). It shipped 5 GW of gas equipment in that quarter ([source](https://www.gevernova.com/sites/default/files/gev_webcast_pressrelease_10282026.pdf)). {{checked:2026-11-28}}
