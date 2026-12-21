// Staggered velocities live on the +x and +y faces of a column. Move
// momentum along the flow, then accelerate down the free surface gradient.
uniform sampler2D water,channel,noiseMap;
uniform float time;
uniform bool start;
uniform int count;
uniform vec4 fingers[4]; // centre in cells, radius, immersion
uniform vec3 push[4];    // velocity of finger and change in immersion
out vec4 result;

void main(){
  vec2 p=gl_FragCoord.xy;
  vec4 c=at(water,p),r=at(water,p+X),b=at(water,p+Y);
  vec2 l=at(water,p-X).xy,t=at(water,p-Y).xy;
  vec4 depth=at(channel,p);
  vec2 carrier=.5*(c.xy+vec2(l.x,t.y));
  vec4 back=at(water,p-carrier);
  float edge=border(p);
  vec2 incoming=vec2(.057,.220);
  vec2 fluctuation=texture(noiseMap,vec2(p.x*.041,p.y*.019-time*.78)/256.).xy-.5;
  incoming+=fluctuation*vec2(.042,.058);
  vec2 v=back.xy+.037*(l+t+r.xy+b.xy-4.*c.xy);
  v+=.028*(c.z-vec2(r.z,b.z));
  // Slope and bottom friction sustain a through-current. Shallow patches
  // have both a smaller flux area and greater drag.
  v+=.012*(incoming-v)-.062*exp(-.86*depth.yz)*v;
  v=mix(v,incoming,.38*edge);
  float pressure=0.;
  for(int i=0;i<count;i++){
    vec4 finger=fingers[i];
    vec2 q=p-finger.xy;
    float d=length(q);
    vec2 n=q/max(d,.001);
    float radius=finger.z;
    // Close each face at its actual location, allowing tangential slip.
    vec2 seal=1.-smoothstep(radius-1.1,radius+.7,vec2(length(q+.5*X),length(q+.5*Y)));
    float rim=exp(-sq((d-radius)*.31));
    float strength=finger.w;
    vec2 motion=push[i].xy;
    v+=rim*strength*(.14*motion-.24*n*dot(n,v));
    v+=.33*push[i].z*rim*n;
    v*=1.-seal*strength;
    pressure+=push[i].z*(.58*rim-.32*(1.-smoothstep(0.,radius,d)));
  }
  v*=min(1.,.44/max(length(v),.001));
  // Transport a passive capillary disturbance with the water. A little
  // fresh detail enters continually rather than repeating a noise scroll.
  vec2 drift=p-vec2(8.,32.)*time;
  vec2 ripples=texture(noiseMap,(drift*vec2(.105,.24)+.23*back.w)/256.).xy-.5;
  float source=ripples.x+.46*ripples.y;
  float film=mix(back.w,source,.045+.09*edge);
  result=start?vec4(incoming,0,source):vec4(v,c.z+pressure,film);
}
