import {Mesh,stride,tau} from './mesh.js';
import {makeScene,underpainting} from './scene.js';
import * as figures from './figures.js';
import {shaders,depthShaders} from './pigment.js';
import {atlases,rect,lightTable,scenery,movers} from './lamplight.js';
import {Walk} from './walk.js';
import {doors} from './land.js';

const glassWidth=384,glassHeight=640;

async function image(name) {
  const img=new Image();
  img.src=new URL(name,import.meta.url);
  await img.decode();
  return img;
}
const attributes=[
  {shaderLocation:0,offset:0,format:'float32x3'},
  {shaderLocation:1,offset:12,format:'snorm8x4'},
  {shaderLocation:2,offset:16,format:'unorm8x4'},
  {shaderLocation:3,offset:20,format:'float32x2'},
  {shaderLocation:4,offset:0,format:'float32x3'},
  {shaderLocation:5,offset:12,format:'snorm8x4'},
];

async function webGPU(canvas,artwork,lost) {
  const adapter=await navigator.gpu.requestAdapter({powerPreference:'high-performance'});
  if(!adapter) return null;
  const device=await adapter.requestDevice();
  const format=navigator.gpu.getPreferredCanvasFormat();
  const usage=GPUTextureUsage, buf=GPUBufferUsage;
  const sampler=device.createSampler({
    addressModeU:'repeat',addressModeV:'repeat',magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',
  });
  const flatSampler=device.createSampler({magFilter:'linear',minFilter:'linear'});
  const textures=artwork.map(src=>{
    const w=src.width,h=src.height;
    const levels=Math.floor(Math.log2(w))+1;
    const texture=device.createTexture({size:[w,h],format:'rgba8unorm',mipLevelCount:levels,
      usage:usage.TEXTURE_BINDING|usage.COPY_DST|usage.RENDER_ATTACHMENT});
    let prev=src;
    for(let i=0;i<levels;i++) {
      const c=document.createElement('canvas');
      c.width=w>>i;c.height=h>>i;
      c.getContext('2d').drawImage(prev,0,0,c.width,c.height);
      device.queue.copyExternalImageToTexture({source:c},{texture,mipLevel:i},[c.width,c.height]);
      prev=c;
    }
    return texture.createView();
  });
  const [scene,screen,cast]=await Promise.all([...shaders(true),depthShaders(true)].map(async ([vs,fs],i)=>{
    const post=i===1;
    const vertex=device.createShaderModule({code:vs});
    const fragment=device.createShaderModule({code:fs});
    const options={layout:'auto',vertex:{module:vertex,entryPoint:'vertexMain',
      buffers:post?[]:[{arrayStride:stride,attributes:attributes.slice(0,4)},{arrayStride:stride,attributes:attributes.slice(4)}]},
      fragment:{module:fragment,entryPoint:'fragmentMain',targets:[{format:post?format:'rgba8unorm'}]},
      primitive:{topology:'triangle-list'}};
    if(!post) {
      options.depthStencil={format:'depth24plus',depthWriteEnabled:true,depthCompare:'less'};
      if(i===2) options.fragment.targets=[];
      else options.fragment.targets[0].blend={
        color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
        alpha:{srcFactor:'one',dstFactor:'one-minus-src-alpha'},
      };
    }
    return device.createRenderPipelineAsync(options);
  }));
  const ctx=canvas.getContext('webgpu');
  ctx.configure({device,format,alphaMode:'opaque'});
  device.lost.then(info=>{if(info.reason!=='destroyed') lost()});
  const group=(pipeline,resources)=>device.createBindGroup({layout:pipeline.getBindGroupLayout(0),
    entries:resources.map((resource,binding)=>({binding,resource}))});
  const uniforms=[0,1,2,3].map(()=>device.createBuffer({size:128,usage:buf.COPY_DST|buf.UNIFORM}));
  const table=lightTable();
  const pool=device.createBuffer({size:table.byteLength,usage:buf.COPY_DST|buf.UNIFORM});
  device.queue.writeBuffer(pool,0,table);
  const maps=atlases.map(({cols,rows,size})=>device.createTexture({
    size:[cols*size,rows*size],format:'depth24plus',usage:usage.RENDER_ATTACHMENT|usage.TEXTURE_BINDING,
  }).createView());
  const compare=device.createSampler({compare:'less-equal',magFilter:'linear',minFilter:'linear'});
  const shadows=uniforms.map(buffer=>device.createBindGroup({layout:cast.getBindGroupLayout(0),entries:[
    {binding:0,resource:{buffer}},{binding:1,resource:sampler},{binding:2,resource:textures[1]},
    {binding:6,resource:{buffer:pool}},
  ]}));
  // The lintels hold a view of the other hour, painted from this same 3D scene
  // into GPU memory. The two passes never sample their own render target.
  const glass=device.createTexture({size:[glassWidth,glassHeight],format,
    usage:usage.RENDER_ATTACHMENT|usage.TEXTURE_BINDING});
  const groups=uniforms.map(buffer=>group(scene,[{buffer},sampler,...textures,glass.createView(),{buffer:pool},compare,...maps]));
  let color,depth,last,encoder,pass,atlas,slice;
  return {
    name:'webgpu',table,
    buffer(data) {
      const buffer=device.createBuffer({size:data.byteLength,usage:buf.VERTEX,mappedAtCreation:true});
      new Uint8Array(buffer.getMappedRange()).set(data); buffer.unmap();
      return buffer;
    },
    resize(w,h) {
      color?.destroy();depth?.destroy();
      color=device.createTexture({size:[w,h],format:'rgba8unorm',usage:usage.RENDER_ATTACHMENT|usage.TEXTURE_BINDING});
      depth=device.createTexture({size:[w,h],format:'depth24plus',usage:usage.RENDER_ATTACHMENT});
      last=group(screen,[{buffer:uniforms[0]},flatSampler,textures[0],color.createView()]);
    },
    begin(changed) {
      if(changed) device.queue.writeBuffer(pool,0,table,0,256);
      encoder=device.createCommandEncoder();
      pass=null;
    },
    shadow(i) {
      pass?.end();
      atlas=i;
      pass=encoder.beginRenderPass({colorAttachments:[],depthStencilAttachment:{
        view:maps[i],depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'store',
      }});
      pass.setPipeline(cast);
    },
    face(id,tile) {
      slice=id;
      const r=rect(atlas,tile);
      pass.setViewport(...r,0,1);
      pass.setScissorRect(...r);
    },
    picture() {
      pass?.end();
      atlas=-1;slice=0;
      pass=encoder.beginRenderPass({
        colorAttachments:[{view:color.createView(),loadOp:'clear',clearValue:[0,0,0,0],storeOp:'store'}],
        depthStencilAttachment:{view:depth.createView(),depthLoadOp:'clear',depthClearValue:1,depthStoreOp:'discard'},
      });
      pass.setPipeline(scene);
    },
    bind(obj,u,a,b) {
      device.queue.writeBuffer(uniforms[obj],0,u);
      pass.setBindGroup(0,(atlas<0?groups:shadows)[obj]);
      pass.setVertexBuffer(0,a);pass.setVertexBuffer(1,b);
    },
    draw(first,n) {pass.draw(n,1,first,slice);},
    end(reflection) {
      pass.end();
      const p=encoder.beginRenderPass({colorAttachments:[{
        view:(reflection?glass:ctx.getCurrentTexture()).createView(),loadOp:'clear',clearValue:[0,0,0,1],storeOp:'store'}]});
      p.setPipeline(screen);p.setBindGroup(0,last);p.draw(3);p.end();
      device.queue.submit([encoder.finish()]);
    },
  };
}

