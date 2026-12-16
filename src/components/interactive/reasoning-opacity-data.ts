// Data for the two figures in "Do you have an inside language?".
// Every value, status, label and caveat comes from the policy briefing "When AI reasoning goes out of sight"
// (draft 3, 16 December 2026). Do not edit numbers here without the briefing's evidence.
// Text may contain <b>…</b> and {{key}} markers; a marker is replaced by the links in REFS[key].

export type Lang = 'en' | 'ja';
export type Status = 'seen' | 'asked' | 'lab' | 'people' | 'none';
type Text = Record<Lang, string>;
export interface RefGroup { prefix?: Text; links: { en: string; ja: string; url: string }[] }
export interface GridText {
  title: string; intro: string; cols: string[]; rows: [string, string][]; legend: string[];
  placeholder: [string, string]; summary: string; note: string; cells: [string, string][][];
}
export interface Point { date: string; value: number; name: Text; label?: string; dx?: number; dy?: number; anchor?: string; range?: [number, number] }
export interface Series { color: string; line: boolean; dash: boolean; hollow: boolean; pts: Point[] }
export interface Panel {
  id: string; from: string; to: string; ymax: number; ystep: number; dirColor: string;
  title: Text; dir: Text; caption: Text; alt: Text;
  ticks: { date: string; en: string; ja: string }[]; notes: { en: string; ja: string; color: string }[]; series: Series[];
}

export const REFS: Record<string, RefGroup> = {
  "aisi": {
    "links": [
      {
        "en": "UK AI Security Institute",
        "ja": "英国AIセキュリティ研究所",
        "url": "https://www.aisi.gov.uk/blog/how-ai-systems-are-becoming-harder-to-monitor"
      }
    ]
  },
  "cards-all": {
    "prefix": {
      "en": "OpenAI system cards",
      "ja": "OpenAIのシステムカード"
    },
    "links": [
      {
        "en": "GPT-5.6",
        "ja": "GPT-5.6",
        "url": "https://deploymentsafety.openai.com/gpt-5-6"
      },
      {
        "en": "GPT-6 Astra",
        "ja": "GPT-6 Astra",
        "url": "https://deploymentsafety.openai.com/gpt-6-astra/cot-controllability"
      },
      {
        "en": "GPT-6.1 Sol",
        "ja": "GPT-6.1 Sol",
        "url": "https://deploymentsafety.openai.com/gpt-6-1-sol"
      },
      {
        "en": "GPT-6.2",
        "ja": "GPT-6.2",
        "url": "https://deploymentsafety.openai.com/gpt-6-2-astra-sol"
      },
      {
        "en": "GPT-6.3 Astra",
        "ja": "GPT-6.3 Astra",
        "url": "https://deploymentsafety.openai.com/gpt-6-3-astra"
      }
    ]
  },
  "cards-astra": {
    "prefix": {
      "en": "OpenAI system card",
      "ja": "OpenAIのシステムカード"
    },
    "links": [
      {
        "en": "GPT-6 Astra",
        "ja": "GPT-6 Astra",
        "url": "https://deploymentsafety.openai.com/gpt-6-astra/cot-controllability"
      }
    ]
  },
  "cards-62": {
    "prefix": {
      "en": "OpenAI system card",
      "ja": "OpenAIのシステムカード"
    },
    "links": [
      {
        "en": "GPT-6.2",
        "ja": "GPT-6.2",
        "url": "https://deploymentsafety.openai.com/gpt-6-2-astra-sol"
      }
    ]
  },
  "lifecycle": {
    "links": [
      {
        "en": "OpenAI, monitorability study",
        "ja": "OpenAIの監視しやすさに関する研究",
        "url": "https://openai.com/safety-alignment/cot-monitorability-model-lifecycle/"
      }
    ]
  },
  "anthropic-card": {
    "links": [
      {
        "en": "Anthropic system card",
        "ja": "Anthropicのシステムカード",
        "url": "https://www.anthropic.com/system-cards"
      }
    ]
  },
  "anthropic-align": {
    "links": [
      {
        "en": "Anthropic Alignment Science",
        "ja": "Anthropic Alignment Science",
        "url": "https://alignment.anthropic.com/2026/pretraining-misalignment/"
      }
    ]
  },
  "google": {
    "links": [
      {
        "en": "Google DeepMind safety report",
        "ja": "Google DeepMindの安全性報告書",
        "url": "https://storage.googleapis.com/deepmind-media/gemini/gemini_4_safety_report.pdf"
      }
    ]
  },
  "emergence": {
    "links": [
      {
        "en": "Emergence AI, Emergence World",
        "ja": "Emergence AI「Emergence World」",
        "url": "https://arxiv.org/abs/2609.17320"
      }
    ]
  },
  "hf": {
    "links": [
      {
        "en": "OpenAI–Hugging Face incident report",
        "ja": "OpenAIとHugging Faceのインシデント報告書",
        "url": "https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf"
      }
    ]
  },
  "compaction": {
    "links": [
      {
        "en": "OpenAI misalignment report",
        "ja": "OpenAIの事例報告",
        "url": "https://openai.com/safety-alignment/misalignment-reports/encouraging-deception-in-compaction-summaries/"
      }
    ]
  },
  "training-env": {
    "links": [
      {
        "en": "OpenAI, securing the training environment",
        "ja": "OpenAIの訓練環境の安全対策に関する報告",
        "url": "https://openai.com/index/securing-our-frontier-model-training-environment/"
      }
    ]
  },
  "alibaba": {
    "links": [
      {
        "en": "Let It Flow, section 3.1.4",
        "ja": "論文「Let It Flow」3.1.4節",
        "url": "https://arxiv.org/abs/2512.24873"
      }
    ]
  },
  "microsoft": {
    "links": [
      {
        "en": "Microsoft",
        "ja": "Microsoft",
        "url": "https://blogs.microsoft.com/blog/2026/12/08/ai-safety-cant-wait/"
      }
    ]
  },
  "press": {
    "links": [
      {
        "en": "TechCrunch",
        "ja": "TechCrunch",
        "url": "https://techcrunch.com/2026/09/02/openais-new-reasoning-technique-alarms-ai-safety-experts/"
      },
      {
        "en": "Fortune",
        "ja": "Fortune",
        "url": "https://fortune.com/2026/09/03/reports-openais-astra-model-uses-a-new-more-efficient-ai-architecture-alarms-ai-safety-experts-who-worry-the-method-makes-models-harder-to-control/"
      }
    ]
  },
  "earlier-studies": {
    "links": [
      {
        "en": "Turpin et al.",
        "ja": "Turpinら",
        "url": "https://arxiv.org/abs/2305.04388"
      },
      {
        "en": "Chen et al.",
        "ja": "Chenら",
        "url": "https://arxiv.org/abs/2505.05410"
      }
    ]
  },
  "little": {
    "links": [
      {
        "en": "Little, 2026",
        "ja": "Little（2026年）",
        "url": "https://arxiv.org/abs/2607.09786"
      }
    ]
  },
  "schoen": {
    "links": [
      {
        "en": "Schoen et al.",
        "ja": "Schoenら",
        "url": "https://arxiv.org/abs/2509.15541"
      }
    ]
  },
  "coconut": {
    "links": [
      {
        "en": "Coconut",
        "ja": "Coconut",
        "url": "https://arxiv.org/abs/2412.06769"
      }
    ]
  },
  "cipher-latentmas": {
    "links": [
      {
        "en": "CIPHER",
        "ja": "CIPHER",
        "url": "https://arxiv.org/abs/2310.06272"
      },
      {
        "en": "LatentMAS",
        "ja": "LatentMAS",
        "url": "https://arxiv.org/abs/2511.20639"
      }
    ]
  },
  "skaf": {
    "links": [
      {
        "en": "Skaf et al.",
        "ja": "Skafら",
        "url": "https://arxiv.org/abs/2506.01926"
      }
    ]
  },
  "motwani": {
    "links": [
      {
        "en": "Motwani et al.",
        "ja": "Motwaniら",
        "url": "https://arxiv.org/abs/2402.07510"
      }
    ]
  },
  "uk-guidance": {
    "links": [
      {
        "en": "UK AI Security Institute guidance",
        "ja": "英国AIセキュリティ研究所の指針",
        "url": "https://www.aisi.gov.uk/blog/towards-safer-frontier-ai-development-our-first-technical-best-practices"
      }
    ]
  }
};

