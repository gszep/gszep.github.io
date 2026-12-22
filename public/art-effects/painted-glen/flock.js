import {clamp, decay, turn, program, texture, gates, walls, stride, herdSize, step, random, TAU} from './common.js'

// Five RGBA texels per animal. The output of a transform-feedback invocation
// becomes the next tick's immutable neighbour table, without a trip over the bus.
export function initialHerd() {
  const rand = random(9416)
  const out = []
  function cow(x, z, yaw, scale, hue, graze) {
    out.push(x, z, 0, 0, yaw, 0, 0, -1, 0, 0, 0, 0, graze, rand(), hue, scale, 0, 0, 0, 0)
  }
  cow(-.19, -.3, 3.05, 1.05, .01, 0)
  for (let i = 1; i < herdSize; i++) {
    const row = Math.floor((i-1)/11), col = (i-1)%11 - 5
    const x = col * 2.13 + (rand()-.5)*.75 + 1.1*Math.sin(row*1.5)
    const z = row * 2.6 + 1.36 + (rand()-.5)*1.16 + (row === 0 && Math.abs(col) <= 1 ? 1.1 : 0)
    cow(x,z, i===7 ? 3.83 : (row>2 ? (rand()-.5)*1.7 : rand()*TAU),
      .81 + .19*rand(), rand(), row!==0 && rand() < .65 ? 1 : 0)
  }
  return new Float32Array(out)
}

