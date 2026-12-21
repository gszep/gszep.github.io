import {race} from './race.mjs';
import {scene} from './illustration.mjs';
import {paperPress} from './paper.mjs';
import {effects} from './fx.mjs';
import {pencil,ink,red} from './pencil.mjs';

const canvas=document.querySelector('canvas'),status=document.querySelector('#status');
const loading=document.querySelector('#loading'),safe=document.querySelector('#safe');
const audio=effects();
const fps=15;
let press,images,view,w,top,scale,layout,game,hover,previous;
let t=0,scroll=0,after=0,lastExposure=-1;

function resize(){
  const width=canvas.clientWidth,height=canvas.clientHeight;
  if(!width || !height)return;
  const ratio=Math.min(devicePixelRatio,2,Math.sqrt(1500000/(width*height)));
  w=1000*width/height;
  top=14+safe.getBoundingClientRect().top*1000/height;
  scale=Math.round(height*ratio)/1000;
  const {c}=press;
  canvas.width=c.canvas.width=Math.round(width*ratio);
  canvas.height=c.canvas.height=1000*scale;
  c.setTransform(scale,0,0,scale,0,0);
  c.imageSmoothingQuality='high';
  view=scene(w,scale,top,images);
  paint();
}

function state(name,message){
  canvas.dataset.stage=name;
  status.textContent=message;
}
function soundIcon(c){
  const p=pencil(c,523),x=w-Math.max(29,w*.044),y=top+37;
  const s=Math.min(1.56,w/493);
  c.save();c.translate(x,y);c.scale(s,s);
  p.shape([-14,-4,-9,-4,-3,-11,-3,11,-9,4,-14,4],ink,1.3);
  if(!audio.muted){
    p.line([3,-6,6,-2,6,2,3,6],2.49);
    p.line([8,-11,12,-5,13,2,9,10],2.49);
  }else p.line([-12,12,12,-12],3.1,red);
  c.restore();
}
function paint(){
  const {c}=press;
  const exposure=Math.floor(t*fps);
  layout=view(c,exposure/fps,scroll,game,after,hover);
  if(game && !game.order[3])soundIcon(c);
  press.print(exposure);
  lastExposure=exposure;
}
function update(now){
  const dt=previous===undefined?0:Math.max(0,Math.min(.12,(now-previous)*.001));
  previous=now;
  t+=dt;
  if(game && !game.order[3]){
    const you=game.field[game.player],before=you.rail;
    game.advance(dt);
    scroll+=dt*Math.min(482,w*.29);
    audio.step(you);
    if(before!==you.rail){
      audio.land(you.cleared[before],you.clears);
      status.textContent=`${you.cleared[before]?'Clear':'Missed'}. ${you.clears} cleared.`;
    }
    if(game.order[3]){
      audio.finish(you.rank===1);
      state('result',`You placed ${you.rank} with ${you.clears} clear. Tap to race again.`);
    }
  }else{
    if(game)after+=dt;
    scroll+=dt*116;
  }
}
function frame(now){
  if(!document.hidden){
    update(now);
    if(Math.floor(t*fps)!==lastExposure)paint();
  }
  requestAnimationFrame(frame);
}
function select(id){
  hover=null;
  game=race(id);after=0;
  state('race',`Horse ${id+1}. Tap or press Space to jump.`);
  audio.start();
  paint();
}
function back(){
  game=null;hover=null;after=0;
  state('pick','Pick a horse. Tap a drawing or use keys 1 to 4.');
  paint();
}
function under(x,y){
  let nearest=null,score=1;
  for(const [id,a] of layout.entries()){
    const dist=((x-a.x)/(.95*a.size))**2+((y-a.y+.46*a.size)/(.69*a.size))**2;
    if(dist<score){score=dist;nearest=id;}
  }
  return nearest;
}
function act(x,y){
  if(!game){
    const id=under(x,y);
    if(id!==null)select(id);
  }else if(game.order[3]){
    if(after>.68)back();
  }else if(game.jump()){
    audio.jump();paint();
  }
}
function controls(){
  canvas.onpointerdown=e=>{
    if(e.button!==0)return;
    e.preventDefault();
    const x=e.clientX*w/canvas.clientWidth,y=e.clientY*1000/canvas.clientHeight;
    if(game && !game.order[3] && x>w-Math.max(58,w*.083) && Math.abs(y-top-37)<45){
      audio.toggle();paint();return;
    }
    act(x,y);
  };
  canvas.onpointermove=e=>{
    if(e.pointerType!=='mouse')return;
    hover=!game?under(e.clientX*w/canvas.clientWidth,e.clientY*1000/canvas.clientHeight):null;
    canvas.style.cursor=game || hover!==null?'pointer':'default';
  };
  canvas.onpointerleave=()=>{hover=null;};
  canvas.addEventListener('touchend',audio.resume,{passive:true});
  canvas.oncontextmenu=e=>e.preventDefault();
  window.addEventListener('keydown',e=>{
    if(e.repeat || e.metaKey || e.altKey || e.ctrlKey)return;
    if(e.key==='Escape')back();
    else if(e.key.toLowerCase()==='m' && game)audio.toggle();
    else if(!game && /^[1-4]$/.test(e.key))select(+e.key-1);
    else if(e.key===' ' || e.key==='Enter'){
      e.preventDefault();
      if(!game)select(hover??0);else act();
    }
  });
  document.addEventListener('visibilitychange',()=>{
    previous=undefined;audio.visibility();
  });
  window.addEventListener('resize',resize);
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',()=>location.reload());
}

try{
  images=await Promise.all([1,2,3,4].map(async i=>{
    const image=new Image();
    image.src=`./${i}.webp`;await image.decode();return image;
  }));
  press=paperPress(canvas);
  resize();
  loading.textContent='';
  state('pick','Pick a horse. Tap a drawing or use keys 1 to 4.');
  controls();
  requestAnimationFrame(frame);
  if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(console.error);
}catch(error){
  loading.textContent='The drawings couldn’t load. Reload to try again.';
  console.error(error);
}
