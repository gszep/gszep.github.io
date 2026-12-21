// Eight listening patches in screen space. Average local passage speed,
// roughness and the energy lost to the bed over each patch.
uniform sampler2D water,channel;
out vec4 sound;
void main(){
  vec3 sum=vec3(0.);
  float crest=0.;
  for(int j=0;j<12;j++)for(int i=0;i<12;i++){
    vec2 screen=(floor(gl_FragCoord.xy)+(vec2(i,j)+.5)/12.)/vec2(4,2);
    vec2 p=(CENTRE+plane(screen)-origin)*GRID;
    vec4 f=at(water,p),r=at(water,p+X),b=at(water,p+Y);
    float speed=length(f.xy);
    float shear=length(f.xy-r.xy)+length(f.xy-b.xy);
    float slope=length(vec2(r.z,b.z)-f.z);
    float rough=shear*2.4+.65*slope;
    float drag=speed*speed/(.5+at(channel,p).x);
    sum+=vec3(speed,rough,drag);
    crest=max(crest,rough);
  }
  sound=vec4(sum*vec3(2.7,4.2,37.)/144.,crest);
}
