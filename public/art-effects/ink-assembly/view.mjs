import * as shaders from './pigment.mjs';
import {duration, frame} from './score.mjs';

const canvas = document.querySelector('canvas');
const movie = document.querySelector('video');
let start, request, layout;

function film() {
  cancelAnimationFrame(request);
  if (!movie.hidden) return;
  movie.hidden=false;
  canvas.hidden=true;
  movie.muted=true;
  movie.src='./ink-assembly.mp4';
  movie.play().catch(()=>{}); // A tap also starts playback in low power mode.
}
function restart() {
  start=undefined;
  if (!movie.hidden) {
    movie.currentTime=0;
    movie.play().catch(()=>{});
  }
}
canvas.addEventListener('click', restart);
movie.addEventListener('click', restart);
document.addEventListener('keydown', e=>{ if (e.target.tagName!=='A' && (e.code==='Space' || e.key==='Enter')) restart(); });
canvas.addEventListener('webglcontextlost', film);

function load(src) {
  const image=new Image();
  image.src=src;
  return image.decode().then(()=>image);
}
async function play() {
  const images=await Promise.all([load('./nibs.png'),load('./rag.png')]);
  const gl=canvas.getContext('webgl2',{alpha:false, depth:false, stencil:false, antialias:false});
  if (!gl) return film();
  function program(vertex,fragment) {
    const p=gl.createProgram();
    for (const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const s=gl.createShader(kind);
      gl.shaderSource(s,'#version 300 es\nprecision highp float;\nprecision highp int;\n'+src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.uniform1i(gl.getUniformLocation(p,'rag'),1);
    gl.uniform1i(gl.getUniformLocation(p,'atlas'),0);
    gl.uniform1i(gl.getUniformLocation(p,'ground'),2);
    return p;
  }
  const paper=program(shaders.sheetVertex,shaders.sheetFragment);
  const copy=program(shaders.sheetVertex,`
    uniform sampler2D ground;
    out vec4 color;
    void main() { color=texelFetch(ground,ivec2(gl_FragCoord.xy),0); }`);
  const ink=program(shaders.nibVertex,shaders.nibFragment);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  images.forEach((image,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);
    gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,i?gl.R8:gl.RGB8,i?gl.RED:gl.RGB,gl.UNSIGNED_BYTE,image);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    gl.generateMipmap(gl.TEXTURE_2D);
  });

  const field=gl.createFramebuffer();
  const sheet=gl.createTexture();
  gl.activeTexture(gl.TEXTURE2);
  gl.bindTexture(gl.TEXTURE_2D,sheet);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST);
  const runs=gl.createVertexArray();
  gl.bindVertexArray(runs);
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  for(let i=0;i<4;i++) {
    gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);
    gl.vertexAttribDivisor(i,1);
    gl.enableVertexAttribArray(i);
  }
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  function resize() {
    const w=canvas.clientWidth, h=canvas.clientHeight;
    const scale=Math.min(devicePixelRatio,Math.sqrt(3900000/(w*h)),3);
    canvas.width=Math.max(1,Math.round(w*scale));
    canvas.height=Math.max(1,Math.round(h*scale));
    const ratio=canvas.width/canvas.height;
    const view=[Math.max(600,1010*ratio),Math.max(1010,600/ratio)];
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.bindVertexArray(null);
    gl.bindFramebuffer(gl.FRAMEBUFFER,field);
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,canvas.width,canvas.height,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,sheet,0);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('Paper buffer');
    gl.disable(gl.BLEND);
    gl.useProgram(paper);
    gl.uniform2fv(gl.getUniformLocation(paper,'view'),view);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    gl.useProgram(ink);
    gl.uniform2fv(gl.getUniformLocation(ink,'view'),view);
    layout=true;
  }
  function draw(now) {
    if(canvas.hidden) return;
    if (!layout) resize();
    if (start===undefined) {
      start=now;
      canvas.style.visibility='visible';
    }
    const strokes=frame(((now-start)*.001)%duration);
    gl.disable(gl.BLEND);
    gl.bindVertexArray(null);
    gl.useProgram(copy);
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindVertexArray(runs);
    gl.enable(gl.BLEND);
    gl.useProgram(ink);
    gl.bufferData(gl.ARRAY_BUFFER,strokes,gl.DYNAMIC_DRAW);
    gl.drawArraysInstanced(gl.TRIANGLES,0,12*12*6,strokes.length/16);
    request=requestAnimationFrame(draw);
  }
  window.addEventListener('resize',()=>layout=false);
  request=requestAnimationFrame(draw);
}
play().catch(error=>{console.error(error);film();});
