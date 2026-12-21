// Radiance in the camera frame. Use the same table and night window for
// primary and transmitted rays. Other directions see the restaurant panorama.
uniform sampler2D panorama, wood;
uniform float lift;
const vec3 floorUp=vec3(0.,.98558,.16918);
const vec3 amber=vec3(1.,.58,.26);
const vec3 sky=vec3(.48,.83,1.);

float sq(float x){return x*x;}
float bell(float x){return exp(-x*x);}
float random(vec2 v){
  vec3 a=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
vec3 photo(vec3 d,float lod){
  vec2 uv=vec2(atan(d.x,d.z)*.159155+.19,.5-asin(clamp(d.y,-1.,1.))*.31831);
  vec3 logRGB=textureLod(panorama,uv,lod).rgb;
  vec3 light=(exp2(logRGB*(255./18.))-1.)/32.;
  light*=vec3(.69,1.16,2.48);
  return min(mix(light,vec3(dot(light,vec3(.36,.46,.18))),.62),vec3(42.));
}
float strip(vec3 d,vec3 axis,float width,float height){
  float side=abs(dot(d.xz,vec2(axis.z,-axis.x)));
  float span=abs(d.y-axis.y);
  return smoothstep(.22,.5,dot(d.xz,axis.xz))*(1.-smoothstep(width*.72,width,side))
        *(1.-smoothstep(height*.81,height,span));
}
vec3 reflection(vec3 d,float blur){
  vec3 light=photo(d,blur)*.86;
  // Long window, narrow edge lights and a small overhead source.
  light+=vec3(2.4,2.95,3.2)*strip(d,vec3(-.96,.13,.28),.058,.56);
  light+=vec3(1.1,1.4,1.6)*strip(d,vec3(-.995,.1,.1),.011,.53);
  light+=vec3(6.4,4.1,2.7)*strip(d,vec3(.90,.11,-.435),.047,.72);
  light+=vec3(.7,.85,.94)*strip(d,vec3(.72,.18,.694),.15,.55);
  light+=vec3(32.,25.,21.)*exp(-425.*max(0.,1.-dot(d,vec3(-.325,.697,.639))));
  light+=vec3(4.8,6.2,7.5)*strip(d,vec3(.412,.22,-.911),.017,.48);
  light+=vec3(1.,.72,.64)*bell((d.y-.52)*3.7);
  return light;
}

// Defocused pin lights in the panes. All distances here are measured in
// projected mm at the focal plane so they don't resize with aspect ratio.
vec3 garland(vec2 q, float seed){
  float cell=floor(q.x/11.);
  vec2 uv=vec2(fract(q.x/11.)*11.-5.5,q.y);
  float fade=1.-smoothstep(3.1,5.5,abs(uv.x));
  float a=random(vec2(cell,seed)), b=random(vec2(seed,cell));
  uv-=vec2((b-.5)*3.,(a-.5)*6.);
  float r=length(uv)/(.8+2.6*b);
  float bulb=(.65+.65*bell((r-.83)*7.))*(1.-smoothstep(.8,1.26,r));
  return mix(amber,sky,step(.84,a))*(bulb+.22*bell(.48*r))*(.018+.76*a*a)*smoothstep(.18,.48,b)*fade;
}
vec3 windowLight(vec2 q){
  vec3 base=vec3(.009,.013,.016);
  base+=vec3(.024,.07,.095)*bell((q.x-65.)*.018)*bell((q.y-51.)*.024);
  base+=vec3(.22,.084,.038)*bell((q.x+76.)*.015)*bell((q.y-15.)*.04);
  base+=vec3(.075,.035,.014)*bell((q.y-22.)*.13);
  base+=garland(q-vec2(1.,31.+4.*sin(q.x*.04)),8.3);
  base+=garland(q*1.65-vec2(5.,106.-8.*cos(q.x*.022)),11.3)*.45;
  base+=garland(q*.56-vec2(3.,8.),.98)*.38;
  float post=abs(mod(q.x+5.,40.)-20.);
  float crossbar=abs(q.y-52.);
  float frame=min(post,crossbar);
  vec3 paint=vec3(.042,.077,.074)+.045*bell(frame*.62)+.12*amber*bell((q.x+54.)*.023);
  return mix(base,paint,.85*bell(frame*.29));
}
vec3 table(vec2 xz){
  vec2 uv=mat2(.995,.10,-.10,.995)*xz/vec2(335.,310.);
  float blur=min(5.,abs(xz.y)*.016);
  vec3 grain=textureLod(wood,uv+.27,blur).rgb;
  float depth=clamp(1.-abs(xz.y)*.0022,.08,1.);
  vec3 surface=grain*grain*vec3(1.28,.94,.89)*(.36+.72*depth);
  surface+=vec3(.24,.092,.048)*bell((xz.x+41.)/79.)*bell((xz.y-32.)/85.)*(.35+grain.r);
  surface+=vec3(.09,.11,.121)*bell((xz.x-74.)/24.)*(.32+.6*depth);
  surface+=vec3(.22,.19,.15)*bell((xz.x-50.)/5.)*bell((xz.y+144.)/79.);
  float radius=length(xz);
  float contact=1.-smoothstep(0.,14.,lift);
  float shadow=.62*bell(length((xz-vec2(21.,-14.))/vec2(34.,54.)));
  surface*=1.-shadow*(.28+.72*contact);
  surface*=1.-.76*contact*(1.-smoothstep(23.,31.,radius));
  surface+=contact*vec3(1.5,.89,.62)*bell((radius-26.75)/.51)*smoothstep(-17.,25.,xz.y);
  surface+=contact*vec3(.31,.135,.081)*bell((radius-28.)/2.3)*bell((xz.x+18.)/14.);
  return surface;
}
vec3 scene(vec3 p,vec3 d){
  float facing=smoothstep(.78,.966,-d.z);
  vec3 farLight=photo(d,2.6);
  if(facing>0.){
    vec2 film=(p.xy+d.xy*((-1700.-p.z)/d.z))*(LENS/(1700.+LENS));
    farLight=mix(farLight,windowLight(film),facing);
  }
  float denom=dot(floorUp,d);
  if(denom<-.001){
    float t=(-72.-lift-dot(p,floorUp))/denom;
    vec3 f=p+t*d;
    vec2 xz=vec2(f.x,dot(f.yz,vec2(-floorUp.z,floorUp.y)));
    if(t>=0. && abs(xz.y)<780.)return mix(table(xz),farLight,smoothstep(465.,780.,abs(xz.y)));
  }
  return farLight;
}
vec3 filmic(vec3 c){
  c=max(c,vec3(0.));
  return pow(clamp((c*(2.51*c+.03))/(c*(2.43*c+.59)+.14),0.,1.),vec3(.45455));
}
