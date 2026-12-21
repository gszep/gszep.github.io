// Millimetres from the table. The white bridge and its two rounded slots
// are in front of the burr, so the far edges occlude the teeth at a slant.
uniform sampler2D stamp;
uniform float height;
uniform float twist;
const float FACE=3.35;

float bevel(float a,float b,float radius){
  vec2 v=vec2(a,b)+radius;
  return min(max(v.x,v.y),0.)+length(max(v,0.))-radius;
}
float slot(vec2 q){
  return bevel(abs(length(q)-8.97)-2.53,3.12-abs(q.x),1.14);
}
float teeth(vec3 p){
  float turn=(atan(p.z,p.x)-twist)*6.3662+.28*(p.y-5.3);
  float f=fract(turn);
  return min(f*3.4,(1.-f)*1.417);
}
float grinder(vec3 p){
  float r=length(p.xz);
  float front=FACE+.14*sq(r/INSERT);
  float plate=bevel(max(r-INSERT,-slot(p.xz)),max(front-p.y,p.y-5.85),.56);
  float collar=bevel(abs(r-12.5)-2.35,abs(p.y-7.45)-2.05,.27);
  float back=bevel(r-INSERT,abs(p.y-10.)-2.,.28);
  float ramp=max(0.,r-8.27);
  float edge=ramp>0. && r<10. ? teeth(p):0.;
  float cone=bevel(r-9.61,5.25-p.y+ramp*(.44+edge*.84),.13);
  cone=max(cone,p.y-8.5);
  return min(min(plate,collar),min(back,cone));
}

vec3 porcelain(vec3 p,vec3 d,mat3 view){
  vec2 e=vec2(.036,0.);
  vec3 n=normalize(vec3(grinder(p+e.xyy)-grinder(p-e.xyy),
                        grinder(p+e.yxy)-grinder(p-e.yxy),
                        grinder(p+e.yyx)-grinder(p-e.yyx)));
  vec3 light=transpose(view)*normalize(vec3(-.49,.64,.75));
  vec3 bounce=view*reflect(d,n);
  float r=length(p.xz);
  float deep=smoothstep(FACE,5.55,p.y);
  float ao=clamp(grinder(p+n*1.36)/1.36,.15,1.);
  float lit=clamp(grinder(p+.10*n+light*1.3)/1.3,0.,1.);
  lit*=smoothstep(.0,.65,grinder(p+.10*n+light*2.64));
  vec3 tint=mix(vec3(1.,.854,.834),vec3(1.,.845,.65),deep);
  // Pepper collects on the cutting edge and sparsely on the inside of the lip.
  float dust=random(floor(p.xz*8.5+p.y*2.));
  float seam=deep*bell((r-9.6)*1.35);
  float grounds=seam*(.34+.66*dust)+.13*bell((r-11.7)*3.2);
  float fleck=smoothstep(.95,1.,dust)*smoothstep(.06,.39,grounds);
  fleck+=.56*smoothstep(.992,1.,dust)*smoothstep(8.,11.,r);
  tint=mix(tint,vec3(.094,.038,.012),clamp(grounds+fleck,0.,1.));
  // Hand-traced ink sits on the flat bridge, in mill coordinates.
  vec2 label=vec2(-p.z,-p.x)/vec2(17.8,5.34)+vec2(.52,.58);
  if(p.y<FACE+.15 && all(lessThan(abs(label-.5),vec2(.5)))){
    float lod=log2(720.*FRAME.y/(17.8*height*max(.2,abs(d.y))));
    float ink=smoothstep(.06,.87,textureLod(stamp,label,lod).a);
    tint=mix(tint,vec3(.006,.004,.006),ink);
  }
  vec3 fill=vec3(.40,.31,.295)+.14*(view*n).y;
  // The outer glass lip shades one edge; the barrel encloses the back.
  float shade=smoothstep(6.,16.,dot(p.xz,normalize(light.xz)));
  float buried=max(smoothstep(10.,12.,p.y),deep*smoothstep(12.,14.8,r));
  vec3 c=tint*(fill*(.35+.65*ao)+vec3(.81,.67,.62)*lit*(1.-.47*shade));
  c+=.032*min(reflection(bounce,3.6),vec3(4.))*ao;
  c+=vec3(.9,.83,.76)*pow(max(0.,dot(n,normalize(light-d))),85.)*lit;
  return c*(1.-.38*deep*(1.-smoothstep(.1,.95,lit)))*(1.-.77*buried);
}