const kernel = `
uniform highp sampler2D herd;
uniform vec4 dog;
uniform float clock;
const float dt = ${step};
const int N = ${herdSize};
const float edge = ${walls.right.toFixed(1)};
const float bottom = ${walls.foot.toFixed(1)};
const float top = ${walls.top.toFixed(1)};
const vec3 rails[2] = vec3[2](${gates.map(g=>`vec3(${g.join(',')})`).join(',')});
const float runup=1.9;
const float flight=3.95;
out vec4 state;
out vec4 motion;
out vec4 follow;
out vec4 traits;
out vec4 extra;
vec2 unit(vec2 v){return v*inversesqrt(max(dot(v,v),.00001));}
vec2 limit(vec2 v, float l){return v*min(1.,l*inversesqrt(max(dot(v,v),.00001)));}
vec2 nose(float a){return vec2(sin(a),cos(a));}
float radius(vec2 fwd,vec2 axis,float size){
  float d=dot(fwd,axis);
  return (.72+.51*d*d)*size;
}
vec4 row(int field, int i){return texelFetch(herd,ivec2(field,i),0);}

void main() {
  int id=gl_VertexID;
  state=row(0,id);
  motion=row(1,id);
  follow=row(2,id);
  traits=row(3,id);
  extra=row(4,id);
  vec2 p=state.xy, v=state.zw;
  float yaw=motion.x, phase=motion.y, alarm=motion.z, air=motion.w;
  float seed=traits.y, size=traits.w;
  int stage=int(follow.w+.5);
  bool safe=stage==2;
  vec3 rail=rails[min(1,stage)];
  float floorZ=stage==0?bottom:rails[stage-1].x;
  float maxZ=safe?top:rail.x;
  float toFence=maxZ-p.y;
  vec2 f=nose(yaw);
  float personality=.5+.5*sin(float(id)*117.13);
  bool leader=personality>.8;
  vec2 fromDog=p-dog.xy;
  float distanceDog=length(fromDog);
  vec2 escape=unit(fromDog);
  float aft=dot(escape,f);
  float approach=dot(escape,dog.zw);
  float range=11.1+2.3*seed+.38*approach-.41*aft+.71*alarm;
  float direct=safe?0.:1.-smoothstep(2.,range,distanceDog);
  vec2 repel=vec2(0), correct=vec2(0), avoid=vec2(0), flock=vec2(0), align=vec2(0);
  float weight=0., sense=0., threat=0., groupDrive=0.;
  float lateral=clamp(v.x*.24,-.55,.55);
  vec2 touchdown=vec2(p.x+lateral,maxZ+flight-runup);
  bool open=true;
  // Pair distances use oriented body supports; anticipate the closest
  // approach of relative velocities, not just current overlaps.
  for(int j=0;j<N;j++) {
    if(j==id)continue;
    vec4 other=row(0,j);
    vec2 delta=other.xy-p;
    float d2=dot(delta,delta);
    if(d2>225.)continue;
    vec4 m=row(1,j);
    float d=sqrt(max(.0001,d2));
    vec2 axis=delta/d;
    if(d<5.8) {
      vec2 g=nose(m.x);
      float sz=row(3,j).w;
      float gap=d-radius(f,axis,size)-radius(g,axis,sz);
      correct-=axis*max(-gap,0.)*.45;
      repel-=axis*max(.5-gap,0.)*1.52;
      vec2 relative=other.zw-v;
      float eta=clamp(-dot(delta,relative)/max(dot(relative,relative),.05),0.,.64);
      vec2 risk=delta+relative*eta;
      float collision=1.-smoothstep(1.2,2.32,length(risk));
      avoid-=(unit(risk)+axis*.45)*collision*eta*1.35;
    }
    if(!safe && toFence<2.6) {
      // Reserve a landing lane for the duration of the leap, including
      // neighbours already airborne and a pair attempting the same lane.
      vec2 future=other.xy+other.zw*.82;
      if(m.w>=0.) future=row(4,j).xy;
      if(other.y>p.y+1. && distance(future,touchdown)<1.97)open=false;
      if(abs(delta.y)<.36 && abs(delta.x)<1.49 && j<id)open=false;
    }
    if(d>10.5)continue;
    float ahead=dot(f,axis);
    float w=(1.-d/10.5)*(.83+.17*ahead);
    float drive=m.z*(1.-.044*d);
    threat=max(threat,drive);
    groupDrive+=w*m.z;
    sense+=w;
    if(row(2,j).w!=float(stage))continue;
    float influence=w*(1.+.45*step(.8,.5+.5*sin(float(j)*117.13)));
    align+=other.zw*influence;
    flock+=delta*w;
    weight+=influence;
  }
  flock/=max(.8,weight);
  align/=max(.8,weight);
  groupDrive/=max(.8,sense);
  // A dog can excite a wave through the group but the wave dissipates.
  float excitement=max(direct,.60*threat+.18*groupDrive);
  alarm=mix(alarm,excitement,excitement>alarm?.21:.089);
  if(safe)alarm=0.;
  float activeDrive=smoothstep(.07,.51,alarm);
  float graze=1.-smoothstep(.04,.17,alarm);
  float beat=clock*(.44+.23*seed)+seed*91.;
  float chew=smoothstep(-.6,.36,sin(beat));
  vec2 meander=nose(seed*31.+sin(beat*.65)*2.1);
  vec2 desire=meander*(.21+.63*(1.-chew))*graze;
  desire+=limit(flock,.8+activeDrive)*(.36+.47*activeDrive);
  desire+=align*(leader?.38:.64)*(.56+.44*activeDrive);
  float running=3.64+seed*1.12;
  if(!safe) {
    // Familiar openings are a choice when *driven*, not a permanent
    // waypoint. Steering from the front can stop or reverse a group.
    float flank=p.x-rail.y;
    float nearGate=1.-smoothstep(2.,13.,toFence);
    float outside=smoothstep(rail.z-4.5,rail.z-.65,abs(flank));
    float entry=outside*nearGate;
    vec2 lane=unit(vec2(-sign(flank)*outside*1.8-flank*.037,1.-.8*entry));
    desire+=lane*(leader?2.98:1.94)*activeDrive;
    desire+=escape*direct*(4.95+max(0.,approach)*.28);
    desire+=f*direct*clamp(aft*1.7,-1.,1.)*1.12;
    if(distanceDog<1.72)correct+=escape*max(0.,1.5-distanceDog)*.4;
    // Slide along solid rails, then straighten on the run-up.
    if(toFence<5.5 && abs(flank)>rail.z-1.6){
      desire.x-=sign(flank)*(1.-smoothstep(1.9,5.5,toFence))*(2.7+activeDrive*2.);
      desire.y=min(desire.y,(toFence-runup)*.9);
    }
    if(toFence<5. && abs(flank)<rail.z-1.1 && fromDog.y>-.74){
      float commit=(1.-smoothstep(2.,5.,toFence))*smoothstep(.07,.28,alarm);
      desire.x*=1.-.83*commit;
      desire.y+=commit*2.28;
    }
  } else {
    // Move off the landing strip and spread over the sheltered pasture.
    float clearWay=1.-smoothstep(3.,9.,p.y-floorZ);
    desire+=vec2((seed-.5)*3.6,4.2)*clearWay;
    desire+=meander*.44;
    desire-=flock*.41;
    graze*=1.-clearWay;
  }
  desire+=limit(avoid,1.8)+limit(repel,2.68);
  float bank=1.-smoothstep(1.,5.,edge-abs(p.x));
  desire.x-=sign(p.x)*bank*5.;
  desire.y+=4.*(1.-smoothstep(1.,4.,p.y-floorZ));
  if(safe)desire.y-=4.*(1.-smoothstep(1.,5.,toFence));
  vec2 oldV=v;
  float spin=0.;
  float oldAir=air;
  if(air<0.) {
    float urge=length(desire);
    float angle=atan(desire.x,desire.y+.00001)-yaw;
    float turn=atan(sin(angle),cos(angle));
    float rate=2.65+1.03*seed-.28*length(v);
    spin=clamp(turn*min(5.,urge*4.),-rate,rate);
    yaw+=spin*dt;
    f=nose(yaw);
    float speed=min(urge,running+.96*direct)*max(.06,dot(f,unit(desire)));
    v=mix(v,f*speed,dt*(dot(v,desire)<0.?6.3:3.6));
    vec2 next=p+v*dt+limit(correct,.15);
    next.x=clamp(next.x,1.15-edge,edge-1.15);
    next.y=max(next.y,floorZ+1.22);
    if(!safe && next.y>=rail.x-runup){
      next.y=rail.x-runup;
      if(open && abs(next.x+lateral-rail.y)<rail.z-1.12 && alarm>.075 && desire.y>.64 && v.y>.75 && f.y>.68){
        air=0.;
        extra.xy=vec2(next.x+lateral,rail.x+flight-runup);
        extra.z=.91-seed*.12;
        v=(extra.xy-next)/extra.z;
        yaw=atan(v.x,v.y);
      }else v.y=min(v.y,.77);
    }
    if(safe)next.y=min(next.y,top-1.24);
    p=next;
  } else {
    air+=dt/extra.z;
    p=extra.xy-v*max(0.,1.-air)*extra.z;
    if(air>=1.){
      air=-1.;
      stage++;
    }
  }
  // Damped secondary movement for turn drag and landing compression.
  follow.x=mix(follow.x,spin*.15+(v.x-oldV.x)*.16,.17);
  float kick=air>=0. && oldAir<0.?-2.6:(oldAir>=0. && air<0.?-3.6:0.);
  follow.z+=(-83.*follow.y-9.6*follow.z)*dt+kick;
  follow.y+=follow.z*dt;
  follow.w=float(stage);
  traits.x=mix(traits.x,graze*chew,dt*2.5);
  phase=mod(phase+length(v)*dt*2.76,6.2831853);
  state=vec4(p,v);
  motion=vec4(mod(yaw,6.2831853),phase,alarm,air);
  extra.w=length(align);
  gl_Position=vec4(0);
}`

