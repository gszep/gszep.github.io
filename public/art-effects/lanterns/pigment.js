import {aperture,atlases,reach} from './lamplight.js';

// The paint equations are shared by WebGPU and the WebGL2 fallback. Keep this
// little common subset to expressions, typed locals and ordinary branches; emit
// the stage interfaces, sampling and coordinate conventions separately.
const fields = ['eye','lens','time','origin','pose','hero','pair','size'];
const uniform = gpu => gpu ? `
struct Uniforms { ${fields.map(f=>`${f}: vec4f,`).join(' ')} }
@group(0) @binding(0) var<uniform> u: Uniforms;
` : `#version 300 es
precision highp float;
precision highp int;
layout(std140) uniform Uniforms { ${fields.map(f=>`vec4 ${f};`).join(' ')} } u;
`;
function body(source,gpu) {
  if(!gpu) return source.replace(/\bv\./g,'');
  return source.replace(/\b(float|vec[234]) (\w+) = /g,'var $2: $1 = ')
    .replace(/\bvec([234])\b/g,'vec$1f').replace(/\bfloat\b/g,'f32');
}
const varying = gpu => gpu ? `
struct Varyings {
  @builtin(position) clip: vec4f,
  @location(0) wp: vec3f,
  @location(1) nor: vec3f,
  @location(2) wash: vec4f,
  @location(3) uv: vec2f,
}
` : `vec3 wp;
VV vec3 nor;
VV vec4 wash;
VV vec2 uv;
`;
function sampling(gpu,post) {
  let text=gpu?'@group(0) @binding(1) var silk: sampler;\n':'';
  for(const [i,name] of (post?['art','frame']:['art','sprig','illum','portal']).entries()) {
    text+=gpu?`
@group(0) @binding(${i+2}) var ${name}Map: texture_2d<f32>;
fn ${name}(coord:vec2f)->vec4f {return textureSample(${name}Map,silk,coord);}
`:`uniform sampler2D ${name}Map;
vec4 ${name}(vec2 coord){return texture(${name}Map,${name==='frame'||name==='portal'?'vec2(coord.x,1.-coord.y)':'coord'});}
`;
  }
  return text+(gpu?`fn hash(p:vec2f)->f32 {`:`float hash(vec2 p){`)+body(`
  vec3 h = fract(vec3(p.x,p.y,p.x)*vec3(.1031,.103,.0973));
  h = h + vec3(dot(h,h.yzx+vec3(33.33)));
  return fract((h.x+h.y)*h.z);
}
`,gpu);
}

// Both passes use the very same interpolated positions, including the
// painting's foreshortening, the walking hem and the carriers' moving cloth.
const model = `
  vec3 point = mix(pos,other,u.pose.y);
  if(u.pose.z==1.) {
    point.x *= 1.16;
    point.y -= .068*smoothstep(.03,.98,point.y)*(1.-smoothstep(.97,1.66,point.y));
    point.z *= .88;
  }
  float s = sin(u.origin.w);
  float c = cos(u.origin.w);
  vec3 w = u.origin.xyz + vec3(c*point.x+s*point.z,point.y,c*point.z-s*point.x)*u.pose.x;
`;
const transform = model+`
  vec3 n = mix(normal.xyz,otherN.xyz,u.pose.y);
  float kind = floor(color.a*255.+.5);
  if(kind==5. || kind==6.) {
    w.x += .009*sin(w.y*3.1+w.x*2.+u.time.x*.62+u.time.y*.23)*min(1.,w.y);
  }
  if(kind==13.) {
    float beat = u.time.y+coord.x*3.;
    w += vec3(.36*sin(beat*1.1),.105*sin(beat*1.98)+coord.y*sin(beat*7.26),.23*cos(beat*.72));
    w.y += .38*(1.-smoothstep(0.,3.,length(w.xz-u.hero.xz)));
  }
  v.nor = vec3(c*n.x+s*n.z,n.y,c*n.z-s*n.x);
  v.wp = w;
  v.uv = coord;
  v.wash = vec4(color.rgb,kind);
  vec3 q = w-u.eye.xyz;
  float d = sin(u.eye.w)*q.x+cos(u.eye.w)*q.z;
  float x = cos(u.eye.w)*q.x-sin(u.eye.w)*q.z;
  vec2 xy = vec2(x,q.y)*u.lens.xy+u.lens.zw*d;
`;

