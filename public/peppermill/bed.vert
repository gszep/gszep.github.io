// Only newly resting fragments contribute. MAX blending keeps the highest
// point of each little footprint for the next wave of impacts.
uniform highp sampler2D crumbs,drifts;
uniform bool listen;
flat out vec2 surface;
void main(){
  ivec2 cell=ivec2(gl_VertexID%FLAKES,gl_VertexID/FLAKES);
  vec4 p=texelFetch(crumbs,cell,0);
  bool landed=texelFetch(drifts,cell,0).w==1.;
  if(listen){
    float pan=clamp(p.x/42.,-.95,.95);
    gl_Position=landed?vec4(pan,0,0,1):vec4(2,2,2,1);
    gl_PointSize=1.;
    surface=vec2(min(.55,p.w*.45),0.);
    return;
  }
  gl_Position=landed?vec4(2.*p.xz/BED,0,1):vec4(2,2,2,1);
  gl_PointSize=max(1.,4.4*p.w);
  surface=vec2(p.y,p.w*.6)/BED_HEIGHT;
}