// A second Jacobi pass sees *everyone's* proposed position. This is
// especially important when a row is squeezed between the dog and a
// landing reservation. Airborne cows own their trajectory until touchdown.
const contacts=`
uniform highp sampler2D herd;
uniform vec2 handler;
out vec4 state;
out vec4 motion;
out vec4 follow;
out vec4 traits;
out vec4 extra;
vec4 row(int k,int i){return texelFetch(herd,ivec2(k,i),0);}
float extent(float yaw,vec2 axis,float size){
  float d=dot(vec2(sin(yaw),cos(yaw)),axis);
  return (.747+.416*d*d)*size;
}
void main(){
  int i=gl_VertexID;
  state=row(0,i);motion=row(1,i);follow=row(2,i);traits=row(3,i);extra=row(4,i);
  if(motion.w<0.) {
    vec2 offset=state.xy-handler;
    float r=max(length(offset),.001);
    vec2 correction=offset/r*max(0.,extent(motion.x,offset/r,traits.w)+.416-r)*.91;
    for(int j=0;j<${herdSize};j++){
      if(j==i)continue;
      vec2 delta=state.xy-row(0,j).xy;
      float dd=dot(delta,delta);
      if(dd>5.8)continue;
      float d=sqrt(max(.000001,dd));
      vec2 axis=delta/d;
      vec4 m=row(1,j);
      float depth=extent(motion.x,axis,traits.w)+extent(m.x,axis,row(3,j).w)-d;
      float amount=max(0.,depth)*(.38+.41*smoothstep(.09,.53,depth));
      correction+=axis*amount;
    }
    int n=int(follow.w+.5);
    float lo=n==0?${walls.foot}.0:(n==1?${gates[0][0]}.0:${gates[1][0]}.0);
    float hi=n==0?${gates[0][0]}.0-1.90:(n==1?${gates[1][0]}.0-1.90:${walls.top}.0-1.24);
    vec2 dp=correction*min(1.,.224/max(.00001,length(correction)));
    state.xy=clamp(state.xy+dp,vec2(1.15-${walls.right}.0,lo+1.22),vec2(${walls.right}.0-1.15,hi));
    float braking=min(0.,dot(dp,state.zw));
    state.zw+=dp*(2.34-2.6*braking);
  }
  gl_Position=vec4(0);
}`