const grid = gpu => gpu?`
struct Pools { pos:array<vec4f,32>, tiles:array<vec4f,32>, axes:array<vec4f,32>, cells:array<vec4u,768> }
@group(0) @binding(6) var<uniform> lights: Pools;
`:`layout(std140) uniform Pools { vec4 pos[32]; vec4 tiles[32]; vec4 axes[32]; uvec4 cells[768]; } lights;
`;

// Projection and lookup use +z for the second coordinate looking down,
// -y on all four sides. Flip the WebGPU projected y, not the texture address.
const project=`
  vec3 ray = w-lamp;
  float drop = -ray.y;
  float major = drop;
  vec2 plane = ray.xz;
  if(face==1 || face==2) {plane=vec2(ray.z,drop);major=ray.x;}
  if(face==3 || face==4) {plane=vec2(ray.x,drop);major=ray.z;}
  if(face==2 || face==4) {major=-major;}
  plane *= ${aperture};
`;
export function depthShaders(gpu) {
  const vars=uniform(gpu)+grid(gpu);
  return gpu?[vars+`
struct Depth { @builtin(position) clip:vec4f, @location(0) sprout:vec3f }
@vertex fn vertexMain(@location(0) pos:vec3f,@location(2) color:vec4f,
  @location(3) coord:vec2f,@location(4) other:vec3f,@builtin(instance_index) slice:u32)->Depth {
  let lamp=lights.pos[slice/5u].xyz;
  let face=i32(slice%5u);
  ${body(model+project,true)}
  return Depth(vec4f(plane.x,-plane.y,major-.06,major), vec3f(coord,color.a*255.));
}`,`
@group(0) @binding(1) var silk: sampler;
@group(0) @binding(2) var leaves: texture_2d<f32>;
@fragment fn fragmentMain(@location(0) sprout:vec3f) {
  if(abs(sprout.z-5.)<.5 && textureSampleLevel(leaves,silk,sprout.xy,0.).a<.485) {discard;}
  if(abs(sprout.z-12.)<.5) {discard;}
}`]:[vars+`
layout(location=0) in vec3 pos;
layout(location=2) in vec4 color;
layout(location=3) in vec2 coord;
layout(location=4) in vec3 other;
uniform int slice;
out vec3 sprout;
void main(){
  vec3 lamp=lights.pos[slice/5].xyz;
  int face=slice%5;
  ${model+project}
  gl_Position=vec4(plane,major-.12,major);
  sprout=vec3(coord,color.a*255.);
}`,`#version 300 es
precision highp float;
uniform sampler2D sprigMap;
in vec3 sprout;
void main(){
  if(abs(sprout.z-5.)<.5 && textureLod(sprigMap,sprout.xy,0.).a<.485) discard;
  if(abs(sprout.z-12.)<.5) discard;
}`];
}

