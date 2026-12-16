// Two impressions of one decoded frame. The first leaves a continuous core;
// the second carries samples away from that same eroding edge as loose grains.
// All coordinates in the current are photo coordinates, with y down.
const field = `
precision highp float;
uniform sampler2D film;
uniform vec2 grid, crop, origin;
uniform vec2 reading;
uniform float loss, direction, height, center, pitch;

vec3 seeds(vec2 p) {
  vec3 a = fract(p.xyx * vec3(.1031,.1030,.0973));
  a += dot(a,a.yzx + 33.33);
  return fract((a.xxy + a.yzz) * a.zyx);
}
float noise(vec2 p) {
  vec2 a=floor(p), b=fract(p);
  b=b*b*(3.-2.*b);
  return mix(mix(seeds(a).x,seeds(a+vec2(1,0)).x,b.x),
             mix(seeds(a+vec2(0,1)).x,seeds(a+1.).x,b.x),b.y);
}
// The ear and nose hang together after the branches have pulled apart.
// Keep these folds fixed in the image, not randomized for each video frame.
float release(vec2 p) {
  vec2 q = p-vec2(.49,.445);
  float fur = noise(p*vec2(8.,6.))-.5;
  float eddy = sin(q.x*12.+sin(q.y*9.)*2.+q.y*6.);
  float depth = .91-length(q*vec2(1.06,1.14))+.19*fur+.065*eddy
                 +.1*direction*q.y;
  // On a tall screen the picture can run out of source vertically.
  // Break its short edges into the paper, even at the resting pose.
  float rim = smoothstep(.355,.52,abs(p.y-.5)+.055*fur+.014*eddy);
  float y = center+(p.y-.5)*height;
  float distanceToType = min(y-reading.x,reading.y-y);
  float wash = 1.-smoothstep(-.07,.19,distanceToType+.14*fur+.036*eddy);
  float edge = rim*max(1.-smoothstep(.74,1.,height),smoothstep(.01,.23,loss));
  float tear = loss-clamp(depth,.19,.85)+max(.67*wash,.78*edge);
  return smoothstep(-.18,.20,tear);
}
vec2 current(vec2 p) {
  float bend = sin(5.4*p.x+2.1*sin(4.7*p.y)+direction*loss);
  float curl = cos(7.*p.y+2.4*bend+1.8*loss);
  return vec2(.21*bend-.23*direction+.11*curl, .28*curl-.16*bend-.16*direction);
}
float paper(float y) {
  return smoothstep(reading.x-.035,reading.x+.14,y)
    * (1.-smoothstep(reading.y-.16,reading.y+.035,y));
}
vec3 pigment(vec3 rgb,float migration) {
  float l=dot(rgb,vec3(.25,.64,.11));
  vec3 ink=mix(vec3(.032,.127,.15),vec3(.35,.53,.53),smoothstep(.1,.61,l));
  ink=mix(ink,vec3(1.,.948,.795),smoothstep(.43,.89,l));
  return mix(rgb,ink,migration);
}
`;

const surface = `#version 300 es
out vec2 page;
void main() {
  page=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(page*vec2(2,-2)+vec2(-1,1),0,1);
}`;
const print = `#version 300 es
${field}
in vec2 page;
out vec4 color;
void main() {
  vec2 p=vec2(page.x,(page.y-center)/height+.5);
  if (p.y<0. || p.y>1.) discard;
  // Preserve every detail in the unbroken middle of the resting image.
  if (loss==0. && (height==1. || abs(p.y-.5)<.28) &&
      page.y>reading.x+.2 && page.y<reading.y-.2) {
    color=texture(film,origin+crop*p);
    return;
  }
  float lift=release(p);
  vec3 grain=seeds(floor(p*grid*1.73));
  // Pigment in the wet fringe pulls out in larger and larger broken tiles.
  vec2 tile=(floor(p*grid*.64)+.5)/(grid*.64);
  vec2 wet=mix(p,tile,smoothstep(.015,.57,lift));
  wet-=current(wet)*lift*lift*.31;
  wet+=lift*(grain.xy-.5)*(.013+.105*lift);
  vec3 rgb=texture(film,origin+crop*wet).rgb;
  float alpha=1.-smoothstep(.025,.74,lift+(grain.z-.5)*min(.64,lift*1.8));
  float edge=smoothstep(0.,.046,min(p.y,1.-p.y));
  float full=smoothstep(.95,1.,height)*(1.-smoothstep(0.,.05,loss));
  alpha*=paper(page.y)*mix(edge,1.,full);
  rgb=pigment(rgb,smoothstep(.04,.76,loss+lift*.65));
  color=vec4(rgb*alpha,alpha);
}`;

