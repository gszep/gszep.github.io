// The page's shell: what the story and the lab share. Everything else is in
// story.mjs or lab.mjs, loaded with this script's own release tag so that a
// returning phone never pairs new code with old shaders from its HTTP cache.
const assetVersion = new URL(import.meta.url).search;
const query = new URLSearchParams(location.search);
const diagnostic = query.has('test');
// Two rocks. The story is the photographed rock seen from the front, in two
// dimensions, wearing the photograph itself and weathered until it looks as
// it does today, then held. The lab is a plain block in three dimensions
// that weathers freely, with sliders, for ever.
const lab = query.has('lab'), story = !lab;
// Embedded in another page: no controls, a clear background, and a pace and
// view set by the address or by messages from that page.
const embed = query.has('embed');
const host = embed && parent !== window ? parent : null;
// The embedding page's origin is known at once on this same site, or where
// the browser lists ancestors; otherwise it is learned from that page's first
// message. Messages are taken only from that page at that origin, and
// nothing is posted until the origin is known, and then only to it.
const version = new URLSearchParams(assetVersion).get('rev');
let hostOrigin = null, lastWord = null;
if (host) { try { hostOrigin = parent.location.origin; } catch { hostOrigin = location.ancestorOrigins?.[0] ?? null; } }
if (hostOrigin === 'null') hostOrigin = null;
function say(word) {
  lastWord = word;
  if (host && hostOrigin) host.postMessage({ tafoni: { version, ...word } }, hostOrigin);
}
function heard(e) {
  if (e.source !== host || e.origin === 'null') return null;
  if (!hostOrigin) { hostOrigin = e.origin; if (lastWord) say(lastWord); }
  return e.origin === hostOrigin ? e.data?.tafoni ?? null : null;
}
// Requests that arrive before the rock is ready wait until it listens.
const inbox = [];
let deliver = ask => inbox.push(ask);
if (host) addEventListener('message', e => { const ask = heard(e); if (ask) deliver(ask); });
function listen(obey) { inbox.splice(0).forEach(obey); deliver = obey; }
const given = (name, fallback, least, most) => {
  const value = Number(query.get(name));
  return query.has(name) && Number.isFinite(value) ? Math.min(most, Math.max(least, value)) : fallback;
};
const ease = (from, to, x) => { const t = Math.min(1, Math.max(0, (x - from) / (to - from))); return t * t * (3 - 2 * t); };
document.documentElement.classList.add(story ? 'story' : 'lab');
if (embed) document.documentElement.classList.add('embed');
const canvas = document.querySelector('canvas');
const notice = document.querySelector('#notice');
const panel = document.querySelector('#panel');
const caption = document.querySelector('#caption');
const corner = document.querySelector('#corner');
const quiet = matchMedia('(prefers-reduced-motion: reduce)').matches;

const text = {
  en: {
    moisture: 'Moisture', moistureHint: 'damp ↔ soaked', wind: 'Wind', windHint: 'still ↔ gusty',
    bedding: 'Bedding', beddingHint: 'even ↔ layered', again: 'New rock', pause: 'Pause', play: 'Play',
    water: 'Water', gradient: 'Gradient', replay: 'Again', toLab: 'Lab', toStory: 'Story',
    storyLabel: 'Pale sandstone by the sea, smooth at first, weathering into a band of honeycomb hollows.',
    still: 'Pale sandstone by the sea, weathered into a band of honeycomb hollows with dark, coated ribs.',
    rockCaption: 'Salt, seeping water and wind carve sandstone into honeycomb. Drag to look around.',
    waterCaption: 'Blue is damp rock. Salt crystallises where damp rock meets moving air, so hollows deepen while the dry walls between them survive.',
    gradientCaption: 'From left to right the rock gets wetter; from bottom to top the wind gets stronger.',
    needsGpu: 'This simulation needs WebGPU: Safari 26, Chrome 113 or newer.',
    lost: 'The graphics connection was lost. Reload to continue.',
  },
  ja: {
    moisture: '水分', moistureHint: '湿り ↔ ずぶ濡れ', wind: '風', windHint: '無風 ↔ 強風',
    bedding: '地層', beddingHint: '均質 ↔ 縞状', again: '新しい岩', pause: '停止', play: '再生',
    water: '水分', gradient: '勾配', replay: 'もう一度', toLab: '実験', toStory: '物語',
    storyLabel: '海辺の淡い砂岩。はじめは滑らかで、やがて蜂の巣状のくぼみの帯へと風化していきます。',
    still: '海辺の淡い砂岩。蜂の巣状のくぼみが帯をなし、暗く覆われた稜が残っています。',
    rockCaption: '塩と染み出す水と風が、砂岩を蜂の巣状に刻みます。ドラッグで視点を変えられます。',
    waterCaption: '青は湿った岩です。湿った岩が動く空気に触れる所で塩が結晶するため、くぼみは深まり、間の乾いた壁が残ります。',
    gradientCaption: '左から右へ岩が湿り、下から上へ風が強まります。',
    needsGpu: 'このシミュレーションには WebGPU が必要です（Safari 26、Chrome 113 以降）。',
    lost: 'グラフィックス接続が失われました。再読み込みしてください。',
  },
};
const language = (query.get('lang') ?? navigator.language ?? 'en').startsWith('ja') ? 'ja' : 'en';
const words = text[language];
document.documentElement.lang = language;
for (const node of document.querySelectorAll('[data-text]')) node.textContent = words[node.dataset.text];

