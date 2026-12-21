uniform highp sampler2D crumbs,drifts,relief;
uniform vec2 windowSize,centre;
uniform float scale,lift;
uniform mat2 roll;
uniform mat3 toView;
uniform bool shadow;
out vec2 local,st;
flat out vec4 variation;
flat out vec4 lighting;

void main(){
  ivec2 cell=ivec2(gl_InstanceID%FLAKES,gl_InstanceID/FLAKES);
  vec4 p=texelFetch(crumbs,cell,0),motion=texelFetch(drifts,cell,0);
  bool flying=motion.w<1.;
  if(p.w==0. || motion.w<=0. || (shadow && flying && p.y>9.)){
    gl_Position=vec4(2,2,2,1);return;
  }
  vec2 key=vec2(cell)+.5;
  variation=vec4(random(key+34.),random(key+58.),random(key+71.),random(key+19.));
  float angle=variation.w*6.28318;
  if(flying)angle+=motion.w*(32.+variation.x*60.);
  float c=cos(angle),s=sin(angle);
  local=vec2(gl_VertexID%2,gl_VertexID/2)*2.-1.;
  vec2 span=vec2(1.23,.69+variation.y*.48)*p.w;
  vec2 offset=mat2(c,s,-s,c)*(local*span);
  if(!flying)offset.y*=.59+.35*variation.z;
  float fade=1.,occlusion=1.;
  if(shadow){
    float gap=flying?p.y:0.;
    p.xz+=vec2(.42,-.18)*p.y;
    p.y=0.;
    offset*=vec2(1.55,1.2)+.19*gap;
    fade=1.-smoothstep(0.,9.,gap);
  }else if(!flying){
    float ridge=textureLod(relief,(p.xz+vec2(-.95,.62))/BED+.5,0.).r*BED_HEIGHT;
    occlusion=1.-.68*smoothstep(.12,1.75,ridge-p.y);
  }
  vec3 point=vec3(p.x,0,0)+floorUp*(p.y-72.-lift)+floorFront*p.z;
  vec2 film=(point.xy+offset)*(LENS/(LENS-point.z));
  st=transpose(roll)*film/FRAME+.5;
  // Below the lip a falling flake can pass in front of the end-on view.
  bool front=toView[1].z<-.18 && point.z>0. && dot(point,toView[1])<-68.;
  lighting=vec4(-.52*c+.85*s,.52*s+.85*c,front?-fade:fade,occlusion);
  gl_Position=vec4((film+centre)*scale*2./windowSize,-point.z/300.,1.);
}
