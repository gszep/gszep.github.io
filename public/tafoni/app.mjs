// Keep shaders paired with this script even when a returning phone still has
// the preceding release in its HTTP cache.
const assetVersion = new URL(import.meta.url).search;
const query = new URLSearchParams(location.search);
const diagnostic = query.has('test');
// Two rocks. The story is the photographed rock, laid out from maps read off
// the photograph and wearing the photograph itself, weathered until it looks
// as it does today, then held.
// The lab is a plain block that weathers freely, with sliders, for ever.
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
// Requests that arrive before the rock is ready wait here.
const inbox = [];
let deliver = ask => inbox.push(ask);
if (host) addEventListener('message', e => { const ask = heard(e); if (ask) deliver(ask); });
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

// A reader who asked for reduced motion, or a browser without WebGPU, is
// shown a still of the story's weathered rock, framed as the camera would
// frame it. The picture is three wide by four tall; x and y say which part
// of it stays in view when the frame is not.
function rest(state) {
  const still = document.querySelector('#still');
  const place = () => {
    const frame = innerWidth / innerHeight / 0.75;
    const along = (aim, seen) => seen >= 1 ? 50 : 100 * Math.min(Math.max(aim - seen / 2, 0), 1 - seen) / (1 - seen);
    still.style.objectPosition = `${along(given('x', 0.42, 0, 1), frame)}% ${along(1 - given('y', 0.5, 0, 1), 1 / frame)}%`;
  };
  place();
  addEventListener('resize', place);
  still.alt = words.still;
  still.src = './still.webp' + assetVersion;
  still.hidden = false;
  canvas.hidden = true;
  say({ state });
}

// Slider positions; everything the shaders need is derived in physics().
const controls = {
  moisture: given('moisture', story ? 0.3 : 0.2, 0, 1), wind: given('wind', 0.75, 0, 1), bedding: given('bedding', 0.35, 0, 1),
  gradient: query.has('gradient'),
};
const tuning = {
  evaporation: 0.03, wetness: 0.2, moistureDiffusion: 0.15, windDiffusion: 0.15,
  salt: 0.008, abrasion: 0.0005, loose: 0.02, surface: 9,
  // The dark film: how much it protects, how fast it spreads, how much goes with each lost grain.
  crust: 1, film: 0.0004, shed: 5,
};
// The story: how many steps it lasts, how strongly the maps set weak rock
// against firm, and how deep the hollows reach, as a fraction of the block's depth.
// The story's rock is not filmed over in the simulation: its dark coating
// arrives with the photograph.
const tale = { steps: 7000, contrast: 3.5, hollow: 0.22, surface: 5, salt: 0.0035, abrasion: 0.0002, film: 0, shed: 3 };

// Conditions change as the story runs. Salt works its way in from the
// seaward outline, so the band of hollows widens; toward the end the seep
// dries up, salt stops arriving and the rock comes to rest.
function physics(progress) {
  const seep = story ? 1 - ease(0.85, 1, progress) : 1;
  return {
    reach: 0.06 + 1.1 * ease(0, 0.9, progress) ** 1.3,
    ending: story ? ease(0.82, 1, progress) : 0,
    supply: 0.0005 * 16 ** controls.moisture * seep,
    recovery: 0.002 * 16 ** controls.wind,
    bedding: 0.5 * controls.bedding,
    ...tuning,
    ...(story ? { bedding: tale.contrast, surface: tale.surface, salt: tale.salt, abrasion: tale.abrasion, film: tale.film, shed: tale.shed } : {}),
  };
}

