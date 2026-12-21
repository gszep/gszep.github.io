uniform highp sampler2D mill, entrance, ray, glints;
uniform highp sampler2D volume, positions, rotation;
uniform sampler2D skin;
uniform mat3 toView;
in vec2 uv;
out vec4 colour;

vec2 voxel(vec3 p){
  ivec3 v=ivec3(floor(p+ORIGIN));
  if(any(lessThan(v,ivec3(0))) || any(greaterThanEqual(v,ivec3(SLICE,48))))return vec2(-1.,3.);
  return texelFetch(volume,v.xy+ivec2(v.z%8,v.z/8)*SLICE,0).rg;
}
ivec2 address(int id){return ivec2(id%COLS,id/COLS);}

// The voxel field skips empty space and proposes candidates only. Solve
// intersections on the refracted ray rather than drawing flat billboards.
int firstSeed(vec3 p,vec3 d,inout float end){
  float t=0.;
  int closest=-1;
  for(int i=0;i<96;i++){
    if(t>=end)break;
    vec2 cell=voxel(p+t*d);
    if(cell.x>=0. && cell.y<1.5){
      int id=int(cell.x);
      vec4 seed=texelFetch(positions,address(id),0);
      vec3 off=p-seed.xyz;
      float b=dot(d,off);
      float det=b*b-dot(off,off)+seed.w*seed.w;
      if(det>0.){
        // A wrinkled, slightly out-of-round hull inside the contact shell.
        vec3 pole=normalize(fract(vec3(1.79,3.36,7.11)*seed.w)-.5);
        vec3 n=(off-d*(b+sqrt(det)))/seed.w;
        float dent=.052*sq(dot(pole,n))+.034*sq(sin(dot(n,pole.zxy)*8.));
        det-=seed.w*seed.w*dent*2.;
        if(det>0.){
          float h=-b-sqrt(det);
          if(h>-.1 && h<end){end=h;closest=id;}
        }
      }
    }
    t+=max(.52,cell.y-.49);
  }
  return closest;
}
mat3 turn(vec3 a){
  vec3 c=cos(a),s=sin(a);
  return mat3(c.z,s.z,0,-s.z,c.z,0,0,0,1)*
         mat3(c.y,0,s.y,0,1,0,-s.y,0,c.y)*
         mat3(1,0,0,0,c.x,s.x,0,-s.x,c.x);
}
float clearance(vec3 p){
  return smoothstep(-.28,1.35,voxel(p).y);
}
vec3 spice(int id,vec3 p,vec3 d){
  ivec2 slot=address(id);
  vec4 seed=texelFetch(positions,slot,0);
  vec3 n=normalize(p-seed.xyz);
  vec2 key=vec2(float(id),seed.w);
  vec3 rand=vec3(random(key),random(key.yx),random(key+7.));
  mat3 axes=turn(rand*6.28+texelFetch(rotation,slot,0).xyz);
  vec3 local=axes*n;
  vec3 st=local*.128+rand;
  vec3 w=pow(abs(local),vec3(5));
  w/=w.x+w.y+w.z;
  vec3 sx=textureLod(skin,st.yz,.2).rgb, sy=textureLod(skin,st.xz,.2).rgb;
  vec3 sz=textureLod(skin,st.xy,.2).rgb;
  float relief=dot(w,vec3(sx.b,sy.b,sz.b));
  vec3 gradient=vec3(0.,sx.rg-.5)*w.x+vec3(sy.r-.5,0.,sy.g-.5)*w.y+vec3(sz.rg-.5,0.)*w.z;
  vec3 normal=normalize(n+transpose(axes)*gradient*1.95);
  vec3 light=transpose(toView)*normalize(vec3(-.53,.72,.67));
  vec3 warm=transpose(toView)*normalize(vec3(.87,.28,-.31));
  float ao=.18+.82*clearance(p+1.45*n);
  float direct=clearance(p+light*2.1+n*.76)*clearance(p+light*4.6)*(.27+.73*clearance(p+light*8.));
  float bounce=clearance(p+3.3*warm+n*.8);
  // Black pepper ranges from charcoal to sun-dried umber. Occasional
  // stripped seeds and the dried stem scar catch much more light.
  vec3 albedo=mix(vec3(.019,.011,.012),vec3(.118,.051,.031),pow(rand.y,2.2));
  if(rand.x>.988)albedo=vec3(.43,.27,.135);
  float scar=smoothstep(.954,.988,local.y);
  albedo=mix(albedo,vec3(.26,.141,.063),scar*.83);
  albedo*=clamp(1.+(relief-.59)*3.7,.17,2.45);
  float diffuse=max(0.,dot(normal,light));
  float lobe=pow(max(0.,dot(normal,normalize(light-d))),21.);
  vec3 c=albedo*(vec3(.355,.265,.23)+1.36*diffuse*direct
               +vec3(.78,.37,.17)*bounce*max(0.,dot(normal,warm)));
  c+=vec3(.082,.067,.047)*lobe*direct;
  // The fluted shell wraps warm reflected light round the narrower chamber.
  float head=smoothstep(78.,103.,p.y);
  c+=head*albedo*vec3(.23,.16,.115);
  return c*ao*(.63+.37*smoothstep(5.,mix(RADIUS,HEAD_RADIUS,head),length(p.xz)));
}
void main(){
  ivec2 ix=ivec2(gl_FragCoord.xy);
  vec4 base=texelFetch(mill,ix,0);
  if(base.a==0.){colour=vec4(0);return;}
  vec4 entry=texelFetch(entrance,ix,0);
  if(entry.w>0.){
    vec4 path=texelFetch(ray,ix,0);
    vec3 d=normalize(path.xyz);
    float distance=entry.w;
    int id=firstSeed(entry.xyz,d,distance);
    if(id>=0){
      vec4 spec=texelFetch(glints,ix,0);
      vec3 through=vec3(path.w,spec.w,base.w);
      base.rgb=spec.rgb+through*spice(id,entry.xyz+distance*d,d);
    }
  }
  colour=vec4(filmic(base.rgb),1.);
}