export class Herd {
  constructor(gl) {
    this.gl=gl
    const compile=source=>program(gl,source,'out vec4 unused;void main(){unused=vec4(0);}',
      ['state','motion','follow','traits','extra'])
    this.prog=compile(kernel)
    this.contacts=compile(contacts)
    this.map=texture(gl,0)
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,stride/4,herdSize)
    this.buffer=gl.createBuffer()
    this.staging=gl.createBuffer()
    this.vao=gl.createVertexArray()
    for (const buffer of [this.buffer,this.staging]) {
      gl.bindBuffer(gl.COPY_WRITE_BUFFER,buffer)
      gl.bufferData(gl.COPY_WRITE_BUFFER,herdSize*stride*4,gl.DYNAMIC_COPY)
    }
    gl.bindBuffer(gl.COPY_WRITE_BUFFER,null)
    this.reset()
  }
  reset() {
    const gl=this.gl
    this.data=initialHerd()
    gl.activeTexture(gl.TEXTURE0)
    gl.bindTexture(gl.TEXTURE_2D,this.map)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,stride/4,herdSize,gl.RGBA,gl.FLOAT,this.data)
    this.ticks=0
    if (this.sync) gl.deleteSync(this.sync)
    this.sync=null
    this.age=0
  }
  simulate(dog) {
    const {gl,prog}=this
    gl.useProgram(prog)
    gl.uniform4f(prog.u.dog,dog.x,dog.z,dog.vx,dog.vz)
    gl.uniform1f(prog.u.clock,++this.ticks*step)
    gl.bindVertexArray(this.vao)
    gl.enable(gl.RASTERIZER_DISCARD)
    this.dispatch()
    gl.useProgram(this.contacts)
    gl.uniform2f(this.contacts.u.handler,dog.x,dog.z)
    this.dispatch()
    gl.disable(gl.RASTERIZER_DISCARD)
    this.age++
  }
  dispatch() {
    const {gl}=this
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,this.buffer)
    gl.beginTransformFeedback(gl.POINTS)
    gl.drawArrays(gl.POINTS,0,herdSize)
    gl.endTransformFeedback()
    gl.bindBufferBase(gl.TRANSFORM_FEEDBACK_BUFFER,0,null)
    gl.activeTexture(gl.TEXTURE0)
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,this.buffer)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,stride/4,herdSize,gl.RGBA,gl.FLOAT,0)
    gl.bindBuffer(gl.PIXEL_UNPACK_BUFFER,null)
  }
  // Delayed telemetry only. No steering or physics depend on CPU snapshots.
  observe() {
    const gl=this.gl
    if(this.sync) {
      if(gl.clientWaitSync(this.sync,0,0)===gl.TIMEOUT_EXPIRED)return false
      gl.deleteSync(this.sync)
      this.sync=null
      gl.bindBuffer(gl.COPY_READ_BUFFER,this.staging)
      gl.getBufferSubData(gl.COPY_READ_BUFFER,0,this.data)
      gl.bindBuffer(gl.COPY_READ_BUFFER,null)
      return true
    }
    if(this.age>=5) {
      gl.bindBuffer(gl.COPY_READ_BUFFER,this.buffer)
      gl.bindBuffer(gl.COPY_WRITE_BUFFER,this.staging)
      gl.copyBufferSubData(gl.COPY_READ_BUFFER,gl.COPY_WRITE_BUFFER,0,0,this.data.byteLength)
      gl.bindBuffer(gl.COPY_READ_BUFFER,null)
      gl.bindBuffer(gl.COPY_WRITE_BUFFER,null)
      this.sync=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0)
      this.age=0
    }
    return false
  }
}

