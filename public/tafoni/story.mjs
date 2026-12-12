// The story: the photographed rock, seen from the front, weathering in two
// dimensions until it looks as it does today, then holding still.
export async function start({ assetVersion, query, diagnostic, embed, given, ease, aim, framing, rect, canvas, notice, panel, caption, corner, words, phone, say, listen }) {
  // How many steps the story lasts, and the weathering it runs on. Lengths
  // are in units of 1/144 of the picture's width. Each step is taken as two
  // half-steps, so that moisture keeps up with the digging on this finer grid.
  const tale = {
    steps: 1500, halves: 2,
    seep: 0.012, evaporation: 0.04, wetness: 0.2, spread: 0.2,
    salt: 0.0121, contrast: 3.5, deepest: 14,
    // The depth that the bare relief writes out as its largest number.
    sounded: 20,
  };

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
  // A picture, exactly as stored: no colour conversion, no alpha.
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
  // Asked for in pigment, the rock is drawn from the model's own fields in
  // made-up colour, and the photographs of it are never fetched.
  // Asked for as bare relief, nothing is drawn at all: the canvas holds the
  // depth dug, as numbers, for the embedding page to draw from.
  const look = {
    bare: query.get('material') === 'relief',
    pigment: query.has('pigment'), edge: given('edge', 1, 0, 1) >= 0.5,
    relief: given('relief', 1, 0, 2), grain: given('grain', 0.5, 0, 1),
    tint: [0.86, 0.82, 0.74], deep: [0.46, 0.41, 0.37],
  };
  const colour = text => {
    const hex = /^#?([0-9a-f]{6})$/i.exec(String(text ?? ''))?.[1];
    return hex ? [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16) / 255) : undefined;
  };
  look.tint = colour(query.get('tint')) ?? look.tint;
  look.deep = colour(query.get('shade')) ?? look.deep;
  const blank = () => gpu.createTexture({ size: [1, 1], format: 'rgba8unorm', usage: GPUTextureUsage.TEXTURE_BINDING });
  const [module, maps, pictures, grain] = await Promise.all([
    shader('./story.wgsl'), picture('./guide.png'),
    look.pigment || look.bare ? blank() : picture('./rock.webp'), look.pigment || look.bare ? blank() : picture('./grain.png'),
  ]);

  // The grid lies over the photograph, which is 896 by 1195: by default one
  // cell to two of its pixels each way, and a little coarser on a phone,
  // where it looks the same. Smaller numbers than 288 were grid sizes of the
  // earlier, three-dimensional story and mean the default here.
  const asked = Math.round(given('n', 0, 0, 896));
  const wide = asked < 288 ? (phone ? 320 : 448) : asked, tall = Math.round(wide * 1195 / 896);
  const grid = [wide, tall];
  const state = [0, 1].map(i => gpu.createTexture({
    label: `rock ${i}`, format: 'rgba32float', size: grid,
    usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_SRC,
  }));
  const paramBuffer = gpu.createBuffer({ label: 'story', size: 160, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const smooth = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear' });
  const repeating = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear', addressModeU: 'repeat', addressModeV: 'repeat' });

  // What never changes (worked out once, when the rock is laid down) and what
  // the drawing reads between cells (rewritten with every half-step).
  const sheet = label => gpu.createTexture({
    label, format: 'rgba16float', size: grid, usage: GPUTextureUsage.STORAGE_BINDING | GPUTextureUsage.TEXTURE_BINDING,
  });
  const ground = sheet('ground'), shown = sheet('shown');

  const uniform = { binding: 0, buffer: { type: 'uniform' } };
  const writes = (binding, format) => ({ binding, visibility: GPUShaderStage.COMPUTE, storageTexture: { access: 'write-only', format } });
  const reads = (binding, visibility, sampleType = 'float') => ({ binding, visibility, texture: { sampleType } });
  const initLayout = gpu.createBindGroupLayout({ entries: [
    { ...uniform, visibility: GPUShaderStage.COMPUTE }, reads(2, GPUShaderStage.COMPUTE),
    { binding: 3, visibility: GPUShaderStage.COMPUTE, sampler: { type: 'filtering' } },
    writes(4, 'rgba32float'), writes(8, 'rgba16float'), writes(10, 'rgba16float'),
  ] });
  const stepLayout = gpu.createBindGroupLayout({ entries: [
    { ...uniform, visibility: GPUShaderStage.COMPUTE }, reads(1, GPUShaderStage.COMPUTE, 'unfilterable-float'),
    writes(4, 'rgba32float'), reads(9, GPUShaderStage.COMPUTE), writes(10, 'rgba16float'),
  ] });
  const drawLayout = gpu.createBindGroupLayout({ entries: [
    { ...uniform, visibility: GPUShaderStage.FRAGMENT }, reads(2, GPUShaderStage.FRAGMENT),
    { binding: 3, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
    reads(5, GPUShaderStage.FRAGMENT), reads(6, GPUShaderStage.FRAGMENT),
    { binding: 7, visibility: GPUShaderStage.FRAGMENT, sampler: { type: 'filtering' } },
    reads(9, GPUShaderStage.FRAGMENT), reads(11, GPUShaderStage.FRAGMENT),
  ] });
  const params = { binding: 0, resource: { buffer: paramBuffer } };
  // initGroups[i] and stepGroups[i] write copy 1 - i; stepGroups[i] reads copy i.
  const initGroups = [0, 1].map(i => gpu.createBindGroup({ layout: initLayout, entries: [
    params, { binding: 2, resource: maps.createView() }, { binding: 3, resource: smooth },
    { binding: 4, resource: state[1 - i].createView() }, { binding: 8, resource: ground.createView() }, { binding: 10, resource: shown.createView() },
  ] }));
  const stepGroups = [0, 1].map(i => gpu.createBindGroup({ layout: stepLayout, entries: [
    params, { binding: 1, resource: state[i].createView() }, { binding: 4, resource: state[1 - i].createView() },
    { binding: 9, resource: ground.createView() }, { binding: 10, resource: shown.createView() },
  ] }));
  const drawGroup = gpu.createBindGroup({ layout: drawLayout, entries: [
    params, { binding: 2, resource: maps.createView() }, { binding: 3, resource: smooth },
    { binding: 5, resource: pictures.createView() }, { binding: 6, resource: grain.createView() }, { binding: 7, resource: repeating },
    { binding: 9, resource: ground.createView() }, { binding: 11, resource: shown.createView() },
  ] });
  const pipeline = (layout, entryPoint) => gpu.createComputePipelineAsync({
    layout: gpu.createPipelineLayout({ bindGroupLayouts: [layout] }), compute: { module, entryPoint },
  });
  const [initPipeline, stepPipeline] = await Promise.all([pipeline(initLayout, 'init'), pipeline(stepLayout, 'step_')]);
  const format = navigator.gpu.getPreferredCanvasFormat();
  const context = canvas.getContext('webgpu');
  const clear = embed && !query.has('sky');
  context.configure({ device: gpu, format, alphaMode: clear && !look.bare ? 'premultiplied' : 'opaque' });
  const drawPipeline = await gpu.createRenderPipelineAsync({
    layout: gpu.createPipelineLayout({ bindGroupLayouts: [drawLayout] }),
    vertex: { module, entryPoint: 'screen' },
    fragment: { module, entryPoint: 'shade', targets: [{ format }] },
  });

  // The part of the picture on screen. The bare relief is always all of it,
  // one pixel of the canvas to each cell, whatever size the canvas is shown at.
  const seen = () => look.bare ? [0, 0, 1, 1] : framing(canvas.width, canvas.height);
  const material = look.bare ? {
    kind: 'relief', size: grid, depth: { high: 'r', low: 'g', bits: 16, range: [0, tale.sounded], unit: '1/144 of the picture width' }, coverage: 'b',
  } : undefined;
  if (material) canvas.dataset.material = JSON.stringify(material);
  const paramBytes = new ArrayBuffer(160);
  const paramInts = new Uint32Array(paramBytes, 0, 4);
  const paramFloats = new Float32Array(paramBytes, 16, 36);
  const randomSeed = () => Math.floor(Math.random() * 60000) + 1;
  let current = 0, stepCount = 0, halfCount = 0, seed = Number(query.get('seed')) || randomSeed();

  // Conditions change as the story runs. Salt works its way in from the
  // seaward outline, so the band of hollows widens; toward the end the seep
  // dries up, salt stops arriving and the rock comes to rest.
  function writeParams() {
    const progress = stepCount / tale.steps;
    paramInts.set([...grid, halfCount, 0]);
    paramFloats.set([
      tale.seep * (1 - ease(0.85, 1, progress)), tale.evaporation, tale.wetness, tale.spread,
      tale.salt, tale.contrast, tale.deepest, seed % 1000,
      0.06 + 1.1 * ease(0, 0.9, progress) ** 1.3, ease(0.82, 1, progress), +!clear, tale.sounded,
      ...seen(),
      0.5, 0.62, -0.6, 0,
      canvas.width, canvas.height, performance.now() / 1000, 0,
      look.bare ? 2 : +look.pigment, +(look.edge || !look.pigment), look.relief, look.grain,
      ...look.tint, 0,
      ...look.deep, 0,
    ]);
    gpu.queue.writeBuffer(paramBuffer, 0, paramBytes);
  }
  function run(pipeline, groups) {
    writeParams();
    const encoder = gpu.createCommandEncoder();
    const pass = encoder.beginComputePass();
    pass.setPipeline(pipeline);
    pass.setBindGroup(0, groups[current]);
    pass.dispatchWorkgroups(Math.ceil(wide / 8), Math.ceil(tall / 8));
    pass.end();
    gpu.queue.submit([encoder.finish()]);
    current = 1 - current;
  }
  // Each half-step is its own submission so that its random draws are its own.
  function advance(steps) {
    for (let i = 0; i < steps; i++) {
      stepCount++;
      for (let h = 0; h < tale.halves; h++) { halfCount++; run(stepPipeline, stepGroups); }
    }
  }
  function reset(nextSeed) {
    seed = nextSeed ?? randomSeed();
    stepCount = halfCount = 0;
    finished = false;
    head = firstHead;
    run(initPipeline, initGroups);
  }

  let resolution = 1;
  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2.5, 1600 / Math.max(width, height)) * resolution;
    const [w, h] = look.bare ? grid : [Math.max(1, Math.round(width * dpr)), Math.max(1, Math.round(height * dpr))];
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }
    writeParams();
    const encoder = gpu.createCommandEncoder();
    const pass = encoder.beginRenderPass({ colorAttachments: [{
      view: context.getCurrentTexture().createView(), loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0],
    }] });
    pass.setPipeline(drawPipeline);
    pass.setBindGroup(0, drawGroup);
    pass.draw(3);
    pass.end();
    gpu.queue.submit([encoder.finish()]);
  }

  // Weathering runs at a set number of steps per second whatever the
  // display's refresh rate, taking about twenty-five seconds in all. A
  // struggling device first draws fewer pixels, then weathers more slowly.
  let fullPace = given('pace', tale.steps / 25, 0, 480);
  // How far through the story the rock may go; an embedding page can tie it to reading.
  let until = given('until', 1, 0, 1);
  const firstHead = Math.round(given('steps', 0, 0, tale.steps));
  let head = 0, finished = false, visible = true, paused = false;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);
  let pace = fullPace, owed = 0, inFlight = 0, previous, slow = 0, fast = 0, active = true, drawn, told = false, busy = true;

  corner.querySelector('#replay').onclick = () => reset();
  canvas.style.cursor = 'default';
  canvas.ariaLabel = words.storyLabel;

  // The embedding page may steer the rock: { tafoni: { pace, until, paused,
  // zoom, x, y, view, reset } }, and in pigment { tint, shade, relief, grain }.
  // It is told which part of the picture is on screen.
  const tell = state => say({ state, stepCount, progress: Math.min(1, stepCount / tale.steps), view: seen(), material });
  const obey = ask => {
    const asked = (name, least, most) => {
      const value = Number(ask[name]);
      return ask[name] != null && Number.isFinite(value) ? Math.min(most, Math.max(least, value)) : undefined;
    };
    fullPace = pace = asked('pace', 0, 480) ?? fullPace;
    until = asked('until', 0, 1) ?? until;
    aim.zoom = asked('zoom', 1, 5) ?? aim.zoom;
    aim.x = asked('x', 0, 1) ?? aim.x;
    aim.y = asked('y', 0, 1) ?? aim.y;
    if (ask.view !== undefined) aim.view = rect(ask.view);
    look.relief = asked('relief', 0, 2) ?? look.relief;
    look.grain = asked('grain', 0, 1) ?? look.grain;
    look.tint = colour(ask.tint) ?? look.tint;
    look.deep = colour(ask.shade) ?? look.deep;
    if (ask.paused != null) paused = Boolean(ask.paused);
    if (ask.reset != null) reset(Number(ask.reset) > 0 ? Number(ask.reset) : undefined);
  };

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
      else if (pace > 0.75 * fullPace) pace *= 0.9;
      else if (resolution > 0.5) resolution = Math.max(0.5, resolution * 0.85);
      else pace = Math.max(0.5 * fullPace, pace * 0.9);
      slow = 0;
    }
    if (fast >= 120) {
      if (pace < fullPace) pace = Math.min(fullPace, pace * 1.15);
      else resolution = Math.min(1, resolution * 1.1);
      fast = 0;
    }
    // A head start is taken in quick bursts before the set pace takes over.
    const left = Math.max(0, Math.floor(until * tale.steps) - stepCount);
    let steps = Math.min(head, 24, left);
    head -= steps;
    if (!paused) {
      owed = Math.min(owed + pace * gap / 1000, 8);
      const due = Math.min(Math.floor(owed), left - steps);
      owed -= Math.floor(owed);
      steps += due;
    }
    advance(steps);
    busy = steps > 0;
    if (stepCount >= tale.steps && !finished) { finished = true; tell('done'); }
    // The rock is only redrawn when it or the view of it has changed.
    // The sky's clouds drift, slowly enough that fifteen pictures a second carry them.
    const looking = [stepCount, seed, aim.zoom, aim.x, aim.y, aim.view, look.relief, look.grain, look.tint, look.deep, canvas.clientWidth, canvas.clientHeight, resolution, clear || look.bare ? 0 : Math.floor(now / 66)].join();
    if (looking === drawn) return;
    drawn = looking;
    busy = true;
    draw();
    inFlight++;
    gpu.queue.onSubmittedWorkDone().then(() => {
      inFlight--;
      canvas.dataset.renderer = 'webgpu';
      if (!told) { told = true; tell('ready'); }
    }).catch(() => stop());
    canvas.dataset.pace = JSON.stringify({ grid, pace: Math.round(pace), resolution: +resolution.toFixed(2), stepCount, finished });
  }
  function stop() { active = false; notice.textContent = words.lost; tell('lost'); }
  gpu.lost.then(stop);
  gpu.addEventListener('uncapturederror', e => { console.error(e.error); stop(); });

  reset(seed);
  listen(obey);
  panel.hidden = caption.hidden = true;
  corner.hidden = embed;
  if (!diagnostic) { requestAnimationFrame(frame); return; }

  draw();
  await gpu.queue.onSubmittedWorkDone();
  canvas.dataset.renderer = 'webgpu';
  window.tafoni = {
    tale, aim, look, grid,
    async advance(count) { advance(count); draw(); await gpu.queue.onSubmittedWorkDone(); return stepCount; },
    async reset(nextSeed) { reset(nextSeed); draw(); await gpu.queue.onSubmittedWorkDone(); },
    async draw() { draw(); await gpu.queue.onSubmittedWorkDone(); },
    // GPU cost in milliseconds of one step and of one frame at the given size,
    // batched so that presentation and scheduling overheads do not count.
    async cost(width, height, count = 40) {
      const done = () => gpu.queue.onSubmittedWorkDone();
      await done();
      let began = performance.now();
      advance(count);
      await done();
      const step = (performance.now() - began) / count;
      const target = gpu.createTexture({ size: [width, height], format, usage: GPUTextureUsage.RENDER_ATTACHMENT });
      const encoder = gpu.createCommandEncoder();
      for (let i = 0; i < count; i++) {
        const pass = encoder.beginRenderPass({ colorAttachments: [{ view: target.createView(), loadOp: 'clear', storeOp: 'store' }] });
        pass.setPipeline(drawPipeline);
        pass.setBindGroup(0, drawGroup);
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
    // How deep the rock has been dug and how damp it is, over the cells that are rock at all.
    async dug() {
      const row = Math.ceil(wide * 16 / 256) * 256;
      const buffer = gpu.createBuffer({ size: row * tall, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ });
      const encoder = gpu.createCommandEncoder();
      encoder.copyTextureToBuffer({ texture: state[current] }, { buffer, bytesPerRow: row, rowsPerImage: tall }, grid);
      gpu.queue.submit([encoder.finish()]);
      await buffer.mapAsync(GPUMapMode.READ);
      const data = new Float32Array(buffer.getMappedRange());
      let deepest = 0, sum = 0, damp = 0, hollow = 0, bad = 0;
      for (let y = 0; y < tall; y++) for (let x = 0; x < wide; x++) {
        const i = y * row / 4 + x * 4, depth = data[i], moisture = data[i + 1];
        if (!Number.isFinite(depth) || !Number.isFinite(moisture)) bad++;
        deepest = Math.max(deepest, depth); sum += depth; damp += moisture;
        if (depth > 2) hollow++;
      }
      buffer.unmap(); buffer.destroy();
      const cells = wide * tall;
      return { steps: stepCount, deepest: +deepest.toFixed(2), mean: +(sum / cells).toFixed(3), damp: +(damp / cells).toFixed(3),
        hollow: +(hollow / cells).toFixed(3), bad };
    },
  };
}