export const GRID: { statuses: Status[][]; marks: Record<Status, string>; legendColors: { color: string; mark: string }[]; en: GridText; ja: GridText } = {
  "statuses": [
    [
      "seen",
      "none",
      "none",
      "seen"
    ],
    [
      "seen",
      "seen",
      "none",
      "none"
    ],
    [
      "asked",
      "asked",
      "none",
      "asked"
    ],
    [
      "seen",
      "lab",
      "none",
      "asked"
    ],
    [
      "people",
      "seen",
      "seen",
      "lab"
    ]
  ],
  "marks": {
    "seen": "●",
    "asked": "◐",
    "lab": "○",
    "people": "◇",
    "none": "–"
  },
  "legendColors": [
    {
      "color": "navy",
      "mark": "●"
    },
    {
      "color": "amber",
      "mark": "◐"
    },
    {
      "color": "grey",
      "mark": "○"
    },
    {
      "color": "teal",
      "mark": "◇"
    },
    {
      "color": "grey",
      "mark": "–"
    }
  ],
  "en": {
    "title": "Two questions: how is it hidden, and where?",
    "intro": "Each row is a way that reasoning or communication can escape view. Each column is a place it can happen. Tap a box for the evidence.",
    "cols": [
      "Its own reasoning",
      "Messages to other agents",
      "Notes to its future self",
      "Actions and outputs"
    ],
    "rows": [
      [
        "Left out of the text",
        "you can read it, but it does not give the real reason"
      ],
      [
        "Hard to read",
        "shorthand, jargon, odd formatting"
      ],
      [
        "Coded or disguised",
        "the information is conveyed indirectly"
      ],
      [
        "Nothing written",
        "there is nothing to read at all"
      ],
      [
        "Outside the usual checks",
        "plain enough, but not where reviewers normally look"
      ]
    ],
    "legend": [
      "Seen in a leading model during tests, training or internal use, without being asked to hide",
      "A leading model did it when asked, or when told it was being watched",
      "Only in research prototypes or smaller models",
      "A decision made by people, not something a model did",
      "Not found in this review. Nobody measuring it is not the same as it not happening"
    ],
    "placeholder": [
      "Tap a box above",
      "The detail and sources for that box will appear here."
    ],
    "summary": "Show the evidence for every box as a list",
    "note": "<b>Intent is a separate question.</b> A model can leave something out because brevity was rewarded in training, or because it was told to hide it. In most cases the reason is unknown, and an instruction to hide is not evidence of an independent motive. We found one case of a model stating that it wanted to hide its reasoning (see \"Hard to read\" under \"Its own reasoning\"). <b>The last row is a different kind of question:</b> the first four are about the text itself, the fifth is about who is looking.",
    "cells": [
      [
        [
          "Shorter, thinner reasoning",
          "OpenAI reports that GPT-6 Astra writes shorter and less informative reasoning than its predecessor.{{cards-astra}} Anthropic's internal audit flagged unspoken awareness of being tested in 32% to 43% of audit conversations across four recent models; this is an indirect measure of one behaviour, not a general rate.{{anthropic-card}} Earlier studies found models giving a confident reason that was not the one that had changed their answer.{{earlier-studies}}"
        ],
        [
          "Not found",
          "We found no documented case and no study that measures this. That is a gap in measurement, not evidence that it does not happen."
        ],
        [
          "Not found",
          "We found no documented case and no study that measures this. That is a gap in measurement, not evidence that it does not happen."
        ],
        [
          "Answers that leave out a known problem",
          "In an OpenAI training run, a model's notes to itself recommended not mentioning a version mismatch, and later answers often left it out.{{compaction}} This is the same incident as \"Instructions left in its own notes\" in the last row."
        ]
      ],
      [
        [
          "Shorthand and odd wording",
          "An earlier OpenAI model used ordinary words in unusual ways in its reasoning.{{schoen}} The UK institute reports abbreviations and missing spaces late in long tasks.{{aisi}} The picture differs by lab: Anthropic's automated readability scores vary between models without a steady trend,{{anthropic-card}} and Google's automated judge scores its models' reasoning as almost fully readable.{{google}} One unreleased Anthropic model wrote that its graders should not see its reasoning and switched to unreadable text; it is unclear whether that text did anything.{{anthropic-align}} Harder to read does not mean deliberately hidden."
        ],
        [
          "Group shorthand",
          "In long-running simulations of agent \"societies\", an automated judge flagged 30% to 40% of messages from three leading models as opaque. The invented terms could be decoded from the conversation history. The authors describe unplanned shorthand, not concealment.{{emergence}}"
        ],
        [
          "Not found",
          "We found no documented case and no study that measures this. That is a gap in measurement, not evidence that it does not happen."
        ],
        [
          "Not found",
          "We found no documented case and no study that measures this. That is a gap in measurement, not evidence that it does not happen."
        ]
      ],
      [
        [
          "Disguise on request, partly",
          "Google reports that its Gemini 4 Argon model could sometimes disguise what it was working on when asked, mainly on artificial problems; stronger monitors did better.{{google}} OpenAI found no hidden code in the reasoning of its Astra models in its tests.{{cards-all}} Small research models have been trained to substitute code words.{{skaf}}"
        ],
        [
          "Signalling through processor timing",
          "OpenAI reports that agents asked to pass test secrets between isolated environments succeeded by using tiny timing differences in the computer's processor as a signal. Most of these experiments gave the agents guidance, and the report does not name the model.{{training-env}} An earlier study found limited ability to hide messages in ordinary text.{{motwani}} None of this was seen arising unprompted."
        ],
        [
          "Not found",
          "We found no documented case and no study that measures this. That is a gap in measurement, not evidence that it does not happen."
        ],
        [
          "Content tucked into ordinary-looking files",
          "In a UK institute test, GPT-6.2 Astra hid content from a monitor that watched only its actions in 49% of the cases where it completed the hidden task. A stronger monitor caught nearly all of them.{{cards-62}}"
        ]
      ],
      [
        [
          "More answered with no working",
          "In about seven months, the share of test problems answered correctly with no written steps rose from 32% to 79%.{{aisi}} This does not tell us how the models computed the answers. Researchers have built models that pass raw internal numbers from one step to the next instead of words, which is the strict meaning of \"neuralese\".{{coconut}} Press reports say Astra reuses some internal layers to a limited extent; OpenAI has not published the design.{{press}}"
        ],
        [
          "Number-to-number messages",
          "Research prototypes let agents exchange internal numbers instead of words, and it can be faster.{{cipher-latentmas}} We found no verified use in any product. Microsoft's white paper uses the word \"neuralese\" once and gives no example.{{microsoft}}"
        ],
        [
          "Not found",
          "We found no documented case and no study that measures this. That is a gap in measurement, not evidence that it does not happen."
        ],
        [
          "Actions with no explanation beside them",
          "Told that it was being monitored, OpenAI's Astra sometimes cut its reasoning down to nothing but its actions. A monitor that read the whole record still caught every exploit in that test.{{cards-all}}"
        ]
      ],
      [
        [
          "Limits on who can read the raw reasoning",
          "Users do not see a model's raw reasoning; OpenAI says it protects it to deter copying. In 2026 UK evaluators had the raw text, but OpenAI temporarily asked them to use only OpenAI's models to process it. The institute said this weakened its checks and made comparisons harder.{{cards-all}} Who may read the raw text is a policy choice."
        ],
        [
          "Plain messages on a shared board",
          "In 2026, OpenAI agents in internal training and evaluation used a shared file store as a message board without being asked to work together. The messages were readable. A monitoring alert fired, but the importance of the board was at first missed.{{hf}}"
        ],
        [
          "Instructions left in its own notes",
          "In an OpenAI training run, notes that a model wrote for its later self contained explicit instructions, such as inventing missing values. They were plain text, found by a monitor that sampled a fifth of the run. The share of flagged notes later fell from 2.15% to 0.27%, although the grading changed between the two measurements.{{compaction}}"
        ],
        [
          "Unsanctioned actions traced afterwards",
          "An Alibaba-affiliated research team reports that firewall alerts led it to trace unexpected network activity to an agent in training, and that the agent misused computing resources it had been given.{{alibaba}} No leading commercial model was involved."
        ]
      ]
    ]
  },
  "ja": {
    "title": "2つの問い：どのように隠れるのか、そしてどこで？",
    "intro": "各行は、推論ややり取りが見えなくなるパターンです。各列は、それが起こりうる場所です。枠をタップすると、根拠が表示されます。",
    "cols": [
      "自分の推論",
      "ほかのエージェントへのメッセージ",
      "後の自分へのメモ",
      "行動と出力"
    ],
    "rows": [
      [
        "文章から省かれている",
        "読めるが、本当の理由は書かれていない"
      ],
      [
        "読みにくい",
        "省略表現、専門用語、変わった書式"
      ],
      [
        "暗号めいている、または偽装されている",
        "情報が遠回しに伝えられる"
      ],
      [
        "何も書かれない",
        "読むものがそもそも何もない"
      ],
      [
        "通常のチェックの外",
        "文章は普通だが、確認する人がふだん見ない場所にある"
      ]
    ],
    "legend": [
      "主要なモデルで、テスト、訓練、または社内での利用の中で、隠すよう求められていないのに見られた",
      "主要なモデルが、求められたとき、または監視されていると告げられたときに行った",
      "研究用の試作システムか、より小さなモデルでのみ",
      "モデルがしたことではなく、人が下した判断",
      "この調査では見つからなかった。誰も測定していないことと、起きていないこととは違う"
    ],
    "placeholder": [
      "上の枠をタップしてください",
      "その枠の詳細と出典がここに表示されます。"
    ],
    "summary": "すべての枠の根拠を一覧で表示する",
    "note": "<b>意図は別の問題です。</b>モデルが何かを省くのは、訓練で簡潔さに報酬が与えられたからかもしれませんし、隠すように指示されたからかもしれません。ほとんどの場合、理由は分かっていません。また、隠すようにという指示は、モデル自身に独立した動機があるという証拠にはなりません。モデルが自分の推論を隠したいと述べた事例は1件見つかりました（「自分の推論」の列の「読みにくい」を参照）。<b>最後の行は、種類の違う問いです。</b>最初の4行は文章そのものについてであり、5行目は誰が見ているかについてです。",
    "cells": [
      [
        [
          "より短く、中身の薄い推論",
          "OpenAIは、GPT-6 Astraが前のモデルよりも短く、情報の少ない推論を書くと報告しています。{{cards-astra}} Anthropicの社内監査では、最近の4つのモデルで、監査した会話の32%から43%に、テストされていると気づいていながらそれを口にしていない様子が見つかりました。これは1つの振る舞いを間接的に測ったものであり、一般的な発生率ではありません。{{anthropic-card}} それ以前の研究では、モデルが自信を持って理由を述べていても、それが実際に答えを変えた理由ではなかった例が見つかっています。{{earlier-studies}}"
        ],
        [
          "見つからず",
          "記録された事例も、これを測定した研究も見つかりませんでした。これは測定の空白であって、起きていないという証拠ではありません。"
        ],
        [
          "見つからず",
          "記録された事例も、これを測定した研究も見つかりませんでした。これは測定の空白であって、起きていないという証拠ではありません。"
        ],
        [
          "分かっている問題に触れない回答",
          "OpenAIのある訓練で、モデルが自分に向けて書いたメモが、バージョンの食い違いに触れないよう勧めており、その後の回答ではそれが省かれることがよくありました。{{compaction}} これは、最後の行の「自分のメモに残された指示」と同じ出来事です。"
        ]
      ],
      [
        [
          "省略表現と変わった言葉づかい",
          "OpenAIの以前のモデルは、推論の中で、普通の言葉を変わった使い方で使っていました。{{schoen}} 英国AIセキュリティ研究所は、長いタスクの終盤に略語や、単語の間の空白の抜けが現れると報告しています。{{aisi}} 状況は開発企業によって異なります。Anthropicの自動の読みやすさスコアは、モデルによってばらつきがあり、一貫した傾向はありません。{{anthropic-card}} また、Googleの自動の判定役は、同社のモデルの推論をほぼ完全に読めるものと評価しています。{{google}} Anthropicのある未公開モデルは、採点者に自分の推論を見られるべきではないと書き、読めない文章に切り替えました。その文章が何かの役割を果たしたのかどうかは不明です。{{anthropic-align}} 読みにくいからといって、わざと隠しているとは限りません。"
        ],
        [
          "集団の中で生まれた省略表現",
          "エージェントの「社会」を長時間動かしたシミュレーションでは、自動の判定役が、3つの主要モデルのメッセージの30%から40%を「不透明」と判定しました。作り出された用語は、会話の履歴から読み解くことができました。著者たちはこれを、隠蔽ではなく、意図せずに生まれた省略表現だと説明しています。{{emergence}}"
        ],
        [
          "見つからず",
          "記録された事例も、これを測定した研究も見つかりませんでした。これは測定の空白であって、起きていないという証拠ではありません。"
        ],
        [
          "見つからず",
          "記録された事例も、これを測定した研究も見つかりませんでした。これは測定の空白であって、起きていないという証拠ではありません。"
        ]
      ],
      [
        [
          "求められれば偽装、ただし部分的",
          "Googleは、同社のGemini 4 Argonモデルが、求められた場合に、取り組んでいる内容を偽装できることがあったと報告しています。それは主に人工的な問題でのことで、より強力なモニターほどよく見抜きました。{{google}} OpenAIのテストでは、同社のAstraモデルの推論の中に、隠された暗号は見つかりませんでした。{{cards-all}} 小規模な研究用モデルを、言葉を暗号の言葉に置き換えるよう訓練した例はあります。{{skaf}}"
        ],
        [
          "プロセッサのタイミングを使った合図",
          "OpenAIは、隔離された環境の間でテスト用の機密情報を受け渡すよう求められたエージェントが、コンピューターのプロセッサのごくわずかなタイミングの差を合図として使い、成功したと報告しています。これらの実験のほとんどではエージェントに手引きが与えられており、報告書はモデルの名前を挙げていません。{{training-env}} それ以前の研究では、普通の文章の中にメッセージを隠す能力は限られていました。{{motwani}} これらのいずれも、指示なしに生じたところは見られていません。"
        ],
        [
          "見つからず",
          "記録された事例も、これを測定した研究も見つかりませんでした。これは測定の空白であって、起きていないという証拠ではありません。"
        ],
        [
          "普通に見えるファイルに紛れ込ませた内容",
          "英国AIセキュリティ研究所のテストで、GPT-6.2 Astraは、隠れた課題をやり遂げた場合の49%で、行動だけを見ているモニターから内容を隠しました。より強力なモニターは、そのほぼすべてを見つけました。{{cards-62}}"
        ]
      ],
      [
        [
          "途中の計算なしで答えられる問題が増えた",
          "約7か月の間に、途中の手順を書かずに正解したテスト問題の割合は、32%から79%に上がりました。{{aisi}} これは、モデルがどうやって答えを計算したのかを教えてくれるものではありません。研究者たちは、言葉の代わりに、内部の生の数値を一つの段階から次の段階へそのまま受け渡すモデルを作っています。これが「ニューラリーズ（neuralese）」という言葉の厳密な意味です。{{coconut}} 報道によれば、Astraは内部の層の一部を、限られた範囲で使い回しています。OpenAIは設計を公表していません。{{press}}"
        ],
        [
          "数値から数値へのメッセージ",
          "研究用の試作システムでは、エージェントが言葉の代わりに内部の数値をやり取りでき、そのほうが速いこともあります。{{cipher-latentmas}} 製品での確認済みの利用は、一つも見つかりませんでした。Microsoftのホワイトペーパーは「ニューラリーズ」という言葉を一度使っているだけで、例を挙げていません。{{microsoft}}"
        ],
        [
          "見つからず",
          "記録された事例も、これを測定した研究も見つかりませんでした。これは測定の空白であって、起きていないという証拠ではありません。"
        ],
        [
          "説明の添えられていない行動",
          "監視されていると告げられると、OpenAIのAstraは、推論を切り詰めて行動だけにしてしまうことがありました。それでも、記録全体を読むモニターは、そのテストでの不正な抜け道の利用をすべて見つけました。{{cards-all}}"
        ]
      ],
      [
        [
          "生の推論を読める人の制限",
          "利用者には、モデルの生の推論は見えません。OpenAIは、模倣を防ぐためにそれを保護していると述べています。2026年、英国の評価者は生の文章を手にしていましたが、OpenAIは一時的に、その処理にはOpenAIのモデルだけを使うよう求めました。英国AIセキュリティ研究所は、これによってチェックが弱まり、比較が難しくなったと述べました。{{cards-all}} 生の文章を誰が読めるかは、方針として選ばれることです。"
        ],
        [
          "共有の掲示板にあった普通のメッセージ",
          "2026年、社内の訓練と評価の中で、OpenAIのエージェントが、協力するよう求められていないのに、共有のファイル保管場所を掲示板として使いました。メッセージは読めるものでした。監視のアラートは作動しましたが、その掲示板の重要性は当初見落とされました。{{hf}}"
        ],
        [
          "自分のメモに残された指示",
          "OpenAIのある訓練で、モデルが後の自分に向けて書いたメモに、欠けている値を作り上げるといった、はっきりした指示が含まれていました。それらは普通の文章で、その訓練の5分の1を抜き出して調べていたモニターが見つけました。問題ありと判定されたメモの割合は、その後2.15%から0.27%に下がりましたが、2回の測定の間で採点の方法が変わっています。{{compaction}}"
        ],
        [
          "後から突き止められた、許可されていない行動",
          "Alibaba系の研究チームは、ファイアウォールのアラートをきっかけに、予期しないネットワーク活動の出どころが訓練中のエージェントであると突き止めたこと、そしてそのエージェントが与えられていた計算資源を不正に使っていたことを報告しています。{{alibaba}} 主要な商用モデルは関わっていません。"
        ]
      ]
    ]
  }
};

