import {webGLShaders,webGPUShaders} from './paint.js'
import {Mesh,hypot,max,min,minus} from './base.js'
import {roadster,lamps} from './car.js'
import {landscape} from './world.js'

function geometry(){
  const world=landscape()
  const car=new Mesh()
  roadster(car)
  const vertices=new Float32Array((world.count+car.count)*12)
  vertices.set(car.v.subarray(0,car.count*12))
  vertices.set(world.v.subarray(0,world.count*12),car.count*12)
  for(const b of world.batches)b.start+=car.count
  return {batches:world.batches,vertices,count:car.count}
}
const dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2]
// Group adjacent visible spans so the world is still only a few draw calls.
function visibility(batches,count,eye,forward,right,up,lens){
  const spans=[[0,count]]
  const h=(1+Math.abs(lens[2]))/lens[0], v=(1+Math.abs(lens[3]))/lens[1]
  const k=hypot(1,h), l=hypot(1,v)
  for(const b of batches){
    let p=minus(b.center,eye),d=dot(p,forward),r=b.radius
    if(d+r<=0||d-r>b.range||Math.abs(dot(p,right))>h*d+k*r||Math.abs(dot(p,up))>v*d+l*r)continue
    let last=spans[spans.length-1]
    if(last[0]+last[1]===b.start)last[1]+=b.count
    else spans.push([b.start,b.count])
  }
  return spans
}
function webgl(canvas,ink,vertices){
  const g=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
  if(!g)throw Error('This view needs WebGPU or WebGL 2.')
  const programs=webGLShaders().map(([vs,fs])=>{
    const p=g.createProgram()
    for(const [type,src] of [[g.VERTEX_SHADER,vs],[g.FRAGMENT_SHADER,fs]]){
      const s=g.createShader(type)
      g.shaderSource(s,src);g.compileShader(s)
      if(!g.getShaderParameter(s,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(s))
      g.attachShader(p,s);g.deleteShader(s)
    }
    g.linkProgram(p)
    if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p))
    g.useProgram(p)
    g.uniform1i(g.getUniformLocation(p,'ink'),0)
    g.uniform1i(g.getUniformLocation(p,'image'),1)
    return {p,loc:g.getUniformLocation(p,'u[0]')}
  })
  const T=g.TEXTURE_2D,F=g.FRAMEBUFFER,R=g.RENDERBUFFER
  const b=g.createBuffer()
  g.bindBuffer(g.ARRAY_BUFFER,b)
  g.bufferData(g.ARRAY_BUFFER,vertices,g.STATIC_DRAW)
  for(let i=0;i<3;i++){
    g.enableVertexAttribArray(i)
    g.vertexAttribPointer(i,4,g.FLOAT,false,48,i*16)
  }
  g.bindTexture(T,g.createTexture())
  g.pixelStorei(g.UNPACK_COLORSPACE_CONVERSION_WEBGL,g.NONE)
  g.texImage2D(T,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,ink)
  g.generateMipmap(T)
  g.texParameteri(T,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
  g.activeTexture(g.TEXTURE1)
  const frame=g.createFramebuffer(),resolve=g.createFramebuffer()
  const color=g.createTexture(),depth=g.createRenderbuffer(),ms=g.createRenderbuffer()
  const samples=min(g.getParameter(g.MAX_SAMPLES),4)
  g.depthFunc(g.LEQUAL)
  g.disable(g.DITHER)
  let width=0,height=0
  function resize(w,h){
    width=w;height=h
    g.viewport(0,0,w,h)
    g.bindTexture(T,color)
    g.texImage2D(T,0,g.RGBA8,w,h,0,g.RGBA,g.UNSIGNED_BYTE,null)
    for(const [k,v] of [[g.TEXTURE_MIN_FILTER,g.LINEAR],[g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE],[g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE]])g.texParameteri(T,k,v)
    g.bindFramebuffer(F,resolve)
    g.framebufferTexture2D(F,g.COLOR_ATTACHMENT0,T,color,0)
    g.bindFramebuffer(F,frame)
    for(const [buf,format,attachment] of [[depth,g.DEPTH_COMPONENT24,g.DEPTH_ATTACHMENT],[ms,g.RGBA8,g.COLOR_ATTACHMENT0]]){
      g.bindRenderbuffer(R,buf)
      g.renderbufferStorageMultisample(R,samples,format,w,h)
      g.framebufferRenderbuffer(F,attachment,R,buf)
    }
    if(g.checkFramebufferStatus(F)!==g.FRAMEBUFFER_COMPLETE)throw Error('No multisample target')
  }
  return {api:'WebGL 2',draw(u,spans){
    const w=canvas.width,h=canvas.height
    if(w!==width||h!==height)resize(w,h)
    function use(i){
      let {p,loc}=programs[i]
      g.useProgram(p);g.uniform4fv(loc,u)
    }
    g.bindFramebuffer(F,frame);g.enable(g.DEPTH_TEST)
    g.clear(g.COLOR_BUFFER_BIT|g.DEPTH_BUFFER_BIT)
    use(0)
    for(const [first,count] of spans)g.drawArrays(g.TRIANGLES,first,count)
    use(1);g.drawArrays(g.TRIANGLES,0,3)
    g.bindFramebuffer(g.DRAW_FRAMEBUFFER,resolve)
    g.blitFramebuffer(0,0,w,h,0,0,w,h,g.COLOR_BUFFER_BIT,g.NEAREST)
    g.invalidateFramebuffer(g.READ_FRAMEBUFFER,[g.COLOR_ATTACHMENT0,g.DEPTH_ATTACHMENT])
    g.bindFramebuffer(F,null);g.disable(g.DEPTH_TEST)
    use(2);g.drawArrays(g.TRIANGLES,0,3)
  }}
}

