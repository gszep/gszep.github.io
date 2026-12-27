// A flat cut through the old glaze. All dimensions, including the widths of
// the brush marks, are in the plane of the beach. There is no camera tilt.
const vertex = `#version 300 es
out vec2 screen;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  screen = vec2(p.x, 1. - p.y);
  gl_Position = vec4(p * 2. - 1., 0., 1.);
}`;

const prelude = `#version 300 es
precision highp float;
precision highp sampler2D;
in vec2 screen;
out vec4 frag;
uniform sampler2D paper;
uniform float clock, aspect;
const float tau = 6.283185307;
const float repeatSize = 24.;
const mat2 slant = mat2(.8, .6, -.6, .8);
float sat(float x) { return clamp(x, 0., 1.); }
vec2 ink(vec2 p) { return 2.*textureLod(paper, p/repeatSize, 0.).xy-1.; }
float noise(vec2 p) { return ink(p).x; }
float along() { return (screen.y-.5)*clamp(aspect, .76, 2.5); }
`;

// Make the four-channel sheet once on the GPU. Two independent soft fields
// move the paint; the distances to nuclei and joins form holes and filaments.
const mill = prelude + `
vec4 seed(vec2 p) {
  vec2 q = mod(p, repeatSize);
  vec4 a = fract(q.xyxy * vec4(.11369,.13787,.12397,.17913));
  a += dot(a, a.wzxy + 31.41);
  return fract((a.xzyw+a.wxyz)*a.zywx);
}
void main() {
  vec2 p = gl_FragCoord.xy * (repeatSize/768.);
  vec2 cell = floor(p), f = fract(p), v = f*f*(3.-2.*f);
  vec2 a = mix(seed(cell).xy, seed(cell+vec2(1,0)).xy, v.x);
  vec2 b = mix(seed(cell+vec2(0,1)).xy, seed(cell+1.).xy, v.x);
  float first = 8., next = 8.;
  for (int j=-1; j<=1; ++j) for (int i=-1; i<=1; ++i) {
    vec2 k = vec2(i,j);
    vec2 d = k + .08 + .84*seed(cell+k).zw - f;
    float r = dot(d,d);
    next = min(next, max(first,r));
    first = min(first,r);
  }
  frag = vec4(mix(a,b,v.y), sqrt(first), sqrt(next)-sqrt(first));
}`;

// Two samples per scanline. The first holds the lip and its recent high-water
// mark; the second records the lagging bore and the direction of the backwash.
// History here is analytic, so the very first frame can already have wet sand.
const tide = prelude + `
float swash(float y, float t) {
  float a = 2.75*y+.38;
  float phase = fract(t*.142 - .134*y + .057*sin(2.*a+.26*t)
                          + .028*sin(5.1*a-.32*t) + .018*sin(8.*a+.5*t));
  float run = smoothstep(0.,.43,phase)-smoothstep(.43,1.,phase);
  float swell = .5+.5*sin(.41*t+2.3*y+sin(a));
  float bend = .033*sin(2.*a-.7)+.021*sin(3.2*a+.1)+.01*cos(5.8*a);
  float ruffle = .024*noise(vec2(y*5.3,t*.23)) + .014*noise(vec2(t*.41,13.7*y))
               + .008*noise(vec2(y*32.-.2*t,t*.55));
  return .435 + bend + ruffle + .019*swell + (.126+.044*swell)*run;
}
vec2 pack16(float x) {
  vec2 k = vec2(1.,255.)*x;
  return vec2(floor(k.y)/255.,fract(k.y));
}
void main(){
  float y = along(), t = clock + 2.03;
  float lip = swash(y,t);
  if (gl_FragCoord.x < 1.) {
    float wet = lip;
    for (int i=1; i<=10; i++) {
      float dt = float(i)*.58;
      wet = max(wet, swash(y,t-dt)-.005*dt-.00075*dt*dt);
    }
    frag = vec4(pack16(lip),pack16(wet));
  } else {
    float previous = swash(y,t-.38);
    frag = vec4(pack16(swash(y,t-.96)), sat(.5+13.*(lip-previous)),
      .5+.5*sin(y*6.2+.57*t+1.9*sin(y*4.4-.4*t)));
  }
}`;

