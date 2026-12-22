import {abs,clamp,min,sat,smooth} from './base.js'

// The middle is a place to *rest*, not a pair of adjacent buttons. A start
// near the grip picks it up at zero. Touching a chevron turns immediately.
export function pickup(x,width){
  const dx=x-width/2
  return width/2+dx*(1-smooth(.09,.28,abs(dx)/width))
}
export function slide(dx,width){
  const travel=min(66,width*.341)
  const t=sat((abs(dx)-6)/(travel-6))
  return {turn:Math.sign(dx)*t*(.55+.45*t),pixels:clamp(dx,-travel,travel)}
}

// Keep a contact even outside its element. Allow rolling the pedal thumb
// across the join but don't change pedals for a few pixels of thumb wobble.
export function pedalAt(x,y,rect,last){
  if(y<rect.top-25||y>rect.bottom+55||x<rect.left-26||x>rect.right+55)return ''
  const dx=x-rect.left-rect.width/2
  if(last&&abs(dx)<9)return last
  return dx<0?'brake':'gas'
}

export function thumbs(game,enabled,wake){
  const tiller=document.getElementById('tiller')
  const pedals=document.getElementById('pedals')
  const label=document.getElementById('brake-label')
  const gas=pedals.querySelector('[data-input=gas]')
  const brake=pedals.querySelector('[data-input=brake]')
  const touches=new Map()
  let owner=null,turn=0,touchMode=false,holdStop=false
  const state={gas:0,brake:0,stop:0,steer:0,mobile:false,allowReverse:false}
  function show(){
    let drive=false,slow=false,arm=false
    for(const c of touches.values()){
      drive ||= c.pedal==='gas'
      slow ||= c.pedal==='brake'
      arm ||= c.pedal==='brake'&&c.arm
    }
    state.mobile=touchMode
    state.steer=turn
    state.gas=+(drive&&!slow)
    state.brake=+slow
    state.stop=+holdStop
    state.allowReverse=arm&&!drive
    if(!state.allowReverse)game.reverseHold=0
    tiller.classList.toggle('held',owner!==null)
    tiller.setAttribute('aria-valuenow',String(Math.round(100*turn)))
    brake.classList.toggle('held',slow)
    gas.classList.toggle('held',!!state.gas)
  }
  function move(e){
    const c=touches.get(e.pointerId)
    if(!c)return
    if(e.pointerId===owner){
      const {turn:value,pixels}=slide(e.clientX-c.origin,c.rect.width)
      turn=value
      tiller.style.setProperty('--travel',`${pixels.toFixed(1)}px`)
      if(turn)document.body.classList.add('steered')
    }else{
      const next=pedalAt(e.clientX,e.clientY,c.rect,c.pedal)
      if(next!==c.pedal)c.arm=false
      c.pedal=next
    }
    show()
  }
  function down(e){
    if(!enabled()||game.finish||e.button!==0)return
    e.preventDefault()
    const steering=e.currentTarget===tiller
    if(steering&&owner!==null)return
    const rect=e.currentTarget.getBoundingClientRect()
    const id=e.pointerId
    const c={rect}
    if(steering){
      owner=id;c.origin=pickup(e.clientX-rect.left,rect.width)+rect.left
    }else{
      c.pedal=pedalAt(e.clientX,e.clientY,rect)
      // Reverse requires a fresh, deliberate press *after* coming to rest.
      c.arm=c.pedal==='brake'&&game.v===0&&!state.gas&&!state.brake
    }
    touches.set(id,c)
    touchMode=true; holdStop=false
    if(e.currentTarget.hasPointerCapture(id)===false)e.currentTarget.setPointerCapture(id)
    move(e)
    wake()
  }
  function up(e){
    if(!touches.delete(e.pointerId))return
    if(e.pointerId===owner){
      owner=null;turn=0
      tiller.style.removeProperty('--travel')
    }
    show()
  }
  function clear(interrupted=false){
    // Clear ownership first; a late lostpointercapture cannot resurrect a pad.
    touches.clear()
    owner=null;turn=0
    holdStop=interrupted&&touchMode&&game.running
    game.reverseHold=0
    tiller.style.removeProperty('--travel')
    show()
  }
  for(const pad of [tiller,pedals]){
    pad.addEventListener('pointerdown',down)
    pad.addEventListener('lostpointercapture',e=>{
      // Touch browsers can initially capture on the inner pedal button.
      if(e.target===pad)up(e)
    })
  }
  window.addEventListener('pointermove',move)
  window.addEventListener('pointerup',up,true)
  window.addEventListener('pointercancel',up,true)
  return {
    state,clear,
    keyboard(){touchMode=false;clear()},
    feedback(){
      const reversing=game.v<-.08
      const text=reversing?'Reverse':state.brake&&abs(game.v)<.08?
        (state.allowReverse?'Hold · R':'Stopped'):'Brake'
      if(label.textContent!==text)label.textContent=text
      brake.classList.toggle('reverse',reversing)
    }
  }
}
