import {makeWorld,floorAt,free,clamp} from './land.js?oil2'
import {studio} from './studio.js?oil2'

const {max,min,hypot,sin,cos,exp,atan,round,sqrt}=Math
const el=id=>document.getElementById(id)
const out=document.querySelector('output')
let canvas=document.querySelector('canvas')
const main=document.querySelector('main')
const keys=new Set()
const params=new URLSearchParams(location.search)
const stick=el('walk'),knob=stick.firstElementChild
const eyeHeight=7-floorAt(0,0)
const camera={x:0,y:7,z:0,yaw:0,pitch:0}
// A read-only snapshot, also used by the live input and parallax checks.
export const viewpoint=()=>({...camera})
const look={yaw:0,pitch:0}
const step={x:0,z:0}
const axes={x:0,z:0}
const frame=new Float32Array(20)
let drag=null,walking=null,trip=null,home=true,fade
let artist,width,height,fx,fy,quality=1,needResize=true,changed=true
let last=0,time=0,drawn=0,elapsed=0,frames=0
let paused=document.hidden
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
const world=makeWorld()

function wake(){
  document.body.classList.add('active')
  clearTimeout(fade)
  fade=setTimeout(()=>document.body.classList.remove('active'),2200)
}
function stop(){
  keys.clear()
  walking=drag=trip=null
  axes.x=axes.z=step.x=step.z=0
  knob.style.transform=''
}
function view(which){
  stop()
  changed=true
  home=which==='home'
  const [x,z,yaw,pitch]={
    home:[0,0,0,-atan(.186*fy)],
    shallows:[.63,19.6,-.096,-.065],
    overlook:[13.4,10.6,-.935,-.188]
  }[which]
  Object.assign(camera,{x,y:floorAt(x,z)+eyeHeight,z,yaw,pitch})
  Object.assign(look,{yaw,pitch})
  wake()
}
function resize(){
  const w=innerWidth,h=innerHeight
  const ratio=w/h
  fy=clamp(1.+.385*(1.28-ratio),.89,1.32)
  fx=fy*ratio
  if(home)camera.pitch=look.pitch=-atan(.186*fy)
  const dpr=min(devicePixelRatio||1,2.45,sqrt(1940000/(w*h)))*quality
  width=max(4,round(w*dpr/2)*2)
  height=max(4,round(h*dpr/2)*2)
  canvas.width=width
  canvas.height=height
  artist?.resize(width,height)
  needResize=false
}
const basis=()=>{
  const {x,y,z,yaw,pitch}=camera
  const sy=sin(yaw),cy=cos(yaw),sp=sin(pitch),cp=cos(pitch)
  frame.set([x,y,z,time,cy,0,-sy,fx,-sy*sp,cp,-cy*sp,fy,sy*cp,sp,cy*cp,1,width,height,0,0])
}
function destination(x,y){
  basis()
  const sx=(x/innerWidth-.5)*fx,sy=(.5-y/innerHeight)*fy
  const dx=frame[12]+frame[4]*sx+frame[8]*sy
  const dy=frame[13]+frame[9]*sy
  const dz=frame[14]+frame[6]*sx+frame[10]*sy
  if(dy>.25)return
  for(let m=.35;m<40;m+=.19){
    const tx=camera.x+dx*m,tz=camera.z+dz*m
    if(camera.y+dy*m<=max(0,floorAt(tx,tz))||m>39.8){
      trip={x:tx,z:tz}
      break
    }
  }
}
function advance(dt){
  const k=1-exp(-dt*(reduced?70:27))
  camera.pitch+=(look.pitch-camera.pitch)*k
  camera.yaw+=(look.yaw-camera.yaw)*k
  const move=(...names)=>names.some(n=>keys.has(n))?1:0
  const right=axes.x+move('KeyD','ArrowRight')-move('KeyA','ArrowLeft')
  const front=axes.z+move('KeyW','ArrowUp')-move('KeyS','ArrowDown')
  const yaw=camera.yaw
  let dx=right*cos(yaw)+front*sin(yaw),dz=front*cos(yaw)-right*sin(yaw)
  if(trip){
    dx=trip.x-camera.x
    dz=trip.z-camera.z
    if(hypot(dx,dz)<.33){trip=null;dx=dz=0}
  }
  const speed=(keys.has('ShiftLeft')?6.4:3.5)/max(1,hypot(dx,dz))
  const accel=1-exp(-dt*(trip?8:13))
  step.x+=(speed*dx-step.x)*accel
  step.z+=(speed*dz-step.z)*accel
  if(hypot(step.x,step.z)>.009){
    home=false
    const ax=clamp(camera.x+step.x*dt,-38,37)
    const az=clamp(camera.z+step.z*dt,-24,47)
    const oldX=camera.x,oldZ=camera.z
    // Substeps keep a sprint on steep or wet surfaces consistent at low fps.
    const n=Math.ceil(hypot(ax-oldX,az-oldZ)/.085)
    for(let i=1;i<=n;i++){
      const x=oldX+(ax-oldX)*i/n,z=oldZ+(az-oldZ)*i/n
      const prev=floorAt(camera.x,camera.z)
      if(free(x,camera.z)&&floorAt(x,camera.z)<prev+.41)camera.x=x
      if(free(camera.x,z)&&floorAt(camera.x,z)<prev+.41)camera.z=z
    }
    if(trip&&camera.x===oldX&&camera.z===oldZ)trip=null
  }
  const stand=floorAt(camera.x,camera.z)+eyeHeight
  camera.y=max(stand-.32,camera.y+(stand-camera.y)*(1-exp(-dt*10.)))
}
function controls(){
  for(const name of ['home','shallows','overlook'])el(name).onclick=()=>view(name)
  addEventListener('resize',()=>needResize=true)
  addEventListener('blur',stop)
  document.addEventListener('visibilitychange',()=>{
    paused=document.hidden
    last=0
    stop()
  })
  addEventListener('keydown',e=>{
    const v={Digit1:'home',Digit2:'shallows',Digit3:'overlook',Home:'home',KeyH:'home'}[e.code]
    if(v){view(v);e.preventDefault();return}
    if(!e.altKey&&!e.metaKey&&!e.ctrlKey&&/^(Key[WASD]|Arrow\w+|ShiftLeft)$/.test(e.code)){
      e.preventDefault();keys.add(e.code);trip=null
    }
  })
  addEventListener('keyup',e=>keys.delete(e.code))
  const steer=e=>{
    const r=stick.getBoundingClientRect()
    const x=(e.clientX-r.x)/r.width-.5,y=(e.clientY-r.y)/r.height-.5
    const k=1/max(.31,hypot(x,y))
    axes.x=x*k;axes.z=-y*k
    knob.style.transform=`translate(${26*axes.x}px,${-26*axes.z}px)`
  }
  main.addEventListener('pointerdown',e=>{
    wake()
    // A gesture that ever overlapped a second finger is not a tap, even
    // when the pad is released before an otherwise stationary look finger.
    if(drag&&drag.id!==e.pointerId)drag.solo=false
    if(stick.contains(e.target)&&walking===null){
      stick.setPointerCapture(e.pointerId)
      walking=e.pointerId
      trip=null
      steer(e)
    }else if(e.target===canvas&&!drag&&e.button===0){
      canvas.setPointerCapture(e.pointerId)
      drag={id:e.pointerId,x:e.clientX,y:e.clientY,pitch:look.pitch,yaw:look.yaw,
            moved:false,solo:e.isPrimary!==false&&walking===null}
      trip=null
    }
  })
  main.addEventListener('pointermove',e=>{
    if(walking===e.pointerId){steer(e);return}
    if(drag?.id!==e.pointerId)return
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y
    if(!drag.moved&&hypot(dx,dy)<5)return
    drag.moved=true
    home=false
    const k=2.56/max(425,min(1100,innerWidth))
    look.yaw=drag.yaw-dx*k
    look.pitch=clamp(drag.pitch+dy*k,-1.31,1.13)
  })
  function end(e){
    if(walking===e.pointerId){
      walking=null
      axes.x=axes.z=0
      knob.style.transform=''
    }
    if(drag?.id!==e.pointerId)return
    if(e.type==='pointerup'&&drag.solo&&!drag.moved)destination(e.clientX,e.clientY)
    drag=null
  }
  for(const type of ['pointerup','pointercancel','lostpointercapture'])main.addEventListener(type,end)
  main.oncontextmenu=e=>e.preventDefault()
}
function render(ms){
  requestAnimationFrame(render)
  if(!artist||paused)return
  const moving=changed||needResize||drag||walking!==null||trip||keys.size||hypot(step.x,step.z)>.01||
    Math.abs(camera.yaw-look.yaw)+Math.abs(camera.pitch-look.pitch)>.001
  if(!moving&&ms-drawn<(reduced?84:31))return
  if(needResize)resize()
  const dt=clamp((ms-last)*.001,0,.1)
  last=ms
  advance(dt)
  time+=dt*(reduced?.24:1)
  basis()
  artist.draw(frame)
  changed=false
  if(++frames>12)elapsed+=ms-drawn
  drawn=ms
  if(frames===72&&!reduced){
    const avg=elapsed/60
    const next=clamp(avg>47?quality*.8:avg<23?quality*1.13:quality,.6,1)
    if(next!==quality){quality=next;needResize=true}
    elapsed=frames=0
  }
}
let recovery=0
async function start(preferGPU){
  const attempt=recovery
  const lost=err=>{
    if(attempt!==recovery)return
    console.warn('Restoring the easel:',err)
    artist?.close()
    artist=null
    if(++recovery>2){
      out.hidden=false
      out.textContent='This view needs WebGPU or WebGL 2. Try reopening it in your browser with graphics acceleration enabled.'
      return
    }
    const fresh=canvas.cloneNode(false)
    delete fresh.dataset.renderer
    canvas.replaceWith(fresh)
    canvas=fresh
    stop()
    start(false)
  }
  try{
    const next=await studio(canvas,world,preferGPU,lost)
    if(attempt!==recovery){next.close();return}
    artist=next
    resize()
    basis()
    artist.draw(frame)
    canvas.dataset.renderer=artist.name
    wake()
  }catch(err){lost(err)}
}
resize()
controls()
view(['shallows','overlook'].includes(params.get('view'))?params.get('view'):'home')
start(!params.has('gl'))
requestAnimationFrame(render)
