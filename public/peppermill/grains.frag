// Ping-pong discrete element solver. Units: mm, fixed simulation ticks.
uniform highp sampler2D positions, velocities, rotation, meal;
uniform vec3 force, kick;
uniform bool first,bite;
uniform float drive;
layout(location=0) out vec4 nextP;
layout(location=1) out vec4 nextV;
layout(location=2) out vec4 nextR;

void wall(inout vec3 p, inout vec3 v, vec3 incoming, vec3 n, float depth, inout float peak){
  if(depth<=0.)return;
  p+=n*depth;
  float vn=min(dot(v,n),0.);
  // The support impulse under the pile is not an audible impact.
  float speed=max(0.,-dot(incoming,n));
  peak=max(peak,speed);
  vec3 slide=v-vn*n;
  float friction=min(.19,-.32*vn/(length(slide)+.0001));
  v-=n*vn*(1.+.36*smoothstep(.09,.4,speed))+slide*friction;
}

void main(){
  ivec2 cell=ivec2(gl_FragCoord.xy);
  vec4 state=texelFetch(positions,cell,0);
  if(state.w==0. || (bite && first && int(texelFetch(meal,ivec2(0),0).x)==cell.y*COLS+cell.x)){
    nextP=vec4(0,-256,0,0);nextV=vec4(0);nextR=vec4(0);
    return;
  }
  vec4 motion=texelFetch(velocities,cell,0);
  vec4 orient=texelFetch(rotation,cell,0);
  vec3 p=state.xyz, v=motion.xyz;
  float rad=state.w;
  float glass=first?0.:orient.w, dry=first?0.:motion.w;
  vec3 correction=vec3(0), impulse=vec3(0), spin=vec3(0);
  // All pairs fit in a 7.5 KiB position texture. Each invocation owns one
  // grain; both sides of a contact see the same pre-impact velocity.
  for(int j=0;j<ROWS;j++)for(int i=0;i<COLS;i++){
    ivec2 other=ivec2(i,j);
    vec4 b=texelFetch(positions,other,0);
    vec3 diff=p-b.xyz;
    // The dry, ridged skins touch just outside their mean visible radius.
    float d2=dot(diff,diff), margin=rad+b.w+.25;
    if(d2>=margin*margin || d2<.000001)continue;
    float inv=inversesqrt(d2), overlap=margin-d2*inv;
    vec3 n=diff*inv;
    vec3 rel=v-texelFetch(velocities,other,0).xyz;
    float normal=dot(rel,n);
    vec3 shear=rel-normal*n;
    float weight=(b.w*b.w*b.w)/(rad*rad*rad+b.w*b.w*b.w);
    float pressure=max(0.,.55*overlap-.17*normal);
    vec3 friction=shear*min(.11,.34*pressure/(length(shear)+.0001));
    correction+=weight*.045*overlap*n;
    impulse+=weight*(n*pressure-friction);
    spin+=cross(n,friction);
    // Excite only a newly closing contact, not compression deep in a pile.
    if(overlap<=-normal+.03)dry=max(dry,-normal);
  }
  // The rotating burr tugs the next kernels inwards and around the spindle.
  if(drive!=0. && p.y<BOTTOM+9.){
    float contact=1.-smoothstep(BOTTOM+rad,BOTTOM+9.,p.y);
    vec2 side=normalize(p.xz);
    v.xz+=contact*(.014*drive*vec2(-side.y,side.x)-.01*abs(drive)*side);
    spin.y+=contact*.035*drive;
  }
  vec3 incoming=v+kick;
  v=v*.991+force+impulse+kick;
  v*=min(1.,1.5/(length(v)+.00001));
  p+=v+correction;
  wall(p,v,incoming,vec3(0,1,0),BOTTOM+rad-p.y,glass);
  wall(p,v,incoming,vec3(0,-1,0),p.y+rad-TOP,glass);
  float rr=length(p.xz);
  vec3 side=rr>.0001?vec3(p.x,0,p.z)/rr:vec3(1,0,0);
  // The same signed distance field bends light and constrains the grains.
  // Its axial slope steers particles around the shoulder and into the neck.
  vec2 ry=vec2(rr,p.y);
  float gap=wallDistance(ry);
  if(gap<rad){
    vec2 e=vec2(.1,0.);
    vec2 slope=vec2(wallDistance(ry+e.xy)-wallDistance(ry-e.xy),
                    wallDistance(ry+e.yx)-wallDistance(ry-e.yx));
    if(dot(slope,slope)>.000001){
      slope=normalize(slope);
      wall(p,v,incoming,side*slope.x+vec3(0,slope.y,0),rad-gap,glass);
    }
  }
  float metal=0.;
  wall(p,v,incoming,side,SHAFT+rad-rr,metal);
  // Retain contact peaks across the substeps of a frame, never across frames.
  nextP=vec4(p,rad);
  nextV=vec4(v,dry);
  nextR=vec4(mod(orient.xyz+(spin+cross(vec3(0,1,0),v)*.35)/rad,6.2831853),max(glass,.4*metal));
}