async function start() {
  const adapter = await navigator.gpu?.requestAdapter();
  if (!adapter || adapter.info?.isFallbackAdapter) throw Error('WebGPU unavailable');
  const gpu = await adapter.requestDevice();

  async function shader(file) {
    const response = await fetch(file + assetVersion);
    if (!response.ok) throw Error(file);
    const module = gpu.createShaderModule({ code: await response.text(), label: file });
    const info = await module.getCompilationInfo();
    for (const m of info.messages) if (m.type === 'error') throw Error(`${file}:${m.lineNum} ${m.message}`);
    return module;
  }
  // The guide maps, exactly as stored: no colour conversion, no alpha.
  async function picture(file) {
    const response = await fetch(file + assetVersion);
    if (!response.ok) throw Error(file);
    const bitmap = await createImageBitmap(await response.blob(), { colorSpaceConversion: 'none', premultiplyAlpha: 'none' });
    const size = [bitmap.width, bitmap.height];
    const texture = gpu.createTexture({
      label: file, size, format: 'rgba8unorm',
      usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST | GPUTextureUsage.RENDER_ATTACHMENT,
    });
    gpu.queue.copyExternalImageToTexture({ source: bitmap }, { texture }, size);
    return texture;
  }
  const blank = () => gpu.createTexture({ size: [2, 1], format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING });
  const [simulation, drawing, maps, pictures, grain] = await Promise.all([
    shader('./sim.wgsl'), shader('./draw.wgsl'),
    story ? picture('./guide.png') : blank(), story ? picture('./rock.webp') : blank(), story ? picture('./grain.png') : blank(),
  ]);

  const paramBuffer = gpu.createBuffer({ label: 'physics', size: 112, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const viewBuffer = gpu.createBuffer({ label: 'view', size: 112, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

  const stepLayout = gpu.createBindGroupLayout({ entries: [
    { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: 'unfilterable-float', viewDimension: '3d' } },
    { binding: 2, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: 'float', viewDimension: '3d' } },
    { binding: 3, visibility: GPUShaderStage.COMPUTE, storageTexture: { access: 'write-only', format: 'r32float', viewDimension: '3d' } },
    { binding: 4, visibility: GPUShaderStage.COMPUTE, storageTexture: { access: 'write-only', format: 'rgba8unorm', viewDimension: '3d' } },
    { binding: 5, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: 'float', viewDimension: '2d' } },
  ] });
  const stepPipelineLayout = gpu.createPipelineLayout({ bindGroupLayouts: [stepLayout] });
  const [initPipeline, stepPipeline, scrollPipeline] = await Promise.all(['init', 'step_', 'scroll'].map(entryPoint =>
    gpu.createComputePipelineAsync({ layout: stepPipelineLayout, compute: { module: simulation, entryPoint } })));
  const format = navigator.gpu.getPreferredCanvasFormat();
  const context = canvas.getContext('webgpu');
  const clear = embed && !query.has('sky');
  context.configure({ device: gpu, format, alphaMode: clear ? 'premultiplied' : 'opaque' });
  const drawLayout = gpu.createBindGroupLayout({ entries: [
    { binding: 0, visibility: GPUShaderStage.FRAGMENT, buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float', viewDimension: '3d' } },
    { binding: 2, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
    { binding: 3, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float', viewDimension: '2d' } },
    { binding: 4, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float', viewDimension: '2d' } },
    { binding: 5, visibility: GPUShaderStage.FRAGMENT, texture: { sampleType: 'float', viewDimension: '2d' } },
    { binding: 6, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
  ] });
  const drawPipeline = await gpu.createRenderPipelineAsync({
    layout: gpu.createPipelineLayout({ bindGroupLayouts: [drawLayout] }),
    vertex: { module: drawing, entryPoint: 'screen' },
    fragment: { module: drawing, entryPoint: 'shade', targets: [{ format }] },
  });
  const sampler = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const repeating = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' });

  // The block of rock: two copies of each texture, read and written in turn.
  let grid, nx, ny, nz, field;
  function allocate(...size) {
    for (const resource of field ? [...field.state, ...field.aux, field.probe] : []) resource?.destroy();
    grid = [nx, ny, nz] = size;
    const volume = (label, format) => gpu.createTexture({
      label, format, size: grid, dimension: '3d',
      usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC,
    });
    const state = [volume('state a', 'r32float'), volume('state b', 'r32float')];
    const aux = [volume('rock a', 'rgba8unorm'), volume('rock b', 'rgba8unorm')];
    field = {
      state, aux,
      // stepGroups[i] reads pair i and writes the other.
      stepGroups: [0, 1].map(i => gpu.createBindGroup({ layout: stepLayout, entries: [
        { binding: 0, resource: { buffer: paramBuffer } },
        { binding: 1, resource: state[i].createView() },
        { binding: 2, resource: aux[i].createView() },
        { binding: 3, resource: state[1 - i].createView() },
        { binding: 4, resource: aux[1 - i].createView() },
        { binding: 5, resource: maps.createView() },
      ] })),
      drawGroups: aux.map(texture => gpu.createBindGroup({ layout: drawLayout, entries: [
        { binding: 0, resource: { buffer: viewBuffer } },
        { binding: 1, resource: texture.createView() },
        { binding: 2, resource: sampler },
        { binding: 3, resource: pictures.createView() },
        { binding: 4, resource: maps.createView() },
        { binding: 5, resource: grain.createView() },
        { binding: 6, resource: repeating },
      ] })),
      workgroups: grid.map(n => Math.ceil(n / 4)),
      // Only the lab's scrolling block is ever read back, a layer at a time.
      probe: lab ? gpu.createBuffer({ label: 'layer probe', size: 2 * rowBytes() * ny, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }) : null,
    };
  }
  // Rows copied out of a texture must be a multiple of 256 bytes long.
  const rowBytes = () => Math.ceil(nx * 4 / 256) * 256;

  const paramBytes = new ArrayBuffer(112);
  const paramInts = new Uint32Array(paramBytes, 0, 4);
  const paramFloats = new Float32Array(paramBytes, 16, 24);
  const randomSeed = () => Math.floor(Math.random() * 60000) + 1;
  let current = 0, stepCount = 0, scrolled = 0, glide = 0, seed = Number(query.get('seed')) || randomSeed();

  function run(pipeline) {
    const p = physics(stepCount / tale.steps);
    paramInts.set([...grid, stepCount]);
    paramFloats.set([
      p.supply, p.evaporation, p.wetness, p.moistureDiffusion,
      p.recovery, p.windDiffusion, p.loose, +controls.gradient,
      p.salt, p.abrasion, p.crust, p.bedding,
      seed, 0, p.surface, scrolled,
      +story, p.film, p.shed, tale.hollow * nz,
      p.reach, 0, 0, 0,
    ]);
    gpu.queue.writeBuffer(paramBuffer, 0, paramBytes);
    const encoder = gpu.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, field.stepGroups[current]);
    pass.dispatchWorkgroups(...field.workgroups);
    pass.end();
    gpu.queue.submit([encoder.finish()]);
    current = 1 - current;
  }
  // Each step is its own submission so that its random draws are its own.
  function advance(steps) {
    if (follow) { follow = false; scrolled++; run(scrollPipeline); }
    for (let i = 0; i < steps; i++) { stepCount++; run(stepPipeline); }
  }
  function reset(nextSeed) {
    seed = nextSeed ?? randomSeed();
    stepCount = scrolled = glide = 0;
    follow = finished = false;
    head = firstHead;
    run(initPipeline);
  }

  // The lab's block follows the weathering face. Two layers are read back
  // now and then: one near the front, to see whether the face has left it,
  // and one well short of the back, to see whether a hollow has grown that deep.
  const ahead = 5;
  let follow = false, sounding = false;
  async function sound() {
    if (sounding || !field.probe) return;
    sounding = true;
    const { probe } = field, row = rowBytes(), layerBytes = row * ny, behind = Math.round(nz * 0.4);
    const encoder = gpu.createCommandEncoder();
    [ahead, nz - behind].forEach((z, i) => encoder.copyTextureToBuffer(
      { texture: field.aux[current], origin: [0, 0, z] },
      { buffer: probe, offset: i * layerBytes, bytesPerRow: row, rowsPerImage: ny }, [nx, ny, 1]));
    gpu.queue.submit([encoder.finish()]);
    const epoch = seed;
    await probe.mapAsync(GPUMapMode.READ);
    const bytes = new Uint8Array(probe.getMappedRange());
    let rockAhead = 0, airBehind = 0;
    for (let y = 0; y < ny; y++) for (let i = y * row; i < y * row + nx * 4; i += 4) {
      if (bytes[i] > 0) rockAhead++;
      if (bytes[layerBytes + i] === 0) airBehind++;
    }
    probe.unmap();
    sounding = false;
    if (epoch === seed && (rockAhead < nx * ny * 0.002 || airBehind > 0)) follow = true;
  }

  const view = {
    yaw: given('yaw', story ? 0 : -0.38, -1.35, 1.35), pitch: given('pitch', story ? 0 : 0.14, -0.9, 0.9),
    zoom: given('zoom', 1, 0.6, 5), water: query.has('water'),
    // The part of the story's rock kept in view when the screen is narrower or
    // shorter than the photograph: by default the band of hollows.
    aimX: given('x', 0.42, 0, 1), aimY: given('y', 0.5, 0, 1),
  };
  const sway = { yaw: 0, pitch: 0, amount: 0 };
  // In the lab, filling the frame brings the camera close enough that, seen
  // head on, the weathering face covers the whole canvas.
  const fill = embed && query.has('fill');
  const viewData = new Float32Array(28);
  let resolution = 1;
  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2, (story ? 1200 : 1400) / Math.max(width, height)) * resolution;
    const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }

    // The story is seen through a long lens, as the photograph was framed, so depth does not pull the outline in.
    const aspect = w / h, tanY = Math.tan(story ? 0.1 : 0.24), tanX = tanY * aspect;
    const yaw = view.yaw + sway.yaw, pitch = view.pitch + sway.pitch;
    const cp = Math.cos(pitch), sp = Math.sin(pitch), cy = Math.cos(yaw), sy = Math.sin(yaw);
    const forward = [sy * cp, -sp, cy * cp], right = [cy, 0, -sy], up = [sy * sp, cp, cy * sp];
    let eye;
    if (story) {
      // The photograph's frame is the block's face. The camera stands where
      // that face just covers the screen and looks at the chosen part of it.
      const reach = 0.96 * Math.min(ny / 2 / tanY, nx / 2 / tanX) / view.zoom;
      const within = (aim, size, half) => Math.min(Math.max(aim * size, half), Math.max(size - half, half));
      const target = [within(view.aimX, nx, reach * tanX), within(view.aimY, ny, reach * tanY), tale.surface];
      eye = target.map((value, i) => value - forward[i] * reach);
    } else {
      // The lab's block is framed in whatever the caption and controls leave
      // free: between them on a tall screen, beside them on a wide one.
      const shown = !panel.hidden && !panel.classList.contains('folded');
      const below = shown && aspect < 1 ? panel.offsetHeight / height : 0;
      const above = shown && aspect < 1 ? caption.offsetHeight / height : 0;
      const beside = shown && aspect >= 1 ? Math.min(0.45, (panel.getBoundingClientRect().right + 12) / width) : 0;
      const fit = Math.max(1.12 * ny / 2 / (tanY * (1 - Math.min(0.5, below + above))), 1.25 * nx / 2 / (tanX * (1 - beside)));
      const distance = fill ? Math.max(0.8 * Math.min(ny / 2 / tanY, nx / 2 / tanX) / view.zoom, nz * 0.4) : fit / view.zoom + nz * 0.5;
      const lift = (below - above) * tanY * distance, slide = beside * tanX * distance;
      const target = [nx / 2, ny / 2, nz * 0.3 + glide - scrolled];
      eye = target.map((value, i) => value - up[i] * lift - right[i] * slide - forward[i] * distance);
    }
    const sun = story ? [0.5, 0.62, -0.6] : [-0.6, 0.66, -0.45];
    const told = physics(stepCount / tale.steps);
    viewData.set([...eye, scrolled % 4096, ...right, tanX, ...up, tanY, ...forward, +story, ...grid, +view.water, ...sun, +!clear,
      told.reach, tale.hollow * nz, told.ending, tale.surface]);
    gpu.queue.writeBuffer(viewBuffer, 0, viewData);

    const encoder = gpu.createCommandEncoder();
    const pass = encoder.beginRenderPass({ colorAttachments: [{
      view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0],
    }] });
    pass.setPipeline(drawPipeline);
    pass.setBindGroup(0, field.drawGroups[current]);
    pass.draw(3);
    pass.end();
    gpu.queue.submit([encoder.finish()]);
  }

  // One finger orbits; two fingers pinch to zoom. The story's rock only
  // turns a little, since it is laid out to be seen from the front.
  const turn = story ? [0.32, 0.22] : [1.35, 0.9];
  const pointers = new Map();
  let pinch = 0;
  const spread = () => { const [a, b] = [...pointers.values()]; return Math.hypot(a.x - b.x, a.y - b.y); };
  canvas.onpointerdown = e => {
    canvas.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 2) pinch = spread();
  };
  canvas.onpointermove = e => {
    const last = pointers.get(e.pointerId);
    if (!last) return;
    const dx = e.clientX - last.x, dy = e.clientY - last.y;
    last.x = e.clientX; last.y = e.clientY;
    if (pointers.size === 1) orbit(dx, dy);
    else if (pointers.size === 2) { const next = spread(); if (pinch > 0) zoom(next / pinch); pinch = next; }
  };
  canvas.onpointerup = canvas.onpointercancel = canvas.onlostpointercapture = e => { pointers.delete(e.pointerId); };
  canvas.addEventListener('wheel', e => { e.preventDefault(); zoom(Math.exp(-e.deltaY * 0.0015)); }, { passive: false });
  canvas.onkeydown = e => {
    const delta = { ArrowLeft: [-24, 0], ArrowRight: [24, 0], ArrowUp: [0, -24], ArrowDown: [0, 24] }[e.key];
    if (delta) { e.preventDefault(); orbit(...delta); }
    if (e.key === '+' || e.key === '=') zoom(1.1);
    if (e.key === '-') zoom(1 / 1.1);
  };
  function orbit(dx, dy) {
    view.yaw = Math.max(-turn[0], Math.min(turn[0], view.yaw - dx * 0.006));
    view.pitch = Math.max(-turn[1], Math.min(turn[1], view.pitch + dy * 0.006));
  }
  function zoom(factor) { view.zoom = Math.max(story ? 1 : 0.6, Math.min(5, view.zoom * factor)); }

  // Weathering runs at a set number of steps per second whatever the
  // display's refresh rate. A struggling device first draws fewer pixels,
  // then weathers more slowly. The story takes about a minute and a quarter.
  let fullPace = story ? given('pace', tale.steps / 75, 0, 480) : embed ? given('pace', 30, 0, 480) : phone ? 240 : 360;
  // How far through the story the rock may go; an embedding page can tie it to reading.
  let until = given('until', 1, 0, 1);
  // An embedded lab block shown to a reader who asked for reduced motion is
  // weathered by a head start and then holds still. (The story shows a still.)
  const still = embed && lab && quiet;
  const firstHead = Math.round(given('steps', still ? 8000 : 0, 0, 60000));
  // Embedded, the camera is fixed, so that whatever the page lays over the rock stays put.
  const drift = !embed || query.has('sway');
  let head = 0, finished = false, visible = true;
  let pace = fullPace, owed = 0, inFlight = 0, previous, slow = 0, fast = 0, frames = 0, active = true, drawn, told = false, busy = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);

  let paused = false;
  for (const name of ['moisture', 'wind', 'bedding']) {
    const input = document.querySelector(`#${name}`);
    input.value = controls[name];
    input.oninput = () => { controls[name] = Number(input.value); };
  }
  const button = name => document.querySelector(`#${name}`);
  const describe = () => {
    caption.textContent = controls.gradient ? words.gradientCaption : view.water ? words.waterCaption : words.rockCaption;
  };
  button('again').onclick = button('replay').onclick = () => reset();
  button('pause').onclick = () => {
    paused = !paused;
    button('pause').setAttribute('aria-pressed', paused);
    button('pause').textContent = paused ? words.play : words.pause;
  };
  button('water').onclick = () => { view.water = !view.water; button('water').setAttribute('aria-pressed', view.water); describe(); };
  button('gradient').onclick = () => {
    controls.gradient = !controls.gradient;
    button('gradient').setAttribute('aria-pressed', controls.gradient);
    describe();
  };
  button('fold').onclick = () => {
    const folded = panel.classList.toggle('folded');
    button('fold').textContent = folded ? '▴' : '▾';
    button('fold').setAttribute('aria-expanded', !folded);
    caption.hidden = folded;
  };
  describe();

  // The embedding page may steer the rock: { tafoni: { pace, until, paused,
  // moisture, wind, bedding, gradient, water, yaw, pitch, zoom, x, y, reset } }.
  const tell = state => say({ state, stepCount, progress: story ? Math.min(1, stepCount / tale.steps) : null });
  const obey = ask => {
    const asked = (name, least, most) => {
      const value = Number(ask[name]);
      return ask[name] != null && Number.isFinite(value) ? Math.min(most, Math.max(least, value)) : undefined;
    };
    fullPace = pace = asked('pace', 0, 480) ?? fullPace;
    until = asked('until', 0, 1) ?? until;
    for (const name of ['moisture', 'wind', 'bedding']) controls[name] = asked(name, 0, 1) ?? controls[name];
    view.yaw = asked('yaw', -1.35, 1.35) ?? view.yaw;
    view.pitch = asked('pitch', -0.9, 0.9) ?? view.pitch;
    view.zoom = asked('zoom', 0.6, 5) ?? view.zoom;
    view.aimX = asked('x', 0, 1) ?? view.aimX;
    view.aimY = asked('y', 0, 1) ?? view.aimY;
    if (ask.paused != null) paused = Boolean(ask.paused);
    if (ask.gradient != null) controls.gradient = Boolean(ask.gradient);
    if (ask.water != null) view.water = Boolean(ask.water);
    if (ask.reset != null) reset(Number(ask.reset) > 0 ? Number(ask.reset) : undefined);
  };

  // Time a plain block to learn how many voxels this GPU updates per
  // millisecond; only a clearly faster GPU is given the larger rock.
  async function speed() {
    allocate(128, 128, 64);
    run(initPipeline);
    const batch = count => {
      for (let i = 0; i < count; i++) run(stepPipeline);
      return gpu.queue.onSubmittedWorkDone();
    };
    await batch(4);
    // A page that is still loading stalls now and then; the quickest of
    // several short batches is the GPU's own pace.
    let quickest = Infinity;
    for (let i = 0; i < 4; i++) {
      const began = performance.now();
      await batch(12);
      quickest = Math.min(quickest, performance.now() - began);
    }
    return nx * ny * nz * 12 / quickest;
  }
  const voxelsPerMs = await speed();
  const asked = Number(query.get('n')), roomy = !phone && voxelsPerMs > 1.8e6;
  if (story) {
    // The photograph is three wide by four tall.
    const wide = asked >= 48 ? Math.round(asked / 12) * 12 : roomy ? 192 : 144;
    allocate(wide, wide / 3 * 4, Math.round(wide * 0.44 / 4) * 4);
  } else {
    const wide = asked >= 64 ? Math.round(asked / 64) * 64 : roomy ? 192 : 128;
    if (wide !== nx) allocate(wide, wide, wide / 2);
  }

  function frame(now) {
    if (!active) return;
    requestAnimationFrame(frame);
    if (document.hidden || !visible) { previous = undefined; return; }
    if (inFlight >= 2) return;
    const gap = Math.min(now - (previous ?? now - 16.7), 100);
    previous = now;
    // Only frames that follow real work say anything about this device's speed.
    slow = busy && gap > 34 ? slow + 1 : 0;
    fast = busy && gap < 20 ? fast + 1 : 0;
    if (slow >= 8) {
      if (resolution > 0.7) resolution *= 0.85;
      else if (pace > 120) pace *= 0.8;
      else if (resolution > 0.5) resolution = Math.max(0.5, resolution * 0.85);
      else pace = Math.max(Math.min(30, fullPace), pace * 0.8);
      slow = 0;
    }
    if (fast >= 120) {
      if (pace < fullPace) pace = Math.min(fullPace, pace * 1.15);
      else resolution = Math.min(1, resolution * 1.1);
      fast = 0;
    }
    // A head start is taken in quick bursts before the set pace takes over.
    const left = story ? Math.max(0, Math.floor(until * tale.steps) - stepCount) : Infinity;
    let steps = Math.min(head, 16, left);
    head -= steps;
    if (!paused && !still) {
      owed = Math.min(owed + pace * gap / 1000, 8);
      const due = Math.min(Math.floor(owed), left - steps);
      owed -= Math.floor(owed);
      steps += due;
    }
    advance(steps);
    busy = steps > 0;
    if (steps) frames++;
    if (steps && frames % 12 === 0) sound().catch(() => {});
    glide += (scrolled - glide) * (1 - Math.exp(-gap / 700));
    if (story && stepCount >= tale.steps && !finished) { finished = true; tell('done'); }
    // While it weathers, the story's rock drifts a little so its depth shows; at rest it is still.
    sway.amount += ((story && drift && !finished && !paused ? 1 : 0) - sway.amount) * (1 - Math.exp(-gap / 1800));
    sway.yaw = 0.05 * sway.amount * Math.sin(now / 2300);
    sway.pitch = 0.03 * sway.amount * Math.sin(now / 3100);
    // Without motion, the head start shows as an occasional still, not a film.
    if (still && head > 0 && frames % 45) return;
    // The rock is only redrawn when it or the view of it has changed.
    const looking = [stepCount, scrolled, glide.toFixed(2), seed, view.yaw, view.pitch, view.zoom, view.aimX, view.aimY, view.water,
      sway.yaw.toFixed(4), sway.pitch.toFixed(4), canvas.clientWidth, canvas.clientHeight, panel.className, resolution].join();
    if (looking === drawn) return;
    drawn = looking;
    busy = true;
    draw();
    inFlight++;
    gpu.queue.onSubmittedWorkDone().then(() => {
      inFlight--;
      canvas.dataset.renderer = 'webgpu';
      if (!told) { told = true; tell('ready'); }
    }).catch(() => stop(words.lost));
    canvas.dataset.pace = JSON.stringify({
      grid, pace: Math.round(pace), resolution: +resolution.toFixed(2), stepCount, scrolled, finished,
      megavoxelsPerMs: +(voxelsPerMs / 1e6).toFixed(2),
    });
  }
  function stop(message) { active = false; notice.textContent = message; tell('lost'); }
  gpu.lost.then(() => stop(words.lost));
  gpu.addEventListener('uncapturederror', e => { console.error(e.error); stop(words.lost); });

  reset(seed);
  inbox.splice(0).forEach(obey);
  deliver = obey;
  panel.hidden = caption.hidden = embed || story;
  corner.hidden = embed || lab;
  if (!diagnostic) { requestAnimationFrame(frame); return; }

  draw();
  await gpu.queue.onSubmittedWorkDone();
  canvas.dataset.renderer = 'webgpu';
  window.tafoni = {
    controls, tuning, tale, view, grid, voxelsPerMs,
    async advance(count) {
      for (let done = 0; done < count; done += 40) { advance(Math.min(40, count - done)); await sound(); }
      glide = scrolled;
      draw();
      await gpu.queue.onSubmittedWorkDone();
      return stepCount;
    },
    async reset(nextSeed) { reset(nextSeed); draw(); await gpu.queue.onSubmittedWorkDone(); },
    async draw() { draw(); await gpu.queue.onSubmittedWorkDone(); },
    // GPU cost in milliseconds of one step and of one frame at the given size,
    // batched so that presentation and scheduling overheads do not count.
    async cost(width, height, count = 40) {
      const done = () => gpu.queue.onSubmittedWorkDone();
      await done();
      let began = performance.now();
      for (let i = 0; i < count; i++) { stepCount++; run(stepPipeline); }
      await done();
      const step = (performance.now() - began) / count;
      const target = gpu.createTexture({ size: [width, height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT });
      const encoder = gpu.createCommandEncoder();
      for (let i = 0; i < count; i++) {
        const pass = encoder.beginRenderPass({ colorAttachments: [{ view: target.createView(), loadOp: 'clear', storeOp: 'store' }] });
        pass.setPipeline(drawPipeline);
        pass.setBindGroup(0, field.drawGroups[current]);
        pass.draw(3);
        pass.end();
      }
      began = performance.now();
      gpu.queue.submit([encoder.finish()]);
      await done();
      const frame = (performance.now() - began) / count;
      target.destroy();
      return { step: +step.toFixed(2), frame: +frame.toFixed(2) };
    },
    // Relief statistics from the rock texture: depth of the first solid voxel in each column.
    async relief() {
      const row = rowBytes();
      const buffer = gpu.createBuffer({ size: row * ny * nz, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
      const encoder = gpu.createCommandEncoder();
      encoder.copyTextureToBuffer({ texture: field.aux[current] }, { buffer, bytesPerRow: row, rowsPerImage: ny }, grid);
      gpu.queue.submit([encoder.finish()]);
      await buffer.mapAsync(GPUMapMode.READ);
      const data = new Uint8Array(buffer.getMappedRange());
      const at = (x, y, z) => 4 * x + row * (y + ny * z);
      const depth = new Float32Array(nx * ny);
      let sum = 0, square = 0, least = nz, most = 0, wetSum = 0, filmSum = 0, surface = 0;
      for (let y = 0; y < ny; y++) for (let x = 0; x < nx; x++) {
        let z = 0;
        while (z < nz && data[at(x, y, z)] < 128) z++;
        depth[x + nx * y] = z;
        if (z === nz) continue;
        sum += z; square += z * z; least = Math.min(least, z); most = Math.max(most, z);
        wetSum += data[at(x, y, z) + 1] / 255; filmSum += data[at(x, y, z) + 2] / 255; surface++;
      }
      // Cells: connected regions lying deeper than the mean surface.
      const mean = sum / surface, deep = new Uint8Array(nx * ny);
      for (let i = 0; i < nx * ny; i++) if (depth[i] < nz && depth[i] > mean + 1) deep[i] = 1;
      let cells = 0;
      const stack = [];
      for (let i = 0; i < nx * ny; i++) {
        if (deep[i] !== 1) continue;
        cells++; stack.push(i); deep[i] = 2;
        while (stack.length) {
          const j = stack.pop(), x = j % nx, y = (j - x) / nx;
          for (const [a, b] of [[x + 1, y], [x - 1, y], [x, y + 1], [x, y - 1]]) {
            if (a < 0 || b < 0 || a >= nx || b >= ny) continue;
            const k = a + nx * b;
            if (deep[k] === 1) { deep[k] = 2; stack.push(k); }
          }
        }
      }
      buffer.unmap(); buffer.destroy();
      return {
        steps: stepCount, scrolled, mean: +mean.toFixed(2), spread: +Math.sqrt(square / surface - mean * mean).toFixed(2),
        row: Array.from(depth.subarray(nx * (ny >> 1), nx * (ny >> 1) + nx)),
        least, most, wet: +(wetSum / surface).toFixed(3), film: +(filmSum / surface).toFixed(3), cells,
        rock: +(surface / (nx * ny)).toFixed(3),
      };
    },
  };
}

if (story && (quiet || query.has('still'))) rest('still');
else start().catch(error => {
  console.error(error);
  notice.textContent = words.needsGpu;
  if (story) rest('unsupported'); else say({ state: 'unsupported' });
});
