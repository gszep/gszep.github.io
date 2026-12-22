import {meadow,clamp,mix,decay,herdSize,stride,gates,step} from './common.js'
import {Herd,newDog,steer} from './flock.js'
import {Renderer,project} from './render.js'

const el=id=>document.getElementById(id)
const canvas=el('scene'), stick=el('stick'), guide=el('guide')
const views=['chase','wide','near']
let dog,herd,renderer,gl,cam,mode,started,won,paused,done,over,late,target
let anchor=null,joy=[0,0],keys=new Set(),last=0,accum=0,time=0,notice=0
let width,height,quality=1.4,slow=0,fast=0,needsPaint=true,sizeChanged=false

function lens() {
  const aspect=width/height, f=clamp((aspect-.54)/.9)
  const y=meadow(dog.x,dog.z),x=dog.x,z=dog.z
  // x, elevation, z, look-down, half-field tangent
  if(mode==='portrait')return {
    x:.283,y:1.9,z:-6.39,pitch:mix(.134,.174,f),ty:clamp(.452/aspect,.444,1.11),yaw:0
  }
  if(mode==='wide') {
    const dist=clamp(17.8/aspect,14,35.6)
    return {x:x*.47,y:dist,z:z-dist*.481,pitch:.96,ty:mix(.943,.65,f),yaw:0}
  }
  if(mode==='near')return {
    x:x-.234,y:y+2.157,z:z-3.84-f*.67,pitch:.211,ty:mix(.87,.473,f),yaw:0
  }
  // A gentle three-quarter sidestep into a leap shows the launch, the
  // space under the hooves and the landing. No cut or change of controls.
  const approach=Math.min(...gates.map(([rail])=>Math.abs(z-rail+1.28)))
  const pan=1-clamp((approach-1.68)/7.8)
  const yaw=.449*pan*pan*(3-2*pan)
  const radius=5.95+f*1.86
  return {x:x+dog.vx*.105-Math.sin(yaw)*radius,y:y+5.36+f*.8-1.64*pan,z:z-Math.cos(yaw)*radius,
    pitch:.453+f*.061-.133*pan,ty:mix(.951,.545,f),yaw}
}
function camera(dt,immediate=false) {
  let goal=lens()
  if(immediate)cam=goal
  for(let key of ['x','y','z','pitch','ty','yaw']) {
    cam[key]=decay(cam[key],goal[key],5.89,dt)
  }
  cam.c=Math.cos(cam.pitch)
  cam.s=Math.sin(cam.pitch)
  cam.right=Math.cos(cam.yaw)
  cam.side=Math.sin(cam.yaw)
  cam.tx=cam.ty*width/height
}
function message(text,duration=1.8) {
  notice=time+duration
  el('message').textContent=text
}
function view(name) {
  mode=name
  message(({wide:'Hill view',near:'Dog’s eye',chase:'Chase',portrait:'Portrait'})[name],.94)
}
function changeView() {
  if(paused)return
  view(views[(views.indexOf(mode)+1)%views.length])
}
function clearInput(){
  anchor=null;keys.clear();joy=[0,0];stick.hidden=true
}
function reset(){
  dog=newDog()
  herd.reset()
  started=won=paused=false
  mode='portrait'
  clearInput()
  accum=notice=time=slow=fast=0
  camera(0,true)
  el('help').hidden=el('win').hidden=true
  observe()
}
function toggle(){
  if(won)return
  paused=!paused
  clearInput()
  el('help').hidden=!paused
}