function webGL(canvas,artwork,lost) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'high-performance'});
  if(!gl) throw Error('No 3D graphics context');
  canvas.addEventListener('webglcontextlost',e=>{ e.preventDefault(); lost(); });
  const [scene,screen,cast]=[...shaders(false),depthShaders(false)].map(([vs,fs],post)=>{
    const program=gl.createProgram();
    for(const [source,type] of [[vs,gl.VERTEX_SHADER],[fs,gl.FRAGMENT_SHADER]]) {
      const sh=gl.createShader(type);
      gl.shaderSource(sh,source);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(sh));
      gl.attachShader(program,sh);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    gl.uniformBlockBinding(program,gl.getUniformBlockIndex(program,'Uniforms'),0);
    if(post!==1) gl.uniformBlockBinding(program,gl.getUniformBlockIndex(program,'Pools'),1);
    for(const [i,t] of ['art','sprig','illum','frame','portal'].entries()) {
      gl.uniform1i(gl.getUniformLocation(program,t+'Map'),i);
    }
    if(post===0) for(const [i,name] of ['masonry','walkers'].entries())
      gl.uniform1i(gl.getUniformLocation(program,name),5+i);
    return program;
  });
  const slice=gl.getUniformLocation(cast,'slice');
  const table=lightTable(),pool=gl.createBuffer();
  gl.bindBufferBase(gl.UNIFORM_BUFFER,1,pool);
  gl.bufferData(gl.UNIFORM_BUFFER,table,gl.DYNAMIC_DRAW);
  const maps=atlases.map(({cols,rows,size},i)=>{
    const target=gl.createFramebuffer(),map=gl.createTexture();
    gl.activeTexture(gl.TEXTURE5+i);gl.bindTexture(gl.TEXTURE_2D,map);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.DEPTH_COMPONENT24,cols*size,rows*size);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,map,0);
    gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Shadow target');
    return target;
  });
  const uniforms=[0,1,2,3].map(()=>{
    const b=gl.createBuffer();
    gl.bindBuffer(gl.UNIFORM_BUFFER,b);gl.bufferData(gl.UNIFORM_BUFFER,128,gl.DYNAMIC_DRAW);
    return b;
  });
  artwork.forEach((img,i)=>{
    gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  });
  const mirror=gl.createFramebuffer();
  const glass=gl.createTexture();
  gl.activeTexture(gl.TEXTURE4);gl.bindTexture(gl.TEXTURE_2D,glass);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,glassWidth,glassHeight,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
  gl.bindFramebuffer(gl.FRAMEBUFFER,mirror);
  gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,glass,0);
  const target=gl.createFramebuffer(),tex=gl.createTexture(),depth=gl.createRenderbuffer();
  gl.activeTexture(gl.TEXTURE3);gl.bindTexture(gl.TEXTURE_2D,tex);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  let width,height,atlas;
  return {
    name:'webgl2',table,
    buffer(data) {
      const v=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,v);
      gl.bufferData(gl.ARRAY_BUFFER,data,gl.STATIC_DRAW);
      return v;
    },
    resize(w,h) {
      width=w;height=h;
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
      gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0);
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth);
    },
    begin(changed) {
      if(changed) {
        gl.bindBuffer(gl.UNIFORM_BUFFER,pool);
        gl.bufferSubData(gl.UNIFORM_BUFFER,0,table,0,256);
      }
      gl.enable(gl.DEPTH_TEST);
    },
    shadow(i) {
      atlas=i;
      gl.bindFramebuffer(gl.FRAMEBUFFER,maps[i]);gl.useProgram(cast);
      gl.disable(gl.SCISSOR_TEST);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.SCISSOR_TEST);
    },
    face(id,tile) {
      const r=rect(atlas,tile);
      gl.uniform1i(slice,id);
      gl.viewport(...r);gl.scissor(...r);
    },
    picture() {
      gl.disable(gl.SCISSOR_TEST);
      gl.viewport(0,0,width,height);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);gl.useProgram(scene);
      gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
      gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
    },
    bind(obj,u,a,b) {
      gl.bindBufferBase(gl.UNIFORM_BUFFER,0,uniforms[obj]);
      gl.bufferSubData(gl.UNIFORM_BUFFER,0,u);
      for(const {shaderLocation:i,format,offset} of attributes) {
        if(i===0||i===4) gl.bindBuffer(gl.ARRAY_BUFFER,i===0?a:b);
        gl.enableVertexAttribArray(i);
        const f=format.startsWith('float');
        gl.vertexAttribPointer(i,+format.at(-1),f?gl.FLOAT:i===2?gl.UNSIGNED_BYTE:gl.BYTE,!f,stride,offset);
      }
    },
    draw(first,n) {gl.drawArrays(gl.TRIANGLES,first,n);},
    end(reflection) {
      gl.disable(gl.BLEND);gl.disable(gl.DEPTH_TEST);gl.bindFramebuffer(gl.FRAMEBUFFER,reflection?mirror:null);
      gl.useProgram(screen);gl.bindBufferBase(gl.UNIFORM_BUFFER,0,uniforms[0]);gl.drawArrays(gl.TRIANGLES,0,3);
    }
  };
}