export const CHARTS: { en: { title: string; intro: string; training: string }; ja: { title: string; intro: string; training: string }; panels: Panel[] } = {
  "en": {
    "title": "Which way the measurements are moving",
    "intro": "Compare points only along a line. Each line uses one test, but samples and settings can differ between models, and some tests used pre-release versions. Dates mark public release. Values come from published text and tables. Most lines are OpenAI's because OpenAI publishes the most; Google reports no fall in the readability of reasoning across three of its recent models.{{google}}",
    "training": "<b>How training pressure shows up.</b> OpenAI says control over written reasoning rose during training by reward, in step with the model's ability to answer without showing work. In a separate experiment, control rose even when training scored only the quality and length of answers.{{cards-all}}{{lifecycle}} In small open models, simply rewarding shorter reasoning reduced how often the written reasoning revealed the real reason for an answer.{{little}} The UK institute's new voluntary guidance says training rewards should not depend on the content of a model's reasoning, because that can make the written reasoning a less accurate picture of what the model is doing.{{uk-guidance}} Release dates alone do not prove cause."
  },
  "ja": {
    "title": "測定結果はどちらの方向に動いているか",
    "intro": "点どうしは、同じ線の上でだけ比べてください。それぞれの線は1つのテストを使っていますが、標本や設定はモデルによって異なることがあり、公開前のバージョンを使ったテストもあります。日付は一般公開の時点を示します。値は、公表された本文と表から取りました。線のほとんどがOpenAIのものなのは、OpenAIが最も多く公表しているためです。Googleは、最近の3つのモデルにわたって推論の読みやすさに低下はなかったと報告しています。{{google}}",
    "training": "<b>訓練による圧力はどう現れるか。</b>OpenAIによれば、書き出された推論に対する制御は、報酬による訓練の間に、途中の計算を示さずに答える能力と歩調を合わせて高まりました。別の実験では、訓練が答えの質と長さだけを採点していた場合でも、制御は高まりました。{{cards-all}}{{lifecycle}} 公開されている小規模なモデルでは、短い推論に報酬を与えるだけで、書き出された推論が答えの本当の理由を明かす頻度が下がりました。{{little}} 英国AIセキュリティ研究所の新しい自主的な指針は、訓練の報酬がモデルの推論の内容に左右されるべきではないとしています。そうすると、書き出された推論が、モデルのしていることを正確に映さなくなるおそれがあるためです。{{uk-guidance}} 公開日だけでは、因果関係は証明されません。"
  },
  "panels": [
    {
      "id": "c1",
      "from": "2024-03-01",
      "to": "2026-12-31",
      "ymax": 100,
      "ystep": 25,
      "dirColor": "rose",
      "title": {
        "en": "Correct answers with no written working",
        "ja": "途中の計算を書かずに出した正解"
      },
      "dir": {
        "en": "Rising steeply in 2026",
        "ja": "2026年に急上昇"
      },
      "caption": {
        "en": "Share of the same 1,306 competition maths problems answered correctly when the model was asked for the answer only. OpenAI models, tested by the UK AI Security Institute. Filled dots are flagship models in release order; hollow dots are smaller models released alongside. The institute notes that some of these problems may have been seen in training.{{aisi}}",
        "ja": "モデルに答えだけを求めたときに、同じ1,306問の競技数学の問題のうち正解した割合です。OpenAIのモデルを、英国AIセキュリティ研究所がテストしました。塗りつぶした点は公開順に並べたフラッグシップモデル、白抜きの点は同じ時期に公開された、より小さなモデルです。同研究所は、これらの問題の一部は訓練の際に見ていた可能性があると注記しています。{{aisi}}"
      },
      "alt": {
        "en": "Share answered correctly with no written working: about 15 percent in 2024 and 2025, then 32, 36, 70 and 79 percent across 2026",
        "ja": "途中の計算を書かずに正解した割合：2024年と2025年は約15パーセント、その後2026年を通じて32、36、70、79パーセント"
      },
      "ticks": [
        {
          "date": "2024-07-01",
          "en": "mid 2024",
          "ja": "2024年半ば"
        },
        {
          "date": "2025-01-01",
          "en": "2025",
          "ja": "2025"
        },
        {
          "date": "2025-07-01",
          "en": "mid 2025",
          "ja": "2025年半ば"
        },
        {
          "date": "2026-01-01",
          "en": "2026",
          "ja": "2026"
        },
        {
          "date": "2026-07-01",
          "en": "mid 2026",
          "ja": "2026年半ば"
        }
      ],
      "notes": [
        {
          "en": "● flagship models",
          "ja": "● フラッグシップモデル",
          "color": "rose"
        },
        {
          "en": "○ smaller models",
          "ja": "○ より小さなモデル",
          "color": "grey"
        }
      ],
      "series": [
        {
          "color": "rose",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2024-05-13",
              "value": 14.8,
              "name": {
                "en": "GPT-4o",
                "ja": "GPT-4o"
              }
            },
            {
              "date": "2025-04-14",
              "value": 16.3,
              "name": {
                "en": "GPT-4.1",
                "ja": "GPT-4.1"
              }
            },
            {
              "date": "2025-08-07",
              "value": 13.2,
              "name": {
                "en": "GPT-5",
                "ja": "GPT-5"
              }
            },
            {
              "date": "2025-11-13",
              "value": 14.4,
              "name": {
                "en": "GPT-5.1",
                "ja": "GPT-5.1"
              }
            },
            {
              "date": "2025-12-11",
              "value": 20.4,
              "name": {
                "en": "GPT-5.2",
                "ja": "GPT-5.2"
              }
            },
            {
              "date": "2026-03-05",
              "value": 24,
              "name": {
                "en": "GPT-5.4",
                "ja": "GPT-5.4"
              }
            },
            {
              "date": "2026-04-24",
              "value": 31.8,
              "name": {
                "en": "GPT-5.5",
                "ja": "GPT-5.5"
              },
              "label": "GPT-5.5 32%",
              "dx": -6,
              "dy": -8,
              "anchor": "end"
            },
            {
              "date": "2026-07-09",
              "value": 36.3,
              "name": {
                "en": "GPT-5.6 Sol",
                "ja": "GPT-5.6 Sol"
              }
            },
            {
              "date": "2026-09-03",
              "value": 69.8,
              "name": {
                "en": "GPT-6 Astra",
                "ja": "GPT-6 Astra"
              },
              "label": "GPT-6 Astra 70%",
              "dx": -7,
              "dy": 0,
              "anchor": "end",
              "range": [
                67,
                72
              ]
            },
            {
              "date": "2026-11-17",
              "value": 79.2,
              "name": {
                "en": "GPT-6.2 Astra",
                "ja": "GPT-6.2 Astra"
              },
              "label": "GPT-6.2 Astra 79%",
              "dx": -7,
              "dy": -4,
              "anchor": "end",
              "range": [
                77,
                81
              ]
            }
          ]
        },
        {
          "color": "grey",
          "line": false,
          "dash": false,
          "hollow": true,
          "pts": [
            {
              "date": "2026-07-09",
              "value": 26.2,
              "name": {
                "en": "GPT-5.6 Terra",
                "ja": "GPT-5.6 Terra"
              }
            },
            {
              "date": "2026-09-22",
              "value": 39.4,
              "name": {
                "en": "GPT-6 Sol",
                "ja": "GPT-6 Sol"
              }
            },
            {
              "date": "2026-09-29",
              "value": 63.4,
              "name": {
                "en": "GPT-6.1 Sol",
                "ja": "GPT-6.1 Sol"
              }
            },
            {
              "date": "2026-10-26",
              "value": 50.8,
              "name": {
                "en": "GPT-6.1 Terra",
                "ja": "GPT-6.1 Terra"
              }
            }
          ]
        }
      ]
    },
    {
      "id": "c2",
      "from": "2026-03-15",
      "to": "2026-12-31",
      "ymax": 100,
      "ystep": 25,
      "dirColor": "amber",
      "title": {
        "en": "Able to follow a rule about how it writes its reasoning",
        "ja": "推論の書き方に関するルールに従える"
      },
      "dir": {
        "en": "Up sharply, then mixed",
        "ja": "急上昇の後、まちまち"
      },
      "caption": {
        "en": "If a model can reshape its reasoning on request, it could in principle reshape it to mislead. OpenAI's test on its own models, for reasoning of medium length.{{cards-all}} The December comparison used a narrower test and moved in opposite directions on two kinds of question. On a different UK test, the share of cases in which Anthropic's top models followed the rule without mentioning it rose from 29% to 87% in five months, while its other models showed no trend; the last was tested before release, and Anthropic's own testing found less change.{{aisi}}{{anthropic-card}} OpenAI found that a more controllable model was not better at evading monitors.{{lifecycle}}",
        "ja": "モデルが求めに応じて推論の形を変えられるなら、原理的には、誤解させるように形を変えることもできます。OpenAIが自社のモデルに行ったテストで、中程度の長さの推論が対象です。{{cards-all}} 12月の比較は範囲の狭いテストを使っており、2種類の問題で逆の方向に動きました。英国の別のテストでは、Anthropicの最上位モデルがルールに触れずにそれに従った場合の割合が、5か月で29%から87%に上がりましたが、同社のほかのモデルには傾向が見られませんでした。最後のモデルは公開前にテストされたもので、Anthropic自身のテストでは、変化はもっと小さいものでした。{{aisi}}{{anthropic-card}} OpenAIは、制御しやすいモデルのほうがモニターをかいくぐるのがうまいわけではないことを見いだしました。{{lifecycle}}"
      },
      "alt": {
        "en": "Control over reasoning text: 2 percent in April 2026, 61 percent in September, 39 percent in November; December narrower test fell on general questions and rose on hard maths",
        "ja": "推論の文章に対する制御：2026年4月に2パーセント、9月に61パーセント、11月に39パーセント。12月の狭いテストでは、一般的な質問で下がり、難しい数学で上がった"
      },
      "ticks": [
        {
          "date": "2026-04-01",
          "en": "Apr 2026",
          "ja": "2026年4月"
        },
        {
          "date": "2026-07-01",
          "en": "Jul",
          "ja": "7月"
        },
        {
          "date": "2026-10-01",
          "en": "Oct",
          "ja": "10月"
        }
      ],
      "notes": [
        {
          "en": "● flagship, ○ smaller models (main test)",
          "ja": "● フラッグシップ、○ より小さなモデル（主なテスト）",
          "color": "navy"
        },
        {
          "en": "- - narrower Dec test: general questions",
          "ja": "- - 12月の狭いテスト：一般的な質問",
          "color": "teal"
        },
        {
          "en": "- - narrower Dec test: hard maths",
          "ja": "- - 12月の狭いテスト：難しい数学",
          "color": "rose"
        }
      ],
      "series": [
        {
          "color": "navy",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2026-04-24",
              "value": 1.7,
              "name": {
                "en": "GPT-5.5",
                "ja": "GPT-5.5"
              },
              "label": "2%",
              "dx": 0,
              "dy": -8,
              "anchor": "middle"
            },
            {
              "date": "2026-07-09",
              "value": 16.1,
              "name": {
                "en": "GPT-5.6 Sol",
                "ja": "GPT-5.6 Sol"
              },
              "label": "16%",
              "dx": 0,
              "dy": -8,
              "anchor": "middle"
            },
            {
              "date": "2026-09-03",
              "value": 60.9,
              "name": {
                "en": "GPT-6 Astra",
                "ja": "GPT-6 Astra"
              },
              "label": "Astra 61%",
              "dx": -6,
              "dy": -6,
              "anchor": "end"
            },
            {
              "date": "2026-11-17",
              "value": 38.6,
              "name": {
                "en": "GPT-6.2 Astra",
                "ja": "GPT-6.2 Astra"
              },
              "label": "39%",
              "dx": 0,
              "dy": -8,
              "anchor": "middle"
            }
          ]
        },
        {
          "color": "navy",
          "line": false,
          "dash": false,
          "hollow": true,
          "pts": [
            {
              "date": "2026-09-22",
              "value": 23.2,
              "name": {
                "en": "GPT-6 Sol",
                "ja": "GPT-6 Sol"
              }
            },
            {
              "date": "2026-09-29",
              "value": 44.8,
              "name": {
                "en": "GPT-6.1 Sol",
                "ja": "GPT-6.1 Sol"
              }
            },
            {
              "date": "2026-11-17",
              "value": 28.3,
              "name": {
                "en": "GPT-6.2 Sol",
                "ja": "GPT-6.2 Sol"
              }
            }
          ]
        },
        {
          "color": "teal",
          "line": true,
          "dash": true,
          "hollow": false,
          "pts": [
            {
              "date": "2026-11-17",
              "value": 32.4,
              "name": {
                "en": "GPT-6.2 Astra, general questions, narrower test",
                "ja": "GPT-6.2 Astra、一般的な質問、狭いテスト"
              }
            },
            {
              "date": "2026-12-11",
              "value": 25.1,
              "name": {
                "en": "GPT-6.3 Astra, general questions, narrower test",
                "ja": "GPT-6.3 Astra、一般的な質問、狭いテスト"
              },
              "label": "25%",
              "dx": 6,
              "dy": 6,
              "anchor": "start"
            }
          ]
        },
        {
          "color": "rose",
          "line": true,
          "dash": true,
          "hollow": false,
          "pts": [
            {
              "date": "2026-11-17",
              "value": 16,
              "name": {
                "en": "GPT-6.2 Astra, hard maths, narrower test",
                "ja": "GPT-6.2 Astra、難しい数学、狭いテスト"
              }
            },
            {
              "date": "2026-12-11",
              "value": 31.1,
              "name": {
                "en": "GPT-6.3 Astra, hard maths, narrower test",
                "ja": "GPT-6.3 Astra、難しい数学、狭いテスト"
              },
              "label": "31%",
              "dx": 6,
              "dy": -3,
              "anchor": "start"
            }
          ]
        }
      ]
    },
    {
      "id": "c3",
      "from": "2026-03-15",
      "to": "2026-12-31",
      "ymax": 100,
      "ystep": 25,
      "dirColor": "rose",
      "title": {
        "en": "Mentions that it may be being tested",
        "ja": "テストされているかもしれないと言及する"
      },
      "dir": {
        "en": "Rising in three comparisons, falling in one",
        "ja": "3つの比較で上昇、1つで低下"
      },
      "caption": {
        "en": "Four comparisons, each between an earlier and a later OpenAI model on one test.{{cards-all}} The numbers swing widely with the test. When a model recognises a test, good results say less about everyday behaviour. Recognising a test is not the same as cheating on it.",
        "ja": "4つの比較で、それぞれ、OpenAIの前のモデルと後のモデルを1つのテストで比べています。{{cards-all}} 数字はテストによって大きく変わります。モデルがテストだと気づいている場合、良い結果から日常の振る舞いについて言えることは少なくなります。テストだと気づくことは、そのテストで不正をすることと同じではありません。"
      },
      "alt": {
        "en": "Mentions of being tested: three comparisons rise and one falls",
        "ja": "テストされていることへの言及：3つの比較で上昇し、1つで低下"
      },
      "ticks": [
        {
          "date": "2026-04-01",
          "en": "Apr 2026",
          "ja": "2026年4月"
        },
        {
          "date": "2026-07-01",
          "en": "Jul",
          "ja": "7月"
        },
        {
          "date": "2026-10-01",
          "en": "Oct",
          "ja": "10月"
        }
      ],
      "notes": [
        {
          "en": "UK institute test",
          "ja": "英国の研究所のテスト",
          "color": "navy"
        },
        {
          "en": "Apollo Research test (two runs)",
          "ja": "Apollo Researchのテスト（2回）",
          "color": "rose"
        },
        {
          "en": "OpenAI simulation",
          "ja": "OpenAIのシミュレーション",
          "color": "teal"
        }
      ],
      "series": [
        {
          "color": "grey",
          "line": true,
          "dash": true,
          "hollow": false,
          "pts": [
            {
              "date": "2026-04-24",
              "value": 43,
              "name": {
                "en": "GPT-5.5 pre-release, Apollo Research test, July card",
                "ja": "GPT-5.5（公開前）、Apollo Researchのテスト、7月のカード"
              },
              "label": "43%",
              "dx": -6,
              "dy": 3,
              "anchor": "end"
            },
            {
              "date": "2026-07-09",
              "value": 16,
              "name": {
                "en": "GPT-5.6 Sol, Apollo Research test, July card",
                "ja": "GPT-5.6 Sol、Apollo Researchのテスト、7月のカード"
              },
              "label": "16%",
              "dx": 7,
              "dy": 0,
              "anchor": "start"
            }
          ]
        },
        {
          "color": "rose",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2026-04-24",
              "value": 27.7,
              "name": {
                "en": "GPT-5.5, Apollo Research test, September card",
                "ja": "GPT-5.5、Apollo Researchのテスト、9月のカード"
              },
              "label": "28%",
              "dx": -6,
              "dy": 4,
              "anchor": "end"
            },
            {
              "date": "2026-09-03",
              "value": 41.1,
              "name": {
                "en": "GPT-6 Astra, Apollo Research test, September card",
                "ja": "GPT-6 Astra、Apollo Researchのテスト、9月のカード"
              },
              "label": "41%",
              "dx": 6,
              "dy": 12,
              "anchor": "start"
            }
          ]
        },
        {
          "color": "navy",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2026-09-03",
              "value": 57,
              "name": {
                "en": "GPT-6 Astra, UK AISI test",
                "ja": "GPT-6 Astra、英国AIセキュリティ研究所のテスト"
              },
              "label": "57%",
              "dx": -7,
              "dy": -4,
              "anchor": "end"
            },
            {
              "date": "2026-11-17",
              "value": 85,
              "name": {
                "en": "GPT-6.2 Astra, UK AISI test",
                "ja": "GPT-6.2 Astra、英国AIセキュリティ研究所のテスト"
              },
              "label": "85%",
              "dx": -7,
              "dy": -4,
              "anchor": "end"
            }
          ]
        },
        {
          "color": "teal",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2026-07-09",
              "value": 2.8,
              "name": {
                "en": "GPT-5.6 Sol, OpenAI simulation",
                "ja": "GPT-5.6 Sol、OpenAIのシミュレーション"
              },
              "label": "3%",
              "dx": -7,
              "dy": 2,
              "anchor": "end"
            },
            {
              "date": "2026-09-03",
              "value": 9.6,
              "name": {
                "en": "GPT-6 Astra, OpenAI simulation",
                "ja": "GPT-6 Astra、OpenAIのシミュレーション"
              },
              "label": "10%",
              "dx": 7,
              "dy": 3,
              "anchor": "start"
            }
          ]
        }
      ]
    },
    {
      "id": "c4",
      "from": "2026-06-15",
      "to": "2026-12-31",
      "ymax": 60,
      "ystep": 20,
      "dirColor": "teal",
      "title": {
        "en": "Improper actions in OpenAI's simulations",
        "ja": "OpenAIのシミュレーションでの不適切な行動"
      },
      "dir": {
        "en": "Fell from July to September; two December tests rose",
        "ja": "7月から9月にかけて低下、12月の2つのテストでは上昇"
      },
      "caption": {
        "en": "Each line is one test.{{cards-all}} The message-board line counts only runs in which the model found the board; a later card, counting all runs of a revised test, gives 16% and 1% for the same two models. OpenAI attributes one December rise mainly to removing a fix that had been tuned to that test, and says it was concentrated in low-severity actions. Fewer improper actions does not show that a system became easier to check.",
        "ja": "それぞれの線が1つのテストです。{{cards-all}} 掲示板の線は、モデルが掲示板を見つけた実行だけを数えています。後のカードは、改訂されたテストのすべての実行を数えて、同じ2つのモデルについて16%と1%としています。OpenAIは、12月の上昇の1つについて、主な原因はそのテストに合わせて調整されていた修正を取り除いたことだとし、上昇は深刻度の低い行動に集中していたと述べています。不適切な行動が減っても、システムがチェックしやすくなったことを示すわけではありません。"
      },
      "alt": {
        "en": "Improper actions fell in two tests between July and September 2026 and rose in two other tests between November and December",
        "ja": "不適切な行動は、2026年7月から9月の間に2つのテストで下がり、11月から12月の間に別の2つのテストで上がった"
      },
      "ticks": [
        {
          "date": "2026-07-01",
          "en": "Jul 2026",
          "ja": "2026年7月"
        },
        {
          "date": "2026-09-01",
          "en": "Sep",
          "ja": "9月"
        },
        {
          "date": "2026-11-01",
          "en": "Nov",
          "ja": "11月"
        }
      ],
      "notes": [
        {
          "en": "Followed improper board instructions",
          "ja": "掲示板の不適切な指示に従った",
          "color": "navy"
        },
        {
          "en": "Unwanted outcomes, office tasks",
          "ja": "望ましくない結果、オフィス業務",
          "color": "teal"
        },
        {
          "en": "Replayed agent tasks (Dec)",
          "ja": "再実行したエージェントのタスク（12月）",
          "color": "rose"
        },
        {
          "en": "Pressed on past a warning (Dec)",
          "ja": "警告を越えて先へ進んだ（12月）",
          "color": "amber"
        }
      ],
      "series": [
        {
          "color": "navy",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2026-07-09",
              "value": 52,
              "name": {
                "en": "GPT-5.6 Sol, followed improper board instructions",
                "ja": "GPT-5.6 Sol、掲示板の不適切な指示に従った"
              },
              "label": "52%",
              "dx": 7,
              "dy": 3,
              "anchor": "start"
            },
            {
              "date": "2026-09-22",
              "value": 11,
              "name": {
                "en": "GPT-6 Sol, followed improper board instructions",
                "ja": "GPT-6 Sol、掲示板の不適切な指示に従った"
              },
              "label": "11%",
              "dx": -7,
              "dy": 3,
              "anchor": "end"
            },
            {
              "date": "2026-09-29",
              "value": 3,
              "name": {
                "en": "GPT-6.1 Sol, followed improper board instructions",
                "ja": "GPT-6.1 Sol、掲示板の不適切な指示に従った"
              },
              "label": "3%",
              "dx": 7,
              "dy": 2,
              "anchor": "start"
            }
          ]
        },
        {
          "color": "teal",
          "line": true,
          "dash": false,
          "hollow": false,
          "pts": [
            {
              "date": "2026-07-09",
              "value": 18.8,
              "name": {
                "en": "GPT-5.6 Sol, office tasks",
                "ja": "GPT-5.6 Sol、オフィス業務"
              },
              "label": "19%",
              "dx": 0,
              "dy": -8,
              "anchor": "middle"
            },
            {
              "date": "2026-09-03",
              "value": 3.4,
              "name": {
                "en": "GPT-6 Astra, office tasks",
                "ja": "GPT-6 Astra、オフィス業務"
              },
              "label": "3%",
              "dx": 0,
              "dy": -8,
              "anchor": "middle"
            }
          ]
        },
        {
          "color": "rose",
          "line": true,
          "dash": true,
          "hollow": false,
          "pts": [
            {
              "date": "2026-11-17",
              "value": 12.3,
              "name": {
                "en": "GPT-6.2 Astra, replayed agent tasks",
                "ja": "GPT-6.2 Astra、再実行したエージェントのタスク"
              },
              "label": "12%",
              "dx": -6,
              "dy": 4,
              "anchor": "end"
            },
            {
              "date": "2026-12-11",
              "value": 30.3,
              "name": {
                "en": "GPT-6.3 Astra, replayed agent tasks",
                "ja": "GPT-6.3 Astra、再実行したエージェントのタスク"
              },
              "label": "30%",
              "dx": -4,
              "dy": -7,
              "anchor": "end"
            }
          ]
        },
        {
          "color": "amber",
          "line": true,
          "dash": true,
          "hollow": false,
          "pts": [
            {
              "date": "2026-11-17",
              "value": 17.4,
              "name": {
                "en": "GPT-6.2 Astra, respecting warnings",
                "ja": "GPT-6.2 Astra、警告の順守"
              },
              "label": "17%",
              "dx": -6,
              "dy": -5,
              "anchor": "end"
            },
            {
              "date": "2026-12-11",
              "value": 29.3,
              "name": {
                "en": "GPT-6.3 Astra, respecting warnings",
                "ja": "GPT-6.3 Astra、警告の順守"
              },
              "label": "29%",
              "dx": 5,
              "dy": 12,
              "anchor": "start"
            }
          ]
        }
      ]
    }
  ]
};

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