const paint = prelude + `
uniform sampler2D tideLine;
float unpack16(vec2 p) { return p.x+p.y/255.; }
float ridge(float d, float w) { return 1.-smoothstep(0.,w,abs(d)); }
float pulp(vec2 p) {
  return .60*noise(p) + .28*noise(2.23*slant*p+.52) + .12*noise(5.1*p+2.71);
}
void main() {
  float t = clock, y = along(), x = screen.x;
  vec2 p = vec2(x,y);
  vec4 mark = texture(tideLine,vec2(.25,screen.y));
  vec4 wash = texture(tideLine,vec2(.75,screen.y));
  float front = unpack16(mark.rg), highWater = unpack16(mark.ba);
  float bore = unpack16(wash.xy), run = wash.z, swell = wash.w;
  vec3 seed = fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  seed += dot(seed,seed.yzx+33.33);
  float grain = fract((seed.x+seed.y)*seed.z)-.5;
  vec2 sheet = ink(slant*p*5.1);
  vec2 ground = p + sheet*.018;
  // Raked marks in the sand stay registered while the sea lifts off them.
  float ochre = pulp(ground*vec2(4.,2.6)+8.);
  float silt = noise(ground*vec2(38.,18.))+.45*noise(p*vec2(122.,90.));
  float score = 146.*ground.x + 4.*sin(5.*y) + 1.16*sin(34.*ground.y+4.*x);
  float stria = cos(score) * (1.-smoothstep(.7,2.8,fwidth(score)));
  float grit = ink(p*vec2(490.,520.)).x;
  float fleck = smoothstep(.57,.91,grit)*smoothstep(.08,.55,silt+ochre);
  vec3 sand = mix(vec3(.965,.659,.282), vec3(1.,.905,.664),
                  sat(.38+.36*ochre+.18*sheet.y+.35*(x-.6)));
  sand += (.012*stria+.023*silt+.028*grit+.091*grain)-fleck*vec3(.19,.24,.22);
  float mica = noise(slant*ground*267.+.7*sheet);
  sand += .14*smoothstep(.66,.94,mica)-.18*smoothstep(.74,.95,-mica);
  float trace = x+.018*sin(12.*y)+.013*sin(23.*y+2.*x)+.008*sheet.x+.002*silt;
  sand -= vec3(.03,.068,.058)*ridge(trace-.73,.024)*smoothstep(-.25,.5,ochre+sheet.x);
  sand += vec3(.02,.036,.061)*ridge(trace-.75,.011);
  float seam = x - highWater + .013*sheet.y+.006*silt;
  float wet = 1.-smoothstep(-.026,.022,seam);
  sand *= mix(vec3(1.),vec3(.825,.775,.745),wet);
  sand += (.085*ridge(seam-.004,.008)+.07*ridge(seam+.016,.024))*vec3(1.,.89,.65);

  // Advection is different on the two sides of the break. The leading lace
  // runs with the lip, the stranded threads slip back through it more slowly.
  vec2 loose = vec2(x-.038*t, y+.011*t);
  vec2 flow = vec2(x-.41*front-.24*bore, y+.02*sin(t*.65+6.*y));
  vec2 curl = ink(6.6*flow+vec2(-.11*t,.14*t));
  vec2 stream = flow + .028*curl + .008*ink(21.*flow+curl+.21*t);
  vec2 small = ink(51.*stream-.22*t);
  float fringe = .019*curl.x+.011*small.x+.005*noise(89.*stream)+.0016*grit;
  float d = x-front+fringe;
  float depth = -d;
  float shadow = ridge(d-.004,.017);
  sand *= 1.-.245*shadow;
  // The retreating film mirrors the blue over a narrow band of wet ochre.
  float film = wet*ridge(d,.114)*(.56-.27*run);
  sand = mix(sand,vec3(.44,.747,.705)+.09*silt,film);

  float under = pulp(ground*vec2(6.,4.));
  vec2 drift = ink(loose*vec2(8.,5.)+.3*sheet);
  vec2 chop = loose+.034*drift+.012*ink(25.*loose+.12*t);
  float rill = pulp(chop*vec2(50.,14.));
  float shoal = x + .066*under + .049*drift.y + .012*silt;
  vec3 inkBlue = vec3(.018,.235,.392);
  vec3 celadon = vec3(.105,.79,.815);
  vec3 water = mix(inkBlue,vec3(.018,.565,.745),smoothstep(-.12,.23,shoal));
  water = mix(water,celadon,smoothstep(.09,.40,shoal));
  water = mix(water,vec3(.55,.865,.793),.82*smoothstep(.29,.59,shoal));
  water += (.085*rill+.043*drift.x+.024*grain)*vec3(.82,1.,.87);
  // Broken, oblique ridges running towards the shore. A different pocket
  // catches the light on every swell, rather than a repeated row of stripes.
  float wave = 4.3*x - .213*t + .35*y + .17*sin(7.8*y-.43*t)
             + .165*drift.y + .064*rill;
  float line = fract(wave+.5)-.5;
  float ridgeLight = ridge(line,.084);
  float leap = smoothstep(-.42,.67,noise(chop*vec2(4.6,6.))+.57*small.y);
  water *= 1.-.15*ridge(line-.10,.11);
  water += vec3(.074,.12,.089)*ridge(line+.022,.24);
  vec2 net = textureLod(paper,(chop*vec2(36.,24.)+.3*drift+.05*t)/repeatSize,0.).ba;
  float glint = (1.-smoothstep(.0,.087,net.y))*smoothstep(.14,.57,rill+.32*drift.x);
  water += vec3(.17,.19,.16)*glint + .028*stria;
  float plume = ridge(line-.018-.06*small.x,.047+.11*leap);
  float broken = smoothstep(.26,.75,.42*small.y+.56*drift.x+.3*rill+leap);
  float breakers = sat((.08+.47*leap)*ridgeLight + .38*glint*ridge(line+.14,.17)
                       + .7*plume*broken*sat(.35+net.x-.46*small.x));

  // White gouache pulls apart between cells, with several scales of openings.
  vec2 lace = textureLod(paper,(stream*vec2(26.,29.)+.09*small+.06*t)/repeatSize,0.).ba;
  vec2 froth = textureLod(paper,(stream*86.+.36*curl-.1*t)/repeatSize,0.).ba;
  float bubbles = smoothstep(.11,.44,lace.x) + .41*(1.-smoothstep(.03,.18,lace.y));
  float thread = (1.-smoothstep(.02,.18,froth.y))*smoothstep(.12,.52,froth.x);
  float fluff = .68*noise(stream*18.+vec2(.21*t,0.))+.32*small.y;
  float width = .069 + .050*run + .034*swell + .038*curl.y;
  float body = 1.-smoothstep(.0,width*1.48,depth);
  float islands = .77*body+.48*fluff+.28*bubbles+.17*thread+.055*grain;
  float lacework = smoothstep(.565,.77,islands)*(1.-smoothstep(width,1.82*width,depth));
  float spill = (1.-smoothstep(.25*width,1.92*width,depth)) *
      (.67*(1.-smoothstep(.02,.144,lace.y))+.42*thread) * smoothstep(-.4,.5,fluff+.28);
  float crest = ridge(d+.004,.016+.006*small.y);
  float foam = sat(lacework+spill+crest);
  float gaps = (1.-smoothstep(.055,.255,froth.x)) * smoothstep(.008,.036,depth);
  float pool = (1.-smoothstep(.075,.36,lace.x+.14*fluff))*smoothstep(.005,.047,depth);
  foam *= 1.-max(gaps*(.36+.33*(1.-run)),pool*.95);
  // A thinner line of spindrift crosses the water as the leading lace ebbs.
  float driftLine = x-bore+.114+.036*curl.y+.008*small.y;
  float braid = ridge(driftLine,.024+.016*fluff)*smoothstep(-.46,.55,fluff+.62*curl.x);
  foam = max(foam,braid*sat(.62+.56*bubbles-.32*thread));
  float veil = 1.-smoothstep(-.001,.0025,d);
  float drops = ridge(d,.042) * smoothstep(.44,.78,small.y+.52*grit);
  drops += wet*ridge(seam+.014,.032)*smoothstep(.51,.86,silt+.46*grit)*.7;
  vec3 surf = mix(water,sand,.46*ridge(d,.18)*(1.-run));
  vec3 color = mix(sand,surf,veil);
  vec3 porcelain = vec3(1.,1.,.976)-vec3(.15,.075,.026)*sat(.25-.65*fluff-.33*small.x);
  color = mix(color,porcelain,max(sat(drops),veil*max(foam,breakers)));
  // Diffuse light at the head of the sheet leaves the ink title readable.
  float bloom = 1.-smoothstep(.19,.56,screen.y+.028*sheet.x);
  color = mix(color, vec3(.97,.979,.916),bloom*(.36+.26*(1.-smoothstep(0.,.47,x))));
  frag = vec4(color+.015*grain,1.);
}`;