function illumination(gpu) {
  const [still,live]=atlases;
  return grid(gpu)+(gpu?`
@group(0) @binding(7) var compare: sampler_comparison;
@group(0) @binding(8) var masonry: texture_depth_2d;
@group(0) @binding(9) var walkers: texture_depth_2d;
fn moving(uv:vec2f,z:f32)->f32 {return textureSampleCompareLevel(walkers,compare,uv,z);}
fn localLight(w:vec3f,n:vec3f,actor:bool)->f32 {
  let cell=vec2i(floor(w.xz*.5))+vec2i(16);
  if(any(cell<vec2i(0)) || any(cell>=vec2i(32,48))){return 0.;}
  let bin=lights.cells[cell.y*16+cell.x/2];
  var ids=select(bin.xy,bin.zw,cell.x%2==1);
  var sum=0.;
  for(var j=0;j<8;j++){
    if(j==4){ids.x=ids.y;}
    if(ids.x==0u){break;}
    let i=i32(ids.x&255u)-1;
    ids.x=ids.x>>8u;
    var face=0;
` : `
uniform highp sampler2DShadow masonry;
uniform highp sampler2DShadow walkers;
float moving(vec2 uv,float z){return texture(walkers,vec3(uv,z));}
float localLight(vec3 w,vec3 n,bool actor) {
  ivec2 cell=ivec2(floor(w.xz*.5))+ivec2(16);
  if(any(lessThan(cell,ivec2(0)))||any(greaterThanEqual(cell,ivec2(32,48))))return 0.;
  uvec4 bin=lights.cells[cell.y*16+cell.x/2];
  uvec2 ids=cell.x%2==1?bin.zw:bin.xy;
  float sum=0.;
  for(int j=0;j<8;j++){
    if(j==4)ids.x=ids.y;
    if(ids.x==0u)break;
    int i=int(ids.x&255u)-1;
    ids.x=ids.x>>8u;
    int face=0;
`)+body(`
    vec4 src = lights.pos[i];
    vec3 ray = w-src.xyz;
    float r2 = dot(ray,ray);
    float facing = -dot(n,ray);
    if(r2>=${reach*reach}. || facing<=0. || ray.y>.08) {continue;}
    float r = sqrt(r2+.0001);
    float nl = facing/r;
    float major = -ray.y;
    vec2 plane = ray.xz;
    float tile = src.w;
    if(abs(ray.x)>major || abs(ray.z)>major) {
      if(abs(ray.x)>abs(ray.z)){
        major=abs(ray.x);plane=vec2(ray.z,-ray.y);
        face=1;if(ray.x<0.){face=2;}
      } else {
        major=abs(ray.z);plane=vec2(ray.x,-ray.y);
        face=3;if(ray.z<0.){face=4;}
      }
      tile=lights.tiles[i][face-1];
    }
    vec2 st = clamp(plane*(${aperture*.5}/max(.06,major)),vec2(-.48),vec2(.48))+vec2(.5);
    float idx = float(i*5+face);
    float row = floor(idx/${still.cols}.);
    vec2 box = vec2(idx-row*${still.cols}.,row);
    vec2 uv0 = (box+st)/vec2(${still.cols}.,${still.rows}.);
    // Slope-dependent receiver bias is only for static self-shadowing.
    // Walkers don't need it on the pavement: a heel meets its shadow exactly.
    float bias = min(.059,.003+.014*sqrt(max(0.,1.-nl*nl))/max(.08,nl));
    float testZ = 1.-.06/max(.06,major*(1.-bias));
    float visible = ${gpu?'textureSampleCompareLevel(masonry,compare,uv0,testZ)':'texture(masonry,vec3(uv0,testZ))'};
    if(visible<=0.) {continue;}
    if(tile>0. && !actor) {
      idx=tile-1.;
      row=floor(idx/${live.cols}.);
      box=vec2(idx-row*${live.cols}.,row);
      vec2 uv1 = (box+st)/vec2(${live.cols}.,${live.rows}.);
      float z = 1.-.06/max(.06,major-.001);
      // Four interleaved bilinear depth comparisons; a small angular
      // footprint widens in metres away from the glass.
      vec2 tap = vec2(.86,.32)/${live.size}.;
      vec2 a = tap/vec2(${live.cols}.,${live.rows}.);
      vec2 b = vec2(tap.y,-tap.x)/vec2(${live.cols}.,${live.rows}.);
      visible*=.25*(moving(uv1+a,z)+moving(uv1-a,z)+moving(uv1+b,z)+moving(uv1-b,z));
    }
    // A hood with two high triangular openings, plus softer light through
    // the side panes. Its cutoff is an angle at the glass, never wall UVs.
    vec4 axis = lights.axes[i];
    float along = abs(dot(ray.xz,axis.xy));
    float across = abs(dot(ray.xz,axis.zw));
    float rim = -ray.y-.362*along-.664*across;
    float pane = smoothstep(-.66,.46,-ray.y-.42*across-.643*along);
    float softness = .032+.98*smoothstep(3.35,5.59,r);
    float beam = .156+.844*max(.91*pane,smoothstep(-softness,softness,rim));
    float power = 23.*beam*(1.-smoothstep(4.4,${reach}.,r))*(1.-smoothstep(-.14,.08,ray.y));
    sum += visible*nl*power/(8.+r2);
  }
  return sum;
}
`,gpu);
}

