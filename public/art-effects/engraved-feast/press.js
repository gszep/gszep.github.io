// Copper, paper and articulated cuttings. A whole impression is three calls:
// paper, the instanced skinned grid, and analytic strokes (water, chimes).
const projection = `
  uniform vec4 camera;
  vec4 project(vec2 p) {return vec4((p-camera.xy)*camera.zw,0.,1.);}
`;
const colour = `
  vec3 etch(float light,vec2 pos) {
    // Pale rose rag paper and the blue-black of burrs full of ink.
    vec3 paper=vec3(.986,.921,.842);
    vec3 ink=vec3(.059,.049,.074);
    float l=clamp(light,0.,1.);
    return mix(ink,paper,l);
  }
`;
const boxVertex = `
  in vec2 grid;
  out vec2 P;
  ${projection}
  void main() {P=grid*vec2(7600.,2614.);gl_Position=project(P);}
`;
const plateFragment = `
  uniform sampler2D west,east;
  uniform bool proof;
  in vec2 P;
  out vec4 colour;
  ${colour}
  void main() {
    vec2 page=P/vec2(7600.,2614.);
    vec2 halfPage=P/vec2(3832.,2614.);
    vec2 dx=dFdx(halfPage),dy=dFdy(halfPage);
    float s;
    if(proof) s=texture(west,page).r;
    else if(P.x<3800.) s=textureGrad(west,halfPage,dx,dy).r;
    else s=textureGrad(east,halfPage-vec2(3768./3832.,0.),dx,dy).r;
    colour=vec4(etch(s,P),1.);
  }
`;
const puppetVertex = `
  in vec2 grid;
  in vec4 bounds, atlas, joint, tip, pin;
  uniform vec2 size;
  out vec2 uv,P;
  out float opacity;
  ${projection}
  vec2 applyBone(vec4 b, vec2 p) {
    return mat2(b.xy,-b.y,b.x)*p+b.zw;
  }
  void main(){
    vec2 p=bounds.xy+grid*bounds.zw;
    vec2 axis=pin.zw-pin.xy;
    float w=smoothstep(0.,1.,dot(p-pin.xy,axis)/max(.001,dot(axis,axis)));
    if(dot(axis,axis)<.01) w=1.;
    P=mix(applyBone(joint,p),applyBone(tip,p),w);
    uv=(atlas.xy+grid*bounds.zw)/size;
    opacity=atlas.z;
    gl_Position=project(P);
  }
`;
const puppetFragment = `
  in vec2 uv,P;
  in float opacity;
  uniform sampler2D ink,mask;
  out vec4 colour;
  ${colour}
  void main(){
    float a=texture(mask,uv).r;
    if(a<.002) discard;
    float s=texture(ink,uv).r;
    if(opacity<0.){
      // Crossed, parallel burin cuts instead of a flat drop shadow.
      float teeth=sin((P.x+.94*P.y)*1.17)+sin((P.x-.86*P.y)*1.59);
      a*=.62+.36*clamp(teeth,-1.,1.)*(1.-smoothstep(1.,2.6,fwidth(P.x)));
    }
    colour=vec4(opacity>0.?etch(s,P):vec3(.07,.05,.05),a*abs(opacity));
  }
`;
const strokeVertex = `
  in vec2 grid;
  in vec4 under, shape, accent;
  out vec2 local;
  flat out vec4 A,B;
  ${projection}
  void main(){
    A=shape;B=accent;
    local=grid*2.-1.;
    gl_Position=project(under.xy+under.zw*local);
  }
`;
const strokeFragment = `
  in vec2 local;
  flat in vec4 A,B;
  out vec4 colour;
  float sat(float x) {return clamp(x,0.,1.);}
  float edge(float t,float width,float aa) {return 1.-smoothstep(width,width+aa,abs(t));}
  void main(){
    vec2 q=local;
    float opacity=0., hue=1.;
    float aa=length(fwidth(local));
    if(A.x==0.) {
      // Broken, concentric burnished tracks follow the turned silver.
      float d=length(q), a=atan(q.y,q.x);
      float angle=cos(a-A.y);
      float flare=pow(abs(angle),42.);
      float lines=edge(fract(d*6.5+.04)-.5,.049,aa*3.5);
      opacity=(.19+lines*.9)*flare*smoothstep(.13,.37,d)*(1.-smoothstep(.91,.98,d));
      opacity+=.74*edge(d-.934,.013,aa)*pow(abs(angle),14.);
      hue=step(0.,angle)+.76*step(angle,0.);
    } else if(A.x==1.){
      // Streams are aligned between two actual points in the engraving.
      float y=q.y*.5+.5;
      float x=(q.x-(.5-y)*B.x-sin(3.14159265*y)*B.w)/mix(B.y,B.z,y);
      float direction=y*18.-A.y*4.;
      x+=.038*sin(direction*1.7+x*5.);
      float strokes=sin(x*19.+sin(direction*.6)*.67);
      float breakUp=smoothstep(-.37,.91,cos(direction*2.+x*1.3)+.34*sin(x*8.-A.y));
      float edgeFade=sat(11.*y)*sat((1.-y)*20.);
      opacity=(.24+.72*breakUp)*sat((1.-abs(x))*7.)*edgeFade*smoothstep(.41,.95,abs(strokes))*(1.-smoothstep(.2,.45,fwidth(x)));
      hue=step(0.,strokes);
    } else if(A.x==2.){
      float a=atan(q.y,q.x);
      float d=length(q)+.027*sin(7.*a+A.y*1.9)*sin(a*3.+A.y);
      for(int i=0;i<3;i++){
        float f=fract(A.y*.65+float(i)*.33333);
        opacity+=edge(d-f,.012,min(.10,aa*.5))*(1.-f)*min(1.,f*12.)
          *smoothstep(-.55,.45,cos(a*3.+float(i)*2.7));
      }
      hue=step(0.,sin((d-A.y*.65)*18.85));
    } else if(A.x==3.){
      // A short compass stroke acknowledges a tap without marking the print.
      float a=atan(q.y,q.x), d=length(q);
      float r=.26+A.y*.71;
      opacity=edge(d-r,.014,aa)*smoothstep(-.6,.2,sin(a*3.+A.y*3.));
      opacity+=edge(d-r+.082,.008,aa)*smoothstep(0.,1.,cos(a*2.+A.y*3.));
      hue=step(0.,d-r+.054);
    } else {
      // Reflected light traces part of the raised jug's rolled lip.
      float d=length(q);
      float angle=atan(q.y,q.x);
      float lobe=pow(max(cos(angle-A.y),0.),6.);
      opacity=(edge(d-.8,.046,aa)+.4*edge(d-.61,.036,aa))*lobe;
    }
    colour=vec4(mix(vec3(.09,.061,.05),vec3(1.,.97,.82),hue),sat(opacity*A.z));
  }
`;

