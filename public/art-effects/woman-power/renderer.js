import {Mesh,random,sheet} from './tools.js';
import {shader} from './shaders.js';

const mipCount=6;
function noise() {
  const r=random(71237);
  return Uint8Array.from({length:256*256*4},()=>r(0,256));
}
function screen(tag) {
  const m=new Mesh();
  m.quad([[-1,1,0],[1,1,0],[1,-1,0],[-1,-1,0]],tag,[1,1,1,1]);
  return m;
}

async function webGPU(canvas,adapter,restore) {
  const gpu=await adapter.requestDevice();
  gpu.lost.then(reason=>{ if (reason.reason!=='destroyed') restore(); });
  gpu.pushErrorScope('validation');
  const context=canvas.getContext('webgpu');
  const format=navigator.gpu.getPreferredCanvasFormat();
  context.configure({device:gpu,format,alphaMode:'opaque'});
  function buffer(arr,usage) {
    const b=gpu.createBuffer({size:arr.byteLength,usage:usage|GPUBufferUsage.COPY_DST});
    gpu.queue.writeBuffer(b,0,arr);
    return b;
  }
  function upload(mesh) {
    const v=buffer(mesh.v.subarray(0,mesh.size),GPUBufferUsage.VERTEX);
    const i=buffer(mesh.i.subarray(0,mesh.count),GPUBufferUsage.INDEX);
    return {v,i,count:mesh.count};
  }
  const uniform=buffer(new Float32Array(116*4),GPUBufferUsage.UNIFORM);
  const texture=(w,h,format='rgba8unorm',mipLevelCount=1)=>gpu.createTexture({
    size:[w,h],format,mipLevelCount,usage:GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.RENDER_ATTACHMENT|GPUTextureUsage.COPY_DST});
  const speckle=texture(256,256);
  gpu.queue.writeTexture({texture:speckle},noise(),{bytesPerRow:1024},[256,256]);
  const speckleView=speckle.createView();
  const linear={minFilter:'linear',magFilter:'linear',mipmapFilter:'linear'};
  const sam=gpu.createSampler(linear);
  const wrap=gpu.createSampler({...linear,addressModeU:'repeat',addressModeV:'repeat'});
  const vb=GPUShaderStage.VERTEX|GPUShaderStage.FRAGMENT, fs=GPUShaderStage.FRAGMENT;
  const layout=gpu.createBindGroupLayout({entries:[
    {binding:0,visibility:vb,buffer:{}},
    {binding:1,visibility:fs,sampler:{}},
    {binding:2,visibility:fs,texture:{}},
    {binding:3,visibility:fs,sampler:{}},
    {binding:4,visibility:fs,texture:{}}
  ]});
  const pipelineLayout=gpu.createPipelineLayout({bindGroupLayouts:[layout]});
  const bind=image=>gpu.createBindGroup({layout,entries:[{buffer:uniform},sam,image,wrap,speckleView]
    .map((resource,binding)=>({resource,binding}))});
  const blend={
    color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
    alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'}
  };
  const cache={};
  function pipe(name,ghost=false) {
    const module=cache[name]??=gpu.createShaderModule({label:name,code:shader(name,false)});
    const target={format:name==='finish'?format:'rgba8unorm'};
    if(name==='bake'||name==='scene') target.blend=blend;
    const desc={
      label:name,layout:pipelineLayout,
      vertex:{module,entryPoint:'mainVert',buffers:[{arrayStride:64,attributes:[0,1,2,3]
        .map(shaderLocation=>({shaderLocation,format:'float32x4',offset:16*shaderLocation}))}]},
      fragment:{module,entryPoint:'mainFrag',targets:[target]}
    };
    if(name==='scene') desc.depthStencil={format:'depth24plus',depthCompare:'less-equal',depthWriteEnabled:!ghost};
    return gpu.createRenderPipelineAsync(desc);
  }
  const [bake,reduce,scene,ghost,finish]=await Promise.all([
    pipe('bake'),pipe('reduce'),pipe('scene'),pipe('scene',true),pipe('finish')
  ]);
  const begin=(enc,view,depth)=>enc.beginRenderPass({
    colorAttachments:[{view,loadOp:'clear',clearValue:[0.57,0.6,0.59,1],storeOp:'store'}],
    ...(depth?{depthStencilAttachment:{view:depth,depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'discard'}}:{})
  });
  function draw(pass,mesh,from=0,count=mesh.count) {
    pass.setVertexBuffer(0,mesh.v); pass.setIndexBuffer(mesh.i,'uint32');
    pass.drawIndexed(count,1,from);
  }
  const quad=upload(screen(0)), sky=upload(screen(4));
  const atlas=texture(sheet,sheet,'rgba8unorm',mipCount);
  const pigment=bind(atlas.createView());
  let view,depth,resolve,image,zBuffer,blocks,figure;
  return {
    type:'WebGPU',
    async prepare(marks,city,body) {
      blocks=upload(city); figure=upload(body);
      const enc=gpu.createCommandEncoder(), pens=upload(marks);
      let prev=speckleView;
      for(let i=0;i<mipCount;i++){
        const layer=atlas.createView({baseMipLevel:i,mipLevelCount:1});
        const pass=begin(enc,layer);
        pass.setPipeline(i===0?bake:reduce);
        pass.setBindGroup(0,bind(prev));
        draw(pass,i===0?pens:quad);
        pass.end();
        prev=layer;
      }
      gpu.queue.submit([enc.finish()]);
      pens.v.destroy(); pens.i.destroy();
      const err=await gpu.popErrorScope();
      if(err) throw new Error(err.message);
    },
    resize(w,h) {
      image?.destroy(); zBuffer?.destroy();
      image=texture(w,h); zBuffer=texture(w,h,'depth24plus');
      view=image.createView(); depth=zBuffer.createView(); resolve=bind(view);
    },
    render(data,ranges) {
      gpu.queue.writeBuffer(uniform,0,data);
      const enc=gpu.createCommandEncoder();
      const pass=begin(enc,view,depth);
      pass.setPipeline(scene); pass.setBindGroup(0,pigment);
      draw(pass,sky);
      pass.setVertexBuffer(0,blocks.v); pass.setIndexBuffer(blocks.i,'uint32');
      for(const r of ranges) pass.drawIndexed(r[1],1,r[0]);
      pass.setPipeline(ghost); draw(pass,figure,0,figure.count/2);
      pass.setPipeline(scene); draw(pass,figure,figure.count/2,figure.count/2);
      pass.end();
      const paper=begin(enc,context.getCurrentTexture().createView());
      paper.setPipeline(finish); paper.setBindGroup(0,resolve);
      draw(paper,quad); paper.end();
      gpu.queue.submit([enc.finish()]);
    }
  };
}

