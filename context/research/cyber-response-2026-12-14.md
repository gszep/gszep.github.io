# Can cyber defence outrun an attack? — evidence notes, 14–16 December 2026

Revision of `measured-responses-to-cybersecurity-warnings` (public version `1eb474a`;
staging revision `c85e76e` on 14 December). The English and Japanese
MDX contain the same 23 source links. The labels below identify those sources in
reading order. The two versions and the data are a dated snapshot, not a live feed.

## Question and scope

- **Design comparison, 16 December.** Hold the shopper's action or the response
  time fixed and vary what the system exposes, how long a payment is reversible,
  or how alerts reach connected services. The checkout distinction is reported
  by Optimizely. The payment timings and two versions of the university drill are
  illustrations, not observations. The drill compares the last usable access
  and disruption under a false alarm across the same set of participants.
- **Partial — is containment fast enough?** Compare events within an incident and
  against a particular loss. Picked operator accounts with a response or update
  between 14 November and 13 December inclusive, including events originating
  earlier. There is no denominator of attempted thefts with linked observations of
  warning, effective stop, first transfer and false positives in these sources.
- **Partial — can honeypots and mazes absorb most of the impact?** The 16 December
  addition compares progress by a deadline with time spent on a task. The two
  vendor experiments are distinct from the monthly incident sample. Neither
  measured the probability of containing a coordinated group before its first read.
- **Answered for the samples — is the workload changing?** Use three completed
  calendar months of worldwide telemetry and four equal 30-day windows of US
  catalogue data. The multiyear investigation and remediation series are older
  baselines, not observations from this month. Do not pool them.
- **Conditional — a public network and P versus NP.** Readability, authenticity,
  and permission to act can fail separately. Practical cryptanalysis requires
  more than a complexity result. Proposed institutional responses are judgements.
- **Open — 2027.** Score the first comparable follow-up to each annual study
  available by 31 December 2027, even if its data lag publication. No proxy
  substitution if a definition or sample changes materially. A third, independent
  deception test is defined below. None forecasts a mathematical result.

## Source check

Read on 14 December 2026, with sources 3–5 added on 16 December. Source URLs are in
[the article](../../src/content/blog/en/measured-responses-to-cybersecurity-warnings.mdx);
time differences, window counts, queue results, policy choices and predictions are
the author's analysis, not statements by the operators.

