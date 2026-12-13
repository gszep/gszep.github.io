// A Gray–Scott color study, not a model of rock erosion or biological cells.
// RGBA8 holds two unsigned 16-bit concentrations. Neighbours wrap at both
// torus seams. The CPU dispatches steps; it never copies the evolving field.
export function shoreCells(gl,quad,program,tex,fbo){
  const w=192,h=80;
  const [p,loc]=program(quad,`#version 300 es
precision highp float;
uniform highp sampler2D stateTex;
uniform bool seed;
out vec4 result;
vec2 readUV(ivec2 q){
  ivec2 size=textureSize(stateTex,0);
  vec4 s=texelFetch(stateTex,(q+size)%size,0);
  return (s.rb*256.+s.ga)/257.;
}
void main(){
  ivec2 q=ivec2(gl_FragCoord.xy);vec2 uv;
  if(seed){
    vec2 ab=6.2831853*gl_FragCoord.xy/vec2(192.,80.);
    float s=cos(6.*ab.x+1.2*sin(2.*ab.y)+.8*sin(3.*ab.x-ab.y))+
      .75*cos(3.*ab.y-ab.x+.9*sin(2.*ab.x))+.45*cos(4.*ab.x+2.*ab.y);
    float core=smoothstep(.48,.79,s);
    uv=mix(vec2(1.,0.),vec2(.48,.28),core);
  }else{
    ivec2 x=ivec2(1,0),y=ivec2(0,1);
    uv=readUV(q);
    vec2 lap=readUV(q+x)+readUV(q-x)+readUV(q+y)+readUV(q-y)-4.*uv;
    float r=uv.x*uv.y*uv.y;
    // Mild periodic feed variation: worm-like borders give way to islands.
    float feed=.036+.004*sin(6.2831853*float(q.x)/192.);
    float kill=.0604;
    uv+=.95*(vec2(.16,.08)*lap+vec2(-r+feed*(1.-uv.x),r-(feed+kill)*uv.y));
  }
  vec2 b=round(65535.*clamp(uv,0.,1.));vec2 hi=floor(b/256.);
  result=vec4(hi.x,b.x-256.*hi.x,hi.y,b.y-256.*hi.y)/255.;
}`);
  const state=Array.from({length:2},()=>{const t=tex(4,w,h,gl.RGBA8,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.REPEAT);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.REPEAT);
    return {t,f:fbo([gl.COLOR_ATTACHMENT0,t])};});
  let i=0,steps=0;
  const init=loc('seed');
  gl.disable(gl.DITHER);gl.useProgram(p);gl.uniform1i(loc('stateTex'),4);
  function advance(n){
    gl.useProgram(p);gl.disable(gl.DEPTH_TEST);gl.viewport(0,0,w,h);
    gl.activeTexture(gl.TEXTURE4);
    for(let j=0;j<n;j++){
      gl.bindTexture(gl.TEXTURE_2D,state[i].t);i=1-i;
      gl.bindFramebuffer(gl.FRAMEBUFFER,state[i].f);
      gl.uniform1i(init,steps===0?1:0);gl.drawArrays(gl.TRIANGLES,0,3);steps++;
    }
    gl.bindTexture(gl.TEXTURE_2D,state[i].t);return steps;
  }
  advance(48);return advance;
}
