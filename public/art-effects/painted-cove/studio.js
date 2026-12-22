// One palette, two backends. The small common arithmetic subset in oil.wgsl
// is also used verbatim (apart from type spelling) on WebGL2-only devices.
const sheets=['atlas','filberts','solid','water','sky','splat','varnish']
const mesh=name=>name==='solid'||name==='water'
const size=1536
const levels=1+Math.floor(Math.log2(size))
const stride=14*4
const attribs=[[3,0],[3,12],[4,24],[4,40]]
const bristles=[0,1,2,3].map(i=>({shaderLocation:i,format:'float32x4',offset:16*i}))
const corners=[-1,-1,3,-1,-1,3]
const uniformFields=['eye','right','up','front','size']
const projection=`
  var p:vec3f = xyz;
  if(tube.w<.5) {
    p.y = tide(xyz,frame.eye.w);
  }
  let relative:vec3f = p*vec3f(1.,frame.front.w,1.)-frame.eye.xyz;
  let depth:f32 = dot(relative,frame.front.xyz);
  let x:f32 = 2.*dot(relative,frame.right.xyz)/frame.right.w;
  let y:f32 = 2.*dot(relative,frame.up.xyz)/frame.up.w;
  let clip:vec4f = vec4f(x,y,depth*1.000018-.045,depth);`
function split(src) {
  const parts=src.split(/^\/\/ ---- (\w+)\n/gm)
  const functions={}
  for(let i=1;i<parts.length;i+=2)functions[parts[i]]=parts[i+1]
  return functions
}
function wgsl(name,functions){
  const isMesh=mesh(name)
  const code=`
struct Frame { ${uniformFields.map(k=>`${k}:vec4f,`).join(' ')} }
@group(0) @binding(0) var<uniform> frame:Frame;
@group(0) @binding(1) var pigments:texture_2d<f32>;
@group(0) @binding(2) var linearRepeat:sampler;
@group(0) @binding(3) var source:texture_2d<f32>;
@group(0) @binding(4) var linearClamp:sampler;
fn paint(uv:vec2f)->vec4f {return textureSample(pigments,linearRepeat,uv);}
fn mirror(uv:vec2f)->vec4f {return textureSample(source,linearClamp,uv);}
${functions.common}
${functions.shared}
${functions[name]||''}
${name==='splat'?`
${functions.bounds}
struct Impression {
  @builtin(position) clip:vec4f,
  @location(0) dye:vec4f, @location(1) st:vec3f,
}
@vertex fn vs(@builtin(vertex_index) index:u32,@location(0) centre:vec4f,
              @location(1) axis:vec4f,@location(2) side:vec4f,@location(3) tube:vec4f)->Impression {
  if(!inside(centre,axis,side)){return Impression(vec4f(0.,0.,-1.,1.),vec4f(0.),vec3f(0.));}
  let corner=vec2f(f32(index&1u),f32(index>>1u))*2.-vec2f(1.);
  ${functions.ellipsoid}
  return Impression(clip,dye,st);
}
@fragment fn fs(s:Impression)->@location(0) vec4f {return splat(s.dye,s.st);}`:`
struct Surface {
  @builtin(position) clip:vec4f,
  ${isMesh?`@location(0) xyz:vec3f, @location(1) n:vec3f,
             @location(2) tube:vec4f, @location(3) st:vec4f,`:'@location(0) uv:vec2f,'}
}
${isMesh?`
@vertex fn vs(@location(0) xyz:vec3f,@location(1) n:vec3f,@location(2) tube:vec4f,@location(3) st:vec4f)->Surface {
  ${projection}
  return Surface(clip,p,n,tube,st);
}
@fragment fn fs(s:Surface)->@location(0) vec4f {
  let color = ${name}(s.xyz,s.n,s.tube,s.st,s.clip.xy/frame.size.xy);
  if(frame.front.w < 0.) {
    if(s.xyz.y < 0.){discard;}
    return vec4f(color.rgb,1.);
  }
  return color;
}`:`
@vertex fn vs(@builtin(vertex_index) index:u32)->Surface {
  let v = array<vec2f,3>(vec2f(-1.,-1.),vec2f(3.,-1.),vec2f(-1.,3.))[index];
  return Surface(vec4f(v,1.,1.),v*vec2f(.5,-.5)+vec2f(.5));
}
@fragment fn fs(s:Surface)->@location(0) vec4f {
  return ${name==='down'?'mirror':name}(s.uv);
}`}`}
`
  return code
}
const glsl=src=>src
  .replace(/fn (\w+)\((.*?)\)\s*->\s*(\w+)/g,(_,name,params,type)=>
    `${type} ${name}(${params.replace(/(\w+):(\w+)/g,'$2 $1')})`)
  .replace(/(?:let|var) (\w+):(\w+)/g,'$2 $1')
  .replace(/\bvec([234])f\b/g,'vec$1').replace(/\bf32\b/g,'float').replace(/\bi32\b/g,'int')
  .replace(/\batan2\b/g,'atan')
