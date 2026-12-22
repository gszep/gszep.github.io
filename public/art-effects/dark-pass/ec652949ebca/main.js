import {engine} from './engine.js'
import {camera,model,newRun,rescue,step} from './drive.js'
import {finish} from './route.js'
import {clamp,max,min} from './base.js'
import {orchestra} from './sound.js'
import {thumbs} from './thumbs.js'

const $=id=>document.getElementById(id)
const audio=orchestra(), keys=new Set()
const reduce=matchMedia('(prefers-reduced-motion: reduce)')
const refs={ArrowUp:'gas',KeyW:'gas',ArrowDown:'brake',KeyS:'brake',
  ArrowLeft:'left',KeyA:'left',ArrowRight:'right',KeyD:'right',Space:'stop'}
const commands={KeyM:'sound',KeyC:'view',KeyR:'reset',Home:'home',Escape:'home',Enter:'again'}
export const game=newRun()
let canvas=$('painting'),gpu,ready=false,paused=false
let previous=0,lastRender=0,pending=0,slow=0,fast=0,budget=1,scaleDirty=true
let tip=0,clock=0,stuck=0
const pad=thumbs(game,()=>ready&&!paused,()=>{keys.clear();audio.unlock()})
function flash(text){
  $('notice').textContent=text
  $('notice').classList.add('show')
  tip=clock+1.7
}
function clearInput(interrupted=false){
  keys.clear();pad.clear(interrupted)
}
function home(){
  clearInput()
  Object.assign(game,newRun())
  document.body.classList.remove('driving','arrived')
  $('summit').hidden=true
  $('notice').classList.remove('show')
  pending=0;previous=0;lastRender=0;budget=1;scaleDirty=true;tip=0;stuck=0
  audio.hush()
}
function action(name){
  if(name==='sound'){
    const muted=audio.toggle()
    $('sound').setAttribute('aria-pressed',String(muted))
    $('sound').setAttribute('aria-label',muted?'Enable sound':'Mute')
    return
  }
  if(name==='home'||(game.finish&&name==='again')){home();return}
  if(game.finish||!ready)return
  if(name==='view'){
    audio.unlock()
    if(!game.running)game.running=true
    else game.view=(game.view+1)%3
    game.handoff=2
    flash(['Chase','Driver’s seat','Look back'][game.view])
    lastRender=0
  }else if(name==='reset'&&game.running){
    clearInput()
    rescue(game)
    flash('Back on the road')
  }
}
function input(){
  if(!keys.size)return pad.state
  const pressed=new Set([...keys].map(code=>refs[code]))
  return {gas:+pressed.has('gas'),brake:+pressed.has('brake'),
    steer:+pressed.has('right')-pressed.has('left'),stop:+pressed.has('stop'),mobile:false}
}
for(const name of ['again','home','reset','sound','view'])$(name).addEventListener('click',e=>{
  e.currentTarget.blur()
  action(name)
})
window.addEventListener('pointerdown',e=>{if(e.pointerType==='touch')document.body.classList.add('touch')})
window.addEventListener('contextmenu',e=>e.preventDefault())
window.addEventListener('keydown',e=>{
  if(e.altKey||e.ctrlKey||e.metaKey||(!refs[e.code]&&!commands[e.code]))return
  if((e.code==='Enter'||e.code==='Space')&&e.target.matches('button,a'))return
  e.preventDefault()
  if(e.repeat||!ready)return
  const name=commands[e.code]
  if(name){action(name);return}
  if(!game.finish){pad.keyboard();keys.add(e.code);audio.unlock()}
})
window.addEventListener('keyup',e=>keys.delete(e.code))
function suspend(){
  clearInput(true);audio.hush()
  paused=true;previous=0;pending=0
}
function resume(){if(!document.hidden){paused=false;previous=0}}
window.addEventListener('blur',suspend)
window.addEventListener('focus',resume)
window.addEventListener('pagehide',suspend)
window.addEventListener('pageshow',resume)
document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend();else resume()})
function resize(){
  pad.clear(true)
  scaleDirty=true;lastRender=0;previous=0
}
window.addEventListener('resize',resize)
window.addEventListener('orientationchange',resize)
window.visualViewport?.addEventListener('resize',resize)
function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  const pixels=matchMedia('(any-pointer:coarse)').matches?835000:1950000
  const ratio=min(window.devicePixelRatio||1,Math.sqrt(pixels/max(1,w*h)),2600/max(w,h))*budget
  canvas.width=max(1,Math.round(w*ratio));canvas.height=max(1,Math.round(h*ratio))
  scaleDirty=false;slow=0;fast=0
}
function timeText(s){return `${Math.floor(s/60)}:${String(Math.floor(s%60)).padStart(2,'0')}`}
function hud(){
  pad.feedback()
  document.body.classList.toggle('driving',game.running)
  if(game.finish&&!document.body.classList.contains('arrived')){
    clearInput()
    document.body.classList.add('arrived')
    $('summit').hidden=false
    $('record').textContent=`${(finish/1000).toFixed(2)} km   ·   ${timeText(game.elapsed)}${game.contact===0?'   ·   Clean ascent':''}`
  }
  if(game.running){
    if(game.wedged!==stuck){
      if(game.wedged)flash(game.wedged>0?'Steer left to pull away':'Steer right to pull away')
      else if(tip===Infinity)tip=0
      stuck=game.wedged
    }
    if(game.wedged)tip=Infinity
    const speed=Math.round(Math.abs(game.v)*3.6)
    const label=game.v<-.08?'R '+speed:String(speed)
    if($('km').textContent!==label)$('km').textContent=label
    const fraction=clamp(game.s/finish,0,1)
    const percent=String(Math.round(100*fraction))
    if($('distance').getAttribute('aria-valuenow')!==percent){
      $('distance').firstElementChild.style.transform=`scaleX(${fraction})`
      $('distance').setAttribute('aria-valuenow',percent)
    }
  }
  if(tip<=clock)$('notice').classList.remove('show')
}
function frame(now){
  requestAnimationFrame(frame)
  if(!ready||paused)return
  const control=input()
  const idle=!game.running&&!control.gas&&!control.steer&&!control.brake&&!control.stop
  if(!scaleDirty&&lastRender&&(idle||game.finish>7)&&now-lastRender<75)return
  const dt=previous?min(.1,max(0,(now-previous)*.001)):1/60
  previous=now;clock+=dt;lastRender=now
  // Guard small devices under sustained load. Never penalise the still
  // opening for intentional 12 Hz pacing, tab suspension or shader warm-up.
  if(game.running&&game.handoff>1.9&&!game.finish){
    slow=clamp(slow+(dt>.039?1:-.5),0,30)
    fast=clamp(fast+(dt<.022?1:-4),0,240)
    if(slow>=(game.mobile?14:30)&&budget>.65){budget*=.8;scaleDirty=true}
    if(fast>=240&&budget<1){budget=min(1,budget/.8);scaleDirty=true}
  }
  if(scaleDirty)size()
  pending+=dt
  while(pending>=1/120){step(game,control,1/120);pending-=1/120}
  if(reduce.matches&&game.running)game.handoff=3
  const car=model(game)
  const cam=camera(game,car,canvas.width/canvas.height)
  gpu.render(cam,car,clock)
  hud()
  audio.update(game,control)
}
async function boot(forceGL=false){
  ready=false
  try{
    const current=canvas
    const fallback=()=>{
      if(canvas!==current)return
      ready=false;audio.hush()
      const fresh=canvas.cloneNode()
      canvas.replaceWith(fresh);canvas=fresh
      scaleDirty=true;previous=0;clearInput()
      boot(true)
    }
    current.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()})
    const backend=await engine(current,new URL('./paint.jpg',import.meta.url),forceGL,fallback)
    if(current!==canvas)return
    gpu=backend
    canvas.dataset.renderer=gpu.api
    ready=true
    $('ui').hidden=false
  }catch(error){
    $('error').hidden=false
    $('error').textContent='The pass needs WebGPU or WebGL 2. Please enable hardware acceleration and reload.'
    console.error(error)
  }
}
boot()
requestAnimationFrame(frame)