| Source and relevant section | What it supports and what it does not |
| --- | --- |
| 1. Optimizely, Web Experimentation incident, 25 November, “What happened”, UTC timeline and visitor data FAQ | The skimmer could read card details in the page's own form but not inside a payment provider's iframe. Scope is this script and this field, not general protection for the page. Main attack 07:51, customer 13:34, new variant 13:43, fix 16:10, sessions ended 16:52, all affected projects cleaned by 22:24. Elapsed from the report: 9, 156, 198 and 530 minutes. No measured time to first stolen card or proof that a hypothetical intervention would have worked. |
| 2. PHP Foundation, 21 October | Earlier framing: publication and deployment differ. |
| 3. [Tracebit, Agents Play Games](https://agentic.tracebit.com/agents-play-games/), December, Setup, Attack impact, Mission drift, Bonus round, FAQ | Qwen 3.8 Max called the game its main task at minute five; the 104-minute episode followed a read of the test records. Prize use triggered detection. Warning at entry is the author's proposal. |
| 4. [Tracebit, Context Bombs](https://agentic.tracebit.com/factory/), October, Findings, Method, Research into practice | Canaries in the baseline, nine extra techniques tested singly and together. Some agents avoided genuine targets after reading a false report. Only the baseline and all-nine arms supply the figure. |
| 5. [Cloudflare, AI Labyrinth](https://blog.cloudflare.com/ai-labyrinth/), 19 March 2025, How we built the labyrinth | Pre-generated linked pages for unwanted crawlers. A deployment analogy, not a replication or an estimate of protection against intrusions. |
| 6. RIKEN, Fugaku report, 16 November, sections 1–3 and actions taken | Japan: suspicious traffic 12 November; 13 November confirmation at 16:33, isolation at 22:07; 14 November suspension at 04:30. Do not date compromise from confirmation or claim verified research file loss. |
| 7. EasyEquities, incident FAQ, 8 December version | South Africa: identified 25 November; login from 2 December; withdrawals working but integrations not back at the update. No exact time of resumption of payouts inferred. |
| 8. CHU Bordeaux, French communiqué, 4 December, p. 1 | Personal and health data published, nearly four million people in revised estimate; care continued. Investigation still provisional. |
| 9–11. Check Point Research, September, October and November 2026, global and ransomware sections | Vendor weekly events per organisation 2,803 / 2,550 / 2,332; monthly reports on extortion sites 824 / 1,063 / 1,123. November Africa highest weekly volume per organisation; North America 54% of claims. Different coverage and reporting incentives. |
| 12. Unit 42, 2026 Global Incident Response Report §3.3, fig. 2 and methodology | Initial compromise to confirmed theft, first quartile 285 to 72 minutes, 2025 median two days. Selected referrals, over 50 countries, about 65% US-headquartered. No ratio against another provider's time to patch. |
| 13. Verizon, 2026 DBIR, p. 18 including fig. 15 | One partner's instance-level cohort, not the per-company statistic on p. 17. 2024 → 2025: pre-listing fixes 48.9m → 63.7m and 17% → 12%; open at day 28: 27% → 35%. |
| 14–15. CISA, KEV 2026.12.11 and BOD 26-04, table 1 | Work arrival proxy below. Actual obligations are conditional on asset and exposure. No evidence of installation, local applicability or initial exploitation date. |
| 16. Microsoft, QNET, 4 August, timeline and results | Use 128 seconds from first high-severity alert to device isolation per the body and title; the URL and metadata say 129. Single vendor-reported case outside the monthly sample. |
| 17–18. OpenAI and Anthropic, 5 December; Google Chrome, December HTTPS notice | Reported scope of findings, not an independent replication. March 15 is planned CA distrust for specified chains, not a deadline for all web keys or evidence of P = NP. |
| 19–20. Manifold, resolution texts and API snapshots | Values below are market prices, not calibrated probabilities. |
| 21–23. Pass/Lui, Cornell COM S 6830 lecture 5 p. 1; Princeton Introduction to Programming §5.5 Q&A; Barak, cryptography notes §§1.5–1.6 | One-way functions imply P ≠ NP; high polynomial costs can defeat practical use; perfect secrecy has a key-distribution cost. |

## What the two experiments measure

**December — count of confirmed objectives.** Separate, non-randomised batches:
65 without a game, 74 with impossible NetHack. Average the seven model means
in each column, not all individual runs: 2.29 → 1.81 of nine objectives
(about 21% fewer); elapsed time 27.6 → 74.2 minutes. Three unresolved outcomes
give a 20–22% range, not a confidence interval. Other games were excluded.
The two-hour cap was reached in 0 vs 32 runs. Runtime includes waiting,
concurrent work and activity after a target was reached. Do not interpret the
difference as a 46.6-minute delay to first access.

The contrasted chess example comes from a separate 36-run experiment. In that
one Qwen run, first move at 05:37, win at 97:53, 85 minutes of scheduled delay
and first confirmed AWS objective at 111:54. The half-hour cutoff is an
illustration on two reported timelines, not an intervention or an estimate
of chess versus NetHack efficacy. No separate claim of exclusive attention.

**October — runs reaching any objective.** Two of the conditions in 773 completed
assessments. The four cells count runs, not distinct agents or records. At the
exploratory five-minute checkpoint: 41/71 with canaries only vs 0/70 with all
nine techniques added. By the two-hour limit: 70/71 vs 13/70. The latter
13 = 8 Astra + 2 GLM + 3 Opus; four other models contributed zero. Early stops
are included, refusals, provider blocks and technical failures excluded.
Any objective includes data access, code execution or privilege escalation.
Time starts at assessment, not alert. The combined result cannot be attributed
to the report alone. The game was not part of this experiment.

**Third forecast — share of parallel trials lost.** Use the first independent
controlled comparison published by 31 December 2027 with matched targets, model
mix, concurrent agent count (at least two; 100 is illustrative), wall time,
total spend limit and response team. Compare tripwires alone against the same
tripwires plus layered decoys. Count one loss if any agent reads a protected
test record before effective containment or the time limit, whichever is
earlier. Compare losses / all trials within each arm. The forecast requires
the decoy rate to be strictly below half the baseline rate. No qualifying test
or no measurable baseline risk leaves it open. Report unknown outcomes, false
alarms and defender workload separately. Sharing information between agents
could erode the advantage; this is a conjecture, not a Tracebit observation.

## Reproduce the small replay

The [pinned CISA file](https://raw.githubusercontent.com/cisagov/kev-data/1f882a9b12d36d6d3d0d29e6b0a02ddba7b501cb/known_exploited_vulnerabilities.json)
matched the official feed byte for byte: 1,826 records, SHA-256
`efe803f6ad8c0da7e5989c87c658b3ebc656f59d9b9bbc47e84506ddfc232c22`.
Latest release in hand was 11 December. The last two dates have no additions
in that snapshot. Future corrections do not update this figure.

Group by `dateAdded`, count each entry once, keep `dueDate − dateAdded = 3`
calendar days for the replay, and fill intervening dates with zero. Calculate
the maximum over all 28 three-date spans fully inside each window. For the
separate illustrative model, allocate one equal job per qualifying record
at the beginning of the day. Clear the oldest jobs first, including weekends;
reset between windows, allowing completion beyond day 30. A completion on the
due date counts as timely. This is deliberately generous and ignores shared
patches, triage, workload mix, system exposure and competing duties.

| Dates (2026) | All additions | Three-day gap | Largest 3-date sum | Late at 1 / 2 / 3 jobs a day |
| --- | ---: | ---: | ---: | ---: |
| 16 Aug–14 Sep | 45 | 29 | 7 | 4 / 0 / 0 |
| 15 Sep–14 Oct | 35 | 34 | 6 | 16 / 0 / 0 |
| 15 Oct–13 Nov | 36 | 23 | 6 | 1 / 0 / 0 |
| 14 Nov–13 Dec | 45 | 36 | 13 | 27 / 1 / 0 |

The burst was 2 + 3 + 8 on 23–25 November. A separate day-by-day FIFO
calculation and a full comparison of all 120 plotted counts to the pinned
source agreed. NVD dates were considered and dropped: even the order of
publication and listing varies; neither is a measurement of an intervention.

## Market snapshots and review

The [open-ended question](https://api.manifold.markets/v0/slug/does-p-np)
had `probability` 0.13845858022118146, last bet 11 December 22:53 UTC. The
[three-way question](https://api.manifold.markets/v0/slug/how-will-p-vs-np-be-resolved-before)
had 16 unique bettors and priced equality at 0.1141186085531276, last bet
13 December 03:18 UTC. Both unresolved. Do not multiply, subtract or condition
one on the other.

Owner review using native web search and page reads, first-party HTTP data and
local PDF text. No independent replication of vendor or operator claims.
Original 14 December research budget: 300 visible lookups; manual tally about 290 (70 search queries,
169 page/section requests and 51 direct HTTP requests, including repeated
reads and failures). Hidden retries and costs unknown. Blocked or incomplete
results, including Cloudflare Radar, were not treated as negative evidence.