function reel(driver,make,cycles) {
  const poses=[];
  let count;
  for(let i=-1;i<cycles;i++) {
    const m=new Mesh(1,49152);
    make(m,i<0?-1:tau*i/cycles);
    if(count!==undefined&&m.count!==count) throw Error('Changing vertex order');
    count=m.count;
    poses.push(driver.buffer(m.data()));
  }
  return (i,u,origin,scale,phase,weight=1,faces)=>{
    const f=(phase%1)*cycles,j=Math.floor(f);
    const a=poses[weight<1 ? 0 : j+1];
    const b=poses[(weight<1 ? Math.round(f) : j+1)%cycles+1];
    u.set(origin,12);u.set([scale,weight<1?weight:f-j,i],16);
    driver.bind(i,u,a,b);
    if(!faces) driver.draw(0,count);
    else for(const {slice,tile} of faces) {
      driver.face(slice,tile);
      driver.draw(0,count);
    }
  };
}

export async function renderer(canvas,lost) {
  const artwork=await Promise.all([image('studies.webp'),image('sprigs.webp'),underpainting()]);
  let driver;
  if(navigator.gpu) {
    try { driver=await webGPU(canvas,artwork,lost); }
    catch(e) { console.warn('WebGPU could not start; using WebGL2.',e); }
  }
  if(!driver) driver=webGL(canvas,artwork,lost);
  const m=makeScene(),stage=driver.buffer(m.data()),ranges=m.ranges;
  const player=reel(driver,figures.woman,12);
  const pair=reel(driver,figures.bearers,10);
  const u=new Float32Array(32);
  let width=0,height=0,fixed=false,previous=[];
  canvas.dataset.renderer=driver.name;
  function paintView(view,w,h,reflection) {
    const {eye,lens,time,hero,partner,dist,pose,gait,scale}=view;
    if(width!==w||height!==h) {
      width=w;height=h;driver.resize(width,height);
    }
    u.set(eye);u.set(lens,4);u.set(time,8);
    u.set([0,0,0,0,1,0,0,dist],12);
    u.set(hero,20);u[23]=scale;u.set(partner,24);u.set([width,height,0,0],28);
    // Camera motion and breathing room for the idle painting do not change
    // the depth atlases. Only pose or world-space movement invalidates one.
    const key=[...hero,scale,pose,view.weight,...partner,gait];
    const changed=key.some((v,i)=>v!==previous[i]);
    const faces=changed?movers(driver.table,view):null;
    previous=key;
    driver.begin(changed);
    if(!fixed) {
      driver.shadow(0);driver.bind(0,u,stage,stage);
      for(const [slice,list] of scenery(ranges).entries()) {
        if(!list.length)continue;
        driver.face(slice,slice);
        for(const b of list)driver.draw(b.start,b.count);
      }
      fixed=true;
    }
    if(changed && (faces[0].length||faces[1].length)) {
      driver.shadow(1);
      player(1,u,hero,scale,pose,view.weight,faces[0]);
      pair(2,u,partner,1,gait,1,faces[1]);
      u.set([0,0,0,0,1,0,0],12);
    }
    driver.picture();driver.bind(0,u,stage,stage);
    const s=Math.sin(eye[3]), c=Math.cos(eye[3]), fov=(1+Math.abs(lens[2]))/lens[0];
    const near=[];
    for(const b of ranges) {
      const x=b.x-eye[0],z=b.z-eye[2],d=x*s+z*c;
      if(d+b.r<=0 || Math.abs(x*c-z*s)>fov*(d+b.r)+b.r) continue;
      driver.draw(b.start,b.count);
      if(!b.ground && d-b.r<dist && Math.abs(x*c-z*s)<b.r+dist*.42+1) near.push(b);
    }
    pair(2,u,partner,1,gait);
    player(1,u,hero,scale,pose,view.weight);
    if(near.length) {
      u.set([0,0,0,0,1,0,0],12);u[30]=1;
      driver.bind(3,u,stage,stage);
      for(const b of near) driver.draw(b.start,b.count);
    }
    driver.end(reflection);
  }
  const echo=new Walk();
  let heldHour=-1;
  return function draw(view) {
    if(heldHour!==view.time[2]&&doors.some(([x,z])=>Math.hypot(x-view.hero[0],z-view.hero[2])<24)) {
      heldHour=view.time[2];
      echo.reset(1-heldHour);
      paintView(echo.view(glassWidth/glassHeight),glassWidth,glassHeight,true);
    }
    paintView(view,canvas.width,canvas.height,false);
  };
}