function program(gl, v, f) {
  const prog = gl.createProgram();
  for(const [type,source] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){
    const shader = gl.createShader(type);
    gl.shaderSource(shader,`#version 300 es\nprecision highp float;\n${source}`);
    gl.compileShader(shader);
    if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
    gl.attachShader(prog,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(prog);
  if(!gl.getProgramParameter(prog,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  return prog;
}

function sheet(gl, v, f, n, attrs=[], count=1){
  const prog=program(gl,v,f);
  const vao=gl.createVertexArray();
  gl.bindVertexArray(vao);
  const grid=[],indices=[];
  for(let y=0;y<=n;y++) for(let x=0;x<=n;x++){
    grid.push(x/n,y/n);
    if(x<n&&y<n){
      const i=y*(n+1)+x;
      indices.push(i,i+n+1,i+1,i+1,i+n+1,i+n+2);
    }
  }
  gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(grid),gl.STATIC_DRAW);
  const a=gl.getAttribLocation(prog,'grid');
  gl.enableVertexAttribArray(a);
  gl.vertexAttribPointer(a,2,gl.FLOAT,false,0,0);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint16Array(indices),gl.STATIC_DRAW);
  const stride=attrs.length*4, data=new Float32Array(count*stride);
  const dynamic=gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
  if(stride) gl.bufferData(gl.ARRAY_BUFFER,data.byteLength,gl.DYNAMIC_DRAW);
  attrs.forEach((key,i)=>{
    const slot=gl.getAttribLocation(prog,key);
    gl.enableVertexAttribArray(slot);
    gl.vertexAttribPointer(slot,4,gl.FLOAT,false,stride*4,i*16);
    gl.vertexAttribDivisor(slot,1);
  });
  const uniform=key=>gl.getUniformLocation(prog,key);
  const cam=uniform('camera');
  let length=0;
  gl.useProgram(prog);
  return {data,uniform,prog,
    append(...values){data.set(values,length);length+=stride;},
    draw(camera){
      if(!length&&stride) return;
      gl.useProgram(prog);
      gl.bindVertexArray(vao);
      gl.uniform4fv(cam,camera);
      if(stride) {
        gl.bindBuffer(gl.ARRAY_BUFFER,dynamic);
        gl.bufferSubData(gl.ARRAY_BUFFER,0,data,0,length);
      }
      gl.drawElementsInstanced(gl.TRIANGLES,indices.length,gl.UNSIGNED_SHORT,0,stride?length/stride:1);
      length=0;
    }
  };
}

// One-channel plates, no full-size RGBA canvas or runtime pixel operations.
async function texture(gl,url){
  const picture=new Image();
  picture.src=url;
  await picture.decode();
  const plate=gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D,plate);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.pixelStorei(gl.UNPACK_ALIGNMENT,1);
  gl.texImage2D(gl.TEXTURE_2D,0,gl.R8,gl.RED,gl.UNSIGNED_BYTE,picture);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
  gl.generateMipmap(gl.TEXTURE_2D);
  if(gl.getError()!==gl.NO_ERROR) throw Error(`Texture upload: ${url}`);
  return plate;
}

const plates=[[2294,1130,71],[2437,1120,69],[2605,1119,75],[2759,1127,68],
  [2224,1282,57],[2354,1271,51],[2683,1270,55],[2812,1270,54]];
const streams=[
  // lip, foot, half-widths, bow in the middle of the fall
  [6179,1351,6156,1669,9,15,5], [6597,1955,6540,2140,19,48,-8],
  [3281,2334,3391,2567,24,34,4],[3580,2301,3667,2465,23,23,12]
];
const staticPin=[0,0,0,0];
const shadows={
  'bread-shoulder':[19,29,.54],'bread-elbow':[20,30,.71],loaves:[20,28,.62],
  fingers:[13,15,.46],dish:[19,11,.47],'dish-upper':[24,30,.4],'dish-arm':[22,18,.45]
};
export async function press(canvas,reg) {
  const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});
  if(!gl) throw Error('WebGL2 unavailable');
  const plate=sheet(gl,boxVertex,plateFragment,1);
  const proof=plate.uniform('proof');
  gl.uniform1i(plate.uniform('west'),0);
  gl.uniform1i(plate.uniform('east'),1);
  // Tiny triangles under a pixel are especially costly on software WebGL.
  const driver=gl.getExtension('WEBGL_debug_renderer_info');
  const software=driver&&/SwiftShader|llvmpipe|software/i.test(gl.getParameter(driver.UNMASKED_RENDERER_WEBGL));
  const people=sheet(gl,puppetVertex,puppetFragment,software?4:12,['bounds','atlas','joint','tip','pin'],reg.cast.length+8);
  gl.uniform1i(people.uniform('ink'),2);
  gl.uniform1i(people.uniform('mask'),3);
  gl.uniform2fv(people.uniform('size'),reg.size);
  const glints=sheet(gl,strokeVertex,strokeFragment,1,['under','shape','accent'],40);
  let pages=await Promise.all(reg.initial.map(url=>texture(gl,url)));
  pages.splice(1,0,pages[0]);
  let initial=true;
  gl.clearColor(.135,.104,.09,1);
  gl.blendFunc(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA);
  return {
    async sharpen(){
      const sharp=await Promise.all(reg.assets.map(url=>texture(gl,url)));
      for(const t of new Set(pages)) gl.deleteTexture(t);
      pages=sharp;
      initial=false;
    },
    print(view,stage) {
      const {x,y,w,h}=view;
      const camera=[x,y,2/w,-2/h];
      const visible=(cx,cy,rx,ry)=>Math.abs(cx-x)<w*.5+rx&&Math.abs(cy-y)<h*.5+ry;
      gl.viewport(0,0,canvas.width,canvas.height);
      gl.clear(gl.COLOR_BUFFER_BIT);
      pages.forEach((page,i)=>{
        gl.activeTexture(gl.TEXTURE0+i);
        gl.bindTexture(gl.TEXTURE_2D,page);
      });
      gl.disable(gl.BLEND);
      gl.useProgram(plate.prog);
      gl.uniform1i(proof,initial?1:0);
      plate.draw(camera);
      gl.enable(gl.BLEND);
      for(const p of reg.cast) {
        const [l,t,b,d]=p.box;
        if(!visible(l+b*.5,t+d*.5,b*.5+150,d*.5+150)) continue;
        const [u,v]=p.uv;
        const args=[...p.from,...p.to,...(p.blend||staticPin)];
        if(shadows[p.id]){
          const [dx,dy,shade]=shadows[p.id];
          people.append(l,t,b,d,u,v,-shade,0,...args.map((q,i)=>i===2||i===6?q+dx:i===3||i===7?q+dy:q));
        }
        people.append(l,t,b,d,u,v,1,0,...args);
      }
      people.draw(camera);
      const {time,marks}=stage;
      plates.forEach(([x,y,r],i)=>{
        if(!visible(x,y,r,r)) return;
        const strength=stage.energy('silver');
        glints.append(x,y,r,r,0,time*1.9+.7*i+stage.elapsed('silver')*2,.42+strength*.56,0,0,0,0,0);
      });
      const toast=stage.energy('toast');
      if(toast>.05){
        const [a,b,u,v]=stage.index.get('cup').to;
        const x=a*3158-b*1398+u,y=b*3158+a*1398+v;
        glints.append(x,y,37,13,4,time*4,toast,0,0,0,0,0);
      }
      for(const [a,b,c,d,e,f,bow] of streams){
        const r=Math.max(e,f)+Math.abs(c-a)*.5+Math.abs(bow)+2;
        if(!visible((a+c)*.5,(b+d)*.5,r,(d-b)*.5)) continue;
        const g=a>5000?'water':'spring', strength=stage.energy(g);
        const flow=time*1.69+stage.elapsed(g)*1.12;
        glints.append((a+c)*.5,(b+d)*.5,r,(d-b)*.5,1,flow,.69+.29*strength,0,(a-c)/r,e/r,f/r,bow/r);
      }
      for(const [x,y,w,h] of [[6548,2154,76,28],[6454,2183,86,21],[6695,2199,64,21],[6159,1661,27,7]]){
        if(visible(x,y,w,h)) glints.append(x,y,w,h,2,time,.88+stage.energy('water')*.45,0,0,0,0,0);
      }
      for(const m of marks) {
        const t=(time-m.time)/.84;
        if(t>=0&&t<1) glints.append(m.x,m.y,m.r,m.r*.89,3,1-(1-t)**2,(1-t)**1.4,0,0,0,0,0);
      }
      glints.draw(camera);
    }
  };
}