// The player and camera stay local to the input loop; only four floats cross
// into the herd shader. Once launched, the dog commits to a clear landing.
export function newDog() {
  return {x:.962,z:-2.527,yaw:-1.058,vx:0,vz:0,air:-1,lag:0,phase:0,leaps:0}
}
export function steer(d,axisX,axisZ,dt) {
  if(d.air>=0) {
    const t=Math.min(1,d.air+dt/.56)
    d.x=d.launchX+d.vx*t*.56
    d.z=d.launchZ+d.vz*t*.56
    d.air=t===1?-1:t
    if(t===1) d.lag=-.13
  } else {
    const thrust=Math.hypot(axisX,axisZ)
    const speed=6.6
    const norm=speed/Math.max(1,thrust)
    d.vx=decay(d.vx,axisX*norm,thrust?15:19,dt)
    d.vz=decay(d.vz,axisZ*norm,thrust?15:19,dt)
    if(thrust>.06) d.yaw=(d.yaw+turn(d.yaw,Math.atan2(axisX,axisZ))*(1-Math.exp(-dt*16)))%TAU
    d.lag=decay(d.lag,0,13,dt)
    d.x=clamp(d.x+d.vx*dt,walls.left+.7,walls.right-.7)
    let z=clamp(d.z+d.vz*dt,walls.foot+.82,walls.top-.82)
    for (const [rail,mid,span] of gates) {
      const dir=Math.sign(rail-d.z)
      if((rail-z)*dir>=1.5) continue
      z=rail-1.5*dir
      if(d.vz*dir>.45 && Math.abs(d.x-mid)<span-.63) {
        d.vz=dir*3.1/.56
        d.vx=clamp(d.vx*.52,(mid-span+.63-d.x)/.56,(mid+span-.63-d.x)/.56)
        d.yaw=Math.atan2(d.vx,d.vz)
        d.launchX=d.x
        d.launchZ=z
        d.air=0
        d.leaps++
      }
    }
    d.z=z
  }
  d.phase=(d.phase+Math.hypot(d.vx,d.vz)*dt*3.83)%TAU
}
