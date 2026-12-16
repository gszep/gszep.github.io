# Should everything online expire? — 16 December 2026

The [English](../../src/content/blog/en/measured-responses-to-cybersecurity-warnings.mdx)
and [Japanese](../../src/content/blog/ja/measured-responses-to-cybersecurity-warnings.mdx)
articles carry the same 22 links. The village, family and promise are fictional.
The question is whether the risk of first disclosure falls fast enough to make
indefinite confidentiality plausible, and how to design when we don't know.

## Two futures — calculation, not an estimate

Let p(t) be the probability of the first leak in year t **conditional on
surviving** to its start. Through n years, P(leak) = 1 − ∏(1 − p(t)). This
uses the conditional chain rule, not independence of unconditional events.
Constant p = 0.01 gives 1 − 0.99^100 = 0.63396766 and tends to 1. Starting
at 0.01 and halving each year gives a sum of conditional risks of 0.02;
the probability of a first leak is strictly smaller because from the second
year each term is weighted by survival to that point. The 100-term result
is 0.01986705; residual risk is bounded by the remaining geometric tail.
This is a counterexample to inevitability, not evidence of a halving rate.

## While the file is online — partial evidence

The [data module](../../src/components/interactive/cyber-lifetime.ts) uses
the years observed, not the cover years. The last complete calendar year
is 2025. No rolling or partial-year observations spliced into these series.

| Measurement | 2021 | 2022 | 2023 | 2024 | 2025 |
| --- | ---: | ---: | ---: | ---: | ---: |
| CrowdStrike, mean eCrime breakout, minutes | 98 | 84 | 62 | 48 | 29 |
| Mandiant, global median dwell, days | 21 | 16 | 10 | 11 | 14 |

