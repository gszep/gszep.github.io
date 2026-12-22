// Small shared shading vocabulary. The two backends use the same pigment,
// atmosphere and light equations; only bindings and stage IO are different.
const constants=`eye right above gaze lens car axle roof nose pane glowA glowB`.split(' ')
const types={vec2f:'vec2',vec3f:'vec3',vec4f:'vec4',f32:'float'}
function gl(s){
  return s.replace(/fn (\w+)\((.*?)\) -> (\w+)/g,(_,name,args,t)=>
    `${t} ${name}(${args.replace(/(\w+): *(\w+)/g,'$2 $1')})`)
    .replace(/var (\w+): *(\w+)/g,'$2 $1')
    .replace(/\bu\.(\w+)/g,(_,k)=>`u[${constants.indexOf(k)}]`)
    .replace(/\b(vec[234]f|f32)\b/g,t=>types[t])
    .replace(/textureSampleLevel\(ink, pen,/g,'textureLod(ink,').replaceAll('atan2(','atan(')
}

const brush=`
fn sat(x: f32) -> f32 { return clamp(x,0.0,1.0); }
fn swatch(st: vec2f, lod: f32) -> vec3f {
  return textureSampleLevel(ink, pen, st, max(0.0,lod)).rgb - vec3f(0.5);
}
fn dot2(x: vec2f) -> f32 { return dot(x,x); }
fn ochre(v: vec3f) -> f32 {
  return sat(0.62 - 0.51*v.x + v.z*0.12);
}
fn drift(p: vec2f) -> f32 {
  var g: vec2f = p*vec2f(0.0041,0.013) + vec2f(0.004*u.eye.w,0.0);
  return swatch(g,2.5).x*0.90 + swatch(g*0.35,1.5).x*1.43;
}
`

const sky=`
fn clouds(uv: vec2f) -> vec3f {
  var d: vec2f = ((uv*2.0 - vec2f(1.0))-u.lens.zw)/u.lens.xy;
  var v: vec3f = normalize(u.gaze.xyz + d.x*u.right.xyz+d.y*u.above.xyz);
  var h: f32 = v.y;
  var glint: f32 = ochre(v);
  var x: f32 = atan2(v.x,v.z)/6.283185;
  var t: f32 = u.eye.w*0.0015;
  var p: vec2f = vec2f(x*2.0-t,h*1.49);
  var slow: vec3f = swatch(p + vec2f(0.63,-0.11),0.45);
  var grain: vec3f = swatch(p*vec2f(3.0,2.5)+vec2f(t*0.43,0.4),0.62);
  var streak: vec3f = swatch(p*vec2f(2.0,5.0)-vec2f(t,0.32)+slow.xx*0.019,1.24);
  var billow: f32 = slow.x*0.68+grain.x*0.27+streak.x*0.18;
  var y: f32 = h*(1.0+v.x*v.x*0.41)+billow*0.074+v.x*0.05 + 0.014*cos(9.0*v.x) - 0.019*v.z;
  var lid: f32 = smoothstep(0.268,0.434,y+0.05*streak.x);
  var fold: f32 = smoothstep(0.271,0.316,y+0.057*streak.x)*(1.0-smoothstep(0.309,0.351,y-grain.x*0.05));
  var ribbon: f32 = smoothstep(0.14,0.34,h)*(0.25+0.9*streak.x+0.34*grain.x);
  var base: vec3f = mix(vec3f(0.87,0.691,0.478),vec3f(1.03,0.913,0.685),glint);
  base = base + vec3f(0.116,0.118,0.123)*exp(-abs(h-0.012)*13.5)*glint;
  base = mix(base,vec3f(0.627,0.511,0.424),sat(h*1.94+billow*0.52));
  var smoke: vec3f = mix(vec3f(0.371,0.32,0.313),vec3f(0.151,0.145,0.18),sat(y*1.8-0.35+billow*0.33));
  var tone: vec3f = mix(base,smoke,sat(lid+fold*0.69+ribbon*0.36));
  tone += vec3f((grain.y*0.067+slow.y*0.039+grain.x*0.08+streak.y*0.056+streak.x*0.042)*(0.65+0.39*lid));
  var bottom: vec3f = mix(vec3f(0.73,0.602,0.45),vec3f(0.28,0.225,0.212),smoothstep(0.18,0.91,-h+slow.x*0.17)) + vec3f(grain.x*0.14);
  return mix(tone,bottom,smoothstep(0.025,0.17,-h));
}
`

const shape=`
fn transform(p: vec3f) -> vec3f { return u.axle.xyz*p.x+u.roof.xyz*p.y+u.nose.xyz*p.z; }
fn twist(p: vec3f, axis: vec3f, a: f32) -> vec3f {
  return p*cos(a) + cross(axis,p)*sin(a)+axis*dot(axis,p)*(1.0-cos(a));
}
fn moveCar(p: vec3f, part: f32, point: f32) -> vec3f {
  var q: vec3f = p;
  if(part>0.5 && part<4.5) {
    var center: vec3f = vec3f((fract(part*0.5)-0.25)*(-3.14),0.41,1.325*(1.0-2.0*step(2.5,part)))*point;
    q = twist(q-center,vec3f(1.0,0.0,0.0),u.axle.w);
    if(part<2.5){ q=twist(q,vec3f(0.0,1.0,0.0),u.car.w); }
    q+=center;
  }
  if(part>4.5 && part<5.5) {
    var hub: vec3f = vec3f(0.235,0.985,-0.266)*point;
    q = hub+twist(q-hub,vec3f(0.0,-0.407,0.913416),-u.car.w*4.8);
  }
  if(part>6.5){
    var tach: f32 = step(7.5,part);
    var center: vec3f = mix(vec3f(0.149,0.961,0.031),vec3f(0.298,0.949,0.031),tach)*point;
    var angle: f32 = mix(u.right.w*0.162,u.above.w*4.32,tach);
    q=center+twist(q-center,vec3f(0.0,0.0,1.0),-angle);
  }
  return transform(q)+u.car.xyz*point;
}
fn clipPoint(p: vec3f) -> vec4f {
  var q: vec3f = p-u.eye.xyz;
  var d: f32 = dot(u.gaze.xyz,q);
  var xy: vec2f = vec2f(dot(u.right.xyz,q),dot(u.above.xyz,q))*u.lens.xy + u.lens.zw*d;
  return vec4f(xy,d*1.000016-0.088,d);
}
fn pigment(code: f32) -> vec3f {
  var k: vec3f = floor(code/vec3f(65536.0,256.0,1.0));
  return (k-256.0*floor(k/256.0))/255.0;
}
`

const surface=`
fn rockPaint(p: vec3f, n: vec3f, base: vec3f, info: vec3f, lod: f32, dist: f32) -> vec3f {
  var dry: f32 = info.z;
  var axis: f32 = p.x*0.82-p.z*0.42+0.27*p.y;
  var seam: vec2f = vec2f(info.y*0.58,info.x*1.54);
  var layer: vec2f = vec2f(axis,p.y+0.23*p.x+0.085*p.z);
  var d: vec3f = swatch(layer*vec2f(0.021,0.037),lod-0.8);
  var veins: vec3f = swatch(seam+vec2f(0.0,d.x*0.014),lod-5.1);
  var fleck: vec3f = swatch(layer.yx*vec2f(0.066,0.108)+d.xx*0.018,lod+0.85);
  var rake: vec3f = swatch(vec2f(p.y,p.x-p.y*0.33+p.z*0.24)*vec2f(0.0051,0.0097),lod-4.18);
  var paint: f32 = d.x*0.69+d.y*0.32+veins.x*0.69+veins.y*0.78+fleck.y*0.51+rake.y*0.58;
  var cut: f32 = dot(n,vec3f(-0.889,0.38,0.15))+paint*0.65;
  var edge: f32 = smoothstep(0.29,1.19,cut)*dry;
  var lit: f32 = sat(0.27+cut*0.46+n.y*0.21);
  var pigment: vec3f = base*(0.429+lit*0.48+paint*0.26);
  pigment+=vec3f(0.486,0.346,0.178)*edge*(0.67+paint);
  var gild: f32 = smoothstep(0.79,1.62,dry)*smoothstep(0.06,0.61,max(cut,0.0)+veins.y);
  pigment+=vec3f(0.16,0.11,0.059)*gild*(0.83+rake.y);
  pigment+=vec3f(0.18,0.148,0.128)*smoothstep(0.29,0.72,paint+0.12*cut)*(0.47+dry*0.73);
  pigment+=vec3f(0.033,0.024,0.044)*(1.0-lit);
  pigment+=vec3f(0.068,0.05,0.032)*d.x;
  return pigment;
}
fn stonePaint(p: vec3f, base: vec3f, info: vec3f, mat: f32, lod: f32) -> vec3f {
  var uv: vec2f = info.xy;
  var d: vec3f = swatch(uv*vec2f(0.049,0.21),lod+1.14);
  var k: vec3f = swatch(uv*vec2f(0.23,0.32),lod+2.19);
  var joint: vec2f = uv*vec2f(0.659,2.21)+k.xx*0.033;
  joint=vec2f(joint.x+0.43*floor(joint.y),joint.y);
  var gap: vec2f = abs(fract(joint)-vec2f(0.5));
  var dark: f32 = smoothstep(0.48,0.509,gap.x);
  var value: f32 = 0.99;
  if(mat<3.0){
    dark+=smoothstep(0.465,0.505,gap.y);
    value=0.65+0.33*smoothstep(-0.13,0.77,uv.y);
  }
  return base*(value+d.x*0.19+d.y*0.15+k.y*0.19+k.z*0.27-0.21*dark*sat(3.6-lod));
}
fn roadPaint(p: vec3f, base: vec3f, info: vec3f, lod: f32, dist: f32) -> vec3f {
  var s: f32 = info.y;
  var x: f32 = info.x;
  var uv: vec2f = vec2f(s,x*3.0);
  var k: vec3f = swatch(uv*vec2f(0.037,0.097),lod+0.91);
  var fine: vec3f = swatch(uv*vec2f(0.153,0.171)+k.xx*0.013,lod+1.73);
  var dust: vec3f = swatch(uv.yx*vec2f(0.377,0.485),lod+2.8);
  var gutter: f32 = smoothstep(0.69,1.0,abs(x)+fine.x*0.069);
  var mark: f32 = 1.0-smoothstep(0.0,0.156,abs(abs(x+0.056*k.x+0.06*sin(s*0.18))-0.358));
  var scuff: vec3f = swatch(uv*vec2f(0.174,0.391)+k.xy*0.022,lod+1.21);
  var wash: f32 = k.x*0.33+fine.x*0.129+fine.y*0.19+k.y*0.158+dust.y*0.24+dust.z*0.28-0.27*gutter-0.079*mark+scuff.y*0.138;
  var light: f32 = sat(0.42+0.37*sin(s*0.096+0.77)+0.26*cos(s*0.121+1.6*x)-0.22*x-0.24*smoothstep(0.2,0.9,x));
  var c: vec3f = base*(0.438+0.452*light+wash+smoothstep(35.0,180.0,dist)*0.289);
  c+=vec3f(0.054,0.049,0.052)*(1.0-light);
  return c;
}
fn enamel(p: vec3f, n: vec3f, base: vec3f, mat: f32, v: vec3f) -> vec3f {
  var sun: vec3f = normalize(vec3f(-0.81,0.54,0.17));
  var light: f32 = sat(0.29+dot(sun,n)*0.53+n.y*0.18);
  var reflection: vec3f = reflect(v,n);
  var shine: f32 = smoothstep(-0.06,0.10,reflection.y)*(1.0-smoothstep(0.155,0.45,reflection.y));
  var lip: f32 = pow(1.0-sat(abs(dot(n,v))),3.0);
  var c: vec3f = base*(0.59+light*0.6);
  var steel: vec3f = vec3f(1.0,0.88,0.66);
  if(mat>4.5 && mat<5.5){
    var side: f32 = dot(p-u.car.xyz,u.axle.xyz);
    var tail: f32 = dot(p-u.car.xyz,u.nose.xyz);
    var polish: f32 = smoothstep(0.58,0.83,n.y)*(1.0-smoothstep(0.84,0.944,n.y));
    c=base*(0.417+0.73*light+side*0.068+0.076*smoothstep(-1.9,0.9,tail))+vec3f(1.0,0.64,0.43)*(shine*0.16+lip*0.097+polish*0.11);
    c*=0.76+0.24*smoothstep(-1.0,-0.45,tail)+0.21*smoothstep(0.61,0.9,abs(side));
  }
  if(mat>5.5 && mat<6.5){
    c=base*(0.416+0.349*light+shine*0.37+lip*0.27)+steel*(0.38*shine+0.121*light);
  }
  if(mat>6.5 && mat<7.5){c=base*1.15+vec3f(0.041);}
  if(mat>7.5 && mat<8.5){c=base*(1.1+u.roof.w*1.68)+vec3f(0.05,0.031,0.003)*u.roof.w;}
  if(mat>8.5){c=base*(0.83+light*0.56);}
  if(mat<4.5){
    var local: vec2f = vec2f(dot(p-u.car.xyz,u.axle.xyz),dot(p-u.car.xyz,u.roof.xyz));
    var burl: vec3f = swatch(local*vec2f(0.46,1.76),0.8);
    c*=0.91+burl.x*0.24+burl.y*0.22;
  }
  var elev: f32 = dot(p-u.car.xyz,u.roof.xyz);
  return c*(0.73+0.27*smoothstep(0.0,0.71,elev))+vec3f(0.018,0.012,0.021);
}
fn lamps(p: vec3f, c: vec3f) -> vec3f {
  var q: vec3f = p-u.car.xyz;
  var x: f32 = dot(q,u.axle.xyz);
  var z: f32 = dot(q,u.nose.xyz);
  var y: f32 = dot(q,u.roof.xyz);
  var pool: f32 = exp(-dot2(vec2f((abs(x)-0.5)/(0.64+abs(z)*0.13),(z-5.4)*0.127)));
  var beam: f32 = pool*smoothstep(1.4,3.9,z)*(1.0-smoothstep(0.03,1.85,abs(y)));
  var patches: f32 = exp(-dot2(vec2f((abs(x)-0.785)*5.2,(abs(z)-1.325)*2.68)));
  var shadow: f32 = sat(1.0-smoothstep(0.44,1.15,dot2(vec2f(x*0.88,z*0.45)))+patches)*(1.0-smoothstep(0.06,0.63,abs(y)));
  var red: f32 = u.roof.w*exp(-dot2(vec2f(x,(z+2.6)*0.9)));
  return c*(1.0-shadow*0.78)+vec3f(0.345,0.316,0.223)*beam+red*vec3f(0.11,0.012,0.0);
}
fn air(p: vec3f, v: vec3f, c: vec3f, dist: f32, mat: f32) -> vec3f {
  var g: f32 = ochre(v);
  var amber: vec3f = mix(vec3f(0.599,0.51,0.459),vec3f(0.945,0.823,0.64),g);
  var veil: f32 = (1.0-exp(-dist*0.0015))*(0.77-0.44*smoothstep(0.02,0.38,v.y));
  var fog: vec3f = mix(vec3f(0.394,0.346,0.345),amber,0.63-0.45*smoothstep(0.02,0.34,v.y));
  var tone: vec3f = mix(c,fog,veil);
  var level: f32 = p.y - max(0.0,u.car.y*0.94);
  var sheet: f32 = drift(vec2f(p.x+0.39*p.z,p.y*1.45+0.13*p.z));
  var low: f32 = 1.0-smoothstep(-21.0,-3.6,level+sheet*9.1);
  var mid: f32 = smoothstep(47.0,239.0,dist)*(1.0-smoothstep(-10.0,22.0,level+sheet*27.0));
  var wisp: f32 = smoothstep(81.0,319.0,dist)*smoothstep(-0.12,0.68,sheet)*0.81*(1.0-smoothstep(32.0,213.0,level));
  var f: f32 = sat(0.94*low+0.234*mid+wisp)*smoothstep(8.0,32.0,dist);
  if(mat>9.5 && mat<10.5){
    tone=mix(c,vec3f(0.688,0.715,0.659),0.49+0.12*g)+vec3f(0.009,0.019,0.041);
    f=sat(f*0.52+0.27);
  }
  return mix(tone,amber+vec3f(0.177*sheet),f);
}
fn paint(w: vec3f, normal: vec3f, base: vec3f, info: vec3f, mat: f32) -> vec3f {
  var dist: f32 = length(w-u.eye.xyz);
  var v: vec3f = (w-u.eye.xyz)/max(0.001,dist);
  var lod: f32 = log2(max(0.01,dist*156.0/u.pane.y));
  var c: vec3f = base;
  if(mat>3.5 && mat<9.5) {
    return enamel(w,normal,base,mat,v);
  }
  if(mat<1.5){c=roadPaint(w,base,info,lod,dist);}
  if((mat>1.5 && mat<2.5) || mat>13.5){c=stonePaint(w,base,info,mat,lod);}
  if(mat>2.5 && mat<3.5){c=rockPaint(w,normal,base,info,lod,dist);}
  if(mat>11.5 && mat<12.5){
    var froth: vec3f = swatch(vec2f(info.y-u.eye.w*0.19,info.x),1.3);
    c=base*(0.537+froth.y*0.45+froth.x*0.56+info.z*0.18+info.y*0.25);
  }
  if(dist<68.0){c=lamps(w,c);}
  return air(w,v,c,dist,mat);
}
`

const varnish=`
fn glow(p: vec2f, lamp: vec4f) -> vec3f {
  var d: f32 = length((p-lamp.xy)*u.pane.xy)/max(1.0,lamp.z);
  return vec3f(1.0,0.81,0.41)*lamp.w*(0.36*exp(-d*0.65)+0.066*exp(-d*0.16));
}
fn oil(uv: vec2f) -> vec3f {
  var dim: vec2f = u.pane.xy;
  var st: vec2f = uv*dim/u.pane.z;
  var grains: vec3f = swatch(st,0.0);
  var bristle: vec3f = swatch(st*vec2f(0.591,0.85)+vec2f(0.31),0.0);
  var size: f32 = u.pane.z*0.001;
  var center: vec2f = uv + size*vec2f(grains.y+bristle.x*0.53,bristle.y+grains.z*0.71)*2.3/dim;
  var original: vec3f = fetchTone(center);
  var d: vec2f = size*vec2f(0.76+bristle.x*1.62,bristle.y*3.0+grains.x*0.79)/dim;
  var s: vec3f = (fetchTone(center-d)+fetchTone(center+d))*0.5;
  var t: vec3f = (fetchTone(center+vec2f(-d.y,d.x))+fetchTone(center-vec2f(-d.y,d.x)))*0.5;
  var inked: vec3f = mix(s,t,smoothstep(-0.12,0.12,length(s-original)-length(t-original)));
  var tone: vec3f = mix(original,inked,0.48);
  tone+=glow(uv,u.glowA)+glow(uv,u.glowB);
  var light: f32 = dot(tone,vec3f(0.28,0.58,0.14));
  var tooth: f32 = grains.z*0.21+bristle.z*0.085+grains.y*0.049+bristle.y*0.063;
  tone+=vec3f(tooth*(0.62+light*0.57)+0.014*(grains.x+bristle.x));
  var fade: f32 = smoothstep(0.17,0.61,dot2(uv-vec2f(0.49,0.48)));
  return tone*(1.032-0.247*fade)-vec3f(0.013,0.012,0.007);
}
`

const position=`
  var p: vec3f = pos.xyz;
  var n: vec3f = field.xyz;
  if (pos.w>3.5 && pos.w<9.5) {
    p=moveCar(p,field.w,1.0);
    n=moveCar(n,field.w,0.0);
    if(field.w>5.5 && field.w<6.5 && u.nose.w>0.5){p=u.eye.xyz-u.gaze.xyz;}
  }
`

const uniforms=`struct Scene {${constants.map(v=>v+':vec4f,').join('\n')}}
@group(0) @binding(0) var<uniform> u: Scene;
@group(0) @binding(1) var pen: sampler;
@group(0) @binding(2) var ink: texture_2d<f32>;
@group(0) @binding(3) var image: texture_2d<f32>;`

export function webGPUShaders(){
  return `${uniforms}
struct Vertex {
  @builtin(position) pos: vec4f,
  @location(0) w: vec4f,
  @location(1) n: vec3f,
  @location(2) color: vec3f,
  @location(3) info: vec3f
}
struct Screen {
  @builtin(position) pos: vec4f,
  @location(0) uv: vec2f
}
fn fetchTone(p:vec2f) -> vec3f {
  return textureSampleLevel(image,pen,clamp(vec2f(p.x,1.0-p.y),vec2f(0.0009),vec2f(0.9991)),0.0).rgb;
}
${brush+shape+sky+surface+varnish}
@vertex fn vertex(@location(0)pos:vec4f,@location(1)field:vec4f,@location(2)other:vec4f) -> Vertex {
  ${position}
  return Vertex(clipPoint(p),vec4f(p,pos.w),n,pigment(other.x),other.yzw);
}
@vertex fn screen(@builtin(vertex_index) id:u32) -> Screen {
  let uv=vec2f(f32((id<<1u)&2u),f32(id&2u));
  return Screen(vec4f(uv*2.0-vec2f(1.0),1.0,1.0),uv);
}
@fragment fn scene(i:Vertex) -> @location(0) vec4f {
  return vec4f(paint(i.w.xyz,i.n,i.color,i.info,i.w.w),1.0);
}
@fragment fn background(i:Screen) -> @location(0) vec4f { return vec4f(clouds(i.uv),1.0); }
@fragment fn post(i:Screen) -> @location(0) vec4f { return vec4f(oil(i.uv),1.0); }`
}

export function webGLShaders(){
  const pre=`#version 300 es
precision highp float;
uniform vec4 u[${constants.length}];
uniform sampler2D ink;
`
  const rect=pre+`out vec2 uv;
void main(){uv=vec2((gl_VertexID<<1)&2,gl_VertexID&2); gl_Position=vec4(uv*2.0-1.0,1.0,1.0);}`
  const attr=`vec4 w; $ vec3 nrm; $ vec3 color; $ vec3 info;`
  return [
    [pre+`layout(location=0) in vec4 pos;
layout(location=1) in vec4 field;
layout(location=2) in vec4 other;
out ${attr.replaceAll('$','out')}
${gl(shape)}
void main(){
  ${gl(position)}
  gl_Position=clipPoint(p);gl_Position.z=gl_Position.z*2.0-gl_Position.w;
  w=vec4(p,pos.w); nrm=n; color=pigment(other.x); info=other.yzw;
}`,pre+`in ${attr.replaceAll('$','in')}
out vec4 result;
${gl(brush+surface)}
void main(){result=vec4(paint(w.xyz,nrm,color,info,w.w),1.0);}`],
    [rect,pre+`in vec2 uv;out vec4 result;
${gl(brush+sky)}
void main(){result=vec4(clouds(uv),1.0);}`],
    [rect,pre+`in vec2 uv;out vec4 result;
uniform sampler2D image;
vec3 fetchTone(vec2 p){return texture(image,p).rgb;}
${gl(brush+varnish)}
void main(){result=vec4(oil(uv),1.0);}`]
  ]
}
