import {sin,cos,hypot,atan2,min,max,clamp,mix,smooth,turn} from './tools.js';
import {city} from './city.js';
import {pose,walker,path} from './walk.js';
import {wetPaint} from './pigment.js';
import {sculpture} from './figure.js';
import {renderer} from './renderer.js';

const $=s=>document.querySelector(s);
let canvas=$('canvas');
const level=$('#level'),pad=$('#pad'),data=new Float32Array(116*4);
const pressed=new Set(),touch=new Map();
const state={};
const roof={yaw:1.2,pitch:.45,zoom:1};
let time=0,frame=0,previous=0,drag=[0,0],padID;
let graphics,blocks,quality=1,lastSize='',perf=0;

function reset(){
  // Join the walker at the far bend, looking down across the avenue.
  time=135;
  Object.assign(state,{street:false,blend:0,...roof,look:0,sky:0,last:time,
    guide:true,rejoin:false,px:0,pz:88,foot:0,focus:true,streetZoom:1,auto:0,home:true,sweep:null});
  pressed.clear();
  buttons();
}
function buttons() {
  const name=state.street?'Rooftop':'Street';
  level.querySelector('span').textContent=name;
  level.title=(state.street?'Return to the roof':'Descend to the street')+' (Space)';
  level.setAttribute('aria-label',level.title.split(' (')[0]);
  document.body.classList.toggle('street',state.street);
  pad.hidden=!state.street;
  clearPad();
}
function clearPad() {
  padID=null;drag=[0,0];
  pad.lastElementChild.style.transform='';
}
function action(){
  state.last=time;
  document.body.classList.remove('still');
}
function followStreet(p,snap) {
  // A tracking shot one bend ahead of her. The first step off the route
  // hands the street entirely to the walker; looking never moves your feet.
  const seat=path(p.d+88+4.7*sin(time*.24));
  state.px=seat.x;state.pz=seat.z;
  if(snap){
    state.look=atan2(p.x-seat.x,seat.z-p.z);
    state.sky=streetPitch(hypot(p.x-seat.x,p.z-seat.z));
    state.focus=state.guide=true;
  }
}
function toggle(){
  action();
  state.street=!state.street;
  state.rejoin=false;
  if(state.street)followStreet(walker(time),true);
  else {state.pitch=roof.pitch;state.zoom=1;}
  buttons();
}
function find(){
  action();
  if(state.street) {
    const p=walker(time);
    const blocked=Array.from({length:14},(_,k)=>k/16).some(t=>
      !blocks.clear(mix(state.px,p.x,t),mix(state.pz,p.z,t)));
    if(!state.guide&&(state.focus||blocked))state.rejoin=true;
    state.focus=true;state.streetZoom=1;
  } else {
    state.home=true;state.zoom=1;
  }
}
function controls() {
  level.onclick=toggle;
  $('#find').onclick=find;
  $('#reset').onclick=()=>{action();reset();};
  window.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey)return;
    const key=e.key.toLowerCase();
    if(!e.repeat) {
      if(key==='f')find();
      if(key==='r'){action();reset();}
      if(key===' '||key==='g'){e.preventDefault();toggle();}
    }
    if('wasd'.includes(key)||key.startsWith('arrow')){
      e.preventDefault();action();pressed.add(key);
      if(!state.street&&'wasd'.includes(key))toggle();
    }
  });
  window.addEventListener('keyup',e=>pressed.delete(e.key.toLowerCase()));
  function release(){clearPad();touch.clear();pressed.clear();previous=0;}
  window.addEventListener('blur',release);
  document.addEventListener('visibilitychange',release);
  pad.onpointerdown=e=>{action();padID=e.pointerId;pad.setPointerCapture(padID);stick(e);};
  function stick(e) {
    if(padID!==e.pointerId)return;
    const box=pad.getBoundingClientRect(),x=e.clientX-box.x-box.width*.5,y=e.clientY-box.y-box.height*.5;
    const r=max(32,hypot(x,y));
    drag=[x/r,-y/r];
    pad.lastElementChild.style.transform=`translate(${x/r*26}px, ${y/r*26}px)`;
    action();
  }
  pad.onpointermove=stick;
  pad.onpointerup=pad.onpointercancel=pad.onlostpointercapture=e=>{if(e.pointerId===padID)clearPad();};
  const span=()=>{const [a,b]=[...touch.values()];return hypot(a.x-b.x,a.y-b.y);};
  const zoom=k=>{
    if(state.street)state.streetZoom=clamp(state.streetZoom*k,.78,1.58);
    else state.zoom=clamp(state.zoom*k,.57,1.38);
  };
  canvas.onpointerdown=e=>{
    action();canvas.setPointerCapture(e.pointerId);touch.set(e.pointerId,{x:e.clientX,y:e.clientY});
  };
  canvas.onpointermove=e=>{
    const old=touch.get(e.pointerId);
    if(!old)return;
    const before=touch.size>1?span():0;
    const next={x:e.clientX,y:e.clientY};
    touch.set(e.pointerId,next);
    action();
    if(before)zoom(before/max(10,span()));
    else {
      const dx=(next.x-old.x)/max(360,min(innerWidth,innerHeight)),dy=(next.y-old.y)/innerHeight;
      if(state.street) {
        state.focus=false;
        state.guide=false;
        state.look-=dx*1.87;
        state.sky=clamp(state.sky+dy*1.16,-.4,1.32);
      } else {
        state.home=false;
        state.yaw+=dx*2.28;
        state.pitch=clamp(state.pitch+dy*1.27,-.11,.78);
      }
    }
  };
  canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=e=>touch.delete(e.pointerId);
  canvas.onwheel=e=>{e.preventDefault();action();zoom(Math.exp(clamp(e.deltaY*.001,-.19,.19)));};
  canvas.ondblclick=find;
  canvas.oncontextmenu=e=>e.preventDefault();
}

