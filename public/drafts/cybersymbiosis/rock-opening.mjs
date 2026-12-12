import { makeNacre } from './nacre.mjs';
import { oceanScore } from './solo-ocean-host.mjs?score=nacre';

const clamp = x => Math.max(0, Math.min(1, x));
const root = document.querySelector('[data-symbiosis-reading]');
if (root) read(root);
function ease(x) {
  const u = clamp(x);
  return u*u*(3-2*u);
}

function relief(field) {
  const d=field?.depth;
  return field?.kind==='relief' && field.coverage==='b' && d?.bits===16 &&
    d.high==='r' && d.low==='g' && d.range?.[0]===0 && d.range?.[1]===20 &&
    d.unit==='1/144 of the picture width' && field.size?.[0]===320 && field.size?.[1]===427;
}

function read(root) {
  const plate = root.querySelector('#opening-plate');
  const paper = plate.querySelector('img');
  const cv = plate.querySelector('canvas');
  const still = root.querySelector('.field-source img');
  const frame = root.querySelector('iframe');
  const url = new URL(frame.dataset.src,document.baseURI);
  const eligible = url.origin === location.origin && url.searchParams.get('material') === 'relief';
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
  let renderer, raf=0, pulse=0, last='', state='loading', paused, leftPage=false;
  let stalled=0, finalUpload=0, settle=0;
  let lastUpload=-Infinity, stamp=-1, lastField=null;

  function start() {
    last = '';
    lastField = null;
    stamp = -1;
    lastUpload = -Infinity;
    delete plate.dataset.cavities;
    delete plate.dataset.liveReliefStep;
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
  cv.addEventListener('webglcontextrestored',start);

  function pause(value,force=false) {
    if (!force && value===paused) return;
    paused = value;
    root.dataset.paused = String(value);
    if (!eligible || !navigator.gpu) return;
    // Subscribe before navigating. Don't start a GPU for a reduced-motion
    // reader or for a deep link to the other end of the essay.
    if (!frame.hasAttribute('src')) {
      if (value) return;
      frame.src=url.href;
      stalled=setTimeout(()=>{
        if(state==='loading') {root.dataset.simulation=state='unsupported';schedule()}
      },8000);
      return;
    }
    frame.contentWindow.postMessage({tafoni:{paused:value,until:value?0:1}},url.origin);
  }
  frame.addEventListener('load',()=>pause(paused??true,true));
  addEventListener('message',event=>{
    const msg = event.data?.tafoni;
    if (!eligible || event.origin!==url.origin || event.source!==frame.contentWindow ||
        !['ready','done','lost','still','unsupported'].includes(msg?.state)) return;
    clearTimeout(stalled);
    state = (msg.state==='ready'||msg.state==='done') && !relief(msg.material)
      ? 'unsupported' : msg.state;
    root.dataset.simulation = state;
    if (msg.version) root.dataset.simulationVersion = msg.version;
    if (state==='ready') pause(paused??true,true);
    if (state==='done') {
      // The final message is sent just before presentation. Sample that
      // last picture even if a previous upload was less than 125 ms ago.
      clearTimeout(finalUpload);
      finalUpload=setTimeout(schedule,160);
    }
    schedule();
  });

  // Max 8 changed grids/s. No canvas readback, no finished render as height.
  // Wait for the producer rather than showing a mature field for a frame.
  function ingest() {
    const frozen = reduced.matches || !eligible || !navigator.gpu ||
      ['lost','still','unsupported'].includes(state);
    if (frozen) {
      if (lastField!==still && still.naturalWidth===320 && still.naturalHeight===427) {
        renderer.upload(still);
        stamp=-1;
        lastField=still;
        plate.dataset.cavities='static-depth';
        delete plate.dataset.liveReliefStep;
        last='';
      }
      return;
    }
    if (performance.now()-lastUpload<125 || (state!=='ready' && state!=='done')) return;
    const source = frame.contentDocument?.querySelector('canvas[data-material][data-renderer="webgpu"]');
    if (!source) return;
    let field,pace;
    try {
      field=JSON.parse(source.dataset.material);
      pace=JSON.parse(source.dataset.pace);
    } catch { return; }
    const step=pace?.stepCount;
    if (!relief(field) || source.width!==320 || source.height!==427 ||
        !Number.isInteger(step) || step<0 || step>1500 ||
        (step===stamp && lastField===source)) return;
    renderer.upload(source);
    lastUpload=performance.now();
    stamp=step;
    lastField=source;
    plate.dataset.cavities='live-depth';
    plate.dataset.liveReliefStep=String(step);
    last='';
  }
  function draw() {
    raf=0;
    if (document.hidden || leftPage) return;
    const {width:w,height:h}=viewport.getBoundingClientRect();
    const mobile=small.matches;
    const margin=mobile ? .42*h : 0;
    const exit = anchor.getBoundingClientRect().top - (visualViewport?.offsetTop||0);
    const past = exit<=margin+1;
    const stillLife = reduced.matches;
    root.dataset.sceneExited = String(past);
    pause(past || stillLife || !renderer);
    film(true);
    if (past || stillLife || !renderer || state!=='ready') {
      clearTimeout(pulse);
      pulse=0;
    }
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
    const amount=stillLife ? Number(t>0) : ease((arc-.035)/.32);
    const deck=stillLife ? Number(t===0) : 1-ease(scrollY/(.65*h));
    const reserve=mobile ? 46*deck : 0;
    const artW=mobile?w:w*(.54+.46*macro);
    const artH=mobile?h*(.42+.11*deck+.58*macro)-reserve:h;

    plate.style.top=`${reserve}px`;
    plate.style.width=`${renderer && macro>0 ? w : artW}px`;
    plate.style.height=`${renderer && macro>0 ? h : artH}px`;
    plate.dataset.detail=macro.toFixed(3);
    plate.dataset.turn=t.toFixed(3);
    if (!renderer) {
      const print=macro>.6?'nacre-detail':amount>.35?'nacre-weathered':'nacre';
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
    if (amount>0) {
      ingest();
      if (!stillLife && !pulse && state==='ready') {
        pulse=setTimeout(()=>{pulse=0;schedule()},130);
      }
    }
    const scale=Math.min(devicePixelRatio,2,Math.sqrt(1_700_000/(w*h)));
    const width=Math.round(w*scale),heightPx=Math.round(h*scale);
    const scrolling=!!settle && !stillLife && macro<1 && scrollY>0;
    const key=[width,heightPx,t,macro,artW,artH,amount,scrolling].join('/');
    if (key===last) return;
    if (cv.width!==width || cv.height!==heightPx) {
      cv.width=width;
      cv.height=heightPx;
      cv.style.width=`${w}px`;
    }
    renderer.draw(t,lastField?amount:0,macro,Math.round(artW*scale),Math.round(artH*scale),scrolling);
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
    pause(true,true);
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
  still.addEventListener('load',schedule);
  reduced.addEventListener('change',schedule);
  document.addEventListener('visibilitychange',()=>document.hidden?suspend():schedule());
  addEventListener('pagehide',e=>{
    leftPage=true;
    suspend();
    if(!e.persisted){clearTimeout(stalled);clearTimeout(finalUpload);ocean.dispose()}
  });
  addEventListener('pageshow',()=>{leftPage=false;schedule()});
  new ResizeObserver(schedule).observe(document.querySelector('article.post'));
  document.fonts?.ready.then(schedule);
  root.dataset.scored='';
  start();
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
