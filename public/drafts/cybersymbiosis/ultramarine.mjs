// The three channels of felt are independent: a long tide, short pools
// and the tooth of the sheet. Only the wet washes flow over the tooth.
const vertex = `#version 300 es
out vec2 uv;
void main() {
  vec2 corner = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  uv = vec2(corner.x, 1.-corner.y);
  gl_Position = vec4(2.*corner-1.,0.,1.);
}`;

const ground = `#version 300 es
precision highp float;
in vec2 uv;
out vec4 colour;
uniform sampler2D felt;
uniform float clock, page;
uniform vec2 point;
uniform float age;
const vec3 paper = vec3(1.);
const vec3 blue = vec3(.052,.219,.94);
const vec3 rust = vec3(.96,.24,.09);
const vec3 jade = vec3(.034,.635,.57);
const vec3 pink = vec3(1.,.28,.36);

float sat(float x){return clamp(x,0.,1.);}
float sq(float x){return x*x;}
float fog(vec2 p){return texture(felt,p).r-.5;}
float dust(vec2 p){return texture(felt,p).b-.5;}
float edge(vec2 p){return texture(felt,p).g-.5;}
float ellipse(vec2 p, vec2 c, vec2 r, float slant){
  p -= c;
  p.y += p.x*slant;
  return 1.-length(p/r);
}

// Diluted colour, a narrow line of sediment, and drier broken bristles.
// The transparent layers multiply rather than fading over each other.
float granule, brine, rag, bloom, fibres;
vec3 wash(float d, float wet, vec3 hue, float load) {
  float s = d + .05*rag + .038*granule;
  float rim = 1.-smoothstep(.001,.064,abs(s-.013));
  float bed = smoothstep(-.015, .016, s);
  float paint = mix(.41+.5*smoothstep(0.,.4,s), .98,wet);
  paint += .23*brine+.23*rag+.25*granule + .21*fibres;
  paint = bed*(paint+.34*rim+.23*bloom);
  float deposit = max(.0,load*paint);
  vec3 lake = mix(hue, hue*vec3(.69,.46,.57),smoothstep(.74,1.42,deposit));
  return mix(paper,lake, sat(deposit));
}

void main(){
  vec2 p = uv;
  float t = clock*.47;
  float ag = clamp(age,0.,4.);
  float r = length(p-point);
  float wave = exp(-sq((r-.185*ag)/(.032+.028*ag)))*(1.-smoothstep(.0,3.,ag));
  float puddle = 1.-smoothstep(0.,.19+.044*ag,r);
  float spread = puddle*(1.-smoothstep(.28,3.,ag));
  vec2 q = p + vec2(.018*sin(t+.7),.025*cos(t*.66));
  q += .031*sin(vec2(t*.4,-t*.8)+p.yx*6.+p.xy*2.);
  q += .026*vec2(fog(p*.9),fog(p.yx*.8+.67));
  q += (p-point)*.39*wave;
  granule = dust(p*1.05);
  fibres = dust(p*vec2(.23,1.174)+.63);
  brine = fog(q*.88)+.43*edge(q*.82+.16);
  rag = edge(p*1.6+.18)+.5*edge(p*3.2)+.32*dust(p*.68);
  float wet = fog(q*.52+.35);
  float curl = edge(q*1.13) + .45*edge(q*1.82+.23);
  bloom = (1.-smoothstep(.0,.137,abs(brine+.27*curl+.2*wet)))-.23;
  float fray = rag*.085+fibres*.035+granule*.018;
  float tide = .048*brine+.026*curl+.064*wet+fray*.23;
  float breath = .5+.5*sin(t*1.12);
  vec3 ink = paper;
`;

