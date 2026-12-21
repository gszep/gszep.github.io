// A row is the broken husk and pale interior of one peppercorn. Positions
// are in table space (mm), so turning the mill cannot move a landed chip.
uniform highp sampler2D crumbs,drifts,meal,relief;
uniform mat3 toView;
uniform float lift,dt,drive;
uniform bool bite;
layout(location=0) out vec4 chip;
layout(location=1) out vec4 drift;

vec3 world(vec3 v){
  vec3 q=toView*v;
  return vec3(q.x,dot(q,floorUp),dot(q,floorFront));
}
float bed(vec2 xz){
  return textureLod(relief,xz/BED+.5,0.).r*BED_HEIGHT;
}
void main(){
  ivec2 cell=ivec2(gl_FragCoord.xy);
  vec2 key=gl_FragCoord.xy;
  chip=texelFetch(crumbs,cell,0);
  drift=texelFetch(drifts,cell,0);
  vec4 kernel=texelFetch(meal,ivec2(0),0);
  if(bite && kernel.x>=0. && cell.y==int(kernel.y)){
    float size=.17+.92*pow(random(key),2.2);
    chip=vec4(0,0,0,size*kernel.z/2.5);
    drift=vec4(0,0,0,-.128*pow(random(key+13.),1.6));
  }
  if(chip.w==0.)return;
  // Negative clock: in the teeth. 0..1: in flight. 1: add to the height
  // field this frame. 2: asleep for the remainder of the pour.
  if(drift.w>=1.){drift.w=2.;return;}
  float time=dt;
  if(drift.w<=0.){
    time+=drift.w;
    drift.w=time;
    if(time<=0.)return;
    float angle=(random(key+3.)-.5)*2.05+step(.5,random(key+7.))*3.141593;
    vec3 radial=vec3(cos(angle),0,sin(angle));
    vec3 local=radial*(8.4+random(key+8.)*1.5);
    local.y=3.25-72.;
    chip.xyz=world(local)+vec3(0,72.+lift,0);
    vec2 scatter=vec2(random(key+11.),random(key+17.))-.5;
    vec3 v=vec3(scatter.x,0,scatter.y)*(102.+428.*pow(random(key+1.),3.));
    v+=vec3(-radial.z,0,radial.x)*drive*62.-radial*46.;
    v.y=-24.-random(key+21.)*120.;
    drift.xyz=world(v);
  }else drift.w+=dt;

  // Light flakes flutter longer. Use short ballistic steps so a fast chip
  // still gets a bounce at low frame rates. Loose fragments skid downhill.
  float radius=chip.w;
  int steps=max(1,int(ceil(time*360.)));
  float h=time*(.47+.5*smoothstep(.14,.94,radius))/float(steps);
  for(int i=0;i<steps;i++){
    drift.y-=9806.65*h;
    chip.xyz+=drift.xyz*h;
    float floorY=radius*.48+bed(chip.xz);
    if(chip.y>floorY || drift.y>0.)continue;
    chip.y=floorY;
    vec2 e=vec2(.95,0);
    vec2 slope=vec2(bed(chip.xz-e)-bed(chip.xz+e),
                    bed(chip.xz-e.yx)-bed(chip.xz+e.yx))*.53;
    drift.xz=drift.xz*.59+clamp(slope,-1.,1.)*32.;
    drift.y=-drift.y*(.13+.23*random(key+31.));
    if((drift.y<31. && length(drift.xz)<36.) || drift.w>.67){
      drift=vec4(0,0,0,1);
      break;
    }
  }
}
