// Lengths are in simulation cells, velocities in cells per fixed tick.
const grid=416,rate=144,centre=[.424,.534],bubbles=122;
const header=`#version 300 es
precision highp float;
precision highp int;
precision highp sampler2D;
const float GRID=${grid}.;
const vec2 CENTRE=vec2(${centre}),X=vec2(1.,0),Y=vec2(0,1.);
uniform vec2 dims,origin,extent;
float sq(float x){return x*x;}
float depthOf(float x){return clamp(11.4-13.15*x,.36,9.);}
vec4 at(sampler2D src,vec2 p){return textureLod(src,p/dims,0.);}
float border(vec2 p){
  vec2 d=min(p,dims-p);
  return 1.-smoothstep(0.,14.,min(d.x,d.y));
}
vec2 plane(vec2 screen){
  vec2 s=(screen-.5)*extent;
  return s*vec2(1.,1.25)/(1.+.5*s.y);
}
`;
const fullscreen=`out vec2 uv;
void main(){
  uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(2.*uv-1.,0,1);
}`;

async function file(name){
  if(name.endsWith('.webp')){
    const image=new Image();
    image.src='./'+name;await image.decode();
    return image;
  }
  const response=await fetch('./'+name);
  if(!response.ok)throw Error(`${name}: ${response.status}`);
  return response.text();
}

