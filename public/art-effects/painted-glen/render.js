import {herdSize,stride,meadow,floorGL,program,clamp} from './common.js'
import {highland,collie} from './animals.js'
import {Valley} from './valley.js'

// World +Z goes up the glen. All views use the same right/up basis, so
// changing the lens never changes what a thumb direction means.
const cameraGL=`
uniform vec3 eye;
uniform vec4 lens; // cos, sin, tan half-width, tan half-height
uniform vec2 pan;
uniform float time;
vec4 project(vec3 p){
  vec3 q=p-eye;
  q.xz=mat2(pan.x,pan.y,-pan.y,pan.x)*q.xz;
  vec2 a=vec2(q.y*lens.x+q.z*lens.y,q.z*lens.x-q.y*lens.y);
  return vec4(q.x/lens.z,a.x/lens.w,a.y*1.0014-.1801,a.y);
}
`
const surfaceGL=`
in vec3 tint;
in float depth;
out vec4 painted;
vec3 veil(vec3 c){
  float fog = 1.-exp(-.00017*max(0.,depth-4.)*max(0.,depth-4.));
  return mix(c,vec3(.913,.728,.687),.78*fog);
}
// A fine, slightly imperfect linen tooth throughout, including the sky.
vec3 canvas(vec3 c){
  vec2 st=gl_FragCoord.xy;
  float n=fract(52.982*fract(dot(st,vec2(.06711,.005837))))-.5;
  float linen=sin(st.y*2.7+.19*sin(.05*st.x))*sin(st.x*2.99+.3*cos(.03*st.y));
  return c+vec3(.039*n+.012*linen);
}
`

const actorsGL=`
uniform highp sampler2D herd;
uniform vec4 dog;
uniform vec4 gait;
uniform int order[${herdSize}];
uniform bool isDog;
vec4 readActor(int i, int field){
  return texelFetch(herd,ivec2(field,i),0);
}
mat2 rot(float a){
  float c=cos(a),s=sin(a);
  return mat2(c,-s,s,c);
}
`

