import { oceanScore } from './solo-ocean-host.mjs?score=nacre';
import { koala } from './koala-drift.mjs?grain=3';

const clamp = x => Math.max(0, Math.min(1, x));
const root = document.querySelector('[data-symbiosis-reading]');
if (root) read(root);
function ease(x) {
  const u = clamp(x);
  return u*u*(3-2*u);
}

function read(root) {
  const plate = root.querySelector('#opening-plate');
  const cover = document.querySelector('[data-waterline]');
  const viewport = root.querySelector('.field-viewport');
  const small = matchMedia('(max-width: 760px) and (orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const anchor = root.querySelector('#nonhuman-partnership');
  const prose = root.querySelector('.symbiosis-prose');
  const finale = document.querySelector('.ocean-finale');
  const ocean = oceanScore(schedule);
  const sea=document.querySelector('#ocean-understory');
  const film = koala(document.querySelector('.koala-film'),sea,reduced,scheduleFilm);
  let raf=0, leftPage=false, layoutPending=false;

  function draw(now) {
    if (document.hidden || leftPage) return;
    const {height:h}=viewport.getBoundingClientRect();
    const top=prose.getBoundingClientRect().top;
    const mobile=small.matches;
    const margin=mobile ? .42*h : 0;
    const exit = anchor.getBoundingClientRect().top - (visualViewport?.offsetTop||0);
    const past = exit<=margin+1;
    const stillLife = reduced.matches;
    root.dataset.sceneExited = String(past);
    film.place(h,now);
    // One painting from the title to the existing reading edge. The canvas
    // never resizes on a scroll; just crop it into the old plate's footprint.
    // On reduced-motion phones the print scrolls away with the title.
    cover.classList.toggle('turned', top < .66*h);
    plate.style.height=mobile && !stillLife ? `${Math.max(margin,top)}px` : '';
    plate.style.width=mobile ? '' : `${100-46*ease(1-top/(.58*h))}%`;
    // The first lines move up from the right while the top is still full-bleed.
    const reveal=clamp((top/h-.58)/.42);
    plate.style.setProperty('--reveal', `${(1.12*reveal-.12)*h}px`);
    plate.style.clipPath=!mobile && top<h && top>0
      ? `polygon(0 0,100% 0,100% ${top}px,54vw ${top}px,54vw 100%,0 100%)` : '';

    // Keep the existing handoff to the first painted marks as the heading rises.
    const handoff=stillLife ? Number(past) : ease(1-(exit-margin)/(.29*h));
    // Keep departing lines behind the reading edge when the plate dissolves.
    prose.style.clipPath=mobile && !stillLife && handoff>0
      ? `inset(${Math.max(0,Math.min(margin,exit)-top)}px 0 0)`
      : '';
    plate.hidden=past;
    plate.style.opacity=String(1-handoff);
    if (handoff>0) {
      // The first painted marks arrive with the receding shore, not a
      // second fade after the whole shore has already vanished on phones.
      ocean.show({exit,clear:finale.getBoundingClientRect().top,h,mobile,stillLife,handoff});
    }
    else ocean.hide();
  }
  // Video, easing and scroll share one animation-frame slot. If a scroll
  // arrives while a decoded frame is waiting, draw the latest position too.
  function scheduleFilm() {
    if (!raf && !document.hidden && !leftPage) {
      raf=requestAnimationFrame(now=>{
        raf=0;
        if (!layoutPending) return film.draw(now);
        layoutPending=false;
        draw(now);
      });
    }
  }
  function schedule() {
    layoutPending=true;
    scheduleFilm();
  }
  function suspend() {
    cancelAnimationFrame(raf);
    raf=0;
    film.suspend();
  }
  addEventListener('scroll',schedule,{passive:true});
  addEventListener('resize',schedule);
  visualViewport?.addEventListener('resize',schedule);
  visualViewport?.addEventListener('scroll',schedule);
  reduced.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():schedule());
  addEventListener('pagehide',e=>{
    leftPage=true;
    suspend();
    if(!e.persisted){ocean.dispose()}
  });
  addEventListener('pageshow',()=>{leftPage=false;schedule()});
  new ResizeObserver(schedule).observe(document.querySelector('article.post'));
  document.fonts?.ready.then(schedule);
  root.dataset.scored='';
  schedule();
}
