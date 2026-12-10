// The lab: a plain block of rock in three dimensions that weathers freely
// and for ever, with sliders. Nothing about it is imposed.
export async function start({ assetVersion, query, diagnostic, embed, given, canvas, notice, panel, caption, corner, words, phone, quiet, say, listen }) {
  // Slider positions; everything the shaders need is derived in physics().
  const controls = {
    moisture: given('moisture', 0.2, 0, 1), wind: given('wind', 0.75, 0, 1), bedding: given('bedding', 0.35, 0, 1),
    gradient: query.has('gradient'),
  };
  const tuning = {
    evaporation: 0.03, wetness: 0.2, moistureDiffusion: 0.15, windDiffusion: 0.15,
    salt: 0.008, abrasion: 0.0005, loose: 0.02, surface: 9,
    // The dark film: how much it protects and how fast it spreads.
    crust: 1, film: 0.0004,
  };
  function physics() {
    return {
      supply: 0.0005 * 16 ** controls.moisture,
      recovery: 0.002 * 16 ** controls.wind,
      bedding: 0.5 * controls.bedding,
      ...tuning,
    };
  }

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
  const [simulation, drawing] = await Promise.all([shader('./sim.wgsl'), shader('./draw.wgsl')]);

  const paramBuffer = gpu.createBuffer({ label: 'physics', size: 80, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });
  const viewBuffer = gpu.createBuffer({ label: 'view', size: 96, usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST });

  const stepLayout = gpu.createBindGroupLayout({ entries: [
    { binding: 0, visibility: GPUShaderStage.COMPUTE, buffer: { type: 'uniform' } },
    { binding: 1, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: 'unfilterable-float', viewDimension: '3d' } },
    { binding: 2, visibility: GPUShaderStage.COMPUTE, texture: { sampleType: 'float', viewDimension: '3d' } },
    { binding: 3, visibility: GPUShaderStage.COMPUTE, storageTexture: { access: 'write-only', format: 'r32float', viewDimension: '3d' } },
    { binding: 4, visibility: GPUShaderStage.COMPUTE, storageTexture: { access: 'write-only', format: 'rgba8unorm', viewDimension: '3d' } },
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
  ] });
  const drawPipeline = await gpu.createRenderPipelineAsync({
    layout: gpu.createPipelineLayout({ bindGroupLayouts: [drawLayout] }),
    vertex: { module: drawing, entryPoint: 'screen' },
    fragment: { module: drawing, entryPoint: 'shade', targets: [{ format }] },
  });
  const sampler = gpu.createSampler({ magFilter: 'linear', minFilter: 'linear' });

  // The block of rock: two copies of each texture, read and written in turn.
  let grid, nx, ny, nz, field;
  function allocate(...size) {
    for (const resource of field ? [...field.state, ...field.aux, field.probe] : []) resource.destroy();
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
      ] })),
      drawGroups: aux.map(texture => gpu.createBindGroup({ layout: drawLayout, entries: [
        { binding: 0, resource: { buffer: viewBuffer } },
        { binding: 1, resource: texture.createView() },
        { binding: 2, resource: sampler },
      ] })),
      workgroups: grid.map(n => Math.ceil(n / 4)),
      probe: gpu.createBuffer({ label: 'layer probe', size: 2 * rowBytes() * ny, usage: GPUBufferUsage.COPY_DST | GPUBufferUsage.MAP_READ }),
    };
  }
  // Rows copied out of a texture must be a multiple of 256 bytes long.
  const rowBytes = () => Math.ceil(nx * 4 / 256) * 256;

  const paramBytes = new ArrayBuffer(80);
  const paramInts = new Uint32Array(paramBytes, 0, 4);
  const paramFloats = new Float32Array(paramBytes, 16, 16);
  const randomSeed = () => Math.floor(Math.random() * 60000) + 1;
  let current = 0, stepCount = 0, scrolled = 0, glide = 0, seed = Number(query.get('seed')) || randomSeed();

  function run(pipeline) {
    const p = physics();
    paramInts.set([...grid, stepCount]);
    paramFloats.set([
      p.supply, p.evaporation, p.wetness, p.moistureDiffusion,
      p.recovery, p.windDiffusion, p.loose, +controls.gradient,
      p.salt, p.abrasion, p.crust, p.bedding,
      seed, p.film, p.surface, scrolled,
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
    follow = false;
    head = firstHead;
    run(initPipeline);
  }

  // The block follows the weathering face. Two layers are read back
  // now and then: one near the front, to see whether the face has left it,
  // and one well short of the back, to see whether a hollow has grown that deep.
  const ahead = 5;
  let follow = false, sounding = false;
  async function sound() {
    if (sounding) return;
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
    yaw: given('yaw', -0.38, -1.35, 1.35), pitch: given('pitch', 0.14, -0.9, 0.9), zoom: given('zoom', 1, 0.6, 5),
    water: query.has('water'),
  };
  // Filling the frame brings the camera close enough that, seen head on, the
  // weathering face covers the whole canvas and the block's edges stay out of view.
  const fill = embed && query.has('fill');
  const viewData = new Float32Array(24);
  let resolution = 1;
  function draw() {
    const width = canvas.clientWidth, height = canvas.clientHeight;
    const dpr = Math.min(devicePixelRatio, 2, 1400 / Math.max(width, height)) * resolution;
    const w = Math.max(1, Math.round(width * dpr)), h = Math.max(1, Math.round(height * dpr));
    if (w !== canvas.width || h !== canvas.height) { canvas.width = w; canvas.height = h; }

    const aspect = w / h, tanY = Math.tan(0.24), tanX = tanY * aspect;
    const cp = Math.cos(view.pitch), sp = Math.sin(view.pitch), cy = Math.cos(view.yaw), sy = Math.sin(view.yaw);
    const forward = [sy * cp, -sp, cy * cp], right = [cy, 0, -sy], up = [sy * sp, cp, cy * sp];
    // The rock is framed in whatever the caption and controls leave free:
    // between them on a tall screen, beside them on a wide one.
    const shown = !panel.hidden && !panel.classList.contains('folded');
    const below = shown && aspect < 1 ? panel.offsetHeight / height : 0;
    const above = shown && aspect < 1 ? caption.offsetHeight / height : 0;
    const beside = shown && aspect >= 1 ? Math.min(0.45, (panel.getBoundingClientRect().right + 12) / width) : 0;
    const fit = Math.max(1.12 * ny / 2 / (tanY * (1 - Math.min(0.5, below + above))), 1.25 * nx / 2 / (tanX * (1 - beside)));
    const distance = fill ? Math.max(0.8 * Math.min(ny / 2 / tanY, nx / 2 / tanX) / view.zoom, nz * 0.4) : fit / view.zoom + nz * 0.5;
    const lift = (below - above) * tanY * distance, slide = beside * tanX * distance;
    const target = [nx / 2, ny / 2, nz * 0.3 + glide - scrolled];
    const eye = target.map((value, i) => value - up[i] * lift - right[i] * slide - forward[i] * distance);
    viewData.set([...eye, scrolled % 4096, ...right, tanX, ...up, tanY, ...forward, 0, ...grid, +view.water, -0.6, 0.66, -0.45, +!clear]);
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

  // One finger orbits; two fingers pinch to zoom.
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
    view.yaw = Math.max(-1.35, Math.min(1.35, view.yaw - dx * 0.006));
    view.pitch = Math.max(-0.9, Math.min(0.9, view.pitch + dy * 0.006));
  }
  function zoom(factor) { view.zoom = Math.max(0.6, Math.min(5, view.zoom * factor)); }

  // Weathering runs at a set number of steps per second whatever the
  // display's refresh rate. A struggling device first draws fewer pixels,
  // then weathers more slowly.
  let fullPace = embed ? given('pace', 30, 0, 480) : phone ? 240 : 360;
  // An embedded block shown to a reader who asked for reduced motion is
  // weathered by a head start and then holds still.
  const still = embed && quiet;
  const firstHead = Math.round(given('steps', still ? 8000 : 0, 0, 60000));
  let head = 0, visible = true;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }).observe(canvas);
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
  button('again').onclick = () => reset();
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

  // The embedding page may steer the rock: { tafoni: { pace, paused, moisture,
  // wind, bedding, gradient, water, yaw, pitch, zoom, reset } }.
  const tell = state => say({ state, stepCount });
  const obey = ask => {
    const asked = (name, least, most) => {
      const value = Number(ask[name]);
      return ask[name] != null && Number.isFinite(value) ? Math.min(most, Math.max(least, value)) : undefined;
    };
    fullPace = pace = asked('pace', 0, 480) ?? fullPace;
    for (const name of ['moisture', 'wind', 'bedding']) controls[name] = asked(name, 0, 1) ?? controls[name];
    view.yaw = asked('yaw', -1.35, 1.35) ?? view.yaw;
    view.pitch = asked('pitch', -0.9, 0.9) ?? view.pitch;
    view.zoom = asked('zoom', 0.6, 5) ?? view.zoom;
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
  const wide = asked >= 64 ? Math.round(asked / 64) * 64 : roomy ? 192 : 128;
  if (wide !== nx) allocate(wide, wide, wide / 2);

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
    let steps = Math.min(head, 16);
    head -= steps;
    if (!paused && !still) {
      owed = Math.min(owed + pace * gap / 1000, 8);
      steps += Math.floor(owed);
      owed -= Math.floor(owed);
    }
    advance(steps);
    busy = steps > 0;
    if (steps) frames++;
    if (steps && frames % 12 === 0) sound().catch(() => {});
    glide += (scrolled - glide) * (1 - Math.exp(-gap / 700));
    // Without motion, the head start shows as an occasional still, not a film.
    if (still && head > 0 && frames % 45) return;
    // The rock is only redrawn when it or the view of it has changed.
    const looking = [stepCount, scrolled, glide.toFixed(2), seed, view.yaw, view.pitch, view.zoom, view.water,
      canvas.clientWidth, canvas.clientHeight, panel.className, resolution].join();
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
      grid, pace: Math.round(pace), resolution: +resolution.toFixed(2), stepCount, scrolled,
      megavoxelsPerMs: +(voxelsPerMs / 1e6).toFixed(2),
    });
  }
  function stop(message) { active = false; notice.textContent = message; tell('lost'); }
  gpu.lost.then(() => stop(words.lost));
  gpu.addEventListener('uncapturederror', e => { console.error(e.error); stop(words.lost); });

  reset(seed);
  listen(obey);
  panel.hidden = caption.hidden = embed;
  corner.hidden = true;
  if (!diagnostic) { requestAnimationFrame(frame); return; }

  draw();
  await gpu.queue.onSubmittedWorkDone();
  canvas.dataset.renderer = 'webgpu';
  window.tafoni = {
    controls, tuning, view, grid, voxelsPerMs,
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

