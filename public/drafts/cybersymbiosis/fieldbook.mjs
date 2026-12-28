import { pigment } from './ultramarine.mjs?press=1';

const reduce = matchMedia('(prefers-reduced-motion: reduce)');
const switcher = document.querySelector('#motion');
const atlas = new Image();
const clamp = n => Math.min(1, Math.max(0, n));
const plates = new Map();
const pens = new Map();
let asleep = false, paused = false, frame = 0, layout = true;

// A reader puts a joint anywhere between two hands. Both lines take a
// different route to that joint. The next attempt replaces this drawing;
// neither the point nor any other part of the reading leaves the page.
function join() {
  const button = document.querySelector('#meet');
  const figure = button.closest('figure');
  const words = [...figure.querySelectorAll('figcaption p')];
  const lines = figure.querySelector('.counterpoint');
  const bath = plates.get(figure.querySelector('[data-paint]'));
  const ns = lines.namespaceURI;
  let index = 0;
  const make = (name, attrs) => {
    const node = document.createElementNS(ns, name);
    for (const [key,value] of Object.entries(attrs)) node.setAttribute(key,value);
    lines.append(node);
    return node;
  };
  function route(side, x, y) {
    const root = side === 1 ? [44,302] : [561,126];
    const dx = x-root[0], dy = y-root[1];
    const pt = (f, h) => [root[0]+dx*f+Math.sin(f*11)*7, root[1]+dy*f+h*side];
    const leg = `M${root} Q${pt(.1,18)} ${pt(.29,-37)} T${pt(.61,-18)} Q${pt(.79,40)} ${x},${y}`;
    const twigs = [
      `M${pt(.29,-37)} Q${pt(.18,-61)} ${pt(.26,-100)} T${pt(.59,-118)}`,
      `M${pt(.61,-18)} Q${pt(.67,81)} ${pt(.39,72)} T${pt(.24,108)}`,
      `M${pt(.61,-18)} L${pt(.68,-70)} Q${pt(.65,-95)} ${pt(.78,-83)}`
    ];
    for (const [i,d] of [leg,...twigs].entries()) {
      make('path',{d,class:'halo', 'stroke-width': i ? 3.1 : 6.5});
      make('path',{d,stroke:'#181a22','stroke-width':i ? 1.6 : 3.7});
    }
    for (const [cx,cy] of [pt(.29,-37),pt(.61,-18),pt(.59,-118),pt(.39,72),pt(.78,-83)]) {
      make('ellipse',{cx,cy,rx:4,ry:5.2,fill:'#191824',stroke:'#fff6df','stroke-width':1.6});
    }
    make('circle',{cx:root[0],cy:root[1],r:16,fill:side > 0 ? '#0b32ac' : '#cc3114',stroke:'#191824','stroke-width':2});
  }
  function sketch(x,y,animate) {
    lines.replaceChildren();
    route(1,x,y);
    route(-1,x,y);
    make('path',{d:`M${x+14},${y-20}c-62,-19 -46,58 -3,40c29,-13 9,-46 -15,-43`,stroke:'#191824','stroke-width':3});
    make('circle',{cx:x,cy:y,r:11,stroke:'#241917','stroke-width':3,fill:'#ffcd43'});
    if (animate && !paused && !reduce.matches && lines.animate) {
      for (const stroke of lines.querySelectorAll('path')) {
        const length = stroke.getTotalLength();
        stroke.animate({strokeDasharray:[`${length} ${length}`,`${length} ${length}`],
          strokeDashoffset:[length,0]}, {duration:700,easing:'cubic-bezier(.16,.72,.31,1)'});
      }
    }
  }
  button.addEventListener('click', event => {
    const area = button.getBoundingClientRect();
    const region = Math.floor(3*clamp((event.clientX-area.left)/area.width));
    const pairing = [1,0,2,2][region];
    index = !event.detail || pairing===index ? (index+1)%words.length : pairing;
    const keyboard = [[.50,.48],[.37,.34],[.64,.62]][index];
    const x = event.detail ? Math.max(.2,Math.min(.8,(event.clientX-area.left)/area.width)) : keyboard[0];
    const y = event.detail ? Math.max(.23,Math.min(.77,(event.clientY-area.top)/area.height)) : keyboard[1];
    bath.point = [x,y];
    bath.age = 0;
    bath.dirty = true;
    sketch(x*600,y*444,true);
    words.forEach((p,i) => p.setAttribute('aria-hidden',String(i !== index)));
    request();
  });
  sketch(300,213,false);
  button.hidden = false;
}

