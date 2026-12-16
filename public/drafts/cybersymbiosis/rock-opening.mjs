import { makeNacre } from './nacre.mjs?material=whole-shore';
import { oceanScore } from './solo-ocean-host.mjs?score=nacre';
import { koala } from './koala-drift.mjs?grain=2';

const clamp = x => Math.max(0, Math.min(1, x));
const root = document.querySelector('[data-symbiosis-reading]');
if (root) read(root);
function ease(x) {
  const u = clamp(x);
  return u*u*(3-2*u);
}

function read(root) {
  const plate = root.querySelector('#opening-plate');
  const paper = plate.querySelector('img');
  const cv = plate.querySelector('canvas');
  const viewport = root.querySelector('.field-viewport');
  const small = matchMedia('(max-width: 760px) and (orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const anchor = root.querySelector('#nonhuman-partnership');
  const prose = root.querySelector('.symbiosis-prose');
  const finale = document.querySelector('.ocean-finale');
  const ocean = oceanScore(schedule);
  const sea=document.querySelector('#ocean-understory');
  const film = koala(document.querySelector('.koala-film'),sea,reduced,scheduleFilm);
  let renderer, attempted=false, raf=0, pulse=0, last='', leftPage=false, settle=0;
  let tick=0, previous=0, layoutPending=false;
  function start(){
    attempted=true;
    last=''; previous=0;
    try { renderer = makeNacre(cv); }
    catch (err) { console.warn('Using the printed shell:',err); }
    schedule();
  }
  cv.addEventListener('webglcontextlost',event=>{
    event.preventDefault();
    renderer=null;
    delete plate.dataset.medium;
    schedule();
  });
  cv.addEventListener('webglcontextrestored',()=>{attempted=false;schedule()});

  function draw(now) {
    if (document.hidden || leftPage) return;
    const {width:w,height:h}=viewport.getBoundingClientRect();
    const mobile=small.matches;
    const margin=mobile ? .42*h : 0;
    const exit = anchor.getBoundingClientRect().top - (visualViewport?.offsetTop||0);
    const past = exit<=margin+1;
    const stillLife = reduced.matches;
    if(!past && !stillLife && !attempted)start();
    root.dataset.sceneExited = String(past);
    const active=!past && !stillLife && !!renderer;
    root.dataset.paused=String(!active);
    film.place(h,now);
    if(!active){clearTimeout(pulse);pulse=0;previous=0}
    // On a phone the shell must be gone before the heading reaches it.
    // Fade the first brush marks in as the heading rises, rather than
    // switching on a new background in a single pixel at the top.
    const handoff=stillLife ? Number(past) : ease(1-(exit-margin)/(.29*h));
    // On phones the paper behind the sculpture also masks departing lines.
    // Keep those lines behind the reading edge when the paper dissolves.
    prose.style.clipPath=mobile && !stillLife && handoff>0
      ? `inset(${Math.max(0,Math.min(margin,exit)-prose.getBoundingClientRect().top)}px 0 0)`
      : '';
    plate.hidden=past;
    plate.style.opacity=String(1-handoff);
    if (handoff>0) {
      // The first painted marks arrive with the receding shore, not a
      // second fade after the whole shore has already vanished on phones.
      ocean.show({exit,clear:finale.getBoundingClientRect().top,h,mobile,stillLife,handoff});
    }
    else ocean.hide();
    if (past) return;

    // One reversible turn over the actual reading distance. The last part
    // of the turn opens out into a shoreline before the ocean takes over.
    const t=stillLife ? 0 : clamp(scrollY/Math.max(1,scrollY+exit-margin));
    const amount=ease((t-.67)/.29);
    const deck=stillLife ? 1 : 1-ease(scrollY/(.65*h));
    const reserve=mobile ? 46*deck : 0;
    const artW=mobile?w:w*.54;
    const artH=mobile?margin+(.11*h-46)*deck:h;

    plate.style.top=`${reserve}px`;
    plate.style.width=`${artW}px`;
    plate.style.height=`${artH}px`;
    plate.dataset.turn=t.toFixed(3);
    if (!renderer || stillLife) {
      paper.hidden=false;
      cv.hidden=true;
      return;
    }
    // Skip obsolete poses rather than building a GPU queue during a flick.
    // Never block on a fence, and always draw the last pose at full quality.
    if (renderer.busy()) {schedule();return}
    if(active){
      if(!previous)previous=now;
      const steps=Math.min(8,Math.floor((now-previous)*.06));
      if(steps){tick=renderer.advance(steps);previous=now;plate.dataset.cellStep=String(tick)}
      if(!pulse)pulse=setTimeout(()=>{pulse=0;schedule()},78);
    }
    const scale=Math.min(devicePixelRatio,2,Math.sqrt(1_700_000/(w*h)));
    const width=Math.round(w*scale),heightPx=Math.round(h*scale);
    const scrolling=!!settle && scrollY>0;
    const key=[width,heightPx,t,artW,artH,scrolling,tick].join('/');
    if (key===last) return;
    if (cv.width!==width || cv.height!==heightPx) {
      cv.width=width;
      cv.height=heightPx;
      cv.style.width=`${w}px`;
    }
    renderer.draw(t,amount,Math.round(artW*scale),Math.round(artH*scale),scrolling);
    last=key;
    cv.hidden=false;
    paper.hidden=true;
    plate.dataset.medium='nacre';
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
    clearTimeout(pulse);
    pulse=0;
    clearTimeout(settle);
    settle=0;
    previous=0;root.dataset.paused='true';
    film.suspend();
  }
  addEventListener('scroll',()=>{
    if (!plate.hidden && !reduced.matches) {
      clearTimeout(settle);
      settle=setTimeout(()=>{settle=0;schedule()},120);
    }
    schedule();
  },{passive:true});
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
