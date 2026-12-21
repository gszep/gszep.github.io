// Resolve the free surface separately from the bed. Use a pair of short,
// overlapping traces through the velocity field for the finest ripples.
uniform sampler2D water,channel,noiseMap;
uniform float time;
uniform int count;
uniform vec4 fingers[4];
out vec4 surface;

float heights(vec2 p){
  vec4 c=at(water,p);
  vec4 floor=at(channel,p);
  float fast=smoothstep(.04,.34,length(c.xy));
  float t=time*1.22;
  vec2 a=fract(t+vec2(0,.5));
  vec2 flow=clamp(c.xy,vec2(-.36),vec2(.36));
  vec2 u=p-vec2(7.,30.)*time;
  vec2 stretch=vec2(.142,.26);
  vec2 bend=(flow-vec2(.049,.208))*28.;
  vec2 n=texture(noiseMap,((u-bend*(a.x-.5))*stretch)/256.).rg;
  vec2 m=texture(noiseMap,((u-bend*(a.y-.5))*stretch)/256.).rg;
  vec2 ripple=mix(n,m,abs(2.*a.x-1.))-.5;
  // Long, low undulations lay broken patches of sky across several stones.
  vec2 broad=texture(noiseMap,(u*vec2(.031,.052)+.25*flow)/256.).rg-.5;
  float capillary=.41*c.w+.126*ripple.x+.074*ripple.y;
  float z=.84*c.z+floor.w+capillary*(.47+fast+.52*exp(-floor.x*.6));
  z+=(.91*broad.x+.66*broad.y)*(.65+.46*fast);
  for(int i=0;i<count;i++){
    vec4 f=fingers[i];
    float d=length(p-f.xy)-f.z;
    // Contact angle at the finger, with a narrow meniscus and a depression
    // under the pad. The longer downstream wake comes from the flux solver.
    vec2 q=p-f.xy;
    float bow=clamp(.47-dot(q,vec2(.26,.96))/f.z*.57,.12,1.);
    z+=f.w*((.82+.68*bow)*exp(-sq(d*.4))-.94*(1.-smoothstep(-4.,.1,d)));
    z+=f.w*bow*.37*exp(-sq((d-4.8)*.13))*sin(d*1.14-.58*sin(8.*time));
  }
  return z;
}
void main(){
  vec2 p=gl_FragCoord.xy*.5;
  float z=heights(p);
  surface=vec4(z,0,0,1);
}
