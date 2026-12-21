uniform highp sampler2D positions, velocities, rotation, meal;
uniform mat3 toView;
uniform bool bite;
flat out vec3 energy;
void main(){
  ivec2 cell=ivec2(gl_VertexID%COLS,gl_VertexID/COLS);
  vec4 p=texelFetch(positions,cell,0);
  float x=(toView*(p.xyz-vec3(0.,72.,0.))).x;
  float span=RADIUS+53.*abs(toView[1].x);
  float bin=clamp(floor(8.*x/span+8.),0.,15.);
  gl_Position=vec4((bin+.5)/8.-1.,0.,0.,1.);
  gl_PointSize=1.;
  float cracked=bite && gl_VertexID==0?texelFetch(meal,ivec2(0),0).z/3.:0.;
  energy=vec3(texelFetch(rotation,cell,0).w*.5,texelFetch(velocities,cell,0).w*.5,cracked);
}
