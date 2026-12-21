import {motion} from './motion.mjs';
import {sound} from './sound.mjs';
import {renderer} from './gpu.mjs';
import {hz} from './model.mjs';

const canvas=document.querySelector('canvas'), notice=document.querySelector('#notice');
const sensor=motion(canvas), audio=sound();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const zero=[0,0,0], startYaw=.096;
let target=0,angle=0,yaw=startYaw,targetYaw=startYaw,zoom=1,pan=[0,0];
let kick=zero,tapTime=-Infinity,previous,carry=0,settle=0,dirty=true;
const fingers=new Map();

function reset(){
  target=0;targetYaw=startYaw;pan=[0,0];zoom=1;dirty=true;
}
function shake(side=1){
  kick=[.58*side,.88,.27*side];
  dirty=true;
}
function enable(){
  sensor.enable();
  audio.unlock();
}
function move(dx,dy){
  target+=dx*Math.PI/Math.min(canvas.clientWidth,canvas.clientHeight);
  targetYaw+=dy*.014;
}
function magnify(factor,x,y,dx=0,dy=0){
  const next=clamp(zoom*factor,1,3.8);
  pan=pan.map((offset,i)=>{
    const size=i?canvas.clientHeight:canvas.clientWidth;
    // On wide screens a pinch on the empty table should not send the
    // entire mill off screen. Limit the anchor to the projected silhouette.
    const span=Math.min(size,canvas.clientHeight*(i?.91:.38+.52*Math.abs(Math.sin(angle))));
    const anchor=clamp((i?y:x)-size/2,-span/2,span/2);
    return clamp(anchor+(offset-anchor)*next/zoom+(i?dy:dx),-span*(next-1)*.5,span*(next-1)*.5);
  });
  zoom=next;dirty=true;
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0});
  if(fingers.size>1)for(const f of fingers.values())f.travel=100;
  if(e.pointerType==='mouse')audio.unlock();
};
canvas.onpointermove=e=>{
  const f=fingers.get(e.pointerId);if(!f)return;
  const dx=e.clientX-f.x,dy=e.clientY-f.y;
  if(fingers.size===2){
    const other=[...fingers.values()].find(p=>p!==f);
    const prev=Math.max(1,Math.hypot(f.x-other.x,f.y-other.y));
    const dist=Math.hypot(e.clientX-other.x,e.clientY-other.y);
    magnify(dist/prev,(f.x+other.x)/2,(f.y+other.y)/2,dx/2,dy/2);
  }else if(fingers.size===1)move(dx,dy);
  f.travel+=Math.hypot(dx,dy);f.x=e.clientX;f.y=e.clientY;
};
canvas.onpointerup=e=>{
  enable();
  const f=fingers.get(e.pointerId);
  if(f?.travel<9){
    if(performance.now()-tapTime<320)reset();
    else shake(e.clientX<canvas.clientWidth/2?1:-1);
    tapTime=performance.now();
  }
  fingers.delete(e.pointerId);
};
canvas.addEventListener('touchend',enable,{passive:true});
canvas.addEventListener('click',enable);
canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.002),e.clientX,e.clientY);};
window.addEventListener('keydown',e=>{
  const delta={ArrowLeft:[-46,0],ArrowRight:[46,0],ArrowUp:[0,-25],ArrowDown:[0,25]}[e.key];
  if(delta){e.preventDefault();enable();move(...delta);}
  if(e.key===' '){e.preventDefault();enable();shake();}
  if(e.key.toLowerCase()==='r')reset();
  if(e.key.toLowerCase()==='m')audio.mute();
});
document.addEventListener('visibilitychange',()=>{previous=undefined;carry=0;dirty=true;});
window.addEventListener('resize',()=>{dirty=true;});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());

function camera(moving){
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const c=Math.cos(angle),s=Math.sin(angle),cp=Math.cos(.17),sp=Math.sin(.17);
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  // Column-major: spin about the spindle, pitch the eye and roll on screen.
  const toView=[c*cy-s*sp*sy,-s*cy-c*sp*sy,cp*sy,
                s*cp,c*cp,sp,
                -c*sy-s*sp*cy,s*sy-c*sp*cy,cp*cy];
  const wide=64*Math.abs(c)+141*Math.abs(s), tall=148*Math.abs(c)+53*Math.abs(s);
  const scale=Math.min(w*.87/wide,h*.89/tall,h/166)*zoom;
  const dpr=Math.min(devicePixelRatio,2.25,2160/Math.max(w,h));
  const width=Math.round(w*dpr),height=Math.round(h*dpr);
  if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
  const quality=moving?640:Math.min(1560,Math.max(900,Math.round(h*dpr*1.22)));
  return {toView,roll:[c,-s,s,c],scale,windowSize:[w,h],pose:`${angle},${yaw}`,
    centre:[pan[0]/scale,-pan[1]/scale],lift:Math.abs(s)*28+Math.max(0,1-c)*5,height:quality};
}

async function start(){
  const gpu=await renderer(canvas,audio.impacts);
  let prior=zero,wasMoving=false,started=false;
  function frame(now){
    requestAnimationFrame(frame);
    if(document.hidden || !gpu.ready())return;
    const elapsed=Math.max(0,now-(previous??now-16.67));
    const dt=Math.min(.05,elapsed*.001);
    previous=now;
    const moving=Math.abs(target-angle)+Math.abs(targetYaw-yaw)>.001;
    const f=moving?1-Math.exp(-dt*19):1;
    angle+=f*(target-angle);yaw+=f*(targetYaw-yaw);
    const g=sensor.read(performance.now(),clamp(elapsed,1,200));
    const view=camera(moving);
    const a=view.toView;
    const gravity=g?[0,3,6].map(i=>a[i]*g[0]+a[i+1]*g[1]+a[i+2]*g[2])
      :[Math.sin(angle)*Math.cos(yaw),-Math.cos(angle),-Math.sin(angle)*Math.sin(yaw)];
    if(moving || wasMoving || kick!==zero || gravity.some((v,i)=>Math.abs(v-prior[i])>.033)){
      settle=.86;prior=gravity.slice();
    }
    if(!dirty && !wasMoving && !moving && settle<=0)return;
    wasMoving=moving;
    carry+=dt*hz;
    const steps=Math.floor(carry);
    if(!steps)return;
    carry-=steps;settle-=steps/hz;
    gpu.draw(view,steps,gravity,kick,audio.active());
    kick=zero;dirty=false;
    if(!started){canvas.dataset.renderer='webgl2';started=true;}
  }
  requestAnimationFrame(frame);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
}
start().catch(error=>{
  console.error(error);
  notice.textContent=error.message.endsWith('unavailable')
    ?'This peppermill needs WebGL 2 with floating-point colour buffers.'
    :'The peppermill couldn’t load. Reload to try again.';
});
