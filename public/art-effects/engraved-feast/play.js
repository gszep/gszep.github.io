import {press} from './press.js';
import {Stage,houses} from './stage.js';
import {Consort} from './music.js';

const $=name=>document.getElementById(name);
const canvas=$('plate'),rose=$('rose'),proof=$('proof'),music=$('music'),hold=$('pause'),frame=$('frame');
const sound=new Consort();
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches;
let view={x:4090,y:1060,w:0,h:0}, pageW=0,pageH=0,scale=0,min=0,max=0;
let stage,printer,dirty=true,paused=reduced,atHome=true,flight=null,resetAt=Infinity,groupShot=false;
let raf=0,previous=0,hintTimer,quietTimer,lastGesture=0;
let vx=0,vy=0;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const gesture=new Map();

function opening(){
  const ratio=pageW/pageH;
  const height=clamp(2200-ratio*280,1740,2100);
  return {x:4166-275*clamp(ratio-.65,0,1),y:Math.max(1040,height*.5+39),s:Math.max(pageW/7540,pageH/height)};
}
function position(x,y,s) {
  scale=clamp(s,min,max);
  const w=pageW/scale,h=pageH/scale;
  view={w,h,x:w>=7600?3800:clamp(x,w/2,7600-w/2),y:h>=2614?1307:clamp(y,h/2,2614-h/2)};
  const full=scale<=min*1.005;
  frame.setAttribute('aria-label',full?'Return to the banquet':'See the whole print');
  document.body.classList.toggle('full-print',full&&pageH-2614*scale>204);
  dirty=true;
}
function size(){
  const oldW=pageW,oldH=pageH;
  pageW=canvas.clientWidth;pageH=canvas.clientHeight;
  if(!pageW||!pageH)return;
  const dpr=Math.min(devicePixelRatio||1,3,Math.sqrt(3750000/(pageW*pageH)),4096/Math.max(pageW,pageH));
  canvas.width=Math.round(pageW*dpr);canvas.height=Math.round(pageH*dpr);
  const full=scale<=min*1.005;
  min=Math.min(pageW/7600,pageH/2614);
  max=Math.max(pageW/485,pageH/380,2.25);
  if(atHome){
    // A rotation can arrive in the middle of the final glide home.
    // Don't let a portrait destination override the new landscape framing.
    flight=null;
    const {x,y,s}=opening();
    position(x,y,s);
  } else {
    const pending=flight;
    flight=null;
    if(full)position(3800,1307,min);
    else position(view.x,view.y,scale*Math.sqrt(pageW*pageH/(oldW*oldH)));
    if(pending?.arrive)guide();
  }
  if(proof.isConnected){
    Object.assign(proof.style,{height:`${2614*scale}px`,width:`${7600*scale}px`,
      left:`${pageW/2-view.x*scale}px`,top:`${pageH/2-view.y*scale}px`});
  }
  draw();
}
function draw(){
  if(printer&&!raf&&!document.hidden)raf=requestAnimationFrame(tick);
}
function hint(message,duration=3000) {
  clearTimeout(hintTimer);
  const text=$('hint');
  text.textContent=message;
  text.classList.add('show');
  hintTimer=setTimeout(()=>text.classList.remove('show'),duration);
}
function wake(){
  document.body.classList.remove('quiet');
  clearTimeout(quietTimer);
  quietTimer=setTimeout(()=>document.body.classList.add('quiet'),3600);
}
function interrupt(){
  flight=null;vx=vy=0;
  lastGesture=stage.time;
  wake();
}
function table(){
  const {x,y,s}=opening();
  glide(x,y,s,.85);
  atHome=true;
}
function glide(x,y,s,length,arrive){
  flight={x:view.x,y:view.y,s:scale,dest:[x,y,clamp(s,min,max)],length:reduced ? .01 : length,t:0,arrive};
  atHome=false;
  draw();
}
function progress(n) {
  document.querySelectorAll('.petals use').forEach((p,i)=>p.classList.toggle('played',i<n));
  rose.classList.toggle('full',n===5);
  rose.classList.remove('reset');
  rose.setAttribute('aria-label',n===5?'Restart the feast':`${n} of 5. Visit another group`);
  rose.title=n===5?'Restart · Home':'Visit another group · N';
  if(n===5){
    resetAt=stage.time+9.8;
    hint('A toast!',2150);
  } else if(n>0)hint(`${n} of 5 · ${n===4?'One more for a toast':'Tap another group'}`,1550);
}
function restart(){
  interrupt();
  stage.restart();
  resetAt=Infinity;
  groupShot=false;
  progress(0);table();pause(false);
  hint('Tap five groups for a toast');
}
function tick(now) {
  raf=0;
  const dt=previous?Math.min(.18,(now-previous)/1000):0;
  previous=now;
  if(flight){
    const f=flight;
    const t=Math.min(1,(f.t+=dt)/f.length);
    const q=t*t*(3-2*t);
    const [x,y,s]=f.dest;
    const distance=Math.abs(x-f.x)*Math.min(f.s,s)/pageW;
    const arc=Math.min(.36,distance*.085)*Math.sin(Math.PI*q);
    position(f.x+(x-f.x)*q,f.y+(y-f.y)*q,(f.s**(1-q))*(s**q)*(1-arc));
    if(t===1){flight=null;f.arrive?.();}
  } else if(Math.abs(vx)+Math.abs(vy)>.6){
    position(view.x+vx*dt,view.y+vy*dt,scale);
    vx*=Math.exp(-7*dt);vy*=Math.exp(-7*dt);
  }
  stage.advance(paused?0:dt,view);
  if(!groupShot&&stage.finale!==null&&stage.time>=stage.finale) {
    groupShot=true;
    if(lastGesture<=stage.finale-1.26&&!gesture.size&&!reduced){
      // Return just once for the cadence. Any new input takes the camera back.
      const portrait=pageW/pageH<.87;
      glide(portrait?3380:3720,portrait?1280:1100,Math.max(pageH/2120,pageW/3580),1.62);
    }
  }
  if(stage.time>resetAt){
    resetAt=Infinity;
    rose.classList.add('reset');
    hint('Tap the arrow for an encore',2800);
  }
  if(dirty||!paused) printer.print(view,stage);
  dirty=false;
  if(!paused||flight||Math.abs(vx)+Math.abs(vy)>.6) draw();
}
function pause(state){
  paused=state;
  if(state){vx=vy=0;flight=null;}
  hold.classList.toggle('paused',state);
  hold.setAttribute('aria-label',state?'Resume the feast':'Pause the feast');
  sound.gate(paused||document.hidden);
  previous=0;dirty=true;draw();
}
function audio() {
  sound.start();
  music.setAttribute('aria-pressed',String(sound.muted));
  music.setAttribute('aria-label',sound.muted?'Enable the music':'Mute the music');
}
function guide(){
  audio();
  if(stage.won)return restart();
  pause(false);
  const g=stage.next,[x,y]=houses[g];
  const [u,v,height]=({
    band:[4248,773,1550],silver:[2650,1290,1760],elephant:[1730,1300,1900],
    water:[6540,1425,2120],mercury:[5011,1270,1710]
  })[g]||[x,y,1810];
  glide(u,v,Math.max(pageH/height,pageW/2650),1.28,()=>play(x,y,g));
}
function play(x,y,g){
  if(x<0||x>7600||y<0||y>2614)return;
  pause(false);audio();
  const lead=g||stage.nearest(x,y);
  const repeat=stage.seen.has(lead);
  stage.play(lead,x,y,clamp(53/scale,38,230));
  if(repeat&&!stage.won)hint('Drag, or tap the flower',2050);
}
function zoom(x,y,s){
  const delta=1/scale-1/clamp(s,min,max);
  atHome=false;
  position(view.x+(x-pageW/2)*delta,view.y+(y-pageH/2)*delta,s);
  draw();
}
function world(x,y){return [view.x+(x-pageW/2)/scale,view.y+(y-pageH/2)/scale];}
function pinch(){
  const [a,b]=gesture.values();
  return [(a.x+b.x)/2,(a.y+b.y)/2,Math.max(6,Math.hypot(a.x-b.x,a.y-b.y))];
}
function inputs(){
  canvas.addEventListener('pointerdown',e=>{
    if(e.button!==0||gesture.size>1)return;
    e.preventDefault();
    canvas.setPointerCapture(e.pointerId);
    interrupt();audio();
    $('hint').classList.remove('show');
    const x=e.clientX,y=e.clientY;
    if(gesture.size) for(const p of gesture.values())p.moved=true;
    gesture.set(e.pointerId,{x,y,x0:x,y0:y,t:e.timeStamp,moved:!!gesture.size,vx:0,vy:0});
    canvas.classList.add('drag');
  });
  canvas.addEventListener('pointermove',e=>{
    const p=gesture.get(e.pointerId);
    if(!p)return;
    const x=e.clientX,y=e.clientY;
    const dx=x-p.x,dy=y-p.y,dt=Math.max(.012,(e.timeStamp-p.t)/1000);
    if(gesture.size===2){
      const [u,v,d]=pinch();
      const [a,b]=world(u,v);
      p.x=x;p.y=y;
      const [i,j,r]=pinch();
      const s=clamp(scale*r/d,min,max);
      position(a-(i-pageW/2)/s,b-(j-pageH/2)/s,s);
    } else {
      if(!p.moved&&Math.hypot(x-p.x0,y-p.y0)<6)return;
      p.moved=true;p.x=x;p.y=y;
      position(view.x-dx/scale,view.y-dy/scale,scale);
      p.vx=.45*p.vx-.55*dx/dt/scale;p.vy=.45*p.vy-.55*dy/dt/scale;
    }
    atHome=false;
    p.t=e.timeStamp;
    draw();
  });
  function release(e){
    const p=gesture.get(e.pointerId);
    if(!p)return;
    gesture.delete(e.pointerId);
    if(!gesture.size)canvas.classList.remove('drag');
    if(e.type!=='pointerup')return;
    if(!p.moved)play(...world(e.clientX,e.clientY));
    else if(!gesture.size&&e.timeStamp-p.t<75&&!reduced){
      vx=clamp(p.vx,-4000,4000);vy=clamp(p.vy,-2900,2900);draw();
    } else if(gesture.size){
      const [other]=gesture.values();other.vx=other.vy=0;
    }
  }
  for(const name of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(name,release);
  canvas.addEventListener('wheel',e=>{
    e.preventDefault();interrupt();
    const k=e.deltaMode?24:1;
    zoom(e.clientX,e.clientY,scale*Math.exp(clamp(-e.deltaY*k*.002,-1,1)));
  },{passive:false});
  canvas.addEventListener('contextmenu',e=>e.preventDefault());
  function mute(){
    sound.muted=!sound.muted;
    audio();sound.gate(paused||document.hidden);
  }
  function overview(){
    if(scale<=min*1.005)table();
    else glide(3800,1307,min,.85);
  }
  const buttons={rose:guide,pause:()=>pause(!paused),music:mute,frame:overview};
  for(const [id,fn] of Object.entries(buttons)){
    $(id).onclick=()=>{interrupt();fn();};
  }
  document.addEventListener('keydown',e=>{
    if(e.ctrlKey||e.metaKey||e.altKey)return;
    const key=e.key.toLowerCase();
    if(e.target.matches('button,a')&&(key===' '||key==='enter'))return;
    const dx=+(key==='arrowright')-+(key==='arrowleft');
    const dy=+(key==='arrowdown')-+(key==='arrowup');
    if(dx||dy){
      interrupt();atHome=false;
      position(view.x+dx*view.w*.123,view.y+dy*view.h*.153,scale);draw();
    } else {
      const fn={' ':buttons.pause,'m':mute,'n':guide,'home':restart,'r':restart,
        'enter':()=>play(view.x,view.y),'0':overview,'escape':table,
        '+':()=>zoom(pageW/2,pageH/2,scale*1.24),'=':()=>zoom(pageW/2,pageH/2,scale*1.24),
        '-':()=>zoom(pageW/2,pageH/2,scale/1.24)}[key];
      if(!fn)return;
      interrupt();fn();
    }
    e.preventDefault();
  });
}

async function load(){
  size();
  const register=await (await fetch('register.json',{cache:'no-cache'})).json();
  stage=new Stage(register.cast,sound,progress);
  printer=await press(canvas,register);
  stage.advance(0,view);
  printer.print(view,stage);
  canvas.classList.add('ready');proof.remove();
  pause(paused);
  inputs();wake();
  hint(reduced?'Tap a guest to start':'Tap five groups for a toast',4650);
  document.addEventListener('visibilitychange',()=>{
    sound.gate(paused||document.hidden);
    if(document.hidden){cancelAnimationFrame(raf);raf=0;gesture.clear();canvas.classList.remove('drag');}
    else {previous=0;dirty=true;draw();}
  });
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();pause(true);hint('Waiting for the plate…',10000);});
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
  await printer.sharpen();
  canvas.dataset.sharp='yes';
  dirty=true;draw();
}
window.addEventListener('resize',size);
load().catch(error=>{
  console.error(error);
  if(!printer){
    document.querySelectorAll('footer button').forEach(b=>b.hidden=true);
    $('hint').className='fail';
    $('hint').textContent='The moving print needs WebGL 2. Reload to try again.';
  }
});
