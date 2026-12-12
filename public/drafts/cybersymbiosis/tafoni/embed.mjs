// The story owner's solver runs unchanged. This entry mounts only its raw
// depth mode, never the photographic view, lab, diagnostics or controls.
import { start } from './story.mjs';

const query=new URLSearchParams(location.search);
if (parent!==window && query.has('embed') && query.get('material')==='relief') {
  const origin=location.origin;
  const say=word=>parent.postMessage({tafoni:{version:'20261213-2',...word}},origin);
  const given=(key,def,lo,hi)=>{
    const n=Number(query.get(key));
    return query.has(key)&&Number.isFinite(n)?Math.max(lo,Math.min(hi,n)):def;
  };
  const ease=(lo,hi,x)=>{const u=Math.max(0,Math.min(1,(x-lo)/(hi-lo)));return u*u*(3-2*u)};
  const pending={};
  let deliver=ask=>Object.assign(pending,ask);
  addEventListener('message',e=>{
    if(e.source!==parent||e.origin!==origin||!e.data?.tafoni)return;
    const {paused,until}=e.data.tafoni;
    deliver({paused,until});
  });
  const hidden=()=>document.createElement('div');
  const corner=hidden();
  corner.innerHTML='<button id="replay"></button>';
  const canvas=document.querySelector('canvas');
  if(matchMedia('(prefers-reduced-motion:reduce)').matches) say({state:'still'});
  else start({assetVersion:'',query,diagnostic:false,embed:true,given,ease,
    aim:{zoom:1,x:.42,y:.5,view:null},framing:()=>[0,0,1,1],rect:()=>null,
    canvas,notice:hidden(),panel:hidden(),caption:hidden(),corner,
    words:{storyLabel:'Erosion depth',lost:'Graphics unavailable'},phone:true,
    say,listen:obey=>{obey(pending);deliver=obey}
  }).catch(()=>say({state:'unsupported'}));
}
