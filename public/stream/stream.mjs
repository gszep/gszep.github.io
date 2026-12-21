import {river} from './river.mjs';
import {brook} from './sound.mjs';

const canvas=document.querySelector('canvas'),sound=brook();
const fingers=new Map();
let lastTap,previous,renderer;
function enter(id,x,y,now){
  if(fingers.size>=4){
    const old=[...fingers.values()].find(f=>!f.held);
    if(!old)return;
    fingers.delete(old.id);
  }
  fingers.set(id,{id,x,y,at:now,down:now,held:true,ticks:0,amount:0,travel:0});
  sound.touch(x/canvas.clientWidth,.65);
}
function move(id,x,y,now){
  const f=fingers.get(id);
  if(!f?.held)return;
  const distance=Math.hypot(x-f.x,y-f.y);
  f.travel+=distance;
  if(distance>0)sound.touch(x/canvas.clientWidth,Math.min(1,distance/Math.max(9,now-f.at)*1.6));
  f.x=x;f.y=y;f.at=now;
}
function lift(id){
  const f=fingers.get(id);
  if(!f?.held)return;
  f.held=false;
  sound.touch(f.x/canvas.clientWidth,.42);
}
canvas.onpointerdown=e=>{
  if(e.button!==0)return;
  canvas.setPointerCapture(e.pointerId);
  sound.unlock();
  enter(e.pointerId,e.clientX,e.clientY,e.timeStamp);
};
canvas.onpointermove=e=>move(e.pointerId,e.clientX,e.clientY,e.timeStamp);
canvas.onpointerup=e=>{
  const f=fingers.get(e.pointerId);
  if(!f?.held)return;
  sound.unlock();lift(e.pointerId);
  if(f.travel<9 && e.timeStamp-f.down<380){
    if(lastTap && f.down-lastTap.timeStamp<320 && Math.hypot(e.clientX-lastTap.clientX,e.clientY-lastTap.clientY)<44){
      sound.toggle();lastTap=null;
    }else lastTap=e;
  }else lastTap=null;
};
canvas.onlostpointercapture=canvas.onpointercancel=e=>lift(e.pointerId);
canvas.oncontextmenu=e=>e.preventDefault();
canvas.addEventListener('touchend',sound.unlock,{passive:true});
window.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='m' && !e.repeat){sound.toggle();return;}
  if(e.key===' '){
    e.preventDefault();
    if(!e.repeat){sound.unlock();enter('space',canvas.clientWidth/2,canvas.clientHeight/2,e.timeStamp);}
  }
  const f=fingers.get('space');
  const arrow={ArrowRight:[1,0],ArrowLeft:[-1,0],ArrowDown:[0,1],ArrowUp:[0,-1]}[e.key];
  if(arrow && f?.held){
    e.preventDefault();
    move('space',Math.max(0,Math.min(canvas.clientWidth,f.x+arrow[0]*15)),
         Math.max(0,Math.min(canvas.clientHeight,f.y+arrow[1]*15)),e.timeStamp);
  }
});
window.addEventListener('keyup',e=>{if(e.key===' ')lift('space');});
window.addEventListener('blur',()=>{for(const f of fingers.values())f.held=false;});
document.addEventListener('visibilitychange',()=>{
  previous=undefined;fingers.clear();lastTap=null;sound.visibility();
});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();renderer=null;});
canvas.addEventListener('webglcontextrestored',()=>location.reload());

function tick(now){
  if(!document.hidden && renderer?.ready()){
    renderer.frame(previous===undefined?1/60:(now-previous)*.001,fingers,sound.active());
    previous=now;
    if(!canvas.dataset.renderer)canvas.dataset.renderer='webgl2';
  }
  requestAnimationFrame(tick);
}
try{
  renderer=await river(canvas,sound.listen);
  requestAnimationFrame(tick);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}catch(error){
  console.error(error);
  document.querySelector('#notice').textContent=error.message.endsWith('unavailable')
    ?'Moving water needs WebGL 2 with floating-point colour buffers.'
    :'The stream couldn’t load. Reload to try again.';
}
