import { oceanScore } from './solo-ocean-host.mjs?score=nacre';
import { koala } from './koala-drift.mjs?grain=3';
import { waterline } from './waterline.mjs?cut=voices';

const clamp = x => Math.max(0, Math.min(1, x));
const root = document.querySelector('[data-symbiosis-reading]');
if (root) read(root);
function ease(x) {
  const u = clamp(x);
  return u*u*(3-2*u);
}

// Scroll gives each thought a path. At rest it still rides the long swell
// in swash(), using the same phase as the ink in that part of the sheet.
function voices(prose) {
  const thoughts=Array.from(prose.querySelectorAll('.swash > p'), node=>({node,lines:[...node.children]}));
  const answer=prose.querySelector('.why h2');
  const reply=[...answer.children];
  const questionSize=prose.matches(':lang(ja)') ? 1.05 : 1.16;
  let clock=0, settled=false;

  function carry(seconds) {
    clock=seconds;
    const t=clock+2.03;
    for (const {node,along} of thoughts) {
      if (along===undefined) continue;
      const phase=.41*t+2.3*along+Math.sin(2.75*along+.38);
      node.style.setProperty('--swell',Math.sin(phase));
      node.style.setProperty('--rise',Math.cos(phase));
    }
  }
  function stroke(line,ink,curl) {
    line.style.setProperty('--inked',ink);
    line.style.setProperty('--curl',curl);
  }
  function place(top,h,w,reading) {
    if (reading<=0 && settled) return 0;
    settled=reading<=0;
    const time=1-top/h;
    const aspect=Math.max(.76,Math.min(2.5,h/w));
    // Reserve a little room for the curl and local serif font differences.
    const widths=thoughts.map(({node})=>node.offsetWidth);
    // Offsets are relative to the flowing paragraph, not the window. Short
    // phrases enter from opposite sides of the foam, one line at a time.
    function float(i,x,y,size,tilt,start,end) {
      const thought=thoughts[i];
      const {node,lines}=thought;
      const visible=time>start && time<end+.18+.035*(lines.length-1);
      if (!visible && thought.along===undefined) return;
      thought.along=visible ? (y-.5)*aspect : undefined;
      const style=node.style;
      style.setProperty('--visible',Number(visible));
      style.setProperty('--select',visible ? 'auto' : 'none');
      if (!visible) return;
      size=Math.min(size,.77*w/widths[i]);
      const edge=.057+.5*widths[i]*size/w;
      x=Math.max(edge,Math.min(1-edge,x));
      style.setProperty('--x',x*w+'px');
      style.setProperty('--y',y*h-top+'px');
      style.setProperty('--size',size);
      style.setProperty('--tilt',tilt+'deg');
      lines.forEach((line,j)=>{
        const enter=ease((time-start-.055*j)/.145);
        const leave=ease((time-end-.035*j)/.18);
        stroke(line,enter*(1-leave),(i===1 ? -1 : 1)*(1-enter-.65*leave));
      });
    }
    const step=time-1.13;
    const a=ease((time-.21)/.91), b=ease((time-.47)/.84);
    const ebb=ease((time-1.42)/.55);
    const gather=ease((time-1.55)/.94);
    float(0,.37+.076*(1-a)+.046*ebb, .226-.13*step+.17*(1-a)-.21*ebb,
          .85+.15*a-.09*ebb, -2.3+1.6*a, .19,1.48);
    float(1,.635-.105*(1-b)-.06*gather, .50-.112*step+.13*ease((.94-time)/.53)-.28*ease((time-1.47)/.63),
          .87+.13*b-.09*gather, 2.2-1.6*b, .45,1.8);
    float(2,.375+.125*gather+.03*Math.sin(5*step), .77-.1*step-.51*gather,
          questionSize+.075*Math.sin(3*step), -1.3+1.3*gather, .74,2.12);
    carry(clock);

    // The reply comes out of the same opening. Let it slow near the upper
    // third, then meet the normal flow exactly as the prose comes through.
    const lift=.14*ease((reading-.2)/.55);
    answer.style.setProperty('--lift',-lift*h+'px');
    for (const [i,line] of reply.entries()) {
      const ink=ease((.815-.065*i-reading)/.23);
      stroke(line,ink,(1-ink)*(i ? .7 : -.7));
      line.style.setProperty('--size',.83+.17*ink);
    }
    return lift*h;
  }
  return {place,carry};
}

function read(root) {
  const plate = root.querySelector('#opening-plate');
  const cover = document.querySelector('[data-waterline]');
  const viewport = root.querySelector('.field-viewport');
  const small = matchMedia('(max-width: 760px) and (orientation: portrait)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const anchor = root.querySelector('#nonhuman-partnership');
  const prose = root.querySelector('.symbiosis-prose');
  const passage = prose.querySelector('.why');
  const finale = document.querySelector('.ocean-finale');
  const ocean = oceanScore(schedule);
  const sea=document.querySelector('#ocean-understory');
  const film = koala(document.querySelector('.koala-film'),sea,reduced,scheduleFilm);
  let raf=0, leftPage=false, layoutPending=false;
  const words = voices(prose);
  const tide = waterline(plate,reduced,schedule,words.carry);

  function draw(now) {
    if (document.hidden || leftPage) return;
    const {height:h}=viewport.getBoundingClientRect();
    const travel=clamp(-cover.getBoundingClientRect().top/h);
    const top=prose.getBoundingClientRect().top;
    const why=passage.getBoundingClientRect();
    const mobile=small.matches;
    const margin=mobile ? .42*h : 0;
    const exit = anchor.getBoundingClientRect().top - (visualViewport?.offsetTop||0);
    const past = exit<=margin+1;
    const stillLife = reduced.matches;
    const live=plate.hasAttribute('data-live') && !stillLife;
    const lift=live ? words.place(top,h,prose.clientWidth,why.top/h) : 0;
    const line=Math.max(0,Math.min(1.36,(why.top-lift)/innerHeight));
    const end=mobile ? -1 : Math.max(-.11,Math.min(1.18,why.bottom/innerHeight));
    root.dataset.sceneExited = String(past);
    film.place(h,now);
    // All positions come from layout, not accumulated scroll deltas. This
    // works for anchors, reverse scroll, orientation and history restoration.
    const reading=stillLife ? 0 : ease((1.35-line)/.7);
    cover.style.setProperty('--cue',1-ease(travel/.18));
    cover.classList.toggle('turned',travel>=.18);
    plate.style.setProperty('--reading',reading);
    tide(stillLife ? 0 : clamp(travel/.78),stillLife ? 2 : line,mobile,end,reading,now);

    // Keep the existing handoff to the first painted marks as the heading rises.
    const handoff=stillLife ? Number(past) : ease(1-(exit-margin)/(.29*h));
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
