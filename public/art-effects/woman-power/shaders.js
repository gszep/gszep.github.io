// The three paint stages share the same equations on WebGPU and WebGL 2.
// WGSL is the source. Only type spelling and the entry points differ on GL.
const common = `
fn grain(p:vec2f) -> vec4f {
  return noiseAt((p+0.5)/256.0);
}
fn sat(x:f32) -> f32 { return clamp(x,0.0,1.0); }
fn sky(ray:vec3f) -> vec3f {
  let v:f32 = ray.y;
  let uv:vec2f = vec2f(ray.x*1.15+ray.z*0.67,ray.y);
  let swath:vec3f = grain(uv*vec2f(6.5,18.0)).rgb-0.5;
  let scrape:vec3f = grain(uv*vec2f(15.0,183.0)+swath.xz*0.55).rgb-0.5;
  let knife:vec2f = grain(uv*vec2f(28.0,104.0)+swath.xy+uv.yx*vec2f(4.3,13.5)).rg;
  let high:f32 = v+swath.x*0.047+scrape.x*0.006;
  let blue:vec3f = vec3f(0.555,0.68,0.732)+swath*0.055+scrape*0.027;
  let haze:vec3f = vec3f(0.908,0.79,0.617)+swath*0.07;
  let band:vec3f = mix(vec3f(0.768,0.778,0.706),blue,smoothstep(0.049,0.211,high));
  return mix(haze,band,smoothstep(-0.042,0.108,high))
    +smoothstep(0.59,0.9,knife.x)*0.033-smoothstep(0.64,0.83,knife.y)*0.012;
}
`;

// Paint is baked once on the GPU. Distances along and across the load of
// a flat brush are separate. The outer filaments split into dry hairs;
// a stroke can stop short on one edge, show the underpaint, or build a lip.
const ground = `
  let bound:vec4f = i.aux;
  if (any(i.worldTag.xy<bound.xy) || any(i.worldTag.xy>bound.zw)) { discard; }
  let seed:f32 = i.uv.z;
  let t:f32 = i.uv.x;
  let w:f32 = i.uv.w;
  let raw:f32 = i.uv.y+0.12*t*(grain(vec2f(seed,7.3)).x-0.5);
  let mo:vec3f = grain(vec2f(t*3.0,seed)).xyz-0.5;
  let s:f32 = raw+mo.x*0.075;
  let cut:vec4f = grain(vec2f(s*7.0,seed+42.0))-0.5;
  let fiber:vec4f = grain(vec2f(s*w*0.29,seed+t*1.52))-0.5;
  let coarse:vec4f = grain(vec2f(s*6.0+0.19*mo.y,seed+t*1.3))-0.5;
  let slip:f32 = abs(s)+0.041*mo.z+0.03*fiber.x;
  let tip:f32 = abs(t*2.0-1.0)+s*s*0.135+cut.z*0.091+fiber.x*0.034+s*cut.x*0.075;
  let rim:f32 = max(slip,tip);
  let cover:f32 = sat((1.04-rim)*13.5+fiber.w*1.21+coarse.z*0.68);
  let ridge:f32 = smoothstep(0.73,0.94,slip);
  let fleck:f32 = (coarse.w*0.066+fiber.z*0.069+mo.x*0.019)
               +ridge*(0.038+fiber.x*0.102) - smoothstep(0.96,1.01,rim)*0.076;
  let tone:vec3f = i.col.rgb+coarse.xyz*0.047+fleck;
  return vec4f(tone,sat(cover*i.col.a*sat(0.963+0.39*fiber.y+0.22*coarse.w)));
`;

