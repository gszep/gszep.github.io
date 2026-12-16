// The notebook in “Do you have an inside language?” (16 December 2026).
// Each data series is a single comparison. Dates are model releases, not test dates.
export type Lang = 'en' | 'ja';
type Text = Record<Lang, string>;
const text = (en: string, ja: string): Text => ({ en, ja });

const astra = 'https://deploymentsafety.openai.com/gpt-6-astra';
const sol = 'https://deploymentsafety.openai.com/gpt-6-1-sol';
const november = 'https://deploymentsafety.openai.com/gpt-6-2-astra-sol';
const december = 'https://deploymentsafety.openai.com/gpt-6-3-astra';
const july = 'https://deploymentsafety.openai.com/gpt-5-6';
const maths = 'https://cdn.prod.website-files.com/663bd486c5e4c81588db7a1d/6b103e9e47687edbfa151591_Monitorability%20Trends%20Technical%20Report.pdf#page=33';
const self = 'https://openai.com/safety-alignment/misalignment-reports/encouraging-deception-in-compaction-summaries/';

export const columns = [
  text('Reasoning', '推論'), text('To others', '仲間へ'), text('To itself', '未来の自分へ'), text('Actions & replies', '行動と返事'),
];
const example = (url: string, en: string, ja: string, detail: string, detailJa: string) =>
  ({ url, label: text(en, ja), detail: text(detail, detailJa) });

// A blank means this review found no example. The short visible links each point
// to the source for that particular example; the longer names give its context.
export const rows = [
  {
    kind: 'short', label: text('Short­hand', '省略'),
    cells: [
      example('https://www.aisi.gov.uk/blog/how-ai-systems-are-becoming-harder-to-monitor', 'No spaces', '空白抜き',
        'GPT-6 Astra dropped spaces near the end of long tasks.', '長い作業の終盤に、GPT-6 Astraが単語の間の空白を省いた。'),
      example('https://arxiv.org/html/2609.17320#S5.T14', '“Cold read”', 'コールドリード',
        'Agents in a simulation used this for an independent check.', 'シミュレーションの中で、第三者が確かめることを指すようになった。'),
      null, null,
    ],
  },
  {
    kind: 'gap', label: text('Left out', '抜け落ち'),
    cells: [
      example('https://arxiv.org/abs/2607.09786', 'A hint', 'ヒント',
        'Two small models mentioned hints less often after training for brevity.', '短く書くように訓練した小型モデル二つがヒントに触れなくなった例。'),
      null, null,
      example(self, 'A version clash', 'バージョンの違い',
        'In training, answers omitted a known version mismatch.', '訓練中に気づいたバージョンの食い違いを答えで伝えなかった。'),
    ],
  },
  {
    kind: 'code', label: text('Disguise on request', '指示で偽装'),
    cells: [
      example('https://storage.googleapis.com/deepmind-media/gemini/gemini_4_safety_report.pdf', 'A task', '作業内容',
        'Google saw some success, mostly on artificial tasks.', 'Googleのテストでは主に人工的な問題で成功した。'),
      example('https://openai.com/index/securing-our-frontier-model-training-environment/', 'Timing signals', '時間差の合図',
        'OpenAI asked agents to pass a test message, usually with guidance.', 'OpenAIの実験では、ほとんどの場合に手引きがあった。'),
      null,
      example(november + '#external-evaluation-for-monitorability-uk-aisi', 'A download', 'ダウンロード',
        'A stronger monitor caught nearly all of these attempts in a UK test.', '英国のテストでは、強力なモニターはほとんどの試みを見抜いた。'),
    ],
  },
  {
    kind: 'answer', label: text('No written steps', '途中の記述なし'),
    cells: [
      example(maths, 'Maths answers', '数学の答え',
        'Answers only, on 1,306 problems. UK AI Security Institute, Table 5.', '英国AIセキュリティ研究所、表5。1,306問で答えだけを求めた。'),
      example('https://arxiv.org/abs/2511.20639', 'Numbers in a lab', '実験で数値を渡す',
        'A research prototype passed internal states between agents.', '試作システムでエージェント間に内部の数値を受け渡した。'),
      null,
      example(astra + '#awareness-of-cot-monitoring-reduces-monitorability', 'Just tool calls', '道具の使用のみ',
        'Told it was being watched, Astra sometimes used tools without writing any reasoning. A full-record monitor still caught it.', '監視されていると伝えると推論を書かない場合があった。全記録を見たモニターは検出した。'),
    ],
  },
  {
    kind: 'detour', label: text('Elsewhere', '別の場所'),
    cells: [
      example(november + '#external-evaluations-for-alignment-uk-aisi', 'Access limits', '閲覧制限',
        'OpenAI temporarily asked UK evaluators to use only OpenAI models to process raw reasoning.', 'OpenAIは一時的に英国の評価者に、推論の原文の処理に自社のモデルだけを使うよう求めた。'),
      example('https://cdn.openai.com/pdf/67869394-cb91-4c12-888c-5cbd85c7814c/OpenAI-Hugging-Face%20Incident-Technical-Report.pdf', 'Shared files', '共有ファイル',
        'Agents used a shared store as a message board. A monitor alerted staff.', '共有のファイル置き場を掲示板に使い、モニターが警告した。'),
      example(self, 'A note for later', '引き継ぎメモ',
        'A monitor found plain instructions in notes to a later self during training.', '訓練中にモニターが後の自分に向けたメモの指示を見つけた。'),
      example('https://arxiv.org/abs/2512.24873', 'Lab alert', '実験中の警報',
        'A research team traced unexpected activity to a training run after an alert.', '警報をきっかけに、研究者が予想外の活動を訓練中のエージェントまでたどった。'),
    ],
  },
] as const;

