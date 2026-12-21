import {motion} from './motion.mjs';
import {sound} from './sound.mjs';
import {renderer} from './gpu.mjs';
import {hz,lens,foot} from './model.mjs';

const canvas=document.querySelector('canvas'), notice=document.querySelector('#notice');
const sensor=motion(canvas), audio=sound();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const zero=[0,0,0], startYaw=.06, startPitch=.17, underside=-1.54;
let target=0,angle=0,yaw=startYaw,targetYaw=startYaw,zoom=1,pan=[0,0];
let pitch=new URLSearchParams(location.search).get('view')==='base'?underside:startPitch;
let targetPitch=pitch;
let kick=zero,tapTime=-Infinity,previous,carry=0,settle=0,dirty=true;
const fingers=new Map();

function reset(){
  target=0;targetYaw=startYaw;targetPitch=startPitch;pan=[0,0];zoom=1;dirty=true;
}
function shake(side=1){
  kick=[.58*side,.88,.27*side];
  dirty=true;
}
function enable(){
  sensor.enable();
  audio.unlock();
}
function move(dx,dy,inspect=false){
  const radians=Math.PI/Math.min(canvas.clientWidth,canvas.clientHeight);
  target+=dx*radians;
  if(inspect)targetPitch=clamp(targetPitch+dy*radians,underside,startPitch);
  else targetYaw+=dy*.014;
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
  // Pull the foot up to look underneath. Keep that gesture until upright
  // again, even if the next swipe begins in the middle of the screen.
  const inspect=targetPitch<startPitch || e.clientY>canvas.clientHeight*.64;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,travel:0,inspect});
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
  }else if(fingers.size===1)move(dx,dy,f.inspect);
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
  if(e.key.toLowerCase()==='b')targetPitch=targetPitch===underside?startPitch:underside;
  if(e.key.toLowerCase()==='r')reset();
  if(e.key.toLowerCase()==='m')audio.mute();
});
document.addEventListener('visibilitychange',()=>{previous=undefined;carry=0;dirty=true;});
window.addEventListener('resize',()=>{dirty=true;});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();});
canvas.addEventListener('webglcontextrestored',()=>location.reload());

// Project the limiting circular sections as ellipses. Fitting their bounds
// keeps the foot centered and full-size all the way to the end-on view.
const sections=[[foot,-72],[foot,-66],[29.7,4],[30.6,41],[21.4,54],[7.25,63.3],[0,70.55]];
function framing(c,s,cp,sp){
  let left=Infinity,right=-Infinity,low=Infinity,high=-Infinity;
  for(const [r,y] of sections){
    const a=lens-sp*y,den=a*a-(cp*r)**2;
    const centre=lens*cp*(a*y-sp*r*r)/den;
    const rx=lens*r/Math.sqrt(den),ry=lens*r*Math.abs(y-sp*lens)/den;
    const w=Math.hypot(c*rx,s*ry),h=Math.hypot(s*rx,c*ry);
    left=Math.min(left,s*centre-w);right=Math.max(right,s*centre+w);
    low=Math.min(low,c*centre-h);high=Math.max(high,c*centre+h);
  }
  return {x:(left+right)*.5,y:(low+high)*.5,w:right-left,h:high-low};
}
function camera(moving){
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const c=Math.cos(angle),s=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  // Column-major: spin about the spindle, pitch the eye and roll on screen.
  const toView=[c*cy-s*sp*sy,-s*cy-c*sp*sy,cp*sy,
                s*cp,c*cp,sp,
                -c*sy-s*sp*cy,s*sy-c*sp*cy,cp*cy];
  const box=framing(c,s,cp,sp);
  const scale=Math.min(w*.86/box.w,h*.90/box.h)*zoom;
  const dpr=Math.min(devicePixelRatio,2.25,2160/Math.max(w,h));
  const width=Math.round(w*dpr),height=Math.round(h*dpr);
  if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
  const quality=moving?640:Math.min(1560,Math.max(900,Math.round(h*dpr*1.22)));
  return {toView,roll:[c,-s,s,c],scale,windowSize:[w,h],pose:`${angle},${yaw},${pitch}`,
    centre:[pan[0]/scale-box.x,-pan[1]/scale-box.y],
    lift:Math.abs(s)*28+Math.max(0,1-c)*5+Math.sin(startPitch-pitch)*24,height:quality};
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
    const moving=Math.abs(target-angle)+Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.001;
    const f=moving?1-Math.exp(-dt*19):1;
    angle+=f*(target-angle);yaw+=f*(targetYaw-yaw);pitch+=f*(targetPitch-pitch);
    const g=sensor.read(performance.now(),clamp(elapsed,1,200));
    const view=camera(moving);
    const a=view.toView;
    const down=g??[0,-1,0];
    const gravity=[0,3,6].map(i=>a[i]*down[0]+a[i+1]*down[1]+a[i+2]*down[2]);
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
