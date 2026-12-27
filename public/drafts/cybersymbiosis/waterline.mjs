import { makeIntertidal } from './intertidal.mjs';

const plate = document.querySelector('#opening-plate');
if (plate) watch(plate);

function watch(plate) {
  const sheet = plate.querySelector('.waterline-full');
  const canvas = plate.querySelector('canvas');
  const button = plate.querySelector('button');
  const still = matchMedia('(prefers-reduced-motion: reduce)');
  let render, failed = false, paused = still.matches, visible = true;
  let frame = 0, previous = 0, seconds = 0, resize = true;

  function stop() {
    cancelAnimationFrame(frame);
    frame = previous = 0;
  }
  function showPrint() {
    stop();
    canvas.hidden = true;
    button.hidden = true;
    render = null;
    failed = true;
  }
  function request() {
    if (!frame && visible && !document.hidden && !failed && (!paused || (render && resize))) {
      frame = requestAnimationFrame(draw);
    }
  }
  function draw(now) {
    frame = 0;
    if (previous && now-previous < 1000/30-1 && !resize) {
      request();
      return;
    }
    try {
      if (resize) {
        const w = sheet.clientWidth, h = sheet.clientHeight;
        if (!w || !h) return;
        const scale = Math.min(devicePixelRatio, 2, Math.sqrt(1_300_000/(w*h)));
        canvas.width = Math.round(w*scale);
        canvas.height = Math.round(h*scale);
      }
      if (!render) render = makeIntertidal(canvas);
      if (!render) return showPrint();
      const next = seconds + (previous ? Math.min(.25,(now-previous)/1000) : 0);
      if (render(next)) {
        seconds = next;
        previous = now;
        resize = false;
        canvas.hidden = false;
        button.hidden = false;
      }
    } catch {
      showPrint();
      return;
    }
    request();
  }
  function toggle(value) {
    paused = value;
    button.setAttribute('aria-label', paused ? button.dataset.play : button.dataset.pause);
    button.dataset.paused = String(paused);
    if (paused) stop();
    else request();
  }

  button.addEventListener('click', () => toggle(!paused));
  still.addEventListener('change', () => toggle(still.matches));
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); showPrint(); });
  canvas.addEventListener('webglcontextrestored', () => { failed = false; resize = true; request(); });
  new ResizeObserver(() => {
    resize = true;
    request();
  }).observe(sheet);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) request();
    else stop();
  }).observe(plate);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : request());
  addEventListener('pagehide', stop);
  addEventListener('pageshow', request);
  toggle(paused);
}