// All painting lives in document coordinates. A frame may change the ink or
// pigment, never a text position, line break, scroll offset or page height.
function request() {
  if (!frame && !asleep && !document.hidden) frame = requestAnimationFrame(draw);
}
function measure() {
  layout = true;
  request();
}
function still(plate) {
  plate.draw = null;
  plate.canvas.hidden = true;
  plate.clock = 1.2;
  plate.last = 0;
}
function prepare(node, plate) {
  // The WebP header exposes dimensions before the pixels can be uploaded.
  // Keep the paper print visible until the complete image is available.
  if (plate.failed || reduce.matches || !atlas.complete || !atlas.naturalWidth) return;
  try {
    plate.draw = pigment(plate.canvas, atlas, node.dataset.paint);
    plate.failed = !plate.draw;
    plate.dirty = true;
  } catch {
    plate.failed = true;
    still(plate);
  }
}
function draw(now) {
  frame = 0;
  if (switcher.hidden !== reduce.matches) motion();
  let keep = false;
  const moving = !paused && !reduce.matches;
  const height = document.documentElement.clientHeight;
  if (layout) {
    for (const [node, strokes] of pens) {
      if (!moving) {
        for (const stroke of strokes) stroke.style.removeProperty('stroke-dashoffset');
        continue;
      }
      const box = node.getBoundingClientRect();
      const p = (height*.91-box.top)/(height*.4+box.height*.22);
      for (const stroke of strokes) {
        const start = Number(stroke.dataset.from || 0);
        const end = Number(stroke.dataset.to || 1);
        const amount = clamp((p-start)/(end-start));
        stroke.style.strokeDashoffset = (1-amount).toFixed(4);
      }
    }
  }
  for (const [node, plate] of plates) {
    if (!plate.near || reduce.matches) continue;
    if (!plate.draw) prepare(node,plate);
    if (!plate.draw) continue;
    if (layout || plate.dirty) {
      const box = node.getBoundingClientRect();
      plate.visible = box.bottom > 0 && box.top < height;
      const page = clamp((height-box.top)/(height+box.height));
      if (!paused) plate.page = node.dataset.paint === 'flood'
        ? clamp(-box.top/box.height) : page;
      const ratio = Math.min(devicePixelRatio,2,Math.sqrt(plate.budget/(box.width*box.height)));
      const w = Math.max(1,Math.round(box.width*ratio));
      const h = Math.max(1,Math.round(box.height*ratio));
      if (plate.canvas.width !== w || plate.canvas.height !== h) {
        plate.canvas.width = w;
        plate.canvas.height = h;
        plate.dirty = true;
      }
    }
    if (!plate.visible) { plate.last = 0; continue; }
    if (!moving && !plate.dirty) continue;
    keep ||= moving;
    if (plate.last && now-plate.last < 1000/30-1 && !plate.dirty) continue;
    const dt = moving && plate.last ? Math.min(.15,(now-plate.last)*.001) : 0;
    plate.clock += dt;
    plate.age += dt;
    plate.last = moving ? now : 0;
    try {
      plate.draw(plate.clock, plate.page, ...plate.point, moving ? plate.age : 9);
      plate.canvas.hidden = false;
      plate.dirty = false;
      plate.slow = dt > .075 && plate.budget > 235000 ? plate.slow+1 : 0;
      if (plate.slow >= 6) {
        plate.budget = Math.max(235000,plate.budget*.55);
        plate.slow = 0;
        plate.dirty = true;
      }
    } catch {
      plate.failed = true;
      still(plate);
    }
  }
  layout = false;
  if (keep) request();
}

const observer = new IntersectionObserver(entries => {
  for (const {target,isIntersecting} of entries) {
    const plate = plates.get(target);
    plate.near = isIntersecting;
    plate.last = 0;
    plate.dirty = true;
  }
  measure();
},{rootMargin:'180px 0px'});
for (const node of document.querySelectorAll('[data-paint]')) {
  const canvas = node.querySelector('canvas');
  const plate = {canvas,near:false,visible:false,clock:1.2,age:9,last:0,page:0,
    point:[.5,.48],dirty:true,failed:false,slow:0,budget:880000};
  plates.set(node,plate);
  observer.observe(node);
  canvas.addEventListener('webglcontextlost', event => {
    event.preventDefault();
    plate.failed = true;
    still(plate);
  });
  canvas.addEventListener('webglcontextrestored', () => {
    plate.failed = false;
    measure();
  });
  if (node.dataset.paint !== 'duet') {
    node.addEventListener('pointerdown', event => {
      if (paused || reduce.matches || !event.isPrimary) return;
      const box = node.getBoundingClientRect();
      plate.point = [(event.clientX-box.left)/box.width,(event.clientY-box.top)/box.height];
      plate.age = 0;
      plate.dirty = true;
      request();
    },{passive:true});
  }
}
for (const node of document.querySelectorAll('[data-pen]')) {
  pens.set(node,node.querySelectorAll('[pathLength]'));
}
function motion() {
  switcher.hidden = reduce.matches;
  switcher.setAttribute('aria-label',paused ? switcher.dataset.play : switcher.dataset.pause);
  switcher.dataset.paused = String(paused);
  if (paused || reduce.matches) {
    for (const path of document.querySelectorAll('.counterpoint path')) {
      for (const run of path.getAnimations()) run.finish();
    }
  }
  for (const plate of plates.values()) {
    plate.last = 0;
    if (reduce.matches) plate.canvas.hidden = true;
    else plate.dirty = true;
  }
  if (!reduce.matches && !atlas.src) atlas.src = './ink/felt.webp';
  measure();
}
// Keep the current chapter when changing languages, without intercepting
// link activation, history restoration, or the browser's own scrolling.
const language = document.querySelector('nav a');
const other = language.getAttribute('href');
const sections = [...document.querySelectorAll('section[id],footer[id]')];
language.addEventListener('click', () => {
  const here = sections.filter(s => s.getBoundingClientRect().top < innerHeight*.44).pop();
  language.setAttribute('href',other + (here ? `#${here.id}` : ''));
});
switcher.addEventListener('click', () => { paused = !paused; motion(); });
reduce.addEventListener('change',motion);
atlas.addEventListener('load',measure);
addEventListener('scroll',measure,{passive:true});
addEventListener('resize',measure);
new ResizeObserver(measure).observe(document.body);
function sleep(value) {
  asleep = value;
  if (asleep) {
    cancelAnimationFrame(frame);
    frame = 0;
    for (const plate of plates.values()) plate.last = 0;
  } else measure();
}
document.addEventListener('visibilitychange',() => sleep(document.hidden));
addEventListener('pagehide',() => sleep(true));
addEventListener('pageshow',() => sleep(false));
join();
motion();