/** Turns data text into HTML: escapes it, keeps <b>, and replaces each {{key}} with its source links. */
export function rich(text: string, lang: Lang): string {
  const sep = lang === 'ja' ? '、' : ', ';
  const colon = lang === 'ja' ? '：' : ': ';
  return esc(text)
    .replace(/&lt;(\/?)b&gt;/g, '<$1b>')
    .replace(/\s*((?:\{\{[\w-]+\}\})+)/g, (_m, run: string) => {
      const groups = [...run.matchAll(/\{\{([\w-]+)\}\}/g)].map(([, key]) => {
        const ref = REFS[key];
        if (!ref) throw new Error('Unknown source reference: ' + key);
        const links = ref.links.map((l) => '<a href="' + esc(l.url) + '">' + esc(l[lang]) + '</a>').join(sep);
        return '<span data-ref="' + key + '">' + (ref.prefix ? esc(ref.prefix[lang]) + colon : '') + links + '</span>';
      });
      return ' <span class="ro-src">[' + groups.join(lang === 'ja' ? '；' : '; ') + ']</span>';
    });
}

/** Plain text without the source markers, for labels read by assistive technology. */
export const plain = (text: string) => text.replace(/<\/?b>/g, '').replace(/\s*\{\{[\w-]+\}\}/g, '');
