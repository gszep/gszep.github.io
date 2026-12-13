import { makeNacre } from './nacre.mjs?material=shore';
import { oceanScore } from './solo-ocean-host.mjs?score=nacre';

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
  const gap = root.querySelector('.erosion-study');
  const finale = document.querySelector('.ocean-finale');
  const ocean = oceanScore(schedule);
  const sea=document.querySelector('#ocean-understory');
  const film = koala(document.querySelector('.koala-film'),reduced);
  let renderer, attempted=false, raf=0, pulse=0, last='', leftPage=false, settle=0;
  let tick=0, previous=0;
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

  function draw() {
    raf=0;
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
    film(true);
    if(!active){clearTimeout(pulse);pulse=0;previous=0}
    // On a phone the shell must be gone before the heading reaches it.
    // Fade the first brush marks in as the heading rises, rather than
    // switching on a new background in a single pixel at the top.
    const handoff=stillLife ? Number(past) : ease(1-(exit-margin)/(.29*h));
    plate.hidden=past;
    plate.style.opacity=String(1-handoff);
    if (handoff>0) {
      sea.style.setProperty('--arrival',stillLife?1:ease(1-exit/(.42*h)));
      ocean.show({exit,clear:finale.getBoundingClientRect().top,h,mobile,stillLife,handoff});
    }
    else ocean.hide();
    if (past) return;

    const reading=prose.getBoundingClientRect();
    const {top,height}=gap.getBoundingClientRect();
    // No intercepted wheel/touch events, synthetic scroll or inertial lag.
    // Open the view *only* between the last line leaving and the next entering.
    const windowLength=height-innerHeight+margin;
    const through=clamp((margin-top)/Math.max(1,windowLength));
    const macro=stillLife ? 0 : ease(through/.36)*ease((1-through)/.36);
    const gapCenter=top+.5*height-(h+margin)*.5;
    const arc=gapCenter>=0
      ? .5*clamp(scrollY/Math.max(1,gapCenter+scrollY))
      : .5+.5*clamp(-gapCenter/Math.max(1,exit-gapCenter));
    const t=stillLife ? (!mobile && reading.top<h*.78 ? .37 : 0) : arc;
    const amount=stillLife ? 0 : ease((arc-.67)/.29);
    const deck=stillLife ? Number(t===0) : 1-ease(scrollY/(.65*h));
    const reserve=mobile ? 46*deck : 0;
    const artW=mobile?w:w*(.54+.46*macro);
    const artH=mobile?h*(.42+.11*deck+.58*macro)-reserve:h;

    plate.style.top=`${reserve}px`;
    plate.style.width=`${renderer && macro>0 ? w : artW}px`;
    plate.style.height=`${renderer && macro>0 ? h : artH}px`;
    plate.dataset.detail=macro.toFixed(3);
    plate.dataset.turn=t.toFixed(3);
    if (!renderer || stillLife) {
      const print=macro>.6?'shore-detail':amount>.35?'shore-unfold':'shore-torus';
      if (paper.dataset.print!==print) {
        paper.dataset.print=print;
        paper.src=new URL(`./${print}.webp`,import.meta.url).href;
      }
      paper.hidden=false;
      cv.hidden=true;
      return;
    }
    // Skip obsolete poses rather than building a GPU queue during a flick.
    // Never block on a fence, and always draw the last pose at full quality.
    if (renderer.busy()) {schedule();return}
    const now=performance.now();
    if(active){
      if(!previous)previous=now;
      const steps=Math.min(8,Math.floor((now-previous)*.06));
      if(steps){tick=renderer.advance(steps);previous=now;plate.dataset.cellStep=String(tick)}
      if(!pulse)pulse=setTimeout(()=>{pulse=0;schedule()},78);
    }
    const scale=Math.min(devicePixelRatio,2,Math.sqrt(1_700_000/(w*h)));
    const width=Math.round(w*scale),heightPx=Math.round(h*scale);
    const scrolling=!!settle && !stillLife && macro<1 && scrollY>0;
    const key=[width,heightPx,t,macro,artW,artH,amount,scrolling,tick].join('/');
    if (key===last) return;
    if (cv.width!==width || cv.height!==heightPx) {
      cv.width=width;
      cv.height=heightPx;
      cv.style.width=`${w}px`;
    }
    renderer.draw(t,amount,macro,Math.round(artW*scale),Math.round(artH*scale),scrolling);
    last=key;
    cv.hidden=false;
    paper.hidden=true;
    plate.dataset.medium='nacre';
  }
  function schedule() {
    if (!raf && !document.hidden && !leftPage) raf=requestAnimationFrame(draw);
  }
  function suspend() {
    cancelAnimationFrame(raf);
    raf=0;
    clearTimeout(pulse);
    pulse=0;
    clearTimeout(settle);
    settle=0;
    previous=0;root.dataset.paused='true';
    film(false);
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

function koala(wrapper,reduced) {
  const video=wrapper.querySelector('video'), button=wrapper.querySelector('button');
  let inView=false, played=false;
  video.controls=false;
  video.muted=true;
  function update() {
    wrapper.dataset.playing=String(!video.paused);
    button.setAttribute('aria-label',video.paused?button.dataset.play:button.dataset.pause);
  }
  button.hidden=false;
  button.onclick=()=>{
    played=true;
    if (video.paused) video.play().catch(update);
    else video.pause();
  };
  video.addEventListener('play',update);
  video.addEventListener('pause',update);
  reduced.addEventListener('change',()=>{if(reduced.matches)video.pause()});
  update();
  // A single observation, not a looping GIF. Replays are the reader's choice.
  return visible=>{
    const box=video.getBoundingClientRect();
    const overlap=Math.min(innerHeight,box.bottom)-Math.max(0,box.top);
    if (!visible || overlap<=0) {
      inView=false;
      if (!video.paused) video.pause();
      return;
    }
    const next=overlap>.28*Math.min(innerHeight,box.height);
    if (next===inView) return;
    inView=next;
    if (inView && !played && !reduced.matches && !navigator.connection?.saveData) {
      played=true;
      video.play().catch(update);
    }
  };
}
