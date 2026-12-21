import {motion} from './motion.mjs';
import {sound} from './sound.mjs';
import {renderer} from './gpu.mjs';
import {hz,lens,foot} from './model.mjs';

const canvas=document.querySelector('canvas'), notice=document.querySelector('#notice');
const button=document.querySelector('#grind'),dial=button.querySelector('svg');
const sensor=motion(canvas), audio=sound();
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const zero=[0,0,0], startYaw=.06, startPitch=.17, underside=-1.54;
let target=0,angle=0,yaw=startYaw,targetYaw=startYaw,zoom=1,pan=[0,0];
let pitch=new URLSearchParams(location.search).get('view')==='base'?underside:startPitch;
let targetPitch=pitch;
let kick=zero,lastTap=null,previous,carry=0,settle=0,dirty=true;
const fingers=new Map();
let held=null,turns=0,phase=0,direction=1,raise=0,used=false,refill=false;

function reset(){
  target=0;targetYaw=startYaw;targetPitch=startPitch;pan=[0,0];zoom=1;kick=zero;dirty=true;
  lastTap=null;
  if(used){
    held=null;turns=phase=0;direction=1;used=false;refill=true;
    button.classList.remove('turning');dial.style.transform='';
  }
}
function press(id){
  if(held!==null || button.disabled)return;
  audio.unlock();
  held=id;turns=Math.min(2,turns+1);
  lastTap=null;
  button.classList.add('turning');
  if(!used){pan=[0,0];zoom=1;}
  used=dirty=true;
}
function release(id){if(held===id)held=null;}
button.onpointerdown=e=>{
  if(e.button!==0)return;
  e.preventDefault();
  button.setPointerCapture(e.pointerId);press(e.pointerId);
};
button.onpointerup=e=>{release(e.pointerId);audio.unlock();};
button.onpointercancel=button.onlostpointercapture=e=>release(e.pointerId);
button.oncontextmenu=e=>e.preventDefault();
button.onclick=e=>{
  audio.unlock();
  // Touch can dispatch a click with detail=0 after pointerup. Only activate
  // here for a non-pointer click, e.g. from a screen reader.
  if(!e.pointerType && !e.detail){press('click');release('click');}
};
window.addEventListener('keyup',e=>release(e.code));
window.addEventListener('blur',()=>{held=null;});