function webGL(canvas,restore) {
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false});
  if(!gl) throw Error('WebGL 2 unavailable');
  canvas.addEventListener('webglcontextlost',e=>e.preventDefault());
  canvas.addEventListener('webglcontextrestored',restore);
  const {TEXTURE_2D:T,FRAMEBUFFER:F,RENDERBUFFER:R}=gl;
  function program(name) {
    const p=gl.createProgram();
    shader(name,true).forEach((s,i)=>{
      const sh=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);
      gl.shaderSource(sh,s); gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(name+': '+gl.getShaderInfoLog(sh));
      gl.attachShader(p,sh); gl.deleteShader(sh);
    });
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    gl.useProgram(p);
    gl.uniform1i(gl.getUniformLocation(p,'randomTex'),1);
    const loc=gl.getUniformBlockIndex(p,'Frame');
    if(loc!==gl.INVALID_INDEX) gl.uniformBlockBinding(p,loc,0);
    return p;
  }
  const bake=program('bake'),scene=program('scene'),finish=program('finish');
  const uniform=gl.createBuffer();
  gl.bindBufferBase(gl.UNIFORM_BUFFER,0,uniform);
  gl.bufferData(gl.UNIFORM_BUFFER,116*16,gl.DYNAMIC_DRAW);
  function upload(mesh) {
    const vao=gl.createVertexArray(), v=gl.createBuffer(), i=gl.createBuffer();
    gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER,v);
    gl.bufferData(gl.ARRAY_BUFFER,mesh.v.subarray(0,mesh.size),gl.STATIC_DRAW);
    for(let k=0;k<4;k++){
      gl.enableVertexAttribArray(k);
      gl.vertexAttribPointer(k,4,gl.FLOAT,false,64,16*k);
    }
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,i);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,mesh.i.subarray(0,mesh.count),gl.STATIC_DRAW);
    return {vao,v,i,count:mesh.count};
  }
  function draw(mesh,from=0,count=mesh.count) {
    gl.bindVertexArray(mesh.vao);
    gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,from*4);
  }
  function texture(w,h,bytes=null,mip=false) {
    const tex=gl.createTexture();
    gl.bindTexture(T,tex);
    gl.texImage2D(T,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,bytes);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,mip?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    for(const prop of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])
      gl.texParameteri(T,prop,bytes?gl.REPEAT:gl.CLAMP_TO_EDGE);
    return tex;
  }
  const quad=upload(screen(0)), sky=upload(screen(4));
  const fbo=gl.createFramebuffer(),depth=gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE1); texture(256,256,noise());
  gl.activeTexture(gl.TEXTURE0);
  const atlas=texture(sheet,sheet,null,true);
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let city,figure,image;
  return {
    type:'WebGL 2',
    prepare(marks,blocks,body) {
      city=upload(blocks); figure=upload(body);
      gl.bindFramebuffer(F,fbo); gl.framebufferTexture2D(F,gl.COLOR_ATTACHMENT0,T,atlas,0);
      gl.viewport(0,0,sheet,sheet); gl.useProgram(bake); gl.enable(gl.BLEND);
      const pen=upload(marks);
      draw(pen);
      gl.deleteBuffer(pen.v);gl.deleteBuffer(pen.i);gl.deleteVertexArray(pen.vao);
      gl.bindFramebuffer(F,null); gl.bindTexture(T,atlas); gl.generateMipmap(T);
      if(gl.getError()!==gl.NO_ERROR) throw Error('Paint sheet could not be prepared');
    },
    resize(w,h) {
      if(image) gl.deleteTexture(image);
      image=texture(w,h); gl.viewport(0,0,w,h);
      gl.bindFramebuffer(F,fbo);
      gl.framebufferTexture2D(F,gl.COLOR_ATTACHMENT0,T,image,0);
      gl.bindRenderbuffer(R,depth); gl.renderbufferStorage(R,gl.DEPTH_COMPONENT24,w,h);
      gl.framebufferRenderbuffer(F,gl.DEPTH_ATTACHMENT,R,depth);
    },
    render(data,ranges) {
      gl.bufferSubData(gl.UNIFORM_BUFFER,0,data);
      gl.bindFramebuffer(F,fbo); gl.clear(gl.DEPTH_BUFFER_BIT|gl.COLOR_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.enable(gl.BLEND);
      gl.useProgram(scene); gl.bindTexture(T,atlas);
      draw(sky); gl.bindVertexArray(city.vao);
      for(const r of ranges) gl.drawElements(gl.TRIANGLES,r[1],gl.UNSIGNED_INT,r[0]*4);
      gl.depthMask(false); draw(figure,0,figure.count/2);
      gl.depthMask(true); draw(figure,figure.count/2,figure.count/2);
      gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
      gl.bindFramebuffer(F,null); gl.useProgram(finish); gl.bindTexture(T,image);
      draw(quad);
    }
  };
}

export async function renderer(canvas,forceGL,restore) {
  if (!forceGL && navigator.gpu) {
    const adapter=await navigator.gpu.requestAdapter().catch(()=>null);
    if(adapter) return webGPU(canvas,adapter,restore);
  }
  return webGL(canvas,restore);
}
