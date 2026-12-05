// A small player for sampled guide poses. MuJoCo runs at export time only.
const vertex=`attribute vec3 pos,norm,rgb;attribute float weight;
 uniform vec3 move,other; uniform vec4 spin,turn,bend,tint;
 uniform vec3 right,up;uniform mediump vec3 eye; uniform vec2 scale,center;
 varying vec3 n,base;
 vec3 rot(vec3 v,vec4 q){return v+2.*cross(q.xyz,cross(q.xyz,v)+q.w*v);}
 void main(){vec3 p=pos/48.;if(bend.x>.5){float d=(bend.x>1.5?p.y:p.x)-bend.w;
 if(abs(d)>bend.y){float v=bend.w+sign(d)*max(bend.y,abs(d)-bend.z);if(bend.x>1.5)p.y=v;else p.x=v;}}
 p=mix(rot(p,spin)+move,rot(p,turn)+other,weight);
 gl_Position=vec4(vec2(dot(p,right),dot(p,up))*scale-center,-dot(p,eye)/800.,1.);
 n=mix(rot(norm,spin),rot(norm,turn),weight);base=mix(rgb,tint.rgb,tint.a);}`;
const fragment=`precision mediump float; varying vec3 n,base;uniform vec3 eye;
 void main(){vec3 normal=normalize(n);if(dot(normal,eye)<0.)normal=-normal;vec3 key=normalize(vec3(-.4,-.6,1.));float k=max(0.,dot(normal,key));
 float fill=max(0.,dot(normal,normalize(vec3(.65,-.6,.25))));float gloss=pow(max(0.,dot(normal,normalize(key+eye))),48.);
 gl_FragColor=vec4(base*(.44+.08*normal.z+.49*k+.19*fill)+.095*gloss,1.);}`;
