/* chips6: every sentence the page says about a pair, and the list of sources. No drawing here, so the same file runs in the
   page, in the build that writes the first screen into the HTML, and in the script that reads all 703 pairs both ways round.
   Written pairs come from ANSWERS-AI-CHIPS-v2.md. A pair with no written sentence is built from published figures alone, in
   v2's words, and always names the measure. [[key]] is a source mark. */
(function (root) {
  'use strict';
  var make = function (CHIPS) {
    var W = {}, by = {}, slug = {};
    CHIPS.forEach(function (c) { by[c.id] = c; slug[c.slug] = c; });
    W.chips = CHIPS; W.byId = function (id) { return by[id]; }; W.bySlug = function (s) { return slug[s] || null; };
    var nf = W.nf = function (v) { var p = String(v).split('.'); return p[0].replace(/\B(?=(\d{3})+(?!\d))/g, ',') + (p[1] ? '.' + p[1] : ''); };
    var cap = W.cap = function (t) { return t.charAt(0).toUpperCase() + t.slice(1); };
    var nm = W.nm = function (c) { return (c.the ? 'the ' : '') + c.s; }, ps = W.ps = function (c) { return nm(c) + '’s'; };
    W.join = function (l) { return l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' and ' + l[l.length - 1]; };
    W.address = function (a, b) { return a.slug + '-and-' + b.slug; };
    W.question = function (a, b) { return 'Is ' + a.mk + ' ' + a.q + ' as good as ' + (a.mk === b.mk ? (b.the ? 'the ' : '') : b.mk + ' ') + b.q + '?'; };
    W.DATE = '21 December 2026';
    W.first = function (c) { return c.short; };

    /* ================= the sources, numbered in the order the page first needs them. n: what a careful reader asks next ================= */
    var RD = 'read 21 December 2026', TR = 'https://results.mlcommons.org/training', IX = 'https://inferencex.semianalysis.com/', GH = 'https://github.com/mlcommons/inference_results_';
    W.SRC = [
      { k: 'ds', p: 'DeepSeek', t: 'post in Chinese', d: '1 December 2026', u: 'https://mp.weixin.qq.com/s/8Y1J1SYx3F6qTCtIlD3pWg', n: 'Live service of its V4.1 Flash model, 16:00 to 18:00 Beijing time. The figures are for the chips that write answers. Other chips read the prompts, which averaged 98,440 tokens. DeepSeek does not say how many chips it used.' },
      { k: 'dslab', p: 'DeepSeek', t: 'DeepInfer, charts of V4.1 Flash on both chips', d: '28 November 2026', u: 'https://github.com/deepseek-ai/DeepInfer/blob/main/doc/images/decode_pareto_ascend.png', n: 'Read from two charts, so the figures are approximate. They are for 8 and 256 requests a chip, on 64 of each chip, with the same settings.' },
      { k: 'dssoft', p: 'DeepSeek', t: 'DeepInfer, read-me file', d: RD, u: 'https://github.com/deepseek-ai/DeepInfer', n: 'DeepSeek’s own software. It runs on Huawei’s Ascend 950 and on Nvidia’s SM100.' },
      { k: 'dsnotes', p: 'DeepSeek', t: 'DeepSeek V4.1 Flash Inference Deployment Q&A', d: '10 December 2026', u: 'https://github.com/deepseek-ai/DeepInfer/blob/main/doc/inference_deployment_qa.md', n: 'What one chip’s work is worth in an hour, at DeepSeek’s off-peak prices for its users: $47.50 for the unnamed chip in the post, and $47.50 for “SM100” in these notes. SM100 is Nvidia’s code for the B200 and its rack version, the GB200.' },
      { k: 'epoch', p: 'Epoch AI', t: 'Will Huawei catch up to Nvidia by 2030?', d: '24 September 2026', u: 'https://epoch.ai/publications/huaweis-roadmap-to-2031' },
      { k: 'train', p: 'Epoch AI', t: 'What did US export controls mean for China’s AI capabilities?', d: '6 December 2024', u: 'https://epoch.ai/gradient-updates/us-export-controls-china-ai' },
      { k: 'cts', p: 'Center for Technology & Statecraft', t: 'A US-China Net Assessment in AI Compute', d: '3 December 2026', u: 'https://techstatecraft.org/compute/' },
      { k: 'mi300', p: 'SemiAnalysis', t: 'InferenceX, H100 and MI300X on Llama 3.3 70B', d: '29 October 2025', u: IX + 'compare/llama-3-3-70b-h100-vs-mi300x', n: 'At 38 tokens a second for each user, each H100 handled 1,848 and each MI300X 1,787. At 78, 877 and 688. Same software on both. The count includes tokens read.' },
      { k: 'skip', p: 'Nvidia', t: 'NVIDIA H100 GPU, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/h100/', n: 'Its table carries the note “With sparsity.”' },
      { k: 'dgx', p: 'Nvidia', t: 'DGX B200, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/dgx-b200/', n: 'The B200 as sold in servers of eight. In racks the same chip is rated at 2,500, with 186 GB.' },
      { k: 'hwwp', p: 'Huawei', t: 'Ascend 950 NPU architecture white paper, in Chinese', d: 'November 2026', u: 'https://public-download.obs.cn-east-2.myhuaweicloud.com/ascend/%E6%98%87%E8%85%BE950%20NPU%E6%9E%B6%E6%9E%84%E7%99%BD%E7%9A%AE%E4%B9%A6.pdf', n: 'It adds up matrix units and vector units. The matrix units alone come to 432 of the 950DT’s 486 TFLOPS in FP16, and 865 of its 919 in FP8.' },
      { k: 'gb300', p: 'Nvidia', t: 'HGX Platform, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/hgx/', n: 'The eight-chip B300 board is rated at 13,500 TFLOPS a chip in FP4, against 15,000 in the rack.' },
      { k: 'vr', p: 'Nvidia', t: 'Vera Rubin NVL72, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/vera-rubin-nvl72/', n: 'Nvidia first gave Rubin 22 TB/s, in January 2026, and lowered it to 19.2 for the rack that ships.' },
      { k: 'hwdb', p: 'Epoch AI', t: 'Data on Machine Learning Hardware', d: RD, u: 'https://epoch.ai/data/machine-learning-hardware', n: 'Nvidia publishes no figures for the H20.' },
      { k: 'read', p: 'Nvidia', t: 'Mastering LLM Techniques: Inference Optimization', d: '17 November 2023', u: 'https://developer.nvidia.com/blog/mastering-llm-techniques-inference-optimization/' },
      { k: 'rack', p: 'SemiAnalysis', t: 'InferenceX, GB200 NVL72 on Kimi K2.5', d: '23 April 2026', u: IX + 'blog/gb200-nvl72-kimi-k2-5-vllm-wide-ep-3x-vs-b200', n: 'The count includes tokens read. The rack used separate chips for reading and writing, and the servers did not.' },
      { k: 'soft', p: 'MLCommons', t: 'MLPerf Inference v5.1 and v6.1 results', d: 'September 2025 and September 2026', u: GH + 'v6.1', n: 'Nvidia’s GB300 rack of 72 chips on the DeepSeek-R1 model, both times.' },
      { k: 'w700', p: 'Nvidia', t: 'NVIDIA H100 GPU, specifications', d: RD, u: 'https://www.nvidia.com/en-us/data-center/h100/' },
      { k: 'w2300', p: 'MLCommons', t: 'MLPerf Inference v6.1 results, Nvidia’s Vera Rubin entry', d: 'September 2026', u: 'https://raw.githubusercontent.com/mlcommons/inference_results_v6.1/main/summary.json' },
      { k: 'train61', p: 'MLCommons', t: 'MLPerf Training v6.1 results, entries 6.1-0045, 6.1-0030 and 6.1-0116', d: '16 November 2026', u: TR, n: 'The model is DeepSeek-V3. The test starts from a part-trained model and stops at a target quality.' },
      { k: 'since', p: 'MLCommons', t: 'MLPerf Training results explorer', d: RD, u: TR, n: 'The last Huawei entries are in round v1.0, June 2021.' },
      { k: 'sa', p: 'SemiAnalysis', t: 'The Huawei-DeepSeek Symbiosis', d: '21 October 2026', u: 'https://newsletter.semianalysis.com/p/huawei-deepseek', n: 'It counts the years from Nvidia’s A100 of 2020. The timed figures are medians over 1,055 matrix shapes, on the lower grade of the 950PR.' },
      { k: 'mi455', p: 'AMD', t: 'Instinct MI455X, data sheet', d: RD, u: 'https://www.amd.com/content/dam/amd/en/documents/products/accelerators/instinct/amd-instinct-mi455x_brochure.pdf' },
      { k: 'amd61', p: 'MLCommons', t: 'MLPerf Inference v6.1 results', d: '16 September 2026', u: GH + 'v6.1', n: 'AMD entered the MI355X and the cloud company CoreWeave the B200. Both ran in FP4, each on its own software.' },
      { k: 'ixi', p: 'SemiAnalysis', t: 'InferenceX, comparison pages', d: RD, u: IX + 'compare', n: 'SemiAnalysis publishes its own runs and results that makers and their partners submit. Each chip stands with its best results, so they compare chip and software together. Tokens read are counted with tokens written.' },
      { k: 'ixnews', p: 'SemiAnalysis', t: 'InferenceX, news', d: RD, u: IX + 'news', n: 'Amazon submitted Trainium3’s results on 25 November and 4 December 2026. Google submitted results for the TPU v7 on 13 October, and with the company Inferact on 17 October.' },
      { k: 'jal', p: 'SemiAnalysis', t: 'OpenAI Jalapeño: Better Than Nvidia Blackwell', d: '25 August 2026', u: 'https://newsletter.semianalysis.com/p/openai-jalapeno-better-than-nvidia', n: '“All numbers are provided to us by OpenAI,” SemiAnalysis wrote. It checked these runs in OpenAI’s lab. The chips were engineering samples.' },
      { k: 'tpuk', p: 'SemiAnalysis', t: 'TPU Strikes the King', d: '5 November 2026', u: 'https://newsletter.semianalysis.com/p/tpu-strikes-the-king', n: 'Of Nvidia’s newest chip it says, “Rubin’s results remain preview submissions.” SemiAnalysis was waiting for access to repeat them.' },
      { k: 'fr', p: 'Federal Register', t: 'Revision to License Review Policy for Advanced Computing Commodities', d: '15 January 2026', u: 'https://www.govinfo.gov/content/pkg/FR-2026-01-15/pdf/2026-00789.pdf' },
      { k: 'ecfr', p: 'eCFR', t: '15 CFR 742.6(b)(10)', d: RD, u: 'https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-742/section-742.6', n: 'The rule calls it a “presumption of denial.”' },
      { k: 'h20a', p: 'Nvidia', t: 'Form 8-K on the H20', d: '15 April 2025', u: 'https://www.sec.gov/Archives/edgar/data/1045810/000104581025000082/nvda-20250409.htm' },
      { k: 'h20b', p: 'Nvidia', t: 'Form 10-K for the year ended 25 January 2026', d: '', u: 'https://www.sec.gov/Archives/edgar/data/1045810/000104581026000021/nvda-20260125.htm' },
      { k: 'oct', p: 'Federal Register', t: 'the chip rule of 17 October 2023', d: '25 October 2023', u: 'https://www.govinfo.gov/content/pkg/FR-2023-10-25/pdf/2023-23055.pdf' },
      { k: 'ent', p: 'Federal Register', t: 'Addition of Entities to the Entity List, Huawei', d: '21 May 2019', u: 'https://www.govinfo.gov/content/pkg/FR-2019-05-21/html/2019-10616.htm' },
      { k: 'fdpr', p: 'Federal Register', t: 'Addition of Huawei Non-U.S. Affiliates to the Entity List', d: '20 August 2020', u: 'https://www.govinfo.gov/content/pkg/FR-2020-08-20/html/2020-18213.htm', n: 'It covers products made abroad in plants that use certain US equipment or technology, when Huawei is a party to the deal. The first step was the rule of 19 May 2020.' },
      { k: 'cond', p: 'eCFR', t: '15 CFR part 748, supplement no. 2, paragraph (dd)', d: RD, u: 'https://www.ecfr.gov/current/title-15/subtitle-B/chapter-VII/subchapter-C/part-748' },
      { k: 'q3', p: 'Nvidia', t: 'earnings call for the quarter ended 25 October 2026, transcript', d: '17 November 2026', u: 'https://s201.q4cdn.com/141608511/files/content_files/NVDA-3Q27-Earnings-Transcript.pdf' },
      { k: 'prc', p: 'Nvidia', t: 'Form 10-Q for the quarter ended 25 October 2026', d: '9 December 2026', u: 'https://s201.q4cdn.com/141608511/files/content_files/5ee35d28-005e-4c9f-81b8-f84d23cec374.pdf#page=31' },
      { k: 'bill', p: 'US Congress', t: 'S. 6088, and House roll call 382', d: '21 December 2026', u: 'https://www.govinfo.gov/content/pkg/BILLS-119s6088enr/html/BILLS-119s6088enr.htm' },
      { k: 'l2', p: 'MLCommons', t: 'MLPerf Inference v5.0 results, entries 5.0-0057, 5.0-0060 and 5.0-0001', d: '2 April 2025', u: GH + 'v5.0', n: 'Nvidia entered the H100 and H200, with the same software on both, in FP8. AMD entered the MI325X.' },
      { k: 'l33', p: 'SemiAnalysis', t: 'InferenceX, B200 and H200 on Llama 3.3 70B', d: '29 October 2025', u: IX + 'compare/llama-3-3-70b-b200-vs-h200', n: 'Both ran in FP8 on the same Nvidia software. The B200 handled 101, 106 and 104 percent more at 45, 76 and 108 tokens a second for each user. The count includes tokens read, with prompts eight times as long as answers.' },
      { k: 'hwp', p: 'Huawei and SiliconFlow', t: 'Serving Large Language Models on Huawei CloudMatrix384, table 3', d: '19 June 2025', u: 'https://arxiv.org/abs/2506.12708' },
      { k: 'cfr', p: 'Council on Foreign Relations', t: 'China’s AI Chip Deficit, where the claim is repeated', d: '15 December 2025', u: 'https://www.cfr.org/article/chinas-ai-chip-deficit-why-huawei-cant-catch-nvidia-and-us-export-controls-should-remain' },
      { k: 'fab', p: 'Nvidia', t: 'Fabric Manager User Guide', d: '7 October 2026', u: 'https://docs.nvidia.com/datacenter/tesla/fabric-manager-user-guide/index.html', n: 'Eight links on each H800, two to each of four switches.' },
      { k: 'hop', p: 'Nvidia', t: 'NVIDIA Hopper Architecture In-Depth', d: '22 March 2022', u: 'https://developer.nvidia.com/blog/nvidia-hopper-architecture-in-depth/', n: '18 links on each H100, each carrying 25 GB/s in each direction.' },
      { k: 'dsv3', p: 'DeepSeek', t: 'Insights into DeepSeek-V3', d: 'May 2025', u: 'https://arxiv.org/abs/2505.09343', n: 'It gives the H800’s NVLink bandwidth as cut from 900 GB/s to 400.' },
      { k: 'bert', p: 'MLCommons', t: 'MLPerf Training v2.1 results, entries 2.1-2062 and 2.1-2091', d: '9 November 2022', u: TR }, { k: 'ft41', p: 'MLCommons', t: 'MLPerf Training v4.1 results, entries 4.1-0050, 4.1-0047 and 4.1-0080', d: '13 November 2024', u: TR },
      { k: 'ft61', p: 'MLCommons', t: 'MLPerf Training v6.1 results, fine-tuning Llama 2 70B', d: '16 November 2026', u: TR }, { k: 't8192', p: 'MLCommons', t: 'MLPerf Training v6.1 results, entries 6.1-0026 and 6.1-0028', d: '16 November 2026', u: TR },
      { k: 'lab', p: 'Pengcheng Laboratory', t: 'Ascend to Science', d: '22 July 2026', u: 'https://arxiv.org/abs/2607.20120' },
      { k: 'a100', p: 'SemiAnalysis', t: 'InferenceX, A100 and H100 on DeepSeek V4.1 Flash', d: '16 December 2026', u: IX + 'compare/deepseek-v41-flash-a100-vs-h100' }, { k: 'csis', p: 'CSIS', t: 'Where the Chips Fall', d: '', u: 'https://www.csis.org/analysis/where-chips-fall-us-export-controls-under-biden-administration-2022-2024' },
      { k: 'llama', p: 'Meta', t: 'The Llama 3 Herd of Models, table 2 and section 6.1', d: '31 July 2024', u: 'https://arxiv.org/pdf/2407.21783', n: 'GPQA scores of the finished models. The three were trained by the same procedure.' },
      { k: 'scal', p: 'Epoch AI and Google DeepMind', t: 'A Rosetta Stone for AI Benchmarks', d: '28 November 2025', u: 'https://arxiv.org/pdf/2512.00193' }
    ];
    var SK = {}; W.SRC.forEach(function (s, i) { s.i = i + 1; SK[s.k] = s; }); W.src = function (k) { if (!SK[k]) throw new Error('no source ' + k); return SK[k]; };
    W.plain = function (t) { return t.replace(/\[\[\w+\]\]|@@/g, ''); };

    /* ---- a ratio in plain words. The same number gets the same words for every maker ---- */
    var PARTS = [[0.775, 0.825, 'about four fifths'], [0.735, 0.765, 'about three quarters'], [0.64, 0.69, 'about two thirds'], [0.475, 0.525, 'about half'], [0.435, 0.475, 'a little under half'], [0.32, 0.35, 'about a third'], [0.24, 0.265, 'about a quarter'], [0.19, 0.21, 'about a fifth'], [0.095, 0.105, 'about a tenth']];
    var INT = ['', '', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];
    W.ratio = function (x, y) {
      var r = x / y, i, n;
      if (x === y) return { k: 'same' };
      if (r > 0.97 && r < 1.031) return { k: 'almost' };
      if (r > 0.935 && r < 1.07) return { k: 'similar' };
      if (r >= 0.83 && r <= 0.935) return { k: 'less' };
      if (r >= 1.07 && r <= 1.205) return { k: 'more' };
      if (r < 1) {
        if (r === 0.5) return { k: 'frac', t: 'half' };
        for (i = 0; i < PARTS.length; i++) if (r >= PARTS[i][0] && r <= PARTS[i][1]) return { k: 'frac', t: PARTS[i][2] };
        return { k: 'frac', t: r < 0.01 ? 'under 1 percent' : 'about ' + Math.round(r * 100) + ' percent' };
      }
      if (r === 2) return { k: 'times', t: 'twice' };
      if (r > 1.94 && r <= 2.06) return { k: 'times', t: 'about twice' };
      if (r > 2.06 && r <= 2.3) return { k: 'times', t: 'a little over twice' };
      if (r > 2.44 && r < 2.56) return { k: 'times', t: 'about two and a half times' };
      n = Math.round(r); if (n > 2 && n < 10) { if (r > n - 0.16 && r < n - 0.05) return { k: 'times', t: 'nearly ' + INT[n] + ' times' }; if (Math.abs(r - n) <= 0.05) return { k: 'times', t: 'about ' + INT[n] + ' times' }; }
      return { k: 'times', t: 'about ' + (r >= 9.95 ? n : String(Math.round(r * 10) / 10)) + ' times' };
    };
    // "about a fifth of the B200’s FP8 TFLOPS"
    var phrase = function (x, y, own, noun, less, more, than) {
      var q = W.ratio(x, y);
      if (q.k === 'same') return 'the same ' + noun + (than ? ' as ' + than : '');
      if (q.k === 'almost') return 'almost the same ' + noun + (than ? ' as ' + than : '');
      if (q.k === 'similar') return 'similar ' + noun + (than ? ' to ' + own : '');
      if (q.k === 'less') return less + (than ? ' than ' + than : '');
      if (q.k === 'more') return more + (than ? ' than ' + than : '');
      return q.t + (q.k === 'frac' && !/half$/.test(q.t) ? ' of ' : ' ') + own + ' ' + noun;
    };
    var PREC = [['f8', 'FP8'], ['f16', 'FP16'], ['f4', 'FP4']];
    // the 16-bit format both figures are in. A figure given for FP16 and BF16 alike stands beside either (data.js)
    var bits16 = function (a, b) { return a.n16 && b.n16 && a.n16 !== b.n16 ? '16-bit' : a.n16 || b.n16 || 'FP16'; };
    W.prec = function (a, b) { for (var i = 0; i < 3; i++) if (a[PREC[i][0]] != null && b[PREC[i][0]] != null) return { key: PREC[i][0], word: PREC[i][0] === 'f16' ? bits16(a, b) : PREC[i][1], a: a[PREC[i][0]], b: b[PREC[i][0]] }; return null; };
    W.arith = function (a, b) {
      var p = W.prec(a, b); if (!p) return null;
      return phrase(p.a, p.b, ps(b), p.word + ' TFLOPS', 'fewer ' + p.word + ' TFLOPS', 'more ' + p.word + ' TFLOPS', nm(b));
    };
    W.memory = function (a, b, full) {
      if (a.onchip || b.onchip || a.bw == null || b.bw == null) return null;
      return phrase(a.bw, b.bw, full ? ps(b) : 'its', 'memory bandwidth', 'less memory bandwidth', 'more memory bandwidth', full ? nm(b) : '');
    };
    /* ---- why a figure cannot be set beside the other ---- */
    var noFig = function (c) { return c.f16 == null && c.f8 == null && c.f4 == null; }, only4 = function (c) { return c.f4 != null && c.f16 == null && c.f8 == null; };
    var bare = function (c) { return noFig(c) && !c.onchip && c.bw == null; };
    var z0 = function (c) { return c.id === 'cerebras-wse3-turbo' ? 'Cerebras gives ' + ps(c) + ' FLOPS only with sparsity' : c.maker + ' publishes no FLOPS figure for ' + nm(c); };
    W.whyArith = function (a, b) {
      if (W.prec(a, b)) return '';
      var none = [a, b].filter(noFig);
      if (none.length === 2) return z0(a) + ', and ' + z0(b) + '.';
      if (none.length === 1) return z0(none[0]) + '.';
      var f = only4(a) ? a : b, g = f === a ? b : a, by4 = f.id === 'openai-jalapeno' ? 'The one FLOPS figure for Jalapeño, from SemiAnalysis, is in FP4' : f.maker + ' gives ' + ps(f) + ' FLOPS only in FP4';
      return by4 + (g.sup.fp4 === 'no' ? ', which ' + nm(g) + ' does not support.' : ', and ' + g.maker + ' publishes no FP4 figure for ' + nm(g) + '.');
    };
    var speed = function (c) { return c.gb == null ? ps(c) + ' memory sits beside the chip, at ' + nf(c.bw) : nm(c) + ' has ' + nf(c.gb) + ' GB beside the chip' + (c.bw == null ? ', with a bandwidth ' + c.maker + ' does not publish' : ' at ' + nf(c.bw)); };
    W.whyMemory = function (a, b) {
      if (W.memory(a, b)) return '';
      if (a.onchip && b.onchip) return 'Both keep their memory on the chip, as SRAM: ' + nf(a.gb) + ' GB at ' + nf(a.bw) + ' TB/s on ' + nm(a) + ', and ' + nf(b.gb) + ' GB at ' + nf(b.bw) + ' on ' + nm(b) + '.';
      if (a.onchip || b.onchip) { var o = a.onchip ? a : b, n = o === a ? b : a; return cap(nm(o)) + ' keeps its memory on the chip, ' + nf(o.gb) + ' GB of SRAM at ' + nf(o.bw) + ' TB/s. ' + cap(speed(n)) + '.'; }
      if (a.bw == null && b.bw == null) return 'Neither maker publishes a memory bandwidth.';
      var m = a.bw == null ? a : b; return m.maker + ' publishes no memory bandwidth for ' + nm(m) + '.';
    };
    // a pair with nothing published for one chip or for both
    W.paper = function (a, b) {
      if (bare(a) && bare(b)) return ['Neither maker publishes a figure for FLOPS or memory bandwidth.'].concat(a.gb === b.gb ? ['Each chip has ' + nf(a.gb) + ' GB of memory.'] : []);
      var x = bare(a) ? a : b, y = x === a ? b : a; return [x.maker + ' publishes no figure for ' + ps(x) + ' FLOPS or memory bandwidth.'].concat(noFig(y) ? [z0(y) + '.'] : []);
    };

    /* ================= tests: one tester, one job. Two chips are compared only inside one of these ================= */
    var OFF = 'Offline means that all the queries are given at the start.';
    var B2 = 'nvidia-b200', B3 = 'nvidia-b300', RU = 'nvidia-vr200', H1 = 'nvidia-h100', H2 = 'nvidia-h200-china', H8 = 'nvidia-h800', HN = 'nvidia-h20', A1 = 'nvidia-a100', A8 = 'nvidia-a800', M55 = 'amd-mi355x', M45 = 'amd-mi455x', M25 = 'amd-mi325x', M00 = 'amd-mi300x', DT = 'huawei-ascend-950dt', PR = 'huawei-ascend-950pr', C9 = 'huawei-ascend-910c', B9 = 'huawei-ascend-910b', T7 = 'google-tpu-v7-ironwood', T3 = 'aws-trainium3', JA = 'openai-jalapeno';
    var V = function () { var o = {}, i; for (i = 0; i < arguments.length; i += 2) o[arguments[i]] = arguments[i + 1]; return o; };
    var key = function (a, b) { return [a, b].sort().join('|'); };
    var pl = W.pl = function (c) { return /^(TPU|Trainium|Jala|Rubin|Maia|MTIA|Gaudi|WSE|LPU|MTT|Siyuan)/.test(c.s) ? c.s + ' chips' : c.s + 's'; };
    // the B200, B300 and Rubin trained in racks of 72. Only the B200 is also sold, and rated here, in servers of eight
    var racked = function (c) { return c.id === B2 ? 'B200s in racks' : pl(c); };
    W.TESTS = [
      { id: 'deepseek', kind: 'tokens', n: 1, who: 'DeepSeek, in its own service', when: 'December 2026', job: 'Inference for DeepSeek’s users', cap: 'Tokens written a second by each chip, in DeepSeek’s own service, 1 December 2026', v: V(DT, 7409, B2, 17840), src: ['ds', 'dsnotes'] },
      { id: 'llama-2026', kind: 'tokens', n: 8, who: 'AMD and CoreWeave, in MLPerf', when: 'September 2026', job: 'Inference with Llama 2 70B', cap: 'Tokens written a second by eight chips, with Meta’s Llama 2 70B model, in MLPerf’s offline test, September 2026', v: V(M55, 106517, B2, 102703), src: ['amd61'] },
      { id: 'llama-2025', kind: 'tokens', n: 8, who: 'Nvidia and AMD, in MLPerf', when: 'April 2025', job: 'Inference with Llama 2 70B', cap: 'Tokens written a second by eight chips, with Meta’s Llama 2 70B model, in MLPerf’s offline test, April 2025', v: V(H1, 31307, H2, 34988, M25, 33928),
        say: function (a, b, x, y) { return 'In MLPerf’s offline test in April 2025, eight ' + pl(a) + ' wrote ' + x + ' tokens a second with Llama 2 70B and eight ' + pl(b) + ' ' + y + '.'; }, lim: function (a, b) { return a.maker === b.maker ? 'Nvidia ran both itself.' : 'AMD and Nvidia each ran their own.'; }, def: OFF, src: ['l2'] },
      { id: 'llama33', kind: 'tokens', one: 1, n: 1, handled: 1, who: 'SemiAnalysis', when: 'October 2025', job: 'Inference with Llama 3.3 70B', cap: 'Tokens handled a second by each chip, read and written together, with Meta’s Llama 3.3 70B model, SemiAnalysis, October 2025', v: V(H2, 2978, B2, 5994),
        say: function (a, b, x, y) { return 'In SemiAnalysis’s test of Llama 3.3 70B in October 2025, each ' + a.s + ' handled ' + x + ' tokens a second and each ' + b.s + ' ' + y + '.'; }, lim: 'Tokens read and written are counted together.', more: 'Both chips gave each user 45 tokens a second. The gap was about the same at two higher speeds.', src: ['l33'] },
      { id: 'train-1024', kind: 'minutes', n: 1024, who: 'Nvidia, in MLPerf', when: 'November 2026', job: 'Training a part-trained DeepSeek-V3 to a target quality', cap: 'Minutes to finish the same test. 1,024 chips each, in MLPerf, November 2026', v: V(B2, 12.36, B3, 8.03, RU, 4.14),
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2026, 1,024 ' + racked(a) + ' took ' + x + ' minutes to bring a part-trained DeepSeek-V3 to a target quality and 1,024 ' + racked(b) + ' ' + y + '.'; }, lim: 'Nvidia ran both itself.', src: ['train61'] },
      { id: 'train-8192', kind: 'minutes', n: 8192, who: 'Google and Nvidia, in MLPerf', when: 'November 2026', job: 'Training a part-trained DeepSeek-V3 to a target quality', cap: 'Minutes to finish the same test. 8,192 chips each, in MLPerf, November 2026', v: V(T7, 1.702, B3, 1.53), f: function (x) { return x === 1.53 ? '1.530' : String(x); },
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2026, 8,192 ' + pl(a) + ' took ' + x + ' minutes to bring a part-trained DeepSeek-V3 to a target quality and 8,192 ' + pl(b) + ' ' + y + '.'; }, lim: 'Google and Nvidia each ran their own.', src: ['t8192'] },
      { id: 'tune-2024', kind: 'minutes', n: 8, who: 'Nvidia, in MLPerf', when: 'November 2024', job: 'Fine-tuning Llama 2 70B to a target quality', cap: 'Minutes to finish the same test. Eight chips each, with Meta’s Llama 2 70B model, in MLPerf, November 2024', v: V(H1, 27.928, H2, 24.116, B2, 12.958),
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2024, eight ' + pl(a) + ' took ' + x + ' minutes to fine-tune Llama 2 70B to a target quality and eight ' + pl(b) + ' ' + y + '.'; }, lim: 'Nvidia ran both itself.', src: ['ft41'] },
      { id: 'bert', kind: 'minutes', n: 8, who: 'Nvidia, in MLPerf', when: 'November 2022', job: 'Training the BERT language model', cap: 'Minutes to finish the same test. Eight chips each, with the BERT language model, in MLPerf, November 2022', v: V(A1, 16.882, H1, 6.378),
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2022, eight ' + pl(a) + ' took ' + x + ' minutes to train BERT, a small language model, to a target quality and eight ' + pl(b) + ' ' + y + '.'; }, lim: 'Nvidia ran both itself.', src: ['bert'] },
      { id: 'llama33-amd', kind: 'tokens', one: 1, n: 1, handled: 1, who: 'SemiAnalysis', when: 'October 2025', job: 'Inference with Llama 3.3 70B', cap: 'Tokens handled a second by each chip, read and written together, with Meta’s Llama 3.3 70B model, SemiAnalysis, October 2025', v: V(H1, 1848, M00, 1787), more: 'Both ran the same software and gave each user 38 tokens a second.', src: ['mi300'] },
      { id: 'tune-2026', kind: 'minutes', n: 8, who: 'several companies, in MLPerf', when: 'November 2026', job: 'Fine-tuning Llama 2 70B to a target quality', cap: 'Minutes to finish the same test. The fastest entry with eight chips, with Meta’s Llama 2 70B model, in MLPerf, November 2026', v: V(M00, 22.834, B2, 7.845, M55, 6.98, B3, 6.499, RU, 2.763), f: function (x) { return x === 6.98 ? '6.980' : String(x); },
        say: function (a, b, x, y) { return 'In MLPerf Training in November 2026, the fastest eight ' + pl(a) + ' took ' + x + ' minutes to fine-tune Llama 2 70B to a target quality and the fastest eight ' + pl(b) + ' ' + y + '.'; }, lim: function (a, b) { return 'Different companies ran them' + (a.id === M00 || b.id === M00 ? ', and the MI300X entry used older software.' : ', each with its own software.'); }, src: ['ft61'] },
      { id: 'glm-325', kind: 'tokens', n: 1, handled: 1, who: 'SemiAnalysis', when: 'December 2026', job: 'Inference with GLM 5.2 and 5.3', cap: 'The most tokens each chip handled a second with GLM 5.2 and 5.3, read and written together, in results SemiAnalysis publishes, December 2026', v: V(M25, 1230, T3, 31041), src: ['ixi'] },
      { id: 'one-sum', kind: 'sums', n: 1, part: 1, who: 'SemiAnalysis', when: 'October 2026', job: 'BF16 matrix multiplication', cap: 'TFLOPS from each chip in BF16 matrix multiplication, SemiAnalysis, October 2026', v: V(B3, 1539, B2, 1472, M55, 1307, H1, 747, H2, 735, M25, 592, M00, 519, PR, 325),
        say: function (a, b, x, y) { return 'In October 2026 ' + nm(a) + ' reached ' + x + ' TFLOPS in BF16 matrix multiplication and ' + nm(b) + ' ' + y + '.'; }, lim: 'Matrix multiplication is only one part of running a model.', more: 'The research firm SemiAnalysis timed both in October 2026 at matrix multiplication, the main work of an AI model.', src: ['sa'] },
      { id: 'lab-sum', kind: 'sums', n: 1, part: 1, who: 'Pengcheng Laboratory', when: 'July 2026', job: 'FP16 matrix multiplication', cap: 'TFLOPS from each chip in FP16 matrix multiplication, Pengcheng Laboratory, July 2026', v: V(H8, 680, B9, 259, A8, 257),
        say: function (a, b, x, y) { return 'In 2026 ' + nm(a) + ' reached ' + x + ' TFLOPS in FP16 matrix multiplication and ' + nm(b) + ' ' + y + '.'; }, lim: 'Matrix multiplication is only one part of running a model.', more: 'The Pengcheng Laboratory in China, which runs Ascend computers, timed both in 2026 at matrix multiplication, the main work of an AI model.', src: ['lab'] }
    ];
    W.TESTS.forEach(function (t) { t.fmt = function (x) { return nf(t.f ? t.f(x) : x); }; });
    /* What SemiAnalysis's free comparison pages say of 43 pairs, counted from the pages saved on 21 and 22 December 2026. For each
       pair: the models on which the first chip was ahead, those on which the second was, and the software. A chip is ahead on a
       model when it handled more tokens at most of the three speeds a page prints. The B200 and the B300 are those in servers of
       eight. The last two numbers are the same count for their racks. SemiAnalysis groups versions of a model under one name, and
       the names here are the versions the two chips ran */
    var MOD = { v41: ['DeepSeek V4.1 Flash', 'deepseek-v41-flash'], v4: ['DeepSeek V4 Pro', 'deepseek-v4'], r1: ['DeepSeek R1', 'deepseek-r1'], g52: ['GLM 5.2', 'glm-5-3'], g53: ['GLM 5.3', 'glm-5-3'], g523: ['GLM 5.2 and 5.3', 'glm-5-3'], g53f: ['GLM 5.3 Flash', 'glm-5-3-flash'], g5: ['GLM 5', 'glm-5-1'], g51: ['GLM 5 and 5.1', 'glm-5-1'], k3: ['Kimi K3', 'kimi-k3'], k31: ['Kimi K3.1 Pro', 'kimi-k31-pro'], k25: ['Kimi K2.5', 'kimi-k26'], k256: ['Kimi K2.5 and K2.6', 'kimi-k26'], muse: ['Muse Spark 1.3', 'muse-spark-open'], q35: ['Qwen 3.5', 'qwen-3-5'], q38: ['Qwen 3.8 Flash Next', 'qwen-3-8-flash-next'], oss: ['gpt-oss 120B', 'gptoss-120b'], m3: ['MiniMax M3', 'minimax-m3'], m31: ['MiniMax M3.1 Flash', 'minimax-m31-flash'], m25: ['MiniMax M2.5', 'minimax-m27'], ergo: ['Amazon Ergo', 'amazon-ergo'], l33: ['Llama 3.3 70B', 'llama-3-3-70b'] };
    var IXT = {
      'b200|tpu-v7': ['', 'v41 g52 g53f k3 k31 muse q35 q38', 'diff', [2, 5]],
      'h200|tpu-v7': ['', 'v41 g53f k3 muse q35 q38', 'diff'],
      'h100|tpu-v7': ['', 'v41 g53f q35 q38', 'diff'],
      'mi300x|tpu-v7': ['', 'v41 g53f q35', 'diff'],
      'mi325x|tpu-v7': ['', 'v41 g53f g52 q35', 'diff'],
      'mi355x|tpu-v7': ['k3 k31', 'v41 g53f g523 muse q35 q38', 'diff'],
      'a100|tpu-v7': ['', 'v41', 'diff'],
      'tpu-v7|rubin': ['', 'v41 g523 k3 k31 muse', 'diff'],
      'tpu-v7|trainium3': ['g523', '', 'diff'],
      'jalapeno|tpu-v7': ['muse', '', 'diff'],
      'b200|jalapeno': ['', 'r1 oss k256 muse', 'diff', [0, 4]],
      'b300|jalapeno': ['', 'r1 k25 muse', 'diff', [1, 2]],
      'h100|jalapeno': ['', 'oss', 'diff'],
      'h200|jalapeno': ['', 'oss muse', 'diff'],
      'jalapeno|mi300x': ['oss', '', 'diff'],
      'jalapeno|mi325x': ['oss', '', 'diff'],
      'jalapeno|mi355x': ['r1 oss k25 muse', '', 'diff'],
      'jalapeno|rubin': ['', 'muse', 'diff'],
      'b200|trainium3': ['', 'g523', 'diff', [0, 1]],
      'b300|trainium3': ['', 'g523', 'diff', [1, 0]],
      'mi355x|trainium3': ['', 'g523', 'diff'],
      'trainium3|rubin': ['', 'g53', 'diff'],
      'a100|rubin': ['', 'v41', 'diff'],
      'h100|rubin': ['', 'v41 m31', 'diff'],
      'h200|rubin': ['', 'v41 k3 m31 muse', 'diff'],
      'mi325x|rubin': ['', 'v41', 'diff'],
      'a100|mi355x': ['', 'v41', 'diff'],
      'a100|mi325x': ['', 'v41', 'same'],
      'a100|mi300x': ['', 'v41', 'same'],
      'a100|h200': ['', 'v41', 'diff'],
      'a100|b200': ['', 'v41', 'diff', [0, 1]],
      'a100|b300': ['', 'v41', 'diff', [0, 1]],
      'b300|h100': ['ergo r1 v41 g53f m25 m3 m31 q35 q38', '', 'some', [8, 0]],
      'b300|h200': ['ergo r1 v41 g5 g53f k25 k3 m25 m3 m31 muse q35 q38', '', 'some', [11, 0]],
      'b300|mi325x': ['r1 v41 g5 g523 g53f k25 m25 m3 q35', '', 'some', [7, 0]],
      'b200|mi325x': ['r1 v41 g51 g52 g53f oss k256 l33 m25 m3 q35', '', 'some', [8, 0]],
      'h200|mi355x': ['', 'ergo r1 v41 g51 g53f oss k25 k3 l33 m25 m3 m31 muse q35 q38', 'some'],
      'h100|mi355x': ['', 'ergo r1 v41 g53f oss l33 m25 m3 m31 q35 q38', 'some'],
      'h200|mi300x': ['r1 v4 v41 g53f oss k25 l33 m25 m3 q35', '', 'some'],
      'mi325x|mi355x': ['', 'r1 v41 g51 g53f g523 oss k25 l33 m25 m3 q35', 'some'],
      'mi300x|mi325x': ['oss m3 q35', 'r1 v4 v41 g53f k25 l33 m25', 'some'],
      'h100|mi300x': ['r1 v41 oss l33 m25 m3', 'g53f q35', 'some'],
      'b200|h200': ['ergo r1 v41 g51 g53f oss k25 k3 l33 m25 m3 m31 muse q35 q38', '', 'some']
    };
    var SITE = { 'tpu-v7': 'tpuv7', trainium3: 'trn3', rubin: 'vr200' }, SOFTW = { diff: 'The software differed.', same: 'The software was the same.', some: 'The software differed on some models.' };
    // one pair's results, the right way round: { a, b: models with their pages, sw, ra, rb: racks }
    W.models = function (a, b) {
      var k = a.slug + '|' + b.slug, x = IXT[k], f = !x; if (f) { k = b.slug + '|' + a.slug; x = IXT[k]; } if (!x) return null;
      var at = k.split('|').map(function (s) { return SITE[s] || s; }).join('-vs-'), l = [x[0], x[1]].map(function (q) { return q ? q.split(' ').map(function (m) { return { m: m, t: MOD[m][0], u: IX + 'compare/' + MOD[m][1] + '-' + at }; }) : []; }), rk = x[3] || null;
      return { a: l[f ? 1 : 0], b: l[f ? 0 : 1], sw: x[2], rack: rk && (f ? [rk[1], rk[0]] : rk) };
    };
    var COUNT = ['no', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine', 'ten'], cnt = W.cnt = function (n) { return COUNT[n] || String(n); };
    var kept = W.kept = function (c) { return nm(c) + (c.id === B2 || c.id === B3 ? ' in servers' : ''); };
    /* the answer such results give, and its limit: the software, racks where they went the other way, who supplied the results, then
       paper. SemiAnalysis publishes them, and did not run them all. Where the maker of the chip ahead supplied them, the verdict
       says so in its first words */
    var OAI = ['oss', 'r1', 'k25', 'k256'], own1 = function (x) { var l = x.a.concat(x.b), n = l.filter(function (q) { return OAI.indexOf(q.m) >= 0; }).length; return !n ? '' : n === l.length ? 'By OpenAI’s own results, ' : 'By results partly from OpenAI, '; };
    // beside a single model, "some of its results" would be read as being about that one, so what is known of that one is said
    var supplied = W.supplied = function (a, b, x) {
      var has = function (id) { return a.id === id || b.id === id; }, l = [], all = x.a.concat(x.b), one = all.length === 1;
      if (has(JA)) l.push('Jalapeño is not yet in service.' + (own1(x) ? ' SemiAnalysis checked OpenAI’s runs in person.[[jal]]' : ''));
      if (has(T3)) l.push('Amazon submitted Trainium3’s results, from racks of 144 chips.[[ixnews]]');
      if (has(T7) && !one) l.push('Some of the TPU v7’s results came from Google and its partners.[[tpuk]]');
      if (has(RU)) l.push(!one ? 'Rubin ran in racks of 72, and Nvidia supplied some of its results.[[tpuk]]' : has(T3) ? 'Rubin ran in racks of 72, and its result is a preview.[[tpuk]]' : 'Rubin ran in racks of 72.');
      if (has(RU) && has(JA)) l.push('In performance per watt, SemiAnalysis had Jalapeño far ahead on 14 December 2026, before Rubin’s latest result.[[ixnews]]');
      return l;
    };
    var models = function (a, b, x) {
      var n = x.a.length + x.b.length, up = x.a.length > x.b.length, m = Math.max(x.a.length, x.b.length), w = up ? a : b, l = up ? b : a, one = n === 1, V0 = up ? 'Yes' : 'No', R = x.rack, s = a.id === B2 || a.id === B3 ? a : b, si = s === a ? 0 : 1, split = R && R[0] && R[1]; // servers are named only where racks went another way
      var by = w.id === JA && own1(x) ? own1(x) : w.id === T3 ? 'By Amazon’s own results, ' : '', each = function (c) { return 'each ' + (split ? kept(c).replace(/^the /, '') : c.s) + (c.id === RU ? ' chip' : ''); };
      var yes = (by ? by + V0.toLowerCase() + '. ' : one ? V0 + ', on the one model tested. ' : m < n ? V0 + ', on most models. ' : up ? 'Yes, and faster. ' : 'No. ') + 'In results SemiAnalysis publishes' + (one ? ' for ' + (x.a[0] || x.b[0]).t : '') + ', as of December 2026, ' + each(w) + ' handled more tokens a second than ' + each(l) + ' at most speeds' + (one ? '' : ', on ' + (m < n ? cnt(m) + ' of ' + cnt(n) : n === 2 ? 'both' : 'all ' + cnt(n)) + ' models') + '.[[ixi]]';
      var turned = split ? pl(s) + ' in racks were ahead on ' + cnt(R[si]) + ' of ' + cnt(R[0] + R[1]) + '.' : '', A = W.arith(a, b), M = W.memory(a, b, !A), p = [A, M].filter(Boolean).join(' and '), how = [], J = a.id === JA || b.id === JA, given = x.a.concat(x.b).filter(function (q) { return q.m !== 'muse'; }).map(function (q) { return q.m === 'k256' ? 'Kimi K2.5' : q.t; });
      if (R && !split) how.push(pl(s) + ' in racks were ' + (R[si] ? 'ahead' : 'behind too') + (one ? '.' : ' on ' + (R[0] + R[1] === 2 ? 'both models.' : 'all ' + cnt(R[0] + R[1]) + '.')));
      if (J) how.push((given.length ? 'OpenAI supplied the results for ' + W.join(given) + '.[[jal]]' + (given.length < n ? ' For Muse Spark 1.3, SemiAnalysis’s page does not say who did.' : '') : 'SemiAnalysis’s page does not say who supplied Jalapeño’s result.'));
      if (one && (a.id === T7 || b.id === T7)) how.push('SemiAnalysis’s page does not say who supplied the TPU v7’s result.');
      return { yes: yes, lim: [SOFTW[x.sw], turned].concat(supplied(a, b, x), p ? ['On paper ' + nm(a) + ' has ' + p + '.'] : []).filter(Boolean).join(' '), how: how };
    };
    var NONE = 'No published test of both was found, as of ' + W.DATE + '.';

    /* ================= pairs with their own words ================= */
    var OWN = W.OWN = {}, own = function (a, b, o) { o.first = a; OWN[key(a, b)] = o; };
    var DSW = 'In DeepSeek’s own service on 1 December 2026, each ', DSN = 'DeepSeek did not name the Nvidia chip. Its notes point to the B200’s generation.[[dsnotes]]';
    own(DT, B2, { test: 'deepseek', yes: ['No. ' + DSW + '950DT wrote 7,409 tokens a second, less than half the 17,840 of each Nvidia chip.[[ds]]', 'Yes, and faster. ' + DSW + 'Nvidia chip wrote 17,840 tokens a second, more than twice the 7,409 of each 950DT.[[ds]]'], lim: DSN,
      how: ['For two hours DeepSeek served its V4.1 Flash model on both. These chips ran only decode, and other chips ran prefill.[[dsnotes]] Each user got 138 tokens a second from the 950DTs and 239 from the Nvidia chips.[[ds]] No independent repeat was found.',
        'DeepSeek also ran the model on both in its lab, on the same software. With few users the two were nearly level, at about 2,650 tokens a second for each 950DT and 2,800 for each Nvidia chip. With the most users they reached about 9,900 and 27,600.[[dslab]]'],
      extra: ['DeepSeek’s notes fit the B200 or its rack version, the GB200.[[dsnotes]] Its software supports both Huawei’s chips and Nvidia’s.[[dssoft]]'] });
    own(DT, C9, { about: 'The 910C has more silicon. Its two processors are about 665 square millimeters each, against about 400 in the 950DT.[[epoch]]' });
    own(C9, PR, { about: 'The 910C has more silicon. Its two processors are about 665 square millimeters each, against about 400 in the 950PR.[[epoch]]' });
    own(DT, PR, { about: 'The 950PR is the 950DT’s cheaper sister, with fewer cores and less memory bandwidth, built for prefill.[[sa]]' });
    own(C9, H1, { lim: 'No fair test of a whole 910C was found, as of ' + W.DATE + '.', about: 'Huawei’s own paper of June 2025 put a 910C at 1,943 tokens a second, against 2,172 that others had published for an H100.[[hwp]] The two were not run side by side. News reports of February 2025 said that DeepSeek’s researchers had found a 910C to be worth 60 percent of an H100. The reports gave no method, and no test published by DeepSeek was found.[[cfr]]' });
    own(HN, H1, { lim: 'It is far behind for training and useful for inference.[[train]] ' + NONE, lim2: 'The H20 is far behind for training and useful for inference.[[train]] ' + NONE });
    own(H8, H1, { yes: ['On paper, yes in compute and memory, which are the same, and no in NVLink bandwidth, cut from 900 GB/s to 400.[[fab]]', 'On paper, yes. The H800 has the same compute and memory, and less NVLink bandwidth, 400 GB/s against 900.[[fab]]'], lim: NONE, links: 1, extra: ['Nvidia made the H800 for China under the 2022 US limits. DeepSeek trained its V3 model on 2,048 of them.[[dsv3]] Epoch AI judged them about as good as H100s for training, and worse for short-context inference.[[train]]'], src: ['fab', 'dsv3'] });
    own(A8, A1, { yes: ['On paper, yes in compute and memory, which are the same, and no in NVLink bandwidth, cut from 600 GB/s to 400.[[csis]]', 'On paper, yes. The A800 has the same compute and memory, and less NVLink bandwidth, 400 GB/s against 600.[[csis]]'], lim: NONE, links: 1, extra: ['Nvidia made the A800 for China under the 2022 US limits.[[csis]]'], src: ['csis'] });
    own(M00, H1, { about: 'On Llama 3.3 70B in October 2025, with the same software, the two were level at 38 tokens a second for each user. At 78, each H100 handled 877 and each MI300X 688.[[mi300]]' });
    own(B2, M55, { test: 'llama-2026', yes: ['It depends on the test. In MLPerf’s offline test in September 2026 the two were level on Llama 2 70B, and the MI355X wrote a third more on gpt-oss 120B.[[amd61]] In results SemiAnalysis publishes, as of December 2026, the B200 was ahead on 11 of 18 models, that one included.[[ixi]]', 'It depends on the test. In MLPerf’s offline test in September 2026 the two were level on Llama 2 70B, and the MI355X wrote a third more on gpt-oss 120B.[[amd61]] In results SemiAnalysis publishes, as of December 2026, the B200 was ahead on 11 of 18 models, that one included.[[ixi]]'], lim: 'In MLPerf AMD ran its own chips and the cloud company CoreWeave the B200s. The software differed each time.',
      how: ['With Meta’s Llama 2 70B model the B200s wrote 102,703 tokens a second and the MI355Xs 106,517. With OpenAI’s gpt-oss 120B the B200s wrote 91,487 and the MI355Xs 121,818.[[amd61]]'], def: OFF, more: [{ l: 'Inference with gpt-oss 120B, tokens written a second by eight chips (AMD and CoreWeave, in MLPerf’s offline test, September 2026)', v: V(B2, '91,487', M55, '121,818'), k: 'amd61' }] });
    var ixs = function (s) { return s + '[[ixi]]'; }, R3 = 'In results SemiAnalysis publishes for GLM 5.2 and 5.3, as of December 2026, each B300 in racks handled far more tokens a second than each Trainium3, and each B300 in servers fewer.[[ixi]]';
    own(B3, T3, { yes: ['It depends on how the B300 is sold. ' + R3, 'It depends on how the B300 is sold. ' + R3] });
    // figures the page of this pair leaves out of its table, because the two chips ran in different number formats
    var paperOf = function (a, b) { return 'Published figures disagree. On paper ' + nm(a) + ' has ' + W.arith(a, b) + ' and ' + W.memory(a, b) + '.@@ In results SemiAnalysis publishes for GLM 5.2 and 5.3, as of December 2026, each Trainium3 handled far more tokens a second.[[ixi]]'; };
    own(M25, T3, { test: 'glm-325', sheets: 1, yes: [paperOf(by[M25], by[T3]), paperOf(by[T3], by[M25])], lim: 'The MI325X ran in FP8 and Trainium3 in FP4, with different software. Amazon submitted Trainium3’s results, from racks of 144 chips.[[ixnews]]',
      how: ['The MI325X’s figures reach speeds of 88 tokens a second for each user. Trainium3’s 31,041 was at 92.[[ixi]]'] });
    // where a later test, or many, say something else than the test that is printed
    own(H2, M25, { lim: ixs('AMD and Nvidia each ran their own. In results SemiAnalysis publishes, as of December 2026, the H200 was ahead on most models.') });
    own(B3, T7, { lim: ixs('Google and Nvidia each ran their own. Results SemiAnalysis publishes for inference are mixed, as of December 2026.') }); own(B3, M55, { lim: ixs('Different companies ran them, each with its own software. Results SemiAnalysis publishes for inference are mixed, as of December 2026.') });
    own(A1, H1, { about: 'In December 2026 SemiAnalysis found that an H100 handled 88 to 190 percent more tokens than an A100 on a newer model, DeepSeek V4.1 Flash.[[a100]]' });
    own(B9, A1, { about: 'In a 2026 laboratory test of FP16 matrix multiplication, a 910B reached 259 TFLOPS and an A800, which has the A100’s compute, 257.[[lab]]' });

    /* ---- what stands beside a figure on paper: how the chip was sold when it was rated, and what the maker counted ---- */
    W.basis = function (a, b) {
      // every pair with one of these notes on the B200 is compared in FP8
      var out = [], has = function (id) { return a.id === id || b.id === id; }, p = W.prec(a, b), B2R = 'The B200 here is the version sold in servers of eight. In a rack it is rated at 5,000 TFLOPS in FP8.[[dgx]]'; if (!p) return out;
      if (has(DT) && has(B2)) out.push('' + B2R + '');
      else if (has(B2) && (has(B3) || has(RU))) out.push(B2R);
      if (has(B3)) out.push('The B300 is rated here as sold in racks of 72. In servers of eight it is rated lower.[[gb300]]');
      if (has(RU)) out.push('Rubin is rated as sold in racks of 72.[[vr]]');
      if (has(DT)) out.push('Huawei’s figure adds vector units to the matrix units, and Nvidia’s does not. Without them the 950DT has 44 percent of an H100’s TFLOPS, in FP8 and in FP16.[[hwwp]]');
      else if (has(PR)) out.push('Huawei’s figure adds vector units to the matrix units, and Nvidia’s does not.[[hwwp]] It is for the card Huawei sells with the 950PR.');
      return out;
    };

    /* ================= the answer ================= */
    // how far one chip leads the other in a test: 1 is level, over 1 the first chip is ahead
    var lead = W.lead = function (t, a, b) { var x = t.v[a.id], y = t.v[b.id]; return t.kind === 'minutes' ? y / x : x / y; };
    var word = function (q) { return q >= 1.12 ? 'Yes, and faster.' : q > 1.05 ? 'Yes, and a little faster.' : q >= 0.95 ? 'Yes, about level.' : q > 0.88 ? 'No, but it is close.' : 'No.'; };
    // the figures both makers publish: FLOPS in one format, memory bandwidth, memory capacity
    var measures = W.measures = function (a, b) { var p = W.prec(a, b), M = !a.onchip && !b.onchip && a.bw != null && b.bw != null; return { ar: p ? p.a / p.b : null, bw: M ? a.bw / b.bw : null, gb: M && a.gb != null && b.gb != null ? a.gb / b.gb : null }; };
    var size = function (a, b) { return nf(a.gb) + ' GB against ' + nf(b.gb); };
    var onpaper = function (a, b) {
      var m = measures(a, b), up = function (r) { return r != null && r >= 1.07; }, dn = function (r) { return r != null && r <= 0.935; }, A = W.arith(a, b), M = W.memory(a, b), chip = a.onchip || b.onchip, o = a.onchip ? a : b, l = [m.ar, m.bw, m.gb], v;
      if (A && M) {
        // FLOPS and memory bandwidth decide. More memory lets a larger model fit and does not make a slower chip as good, so it is a clause
        l = [m.ar, m.bw]; v = l.some(up) ? (l.some(dn) ? 0 : 1) : l.some(dn) ? -1 : 2;
        var other = v === 1 && dn(m.gb) ? 'less' : v === -1 && up(m.gb) ? 'more' : v === 2 && (up(m.gb) || dn(m.gb)) ? (m.gb > 1 ? 'more' : 'less') : '', has = 'has ' + A + ' and ' + M + (other ? ', but ' + other + ' memory, ' + size(a, b) : '') + '.';
        return v === 0 ? { v: 'It depends on the workload. ', t: 'On paper it ' + has } : { v: v === 1 ? 'On paper, yes. ' : v === -1 ? 'On paper, no. ' : 'On paper, yes, about level. ', t: 'It ' + has, m: 'On paper it ' + has };
      }
      if (A && chip && !(a.onchip && b.onchip)) return { v: 'It depends on the workload. ', t: 'On paper it has ' + A + '. ' + cap(nm(o)) + ' keeps its memory on the chip, as SRAM.' + (o.gb < 1 ? ' It holds ' + o.gb + ' GB, so a large model needs hundreds of them.' : '') };
      return { v: 'Published figures cannot say. ', t: '', why: [bare(a) || bare(b) ? W.paper(a, b)[0] : W.whyArith(a, b) || W.whyMemory(a, b)] };
    };
    W.answer = function (a, b) {
      var o = OWN[key(a.id, b.id)] || {}, i = o.first === a.id || !o.first ? 0 : 1;
      var tests = W.TESTS.filter(function (t) { return t.v[a.id] != null && t.v[b.id] != null; });
      if (o.test) tests.sort(function (x, y) { return (y.id === o.test) - (x.id === o.test); });
      var t = tests[0] || null, r = { a: a, b: b, own: o, test: t, tests: tests, more: [], extra: [], how: [], src: [], address: W.address(a, b), question: W.question(a, b) };
      var x = W.models(a, b), mt = x && (!t || t.kind === 'sums' || t.one) ? { id: 'models', kind: 'models', ixt: x, src: ['ixi'], n: 1 } : null;
      if (mt) {
        // one rule for every pair: a test of a whole model decides, then a single calculation, then figures on paper
        var g = models(a, b, x); t = mt; tests = [mt].concat(tests); r.test = mt; r.tests = tests;
        r.yes = o.yes ? o.yes[i] : g.yes; r.lim = o.lim || g.lim; r.how = g.how; r.src = [W.src('ixi')]; r.sheets = /On paper/.test(r.lim) ? W.paperSrc(a, b) : []; r.def = 'A chip is ahead on a model when it handles more tokens, read and written, at most of the three speeds SemiAnalysis prints.';
      } else if (t) {
        var q = lead(t, a, b), say = t.say && t.say(a, b, t.fmt(t.v[a.id]), t.fmt(t.v[b.id])) + '[[' + t.src[0] + ']]', L = typeof t.lim === 'function' ? t.lim(a, b) : t.lim;
        r.yes = o.yes ? o.yes[i] : word(q) + ' ' + say;
        r.lim = o.lim || L; if (o.sheets) r.sheets = W.paperSrc(a, b);
        // who ran it stands in the answer, and is not said again beside the picture
        r.how = o.how || [typeof t.more === 'function' ? t.more(a, b) : t.more].filter(Boolean);
        r.def = o.def || (o.test === 'deepseek' ? '' : t.def || ''); r.src = t.src.map(W.src);
      } else {
        var p = onpaper(a, b), N = NONE, own3 = i ? o.lim2 || o.lim : o.lim;
        if (o.yes) { r.yes = o.yes[i]; r.lim = o.lim; r.src = o.src.map(W.src); }
        else { r.yes = p.t ? p.v + p.t : p.v.trim(); r.lim = p.t ? own3 || N : p.why[0] + ' ' + (own3 || N); r.src = W.paperSrc(a, b); }
      }
      if (o.extra) r.extra = o.extra; if (o.about) r.extra = r.extra.concat([o.about]);
            r.more = (o.more || []).map(function (x) { return { l: x.l, a: x.v[a.id], b: x.v[b.id], src: W.src(x.k) }; });
      tests.slice(1).forEach(function (q2) { r.more.push({ l: q2.job + (q2.kind === 'minutes' ? ', minutes on ' + nf(q2.n) + ' chips' : q2.kind === 'sums' ? ', TFLOPS' : ', tokens ' + (q2.handled ? 'handled' : 'written') + ' a second' + (q2.n > 1 ? ' by eight chips' : ' by each chip')) + ' (' + q2.who + ', ' + q2.when + ')', a: q2.fmt(q2.v[a.id]), b: q2.fmt(q2.v[b.id]), src: W.src(q2.src[0]) }); });
      r.part = t ? 'test' : o.links ? 'links' : 'arithmetic'; r.link = t ? (t.id === 'deepseek' ? 'About this service' : t.ixt || t.id === 'glm-325' ? 'About these results' : 'About the test') : 'Compare them on paper';
      return r;
    };
    W.brief = function (r) { return { yes: r.yes, lim: r.lim, part: r.part, link: r.link }; };
    W.paperSrc = function (a, b) {
      var p = W.prec(a, b), out = [], add = function (l) { (l || []).slice(0, 1).forEach(function (s) { if (!out.some(function (q) { return q.u === s.u; })) out.push(s); }); };
      [a, b].forEach(function (c) { if (p) add(c.src[p.key].length ? c.src[p.key] : c.src.f16); add(c.src.bw); });
      [a, b].forEach(function (c) { if (!p) add(c.src.f4.length ? c.src.f4 : c.src.f8.length ? c.src.f8 : c.src.f16); });
      return out;
    };
    // the two figures on paper, for a copied answer
    W.figures = function (a, b) { var p = W.prec(a, b), M = measures(a, b).bw != null, l = []; if (p) l.push(nf(p.a) + ' against ' + nf(p.b) + ' ' + p.word + ' TFLOPS'); if (M) l.push(nf(a.bw) + ' against ' + nf(b.bw) + ' TB/s of memory bandwidth'); return l.length ? cap(W.join(l)) + '.' : ''; };
    W.copy = function (r, url) { return r.question + ' ' + W.plain([r.yes, r.lim].concat(r.test || r.own.yes ? [] : [W.figures(r.a, r.b)]).filter(Boolean).join(' ')) + (r.src.length ? ' Source: ' + r.src.map(function (s) { return s.p + ', ' + s.t + (s.d ? ', ' + s.d : ''); }).join('. ') + '.' : '') + ' Chip Supply Chain, version of ' + W.DATE + ', ' + url; };

    /* ================= names people type ================= */
    W.ALIAS = [
      [/^(nvidia )?b100$/, 'b200', 'No test result for the B100 was found. The B200 is the Blackwell chip with test results.'],
      [/^(nvidia )?(blackwell|black well)$/, 'b200', 'Blackwell is the name of a generation. The B200 is its chip with the most test results.'],
      [/^gb200( nvl72)?$/, 'b200', 'The GB200 is the rack version of the B200.'],
      [/^(gb300( nvl72)?|blackwell ultra)$/, 'b300', 'The B300 is the chip in Nvidia’s GB300 racks.'],
      [/^(vera rubin|vr200|vr ?nvl72|r100)$/, 'rubin', ''],
      [/^(vera )?rubin ultra$/, 'rubin', 'The Rubin Ultra is not on this page. In November 2026 Nvidia said it was on track to launch in 2027. The Rubin is the nearest chip here.'],
      [/^(nvidia )?hopper$/, 'h100', 'Hopper is the name of a generation: the H100, H200, H20 and H800.'],
      [/^(huawei|ascend|huawei ascend|huawei chip|ascend 950|950)$/, '950dt', 'Huawei sells several Ascends. The 950DT is its newest in use.'],
      [/^(ascend )?910$/, '910c', 'The 910C is the newest of Huawei’s 910 chips here.'],
      [/^(ascend )?910d$/, '910c', 'The 910D is not on this page. The 910C is the nearest chip that is.'],
      [/^(ascend )?960$/, '950dt', 'The Ascend 960 is not on this page. The 950DT is Huawei’s newest in use.'],
      [/^b30a?$/, 'h20', 'The B30A is not on this page. Nvidia built it for China, as it built the H20.'],
      [/^rtx/, 'h20', 'The RTX Pro chips are not on this page. The H20 is the nearest chip here that Nvidia built for China.'],
      [/^nvidia$/, 'b200', ''], [/^amd$/, 'mi355x', ''], [/^(google|tpu|ironwood)$/, 'tpu-v7', ''], [/^trillium$/, 'tpu-v6e', ''], [/^zebrafish$/, 'tpu-8i', ''], [/^(amazon|aws|trainium)$/, 'trainium3', ''], [/^(microsoft|maia)$/, 'maia-200', ''], [/^(meta|mtia)$/, 'mtia-400', ''], [/^openai$/, 'jalapeno', ''], [/^(intel|gaudi)$/, 'gaudi-3', ''], [/^cerebras$/, 'wse-3-turbo', ''], [/^groq$/, 'lpu', ''], [/^cambricon$/, 'siyuan-590', ''], [/^moore ?threads$/, 'mtt-s5000', '']
    ];
    var norm = W.norm = function (s) { return String(s || '').toLowerCase().replace(/ñ/g, 'n').replace(/[^a-z0-9 ]+/g, ' ').replace(/\s+/g, ' ').trim(); };
    W.find = function (q) {
      var n = norm(q), out = [], hit = null, tight = n.replace(/ /g, '');
      if (!n) return { list: CHIPS.slice(), note: '' };
      W.ALIAS.some(function (x) { if (x[0].test(n)) { hit = x; return true; } return false; });
      if (hit) out.push(slug[hit[1]]);
      CHIPS.forEach(function (c) { var s = norm(c.s).replace(/ /g, ''), f = norm(c.q).replace(/ /g, ''); if (out.indexOf(c) < 0 && (s === tight || f === tight)) out.push(c); });
      CHIPS.forEach(function (c) { if (out.indexOf(c) < 0 && norm(c.s).replace(/ /g, '').indexOf(tight) === 0) out.push(c); });
      CHIPS.forEach(function (c) { var h = norm([c.maker, c.q, c.s, c.fam, c.name].join(' ')); if (out.indexOf(c) < 0 && (h.indexOf(n) >= 0 || h.replace(/ /g, '').indexOf(tight) >= 0 || n.split(' ').every(function (w) { return h.indexOf(w) >= 0; }))) out.push(c); });
      return { list: out, note: hit ? hit[2] : '', to: hit ? slug[hit[1]] : null };
    };
    return W;
  };
  if (typeof module !== 'undefined' && module.exports) module.exports = make; else root.PAIR_WORDS = make(root.PAIR_CHIPS);
})(this);