const paint = `
  vec3 w = v.wp;
  vec3 q = w-u.eye.xyz;
  float d = length(q);
  float depth = sin(u.eye.w)*q.x+cos(u.eye.w)*q.z;
  float k = floor(v.wash.a+.5);
  vec3 pigment = v.wash.rgb;
  vec3 n = normalize(v.nor+vec3(.000001));
  if(dot(n,q)>0.) { n=-n; }
  // Near-side walls dissolve like a thin glaze over the world. Draw the rest
  // first, including the woman, so the transition never cuts a hole into sky.
  float opacity = 1.;
  if(k!=9. && u.pose.z==0. && depth < u.pose.w-.109) {
    vec3 toFigure = u.hero.xyz-u.eye.xyz+vec3(0.,.87,0.);
    vec3 offset = q-toFigure*depth/u.pose.w;
    float side = length(offset.xz);
    float spread = smoothstep(.11,1.38,u.pose.w-depth);
    opacity = smoothstep(depth*.073,depth*(.228+spread*.287)+.054,side)*smoothstep(.22,.87,depth);
  }
  if((opacity<1.)!=(u.size.z>.5) || opacity<.009) {discard;}
  float sun = u.time.z;
  float clock = u.time.x;
  float walk = u.time.y;
  vec2 plane = vec2(w.x+w.z*.74,w.y-w.z*.29);
  vec3 bristle = art(plane*.249).rgb-vec3(.5);
  float tooth = bristle.x;
  if(k==9. || k==11.) {
    vec2 g = w.xz;
    vec3 earth = art(g*vec2(.148,.232)).rgb-vec3(.5);
    float broad = art(g*vec2(.045,.136)).b-.5;
    float left = mix(-2.23,-3.14,smoothstep(-18.,-9.6,-g.y));
    float right = 2.09+.067*sin(g.y*.41);
    float road = step(left,g.x)*step(g.x,right)*(1.-smoothstep(27.,39.,g.y));
    float light = illum((g+vec2(32.,13.))/64.).r-.5;
    light *= (1.-smoothstep(30.,31.9,abs(g.x)))*smoothstep(-13.,-10.,g.y)*(1.-smoothstep(48.,51.,g.y));
    vec3 dirt = vec3(.409,.372,.339) + vec3(earth.b*.38+broad*.4+earth.r*.16);
    vec3 stone = vec3(.637,.625,.654) + vec3((art(g*vec2(.166,.156)).g-.5)*.47+earth.b*.18+broad*.18);
    // Incise every joint at sub-pixel width even viewed obliquely. An uneven
    // light lip on the sunward side leaves the seams legible into the distance.
    vec2 width = max(fwidth(g),vec2(.002));
    if(road>.0 && d<35.) {
      float row = g.y+.056*sin(3.46*g.y)+.005*sin(g.x*5.4+g.y)+.008*earth.r;
      float course = floor(row/.462);
      float s = hash(vec2(course,3.));
      float tile = .365+.212*s;
      float col = g.x+sin(g.x*4.13+course)*.04+g.y*(s-.43)*.032+s*.73+.019*earth.b;
      vec2 joints = vec2(tile,.462);
      vec2 gap = (fract(vec2(col,row)/joints+vec2(.5))-vec2(.5))*joints;
      vec2 lines = vec2(1.)-smoothstep(vec2(.0001),width*.81+vec2(.003),abs(gap));
      vec2 lip = vec2(1.)-smoothstep(vec2(.0001),width*.85+vec2(.002),abs(gap-vec2(.009)));
      vec2 weight = min(vec2(1.),vec2(.0095)/width);
      float tint = hash(vec2(floor(col/tile),course));
      stone += vec3(.061*(tint-.5)+dot(weight,lip*.105-lines*(.242+.113*s)));
    }
    vec3 moors = mix(vec3(.34,.314,.324),vec3(.44,.411,.389),smoothstep(28.,55.,g.y));
    moors += vec3(earth.b*.35+earth.r*.17+broad*.48);
    float court = max(smoothstep(17.,35.,g.y),smoothstep(4.,19.,abs(g.x)));
    pigment = mix(mix(dirt,moors,court),stone,road);
    if(g.y>64.95 || g.y< -12. || abs(g.x)>19.) {
      float shelf = step(64.95,g.y)*(1.-smoothstep(74.98,75.6,g.y));
      vec3 escarp = vec3(.502,.461,.427)+vec3(broad*.35+earth.b*.32+earth.r*.24);
      escarp += vec3(.032*cos(g.x*.45+g.y*.24)+.021*sin(w.y*2.7+g.x*.21));
      vec3 chalk = vec3(.732,.722,.738)+vec3(earth.b*.46+broad*.61+earth.r*.26);
      float band = max(step(64.95,g.y),max(smoothstep(19.,30.,abs(g.x)),1.-smoothstep(-19.,-12.,g.y)));
      pigment = mix(pigment,mix(escarp,chalk,shelf),band);
    }
    if(k==11.) {
      pigment = v.wash.rgb*(.87+.1*abs(n.y))+vec3(.37*earth.r+.42*earth.b);
    }
    pigment += min(0.,light)*vec3(.526,.48,.399);
    float field = illum(clamp((g+vec2(64.,15.))/128.,vec2(.004),vec2(.996))).g-.502;
    pigment += vec3(field*.69 - .112*n.x-.047*n.z);
    // At the second hour, light catches petals scattered between the stones.
    vec2 flower = g*4.3;
    float seed = hash(floor(flower));
    vec2 f = fract(flower)-vec2(.23+.4*seed,.46);
    if(seed>.913 && length(f*vec2(.7,1.5))<.114) {pigment+=vec3(.39,.34,.28)*sun;}
  } else if(k==3.) {
    vec2 face = vec2(w.x+w.z,w.y);
    float glaze = art(face*vec2(.202,.269)).r-.5;
    pigment += vec3(.47*glaze+bristle.b*.22+.014*sin(4.3*w.y+1.8*w.x));
    pigment -= vec3(.074*(1.-smoothstep(0.,.15,w.y)));
  } else if(k==5.) {
    vec4 twig = sprig(v.uv);
    if(twig.a<.485) { discard; }
    pigment *= twig.rgb;
    pigment += vec3(.019,.014,.025);
    pigment *= 1.+.15*n.y+.14*sun;
  } else if(k==7.) {
    float filament = .87+.117*sin(115.*w.x+13.*w.z+7.*w.y)+.65*tooth;
    pigment *= filament+.088+.036*sin(clock*1.09+w.x);
  } else if(k==12.) {
    float inner = min(min(v.uv.x,1.-v.uv.x),1.-v.uv.y);
    float ribbon = sin(w.y*41.+7.*w.x+walk);
    float range = length(w.xz-u.hero.xz);
    float reveal = 1.-smoothstep(10.,20.,range);
    float edge = exp(-inner*34.)*(1.-smoothstep(7.,26.,range));
    float dust = hash(floor(w.xy*127.));
    if(dust>reveal+edge) { discard; }
    vec2 glass = vec2(v.uv.x,1.-v.uv.y);
    glass.x += tooth*.014+.0013*ribbon;
    vec3 echo = portal(clamp(glass,vec2(.003),vec2(.997))).rgb;
    pigment = mix(echo,pigment,clamp(edge+.16*(1.-reveal)+.073*dust,0.,1.));
  } else if(k==13.) {
    if(d>17. || walk<.05) {discard;}
    pigment *= (1.-smoothstep(8.,23.,d)*.44);
  } else if(k==14.) {
    vec2 pool = w.xz;
    float wave = sin(walk*.63+pool.y*62.+tooth*4.+pool.x*3.);
    vec2 reflection = v.uv-vec2(q.x,q.z)*.39/d;
    float radius = length(reflection-vec2(.09,.015*wave));
    float disc = 1.-smoothstep(.183,.211,radius);
    pigment = vec3(.153,.155,.169)+vec3(.78,.72,.62)*disc;
    pigment += vec3(.031*wave+bristle.b*.31+.127*exp(-radius*3.)-.067*length(v.uv));
  } else {
    float lit = dot(n,vec3(-.61,.68,-.41));
    if(k==1.) {
      pigment *= .925+.303*lit;
      if(u.pose.z==1. && pigment.r<.162) {pigment*=.81;}
      float rim = 1.-abs(dot(q/d,n));
      pigment += vec3(.062,.053,.044)*rim*rim;
      pigment += vec3(.207*tooth);
    } else if(k==4.) {
      float bark = art(vec2(plane.x*1.41,w.y*.158)).r-.5;
      pigment *= .85+.41*lit+1.22*bark;
    } else if(k==8.) {
      pigment *= .86+.4*lit+.38*tooth;
      pigment += vec3(.103,.092,.081)*pow(max(0.,lit),12.);
    } else {
      pigment += vec3(.32*tooth+.19*bristle.b);
    }
  }
  // The direct terms add before exposure. Losing a lamp can never subtract
  // skylight or darken the contribution from a different pool.
  if(k==9. || k==10. || k==11. || k==3. || k==1. || k==4. || k==6. || k==8.) {
    float direct = localLight(w,n,u.pose.z!=0.);
    float glow = (1.-exp(-direct))*(1.-sun*.49);
    float night = (1.-smoothstep(32.,55.,w.z))*(1.-smoothstep(19.,32.,abs(w.x)))*smoothstep(-25.,-12.,w.z);
    night*=1.-.6*sun;
    if(k==9. || k==11. || k==10.) {
      // A gentler shoulder on the darker stones keeps both silhouettes
      // legible between two posts, even where one pool fills the other.
      glow=(.37*(1.-exp(-2.2*direct))+.315*direct)*(1.-sun*.49);
      pigment *= vec3(1.)-vec3(.337,.311,.238)*night;
      pigment += vec3(.39,.354,.286)*glow*(1.-.51*smoothstep(29.,49.,w.z));
      float contact = 1.-smoothstep(.07,.37,length(w.xz-u.hero.xz)/u.hero.w);
      vec2 delta = w.xz-u.pair.xz;
      vec2 axis = vec2(cos(u.pair.w),-sin(u.pair.w));
      float feet = min(length(delta-axis*1.06),length(delta+axis*1.06));
      contact+=1.-smoothstep(.032,.26,feet);
      pigment*=1.-.27*contact;
    } else if(k==3.) {
      pigment *= vec3(1.)-vec3(.182,.166,.122)*night;
      pigment += vec3(.526,.475,.394)*glow;
    } else {
      pigment *= 1.+.23*glow;
      pigment += vec3(.045,.031,.013)*glow;
    }
  }
  // Air on the far hills is dusty, never blue.
  float mist = .38*smoothstep(19.,122.,d);
  pigment = mix(pigment,vec3(.556,.534,.522),mist);
  pigment = mix(pigment,vec3(.754,.685,.591),.49*sun*smoothstep(1.,85.,d));
  pigment += vec3(.087,.056,.031)*sun;
  vec4 result = vec4(pigment,opacity);
`;