const lift=dist=>smooth((67-dist)/21)*17;
function streetPitch(dist) {return atan2(94,dist)*.54-atan2(lift(dist),dist)*.68;}
function update(p,dt) {
  const s=state;
  const lr=Number(pressed.has('arrowright'))-Number(pressed.has('arrowleft'));
  const fb=Number(pressed.has('arrowup'))-Number(pressed.has('arrowdown'));
  const cross=Number(pressed.has('d'))-Number(pressed.has('a'))+drag[0];
  const along=Number(pressed.has('w'))-Number(pressed.has('s'))+drag[1];
  if(time-s.last>4.8&&!touch.size&&!drag[0]&&!drag[1])document.body.classList.add('still');
  s.auto=.245*sin(.099*time)*smooth(time/5)+.31*sin(.038*time);
  s.blend=clamp(s.blend+(s.street&&!s.rejoin?1:-1)*dt*.81);
  if(!s.blend&&s.rejoin){
    followStreet(p,true);
    s.rejoin=false;
  }
  if(s.street) {
    if(lr) {s.look+=lr*dt*1.2;s.focus=s.guide=false;}
    const a=s.look,forward=along+fb;
    if(cross||forward)s.guide=false;
    if(s.guide)followStreet(p,false);
    let amount=dt*13/max(hypot(cross,forward),1);
    const dx=(cos(a)*cross+sin(a)*forward)*amount;
    const dz=(sin(a)*cross-cos(a)*forward)*amount;
    if(blocks.clear(s.px+dx,s.pz))s.px+=dx;
    if(blocks.clear(s.px,s.pz+dz))s.pz+=dz;
    const d=hypot(s.px-p.x,s.pz-p.z);
    if(!s.guide&&d<57){
      const k=57/max(d,.001),tx=p.x+(s.px-p.x)*k,tz=p.z+(s.pz-p.z)*k;
      if(blocks.clear(tx,tz)){s.px=tx;s.pz=tz;}
      else if(d<49)s.rejoin=true;
    }
    s.foot+=hypot(dx,dz);
    if(s.focus){
      const speed=1-Math.exp(-dt*(s.guide?7:4));
      s.look=turn(s.look,atan2(p.x-s.px,s.pz-p.z),speed);
      s.sky=mix(s.sky,streetPitch(d),speed);
    }
  } else {
    if(lr||fb){s.yaw+=dt*lr*1.14;s.pitch=clamp(s.pitch+dt*fb*.57,-.11,.78);s.home=false;}
    if(s.home){
      s.yaw=turn(s.yaw,roof.yaw,1-Math.exp(-dt*4.5));
      s.pitch=mix(s.pitch,roof.pitch,1-Math.exp(-dt*4.5));
    }
  }
}
function camera(p,ratio) {
  const s=state;
  const az=s.auto+s.yaw,cs=cos(az),sn=sin(az),radius=166*s.zoom;
  const bias=min(7.7,ratio*7.33)*s.zoom;
  const X=p.x-sn*radius+cs*bias,Z=p.z+cs*radius+sn*bias;
  const Y=max(50.9+radius*sin(s.pitch),blocks.ceiling(X,Z,p));
  const baseFov=51.24+max(0,.69-ratio)*9+2*smooth((ratio-1.1)/1.4);
  const t=smooth(s.blend/.66), b=smooth((s.blend-.53)/.47);
  const target=49.2+max(0,1-s.zoom)*48+max(0,Y-53)*.13;
  const dist=hypot(p.x-s.px,p.z-s.pz);
  const streetY=2.91+sin(s.foot*1.21)*.074+lift(dist);
  const bearing=atan2(p.x-s.px,s.pz-p.z);
  const off=atan2(bias,radius);
  // Unwrap the turn as she moves. Never reverse the crane halfway through
  // a descent if her bearing crosses the 180 degree boundary.
  const sweep=turn(s.sweep??0,bearing-az+off,1);
  s.sweep=t>0&&t<1?sweep:null;
  const radial=az-off+t*sweep;
  const reach=mix(hypot(radius,bias),dist,t);
  const x=p.x-sin(radial)*reach,z=p.z+cos(radial)*reach;
  const high=t===0?Y:max(mix(Y,53,t),blocks.ceiling(x,z)+.82);
  const y=mix(high,streetY,b);
  const yaw=turn(radial+off*(1-t),s.look,b);
  const pitch=mix(atan2(target-y,reach),s.sky,b);
  const fov=mix(baseFov/166,clamp(55.5/dist,.42,.914)*s.streetZoom,t);
  const fy=1/fov;
  const right=[cos(yaw),0,sin(yaw)],up=[-sin(yaw)*sin(pitch),cos(pitch),cos(yaw)*sin(pitch)];
  const forward=[sin(yaw)*cos(pitch),sin(pitch),-cos(yaw)*cos(pitch)];
  data.set([x,y,z,time,...right,fy/ratio,...up,fy,...forward,0,1/ratio,0,0,0]);
  return {x,y,z,yaw,pitch,fov:fov*ratio/max(cos(pitch),.23)};
}
function render(dt) {
  const ratio=innerWidth/innerHeight;
  const res=min(devicePixelRatio||1.0,2.45,Math.sqrt(2200000/(innerWidth*innerHeight)))*quality;
  const w=max(1,Math.round(innerWidth*res)),h=max(1,Math.round(innerHeight*res));
  if(w!==canvas.width||h!==canvas.height||!lastSize){
    canvas.width=w;canvas.height=h;
    graphics.resize(w,h);
    lastSize=`${w}x${h}`;
  }
  const {p}=pose(time,data);
  pose(time-.48,data,true);
  update(p,dt);
  const cam=camera(p,ratio);
  graphics.render(data,blocks.visible(cam.x,cam.z,cam.yaw,cam.fov));
  return {time,cam,p,street:state.street,size:lastSize};
}
function loop(stamp) {
  if(previous&&!document.hidden){
    const duration=(stamp-previous)*.001;
    const dt=clamp(duration,0,.095);
    if(frame>20&&frame<400) {
      perf=mix(perf,duration,.08);
      if(frame%85===0&&perf>.036&&quality>.64)quality*=.86;
    }
    time+=dt;
    render(dt);
    frame++;
  }
  previous=stamp;
  requestAnimationFrame(loop);
}
async function init(gl) {
  previous=0;frame=0;lastSize='';
  const pending=renderer(canvas,gl,()=>location.reload());
  blocks=city();
  const art=wetPaint(),body=sculpture();
  graphics=await pending;
  await graphics.prepare(art,blocks.mesh,body);
  delete blocks.mesh;
  controls();
  reset();render(0);
  document.body.dataset.ready=graphics.type;
  requestAnimationFrame(loop);
}
const gl=new URLSearchParams(location.search).has('gl');
init(gl).catch(async e=>{
  if(!gl&&navigator.gpu){
    console.warn(e);
    const next=canvas.cloneNode();
    canvas.replaceWith(next);
    canvas=next;
    try{await init(true);return;}catch(error){e=error;}
  }
  console.error(e);
  $('#failure').hidden=false;
});