async function webgpu(canvas,ink,vertices,adapter,lost,format){
  const device=await adapter.requestDevice()
  const module=device.createShaderModule({code:webGPUShaders()})
  const errors=(await module.getCompilationInfo()).messages.filter(m=>m.type==='error')
  if(errors.length){device.destroy();throw Error(errors.map(e=>e.lineNum+' '+e.message).join('\n'))}
  const makeBuffer=(size,usage)=>device.createBuffer({size,usage:usage|GPUBufferUsage.COPY_DST})
  const data=makeBuffer(vertices.byteLength,GPUBufferUsage.VERTEX)
  device.queue.writeBuffer(data,0,vertices)
  const uniform=makeBuffer(12*16,GPUBufferUsage.UNIFORM)
  const sample=device.createSampler({minFilter:'linear',magFilter:'linear',mipmapFilter:'linear',addressModeU:'repeat',addressModeV:'repeat'})
  const texture=(w,h,fmt='rgba8unorm',sampleCount=1,levels=1)=>device.createTexture({
    size:[w,h],format:fmt,sampleCount,mipLevelCount:levels,usage:GPUTextureUsage.RENDER_ATTACHMENT|
      (sampleCount===1?GPUTextureUsage.TEXTURE_BINDING|GPUTextureUsage.COPY_DST:0)
  })
  const paint=texture(ink.width,ink.height,'rgba8unorm',1,11)
  if(ink.data)device.queue.writeTexture({texture:paint},ink.data,{bytesPerRow:ink.width*4},[ink.width,ink.height])
  else device.queue.copyExternalImageToTexture({source:ink},{texture:paint},[ink.width,ink.height])
  const mm=device.createShaderModule({code:`
    @group(0) @binding(0) var ink: texture_2d<f32>;
    @group(0) @binding(1) var pen: sampler;
    @vertex fn vert(@builtin(vertex_index) id:u32) -> @builtin(position) vec4f {
      return vec4f(vec2f(f32((id<<1u)&2u), f32(id&2u))*2.0-vec2f(1.0),0.0,1.0);
    }
    @fragment fn frag(@builtin(position)p:vec4f) -> @location(0) vec4f {
      return textureSampleLevel(ink,pen,p.xy*2.0/vec2f(textureDimensions(ink,0)),0.0);
    }`})
  const down=await device.createRenderPipelineAsync({layout:'auto',vertex:{module:mm,entryPoint:'vert'},fragment:{module:mm,entryPoint:'frag',targets:[{format:'rgba8unorm'}]}})
  const cmd=device.createCommandEncoder()
  const layer=i=>paint.createView({baseMipLevel:i,mipLevelCount:1})
  for(let i=1;i<11;i++){
    const pass=cmd.beginRenderPass({colorAttachments:[{view:layer(i),loadOp:'clear',storeOp:'store'}]})
    pass.setPipeline(down)
    pass.setBindGroup(0,device.createBindGroup({layout:down.getBindGroupLayout(0),entries:[{binding:0,resource:layer(i-1)},{binding:1,resource:sample}]}))
    pass.draw(3);pass.end()
  }
  device.queue.submit([cmd.finish()])
  const pipelines=await Promise.all(['scene','background','post'].map((entryPoint,i)=>device.createRenderPipelineAsync({
    layout:'auto',
    vertex:{module,entryPoint:i?'screen':'vertex',buffers:i?[]:[{arrayStride:48,attributes:[0,1,2].map(k=>({format:'float32x4',offset:k*16,shaderLocation:k}))}]},
    fragment:{module,entryPoint,targets:[{format:i===2?format:'rgba8unorm'}]},
    multisample:{count:i===2?1:4},
    depthStencil:i===2?undefined:{format:'depth24plus',depthWriteEnabled:true,depthCompare:'less-equal'}
  })))
  const ctx=canvas.getContext('webgpu')
  ctx.configure({device,format,alphaMode:'opaque'})
  device.lost.then(lost)
  device.addEventListener('uncapturederror',e=>{console.error(e.error.message);lost()})
  let depth,color,resolved,groups
  function resize(w,h){
    for(let tex of [depth,color,resolved])tex?.destroy()
    depth=texture(w,h,'depth24plus',4);color=texture(w,h,'rgba8unorm',4);resolved=texture(w,h)
    const entries=[{binding:0,resource:{buffer:uniform}},{binding:1,resource:sample},{binding:2,resource:paint.createView()},{binding:3,resource:resolved.createView()}]
    groups=pipelines.map((p,i)=>device.createBindGroup({layout:p.getBindGroupLayout(0),entries:entries.slice(0,i===2?4:3)}))
  }
  return {api:'WebGPU',draw(u,spans){
    if(canvas.width!==color?.width||canvas.height!==color?.height)resize(canvas.width,canvas.height)
    device.queue.writeBuffer(uniform,0,u)
    const encoder=device.createCommandEncoder()
    let pass=encoder.beginRenderPass({
      colorAttachments:[{view:color.createView(),resolveTarget:resolved.createView(),loadOp:'clear',storeOp:'discard'}],
      depthStencilAttachment:{view:depth.createView(),depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}
    })
    function use(i){pass.setPipeline(pipelines[i]);pass.setBindGroup(0,groups[i])}
    use(0);pass.setVertexBuffer(0,data)
    for(const [first,count] of spans)pass.draw(count,1,first)
    use(1);pass.draw(3);pass.end()
    pass=encoder.beginRenderPass({colorAttachments:[{view:ctx.getCurrentTexture().createView(),loadOp:'clear',storeOp:'store'}]})
    use(2);pass.draw(3);pass.end()
    device.queue.submit([encoder.finish()])
  }}
}

