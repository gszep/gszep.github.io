import {PI,abs,atan2,clamp,cos,cross,delta,front,hypot,lerp,max,min,mix,norm,plus,sat,side,sin,smooth,up} from './base.js'
import {across,finish,road,start} from './route.js'
import {eyes} from './car.js'

export const blank=()=>({steer:0,gas:0,brake:0,stop:0})
export function newRun(){
  return {s:0,v:0,offset:0,heading:0,steer:0,yawRate:0,slip:0,spin:0,brake:0,
    lean:0,bump:0,impact:0,scrape:0,accel:0,delay:0,rpm:0,gear:1,coast:0,
    elapsed:0,contact:0,wedged:0,finish:0,running:false,view:0,handoff:0,clock:0,
    mobile:false,reverseHold:0}
}
const follow=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt))
export function rescue(g){
  const s=clamp(g.s-2,0,finish-6)
  Object.assign(g,newRun(),{s,elapsed:g.elapsed,running:true,handoff:2,view:g.view,contact:g.contact,clock:g.clock})
}
export function step(g,key,dt){
  g.clock+=dt
  if(g.finish){g.finish+=dt;g.rpm=follow(g.rpm,.1,6,dt);return}
  if(!g.running){
    if(!key.gas&&!key.brake&&!key.steer&&!key.stop)return
    g.running=true
  }
  const mobile=g.mobile=!!key.mobile
  g.handoff+=dt;g.elapsed+=dt
  const r=road(g.s)
  if(g.wedged){
    if(key.steer*g.wedged<0||key.brake){
      g.heading=-.065*g.wedged
      g.wedged=0
    }else{
      g.rpm=follow(g.rpm,key.gas?.29:.12,4,dt)
      g.bump*=Math.exp(-dt*5.4);g.impact*=Math.exp(-dt*9);g.scrape*=Math.exp(-dt*4)
      g.lean*=Math.exp(-dt*9)
      return
    }
  }
  const speed=abs(g.v),dir=Math.sign(g.v)
  let gas=key.stop?0:key.gas, reverse=0,brake=key.stop
  // On a touchscreen one continuous stop must never turn into backing up.
  // A new press from rest arms reverse; a tap or a slide from Drive cannot.
  g.reverseHold=mobile&&key.brake&&key.allowReverse&&!key.stop?g.reverseHold+dt:0
  if(mobile&&key.brake){
    gas=0
    if(g.reverseHold>=.48)reverse=1
    else brake=1
  }else if(key.brake){
    gas=0
    if(g.v>.07){brake=1;g.delay=.42}
    else if(g.delay<=0 && !key.stop)reverse=1
  } else if(gas && g.v<-.07){gas=0;brake=1}
  else g.delay=0
  g.delay=max(0,g.delay-dt)
  g.brake=follow(g.brake,brake||key.brake||0,14,dt)
  // Three ratios with hysteresis; limited engine braking, gravity and rolling drag.
  const shifts=[0,0,8.4,15.7]
  if(g.gear<3 && speed>shifts[g.gear+1])g.gear++
  if(g.gear>1 && speed<shifts[g.gear]-1.9)g.gear--
  const load=gas||reverse
  g.rpm=follow(g.rpm,.11+.69*speed/[1,9.4,16.7,25.7][g.gear]+.126*load,9,dt)
  const power=gas*[0,4.32,3.54,2.74][g.gear]-reverse*3.13
  const drag=.47+.0044*speed*speed+(!load?(mobile?1.85:.38):0)+brake*9.3+g.scrape*8.9
  let force=power-9.81*r.grade
  if(mobile&&gas){
    // A held pedal rolls off as the player winds on lock. The only signal
    // here is thumb travel, not where the road goes or where the car sits.
    const cruise=13.9-5.2*smooth(.04,.89,abs(key.steer))
    force=min(force,drag+clamp((cruise-speed)*1.65,-4.5,3.7))
  }
  let next=g.v+(force-drag*dir)*dt
  if(!load && (dir*next<=0||speed<.08))next=0
  g.v=clamp(next,mobile?-3.2:-5.8,26.4)
  g.accel=follow(g.accel,(g.v-dir*speed)/dt,6,dt)

  // Bicycle kinematics in the road's local frame. Steering limits fall with
  // speed. Tyres saturate before the rack does, particularly while braking.
  const lock=mobile?min(.235,Math.atan(23.3/max(1,speed*speed))):.46/(1+.0049*speed*speed)
  const response=mobile?(key.steer?9.5:15):(key.steer?5.6:7.6)
  g.steer=follow(g.steer,key.steer*lock,response,dt)
  const demand=g.v*Math.tan(g.steer)/2.65
  const grip=(8.4-2.4*brake-.63*smooth(.61,.92,abs(g.offset)/r.w))/max(1.1,speed)
  const rate=clamp(demand,-grip,grip)
  g.slip=follow(g.slip,demand-rate,4.9,dt)
  g.yawRate=follow(g.yawRate,rate,12.6,dt)
  const beta=clamp(.41*g.steer-g.slip*dir*.21,-.2,.2)
  const ds=cos(g.heading+beta)*g.v*dt/max(.5,1-r.curve*g.offset)
  g.s=max(start+4,g.s+ds)
  const now=road(g.s)
  g.heading+=g.yawRate*dt-delta(r.yaw,now.yaw)
  // Dampen residual yaw on a thumb correction, especially near neutral.
  // Never centre the lateral position or feed a bend into the steering.
  if(mobile){
    const settle=1.94-.94*abs(key.steer)
    g.heading+=(g.heading+beta)*(Math.exp(-dt*min(1,speed*.12)*settle)-1)
  }else if(!key.steer)g.heading*=Math.exp(-dt*min(1,speed*.12)*.74)
  g.heading=clamp(g.heading,-1.22,1.22)
  g.offset+=sin(g.heading+beta)*g.v*dt
  g.bump*=Math.exp(-dt*5.4);g.impact*=Math.exp(-dt*9);g.scrape*=Math.exp(-dt*4)
  const edge=now.w-.927-abs(sin(g.heading))*1.21
  if(abs(g.offset)>edge){
    const side=Math.sign(g.offset)
    const hit=max(0,sin(g.heading+beta)*side*g.v)
    if(hit>1.3&&g.impact<.27)g.contact++
    g.impact=max(g.impact,sat(hit*.25))
    g.scrape=1
    g.bump=side*max(abs(g.bump),min(1,hit*.22))
    g.offset=side*max(.12,edge-.037)
    g.v*=clamp(.984-hit*.067,.19,.984)
    g.heading=-side*dir*(.045+min(hit*.021,.132))
    g.steer*=.33;g.yawRate*=.16;g.slip*=.38
    // Scale a hard strike to the lower touch cruising speed. Glancing
    // scrapes still slide, but holding Drive alone won't ride the barriers.
    if(hit>(mobile?2.35:3.25) && dir>0){
      g.wedged=side
      g.heading=side*.108;g.v=0;g.accel=0;g.brake=1;g.gear=1
    }
  }
  if(g.s<=start+4 && g.v<0)g.v=0
  g.spin=(g.spin+g.v*dt/.41)%(PI*2)
  g.lean=follow(g.lean,clamp(g.yawRate*g.v*.007,-.055,.055),7.3,dt)
  if(g.s>=finish){g.s=finish;g.finish=.001;g.v=0;g.steer=0;g.lean=0;g.accel=0;g.heading=0}
}