const grains = `#version 300 es
${field}
out vec4 dust;
out float flake;
void main() {
  vec2 i=vec2(gl_VertexID%int(grid.x),gl_VertexID/int(grid.x));
  vec3 a=seeds(i+79.), b=seeds(i+315.);
  vec2 p=(i+.075+.85*a.xy)/grid;
  float lift=release(p);
  if (lift<=.015 || loss>=.995) {
    gl_Position=vec4(2.,2.,0.,1.);
    gl_PointSize=1.;
    return;
  }
  float age=smoothstep(.02,1.,lift)*(.18+.82*b.x);
  // Advection is a function of distance, not elapsed time. Every grain
  // retraces its own path, including on a reversal halfway through a gust.
  vec2 v=current(p);
  vec2 arc=vec2(-v.y,v.x);
  float ripple=sin(28.*p.y+13.*p.x+5.*age+6.*v.y);
  vec2 drift=v+arc*(.57*ripple+.38*direction*age);
  vec2 scatter=(b.yz-.5)*(.05+.47*a.z*a.z);
  vec2 q=p+age*(drift+scatter)*(.46+loss);
  q.y=center+(q.y-.5)*height;
  gl_Position=vec4(q*vec2(2,-2)+vec2(-1,1),0,1);
  vec3 rgb=textureLod(film,origin+crop*p,0.).rgb;
  float l=dot(rgb,vec3(.25,.64,.11));
  float alpha=smoothstep(.015,.42,lift)*(1.-smoothstep(.62,.995,loss));
  alpha*=paper(q.y)*(.62+.38*a.z)*(1.-.27*l);
  // Mix fine photographic silver with a few larger, square pixel fragments.
  flake=smoothstep(.88,1.,b.z);
  gl_PointSize=max(1.,pitch*(.38+.66*a.z+1.1*flake)*(.99-.37*age));
  rgb=pigment(rgb,.45+.55*lift);
  dust=vec4(rgb*alpha,alpha);
}`;
const flecks = `#version 300 es
precision highp float;
in vec4 dust;
in float flake;
out vec4 color;
void main() {
  vec2 d=abs(gl_PointCoord-.5);
  color=dust*(1.-smoothstep(.26,.51,mix(length(d),max(d.x,d.y),flake)));
}`;

function press(canvas) {
  const gl=canvas.getContext('webgl2',{alpha:true,antialias:false,depth:false});
  if (!gl) throw Error('No WebGL2');
  function pass(vertex,fragment) {
    const program=gl.createProgram();
    for (const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const s=gl.createShader(type);
      gl.shaderSource(s,src);
      gl.compileShader(s);
      gl.attachShader(program,s);
      gl.deleteShader(s);
    }
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
      throw Error(gl.getAttachedShaders(program).map(s=>gl.getShaderInfoLog(s)).join('\n')+gl.getProgramInfoLog(program));
    }
    const uniforms={};
    for (const name of ['grid','crop','origin','reading','height','center','loss','direction','pitch']) {
      uniforms[name]=gl.getUniformLocation(program,name);
    }
    return {program,u:uniforms};
  }
  const base=pass(surface,print), spray=pass(grains,flecks);
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
  let tw=0,th=0,fence;
  return {
    busy() {
      if (!fence) return false;
      if (gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(fence);
      fence=null;
      return false;
    },
    expose(source) {
      const w=source.videoWidth||source.naturalWidth, h=source.videoHeight||source.naturalHeight;
      if (!w || !h) return;
      if (tw!==w || th!==h) {
        gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
        tw=w; th=h;
      }
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,source);
    },
    draw({w,h,above,below},offset) {
      if (!tw) return;
      const scale=Math.min(devicePixelRatio,2,Math.sqrt(1_440_000/(w*h)));
      const width=Math.round(w*scale), rows=Math.round(h*scale);
      if (canvas.width!==width || canvas.height!==rows) {
        canvas.width=width;canvas.height=rows;
        gl.viewport(0,0,width,rows);
      }
      const frame=Math.min(h,1.36*w);
      const cover=Math.max(w/tw,frame/th);
      const x=w/(tw*cover),y=frame/(th*cover);
      const cell=Math.max(1.9,Math.sqrt(w*frame/112000));
      const nx=Math.ceil(w/cell),ny=Math.ceil(frame/cell);
      const loss=ease((Math.abs(offset)-.08)/.92);
      const direction=Math.sign(offset)*ease(Math.abs(offset)/.32);
      const center=.5+direction*loss*(direction>0 ? .34 : .42);
      gl.clear(gl.COLOR_BUFFER_BIT);
      for (const {program,u} of [base,spray]) {
        gl.useProgram(program);
        gl.uniform2f(u.grid,nx,ny);
        gl.uniform2f(u.crop,x,y);
        gl.uniform2f(u.origin,(1-x)*.49,(1-y)*.37);
        gl.uniform2f(u.reading,above,below);
        gl.uniform1f(u.height,frame/h);
        gl.uniform1f(u.center,center);
        gl.uniform1f(u.loss,loss);
        gl.uniform1f(u.direction,direction);
        gl.uniform1f(u.pitch,cell*scale);
        if (program===base.program) {
          gl.disable(gl.BLEND);
          gl.drawArrays(gl.TRIANGLES,0,3);
        } else {
          gl.enable(gl.BLEND);
          gl.drawArrays(gl.POINTS,0,nx*ny);
        }
      }
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    }
  };
}