function input(){
  const k=(a,b)=>Number(keys.has(a)||keys.has(b))
  const x=k('ArrowRight','KeyD')-k('ArrowLeft','KeyA')
  const z=k('ArrowUp','KeyW')-k('ArrowDown','KeyS')
  const strength=keys.has('ShiftLeft')||keys.has('ShiftRight')?1:.494
  const s=strength/Math.max(1,Math.hypot(x,z))
  return x||z ? [x*s,z*s] : joy
}
function move(e) {
  if(!anchor||anchor.id!==e.pointerId)return
  let dx=e.clientX-anchor.x,dz=anchor.y-e.clientY
  const d=Math.hypot(dx,dz)
  const power=d<42?clamp((d-4)/82):clamp(.464+(d-42)*.00155+Math.max(0,d-91)*.0088)
  joy=d>4?[power*dx/d,power*dz/d]:[0,0]
  const offset=clamp(d,0,49)/Math.max(.01,d)
  stick.firstElementChild.style.transform=`translate(calc(-50% + ${dx*offset}px),calc(-50% - ${dz*offset}px))`
}
canvas.addEventListener('pointerdown',e=>{
  if(paused||won||anchor||e.button!==0)return
  canvas.setPointerCapture(e.pointerId)
  anchor={x:e.clientX,y:e.clientY,id:e.pointerId}
  stick.style.left=`${anchor.x}px`;stick.style.top=`${anchor.y}px`
  stick.hidden=false
  move(e)
})
canvas.addEventListener('pointermove',move)
for(const name of ['pointerup','lostpointercapture','pointercancel'])canvas.addEventListener(name,e=>{
  if(anchor?.id===e.pointerId) { anchor=null;joy=[0,0];stick.hidden=true }
})
window.addEventListener('keydown',e=>{
  if(e.metaKey||e.ctrlKey||e.altKey)return
  if(['ArrowUp','ArrowLeft','ArrowRight','ArrowDown','KeyA','KeyS','KeyD','KeyW','ShiftLeft','ShiftRight'].includes(e.code)){
    e.preventDefault()
    if(!paused&&!won)keys.add(e.code)
  }else if(!e.repeat) {
    if(e.code==='KeyC')changeView()
    if(e.code==='KeyP'||e.code==='Escape')toggle()
    if(e.code==='Enter'&&won)reset()
  }
})
window.addEventListener('keyup',e=>keys.delete(e.code))
window.addEventListener('blur',clearInput)
document.addEventListener('visibilitychange',()=>{
  last=0;clearInput()
  if(document.hidden&&started&&!won&&!paused)toggle()
})
el('camera').onclick=changeView
el('pause').onclick=el('resume').onclick=toggle
el('again').onclick=el('reset').onclick=reset