function glProgram(gl,name,functions) {
  const program=gl.createProgram()
  const isMesh=mesh(name)
  const start=`#version 300 es
precision highp float;
struct Frame {${uniformFields.map(k=>`vec4 ${k};`).join(' ')}};
uniform Frame frame;
`
  const paint=name==='splat'
  const vary=paint?'OUT vec4 wet; OUT vec3 point;':
    isMesh?'OUT vec3 pos; OUT vec3 n; OUT vec4 tube; OUT vec4 st;':'OUT vec2 uv;'
  function attach(type,src){
    const sh=gl.createShader(type)
    gl.shaderSource(sh,src)
    gl.compileShader(sh)
    if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw new Error(name+': '+gl.getShaderInfoLog(sh))
    gl.attachShader(program,sh)
    gl.deleteShader(sh)
  }
  attach(gl.VERTEX_SHADER,start+glsl(functions.shared)+vary.replaceAll('OUT','out')+
    (paint?`
${glsl(functions.bounds)}
uniform highp sampler2D impressions;
void main(){
  // Each instance is a page of 512 quads. Even a software WebGL driver
  // that expands every instance into a draw sees only a few hundred.
  ivec2 addr=ivec2(gl_VertexID & ~3,gl_InstanceID);
  vec4 centre=texelFetch(impressions,addr,0);
  vec4 axis=texelFetchOffset(impressions,addr,0,ivec2(1,0));
  vec4 side=texelFetchOffset(impressions,addr,0,ivec2(2,0));
  vec4 tube=texelFetchOffset(impressions,addr,0,ivec2(3,0));
  if(centre.w==0.||!inside(centre,axis,side)){gl_Position=vec4(0.,0.,-2.,1.);return;}
  vec2 corner=vec2(gl_VertexID&1,(gl_VertexID>>1)&1)*2.-1.;
  ${glsl(functions.ellipsoid)}
  wet=dye; point=st;
  gl_Position=vec4(clip.x,-clip.y,2.*clip.z-clip.w,clip.w);
}`:isMesh?`
layout(location=0) in vec3 xyz; layout(location=1) in vec3 normal;
layout(location=2) in vec4 pigment; layout(location=3) in vec4 stroke;
void main() {
  tube=pigment;
  ${glsl(projection)}
  pos=p; n=normal; st=stroke;
  gl_Position=vec4(clip.x,-clip.y,2.*clip.z-clip.w,clip.w);
}`:`
void main() {
  vec2 v=vec2[3](vec2(${corners.slice(0,2)}),vec2(${corners.slice(2,4)}),vec2(${corners.slice(4)}))[gl_VertexID];
  uv=v*vec2(.5,-.5)+vec2(.5);
  gl_Position=vec4(v.x,${name==='varnish'?'':'-'}v.y,1.,1.);
}`))
  attach(gl.FRAGMENT_SHADER,start+glsl(functions.shared)+vary.replaceAll('OUT','in')+`
out vec4 color;
uniform sampler2D pigmentMap, source;
vec4 paint(vec2 q) {return texture(pigmentMap,q);}
vec4 mirror(vec2 q) {return texture(source,q);}
${glsl(functions.common+functions[name])}
void main(){
  ${paint?'color=splat(wet,point);':isMesh?`color=${name}(pos,n,tube,st,gl_FragCoord.xy/frame.size.xy);
  if(frame.front.w<0.){if(pos.y<0.) discard; color.a=1.;}`:`color=${name}(uv);`}
}`)
  gl.linkProgram(program)
  if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw new Error(name+': '+gl.getProgramInfoLog(program))
  const loc=key=>gl.getUniformLocation(program,key)
  gl.useProgram(program)
  gl.uniform1i(loc('pigmentMap'),0)
  gl.uniform1i(loc('source'),1)
  gl.uniform1i(loc('impressions'),2)
  return {program,locations:uniformFields.map(k=>loc('frame.'+k))}
}