export function model(g){
  const q=road(g.s), yaw=q.yaw+g.heading
  const z=front(yaw,q.grade*cos(g.heading)-g.accel*.0027)
  const right=side(yaw), roof=cross(z,right)
  const x=norm(plus(right,roof,g.lean+g.bump*.027))
  const y=cross(z,x)
  const p=across(q,g.offset,.012+.004*cos(g.spin*1.7)+abs(g.bump)*.064)
  return {p,x,y,z,steer:g.steer,spin:g.spin,brake:g.brake,speed:abs(g.v),rpm:g.rpm}
}

function pose(eye,gaze,lens,driver=false,roll=0){
  const right=norm(plus(cross(up,gaze),up,roll)),above=cross(gaze,right)
  return {eye,right,above,gaze,lens,driver}
}
export function camera(g,car,aspect){
  const q=road(g.s), a=q.yaw+g.heading
  const portrait=1-smooth(.58,1.35,aspect)
  const lens=(fy,x=0,y=0)=>[fy/aspect,fy,x,y]
  // Start above the ravine, looking diagonally across the roadster.
  const tableau=lens(1.98-.67*portrait,0,-.21)
  const eye=[1.65,3.1,17.2]
  const opening=norm([-6.23,-2.38,10.8])
  if(!g.running)return pose(eye,opening,tableau)
  const shake=g.bump*sin(g.clock*47)*.057
  if(g.view===1&&!g.finish){
    const [x,y,z]=eyes
    const seat=plus(plus(plus(car.p,car.x,x),car.y,y+shake*.41),car.z,z)
    return pose(seat,front(a,q.grade-.093),lens(1.59-.37*portrait),true,-g.lean*.38)
  }
  const touch=g.mobile?1-smooth(0,1.5,g.finish):0
  const boom=6.75+portrait*.95+abs(g.v)*.048
  const height=2.81+.24*portrait+.015*abs(g.v)+touch*(.37+.48*portrait)
  const reveal=smooth(0,1.89,g.handoff)
  const outro=smooth(.0,6.3,g.finish)
  const lookback=g.view===2&&!g.finish
  const distance=lookback?6.32:boom+3.1*outro
  const trail=road(g.s+(lookback?distance:-distance))
  const angle=q.yaw+delta(q.yaw,trail.yaw)*(lookback?.48:.48-.24*touch)+g.heading*.51
  const heading=angle+(lookback?PI:0)-outro*1.47
  let position=plus(car.p,front(heading),-distance)
  position[1]=trail.p[1]+(lookback?1.52:height)+shake+outro*1.68
  const offset=lookback?.115:.182+portrait*.14+touch*(.05-.083*portrait)
  const look=road(g.s+min(13,6+abs(g.v)*.41))
  const bend=lookback?0:delta(q.yaw,look.yaw)*(.196+.048*touch)
  const grade=lookback?-q.grade:q.grade
  const field=lookback?1.75-.37*portrait:1.76-.52*portrait-.12*sat(abs(g.v)/21)
  const dir=front(heading+bend*(1-outro),grade-offset-.115*outro)
  if(reveal>=1||g.view!==0)return pose(position,dir,lens(field,0,-.03*portrait),false,-g.lean*.28+shake*.23)
  // The camera dives toward the lamps and swings clear of the parapet.
  const t=smooth(.08,.91,reveal), spin=PI*(1-t)
  const r=lerp(hypot(eye[0]-car.p[0],eye[2]-car.p[2]),distance,smooth(0,.66,reveal))
  const az=heading+spin+delta(heading+PI,atan2(car.p[0],car.p[2]))*(1-t)
  position=plus(car.p,front(az),-r)
  position[1]=lerp(eye[1],trail.p[1]+height,reveal)+sin(t*PI)*2.07+1.15*sin(reveal*PI)*(1-t)
  const pitch=atan2(car.p[1]+.75-position[1],r)+lerp(.047,.12,reveal)
  const axis=front(az,Math.tan(pitch))
  const startDir=norm(mix(opening,axis,smooth(0,.36,reveal)))
  return pose(position,norm(mix(startDir,dir,smooth(.75,1,reveal))),mix(tableau,lens(field,0,-.03*portrait),reveal))
}