function ease(x) {
  const t=Math.min(1,Math.max(x,0));
  return t*t*(3-2*t);
}

export function koala(wrapper,sea,reduced,schedule) {
  const canvas=wrapper.querySelector('canvas'), video=wrapper.querySelector('video');
  const button=wrapper.querySelector('button'), poster=new Image();
  const previous=wrapper.parentElement.previousElementSibling.lastElementChild;
  const next=wrapper.nextElementSibling, ending=document.querySelector('#ocean-ending');
  let renderer, failed=false, active=false, posterReady=false, scene, pose, last=0;
  let callback=0, fresh=true, uploaded=-1, requested=-1, manualAt=null;
  const followsScroll=()=>!reduced.matches && !navigator.connection?.saveData;
  video.controls=false;
  video.muted=true;
  button.hidden=false;
  function controls() {
    wrapper.dataset.playing=String(!video.paused);
    button.setAttribute('aria-label',video.paused?button.dataset.play:button.dataset.pause);
  }
  button.onclick=()=>{
    if (!video.paused) {video.pause();return}
    // Let the reader play or pause in place. The next scroll takes over
    // again, but a decoder event, a resize or settling grain must not.
    manualAt=scrollY;
    requested=-1;
    video.play().catch(controls);
  };
  function scrub() {
    if (!active || !scene || !followsScroll() || manualAt!==null || video.seeking || !video.paused ||
        !Number.isFinite(video.duration) || !video.seekable.length) return;
    // The face resolves at the 57svh bookmark and dissolves at its mirror.
    // Hold the two end frames in the scattered grain beyond those points.
    const progress=Math.max(0,Math.min(1,.5-scene.offset/(2*.57)));
    const step=1001/30000;
    const frame=Math.round(progress*(Math.round(video.duration/step)-1));
    // Sample inside each frame, not on a rounding boundary or at EOF.
    const time=(frame+.5)*step;
    if (requested===frame || time>video.seekable.end(video.seekable.length-1)) return;
    requested=frame;
    video.currentTime=time;
  }
  function fallback(error) {
    renderer=null;
    failed=true;
    canvas.hidden=true;
    delete wrapper.dataset.silt;
    if (error) console.warn('Using inline film:',error);
  }
  canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();fallback()});
  canvas.addEventListener('webglcontextrestored',()=>{failed=false;place(scene?.svh||innerHeight,performance.now())});
  function decoded() {
    fresh=true;
    if (active && !reduced.matches) schedule();
  }
  function watch() {
    if (!renderer || !active || reduced.matches || video.paused || callback) return;
    if (!video.requestVideoFrameCallback) {schedule();return}
    callback=video.requestVideoFrameCallback(()=>{
      callback=0;
      decoded();
      watch();
    });
  }
  function stopWatching() {
    if (callback) video.cancelVideoFrameCallback(callback);
    callback=0;
  }
  video.addEventListener('play',()=>{controls();watch()});
  video.addEventListener('pause',()=>{controls();stopWatching();decoded()});
  video.addEventListener('loadedmetadata',scrub);
  video.addEventListener('progress',scrub);
  video.addEventListener('loadeddata',decoded);
  video.addEventListener('seeked',decoded);
  // JPEG dimensions are available before the pixels can be uploaded.
  poster.onload=()=>{
    posterReady=true;
    if (video.readyState<2) decoded();
  };
  poster.onerror=()=>{if (video.readyState<2) fallback()};
  controls();

  function draw(now) {
    if (!active || reduced.matches) return;
    // Use the completed frame before starting another seek. While a seek
    // is in flight only the destination changes; seeked wakes this same
    // slot even if the reader has already stopped or reversed direction.
    if (renderer) paint(now);
    scrub();
  }
  function paint(now) {
    // Soften wheel notches, without taking over scrolling or scrubbing time.
    const {offset}=scene;
    const dt=Math.max(0,Math.min(100,now-last));
    last=now;
    pose+=(offset-pose)*(1-Math.exp(-dt/38));
    if (Math.abs(offset-pose)<.0006) pose=offset;
    // Never queue a stale frame behind a slow draw. The pending upload and
    // the scroll position both advance to the most recent sample instead.
    if (renderer.busy()) {schedule();return}
    const usingFilm=video.readyState>=2 && !video.seeking;
    const source=usingFilm?video:poster;
    const poll=usingFilm && !video.paused && !video.requestVideoFrameCallback;
    if (poll && Math.abs(video.currentTime-uploaded)>=1/30) fresh=true;
    try {
      if (fresh && (usingFilm || (uploaded<0 && posterReady))) {
        renderer.expose(source);
        uploaded=usingFilm?video.currentTime:-1;
        fresh=false;
      }
      renderer.draw(scene,pose);
    } catch(err) {fallback(err);return}
    if (poll || pose!==offset) schedule();
  }
  function suspend() {
    active=false;
    manualAt=null;
    stopWatching();
    if (!video.paused) video.pause();
    canvas.hidden=true;
    wrapper.style.removeProperty('--register');
  }
  function place(svh,now) {
    const {top,bottom}=wrapper.getBoundingClientRect();
    const h=innerHeight;
    const offset=top/(top<0?svh:h);
    // Return the underpainting gradually as the text clears. There is no
    // opaque slab entering over the sky or leaving a straight bottom seam.
    const wash=ease((.5-offset)/.85)*ease((ending.getBoundingClientRect().top/h-.09)/.9);
    sea.style.setProperty('--wash',1-.8*wash);
    if (Math.abs(offset)<1.8) {
      if (followsScroll() && video.preload==='none') video.preload='auto';
      if (!reduced.matches && !renderer && !failed) {
        try {renderer=press(canvas);fresh=true}
        catch(err) {fallback(err)}
      }
      // The accessible poster shows the koala awake. If the decoder is
      // late, use frame zero instead so the head doesn't jump on playback.
      if (renderer && !reduced.matches && !poster.src && video.readyState<2 && Math.abs(offset)<1.3) {
        poster.src=new URL('./koala-first.jpg?cut=190',import.meta.url).href;
      }
    }
    if (reduced.matches) delete wrapper.dataset.silt;
    else if (renderer) wrapper.dataset.silt='';
    if (top>=h || bottom<=0 || document.hidden) {
      if (active) suspend();
      return;
    }
    if (!active) {pose=offset;last=now;active=true}
    if (reduced.matches) return;
    if (manualAt!==null && followsScroll() && Math.abs(scrollY-manualAt)>1) {
      manualAt=null;
      video.pause();
    }
    scene={svh,offset,h,w:wrapper.clientWidth,
      above:previous.getBoundingClientRect().bottom/h,
      below:next.getBoundingClientRect().top/h};
    if (!renderer) {scrub();return}
    canvas.hidden=false;
    const amount=1-ease((Math.abs(offset)-.11)/.17);
    wrapper.style.setProperty('--controls',amount);
    wrapper.style.setProperty('--hit',amount>.35?'auto':'none');
    wrapper.style.setProperty('--register',`${(.5*(h-svh)-top)*(1-ease((Math.abs(offset)-.28)/.1))}px`);
    watch();
    draw(now);
  }
  reduced.addEventListener('change',suspend);
  return {place,draw,suspend};
}