async function webGPU(canvas,adapter,world,src,onLost){
  const device=await adapter.requestDevice()
  let live=true
  const close=()=>{ live=false; device.destroy() }
  device.lost.then(info=>{if(live)onLost(info.message||'Device lost')})
  device.addEventListener('uncapturederror',ev=>{if(live)onLost(ev.error.message)})
  try {
    const ctx=canvas.getContext('webgpu')
    const format=navigator.gpu.getPreferredCanvasFormat()
    ctx.configure({device,format,alphaMode:'opaque'})
    const color='rgba8unorm'
    const depth='depth24plus'
    const buf=(array,usage)=>{
      const buffer=device.createBuffer({size:array.byteLength,usage:usage|GPUBufferUsage.COPY_DST})
      device.queue.writeBuffer(buffer,0,array)
      return buffer
    }
    const vb=buf(world.vertices,GPUBufferUsage.VERTEX)
    const oil=buf(world.marks,GPUBufferUsage.VERTEX)
    const ib=buf(world.indices,GPUBufferUsage.INDEX)
    const frame=buf(new Float32Array(20),GPUBufferUsage.UNIFORM)
    const flip=buf(new Float32Array(20),GPUBufferUsage.UNIFORM)
    const tile=device.createSampler({addressModeU:'repeat',addressModeV:'repeat',magFilter:'linear',minFilter:'linear',mipmapFilter:'linear',maxAnisotropy:2})
    const smooth=device.createSampler({magFilter:'linear',minFilter:'linear'})
    const frag=GPUShaderStage.FRAGMENT
    const layout=device.createBindGroupLayout({entries:[
      {binding:0,visibility:frag|GPUShaderStage.VERTEX,buffer:{}},
      {binding:1,visibility:frag,texture:{}},{binding:2,visibility:frag,sampler:{}},
      {binding:3,visibility:frag,texture:{}},{binding:4,visibility:frag,sampler:{}}
    ]})
    const pipelineLayout=device.createPipelineLayout({bindGroupLayouts:[layout]})
    const dab=device.createSampler({magFilter:'linear',minFilter:'linear',mipmapFilter:'linear'})
    const use=(uniform,paint,source,sampler=tile)=>device.createBindGroup({layout,entries:
      [{buffer:uniform},paint,sampler,source,smooth].map((resource,binding)=>({binding,resource}))})
    const pipelines={}
    await Promise.all([...sheets,'down'].map(async name=>{
      const module=device.createShaderModule({label:name,code:wgsl(name,src)})
      if(module.getCompilationInfo){
        const result=await module.getCompilationInfo()
        const errors=result.messages.filter(m=>m.type==='error')
        if(errors.length)throw new Error(`${name}: `+errors.map(m=>`${m.lineNum} ${m.message}`).join('\n'))
      }
      const wet=name==='splat'
      const blend=name==='water'||wet?{
        color:{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'},
        alpha:wet?{srcFactor:'src-alpha',dstFactor:'one-minus-src-alpha'}:{srcFactor:'zero',dstFactor:'one'}
      }:undefined
      pipelines[name]=await device.createRenderPipelineAsync({
        label:name,layout:pipelineLayout,
        primitive:{topology:wet?'triangle-strip':'triangle-list'},
        vertex:{module,entryPoint:'vs',buffers:wet?[{
          arrayStride:64,stepMode:'instance',attributes:bristles
        }]:mesh(name)?[{
          arrayStride:stride,attributes:attribs.map(([n,offset],shaderLocation)=>({shaderLocation,offset,format:`float32x${n}`}))
        }]:[]},
        fragment:{module,entryPoint:'fs',targets:[{format:name==='varnish'?format:color,blend}]},
        depthStencil:mesh(name)||name==='sky'||wet?{format:depth,depthWriteEnabled:mesh(name),depthCompare:'less-equal'}:undefined
      })
    }))
    const texture=(w,h,isDepth=false,mipLevelCount=1)=>device.createTexture({size:[w,h],mipLevelCount,
      format:isDepth?depth:color,usage:GPUTextureUsage.RENDER_ATTACHMENT|(isDepth?0:GPUTextureUsage.TEXTURE_BINDING)})
    const unused=texture(1,1).createView()
    function begin(command,view,z){
      return command.beginRenderPass({
        colorAttachments:[{view,clearValue:[0,0,0,0],loadOp:'clear',storeOp:'store'}],
        depthStencilAttachment:z?{view:z,depthClearValue:1,depthLoadOp:'clear',depthStoreOp:'discard'}:undefined
      })
    }
    const setup=device.createCommandEncoder()
    function bake(name,count){
      const paint=texture(size,size,false,count)
      const mip=i=>paint.createView({baseMipLevel:i,mipLevelCount:1})
      for(let i=0;i<count;i++){
        const pass=begin(setup,mip(i))
        pass.setPipeline(i?pipelines.down:pipelines[name])
        pass.setBindGroup(0,use(frame,unused,i?mip(i-1):unused))
        pass.draw(3)
        pass.end()
      }
      return paint.createView()
    }
    const paintView=bake('atlas',levels)
    const strokes=use(frame,bake('filberts',6),unused,dab)
    device.queue.submit([setup.finish()])
    let targets=[],water,scene,final,reflected,zReflection,main,zMain
    const resize=(w,h)=>{
      for(const target of targets)target.destroy()
      targets=[]
      const make=(w,h,z)=>{const a=texture(w,h,z);targets.push(a);return a.createView()}
      reflected=make(w>>1,h>>1,false)
      zReflection=make(w>>1,h>>1,true)
      main=make(w,h,false)
      zMain=make(w,h,true)
      water=use(flip,paintView,unused)
      scene=use(frame,paintView,reflected)
      final=use(frame,paintView,main)
    }
    const draw=data=>{
      const command=device.createCommandEncoder()
      device.queue.writeBuffer(frame,0,data)
      data[15]=-1
      device.queue.writeBuffer(flip,0,data)
      data[15]=1
      function coast(pass,group){
        pass.setPipeline(pipelines.solid)
        pass.setVertexBuffer(0,vb)
        pass.setIndexBuffer(ib,'uint32')
        pass.setBindGroup(0,group)
        pass.drawIndexed(world.land)
      }
      let pass=begin(command,reflected,zReflection)
      coast(pass,water)
      pass.end()
      pass=begin(command,main,zMain)
      coast(pass,scene)
      pass.setPipeline(pipelines.sky)
      pass.draw(3)
      pass.setPipeline(pipelines.water)
      pass.drawIndexed(world.indices.length-world.land,1,world.land)
      pass.setPipeline(pipelines.splat)
      pass.setBindGroup(0,strokes)
      pass.setVertexBuffer(0,oil)
      pass.draw(4,world.marks.length/16)
      pass.end()
      pass=begin(command,ctx.getCurrentTexture().createView())
      pass.setPipeline(pipelines.varnish)
      pass.setBindGroup(0,final)
      pass.draw(3)
      pass.end()
      device.queue.submit([command.finish()])
    }
    return {name:'webgpu',resize,draw,close}
  } catch (err) { close(); throw err }
}

function webGL(canvas,world,src,onLost){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false})
  if(!gl)throw new Error('WebGL 2 unavailable')
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();onLost('WebGL context lost')},{once:true})
  const programs=Object.fromEntries(sheets.map(n=>[n,glProgram(gl,n,src)]))
  const upload=(target,array)=>{
    gl.bindBuffer(target,gl.createBuffer())
    gl.bufferData(target,array,gl.STATIC_DRAW)
  }
  upload(gl.ARRAY_BUFFER,world.vertices)
  upload(gl.ELEMENT_ARRAY_BUFFER,world.indices)
  attribs.forEach(([k,o],i)=>{
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i,k,gl.FLOAT,false,stride,o)
  })
  const oil=gl.createVertexArray()
  gl.bindVertexArray(oil)
  const page=512,pages=Math.ceil(world.marks.length/(page*16))
  const quads=new Uint16Array(page*6)
  for(let i=0;i<page;i++){
    const n=4*i
    quads.set([n,n+1,n+2,n+2,n+1,n+3],6*i)
  }
  upload(gl.ELEMENT_ARRAY_BUFFER,quads)
  gl.activeTexture(gl.TEXTURE2)
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture())
  gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA32F,page*4,pages)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.NEAREST)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.NEAREST)
  const full=(pages-1)*page*16
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,page*4,pages-1,gl.RGBA,gl.FLOAT,world.marks)
  gl.texSubImage2D(gl.TEXTURE_2D,0,0,pages-1,(world.marks.length-full)/4,1,
                   gl.RGBA,gl.FLOAT,world.marks,full)
  gl.bindVertexArray(null)
  gl.depthFunc(gl.LEQUAL)
  gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
  const bind=(n,tex)=>{
    gl.activeTexture(gl.TEXTURE0+n)
    gl.bindTexture(gl.TEXTURE_2D,tex)
  }
  function target(w,h,atlas=0){
    const fb=gl.createFramebuffer(),tex=gl.createTexture()
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb)
    bind(1,tex)
    gl.texStorage2D(gl.TEXTURE_2D,atlas||1,gl.RGBA8,w,h)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,atlas?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR)
    for(const dir of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T]){
      gl.texParameteri(gl.TEXTURE_2D,dir,atlas?gl.REPEAT:gl.CLAMP_TO_EDGE)
    }
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,tex,0)
    let depth
    if(!atlas){
      depth=gl.createRenderbuffer()
      gl.bindRenderbuffer(gl.RENDERBUFFER,depth)
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT24,w,h)
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,depth)
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw new Error('Incomplete render target')
    return {fb,tex,w,h,free(){gl.deleteTexture(tex);gl.deleteFramebuffer(fb);if(depth)gl.deleteRenderbuffer(depth)}}
  }
  const use=(name,data)=>{
    const {program,locations}=programs[name]
    gl.useProgram(program)
    if(data)locations.forEach((loc,i)=>{if(loc)gl.uniform4fv(loc,data,i*4,4)})
  }
  function bake(name,count){
    const {tex,fb}=target(size,size,count)
    bind(1,null)
    use(name)
    gl.viewport(0,0,size,size)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.deleteFramebuffer(fb)
    bind(0,tex)
    gl.generateMipmap(gl.TEXTURE_2D)
    return tex
  }
  const strokes=bake('filberts',6)
  const pigment=bake('atlas',levels)
  const ext=gl.getExtension('EXT_texture_filter_anisotropic')
  if(ext)gl.texParameterf(gl.TEXTURE_2D,ext.TEXTURE_MAX_ANISOTROPY_EXT,2)
  let main,reflected
  const resize=(w,h)=>{
    main?.free();reflected?.free()
    main=target(w,h)
    reflected=target(w>>1,h>>1)
  }
  const draw=data=>{
    gl.enable(gl.DEPTH_TEST)
    const coast=(target,sign,source)=>{
      gl.bindFramebuffer(gl.FRAMEBUFFER,target.fb)
      gl.viewport(0,0,target.w,target.h)
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT)
      data[15]=sign
      bind(1,source)
      use('solid',data)
      gl.drawElements(gl.TRIANGLES,world.land,gl.UNSIGNED_INT,0)
    }
    coast(reflected,-1,null)
    coast(main,1,reflected.tex)
    use('sky',data)
    gl.depthMask(false)
    gl.drawArrays(gl.TRIANGLES,0,3)
    use('water',data)
    gl.depthMask(true)
    gl.enable(gl.BLEND)
    gl.drawElements(gl.TRIANGLES,world.indices.length-world.land,gl.UNSIGNED_INT,world.land*4)
    gl.depthMask(false)
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA)
    use('splat',data)
    bind(0,strokes)
    gl.bindVertexArray(oil)
    gl.drawElementsInstanced(gl.TRIANGLES,quads.length,gl.UNSIGNED_SHORT,0,pages)
    gl.bindVertexArray(null)
    bind(0,pigment)
    gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE)
    gl.disable(gl.BLEND)
    gl.depthMask(true)
    gl.disable(gl.DEPTH_TEST)
    gl.bindFramebuffer(gl.FRAMEBUFFER,null)
    gl.viewport(0,0,main.w,main.h)
    bind(1,main.tex)
    use('varnish',data)
    gl.drawArrays(gl.TRIANGLES,0,3)
  }
  return {name:'webgl2',resize,draw,close(){}}
}

export async function studio(canvas,world,allowGPU,onLost){
  const response=await fetch('./oil.wgsl?oil2')
  if(!response.ok)throw new Error(`Paint data: ${response.status}`)
  const src=split(await response.text())
  if(allowGPU&&navigator.gpu){
    const adapter=await navigator.gpu.requestAdapter().catch(()=>null)
    if(adapter)return webGPU(canvas,adapter,world,src,onLost)
  }
  return webGL(canvas,world,src,onLost)
}