- CrowdStrike Global Threat Reports [2023, highlights](https://www.crowdstrike.com/en-us/press-releases/2023-crowdstrike-global-threat-report-reveals-sophisticated-adversaries-re-exploiting-patched-vulnerabilities-moving-beyond-ransomware/),
  [2025, Rise of the Enterprising Adversary](https://www.crowdstrike.com/en-us/blog/crowdstrike-2025-global-threat-report-findings/)
  and [2026, Inside the Evasive Adversary’s Toolbox](https://www.crowdstrike.com/en-us/blog/crowdstrike-2026-global-threat-report-findings/):
  first compromised host to another, not first read, fastest case or incident volume.
- Mandiant M-Trends [2023](https://cloud.google.com/blog/transform/m-trends-2023-lessons-cyberattack-frontlines),
  [2024](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2024),
  [2026](https://cloud.google.com/blog/topics/threat-intelligence/m-trends-2026)
  and [2026 executive foreword](https://cloud.google.com/security/resources/m-trends-executive-edition):
  compromise to discovery, including external reports. Median 122 days in
  the espionage and North Korean IT worker categories. Mix matters.
- Neither vendor sample covers the whole internet. Different populations,
  endpoints and statistics rule out subtracting the lines or estimating the
  effect of AI. No measured annual leak probabilities or joint first-copy and
  effective-stop times.
- The fictional drill holds the four-minute approval delay fixed. With a
  tenfold speed-up for software, detection + approval changes from 300 to
  246 seconds, while time to the first copy falls from 600 to 60 seconds.
  If *every* interval scaled equally, the order would be preserved. The
  automatic pause assumes no further delay: 60 − 6 = 54 seconds. The
  choice of what to suspend and how much disruption to accept is local.
- [Tracebit, Context Bombs](https://agentic.tracebit.com/factory/) and
  [Agents Play Games](https://agentic.tracebit.com/agents-play-games/):
  cross-checked 41/71 vs 0/70 at five minutes, 8 + 2 + 3 = 13/70 by two
  hours, and the prior read in the 104-minute game. The test environments
  do not establish safe exposure periods. The five-minute endpoint is
  exploratory and includes targets other than access to protected records.
- Forecast: use the first independent controlled comparison published by
  31 December 2027 matching targets, model mix, concurrent agent count (at
  least two), time limit, total budget and response team. Compare tripwires
  alone to tripwires with layered decoys. Count a trial as lost if any
  agent reads the protected file before containment or timeout, whichever
  comes first. The prediction is a loss rate strictly below half the control
  rate. No qualifying study or zero baseline losses leaves it open.

## Once an encrypted copy escapes — dated proof output

[Epoch AI, FrontierMath Erdős](https://epoch.ai/benchmarks/frontiermath-erdos#solved-problems),
“Solved problems” and “Methodology”, manually updated 15 December. SHA-256
of retrieved HTML (`?tab=release-date&view=graph`, decompressed, 235419 bytes):
`50b267e59bd01440289aef138c7ded32c925db3bcd5ef0a7a8cc0f5a05a512d4`.
Thomas Bloom selected difficult conjectures, open when assembled in August.
68 statements cover 65 problem numbers. Only one case of 508 (exactly 5)
and one part of 713 (i) appear in this solved list. Count by **statement**
if updating; the IDs in this snapshot uniquely identify the displayed rows.

Extract each dated detail entry once, excluding summary dates. Keep same-day
duplicates. Check the earliest date against each row's summary. Bin by four
consecutive inclusive 28-day intervals ending on the last update. Firsts
deduplicate across *all* intervals. The transcribed multiset of dates and IDs
in the data module matched the HTML: 59 scored + 3 other + 12 outside = 74.

| 2026 | Solutions | Firsts | IDs first listed |
| --- | ---: | ---: | --- |
| 26 Aug–22 Sep | 6 | 5 | 1, 74, 126, 548, 571 |
| 23 Sep–20 Oct | 19 | 12 | 3, 138, 172, 181, 184, 371, 431, 508, 821, 952, 970, 1083 |
| 21 Oct–17 Nov | 12 | 1 | 595 |
| 18 Nov–15 Dec | 37 | 6 | 66, 97, 101, 104, 713, 773 |

The [6 October OpenAI release](https://openai.com/index/sharing-ai-progress-in-mathematics/)
accounts for all 12 outside entries. Dates are runs or public reports, not
discovery timestamps. Repeated solutions are not necessarily different
mathematical methods. Missing submissions, evaluation volume, release timing
and a shrinking pool of open questions all affect these counts.
The chart counts entries on this list, not all successful runs. For example,
the [announcement's additional attempts](https://epoch.ai/latest/announcing-frontiermath-erdos)
include seven successes on #74; these are not seven extra entries in the list.

Separate comparison: only **benchmark** entries, one try per conjecture with
caps of 72 hours and USD 300. [Initial results](https://epoch.ai/latest/announcing-frontiermath-erdos)
give two of 68 (#74, #126), 29 August pre-release GPT-6 Astra, excluding
additional attempts. [December result](https://epoch.ai/models/gpt-6-3-astra)
0.3088235294117647 = 21/68 for GPT-6.3 Astra. The 12–13 December rows
match 21 different statements: six firsts, 15 previously resolved. A score
at fixed limits is not proof time or a measure of discovery in all maths.
Epoch reports offline evaluation and a latest **published** knowledge
cutoff of June 2026, before these results. The methodology flags potential
training contamination for future models. Repeats need not use new methods.
No independent replay of Lean proofs or inference of cryptanalytic progress.

## Scope of the design claim

- [NIST, What Is Post-Quantum Cryptography?](https://www.nist.gov/cybersecurity-and-privacy/what-post-quantum-cryptography)
  discusses long-lived captured ciphertext. The Monday/Wednesday example
  assumes the original encrypted object is retained by another party.
  [5 December joint statement](https://openai.com/index/joint-statement-recent-advances-cryptography/)
  reports separate findings, not a measured rediscovery interval, an immediate
  public threat or a break of NIST PQ standards. In the illustration, both
  groups start together; (11 − 10) weeks × 168 hours/week ÷ 10 = 16.8 hours.
  This assumes immediate warning and equal acceleration of both searches.
- Manifold, observed unresolved 16 December: [Isaac King](https://manifold.markets/IsaacKing/does-p-np)
  0.13626016502999047, 284 traders; [Jack](https://manifold.markets/Jack1/how-will-p-vs-np-be-resolved-before)
  equality 0.07495845620007568, 16 traders, deadline 31 December 2027
  23:59 UTC. Displayed whole percents 14 and 7. Different resolution criteria,
  neither an estimate of practical decryption. [Pass/Lui, p. 1](https://www.cs.cornell.edu/courses/cs6830/2009fa/scribes/lecture5.pdf)
  on one-way functions; [Princeton §5.5 Q&A](https://introcs.cs.princeton.edu/java/55intractability/)
  on the possible cost of a polynomial.
- [NINJAL COJADS manual §1.4, p. 2](https://www2.ninjal.ac.jp/cojads/content/cojads_datamanual.pdf#page=2)
  (Japanese, 2020) describes masking names in transcripts and audio, with
  exceptions. [Oral History Association](https://oralhistory.org/best-practices/)
  on narrator restrictions and preservation. Neither is presented as having
  used the proposed time limits. [AWS, Expiration time for presigned URLs](https://docs.aws.amazon.com/AmazonS3/latest/userguide/using-presigned-url.html)
  checks new requests, not already-started downloads. The backup restore is
  a proposed test of controlled copies, not a claim of global deletion.
- One hour per year for 100 years = 100 hours served. No proportional drop
  in risk assumed. Access can be targeted during class. Offline preservation
  still requires maintenance and access decisions. The archive is invented;
  no recording or community consent is inferred.

Source review, 16 December: first-party pages, PDF sections, direct API and
HTML reads, and local arithmetic. Counts describe the cited samples only.
No estimate of global discovery speed or a community's breach probability.
