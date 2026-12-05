// Quantised draw lists from the assembled guide. Shared hardware is uploaded once.
const vertex = `attribute vec3 pos, norm, rgb;
  uniform vec2 center; uniform vec3 offset; uniform vec4 orbit; uniform vec2 scale;
  varying vec3 n, base;
  void main(){vec3 p=pos/48.+offset; float depth=dot(p.xy,orbit.xy);
    gl_Position=vec4(dot(p.xy,vec2(-orbit.y,orbit.x))*scale.x-center.x,
      (p.z*orbit.z-depth*orbit.w)*scale.y-center.y,-(depth*orbit.z+p.z*orbit.w)/420.,1.);
    n=norm; base=rgb;}`;
const fragment = `precision mediump float; varying vec3 n,base; uniform vec3 eye;
  void main(){vec3 normal=normalize(n);if(dot(normal,eye)<0.)normal=-normal;
    vec3 key=normalize(vec3(-.4,-.6,1.));float k=max(0.,dot(normal,key));
    float fill=max(0.,dot(normal,normalize(vec3(.65,-.6,.25))));
    float gloss=pow(max(0.,dot(normal,normalize(key+eye))),48.);
    gl_FragColor=vec4(base*(.44+.08*normal.z+.49*k+.19*fill)+.095*gloss,1.);}`;
const smooth = x => {x=Math.min(1,Math.max(0,x));return x*x*(3-2*x)};
export function start(fig){
  const nearby=new IntersectionObserver(([entry])=>{if(entry.isIntersecting){nearby.disconnect();init(fig)}},{rootMargin:'360px'});
  nearby.observe(fig);
}
async function init(fig){
  const canvas=fig.querySelector('canvas'), loader=fig.querySelector('.loading'), caption=fig.querySelector('.phase');
  const ja=fig.dataset.ja==='1', labels=ja?['四本脚','目を二つに','脚をあと二本']:['Four legs','Give it two eyes','Add two more legs'];
  try {
    const gl=canvas.getContext('webgl',{alpha:true,antialias:true});
    if(!gl || !gl.getExtension('OES_element_index_uint')) throw Error('WebGL unavailable');
    const program=gl.createProgram();
    for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const sh=gl.createShader(type);gl.shaderSource(sh,src);gl.compileShader(sh);
      if(!gl.getShaderParameter(sh,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(sh));gl.attachShader(program,sh);
    }
    gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error('Link failed');gl.useProgram(program);
    const uniforms=Object.fromEntries(['center','offset','orbit','eye','scale'].map(k=>[k,gl.getUniformLocation(program,k)]));
    const attrs=['pos','norm','rgb'].map(k=>gl.getAttribLocation(program,k));attrs.forEach(i=>gl.enableVertexAttribArray(i));
    const batches=[],ready=[],loading=[];
    function buffer(type,bytes){const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,bytes,gl.STATIC_DRAW);return b}
    async function load(stage){
      const r=await fetch(`/images/sim2real-education/sesame-${stage}.mesh.gz`);if(!r.ok)throw Error('Missing mesh');
      let data=await r.arrayBuffer();if(new Uint8Array(data)[0]===31){data=await new Response(new Blob([data]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()}
      const size=new DataView(data).getUint32(0,true), header=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)));let at=4+size;
      for(const [mask,group,n,count,hull] of header){
        const vb=buffer(gl.ARRAY_BUFFER,new Uint8Array(data,at,n*12));at+=n*12;
        const ib=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(data,at,count*4));at+=count*4;
        batches.push({mask,group,n,count,vb,ib,hull:hull.map(p=>p.map(c=>c/48))});
      }
      ready[stage]=true;
    }
    await load(0); gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
    const reduced=matchMedia('(prefers-reduced-motion: reduce)');
    let yaw=-2.15,pitch=.47,t=0,stage=0,previous=0,raf=0,visible=false,drag=null,manual=false;
    function queue(){if(!raf)raf=requestAnimationFrame(draw)}
    function draw(now){
      raf=0;const running=visible&&!document.hidden&&!reduced.matches;
      const dt=previous?Math.min(.1,(now-previous)/1000):0;previous=now;
      if(running){t+=dt;if(!manual)yaw+=Math.cos((stage*8+t)*.24)*dt*.08;
        const next=(stage+1)%3;
        if(t>2&&!ready[next]&&!loading[next]){loading[next]=load(next).catch(()=>{loading[next]=null})}
        if(t>=8){if(ready[next]){stage=next;t=0}else t=8}
      }
      // During the change the shell opens; all servo-to-hub wiring stays seated.
      const gap=reduced.matches?0:Math.max(1-smooth(t/2.25),smooth((t-5.6)/2.3));
      const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;
      const dpr=Math.min(devicePixelRatio,1.65),px=Math.round(w*dpr),py=Math.round(h*dpr);
      if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py}
      gl.viewport(0,0,px,py);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      const co=Math.cos(yaw),si=Math.sin(yaw),cp=Math.cos(pitch),sp=Math.sin(pitch);
      const opened=[0, h>w?125:95, h>w?74:58, -22];
      let left=Infinity,right=-Infinity,top=-Infinity,bottom=Infinity;
      for(const batch of batches){if(!(batch.mask&(1<<stage)))continue;
        const dy=batch.group===1?18*gap:0,dz=opened[batch.group]*gap;
        for(const [x,y,z] of batch.hull){const u=-si*x+co*(y+dy),v=(z+dz)*cp-(co*x+si*(y+dy))*sp;
          left=Math.min(left,u);right=Math.max(right,u);top=Math.max(top,v);bottom=Math.min(bottom,v)}
      }
      const fit=Math.min(w/(right-left),h/(top-bottom))*.91;
      gl.uniform2f(uniforms.center,(right+left)*fit/w,(top+bottom)*fit/h);
      gl.uniform2f(uniforms.scale,2*fit/w,2*fit/h);gl.uniform4f(uniforms.orbit,co,si,cp,sp);gl.uniform3f(uniforms.eye,co*cp,si*cp,sp);
      for(const {mask,group,n,count,vb,ib} of batches){if(!(mask&(1<<stage)))continue;
        gl.uniform3f(uniforms.offset,0,group===1?18*gap:0,opened[group]*gap);
        gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.vertexAttribPointer(attrs[0],3,gl.SHORT,false,0,0);gl.vertexAttribPointer(attrs[1],3,gl.BYTE,true,0,n*6);gl.vertexAttribPointer(attrs[2],3,gl.UNSIGNED_BYTE,true,0,n*9);
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0);
      }
      if(canvas.dataset.phase!==String(stage)){caption.textContent=labels[stage];canvas.dataset.phase=String(stage)}
      loader.hidden=true;if(running)queue();
    }
    const turn=(dx,dy)=>{manual=true;yaw+=dx;pitch=Math.max(-1.4,Math.min(1.4,pitch+dy));queue()};
    canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};
    canvas.onpointermove=e=>{if(drag){turn((drag[0]-e.clientX)*.01,(e.clientY-drag[1])*.008);drag=[e.clientX,e.clientY]}};
    canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
    canvas.onkeydown=e=>{const step={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowDown:[0,-.15],ArrowUp:[0,.15]}[e.key];if(step){e.preventDefault();turn(...step)}};
    new ResizeObserver(queue).observe(canvas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;previous=0;if(visible)queue()}).observe(canvas);
    document.addEventListener('visibilitychange',()=>{previous=0;if(!document.hidden)queue()});reduced.addEventListener('change',queue);queue();
  }catch{loader.textContent=ja?'立体表示を読み込めませんでした。':'3D preview unavailable.'}
}