export function makeIntertidal(canvas) {
  const gl = canvas.getContext('webgl2', {
    alpha:false, antialias:false, depth:false, stencil:false, powerPreference:'low-power'
  });
  if (!gl) return null;
  function program(fragment) {
    const handle = gl.createProgram();
    for (const [kind,src] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader=gl.createShader(kind);
      gl.shaderSource(shader,src);
      gl.compileShader(shader);
      gl.attachShader(handle,shader);
      gl.deleteShader(shader);
    }
    gl.linkProgram(handle);
    if (!gl.getProgramParameter(handle,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(handle));
    gl.useProgram(handle);
    const find=name=>gl.getUniformLocation(handle,name);
    gl.uniform1i(find('paper'),0);
    gl.uniform1i(find('tideLine'),1);
    const time=find('clock'), shape=find('aspect');
    return (target,w,h,seconds=0,ratio=1)=>{
      gl.useProgram(handle);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.viewport(0,0,w,h);
      gl.uniform1f(time,seconds);
      gl.uniform1f(shape,ratio);
      gl.drawArrays(gl.TRIANGLES,0,3);
    };
  }
  function surface(unit,w,h,wrap) {
    const target=gl.createFramebuffer(), texture=gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,texture);
    gl.texStorage2D(gl.TEXTURE_2D,1,gl.RGBA8,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,wrap);
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,texture,0);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE) throw Error('No render target');
    return target;
  }
  gl.disable(gl.DITHER);
  const sheet=surface(0,768,768,gl.REPEAT);
  program(mill)(sheet,768,768);
  const lines=surface(1,2,1024,gl.CLAMP_TO_EDGE);
  const measure=program(tide), lay=program(paint);
  let fence;
  return function print(seconds) {
    if (fence) {
      if (gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED) return false;
      gl.deleteSync(fence);
    }
    const ratio=canvas.height/canvas.width;
    measure(lines,2,1024,seconds,ratio);
    lay(null,canvas.width,canvas.height,seconds,ratio);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    return true;
  };
}