const skin = `
fn bone(n:i32, p:vec4f) -> vec3f {
  return vec3f(dot(U.d[n],p),dot(U.d[n+1],p),dot(U.d[n+2],p));
}
fn project(p:vec3f) -> vec4f {
  let rel:vec3f = p-U.d[0].xyz;
  let z:f32 = dot(rel,U.d[3].xyz);
  return vec4f(dot(rel,U.d[1].xyz)*U.d[1].w,dot(rel,U.d[2].xyz)*U.d[2].w,
               (z-0.25)*1.00025,z);
}
`;
const atlasVertex=`
  o.pos = vec4f(p.x/1536.0-1.0,1.0-p.y/1536.0,0.0,1.0);
  o.worldTag = vec4f(p.xy,0.0,0.0);
`;
const worldVertex=`
  var world:vec3f = p.xyz;
  let tag:f32 = p.w;
  if (tag==2.0 || tag==3.0) {
    let offset:i32 = 8+i32(tag-2.0)*54;
    let a:i32 = offset+3*i32(i.col.x);
    let b:i32 = offset+3*i32(i.col.y);
    let point:vec4f = vec4f(p.xyz,1.0);
    let n:vec4f = vec4f(i.aux.xyz,0.0);
    world = mix(bone(a,point),bone(b,point),i.col.z);
    let normal:vec3f = normalize(mix(bone(a,n),bone(b,n),i.col.z));
    world += normal*(tag-2.0)*0.79;
    o.aux = vec4f(normal,i.col.w);
  }
  o.pos = project(world);
  o.worldTag = vec4f(world,tag);
  if (tag==4.0) {
    o.pos = vec4f(p.xy,0.999999,1.0);
    o.worldTag = vec4f(U.d[3].xyz+U.d[1].xyz*p.x/U.d[1].w+U.d[2].xyz*p.y/U.d[2].w,tag);
  }
`;
const world = `
  // Interpolation of a constant attribute is not bit-exact on all drivers.
  let tag:f32 = floor(i.worldTag.w+0.5);
  let pos:vec3f = i.worldTag.xyz;
  let texel:vec3f = paintAt(i.uv.xy).rgb;
  if (tag==4.0) { return vec4f(sky(normalize(pos)),1.0); }
  let delta:vec3f = pos-U.d[0].xyz;
  let dist:f32 = length(delta);
  let view:vec3f = delta/dist;
  if (tag==2.0 || tag==3.0) {
    let n:vec3f = normalize(i.aux.xyz);
    let face:f32 = dot(n,-view);
    let edge:f32 = 1.0-smoothstep(0.0,0.52,face);
    let drag:vec2f = i.uv.xy*vec2f(318.0,88.0);
    let wash:vec4f = grain(drag)-0.5;
    let stripe:f32 = grain(drag*vec2f(5.2,0.97)).x;
    let sun:f32 = dot(n,vec3f(-0.48,0.71,0.4))+wash.x*0.21;
    let low:f32 = smoothstep(-0.36,-0.19,-sun);
    var pigment:vec3f = texel;
    if (i.aux.w>0.0) {
      pigment = mix(pigment,bridgeAt(i.uv.zw).rgb,sat(i.aux.w*(1.0+wash.x*0.34)));
    }
    let cold:vec3f = mix(pigment*0.835,vec3f(0.32,0.41,0.51),0.15);
    var c:vec3f = mix(pigment,cold,low*0.56);
    c += vec3f(0.061,0.044,0.022)*smoothstep(0.49,0.78,sun);
    let bounce:vec3f = mix(vec3f(0.26,0.52,0.49),vec3f(1.0,0.82,0.49),sat(n.y*1.22-n.x*0.42+0.29));
    c = mix(c,bounce,sat(edge*(wash.y+0.32)*0.66));
    let thin:f32 = smoothstep(0.26,0.46,wash.y+(stripe-0.5)*0.31);
    var opacity:f32 = sat(0.99+0.097*wash.x-edge*(0.47+wash.z*0.71+stripe*0.18)-thin*0.42);
    if (tag==3.0) {
      opacity = sat(0.057+edge*0.23+wash.x*0.31+thin*0.18)*(0.25+0.75*stripe);
      c = mix(c,bounce,0.42);
      if (face<0.0) { discard; }
    }
    return vec4f(mix(c,vec3f(0.62,0.7,0.77),smoothstep(190.0,480.0,dist)*0.36),opacity);
  }
  var base:vec3f = i.col.rgb;
  if (tag==1.0) {
    base = texel*i.col.rgb;
  } else if (tag==0.0) {
    let st:vec2f = vec2f(pos.x+0.81*pos.z, pos.y+0.38*pos.z);
    let daub:vec3f = grain(st*vec2f(0.27,0.64)).xyz-0.5;
    let line:vec3f = grain(st*vec2f(0.38,3.89)+daub.xy*0.33).xyz-0.5;
    let light:f32 = smoothstep(0.19,0.37,daub.y+line.x*0.25);
    base += daub*0.074+line.y*0.039+daub.x*0.072;
    base = mix(base,vec3f(0.89,0.706,0.464),light*0.136);
  }
  if (tag==5.0) {
    let gravel:vec3f = grain(pos.xz*vec2f(0.58,0.16)).xyz;
    base = mix(vec3f(0.26,0.32,0.385),vec3f(0.65,0.569,0.49),gravel.x*0.49+0.21);
    base += (grain(pos.xz*vec2f(21.0,0.24)).x-0.5)*0.057;
  }
  if (pos.y<0.35) {
    let foot:f32 = min(length(pos.xz-U.d[5].xy),length(pos.xz-U.d[5].zw));
    let shadow:f32 = length(pos.xz-U.d[6].xy-vec2f(10.0,-4.0));
    base *= 0.58+smoothstep(2.0,11.0,foot)*0.28+smoothstep(3.0,31.0,shadow)*0.14;
  }
  let aerial:f32 = 0.33*smoothstep(76.0,255.0,dist)+0.67*smoothstep(185.0,542.0,dist);
  let air:vec3f = mix(vec3f(0.44,0.543,0.679),vec3f(0.789,0.777,0.701),smoothstep(228.0,650.0,dist));
  return vec4f(mix(base,air,aerial),1.0);
`;
const finish = `
  let uv:vec2f = i.uv.xy;
  let h:vec2f = vec2f(U.d[4].x,1.0);
  let p:vec2f = uv/h;
  let drift:vec4f = grain(p*31.0)-0.5;
  let flat:vec4f = grain(p*vec2f(88.0,42.0)+drift.xy*0.91)-0.5;
  let drag:vec4f = grain(p*vec2f(319.0,148.0)+flat.xy*1.23)-0.5;
  let grit:vec4f = grain(p*965.0)-0.5;
  let under:vec2f = uv+h*(0.006*drift.xy+0.0034*flat.yz+0.0013*drag.xy+0.0007*grit.wy);
  let col:vec3f = paintAt(under).rgb;
  let motion:vec2f = h*(flat.xy*0.006+drift.yz*0.018);
  let near:vec3f = paintAt(under+motion).rgb;
  let near2:vec3f = paintAt(under-motion*0.62).rgb;
  let loose:vec3f = paintAt(under+motion*2.12).rgb;
  let density:f32 = 0.195+drag.z*0.28+flat.z*0.18;
  var c:vec3f = mix(col,mix(near,near2,0.5+drag.w),density);
  c = mix(c,loose,smoothstep(0.12,0.51,flat.x+drag.w*0.52)*0.35);
  let raised:vec3f = paintAt(under+h*vec2f(0.0006,-0.001)).rgb;
  let height:f32 = dot(raised-col,vec3f(0.28,0.44,0.28));
  let tooth:f32 = grain(p*vec2f(493.0,1903.0)).r-0.5;
  let canvas:f32 = grit.x*0.029+tooth*0.025+(drag.z*0.011+flat.w*0.012)+height*0.28;
  c += canvas+grit.rgb*0.010;
  return vec4f(c,1.0);
`;

