import {lathe,seeds,rows,columns,chamber,hz,lens,insert} from './model.mjs';

// Six rows of eight radial slices, with four spare voxels at either end.
const sliceHeight=Math.ceil(chamber.top-chamber.bottom)+8;
const atlasWidth=384,atlasHeight=6*sliceHeight;
const flakes=96,bedSize=224;
const header=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
#define COLS ${columns}
#define ROWS ${rows}
#define FLAKES ${flakes}
const float BED=${bedSize.toFixed(1)}, BED_HEIGHT=48.;
const vec3 floorUp=vec3(0.,.98558,.16918);
const vec3 floorFront=vec3(0.,-floorUp.z,floorUp.y);
float random(vec2 v){
  vec3 a=fract(vec3(v.xyx)*vec3(.1031,.11369,.13787));
  a+=dot(a,a.yzx+19.19);
  return fract((a.x+a.y)*a.z);
}
const float RADIUS=${chamber.radius}, HEAD_RADIUS=${chamber.head}, BOTTOM=${chamber.bottom.toFixed(1)},
            TOP=${chamber.top.toFixed(1)}, SHAFT=${chamber.shaft};
const ivec2 SLICE=ivec2(48,${sliceHeight});
const vec2 ATLAS=vec2(${atlasWidth},${atlasHeight});
const vec3 ORIGIN=vec3(24.,4.-BOTTOM,24.);
const vec2 FRAME=vec2(76.,164.);
const float LENS=${lens.toFixed(1)}, INSERT=${insert};
uniform highp sampler2D profile;
float wallDistance(vec2 ry){
  return textureLod(profile,(ry+vec2(0.,2.))/vec2(38.4,134.),0.).r;
}
`;
const quad=`out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(uv*2.-1.,0.,1.);
}`;
const peaks=`flat in vec3 energy;
out vec4 value;
// Count grains with audible grain-to-grain contact in alpha. RGB keeps
// peak speeds; the count distinguishes a cascade from an isolated strike.
void main(){value=vec4(energy,step(.04,energy.y)/255.);}`;
const footprint=`flat in vec2 surface;
uniform bool listen;
out vec4 value;
void main(){
  if(listen){value=vec4(0,0,surface.x,0);return;}
  vec2 q=gl_PointCoord*2.-1.;
  if(dot(q,q)>1.)discard;
  value=vec4(surface.x+surface.y*(1.-dot(q,q)),0,0,1);
}`;

async function source(name){
  const response=await fetch('./'+name);
  if(!response.ok)throw Error(name+' '+response.status);
  return response.text();
}
async function image(src){
  const img=new Image();
  img.src=src;
  await img.decode();
  return img;
}

export async function renderer(canvas,onHits){
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:true,powerPreference:'high-performance'});
  if(!gl)throw Error('WebGL 2 unavailable');
  const full=gl.getExtension('EXT_color_buffer_float');
  if(!full && !gl.getExtension('EXT_color_buffer_half_float'))throw Error('Float buffers unavailable');
  const [physics,slabs,nearest,hits,room,grinder,glass,pepper,stage,
    feed,chips,bed,grounds,facets,hdr,table,skinMap,mark]=await Promise.all([
    ...['grains.frag','volume.vert','volume.frag','hits.vert','room.glsl','grinder.glsl',
        'glass.frag','pepper.frag','stage.frag','feed.frag','chips.frag','bed.vert',
        'grounds.vert','grounds.frag'].map(source),
    ...['restaurant.webp','walnut.webp','skin.webp','imprint.svg'].map(image)
  ]);
  function program(name,vert,frag){
    const p=gl.createProgram();
    for(const [type,text] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,header+text);
      gl.compileShader(shader);
      gl.attachShader(p,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(p);
    if(!gl.getProgramParameter(p,gl.LINK_STATUS)){
      const log=gl.getAttachedShaders(p).map(s=>gl.getShaderInfoLog(s)).join('\n');
      throw Error(name+': '+gl.getProgramInfoLog(p)+log);
    }
    const uniforms=new Map();
    for(let i=0;i<gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i++){
      const {name,type}=gl.getActiveUniform(p,i);
      uniforms.set(name,{type,loc:gl.getUniformLocation(p,name)});
    }
    return (textures,values={})=>{
      gl.useProgram(p);
      let slot=0;
      for(const [key,{type,loc}] of uniforms){
        const v=values[key];
        switch(type){
          case gl.SAMPLER_2D:
            gl.activeTexture(gl.TEXTURE0+slot);
            gl.bindTexture(gl.TEXTURE_2D,textures[key]);gl.uniform1i(loc,slot++);break;
          case gl.BOOL:gl.uniform1i(loc,+v);break;
          case gl.FLOAT:gl.uniform1f(loc,v);break;
          case gl.FLOAT_VEC2:gl.uniform2fv(loc,v);break;
          case gl.FLOAT_VEC3:gl.uniform3fv(loc,v);break;
          case gl.FLOAT_MAT2:gl.uniformMatrix2fv(loc,false,v);break;
          case gl.FLOAT_MAT3:gl.uniformMatrix3fv(loc,false,v);break;
        }
      }
    };
  }
  const step=program('grains',quad,physics);
  const voxelize=program('volume',slabs,nearest);
  const reduce=program('hits',hits,peaks);
  const optics=program('glass',quad,room+grinder+glass);
  const shade=program('pepper',quad,room+pepper);
  const composite=program('stage',quad,room+stage);
  const select=program('feed',quad,feed);
  const scatter=program('break pepper',quad,chips);
  const deposit=program('pile',bed,footprint);
  const flecks=program('flakes',grounds,room+facets);

  const T=gl.TEXTURE_2D;
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  function texture(w,h,format,data=null,filter=gl.NEAREST){
    const tex=gl.createTexture();
    gl.bindTexture(T,tex);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(T,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(T,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(T,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    const channels=format===gl.R16F?gl.RED:format===gl.RG16F?gl.RG:gl.RGBA;
    gl.texImage2D(T,0,format,w,h,0,channels,format===gl.RGBA8?gl.UNSIGNED_BYTE:gl.FLOAT,data);
    return tex;
  }
  function material(img){
    const tex=gl.createTexture();
    gl.bindTexture(T,tex);
    gl.texImage2D(T,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,img);
    gl.generateMipmap(T);
    gl.texParameteri(T,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
    return tex;
  }
  const {width,height,data}=lathe();
  const profile=texture(width,height,gl.R16F,data,gl.LINEAR);
  const materials={panorama:material(hdr),wood:material(table),skin:material(skinMap),stamp:material(mark)};
  function target(w,h,textures,depth=false){
    const fb=gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,fb);
    gl.drawBuffers(Object.values(textures).map((tex,i)=>{
      const a=gl.COLOR_ATTACHMENT0+i;
      gl.framebufferTexture2D(gl.FRAMEBUFFER,a,T,tex,0);
      return a;
    }));
    if(depth){
      const z=gl.createRenderbuffer();
      gl.bindRenderbuffer(gl.RENDERBUFFER,z);
      gl.renderbufferStorage(gl.RENDERBUFFER,gl.DEPTH_COMPONENT16,w,h);
      gl.framebufferRenderbuffer(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.RENDERBUFFER,z);
    }
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Framebuffer incomplete');
    return {textures,bind(){
      gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,w,h);
    },dispose(){
      gl.deleteFramebuffer(fb);Object.values(textures).forEach(t=>gl.deleteTexture(t));
    }};
  }
  const storage=full?gl.RGBA32F:gl.RGBA16F;
  const state=[0,1].map(i=>target(columns,rows,{
    positions:texture(columns,rows,storage,i?null:seeds()),
    velocities:texture(columns,rows,storage),
    rotation:texture(columns,rows,gl.RGBA16F)
  }));
  const atlas=target(atlasWidth,atlasHeight,{
    volume:texture(atlasWidth,atlasHeight,full?gl.RG16F:gl.RGBA16F)
  },true);
  const intake=target(1,1,{meal:texture(1,1,gl.RGBA16F)});
  const solverInputs=state.map(s=>({...s.textures,profile,...intake.textures}));
  const fragments=[0,1].map(()=>target(flakes,rows*columns,{
    crumbs:texture(flakes,rows*columns,gl.RGBA16F),
    drifts:texture(flakes,rows*columns,gl.RGBA16F)
  }));
  const size=bedSize*2;
  const pile=target(size,size,{relief:texture(size,size,gl.RGBA8,null,gl.LINEAR)});
  let batch=0,sheet=0;
  const meters=target(16,1,{peaks:texture(16,1,gl.RGBA8)});
  // A single asynchronous 64-byte read per audible frame. No position or
  // velocity buffers ever leave the GPU.
  const pack=gl.PIXEL_PACK_BUFFER, buffer=gl.createBuffer(), samples=new Uint8Array(64);
  gl.bindBuffer(pack,buffer);gl.bufferData(pack,samples.length,gl.STREAM_READ);gl.bindBuffer(pack,null);
  let pending=false, fence=null;
  function audio(view,particles){
    meters.bind();
    gl.clearBufferfv(gl.COLOR,0,[0,0,0,0]);
    gl.enable(gl.BLEND);
    gl.blendEquationSeparate(gl.MAX,gl.FUNC_ADD);
    gl.blendFunc(gl.ONE,gl.ONE);
    reduce(particles,view);
    gl.drawArrays(gl.POINTS,0,rows*columns);
    // Share the blue channel: soft landings below .55, a kernel cracking
    // above .70. Both use the existing asynchronous impact readback.
    if(batch){
      deposit(fragments[sheet].textures,{listen:true});
      gl.drawArrays(gl.POINTS,0,batch*flakes);
    }
    gl.disable(gl.BLEND);
    gl.bindBuffer(pack,buffer);
    gl.readPixels(0,0,16,1,gl.RGBA,gl.UNSIGNED_BYTE,0);
    gl.bindBuffer(pack,null);
    pending=true;
  }
  function ready(){
    if(!fence)return true;
    if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false;
    gl.deleteSync(fence);fence=null;
    if(pending){
      gl.bindBuffer(pack,buffer);gl.getBufferSubData(pack,0,samples);gl.bindBuffer(pack,null);
      pending=false;onHits(samples);
    }
    return true;
  }
  let viewHeight,cache,object,pose,index=0;
  const screen=()=>gl.drawArrays(gl.TRIANGLES,0,3);
  const noKick=[0,0,0];
  function clean(){
    index=sheet=batch=0;
    state[0].bind();
    gl.bindTexture(T,state[0].textures.positions);
    gl.texSubImage2D(T,0,0,0,columns,rows,gl.RGBA,gl.FLOAT,seeds());
    const clear=[0,0,0,0];
    gl.clearBufferfv(gl.COLOR,1,clear);gl.clearBufferfv(gl.COLOR,2,clear);
    for(const f of fragments){
      f.bind();gl.clearBufferfv(gl.COLOR,0,clear);gl.clearBufferfv(gl.COLOR,1,clear);
    }
    pile.bind();gl.clearBufferfv(gl.COLOR,0,clear);
  }
  function fall(view,stroke,steps){
    // Each bite can add at most one row. An empty intake leaves the row blank.
    if(stroke.bite)batch=Math.min(rows*columns,batch+1);
    fragments[1-sheet].bind();
    gl.viewport(0,0,flakes,batch);
    scatter({...fragments[sheet].textures,...intake.textures,...pile.textures},
            {...view,...stroke,dt:steps/hz});
    screen();sheet=1-sheet;
    pile.bind();
    gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);
    deposit(fragments[sheet].textures,{listen:false});
    gl.drawArrays(gl.POINTS,0,batch*flakes);
    gl.disable(gl.BLEND);
  }
  function groundPepper(view){
    const sources={...fragments[sheet].textures,...object.textures,...pile.textures};
    gl.enable(gl.BLEND);gl.blendEquation(gl.FUNC_ADD);
    gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    flecks(sources,{...view,shadow:true});
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,batch*flakes);
    gl.clear(gl.DEPTH_BUFFER_BIT);gl.enable(gl.DEPTH_TEST);
    flecks(sources,{...view,shadow:false});
    gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,batch*flakes);
    gl.disable(gl.DEPTH_TEST);gl.disable(gl.BLEND);
  }
  function draw(view,steps,gravity,kick,audible,stroke,refill){
    if(refill)clean();
    if(stroke.bite){
      intake.bind();select(state[index].textures);screen();
    }
    if(view.height!==viewHeight){
      cache?.dispose();object?.dispose();
      const h=view.height,w=Math.round(h*76/164);
      const half=()=>texture(w,h,gl.RGBA16F);
      cache=target(w,h,{mill:half(),entrance:half(),ray:half(),glints:half()});
      object=target(w,h,{object:texture(w,h,gl.RGBA8,null,gl.LINEAR)});
      viewHeight=h;pose=null;
    }
    const force=gravity.map(g=>g*9806.65/(hz*hz));
    for(let i=0;i<steps;i++){
      state[1-index].bind();
      step(solverInputs[index],{force,kick:i===0?kick:noKick,first:i===0,bite:stroke.bite,drive:stroke.drive});
      screen();
      index=1-index;
    }
    const particles=state[index].textures;
    if(batch || stroke.bite)fall(view,stroke,steps);
    if(audible && steps)audio({...view,bite:stroke.bite},solverInputs[index]);
    if(steps || !pose){
      atlas.bind();
      gl.clearBufferfv(gl.COLOR,0,[-1,3,0,0]);gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.DEPTH_TEST);
      voxelize(particles);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP,0,4,rows*columns*11);
      gl.disable(gl.DEPTH_TEST);
    }
    const newPose=pose!==view.pose;
    if(newPose){
      cache.bind();
      optics({...materials,profile},view);screen();
      pose=view.pose;
    }
    if(steps || newPose){
      object.bind();
      shade({...materials,...cache.textures,...particles,...atlas.textures},view);screen();
    }
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,canvas.width,canvas.height);
    composite({...materials,...object.textures},view);screen();
    if(batch)groundPepper(view);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    gl.flush();
  }
  return {draw,ready};
}
