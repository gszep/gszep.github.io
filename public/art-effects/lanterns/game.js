import {renderer} from './renderer.js';
import {clamp} from './mesh.js';
import {Walk} from './walk.js';

const canvas=document.querySelector('canvas'), stick=document.querySelector('#stick');
const sound=document.querySelector('#audio');
const keys=new Set(), pointers=new Map();
const input={x:0,z:0,turn:0,run:false};
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
const joy={x:0,z:0};
export const game=new Walk();
let audio,noise,audible=false,foot=0;
let active=true,dirty=true,scale=1;

function note(f,volume,span) {
  if(!audible) return;
  const t=audio.currentTime;
  const source=audio.createOscillator(),gain=audio.createGain();
  source.frequency.value=f;gain.gain.setValueAtTime(0,t);
  gain.gain.linearRampToValueAtTime(volume,t+.016);
  gain.gain.exponentialRampToValueAtTime(.00001,t+span);
  source.connect(gain).connect(audio.destination);source.start(t);source.stop(t+span);
}
function footsteps() {
  const t=audio.currentTime, src=audio.createBufferSource(), filter=audio.createBiquadFilter(), gain=audio.createGain();
  src.buffer=noise;filter.type='lowpass';
  filter.frequency.setValueAtTime(730+Math.random()*100,t);
  filter.frequency.exponentialRampToValueAtTime(82,t+.13);
  gain.gain.setValueAtTime(.0001,t);gain.gain.linearRampToValueAtTime(.142,t+.01);
  gain.gain.exponentialRampToValueAtTime(.0001,t+.23);
  src.connect(filter).connect(gain).connect(audio.destination);
  src.start(t);note(88+Math.random()*13,.022,.13);
}
function toggle() {
  if(!audio) {
    audio=new AudioContext();
    noise=audio.createBuffer(1,Math.round(audio.sampleRate*.27),audio.sampleRate);
    const b=noise.getChannelData(0);
    for(let i=0;i<b.length;i++) b[i]=Math.random()*2-1;
  }
  audible=!audible;
  sound.setAttribute('aria-pressed',String(audible));
  if(audible) {audio.resume();note(366,.022,1.4);note(552,.008,2.1);}
  else audio.suspend();
}
function stop() {
  keys.clear();pointers.clear();joy.x=joy.z=0;game.path=[];
  stick.classList.remove('live');stick.removeAttribute('style');
  stick.firstElementChild.removeAttribute('style');dirty=true;
}
function reset() {
  stop();game.reset();foot=0;scale=1;
}
sound.onclick=toggle;
document.querySelector('#retry').onclick=()=>location.reload();
document.querySelector('#reset').onclick=reset;
window.addEventListener('blur',stop);
window.addEventListener('resize',()=>{stop();scale=1;});
document.addEventListener('visibilitychange',()=>{
  active=!document.hidden;stop();
  if(audio&&audible) { if(active) audio.resume(); else audio.suspend(); }
});
window.addEventListener('keydown',e=>{
  if(e.altKey||e.metaKey||e.ctrlKey)return;
  if(e.code==='KeyR'&&!e.repeat) reset();
  if(e.code==='KeyM'&&!e.repeat) toggle();
  if(e.code==='Escape') stop();
  if(e.code.startsWith('Arrow')) e.preventDefault();
  keys.add(e.code);dirty=true;
});
window.addEventListener('keyup',e=>{keys.delete(e.code);dirty=true;});
canvas.addEventListener('contextmenu',e=>e.preventDefault());