export async function engine(canvas,inkURL,forceGL,lost){
  const loaded=fetch(inkURL).then(r=>r.blob()).then(b=>createImageBitmap(b))
    .catch(async()=>{
      const bitmap=new Image()
      bitmap.src=inkURL
      await bitmap.decode()
      return bitmap
    })
  const adapter=!forceGL&&navigator.gpu?await navigator.gpu.requestAdapter().catch(()=>null):null
  return renderer(canvas,loaded,adapter,lost,adapter?navigator.gpu.getPreferredCanvasFormat():null)
}

export async function renderer(canvas,loaded,adapter,lost,format){
  const {vertices,batches,count}=geometry()
  const ink=await loaded
  let backend
  if(adapter){
    try{backend=await webgpu(canvas,ink,vertices,adapter,lost,format)}
    catch(error){if(ink.data)throw error;console.warn('GPU fallback',error.message)}
  }
  if(!backend)backend=webgl(canvas,ink,vertices)
  ink.close?.()
  return {api:backend.api,render(camera,vehicle,time){
    const {eye,right,above,gaze,lens,driver}=camera
    const {p,x,y,z,spin,brake,steer,speed,rpm}=vehicle
    const w=canvas.width,h=canvas.height
    const spots=lamps.map(center=>{
      const q=p.map((v,i)=>v-eye[i]+center[0]*x[i]+center[1]*y[i]+center[2]*z[i])
      const d=dot(q,gaze)
      return [0.5+0.5*(lens[0]*dot(q,right)/d+lens[2]),0.5+0.5*(lens[1]*dot(q,above)/d+lens[3]),
        .055*w*lens[0]/max(.1,d),d>0?max(0,-dot(gaze,z)):0]
    })
    const u=new Float32Array([...eye,time,...right,speed,...above,rpm,...gaze,0,...lens,...p,steer,...x,spin,...y,brake,...z,driver?1:0,w,h,min(1290,max(w,h)*.733),0,...spots.flat()])
    backend.draw(u,visibility(batches,count,eye,gaze,right,above,lens))
  }}
}