const animalVert = cameraGL+actorsGL+floorGL+`
layout(location=0)in vec3 position;
layout(location=1)in vec3 normal;
layout(location=2)in vec3 pigment;
layout(location=3)in vec4 brush;
out vec3 tint;
out vec2 fibre;
out float depth;
void main(){
  int id=order[gl_InstanceID];
  vec4 state=isDog?dog:readActor(id,0);
  vec4 motion=isDog?gait:readActor(id,1);
  vec4 memory=isDog?vec4(.0,gait.z,0.,0.):readActor(id,2);
  vec4 traits=isDog?vec4(0,0,0,.88):readActor(id,3);
  vec3 p=position, n=normal;
  int bone=int(brush.x);
  float t=brush.y, seed=brush.z, yaw=motion.x, phase=motion.y, air=motion.w;
  bool flying=air>=0.;
  float arc=flying?4.*air*(1.-air):0.;
  float pace=length(state.zw);
  float running=smoothstep(.04,2.7,pace);
  float live=time*2.5+traits.y*82.;
  float breath=sin(live)*.012;
  float coat=traits.z;
  float bounce=(.03-.039*cos(phase*2.))*running*(1.-arc);
  float jump=arc*(isDog?.992:1.088);
  float bodyY=isDog?.59:1.14;
  float grade=meadow(state.xy);
  vec2 heading=vec2(sin(yaw),cos(yaw));
  float incline=meadow(state.xy+.5*heading)-meadow(state.xy-.5*heading);
  float pitch=incline+(flying?.315*sin(6.28318*air):0.)+running*.028*cos(phase);
  if(bone>=3){
    bool back=bone>=5;
    float side=(bone==3||bone==5)?1.:-1.;
    float offset=back?3.1416:0.;
    if(isDog)offset=mix(offset,2.28,running);
    float angle=phase+offset+(isDog&&running>.65?.91:3.1416)*step(side,0.);
    float lift=running*max(0.,sin(angle));
    float reach=-cos(angle)*running*(isDog?.72:.493);
    float hip=isDog?.59:.938;
    float knee=isDog?.286:.458;
    float pivot=isDog?(back?-.42:.394):(back?-.916:.508);
    float flex=(isDog?.62:.5)*lift;
    if(flying) {
      float extension=sin(air*3.14159);
      reach=extension*(back?-.93:.76)*cos(air*2.2-.64);
      flex=(back?.94:1.45)*extension;
    }
    float leg=1.-smoothstep(hip-.14,hip+.12,p.y);
    p.yz-=vec2(0.,pivot);
    if(p.y<knee){
      p.yz=rot(-flex)*(p.yz-vec2(knee,0.))+vec2(knee,0.);
    }
    p.yz=rot(reach*leg)*(p.yz-vec2(hip,0.))+vec2(hip,pivot);
    p.y+=leg*(lift*.067-bounce*.91+arc*.133);
  } else if(bone==1 || bone==7){
    if(bone==7){
      float shut=smoothstep(.0,.07,abs(mod(time+traits.y*7.,4.73)-3.84));
      p.y=mix(1.657,p.y,.12+.88*shut);
    }
    float lower=isDog?0.:traits.x*(.958+.038*sin(live*.693));
    float nod=lower*.883+.027*sin(live*.74)+.061*running*sin(phase)+arc*.156;
    vec3 pivot=isDog?vec3(0,.89,.43):vec3(0,1.468,.463);
    p-=pivot;
    p.yz=rot(-nod)*p.yz;
    p.xz=rot(.068*sin(live*.58)+memory.x*.4)*p.xz;
    p.xy=rot(.033*sin(live*.7)-memory.x*.3)*p.xy;
    p+=pivot;
    p.y+=breath*1.65-lower*.123+memory.y*.28;
    n.yz=rot(-nod)*n.yz;
  }else if(bone==2){
    float wag=sin(time*(isDog?8.6:2.4)+traits.y*9.);
    if(isDog){
      p.z+=.518;
      p.xz=rot(.665*wag)*p.xz;
      p.y+=sin(time*5.4)*.086*(-p.z)-arc*.23;
      p.z-=.518;
    }else p.x+=.325*wag*smoothstep(.0,1.4,1.73-p.y);
  }else{
    p.x*=1.+breath;
    p.y+=breath*.59;
  }
  // The same gust bends neighbouring locks together. Variation is along
  // lock, never between left and right edges; roots remain attached.
  if(seed>0.){
    float softness=t*t*(isDog?.47:1.);
    float wind=sin(time*2.08-state.x*.37-state.y*.23+position.y*.41);
    float ripple=sin(time*(3.28+seed*.94)+seed*28.+position.y*2.3);
    float drift=.056*wind+.027*ripple;
    p.x+=softness*(.031+drift*cos(yaw)-memory.x*.25+arc*.048*wind);
    p.z+=softness*(drift*sin(yaw)-.032*pace-.066*arc+.025*ripple);
    p.y+=softness*(.018*ripple+.021*running*sin(phase+seed*3.)+.41*memory.y+.087*arc);
  }
  p.yz=rot(pitch)*(p.yz-vec2(bodyY,0.))+vec2(bodyY,0.);
  p.xy=rot(memory.x*.129)*(p.xy-vec2(0.,bodyY))+vec2(0.,bodyY);
  p.xz=rot(yaw)*p.xz;
  n.xz=rot(yaw)*n.xz;
  p*=traits.w;
  p+=vec3(state.x,grade+jump+bounce+.23*memory.y,state.y);
  gl_Position=project(p);
  depth=gl_Position.w;
  vec3 c=pigment;
  if(!isDog && seed>0.){
    // Some copper, heather, sea-glass and strawberry families in the mob.
    float l=dot(c,vec3(.3,.52,.18));
    if(coat>.79)c=mix(c,vec3(l*1.39,l*.8,l*.59),.57);
    else if(coat>.59)c=mix(c,c.brg,.36);
    else if(coat>.41)c=mix(c,vec3(.74,1.13,1.18)*l,.49);
    else if(coat>.19)c=mix(c,vec3(1.37,.89,1.05)*l,.37);
  }
  float sunlight=dot(n,vec3(-.52,.81,-.25));
  float shade=.847+.175*sunlight+.094*smoothstep(.23,.35,sunlight);
  float edge=pow(max(0.,1.-abs(dot(n,normalize(eye-p)))),3.);
  c*=mix(.65,1.,smoothstep(-.04,.76,p.y-grade-jump))*shade;
  c+=vec3(.101,.066,.035)*edge*max(.0,sunlight)+vec3(.024,.011,.048)*max(0.,-sunlight);
  tint=c;
  fibre=vec2(brush.w,seed);
}`
const animalFrag=surfaceGL+`
in vec2 fibre;
void main(){
  float u=fibre.x;
  float bristle=.019*sin(u*24.+fibre.y*12.)+.08*smoothstep(.44,.76,u)-.158*smoothstep(.69,1.,-u);
  vec3 c=tint*(1.+bristle*step(.0001,fibre.y));
  painted=vec4(canvas(veil(c)),1.);
}`