// One hand-sized stroke, then reverse for the next stroke. A short tap still
// completes the twist. Trigger each cut once even if a frame spans the tooth.
function crank(dt){
  const running=turns>0;
  const goal=running?48:used?30:0;
  raise+=(goal-raise)*(1-Math.exp(-dt*(running?16:9)));
  if(Math.abs(raise-goal)<.05)raise=goal;
  let bite=false;
  if(running){
    const from=phase;
    phase=Math.min(1,phase+dt/.58);
    bite=[.28,.52,.77].some(t=>from<t && phase>=t);
    if(phase===1){
      turns=Math.max(turns-1,held!==null?1:0);
      phase=0;direction*=-1;
      if(!turns)button.classList.remove('turning');
    }
  }
  const twist=.67*(1-direction*Math.cos(phase*Math.PI));
  if(running)dial.style.transform=`rotate(${twist}rad)`;
  return {twist,bite,drive:direction*Math.sin(phase*Math.PI),moving:running || raise!==goal};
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
function thumbRoom(w,h){
  return w<h*.84?Math.min(h*.14,Math.max(0,h-button.offsetTop-h*.05)):0;
}
function magnify(factor,x,y,dx=0,dy=0){
  const next=clamp(zoom*factor,1,3.8);
  const inset=thumbRoom(canvas.clientWidth,canvas.clientHeight);
  pan=pan.map((offset,i)=>{
    const size=i?canvas.clientHeight:canvas.clientWidth;
    // On wide screens a pinch on the empty table should not send the
    // entire mill off screen. Limit the anchor to the projected silhouette.
    const span=Math.min(size,canvas.clientHeight*(i?.91:.38+.52*Math.abs(Math.sin(angle))));
    const anchor=clamp((i?y+inset*.5:x)-size/2,-span/2,span/2);
    return clamp(anchor+(offset-anchor)*next/zoom+(i?dy:dx),-span*(next-1)*.5,span*(next-1)*.5);
  });
  zoom=next;dirty=true;
}
canvas.onpointerdown=e=>{
  canvas.setPointerCapture(e.pointerId);
  // Pull the foot up to look underneath. Keep that gesture until upright
  // again, even if the next swipe begins in the middle of the screen.
  const inspect=targetPitch<startPitch || e.clientY>canvas.clientHeight*.64;
  fingers.set(e.pointerId,{x:e.clientX,y:e.clientY,down:e.timeStamp,travel:0,inspect});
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
    // Measure the gap between touches, even if rendering delayed delivery.
    // Tapping opposite sides to shake shouldn't wipe away a pile.
    const x=e.clientX,y=e.clientY;
    if(lastTap && f.down-lastTap.up<320 && Math.hypot(x-lastTap.x,y-lastTap.y)<44)reset();
    else{
      shake(x<canvas.clientWidth/2?1:-1);
      lastTap={x,y,up:e.timeStamp};
    }
  }else lastTap=null;
  fingers.delete(e.pointerId);
};
canvas.addEventListener('touchend',enable,{passive:true});
canvas.addEventListener('click',enable);
canvas.onpointercancel=canvas.onlostpointercapture=e=>fingers.delete(e.pointerId);
canvas.onwheel=e=>{e.preventDefault();magnify(Math.exp(-e.deltaY*.002),e.clientX,e.clientY);};
window.addEventListener('keydown',e=>{
  if(e.key.toLowerCase()==='g' || (e.target===button && (e.key===' ' || e.key==='Enter'))){
    e.preventDefault();if(!e.repeat)press(e.code);return;
  }
  const delta={ArrowLeft:[-46,0],ArrowRight:[46,0],ArrowUp:[0,-25],ArrowDown:[0,25]}[e.key];
  if(delta){e.preventDefault();enable();move(...delta);}
  if(e.key===' '){e.preventDefault();enable();shake();}
  if(e.key.toLowerCase()==='b')targetPitch=targetPitch===underside?startPitch:underside;
  if(e.key.toLowerCase()==='r')reset();
  if(e.key.toLowerCase()==='m')audio.mute();
});
document.addEventListener('visibilitychange',()=>{held=null;previous=undefined;carry=0;dirty=true;});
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
function camera(moving,twist){
  const w=canvas.clientWidth, h=canvas.clientHeight;
  const c=Math.cos(angle),s=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
  const cy=Math.cos(yaw),sy=Math.sin(yaw);
  // Column-major: spin about the spindle, pitch the eye and roll on screen.
  const toView=[c*cy-s*sp*sy,-s*cy-c*sp*sy,cp*sy,
                s*cp,c*cp,sp,
                -c*sy-s*sp*cy,s*sy-c*sp*cy,cp*cy];
  const box=framing(c,s,cp,sp);
  const lift=raise+Math.abs(s)*28+Math.max(0,1-c)*5+Math.sin(startPitch-pitch)*24;
  // Leave the near edge of the landing area in frame, including when looking
  // up into the slots. Keep the thumb control clear of the pile on phones.
  const open=Math.min(1,raise/28);
  const near=38+Math.max(0,-Math.sin(pitch-startPitch))*72;
  const table=((72+lift)*.98558+near*.16918)*lens/(lens+(72+lift)*.16918-near*.98558);
  const below=open*Math.max(0,table+box.y-box.h*.5);
  const room=thumbRoom(w,h);
  const widthNeeded=Math.max(box.w,open*(91+120*Math.abs(s*cp)));
  const scale=Math.min(w*.86/widthNeeded,(h*.90-room)/(box.h+below))*zoom;
  const dpr=Math.min(devicePixelRatio,2.25,2160/Math.max(w,h));
  const width=Math.round(w*dpr),height=Math.round(h*dpr);
  if(canvas.width!==width || canvas.height!==height){canvas.width=width;canvas.height=height;}
  const quality=moving?640:Math.min(1560,Math.max(900,Math.round(h*dpr*1.22)));
  return {toView,roll:[c,-s,s,c],scale,windowSize:[w,h],lift,height:quality,
    pose:`${angle},${yaw},${pitch},${twist},${raise}`,twist,
    centre:[pan[0]/scale-box.x,(room*.5-pan[1])/scale-box.y+below*.5]};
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
    const stroke=crank(dt);
    const moving=stroke.moving || Math.abs(target-angle)+Math.abs(targetYaw-yaw)+Math.abs(targetPitch-pitch)>.001;
    const f=moving?1-Math.exp(-dt*19):1;
    angle+=f*(target-angle);yaw+=f*(targetYaw-yaw);pitch+=f*(targetPitch-pitch);
    const g=sensor.read(performance.now(),clamp(elapsed,1,200));
    const view=camera(moving,stroke.twist);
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
    gpu.draw(view,steps,gravity,kick,audio.active(),stroke,refill);
    kick=zero;dirty=refill=false;
    if(!started){canvas.dataset.renderer='webgl2';button.disabled=false;started=true;}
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
