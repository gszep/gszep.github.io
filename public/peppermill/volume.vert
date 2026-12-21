// Rasterize nearby slices of the entire barrel, neck and crown. Depth
// testing keeps the nearest surface at each voxel centre.
uniform highp sampler2D positions;
flat out vec4 sphere;
flat out vec3 offset;
flat out float index;
void main(){
  int id=gl_InstanceID/11;
  index=float(id);
  sphere=texelFetch(positions,ivec2(id%COLS,id/COLS),0);
  if(sphere.w==0.){gl_Position=vec4(2,2,2,1);return;}
  sphere.xyz+=ORIGIN;
  int z=int(sphere.z)+gl_InstanceID%11-5;
  vec2 tile=vec2(ivec2(z%8,z/8)*SLICE);
  offset=vec3(tile,float(z)+.5);
  vec2 corner=vec2(gl_VertexID%2,gl_VertexID/2);
  vec2 uv=(tile+floor(sphere.xy)-5.+corner*11.)/ATLAS;
  gl_Position=vec4(uv*2.-1.,0,1);
}