const shadowVert=cameraGL+actorsGL+floorGL+`
out vec2 st;
out float opacity;
void main(){
  int id=gl_InstanceID/5, hoof=gl_InstanceID%5;
  bool pup=id==${herdSize};
  vec4 a=pup?dog:readActor(id,0);
  vec4 b=pup?gait:readActor(id,1);
  float arc=b.w>=0.?b.w*(1.-b.w)*4.:0.;
  st=vec2((gl_VertexID&1)==0?-1.:1.,gl_VertexID>=2?1.:-1.);
  opacity=(pup?.69:.67)-.24*arc;
  vec2 local=st*(pup?vec2(.68,1.19):vec2(1.22,1.89));
  if(hoof>0){
    vec2 foot=vec2(hoof%2==1?-1.:1.,hoof>=3?-1.:1.);
    float size=pup?.88:readActor(id,3).w;
    local=(foot*(pup?vec2(.144,.414):vec2(.399,.712))+(pup?vec2(0.):vec2(0.,-.199)))*size;
    local+=st*(pup?vec2(.206,.245):vec2(.311,.417));
    opacity*=1.-arc;
  }
  vec2 xz=rot(b.x)*local+a.xy;
  if(hoof==0)xz+=vec2(.17+.34*arc,.064);
  gl_Position=project(vec3(xz.x,meadow(xz)+.039,xz.y));
}`
const shadowFrag=`
in vec2 st;
in float opacity;
out vec4 color;
void main(){
  color=vec4(.12,.088,.192,opacity*(1.-smoothstep(.08,1.,dot(st,st))));
}`
function upload(gl,m) {
  const vao=gl.createVertexArray()
  gl.bindVertexArray(vao)
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(m.data),gl.STATIC_DRAW)
  for(let i=0;i<4;i++) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,i===3?4:3,gl.FLOAT,false,13*4,i*12)
  }
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer())
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(m.index),gl.STATIC_DRAW)
  return {vao,count:m.index.length}
}

export function project(camera,x,y,z) {
  const d=(z-camera.z)*camera.right+(x-camera.x)*camera.side,h=y-camera.y
  const w=d*camera.c-h*camera.s
  return {x:((x-camera.x)*camera.right-(z-camera.z)*camera.side)/(camera.tx*w),y:(h*camera.c+d*camera.s)/(w*camera.ty),w}
}

export class Renderer {
  constructor(gl) {
    this.gl=gl
    this.actor=program(gl,animalVert,animalFrag)
    this.shadow=program(gl,shadowVert,shadowFrag)
    this.cows=[0,1,2].map(i=>upload(gl,highland(i)))
    this.collie=upload(gl,collie())
    this.world=new Valley(gl,cameraGL,surfaceGL)
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    gl.enable(gl.DEPTH_TEST)
    this.ids=[[],[],[]]
  }
  paint(cam,dog,herd,time,economy) {
    const {gl}=this
    const use=p=>{
      gl.useProgram(p)
      gl.uniform3f(p.u.eye,cam.x,cam.y,cam.z)
      gl.uniform4f(p.u.lens,cam.c,cam.s,cam.tx,cam.ty)
      gl.uniform2f(p.u.pan,cam.right,cam.side)
      if(p.u.time)gl.uniform1f(p.u.time,time)
      if(p.u.dog) {
        gl.uniform4f(p.u.dog,dog.x,dog.z,dog.vx,dog.vz)
        gl.uniform4f(p.u.gait,dog.yaw,dog.phase,dog.lag,dog.air)
      }
    }
    gl.viewport(0,0,gl.canvas.width,gl.canvas.height)
    gl.clear(gl.DEPTH_BUFFER_BIT)
    this.world.backdrop(use,cam)
    gl.enable(gl.BLEND)
    gl.depthMask(false)
    use(this.shadow)
    gl.bindVertexArray(null)
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,(herdSize+1)*5)
    gl.depthMask(true)
    gl.disable(gl.BLEND)
    this.world.details(use,cam,economy)
    const actor=this.actor
    use(actor)
    gl.uniform1i(actor.u.isDog,1)
    gl.bindVertexArray(this.collie.vao)
    gl.drawElements(gl.TRIANGLES,this.collie.count,gl.UNSIGNED_SHORT,0)
    gl.uniform1i(actor.u.isDog,0)
    const data=herd.data
    this.ids.forEach(a=>a.length=0)
    // Use a generous guard band for positions from the asynchronous copy.
    // Missing a telemetry tick cannot freeze the visible herd.
    for(let i=0;i<herdSize;i++){
      const x=data[i*stride],z=data[i*stride+1]
      const p=project(cam,x,meadow(x,z)+1.28,z)
      const margin=4+herd.age*.18
      if(p.w < -margin || Math.abs(p.x*p.w*cam.tx)>p.w*cam.tx+margin ||
        Math.abs(p.y*p.w) > p.w+margin/cam.ty) continue
      const distance=Math.hypot(x-cam.x,z-cam.z,cam.y-1.42)
      const lod=distance<(economy?5.95:7.4)?2:distance<(economy?10:17)?1:0
      this.ids[lod].push(i)
    }
    for(let lod=2;lod>=0;lod--){
      const ids=this.ids[lod]
      if(!ids.length)continue
      const m=this.cows[lod]
      gl.uniform1iv(actor.u['order[0]'],ids)
      gl.bindVertexArray(m.vao)
      gl.drawElementsInstanced(gl.TRIANGLES,m.count,gl.UNSIGNED_SHORT,0,ids.length)
    }
    gl.bindVertexArray(null)
  }
}
