import { makeIntertidal } from './intertidal.mjs?cut=voices';

export function waterline(plate, still, scheduleLayout, carry) {
  const sheet = plate.querySelector('.waterline-full');
  const canvas = plate.querySelector('canvas');
  const button = plate.querySelector('button');
  let render, visible = false, paused = still.matches, away = false;
  let frame = 0, previous = 0, seconds = 0, dirty = true;
  let width, height, density, progress = 0, firstLine = 2, narrow = false, passageEnd = -1, rate = 1;
  const ceiling = 1_300_000;
  let budget = ceiling, slowFrames = 0;

  function stop() {
    cancelAnimationFrame(frame);
    frame = previous = slowFrames = 0;
  }
  function showPrint() {
    stop();
    canvas.hidden = true;
    button.hidden = true;
    render = null;
    plate.removeAttribute('data-live');
    plate.setAttribute('data-print','');
    scheduleLayout();
  }
  function open() {
    try {
      render = makeIntertidal(canvas);
    } catch {
      return showPrint();
    }
    if (!render) return showPrint();
    plate.removeAttribute('data-print');
    plate.setAttribute('data-live','');
    dirty = true;
    scheduleLayout();
  }
  function size() {
    const w = sheet.clientWidth, h = sheet.clientHeight;
    if (!w || !h) return;
    density = Math.min(devicePixelRatio, 2, Math.sqrt(ceiling/(w*h)),
                       Math.max(1,Math.sqrt(budget/(w*h))));
    width = Math.round(w*density);
    height = Math.round(h*density);
    dirty = true;
    request();
  }
  function request() {
    if (!frame && visible && !away && !document.hidden && render && (!paused || dirty)) {
      frame = requestAnimationFrame(draw);
    }
  }
  function draw(now) {
    frame = 0;
    if (previous && now-previous < 1000/30-1 && !dirty) {
      request();
      return;
    }
    try {
      // Integrate speed, not phase: a turn back up the page must never
      // rewind the waves. When paused, scrolling redraws the same instant.
      const dt = previous && !paused ? Math.min(.2,(now-previous)/1000) : 0;
      const next = seconds + rate*dt;
      if (render(next,progress,width,height,density,firstLine,narrow,passageEnd)) {
        // Shed supersampling only after sustained pressure at rest. Never
        // oscillate resolution as the cost of the waves changes on scroll.
        slowFrames = !dirty && dt>.07 && density>1.1 && budget>360_000 ? slowFrames+1 : 0;
        seconds = next;
        // Move the type only on a painted wave, including pause and resume.
        carry(seconds);
        previous = paused ? 0 : now;
        dirty = false;
        canvas.hidden = false;
        button.hidden = still.matches;
        if (slowFrames>=6) {
          budget = Math.max(360_000,width*height*.5);
          slowFrames = 0;
          size();
        }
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
    request();
  }

  button.addEventListener('click', () => toggle(!paused));
  still.addEventListener('change', () => {
    dirty = true;
    toggle(still.matches);
  });
  canvas.addEventListener('webglcontextlost', event => { event.preventDefault(); showPrint(); });
  canvas.addEventListener('webglcontextrestored', open);
  new ResizeObserver(size).observe(sheet);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    if (visible) size();
    else stop();
  }).observe(plate);
  document.addEventListener('visibilitychange', () => document.hidden ? stop() : request());
  addEventListener('pagehide', () => { away = true; stop(); });
  addEventListener('pageshow', () => { away = false; size(); });
  open();
  toggle(paused);
  return (amount, line, mobile, end, reading, now) => {
    if (progress!==amount || firstLine!==line || narrow!==mobile || passageEnd!==end) dirty = true;
    progress = amount;
    firstLine = line;
    narrow = mobile;
    passageEnd = end;
    rate = 1-.945*reading;
    // The reading host is already in a layout animation frame. Apply its
    // latest coordinates here instead of trailing the text by another frame.
    if (dirty && visible && !away && !document.hidden && render && width) {
      cancelAnimationFrame(frame);
      draw(now);
    } else request();
  };
}
