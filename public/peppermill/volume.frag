flat in vec4 sphere;
flat in vec3 offset;
flat in float index;
out vec4 value;
void main(){
  vec3 q=vec3(gl_FragCoord.xy-offset.xy,offset.z);
  if(any(lessThan(q.xy,vec2(0))) || any(greaterThanEqual(q.xy,vec2(SLICE))))discard;
  float gap=length(q-sphere.xyz)-sphere.w;
  if(gap>2.65)discard;
  gl_FragDepth=.5+gap*.15;
  value=vec4(index,gap,0,1);
}
