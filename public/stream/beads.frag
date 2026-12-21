flat in float opacity;
out vec4 colour;
void main(){
  vec2 q=gl_PointCoord*2.-1.;
  float r=length(q);
  float glint=exp(-8.*dot(q+.29,q+.29));
  vec3 c=mix(vec3(.12,.105,.064),vec3(.92,.97,1.),glint+.86*smoothstep(.4,.82,r));
  colour=vec4(c,opacity*(1.-smoothstep(.71,1.,r)));
}