const finish = `
  vec2 px = vec2(1.)/u.size.xy;
  vec2 p = v.uv*u.size.xy;
  vec2 grain = art(p*vec2(.00121,.00097)).rb-vec2(.5);
  vec2 shift = vec2(hash(floor(p)),hash(floor(p)+vec2(11.87,37.2)))-vec2(.5);
  vec2 f = v.uv + px*(shift*.71+grain*1.13);
  vec4 center = frame(f);
  vec4 h = frame(f+vec2(px.x,0.))+frame(f-vec2(px.x,0.));
  vec4 k = frame(f+vec2(0.,px.y))+frame(f-vec2(0.,px.y));
  vec4 edges = .25*(h+k);
  vec4 color = center*.82+edges*.18;
  vec2 axis = ((v.uv*2.-vec2(1.))*vec2(1.,-1.)-u.lens.zw)/u.lens.xy;
  float az = u.eye.w+atan2(axis.x,1.);
  float sun = u.time.z;
  if(color.a<1.) {
    float y = axis.y/sqrt(1.+axis.x*axis.x);
    vec2 skyuv = vec2(az,y);
    vec3 grain2 = art(skyuv*vec2(.89,1.44)).rgb-vec3(.5);
    vec3 sky = mix(vec3(.251,.241,.243),vec3(.112,.116,.132),smoothstep(.018,.19,y));
    sky = mix(sky,mix(vec3(.828,.652,.517),vec3(.256,.269,.32),smoothstep(.022,.32,y)),sun);
    sky += vec3(.233*grain2.z+.091*grain2.x);
    vec2 star = skyuv*144.;
    float rand = hash(floor(star));
    if(rand>.978) {
      sky += vec3(.47*(1.-smoothstep(.03,.128,length(fract(star)-vec2(.5))))*(1.-sun));
    }
    float moon = length(skyuv-vec2(.049,.106));
    sky += sun*vec3(.69,.706,.694)*(1.-smoothstep(.034,.0348,moon));
    color = vec4(color.rgb+sky*(1.-color.a),1.);
  }
  vec3 col = color.rgb;
  float edge = length(center.rgb-edges.rgb);
  col -= vec3(.087*min(1.,edge));
  float amber = max(0.,edges.r-edges.b-.09)*smoothstep(.62,.99,edges.g);
  col += vec3(.23,.191,.16)*amber;
  float flax = (shift.x+shift.y)*.035 + grain.x*.126 + grain.y*.103;
  col += vec3(flax)*(.46+.75*col.g);
  col *= 1.-.125*dot(v.uv-vec2(.5),v.uv-vec2(.5));
  vec4 result = vec4(mix(col,vec3(.926,.872,.765),u.time.w),1.);
`;