const stages={
  bake:[atlasVertex,ground],
  scene:[worldVertex,world],
  finish:[`o.pos=vec4f(p.xy,0.0,1.0);`,finish],
  reduce:[`o.pos=vec4f(p.xy,0.0,1.0);`,`return paintAt(i.uv.xy);`]
};

export function shader(name, gl) {
  const [vertex,fragment]=stages[name];
  const vs=`
    let p:vec4f = i.pos;
    o.col=i.col; o.uv=i.uv; o.aux=i.aux; o.worldTag=vec4f(0.0);
    ${vertex}
  `;
  if (!gl) return `
    struct Input {
      @location(0) pos:vec4f, @location(1) col:vec4f,
      @location(2) uv:vec4f, @location(3) aux:vec4f,
    }
    struct Varying {
      @builtin(position) pos:vec4f, @location(0) col:vec4f,
      @location(1) uv:vec4f, @location(2) aux:vec4f, @location(3) worldTag:vec4f,
    }
    struct Frame { d: array<vec4f,116> }
    @group(0) @binding(0) var<uniform> U:Frame;
    @group(0) @binding(1) var brush:sampler;
    @group(0) @binding(2) var image:texture_2d<f32>;
    @group(0) @binding(3) var repeatBrush:sampler;
    @group(0) @binding(4) var randomTex:texture_2d<f32>;
    fn noiseAt(st:vec2f) -> vec4f { return textureSampleLevel(randomTex, repeatBrush, st, 0.0); }
    fn paintAt(st:vec2f) -> vec4f { return textureSample(image,brush,st); }
    fn bridgeAt(st:vec2f) -> vec4f { return textureSampleLevel(image,brush,st,0.85); }
    ${skin}
    ${common}
    @vertex fn mainVert(i:Input) -> Varying {
      var o:Varying;
      ${vs}
      return o;
    }
    @fragment fn mainFrag(i:Varying) -> @location(0) vec4f {
      ${fragment}
    }`;

  const translate = s => s
    .replace(/fn (\w+)\((.*?)\) -> (\w+)/g,(_,fn,args,type)=>`${type} ${fn}(${args.replace(/(\w+):(\w+)/g,'$2 $1')})`)
    .replace(/(?:var|let) (\w+):(\w+)/g,'$2 $1')
    .replace(/vec(\d)f/g,'vec$1').replace(/\bf32\b/g,'float').replace(/\bi32\b/g,'int')
    .replace(/\bflat\b/g,'smear')
    .replace(/any\(i\.worldTag\.xy<bound\.xy\)/g,'any(lessThan(i.worldTag.xy,bound.xy))')
    .replace(/any\(i\.worldTag\.xy>bound\.zw\)/g,'any(greaterThan(i.worldTag.xy,bound.zw))');
  const header=`#version 300 es
    precision highp float;
    precision highp int;
    struct Data {vec4 pos; vec4 col; vec4 uv; vec4 aux; vec4 worldTag;};
    layout(std140) uniform Frame { vec4 d[116]; } U;
    `;
  return [header+`
    layout(location=0) in vec4 pos;
    layout(location=1) in vec4 col;
    layout(location=2) in vec4 uv;
    layout(location=3) in vec4 aux;
    out Data vary;
    ${translate(skin)}
    void main(){
      Data i=Data(pos,col,uv,aux,vec4(0.0));
      Data o;
      ${translate(vs)}
      vary=o;
      gl_Position=o.pos;
      ${name==='finish'?'':'gl_Position.y*=-1.0;'}
      gl_Position.z=2.0*gl_Position.z-gl_Position.w;
    }`,header+`
    in Data vary;
    uniform sampler2D image, randomTex;
    out vec4 pixel;
    vec4 noiseAt(vec2 st){return texture(randomTex,st);}
    vec4 paintAt(vec2 st){return texture(image,st);}
    vec4 bridgeAt(vec2 st){return textureLod(image,st,0.85);}
    ${translate(common)}
    vec4 mainFrag(){Data i=vary;${translate(fragment)}}
    void main(){pixel=mainFrag();}`];
}
