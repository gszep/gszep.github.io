// The sheet stays put while the cels change. As in the pencil shader study,
// break up graphite at the scale of paper fibres, not at the scale of a horse.
const vertex=`#version 300 es
out vec2 uv;
void main(){
  vec2 v=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  uv=vec2(v.x,1.-v.y);gl_Position=vec4(v*2.-1.,0,1);
}`;
const fragment=`#version 300 es
precision highp float;
uniform sampler2D drawing;
uniform float registration;
in vec2 uv;
out vec4 pixel;
float hash(vec2 p) {
  vec3 q=fract(vec3(p.xyx)*.1031);
  q+=dot(q,q.yzx+33.33);
  return fract((q.x+q.y)*q.z);
}
float noise(vec2 p) {
  vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
             mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);
}
void main(){
  vec2 p=gl_FragCoord.xy;
  vec2 d=1./vec2(textureSize(drawing,0));
  float grit=hash(p)-.5;
  float grain=noise(p*.43)-.5;
  float fibres=noise(mat2(.12,.32,-.05,.43)*p)-.5;
  float lumps=noise(p*.018)-.5;
  vec2 wander=vec2(noise(p*.039+registration),noise(p*.035-registration))-.5;
  vec2 at=uv+(wander*.94+vec2(grit,grain)*.44)*d;
  vec3 ink=texture(drawing,at).rgb;
  float graphite=1.-dot(ink,vec3(.27,.58,.15));
  float tooth=.073*grit+.052*grain+.045*fibres+.017*lumps;
  vec3 col=ink+tooth*(1.+graphite*2.)+graphite*.048;
  col-=vec3(.057,.071,.084)*dot(uv-.5,uv-.5);
  pixel=vec4(col,1);
}`;

export function paperPress(canvas){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false});
  if(!gl)return {c:canvas.getContext('2d',{alpha:false}),print(){}};
  const page=document.createElement('canvas');
  const c=page.getContext('2d',{alpha:false});
  const program=gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
    const sh=gl.createShader(type);
    gl.shaderSource(sh,source);gl.compileShader(sh);gl.attachShader(program,sh);gl.deleteShader(sh);
  }
  gl.linkProgram(program);
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));
  gl.useProgram(program);
  const frame=gl.getUniformLocation(program,'registration');
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  for(const axis of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
    gl.texParameteri(gl.TEXTURE_2D,axis,gl.CLAMP_TO_EDGE);
  function print(exposure){
    gl.viewport(0,0,page.width,page.height);
    gl.uniform1f(frame,exposure%4*5.7);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,page);
    gl.drawArrays(gl.TRIANGLES,0,3);
  }
  return {c,print};
}
