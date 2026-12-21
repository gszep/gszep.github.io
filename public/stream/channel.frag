// Static pebble bathymetry. Use a slightly filtered bed for hydrodynamics;
// the optical pass still sees the fine grain of the full-resolution scan.
uniform sampler2D relief;
out vec4 channel;

float bed(vec2 p){
  return textureLod(relief,origin+p/GRID,2.68).r;
}
float throat(float a,float b){
  return mix(.5*(a+b),min(a,b),.62);
}
void main(){
  vec2 p=gl_FragCoord.xy;
  float z=bed(p);
  float h=depthOf(z),r=depthOf(bed(p+X)),b=depthOf(bed(p+Y));
  // Keep a thin sheet draped over the highest points.
  float peak=textureLod(relief,origin+p/GRID,3.75).r;
  channel=vec4(h,throat(h,r),throat(h,b),2.85*smoothstep(.70,.99,peak));
}