canvas.addEventListener('pointerdown',e=>{
  if(e.button!==0) return;
  const {clientX:x,clientY:y}=e;
  const walking=e.pointerType!=='mouse'&&x<innerWidth*.48&&y>innerHeight*.46&&
    !Array.from(pointers.values()).some(p=>p.walking);
  canvas.setPointerCapture(e.pointerId);
  pointers.set(e.pointerId,{walking,x,y,u:x,v:y,max:0});
  if(walking) {
    stick.classList.add('live');
    stick.style.left=x-41+'px';stick.style.top=y-41+'px';
  }
  dirty=true;
});
canvas.addEventListener('pointermove',e=>{
  const p=pointers.get(e.pointerId);
  if(!p) return;
  const dx=e.clientX-p.x,dy=e.clientY-p.y, length=Math.hypot(dx,dy);
  p.max=Math.max(p.max,length);
  if(p.max<4) return;
  if(p.walking) {
    const f=1/Math.max(41,length);
    joy.x=dx*f;joy.z=-dy*f;
    stick.firstElementChild.style.transform=`translate(${joy.x*32}px,${-joy.z*32}px)`;
  } else {
    const sensitivity=2.67/Math.min(innerHeight*1.2,innerWidth);
    game.yaw-=(e.clientX-p.u)*sensitivity;
    game.tilt=clamp(game.tilt+(e.clientY-p.v)/innerHeight*.58,-.184,.065);
    game.path=[];
  }
  p.u=e.clientX;p.v=e.clientY;dirty=true;
});
function release(e) {
  const p=pointers.get(e.pointerId);
  if(!p) return;
  pointers.delete(e.pointerId);
  if(p.walking) {
    joy.x=joy.z=0;stick.classList.remove('live');stick.removeAttribute('style');
    stick.firstElementChild.removeAttribute('style');
  }
  if(e.type==='pointerup'&&p.max<7) game.aim(e.clientX/innerWidth,e.clientY/innerHeight,innerWidth/innerHeight);
  dirty=true;
}
for(const name of ['pointerup','pointercancel','lostpointercapture']) canvas.addEventListener(name,release);

function failure(e) {
  if(e) console.error(e);
  document.querySelector('#error').hidden=false;
  active=false;
}
function start(draw) {
  let last=0,previous=0,slow=0,fast=0,standing=0;
  function tick(t) {
    const delta=(t-last)*.001;last=t;
    if(!active) { requestAnimationFrame(tick);return; }
    input.x=joy.x+keys.has('KeyD')-keys.has('KeyA');
    input.z=joy.z+Number(keys.has('KeyW')||keys.has('ArrowUp'))-Number(keys.has('KeyS')||keys.has('ArrowDown'));
    input.turn=Number(keys.has('ArrowRight'))-Number(keys.has('ArrowLeft'));
    input.run=keys.has('ShiftLeft')||keys.has('ShiftRight');
    const moving=input.x||input.z||input.turn||game.path.length||game.crossing||game.flash||pointers.size||game.weight>0;
    if(!moving&&!dirty) {
      if(reduced||t-previous<131) {requestAnimationFrame(tick);return;}
    }
    if(moving) {
      standing=0;
      if(delta>.043) {slow++;fast=0;} else if(delta<.021) { fast++;slow=0; }
      if(slow>9&&scale>.61) { scale=Math.max(.6,scale*.82);slow=0; }
      if(fast>110&&scale<1) { scale=Math.min(1,scale*1.12);fast=0; }
    } else if(++standing>3) scale=1;
    const ratio=Math.min(devicePixelRatio,2.4,Math.sqrt(2080000/(innerWidth*innerHeight)))*scale;
    const w=Math.round(innerWidth*ratio), h=Math.round(innerHeight*ratio);
    if(w!==canvas.width||h!==canvas.height){canvas.width=w;canvas.height=h;}
    const hour=game.day;
    const elapsed=Math.min(.112,(t-previous)*.001);
    game.update(elapsed,input);
    if(audible) {
      if(Math.floor(game.step*2)!==foot&&!game.still){foot=Math.floor(game.step*2);footsteps();}
      if(hour!==game.day) {note(367,.037,4.8);note(552,.028,4.22);note(739,.014,3.6);}
    }
    const view=game.view(w/h);
    if(reduced) view.time[0]=0;
    draw(view);
    if(!canvas.dataset.live) canvas.dataset.live='true';
    previous=t;dirty=false;
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}
renderer(canvas,failure).then(start).catch(failure);