const phone = matchMedia('(pointer: coarse)').matches || Math.min(screen.width, screen.height) < 600;

// Which part of the story's picture is on screen: left, top, width and
// height, each as a fraction of the picture. The picture is three wide by
// four tall and always covers the frame, with a little to spare; x and y say
// which part of it stays in view, by default the band of hollows.
// An embedding page that lays the rock out itself may instead name the part
// outright, as view: left, top, width, height. Nothing is cropped to fit
// then, and the part may reach beyond the picture, where nothing is drawn.
const rect = list => {
  const r = Array.isArray(list) ? list.map(Number) : [];
  return r.length === 4 && r.every(Number.isFinite) && r[2] > 0 && r[3] > 0 ?
    [Math.min(5, Math.max(-5, r[0])), Math.min(5, Math.max(-5, r[1])), Math.min(10, Math.max(0.01, r[2])), Math.min(10, Math.max(0.01, r[3]))] : null;
};
const aim = { zoom: given('zoom', 1, 1, 5), x: given('x', 0.42, 0, 1), y: given('y', 0.5, 0, 1), view: rect(query.get('view')?.split(',')) };
function framing(width, height) {
  if (aim.view) return aim.view;
  const shape = width / height / 0.75;
  const seen = [0.96 * Math.min(1, shape) / aim.zoom, 0.96 * Math.min(1, 1 / shape) / aim.zoom];
  const from = (centre, part) => Math.min(Math.max(centre - part / 2, 0), 1 - part);
  return [from(aim.x, seen[0]), from(1 - aim.y, seen[1]), ...seen];
}

// A reader who asked for reduced motion, or a browser without WebGPU, is
// shown a still of the story's weathered rock, framed as the story would
// frame it.
function rest(state) {
  canvas.hidden = true;
  // The still is of the photographed rock. A page that asked for the rock in
  // pigment, or for its bare relief, is told what happened and shows
  // something of its own.
  if (query.has('pigment') || query.get('material') === 'relief') { say({ state }); return; }
  const still = document.querySelector('#still');
  const place = () => {
    const [left, top, wide, tall] = framing(innerWidth, innerHeight);
    const width = innerWidth / wide, height = innerHeight / tall;
    Object.assign(still.style, { width: `${width}px`, height: `${height}px`, left: `${-left * width}px`, top: `${-top * height}px` });
  };
  place();
  addEventListener('resize', place);
  still.alt = words.still;
  still.src = './still.webp' + assetVersion;
  still.hidden = false;
  say({ state });
}

const shared = {
  assetVersion, query, diagnostic, embed, given, ease, aim, framing, rect, canvas, notice, panel, caption, corner, words, phone, quiet, say, listen,
};
if (story && (quiet || query.has('still'))) rest('still');
else import((story ? './story.mjs' : './lab.mjs') + assetVersion).then(rock => rock.start(shared)).catch(error => {
  console.error(error);
  notice.textContent = words.needsGpu;
  if (story) rest('unsupported'); else say({ state: 'unsupported' });
});
