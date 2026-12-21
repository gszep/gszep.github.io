uniform sampler2D parcels;
uniform float pixels;
flat out float opacity;
void main(){
  vec4 b=texelFetch(parcels,ivec2(gl_VertexID,0),0);
  vec2 d=origin+b.xy/GRID-CENTRE;
  vec2 film=d*vec2(1.,.8)/(1.-d.y*.4);
  gl_Position=vec4(film*vec2(2.,-2.)/extent,0,1);
  gl_PointSize=max(1.15,(.40+1.22*b.w)*pixels/(1.-d.y*.4));
  opacity=.78*smoothstep(0.,.12,b.z)*(1.-smoothstep(.65,1.,b.z));
}