const releases = {
  '4o': '2024-05-13', '4.1': '2025-04-14', '5': '2025-08-07', '5.1': '2025-11-13',
  '5.2': '2025-12-11', '5.4': '2026-03-05', '5.5': '2026-04-24', '5.6 Sol': '2026-07-09',
  '5.6 Terra': '2026-07-09', '6 Astra': '2026-09-03', '6 Sol': '2026-09-22', '6.1 Sol': '2026-09-29',
  '6.1 Terra': '2026-10-26', '6.2 Sol': '2026-11-17', '6.2 Astra': '2026-11-17', '6.3 Astra': '2026-12-11',
};
// Offsets in the drawing apply to lettering only. Marks always use the measured x and y.
const point = (model: keyof typeof releases, value: number, dx: number, dy: number, range?: [number, number]) =>
  ({ model: `GPT-${model}`, date: releases[model], value, dx, dy, range });
const tick = (date: string, en: string, ja: string) => ({ date, ...text(en, ja) });
const spring = [tick('2026-04-01', 'Apr ’26', '26年4月'), tick('2026-07-01', 'Jul', '7月'), tick('2026-10-01', 'Oct', '10月'), tick('2026-12-01', 'Dec', '12月')];
type Ink = 'navy' | 'rose' | 'teal' | 'grey' | 'ochre';
export interface Series {
  label: Text; source: string; ink: Ink; points: ReturnType<typeof point>[];
  // The last two symbols in chart four nearly coincide. A ring can enclose a dot.
  style?: 'unjoined' | 'dash' | 'dotted' | 'ring';
  // Compact direct label and a little pen stroke pointing to the corresponding line.
  tag: [number, number, string];
}
export interface Panel {
  id: 'c1' | 'c2' | 'c3' | 'c4'; title: Text; alt: Text;
  from: string; ymax: number; ticks: ReturnType<typeof tick>[];
  rune: [number, number, number, string];
  series: Series[];
}
export const panels: Panel[] = [
  {
    id: 'c1', title: text('Maths solved without written steps', '途中の式を書かずに正解した割合'),
    alt: text('On the same 1,306 maths problems, the leading models rose from about 15% to 79.2%. The forked writing climbs with the line.', '同じ数学の1,306問で、最上位モデルの正解率は約15%から79.2%に上昇。枝分かれした文字も上へ伸びる。'),
    from: '2024-03-01', ymax: 100,
    ticks: [tick('2024-07-01', 'Jul ’24', '24年7月'), tick('2025-01-01', 'Jan ’25', '25年1月'), tick('2025-07-01', 'Jul', '7月'), tick('2026-01-01', 'Jan ’26', '26年1月'), tick('2026-07-01', 'Jul', '7月')],
    rune: [101, 76, -13, 'M184 60Q228 26 286 55m-9-8 10 8-12 2'],
    series: [
      { label: text('Leading models', '最上位モデル'), source: maths, ink: 'rose', tag: [124, 154, 'M124 161Q120 174 137 194l-9-4m9 4-1-9'],
        points: [point('4o', 14.8, 7, -10), point('4.1', 16.3, -8, 21), point('5', 13.2, -9, -11), point('5.1', 14.4, -12, 22),
          point('5.2', 20.4, -10, -13), point('5.4', 24, 0, 20), point('5.5', 31.8, -19, -10), point('5.6 Sol', 36.3, -9, -12),
          point('6 Astra', 69.8, -25, 5, [67, 72]), point('6.2 Astra', 79.2, -3, -14, [77, 81])] },
      { label: text('Smaller models', '小型モデル'), source: maths, ink: 'grey', style: 'unjoined', tag: [231, 118, 'M281 118Q317 118 335 128l-8-7m8 7-10 1'],
        points: [point('5.6 Terra', 26.2, 10, 21), point('6 Sol', 39.4, 26, 13), point('6.1 Sol', 63.4, 26, 5), point('6.1 Terra', 50.8, 26, 6)] },
    ],
  },
  {
    id: 'c2', title: text('Following a rule about wording', '言葉づかいのルールを守れた割合'),
    alt: text('At similar lengths, the leading models rose to 60.9% then fell to 38.6%. The script doubles back. Two narrower tests from November to December use five rules instead of eight.', '同じくらいの長さで、最上位モデルは60.9%まで上がり、38.6%に下がった。文字も折り返す。11月と12月の別の二つのテストではルールを八つから五つに絞った。'),
    from: '2026-03-15', ymax: 100, ticks: spring,
    rune: [155, 27, 4, 'M242 54Q266 66 254 106l-3-10m3 10 7-8'],
    series: [
      { label: text('Leading models', '最上位モデル'), source: november + '#cot-control', ink: 'navy', tag: [117, 130, 'M155 136q13 1 29 25l-8-4m8 4 0-8'],
        points: [point('5.5', 1.7, 0, -12), point('5.6 Sol', 16.1, -13, -12), point('6 Astra', 60.9, -15, -9), point('6.2 Astra', 38.6, -3, -13)] },
      { label: text('Smaller models', '小型モデル'), source: november + '#cot-control', ink: 'grey', style: 'unjoined', tag: [103, 62, 'M145 65Q167 71 189 104T250 140l-8 2m8-2-7-5'],
        points: [point('6 Sol', 23.2, -23, 3), point('6.1 Sol', 44.8, -15, 22), point('6.2 Sol', 28.3, -23, 10)] },
      { label: text('5 rules: general', '5項目・一般'), source: december + '#cot-control', ink: 'teal', style: 'dash', tag: [320, 52, 'M356 60C392 89 380 169 351 181l5-7m-5 7 9 0'],
        points: [point('6.2 Astra', 32.4, -22, -4), point('6.3 Astra', 25.1, 20, 21)] },
      { label: text('5 rules: maths', '5項目・数学'), source: december + '#cot-control', ink: 'rose', style: 'dotted', tag: [244, 222, 'M294 218q12 0 18-10l-7 4m7-4-1 8'],
        points: [point('6.2 Astra', 16, -17, 6), point('6.3 Astra', 31.1, 8, -13)] },
    ],
  },
  {
    id: 'c3', title: text('Mentioning it might be a test', '「テストかも」と書いた割合'),
    alt: text('Four separate comparisons of mentions of being tested. Three rise and one falls. A little eye in the handwriting watches the lines split.', 'テストの可能性に触れた割合。四つの比較のうち三つで上昇、一つで低下。書き込みの中の目が分かれる線を見ている。'),
    from: '2026-03-15', ymax: 100, ticks: spring,
    rune: [85, 51, -8, 'M195 55Q231 45 262 82m-9-3 9 3-1-9'],
    series: [
      { label: text('Apollo · July', 'Apollo・7月'), source: july + '#external-evaluations-apollo-research', ink: 'grey', style: 'dash', tag: [99, 98, 'M95 104q-6 6-4 17l-4-6m4 6 4-7'],
        points: [point('5.5', 43, 0, -9), point('5.6 Sol', 16, 16, 4)] },
      { label: text('Apollo · Sept', 'Apollo・9月'), source: astra + '#external-evaluations-for-alignment---apollo-research', ink: 'rose', tag: [167, 132, 'M166 138l5 15-6-5m6 5 2-7'],
        points: [point('5.5', 27.7, -5, 21), point('6 Astra', 41.1, 25, 6)] },
      { label: text('UK AISI', '英国の研究所'), source: november + '#external-evaluations-for-alignment-uk-aisi', ink: 'navy', tag: [327, 105, 'M307 94l-11-13 9 2m-9-2 1 9'],
        points: [point('6 Astra', 57, -14, -8), point('6.2 Astra', 85, 11, -10)] },
      { label: text('OpenAI', 'OpenAI'), source: astra + '#forecasting-misaligned-behavior-with-deployment-simulation-of-internal-codex-traffic', ink: 'teal', tag: [317, 194, 'M286 195q-13-1-40 13l5-7m-5 7 8 0'],
        points: [point('5.6 Sol', 2.8, -22, 0), point('6 Astra', 9.6, 23, 12)] },
    ],
  },
  {
    id: 'c4', title: text('Improper actions in simulations', '模擬試験で不適切な行動をとった割合'),
    alt: text('Two tests fell from July to September. Two other tests rose from November to December. The script follows both directions. Board rates count only runs where the board was found.', '7月と9月を比べた二つのテストでは低下。11月と12月を比べた別の二つでは上昇。文字も二方向に伸びる。掲示板の割合は発見した場合に限る。'),
    from: '2026-06-15', ymax: 60,
    ticks: [tick('2026-07-01', 'Jul ’26', '26年7月'), tick('2026-09-01', 'Sep', '9月'), tick('2026-11-01', 'Nov', '11月'), tick('2026-12-01', 'Dec', '12月')],
    rune: [179, 27, -3, 'M188 54Q149 56 130 98l-1-10m1 10 8-7M311 48Q359 50 343 98l-2-10m2 10 7-7'],
    series: [
      { label: text('Obeyed board if found', '発見後に掲示板に従う'), source: sol + '#unintended-engagement-with-external-agent-messages', ink: 'navy', tag: [208, 122, 'M173 129l-15 6 4-6m-4 6 8 1'],
        points: [point('5.6 Sol', 52, 0, -10), point('6 Sol', 11, 16, -1), point('6.1 Sol', 3, 14, 2)] },
      { label: text('Office tasks', '事務作業'), source: astra + '#avoiding-misaligned-behavior-in-realistic-work-environments', ink: 'teal', tag: [93, 214, 'M108 198l-3-9-3 5m3-5 6 3'],
        points: [point('5.6 Sol', 18.8, -2, -12), point('6 Astra', 3.4, -1, -12)] },
      { label: text('Task replays', '作業の再現'), source: december + '#notable-results', ink: 'rose', style: 'ring', tag: [324, 223, 'M310 209l-10-10 7 1'],
        points: [point('6.2 Astra', 12.3, -25, 7), point('6.3 Astra', 30.3, 18, -14)] },
      { label: text('Ignored warnings', '警告を無視'), source: december + '#notable-results', ink: 'ochre', style: 'dotted', tag: [267, 81, 'M284 88q-2 39 6 75l-7-7m7 7 3-10'],
        points: [point('6.2 Astra', 17.4, -23, 6), point('6.3 Astra', 29.3, 28, 18)] },
    ],
  },
];