export async function river(canvas,listen){
  const gl=canvas.getContext('webgl2',{alpha:false,depth:false,antialias:false});
  if(!gl || !(gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')))
    throw Error('Float colour buffers unavailable');
  const [bed,move,mass,skin,light,ears,advect,beads,bubblesFrag,...photos]=await Promise.all([
    'channel.frag','current.frag','level.frag','surface.frag','light.frag','microphone.frag',
    'tracers.frag','beads.vert','beads.frag','relief.webp','gravel.webp','canopy.webp'
  ].map(file));

  const tex=gl.TEXTURE_2D,fb=gl.FRAMEBUFFER;
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  const params={fingers:new Float32Array(16),push:new Float32Array(12),count:0,time:0};
  // Bind only uniforms actually read by a pass. Texture roles (in particular
  // the two particle buffers) can change between dispatches.
  const textures={};
  function program(label,frag,vert=fullscreen){
    const prog=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vert],[gl.FRAGMENT_SHADER,frag]]){
      const sh=gl.createShader(type);
      gl.shaderSource(sh,header+src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(`${label}: ${gl.getShaderInfoLog(sh)}`);
      gl.attachShader(prog,sh);gl.deleteShader(sh);
    }
    gl.linkProgram(prog);
    if(!gl.getProgramParameter(prog,gl.LINK_STATUS))throw Error(`${label}: ${gl.getProgramInfoLog(prog)}`);
    const bind=[];
    let unit=0;
    gl.useProgram(prog);
    for(let i=0;i<gl.getProgramParameter(prog,gl.ACTIVE_UNIFORMS);i++){
      const {name,type}=gl.getActiveUniform(prog,i);
      const loc=gl.getUniformLocation(prog,name),key=name.replace('[0]','');
      if(type===gl.SAMPLER_2D){
        const slot=unit++;
        gl.uniform1i(loc,slot);
        bind.push(()=>{gl.activeTexture(gl.TEXTURE0+slot);gl.bindTexture(tex,textures[key]);});
      }else{
        const uniform=type===gl.FLOAT?gl.uniform1f:type===gl.FLOAT_VEC2?gl.uniform2fv:
                      type===gl.FLOAT_VEC3?gl.uniform3fv:type===gl.FLOAT_VEC4?gl.uniform4fv:gl.uniform1i;
        bind.push(()=>uniform.call(gl,loc,params[key]));
      }
    }
    return target=>{
      gl.bindFramebuffer(fb,target?.frame??null);
      gl.viewport(0,0,target?.w??canvas.width,target?.h??canvas.height);
      gl.useProgram(prog);
      for(const f of bind)f();
      if(vert===fullscreen)gl.drawArrays(gl.TRIANGLES,0,3);
      else gl.drawArrays(gl.POINTS,0,bubbles);
    };
  }
  const prepare=program('bed',bed),momentum=program('flow',move),continuity=program('level',mass);
  const film=program('film',skin),draw=program('optics',light),listenToWater=program('sound',ears);
  const carry=program('transport',advect),shine=program('air',bubblesFrag,beads);

  function texture(repeat){
    const t=gl.createTexture();
    gl.bindTexture(tex,t);
    for(const key of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(tex,key,repeat?gl.REPEAT:gl.CLAMP_TO_EDGE);
    gl.texParameteri(tex,gl.TEXTURE_MIN_FILTER,repeat?gl.LINEAR_MIPMAP_LINEAR:gl.LINEAR);
    gl.texParameteri(tex,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    return t;
  }
  for(const [i,name] of ['relief','gravel','canopy'].entries()){
    textures[name]=texture(true);
    gl.texImage2D(tex,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,photos[i]);gl.generateMipmap(tex);
  }
  // A fixed, tileable excitation spectrum; the simulation transports it.
  textures.noiseMap=texture(true);
  const noise=new Uint8Array(256*256*2);
  let seed=4759;
  for(let i=0;i<noise.length;i++){
    seed=(Math.imul(seed,1664525)+1013904223)>>>0;noise[i]=seed>>>24;
  }
  gl.texImage2D(tex,0,gl.RG8,256,256,0,gl.RG,gl.UNSIGNED_BYTE,noise);
  gl.generateMipmap(tex);

  function target(w,h,format=gl.RGBA16F){
    const image=texture(false),frame=gl.createFramebuffer();
    gl.texStorage2D(tex,1,format,w,h);
    gl.bindFramebuffer(fb,frame);
    gl.framebufferTexture2D(fb,gl.COLOR_ATTACHMENT0,tex,image,0);
    if(gl.checkFramebufferStatus(fb)!==gl.FRAMEBUFFER_COMPLETE)throw Error('Incomplete water buffer');
    return {image,frame,w,h,free(){gl.deleteTexture(image);gl.deleteFramebuffer(frame);}};
  }
  const parcels=[target(bubbles,1),target(bubbles,1)];
  const meter=target(4,2,gl.RGBA8),packet=new Uint8Array(32);
  const soundBuffer=gl.createBuffer(),pack=gl.PIXEL_PACK_BUFFER;
  gl.bindBuffer(pack,soundBuffer);gl.bufferData(pack,packet.length,gl.STREAM_READ);gl.bindBuffer(pack,null);
  let soundDue=0,pending=false,fence;
  function ready(){
    if(fence){
      if(gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED)return false;
      gl.deleteSync(fence);fence=null;
    }
    if(pending){
      gl.bindBuffer(pack,soundBuffer);gl.getBufferSubData(pack,0,packet);gl.bindBuffer(pack,null);
      pending=false;listen(packet);
    }
    return true;
  }
  let width,height,channel,velocity,water,surface,quality=1,pair=0;
  function resize(w,h){
    const resized=w!==width || h!==height;
    width=w;height=h;
    const dpr=Math.min(devicePixelRatio,2.5,Math.sqrt(1800000/(w*h)))*quality;
    const cw=Math.round(w*dpr),ch=Math.round(h*dpr);
    if(cw!==canvas.width || ch!==canvas.height){canvas.width=cw;canvas.height=ch;}
    const aspect=w/h;
    const span=Math.min(.695,.94/aspect,.525/Math.sqrt(aspect));
    params.extent=[span*aspect,span];
    params.pixels=ch/(grid*span);
    if(!resized)return;
    // Pad the frustum with an absorption strip on all four edges.
    const sx=.5*span*aspect/(1.-.25*span);
    const top=.625*span/(1.-.25*span),bottom=.625*span/(1.+.25*span);
    const nx=Math.ceil(2*grid*sx)+40,ny=Math.ceil(grid*(top+bottom))+40;
    params.dims=[nx,ny];params.origin=[centre[0]-sx-20/grid,centre[1]-top-20/grid];
    for(const old of [channel,velocity,water,surface])old?.free();
    channel=target(nx,ny);velocity=target(nx,ny);water=target(nx,ny);
    surface=target(2*nx,2*ny,gl.getExtension('EXT_color_buffer_float')?gl.R16F:gl.RGBA16F);
    Object.assign(textures,{channel:channel.image,water:water.image,velocity:velocity.image,
                            surface:surface.image,parcels:parcels[pair].image});
    params.start=1;params.count=0;params.dt=0;
    prepare(channel);momentum(velocity);continuity(water);
    carry(parcels[1-pair]);pair=1-pair;textures.parcels=parcels[pair].image;
    params.start=0;
    for(let i=0;i<12;i++){momentum(velocity);continuity(water);}
  }
  function touch(contacts){
    let i=0;
    const [ex,ey]=params.extent;
    for(const finger of contacts.values()){
      if(i===4)break;
      const y=(finger.y/height-.5)*ey,k=1/(1+.5*y);
      const x=(centre[0]-params.origin[0]+(finger.x/width-.5)*ex*k)*grid;
      const z=(centre[1]-params.origin[1]+1.25*y*k)*grid;
      const px=finger.px??x,pz=finger.pz??z;
      const dx=.29*(x-px),dz=.29*(z-pz);
      const speed=Math.hypot(dx,dz),s=Math.min(1,.48/(speed+.0001));
      finger.px=px+dx;finger.pz=pz+dz;
      const a=finger.amount;
      finger.ticks++;
      const goal=finger.held || finger.ticks<=9?1:0;
      finger.amount+=(goal-a)*(goal?.26:.17);
      if(!goal && finger.amount<.006){contacts.delete(finger.id);continue;}
      const radius=Math.min(14,Math.max(6.4,grid*ex*25/Math.min(width,680)))*k;
      params.fingers.set([finger.px,finger.pz,radius,finger.amount],i*4);
      params.push.set([dx*s,dz*s,finger.amount-a],i*3);
      i++;
    }
    params.count=i;
  }
  let budget=0,interval=0,frames=0;
  function frame(dt,contacts,audible){
    resize(canvas.clientWidth,canvas.clientHeight);
    budget=Math.min(6,budget+rate*dt);
    const steps=Math.floor(budget);
    budget-=steps;
    for(let i=0;i<steps;i++){
      params.time+=1/rate;
      touch(contacts);
      momentum(velocity);continuity(water);
    }
    if(audible && params.time>=soundDue){
      listenToWater(meter);
      gl.bindBuffer(pack,soundBuffer);
      gl.readPixels(0,0,4,2,gl.RGBA,gl.UNSIGNED_BYTE,0);
      gl.bindBuffer(pack,null);
      pending=true;soundDue=params.time+.055;
    }
    params.dt=steps/rate;
    carry(parcels[1-pair]);pair=1-pair;
    textures.parcels=parcels[pair].image;
    film(surface);draw();
    gl.enable(gl.BLEND);gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
    shine();gl.disable(gl.BLEND);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);gl.flush();
    // Adapt the expensive optical pass independently of the simulation.
    interval+=dt;
    if(++frames>=32){
      if(interval>1.18)quality=Math.max(.55,quality*.84);
      else if(interval<.60)quality=Math.min(1,quality+.05);
      frames=interval=0;
    }
  }
  return {ready,frame};
}