export function shaders(gpu) {
  const vars=uniform(gpu);
  const vert=gpu?vars+varying(true)+`
@vertex fn vertexMain(
  @location(0) pos:vec3f, @location(1) normal:vec4f, @location(2) color:vec4f,
  @location(3) coord:vec2f, @location(4) other:vec3f, @location(5) otherN:vec4f
)->Varyings {
  var v:Varyings;
  ${body(transform,true)}
  v.clip=vec4f(xy,d-.061,d);
  return v;
}`:vars+'out '+varying(false).replaceAll('VV','out')+`
layout(location=0) in vec3 pos;
layout(location=1) in vec4 normal;
layout(location=2) in vec4 color;
layout(location=3) in vec2 coord;
layout(location=4) in vec3 other;
layout(location=5) in vec4 otherN;
void main(){
  ${body(transform,false)}
  gl_Position=vec4(xy,d-.122,d);
}`;
  const frag=(post,content)=>gpu?`diagnostic(off, derivative_uniformity);
${vars}${post?'struct Varyings { @location(0) uv: vec2f, }':varying(true)}
${sampling(true,post)}
${post?'':illumination(true)}
@fragment fn fragmentMain(v:Varyings)->@location(0) vec4f {
  ${body(content,true)}
  return result;
}`:vars+(post?'in vec2 uv;\n':'in '+varying(false).replaceAll('VV','in'))+`
out vec4 pixel;
${sampling(false,post)}
${post?'':illumination(false)}
void main(){
  ${body(content,false).replaceAll('atan2(','atan(')}
  pixel=result;
}`;
  const full=gpu?`
struct Screen { @builtin(position) clip:vec4f, @location(0) uv:vec2f, }
@vertex fn vertexMain(@builtin(vertex_index) i:u32)->Screen {
  let p=vec2f(f32((i<<1u)&2u),f32(i&2u));
  return Screen(vec4f(p*2.-1.,0.,1.),vec2f(p.x,1.-p.y));
}`:`#version 300 es
out vec2 uv;
void main(){
  vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);
  gl_Position=vec4(p*2.-1.,0.,1.);
  uv=vec2(p.x,1.-p.y);
}`;
  return [[vert,frag(false,paint)],[full,frag(true,finish)]];
}
