// The original painting and its stroke order are unchanged. Compose it with
// just the translucent seam behind the disk, then leave the work unframed.
// Pigment shader hash attribution and MIT terms: ./ocean-noise-LICENSE.txt
import {oceanScore as frames} from './ocean-frame-host.mjs';
export function oceanScore(schedule) {
  const layer=document.querySelector('#ocean-understory');
  const cv=layer.querySelector('canvas'), still=layer.querySelector('img');
  const poster=document.querySelector('.ocean-finale img');
  const map=document.querySelector('[data-explore]');
  const ending=document.querySelector('#ocean-ending');
  const lastLine=ending.querySelector('p:last-of-type');
  const levels=[.045,.28,.4,.55,.68,.82,1];
  let renderer, loading=false, disposed=false, stage=-1, last=-1;
  let fallback;
  function useFrames(){
    if(disposed||fallback)return;
    fallback=frames(schedule);
    schedule();
  }
  const clamp=x=>Math.max(0,Math.min(1,x));
  function image(i) {
    if (i===stage) return;
    stage=i;
    still.src=i===6 ? poster.src : new URL(`solo-stage-${i}.jpg`,import.meta.url).href;
  }
  image(0);
  function hide(){
    if(fallback)return fallback.hide();
    if(layer.hidden)return;
    layer.hidden=true;
    document.documentElement.removeAttribute('data-understory');
    last=-1;
  }
  function show({exit,clear,h,mobile,stillLife,handoff}){
    if(!stillLife&&!navigator.gpu)useFrames();
    if(fallback)return fallback.show({exit,clear,h,mobile,stillLife,handoff});
    const t=clamp(-exit/Math.max(1,clear-exit));
    // Keep the painter's original timing, including the first marks as the
    // heading touches the top. Opening a citation can change the distance.
    const p=stillLife || clear<=1 ? 1 : .045+.955*t;
    const chart=map.getBoundingClientRect();
    const focus=Math.min(clamp((h-chart.top)/(.46*h)),clamp(chart.bottom/(.46*h)));
    const bottom=lastLine.getBoundingClientRect().bottom;
    const release=stillLife ? Number(bottom<=0) : clamp(-bottom/Math.max(1,clear-bottom));
    layer.hidden=false;
    layer.style.opacity=String(handoff);
    document.documentElement.toggleAttribute('data-understory',exit<=1);
    layer.style.setProperty('--chart',focus);
    layer.style.setProperty('--shore',clamp(1-ending.getBoundingClientRect().top/h));
    layer.style.setProperty('--finish',release);
    layer.style.setProperty('--ocean-align',`${mobile?50*release:50}%`);
    layer.dataset.progress=p.toFixed(4);
    image(levels.findLastIndex(l=>p>=l));
    cv.hidden=stillLife||!renderer||p>=1;
    if (!cv.hidden && last!==p) {
      layer.dataset.marks=String(renderer.draw(p));
      last=p;
    } else if(cv.hidden) last=-1;
    if (loading || stillLife || !navigator.gpu || p>=1) return;
    loading=true;
    import('./solo-ocean.mjs').then(m=>m.makeSoloOceanRenderer(cv)).then(r=>{
      if(disposed){r.dispose();return}
      renderer=r;
      r.lost.then(()=>{renderer=null;useFrames()});
      schedule();
    }).catch(useFrames);
  }
  return {show,hide,dispose(){disposed=true;renderer?.dispose();fallback?.dispose()}};
}