const plates = {
  // A brush turned on its side. Water runs down the left of the loading,
  // with a dry split through the middle where the ferrule was lifted.
  flood: `
  float w = p.y+.22*p.x-.047*sin(5.*p.x+1.4)-.028*sin(t+p.x*5.);
  w += tide-.16*page;
  float cut = (.76+.065*cos(p.x*4.-.8)+.04*breath)-w;
  float foot = smoothstep(.0,.095,1.-p.y);
  float head = smoothstep(.025,.17,p.y+fray*.45);
  float sky = min(w-.225+fray,cut+.12+tide+fray);
  ink *= wash(sky,.25,vec3(.21,.57,1.),.29);
  float swipe = min(w-.34+.024*sin(p.x*11.),cut+.034*cos(4.*p.x)+.5*fray);
  ink *= wash(swipe,.12,vec3(.035,.31,1.),.74);
  float deep = w-.391+.058*sin((p.x-.2)*7.+t*.33)+.04*curl;
  float tip = cut-.018+.039*sin(q.x*9.)+.17*fray;
  float pigment = min(deep,tip);
  ink *= wash(pigment,.94,blue,1.04+.28*wet+.24*brine);
  float split = w-.539+.023*cos(q.x*10.+.315*t)+.006*curl;
  float slit = abs(split)-.0025-.004*sat(1.7*q.x)*abs(fibres+.65);
  float bristle = edge(vec2(.17*p.x,7.*w));
  ink *= wash(min(min(tip-.037,deep-.02),split-.021+.021*bristle),.76,blue,.79);
  ink *= wash(min(min(tip-.064,deep-.074),-split-.028+.013*bristle),.89,blue,.87);
  ink *= wash(min(cut+.006,w-.585+.038*wet)-.046,.6,blue,.43);
  float scratch = (1.-smoothstep(-.002,.004,slit+.002*granule))*
                    smoothstep(.055,.35,p.x)*smoothstep(.008,.16,1.-p.x);
  ink = mix(ink,paper,.88*scratch);
  float lift = abs(split+.018+.013*sin(p.x*6.9)+.034*wet)-.0009;
  ink = mix(ink,paper,(1.-smoothstep(.0,.002,lift))*.6*sat(.69+bristle));
  ink = mix(paper,ink,head*foot);
  `,
  // Two very differently coloured hands, turning about a common pivot.
  duet: `
  vec2 joint=mix(vec2(.48,.54),point,.78);
  vec2 h=(p-joint)*vec2(1.,.74);
  float d=length(h);
  float twist = 5.5*d+.25*sin(t)+page*.65;
  vec2 a=mat2(cos(twist),sin(twist),-sin(twist),cos(twist))*h;
  float x=a.y+.53*a.x+tide;
  float radius=.323-d+.86*tide;
  float one=min(radius,x+.044+fray)+.023;
  float two=min(radius,-x+.024+fray)+.031;
  ink *= wash(radius+.042,.45,vec3(.94,.71,.36),.19);
  ink *= wash(one,.4,blue,.56);
  ink *= wash(two,.28,rust,.48);
  ink *= wash(min(one-.034,.108-abs(x-.12))+.83*fray,.87,blue,1.);
  ink *= wash(min(two-.069,.11-abs(x+.11))+.65*fray,.89,rust,.91);
  ink *= wash(min(one-.081,x-.11),.67,blue,.81);
  ink *= wash(.09-d+.3*tide,.41,pink,.83);
  // A ring round the meeting point invites another touch. The two
  // branches are drawn above it and so remain clear even at full bloom.
  float beat = fract(clock*.49);
  float hand = length((p-point)*vec2(1.,.74))+.003*rag;
  float circle = 1.-smoothstep(.0005,.004,abs(hand-(.026+.092*beat)));
  ink = mix(ink,vec3(1.,.84,.45),.86*circle*sin(beat*3.14159));
  ink = mix(paper,ink,smoothstep(.0,.117,min(p.y,1.-p.y)));
  `,
  grove: `
  vec2 v=p-.5;
  v.y+=.36*v.x-.072*sin(6.6*p.x+t*.27);
  float trunk=.171-abs(v.y)+tide+.056*sin(p.x*6.);
  ink*=wash(trunk+.055,.14,jade,.21);
  ink*=wash(trunk,.08,jade,.43);
  ink*=wash(trunk-.078+fray,.62,blue,.69);
  ink*=wash(trunk-.069-.098*sin(v.x*7.+.44+page*3.2),.37,blue,.75);
  ink*=wash(ellipse(p,vec2(.79,.29),vec2(.16,.08),.48)+2.5*tide,.3,rust,.69);
  ink=mix(paper,ink,smoothstep(.0,.098,min(p.y,1.-p.y)));
  `,
  pool: `
  vec2 s=p;
  s.y+=.01*cos(t+7.*p.x)+.48*tide;
  float pool=s.y-.45-.15*sq(2.*(s.x-.52))+.03*page;
  float lake=ellipse(s,vec2(.56,.48),vec2(.36,.134),.039);
  ink*=wash(lake+.41+fray,.1,jade,.21);
  ink*=wash(pool+.069,.1,vec3(.13,.57,.91),.26);
  ink*=wash(pool-.054+.32*fray,.1,jade,.33);
  ink*=wash(pool-.225+sin(p.x*5.-1.8)*.061,.32,blue,.51);
  ink*=wash(pool-.319+brine*.083,.29,blue,.9);
  float rip=length((p-vec2(.57,.46))*vec2(1.,4.2));
  float rr=.5+.5*sin(70.*(rip+.008*rag)-2.8*t);
  ink=mix(ink,paper,smoothstep(.84,1.,rr)*.64*(1.-smoothstep(.28,.91,rip)));
  ink=mix(paper,ink,smoothstep(.19,.31,p.y));
  `
};

const finish = `
  float drop = wave*.55+spread;
  ink = mix(ink, mix(blue,vec3(.02,.106,.43),spread),sat(drop)*.81);
  ink = mix(ink,paper,wave*.52+spread*.17+sat((.8-ink.g)*.24)*max(.0,granule+.26*fibres));
  colour=vec4(ink,1.);
}`;

export function pigment(canvas, sheet, plate) {
  const gl = canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,stencil:false});
  if (!gl) return;
  const program = gl.createProgram();
  for (const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,ground+plates[plate]+finish]]) {
    const shader=gl.createShader(type);
    gl.shaderSource(shader,source);
    gl.compileShader(shader);
    gl.attachShader(program,shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program,gl.LINK_STATUS)) {
    const message=gl.getProgramInfoLog(program);
    gl.deleteProgram(program);
    throw Error(`Paint: ${message}`);
  }
  gl.useProgram(program);
  const [clock, page, point, age] = ['clock','page','point','age'].map(key=>gl.getUniformLocation(program,key));
  gl.bindTexture(gl.TEXTURE_2D,gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,sheet);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  return (time, progress, x, y, elapsed) => {
    gl.viewport(0,0,canvas.width,canvas.height);
    gl.uniform1f(clock,time);
    gl.uniform1f(page,progress);
    gl.uniform2f(point,x,y);
    gl.uniform1f(age,elapsed);
    gl.drawArrays(gl.TRIANGLES,0,3);
  };
}
