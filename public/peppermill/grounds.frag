uniform sampler2D object;
uniform bool shadow;
in vec2 local,st;
flat in vec4 variation;
flat in vec4 lighting;
out vec4 colour;
void main(){
  // Hide the back of the spray behind the glass foot.
  if(lighting.z>=0. && all(lessThan(abs(st-.5),vec2(.5))) && textureLod(object,st,0.).a>.5)discard;
  if(shadow){
    colour=vec4(.055,.019,.008,.64*abs(lighting.z)*max(0.,1.-dot(local,local)));
    return;
  }
  // Uneven fractures: five planes, one broad cut face and a thin broken
  // edge. Dark husk wraps the honey-coloured exposed interior.
  vec2 q=local+vec2(.06,-.05);
  float a=variation.x*.54-.27;
  vec2 n=vec2(.94,a);
  float edge=dot(q,n);
  for(int i=1;i<5;i++){
    float t=float(i)*1.25664+a;
    vec2 dir=vec2(cos(t),sin(t));
    float f=dot(q,dir)+.20*fract(variation.y*float(i+5));
    if(f>edge){edge=f;n=dir;}
  }
  float grain=random(floor(local*7.)+variation.xy*59.);
  float ridge=sin(13.*q.x+6.*q.y+variation.w*5.)*sin(12.*q.y+variation.x*7.);
  float aa=clamp(.57*fwidth(edge),.02,.53);
  float alpha=1.-smoothstep(.74-aa,.74+aa,edge+.08*ridge+.07*(grain-.5));
  if(alpha<.06)discard;
  float rim=smoothstep(.22,.64,edge);
  float lit=clamp(.71+rim*dot(n,lighting.xy)*.55+.26*variation.x,0.,1.45);
  vec3 skin=mix(vec3(.009,.005,.004),vec3(.095,.038,.014),variation.y*variation.y);
  vec3 flesh=mix(vec3(.22,.091,.033),vec3(.83,.61,.34),variation.x);
  float cut=smoothstep(.49,.76,variation.z+.15*grain-.38*edge+.24*q.x+.1*ridge);
  vec3 albedo=mix(skin,flesh,cut);
  vec3 value=albedo*lit*(.64+.58*grain+.22*ridge)+vec3(.13,.09,.062)*rim*pow(max(0.,dot(n,lighting.xy)),5.);
  colour=vec4(filmic(value*lighting.w),alpha);
}