// Use the oldest unfinished group to point back to strays, not to pull
// them. The indicator is advisory and never written into the simulation.
function observe(){
  const data=herd.data
  const groups=[[],[],[]]
  for(let i=0;i<herdSize;i++)groups[data[i*stride+11]].push(i*stride)
  done=groups[2].length
  over=done+groups[1].length
  el('number').textContent=done
  el('passed').textContent=over<herdSize?`${over} over first rail`:'First rail clear'
  if(done===herdSize){
    if(!won){
      clearInput()
      el('win').hidden=false
      el('result').textContent=`${herdSize*2} clean crossings · ${Math.floor(herd.ticks*step/60)}:${String(Math.floor(herd.ticks*step%60)).padStart(2,'0')}`
    }
    won=true
    return
  }
  const i=groups[0].length?0:1
  const [z,x,w]=gates[i]
  const rows=groups[i].filter(n=>data[n+7]<0).sort((a,b)=>data[a+1]-data[b+1])
  if(!rows.length) {
    late=0
    target={x,z,label:i===0?'First rail':'Home fold'}
    return
  }
  const tail=rows[0],dx=data[tail]-dog.x,dz=data[tail+1]-dog.z
  const back=dog.z>z+2.29 || dz<-2.85 || (Math.abs(dx)>11.2&&dz<5.1) || (rows.length<5&&dz<9.4&&Math.abs(dx)>7.6)
  late=back?rows.filter(n=>data[n+1]<dog.z+.53||Math.abs(data[n]-dog.x)>10.9).length:0
  target={x,z,label:i===0?'First rail':'Home fold'}
  if(back) {
    const cross=gates.find(([rail])=>(dog.z-rail)*(data[tail+1]-rail)<0)
    const behind=Math.max((i===0?-15:gates[0][0])+1.75,data[tail+1]-4.28)
    target={x:data[tail],z:behind,label:dz<0?'Circle back':'Flank wide'}
    if(cross&&Math.abs(dog.x-cross[1])>cross[2]-.6)target={x:cross[1],z:cross[0],label:'Low rail'}
  }else if(dz>13.4&&Math.abs(dx)>7.8)target={x:data[tail],z:data[tail+1]-3.5,label:'Gather'}
}
function hud(){
  el('title').hidden=started
  el('score').hidden=!started||won
  el('pause').hidden=won
  el('hint').hidden=started||paused||!!anchor
  el('message').hidden=notice<time||paused||won
  guide.hidden=paused||won||!started
  if(guide.hidden)return
  const p=project(cam,target.x,meadow(target.x,target.z)+1.94,target.z)
  const behind=p.w<0||p.y<-.79
  const dx=target.x-dog.x,dz=target.z-dog.z
  const lost=late>0||target.label==='Flank wide'
  if(!lost&&(p.w<0||Math.hypot(dx,dz)<6.7||dz<0)) { guide.hidden=true;return }
  if(!el('message').hidden){guide.hidden=true;return}
  const x=clamp(behind?.5+dx*.023:.5+.5*p.x,56/width,1-56/width)
  const y=clamp(behind?.878:.5-.5*p.y-(lost?0:35/height),86/height,.87)
  const outside=behind||Math.abs(p.x)>.83||p.y>.83
  const angle=outside?Math.atan2(dx,dz):Math.PI
  guide.toggleAttribute('data-lost',lost)
  guide.firstElementChild.style.setProperty('--angle',`${angle}rad`)
  guide.lastElementChild.textContent=target.label
  guide.style.left=`${100*x}%`;guide.style.top=`${100*y}%`
}
function resize(reframe=true){
  width=canvas.clientWidth
  height=canvas.clientHeight
  const factor=Math.min(quality,Math.max(1,window.devicePixelRatio),Math.sqrt(1720000/Math.max(1,width*height)))
  canvas.width=Math.round(width*factor)
  canvas.height=Math.round(height*factor)
  needsPaint=true;sizeChanged=false
  if(cam&&reframe)camera(0,true)
}
function frame(now){
  // Resizing discards the WebGL backbuffer. Do it in the same RAF as
  // the redraw, never in an orientation event between displayed frames.
  if(sizeChanged||width!==canvas.clientWidth||height!==canvas.clientHeight)resize()
  const elapsed=last?(now-last)/1000:1/60
  last=now
  const dt=Math.min(.1,elapsed)
  if(!paused){
    time+=dt
    const axes=input()
    if(!started&&Math.hypot(...axes)>.04){
      if(mode==='portrait')mode='chase'
      started=true
    }
    if(started) {
      accum+=dt
      while(accum>=step) {
        // Let an in-flight dog land and the herd settle after the score
        // locks. An input release (or the win sheet) cannot freeze a leap.
        steer(dog,won?0:axes[0],won?0:axes[1],step)
        herd.simulate(dog)
        accum-=step
      }
      if(herd.observe()&&!won)observe()
    }
    camera(dt)
    if(!won && elapsed>.039) {slow++;fast=0}
    else if(elapsed<.023){fast++;slow=Math.max(0,slow-1)}
    if(slow>31&&quality>.94){quality=Math.max(.94,quality-.19);slow=0;resize(false)}
    if(fast>145&&quality<1.74){quality=Math.min(1.74,quality+.14);fast=0;resize(false)}
  }
  hud()
  if(!paused||needsPaint)renderer.paint(cam,dog,herd,time,quality<1.12&&started)
  needsPaint=false
  requestAnimationFrame(frame)
}
function start() {
  try{
    gl=canvas.getContext('webgl2',{antialias:true,alpha:false,depth:true,powerPreference:'high-performance'})
    if(!gl)throw Error('WebGL 2 is unavailable.')
    renderer=new Renderer(gl)
    herd=new Herd(gl)
    resize()
    reset()
    window.addEventListener('resize',()=>{sizeChanged=true})
    canvas.addEventListener('webglcontextlost',e=>{
      e.preventDefault();el('load').hidden=false;el('load').textContent='Restoring the glen…'
    })
    canvas.addEventListener('webglcontextrestored',()=>location.reload())
    el('load').hidden=true
    requestAnimationFrame(frame)
  } catch(err) {
    el('load').classList.add('failed')
    el('load').textContent='The glen needs WebGL 2.\nTry reloading in Safari or Chrome.'
    console.error(err)
  }
}
start()
