// The original painting and its stroke order are unchanged. Compose it with
// just the translucent seam behind the disk, then leave the work unframed.
export function oceanScore(schedule) {
  const layer=document.querySelector('#ocean-understory');
  const cv=layer.querySelector('canvas'), still=layer.querySelector('img');
  const poster=document.querySelector('.ocean-finale img');
  const map=document.querySelector('[data-explore]');
  const ending=document.querySelector('#ocean-ending');
  const lastLine=ending.querySelector('p:last-of-type');
  const levels=[.045,.28,.4,.55,.68,.82,1];
  let stage=-1,target=0,ready=false;
  // Scroll through the original shader's rendered frames without shipping
  // the private brush engine. Reduced motion keeps the finished painting.
  const film=document.createElement('video');
  film.setAttribute('playsinline','');
  film.muted=true;
  film.preload='none';
  film.hidden=true;
  cv.replaceWith(film);
  function seek(){
    if (!Number.isFinite(film.duration) || film.seeking || film.hidden) return;
    const at=Math.round(target*120)/24;
    if(Math.abs(at-film.currentTime)>.015)film.currentTime=at;
  }
  film.onloadeddata=()=>{ready=true;schedule()};
  film.onseeked=seek;
  const clamp=x=>Math.max(0,Math.min(1,x));
  function image(i) {
    if (i===stage) return;
    stage=i;
    still.src=i===6 ? poster.src : new URL(`solo-stage-${i}.jpg`,import.meta.url).href;
  }
  image(0);
  function hide(){
    if(layer.hidden)return;
    layer.hidden=true;
    document.documentElement.removeAttribute('data-understory');
    film.hidden=true;
  }
  function show({exit,clear,h,mobile,stillLife,handoff}){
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
    film.hidden=stillLife||!ready||p>=1;
    if (!stillLife && p<1 && !film.hasAttribute('src')) {
      film.preload='auto';
      film.src=new URL('./ocean-score.mp4',import.meta.url).href;
    }
    target=t;
    seek();
  }
  return {show,hide,dispose(){film.onloadeddata=film.onseeked=null;film.removeAttribute('src');film.load()}};
}
