import { oceanScore } from './solo-ocean-host.mjs?score=nacre';
import { koala } from './koala-drift.mjs?grain=3';
import { waterline } from './waterline.mjs?cut=current';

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
  const passage = root.querySelector('.why');
  const sheet = plate.querySelector('.waterline-full');
  const finale = document.querySelector('.ocean-finale');
  const ocean = oceanScore(schedule);
  const sea=document.querySelector('#ocean-understory');
  const film = koala(document.querySelector('.koala-film'),sea,reduced,scheduleFilm);
  let raf=0, leftPage=false, layoutPending=false;
  const tide = waterline(plate,reduced,schedule);

  function draw(now) {
    if (document.hidden || leftPage) return;
    const {height:h}=viewport.getBoundingClientRect();
    const travel=clamp(-cover.getBoundingClientRect().top/h);
    // The type scrolls natively. Register the painting to its two edges;
    // never push the text back against the browser's own scroll position.
    const why=passage.getBoundingClientRect();
    const sheetHeight=sheet.getBoundingClientRect().height || h;
    const mobile=small.matches;
    const margin=mobile ? .42*h : 0;
    const exit = anchor.getBoundingClientRect().top - (visualViewport?.offsetTop||0);
    const past = exit<=margin+1;
    const stillLife = reduced.matches;
    const line=Math.max(0,Math.min(1.36,why.top/sheetHeight));
    const end=mobile ? -1 : Math.max(-.11,Math.min(1.18,why.bottom/sheetHeight));
    film.place(h,now);
    if (root.dataset.sceneExited!==String(past)) root.dataset.sceneExited=String(past);
    // All positions come from layout, not accumulated scroll deltas. This
    // works for anchors, reverse scroll, orientation and history restoration.
    const reading=stillLife ? 0 : ease((1.35-line)/.7);
    cover.style.setProperty('--cue',1-ease(travel/.18));
    cover.classList.toggle('turned',travel>=.18);
    // Clear the right margin before the first reply scrolls into view.
    plate.style.setProperty('--edge',ease(travel/.25));
    tide(stillLife ? 0 : clamp(travel/.78),stillLife ? 2 : line,mobile,end,reading,now);

    // Keep the existing handoff to the first painted marks as the heading rises.
    const handoff=stillLife ? Number(past) : ease(1-(exit-margin)/(.29*h));
    if (plate.hidden!==past) plate.hidden=past;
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
