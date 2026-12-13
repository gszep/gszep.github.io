// A Gray–Scott color study, not a model of rock erosion or biological cells.
// RGBA8 holds two unsigned 16-bit concentrations. Neighbours wrap at both
// torus seams. The CPU dispatches steps; it never copies the evolving field.
// Use the same pearl coordinate as the original glaze. Only its transition
// ribbon is a habitat for V; outside it the exact rest state is (1,0).
export const seamGLSL=`
float pearlAt(vec2 ab){
  float fold=ab.y-ab.x-.74*sin(ab.x+.5)+.32*cos(2.*ab.x-.6)+.34;
  return .5+.5*sin(fold+.6*sin(ab.x));
}
float seamAt(float pearl){return 1.-smoothstep(.085,.185,abs(pearl-.46));}
`;
export function shoreCells(gl,quad,program,tex,fbo){
  const w=640,h=256;
  const [p,loc]=program(quad,`#version 300 es
precision highp float;
uniform highp sampler2D stateTex;
uniform bool seed;
out vec4 result;
${seamGLSL}
vec2 readUV(ivec2 q){
  ivec2 size=textureSize(stateTex,0);
  vec4 s=texelFetch(stateTex,(q+size)%size,0);
  return (s.rb*256.+s.ga)/257.;
}
void main(){
  ivec2 q=ivec2(gl_FragCoord.xy);vec2 uv;
  vec2 ab=6.2831853*gl_FragCoord.xy/vec2(${w}.,${h}.);
  float seam=seamAt(pearlAt(ab));
  if(seam<=0.)uv=vec2(1.,0.);
  else if(seed){
    float s=cos(37.*ab.x-12.*ab.y+2.*sin(9.*ab.x+ab.y))+
      .73*cos(15.*ab.y+9.*ab.x+1.4*sin(5.*ab.x))+.45*cos(26.*ab.x+5.*ab.y);
    float core=seam*(1.-smoothstep(.30,.74,abs(s-.35)));
    uv=mix(vec2(1.,0.),vec2(.48,.28),core);
  }else{
    ivec2 x=ivec2(1,0),y=ivec2(0,1);
    uv=readUV(q);
    vec2 lap=readUV(q+x)+readUV(q-x)+readUV(q+y)+readUV(q-y)-4.*uv;
    float r=uv.x*uv.y*uv.y;
    float feed=mix(.08,.035,seam);
    float kill=mix(.12,.060,seam);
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