const clamp=x=>Math.max(0,Math.min(1,x));
async function asset(file){const r=await fetch(`/images/sim2real-education/${file}`);if(!r.ok)throw Error('Missing hero asset');const b=await r.blob();return new Uint8Array(await b.slice(0,2).arrayBuffer())[0]===31?new Response(b.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer():b.arrayBuffer()}
export function start(fig){const nearby=new IntersectionObserver(([e])=>{if(e.isIntersecting){nearby.disconnect();init(fig)}},{rootMargin:'360px'});nearby.observe(fig)}
// Interpolate quaternion signs on the shortest arc; the other components are linear.
function interpolate(a,b,u){const p=a.map((v,i)=>v+u*(b[i]-v));for(const k of [3,10]){const dot=a.slice(k,k+4).reduce((s,v,i)=>s+v*b[k+i],0);if(dot<0)for(let i=k;i<k+4;i++)p[i]=a[i]*(1-u)-b[i]*u;const l=Math.hypot(...p.slice(k,k+4));for(let i=k;i<k+4;i++)p[i]/=l||1}return p}
function point(x,y,z,p){const [dx,dy,dz,a,b,c,d]=p,h=b*z-c*y,j=c*x-a*z,k=a*y-b*x;return [x+2*(d*h+b*k-c*j)+dx,y+2*(d*j+c*h-a*k)+dy,z+2*(d*k+a*j-b*h)+dz]}
const dot=(v,w)=>v[0]*w[0]+v[1]*w[1]+v[2]*w[2];
async function init(fig){const canvas=fig.querySelector('canvas'),loader=fig.querySelector('.loading'),bubbles=[...fig.querySelectorAll('.bubble')];
 try{
 const gl=canvas.getContext('webgl',{alpha:true,antialias:true});if(!gl||!gl.getExtension('OES_element_index_uint'))throw Error('WebGL unavailable');
 const program=gl.createProgram();for(const [type,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){const s=gl.createShader(type);gl.shaderSource(s,src);gl.compileShader(s);if(!gl.getShaderParameter(s,gl.COMPILE_STATUS))throw Error(gl.getShaderInfoLog(s));gl.attachShader(program,s)}
 gl.linkProgram(program);if(!gl.getProgramParameter(program,gl.LINK_STATUS))throw Error(gl.getProgramInfoLog(program));gl.useProgram(program);gl.enable(gl.DEPTH_TEST);gl.clearColor(0,0,0,0);
 const U=Object.fromEntries(['right','up','eye','center','scale','move','spin','other','turn','bend','tint'].map(k=>[k,gl.getUniformLocation(program,k)]));
 const A=['pos','norm','rgb','weight'].map(k=>gl.getAttribLocation(program,k));A.forEach(i=>gl.enableVertexAttribArray(i));
 const batches=[],ready=[],pending=[],retry=[];
 function buffer(type,bytes){const b=gl.createBuffer();gl.bindBuffer(type,b);gl.bufferData(type,bytes,gl.STATIC_DRAW);return b}
 async function load(i){const data=await asset(`sesame-move-${i}.mesh.gz`),size=new DataView(data).getUint32(0,true),header=JSON.parse(new TextDecoder().decode(new Uint8Array(data,4,size)));let at=4+size;
 for(const [group,n,count,lo,hi] of header){const vb=buffer(gl.ARRAY_BUFFER,new Uint8Array(data,at,n*13));at+=n*13;const ib=buffer(gl.ELEMENT_ARRAY_BUFFER,new Uint8Array(data,at,4*count));at+=4*count;const corners=[];for(let j=0;j<8;j++)corners.push(lo.map((x,k)=>((j>>k)&1?hi[k]:x)/48));batches.push({group,n,count,vb,ib,corners})}ready[i]=true}
 const [motion]=await Promise.all([asset('sesame-motion-v1.json.gz').then(b=>JSON.parse(new TextDecoder().decode(b))),load(0)]);
 const {times,markers,values,tracks}=motion,[,built,eyes,legs,end]=markers,reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let clock=reduced.matches?built-1:0,yaw=-1.98,pitch=.41,previous=0,raf=0,visible=false,drag=null,manual=false;
 function queue(){if(!raf)raf=requestAnimationFrame(draw)}
 function request(i){if(!ready[i]&&!pending[i]&&performance.now()>=(retry[i]||0))pending[i]=load(i).catch(()=>{retry[i]=performance.now()+4000;pending[i]=null})}
 function draw(now){raf=0;const running=visible&&!document.hidden&&!reduced.matches,dt=previous?Math.min(120,now-previous):0;previous=now;
 if(running){const next=clock+dt;let limit=Infinity;for(let i=1;i<=3;i++){if(clock>=markers[i]-4200&&clock<=markers[i]&&!ready[i]){request(i);limit=Math.min(limit,markers[i]-.01);break}}clock=Math.min(next,limit)%(2*end)}
 const t=clock<=end?clock:2*end-clock;let l=0,r=times.length-1;while(l<r){const m=Math.ceil((l+r)/2);if(times[m]<=t)l=m;else r=m-1}const j=Math.min(l+1,times.length-1),u=clamp((t-times[l])/(times[j]-times[l]||1));
 const active=[];for(const batch of batches){const tr=tracks[batch.group],a=tr[l],b=tr[j];if(a<0)continue;active.push([batch,a===b||b<0?values[a]:interpolate(values[a],values[b],u)])}
 const w=canvas.clientWidth,h=canvas.clientHeight;if(!w||!h)return;const dpr=Math.min(devicePixelRatio,1.65),px=Math.round(w*dpr),py=Math.round(h*dpr);if(canvas.width!==px||canvas.height!==py){canvas.width=px;canvas.height=py}
 for(const [i,start] of [eyes,legs].entries()){const b=bubbles[i],text=b.dataset.text.slice(0,Math.ceil(b.dataset.text.length*clamp((t-start)/1500)));b.hidden=t<start;if(b.textContent!==text)b.textContent=text}
 const angle=yaw+(manual?0:.15*Math.sin(t/6200)),co=Math.cos(angle),si=Math.sin(angle),cp=Math.cos(pitch),sp=Math.sin(pitch);
 const eye=[co*cp,si*cp,sp],horizontal=[-si,co,0],vertical=[-co*sp,-si*sp,cp];
 const local=t-(t<legs?eyes:legs),explode=t<built?1-clamp((t-2000)/2500):t<eyes?0:clamp((local-1500)/2200)*(1-clamp((local-7600)/4300));
 const roll=w>h?.72*explode:0,right=horizontal.map((v,k)=>v*Math.cos(roll)+vertical[k]*Math.sin(roll)),up=vertical.map((v,k)=>v*Math.cos(roll)-horizontal[k]*Math.sin(roll));
 let left=Infinity,maxX=-Infinity,bottom=Infinity,top=-Infinity;
 for(const [batch,p] of active)for(const v of batch.corners){const pt=point(...v,p),x=dot(pt,right),y=dot(pt,up);left=Math.min(left,x);maxX=Math.max(maxX,x);bottom=Math.min(bottom,y);top=Math.max(top,y)}
 // Reserve space above the robot for the conversation; ease the framing as it appears.
 const space=clamp((t-eyes)/900)*clamp((end-t+1000)/900),reserve=(w>h?.18:.24)*space;
 const fit=.94*Math.min(w/(maxX-left||1),h*(1-reserve)/(top-bottom||1));gl.viewport(0,0,px,py);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 gl.uniform2f(U.center,(maxX+left)*fit/w,(top+bottom)*fit/h+reserve);gl.uniform2f(U.scale,2*fit/w,2*fit/h);gl.uniform3fv(U.right,right);gl.uniform3fv(U.up,up);gl.uniform3fv(U.eye,eye);
 for(const [{vb,ib,n,count},p] of active){gl.uniform3fv(U.move,p.slice(0,3));gl.uniform4fv(U.spin,p.slice(3,7));gl.uniform3fv(U.other,p.slice(7,10));gl.uniform4fv(U.turn,p.slice(10,14));gl.uniform4fv(U.bend,p.slice(14,18));gl.uniform4fv(U.tint,p.slice(18));
 gl.bindBuffer(gl.ARRAY_BUFFER,vb);gl.vertexAttribPointer(A[0],3,gl.SHORT,false,0,0);gl.vertexAttribPointer(A[1],3,gl.BYTE,true,0,n*6);gl.vertexAttribPointer(A[2],3,gl.UNSIGNED_BYTE,true,0,n*9);gl.vertexAttribPointer(A[3],1,gl.UNSIGNED_BYTE,true,0,n*12);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,ib);gl.drawElements(gl.TRIANGLES,count,gl.UNSIGNED_INT,0)}
 canvas.dataset.phase=t<built?'build':t<eyes?'dance':t<legs?'eyes':'legs';loader.hidden=true;if(running)queue()}
 const turn=(dx,dy)=>{manual=true;yaw+=dx;pitch=Math.max(-1.4,Math.min(1.4,pitch+dy));queue()};canvas.onpointerdown=e=>{drag=[e.clientX,e.clientY];canvas.setPointerCapture(e.pointerId)};canvas.onpointermove=e=>{if(drag){turn((drag[0]-e.clientX)*.01,(e.clientY-drag[1])*.008);drag=[e.clientX,e.clientY]}};canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=()=>drag=null;
 canvas.onkeydown=e=>{const step={ArrowLeft:[-.2,0],ArrowRight:[.2,0],ArrowDown:[0,-.15],ArrowUp:[0,.15]}[e.key];if(step){e.preventDefault();turn(...step)}};
 new ResizeObserver(queue).observe(canvas);new IntersectionObserver(([e])=>{visible=e.isIntersecting;previous=0;if(visible)queue()}).observe(canvas);document.addEventListener('visibilitychange',()=>{previous=0;if(!document.hidden)queue()});reduced.addEventListener('change',queue);queue();
 }catch(error){console.error(error);loader.textContent=fig.dataset.ja==='1'?'立体表示を読み込めませんでした。':'3D preview unavailable.'}}
