uniform highp sampler2D positions, velocities, rotation;
uniform mat3 toView;
flat out vec2 energy;
void main(){
  ivec2 cell=ivec2(gl_VertexID%COLS,gl_VertexID/COLS);
  vec4 p=texelFetch(positions,cell,0);
  float x=(toView*vec3(p.x,0.,p.z)).x;
  float bin=clamp(floor(x*.4+8.),0.,15.);
  gl_Position=vec4((bin+.5)/8.-1.,0.,0.,1.);
  gl_PointSize=1.;
  energy=vec2(texelFetch(rotation,cell,0).w,texelFetch(velocities,cell,0).w)*.5;
}
