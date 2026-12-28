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
// Time transports the waves. The reading position only changes how finely
// we describe them, from the smallest flecks to the longest swell.
uniform float clock, aspect, simplify;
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
  float lobes = 1.-smoothstep(.21,.94,simplify);
  float ripples = 1.-smoothstep(.08,.71,simplify);
  float phase = fract(t*.142 - .134*y + .057*sin(2.*a+.26*t)
                          + lobes*.028*sin(5.1*a-.32*t) + ripples*.018*sin(8.*a+.5*t));
  float run = smoothstep(0.,.43,phase)-smoothstep(.43,1.,phase);
  float swell = .5+.5*sin(.41*t+2.3*y+sin(a));
  float bend = (.062-.029*lobes)*sin(2.*a-.7)+(.011+.010*lobes)*sin(3.2*a+.1)
              + .01*lobes*cos(5.8*a);
  if (ripples>0.) {
    bend += ripples*(.024*noise(vec2(y*5.3,t*.23)) + .014*ripples*noise(vec2(t*.41,13.7*y))
                  + .008*ripples*ripples*noise(vec2(y*32.-.2*t,t*.55)));
  }
  return .435 + bend + .019*swell + (.126+.044*swell)*run;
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
    // Round the cusps between successive high-water marks as they become ink.
    float radius = .0001+.036*smoothstep(.15,.88,simplify);
    for (int i=1; i<=10; i++) {
      float dt = float(i)*.58;
      float past = swash(y,t-dt)-.005*dt-.00075*dt*dt;
      float join = max(0.,radius-abs(wet-past));
      wet = max(wet,past)+.25*join*join/radius;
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
uniform float density, firstLine, passageEnd;
uniform bool narrow;
float unpack16(vec2 p) { return p.x+p.y/255.; }
float ridge(float d, float w) { return 1.-smoothstep(0.,w,abs(d)); }
// First-order distance in device pixels along the normal of an isoline.
// The nib size is in CSS pixels, even on a resolution-capped phone canvas.
float pixel(float d) { return max(.000001,length(vec2(dFdx(d),dFdy(d)))); }
float nib(float d, float weight) {
  float delta = abs(d)/pixel(d) - .5*weight*density;
  return 1.-smoothstep(-.62,.62,delta);
}
float waveNib(float phase, float weight) {
  // Differentiate before repeating; the jump at the wrap isn't another crest.
  float delta = abs(fract(phase+.5)-.5)/pixel(phase) - .5*weight*density;
  return 1.-smoothstep(-.62,.62,delta);
}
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
  float grains = 1.-smoothstep(.015,.47,simplify);
  float bubbles = 1.-smoothstep(.12,.68,simplify);
  float chop = 1.-smoothstep(.16,.8,simplify);
  float form = smoothstep(.06,.89,simplify);
  float inked = smoothstep(.32,.98,simplify);
  float ruled = smoothstep(.5,1.,simplify);
  // As the passage rises the SAME two edges of the foam part around it.
  // The crest travels with the sea, the wet mark with the sand. Between
  // them the ivory surface becomes wide enough to write on.
  float width = .069 + .050*run + .034*swell - .022*form;
  float space = ruled*smoothstep(firstLine-.35,firstLine-.04,screen.y);
  float left = narrow ? .028+.09*(front-.5)+.012*sin(5.*y+.2*t)
                      : .367+.67*(front-.5)+.034*sin(4.*y+.2*t);
  float right = .985+.092*(front-.53)+.012*cos(4.4*y-.3*t);
  // Follow the gap between the centered passage and the right-hand column.
  // Both can be on screen: turn the edges only in the space between them.
  float center = 1.-smoothstep(passageEnd-.17, passageEnd+.10, screen.y);
  left = mix(left, .12+.16*(front-.5)+.018*sin(5.*y+.2*t), center);
  right -= .10*center;
  float pull = space*(left-(front-.74*width));
  float lift = space*(right-front);
  float seaX = x-pull, sandX = x-lift;
  vec3 ivory = vec3(1.,.979,.883);
  vec3 petrol = vec3(.009,.222,.276);
  vec3 copper = vec3(.695,.311,.109);
  vec3 seed = fract(gl_FragCoord.xyx*vec3(.1031,.1030,.0973));
  seed += dot(seed,seed.yzx+33.33);
  float grain = grains*(fract((seed.x+seed.y)*seed.z)-.5);
  vec2 sheet = vec2(0.);
  if (chop>0.) sheet = chop*ink(slant*p*5.1);
  vec2 ground = p + sheet*.018;
  // Raked marks in the sand stay registered while the sea lifts off them.
  float ochre = 0., silt = 0., grit = 0., mica = 0.;
  if (chop>0.) ochre = chop*pulp(ground*vec2(4.,2.6)+8.);
  if (bubbles>0.) {
    silt = bubbles*noise(ground*vec2(38.,18.))+.45*grains*noise(p*vec2(122.,90.));
    grit = grains*ink(p*vec2(490.,520.)).x;
    mica = grains*noise(slant*ground*267.+.7*sheet);
  }
  float score = 146.*ground.x + 4.*sin(5.*y) + 1.16*sin(34.*ground.y+4.*x);
  float stria = bubbles*cos(score) * (1.-smoothstep(.7,2.8,fwidth(score)));
  float fleck = smoothstep(.57,.91,grit)*smoothstep(.08,.55,silt+ochre);
  float dune = .5+.5*sin(4.1*y+2.*x-.22*t);
  float sun = .38+.36*ochre+.18*sheet.y+.35*(x-.6)+form*(.38*dune+.92*(x-.91));
  vec3 sand = mix(vec3(.965,.659,.282)-form*vec3(.024,.16,.092),
                  vec3(1.,.905,.664)+form*vec3(0.,.037,.102),sat(sun));
  sand += (.012*stria+.023*silt+.028*grit+.091*grain)-fleck*vec3(.19,.24,.22);
  sand += .14*smoothstep(.66,.94,mica)-.18*smoothstep(.74,.95,-mica);
  float trace = sandX-.73+chop*(.018*sin(12.*y)+.013*sin(23.*y+2.*x))+.008*sheet.x+.002*silt
                -form*(.69*(highWater-.55)+.047*sin(4.2*y-.16*t)+.041);
  sand -= vec3(.03,.068,.058)*ridge(trace,.024)*smoothstep(-.25,.5,ochre+sheet.x);
  sand += vec3(.02,.036,.061)*ridge(trace-.02,.011);
  sand += form*vec3(.018,.075,.117)*ridge(trace-.085,.165);
  float fan = .016+.044*dune;
  sand = mix(sand,ivory,inked*.85*nib(trace,1.35));
  sand = mix(sand,copper,ruled*(.65*nib(trace+fan,.85)+.43*nib(trace-.013,.72)));
  float seam = sandX - highWater + .013*sheet.y+.006*silt - .037*form;
  float rim = mix(.024,.68*pixel(seam),inked);
  float wet = 1.-smoothstep(-rim,rim,seam);
  sand *= mix(vec3(1.),vec3(.825,.775,.745)+form*vec3(.175,.14,.11),wet);
  sand += (.085*ridge(seam-.004,.008)+.07*ridge(seam+.016,.024))*vec3(1.,.89,.65);
  sand = mix(sand,copper,inked*.84*nib(seam,1.35));
  sand = mix(sand,ivory,inked*.94*nib(seam+.015,1.05));

  // Advection is different on the two sides of the break. The leading lace
  // runs with the lip, the stranded threads slip back through it more slowly.
  vec2 loose = vec2(x-.038*t, y+.011*t);
  vec2 flow = vec2(x-.41*front-.24*bore, y+.02*sin(t*.65+6.*y));
  vec2 stream = flow, small = vec2(0.), curl = vec2(0.);
  float fringe = .0016*grit;
  if (chop>0.) {
    curl = chop*ink(6.6*flow+vec2(-.11*t,.14*t));
    stream += .028*curl + .008*bubbles*ink(21.*flow+curl+.21*t);
    small = bubbles*ink(51.*stream-.22*t);
    fringe += .019*curl.x+.011*small.x+.005*grains*noise(89.*stream);
  }
  float d = sandX-front+fringe;
  float depth = -d;
  float shadow = ridge(d-.004,.017);
  sand *= 1.-(.235-.21*form)*shadow;
  // The retreating film mirrors the blue over a narrow band of wet ochre.
  float film = wet*ridge(d,.114)*(.56-.27*run)*(1.-form);
  sand = mix(sand,vec3(.44,.747,.705)+.09*silt,film);

  float under = 0., rill = 0.;
  vec2 drift = vec2(0.), current = loose;
  if (chop>0.) {
    under = chop*pulp(ground*vec2(6.,4.));
    drift = chop*ink(loose*vec2(8.,5.)+.3*sheet);
    current += .034*drift+.012*bubbles*ink(25.*loose+.12*t);
    rill = bubbles*pulp(current*vec2(50.,14.));
  }
  float shoal = seaX + .066*under + .049*drift.y + .012*silt
              + form*(.62*(.52-front)+.063*sin(4.5*y+t*.22));
  vec3 inkBlue = vec3(.018,.235,.392) - form*vec3(.008,.061,.082);
  vec3 celadon = vec3(.105,.79,.815) + form*vec3(-.088,.04,-.056);
  vec3 water = mix(inkBlue,vec3(.018,.565,.745),smoothstep(-.12,.23,shoal));
  water = mix(water,celadon,smoothstep(.09,.40,shoal));
  water = mix(water,vec3(.55,.865,.793),.82*smoothstep(.29,.59,shoal));
  water += (.085*rill+.043*drift.x+.024*grain)*vec3(.82,1.,.87);
  // Broken, oblique ridges running towards the shore. A different pocket
  // catches the light on every swell, rather than a repeated row of stripes.
  float wave = 4.3*seaX - .213*t + (.35-.21*form)*y + .17*sin(7.8*y-.43*t)
             + .165*drift.y + .064*rill + form*(.52-front+.062*sin(3.8*y+.23*t));
  float line = fract(wave+.5)-.5;
  float ridgeLight = ridge(line,.084);
  float leap = 0., glint = 0.;
  vec2 net = vec2(0.);
  if (chop>0.) {
    leap = smoothstep(-.42,.67,noise(current*vec2(4.6,6.))+.57*small.y);
    net = textureLod(paper,(current*vec2(36.,24.)+.3*drift+.05*t)/repeatSize,0.).ba;
    glint = (1.-smoothstep(.0,.087,net.y))*smoothstep(.14,.57,rill+.32*drift.x);
  }
  water *= 1.-.15*ridge(line-.10,.11);
  water += vec3(.074,.12,.089)*ridge(line+.022,.24);
  water += vec3(.17,.19,.16)*glint + .028*stria;
  float plume = ridge(line-.018-.06*small.x,.047+.11*leap);
  float broken = smoothstep(.26,.75,.42*small.y+.56*drift.x+.3*rill+leap);
  float cap = sat((.08+.49*leap)*ridgeLight + .38*glint*ridge(line+.14,.17)
                + .76*plume*broken*sat(.35+net.x-.46*small.x));
  // The same phase that lifts the broken caps becomes the centre of each
  // engraved band. Keep the signed coordinate continuous at the repeat.
  float wake = .082+.054*cos(y*5.4+t*.37+2.7*x);
  water += form*vec3(.045,.108,.076)*cos(tau*(wave-.16));
  water = mix(water,petrol,inked*.75*waveNib(wave-.028,1.4));
  water = mix(water,ivory,ruled*(.69*waveNib(wave+wake,.84)+.45*waveNib(wave+.18,.75)));
  float breakers = cap*chop + inked*waveNib(wave,1.9);

  // White gouache pulls apart between cells, with several scales of openings.
  vec2 lace = vec2(0.), froth = vec2(0.);
  float fluff = 0.;
  if (bubbles>0.) {
    lace = textureLod(paper,(stream*vec2(26.,29.)+.09*small+.06*t)/repeatSize,0.).ba;
    froth = textureLod(paper,(stream*86.+.36*curl-.1*t)/repeatSize,0.).ba;
    fluff = .68*bubbles*noise(stream*18.+vec2(.21*t,0.))+.32*small.y;
  }
  float cells = smoothstep(.11,.44,lace.x) + .41*(1.-smoothstep(.03,.18,lace.y));
  float thread = (1.-smoothstep(.02,.18,froth.y))*smoothstep(.12,.52,froth.x);
  width += .038*curl.y + (lift-pull)/.74;
  float body = 1.-smoothstep(.0,width*1.48,depth);
  float islands = .77*body+.48*fluff+.28*mix(1.,cells,bubbles)+.17*thread*bubbles+.055*grain;
  float feather = mix(.1025,.66*pixel(islands),inked);
  float lacework = smoothstep(.665-feather,.665+feather,islands)*(1.-smoothstep(width,1.82*width,depth));
  float spill = bubbles*(1.-smoothstep(.25*width,1.92*width,depth)) *
      (.67*(1.-smoothstep(.02,.144,lace.y))+.42*thread) * smoothstep(-.4,.5,fluff+.28);
  float crest = ridge(d+.004,.016+.006*small.y);
  float foam = sat(lacework+spill+crest);
  float gaps = (1.-smoothstep(.055,.255,froth.x)) * smoothstep(.008,.036,depth);
  float pool = (1.-smoothstep(.075,.36,lace.x+.14*fluff))*smoothstep(.005,.047,depth);
  foam *= 1.-bubbles*max(gaps*(.36+.33*(1.-run)),pool*.95);
  // A thinner line of spindrift crosses the water as the leading lace ebbs.
  float driftLine = seaX-bore+.114+.036*curl.y+.008*small.y+form*(.045+.42*(bore-front));
  float braid = ridge(driftLine,.024+.016*fluff)*smoothstep(-.46,.55,fluff+.62*curl.x);
  foam = max(foam,braid*sat(.62+.56*cells-.32*thread)*chop);
  float veil = 1.-smoothstep(-mix(.001,.68*pixel(d),inked),mix(.0025,.68*pixel(d),inked),d);
  float drops = ridge(d,.042) * smoothstep(.44,.78,small.y+.52*grit);
  drops += wet*ridge(seam+.014,.032)*smoothstep(.51,.86,silt+.46*grit)*.7;
  // A fine wake behind the foam and small breaking crests in the deeper blue.
  float streak = bubbles*(1.-smoothstep(.01,.15,froth.y))*ridge(line+.066,.138);
  breakers = max(breakers,streak*sat(.1+.95*leap+.41*rill));
  water = mix(water,petrol,inked*.64*nib(driftLine-.012,1.));
  water = mix(water,ivory,inked*.95*nib(driftLine,1.6));
  vec3 surf = mix(water,sand,(.46-.38*form)*ridge(d,.18)*(1.-run));
  vec3 color = mix(sand,surf,veil);
  vec3 porcelain = vec3(1.,1.,.976)-vec3(.15,.075,.026)*sat(.25-.65*fluff-.33*small.x);
  porcelain += form*vec3(.032,.002,-.127)*sat(1.+d/width);
  float page = sat(1.+d/(.74*width))+.075*sin(y*3.6+.096*t);
  porcelain += space*(vec3(-.18,-.047,.005)*(1.-smoothstep(-.04,.61,page))
                    -vec3(.002,.066,.117)*smoothstep(.39,1.13,page));
  color = mix(color,porcelain,max(sat(drops),veil*max(foam,sat(breakers))));
  // At zero froth the .665 isoline of the foam body is exactly .74*width.
  float hem = d+.74*width;
  color = mix(color,petrol,inked*max(nib(hem,1.4),nib(d,1.85)));
  color = mix(color,ivory,ruled*nib(hem+.016,1.05));
  color = mix(color,copper,ruled*.82*nib(d+.012,.9));
  // Diffuse light at the head of the sheet leaves the ink title readable.
  float bloom = 1.-smoothstep(.19,.56,screen.y+.028*sheet.x);
  color = mix(color, vec3(.97,.979,.916),bloom*(1.-smoothstep(.22,.61,simplify))*(.36+.26*(1.-smoothstep(0.,.47,x))));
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
    const time=find('clock'), shape=find('aspect'), cut=find('simplify'), scale=find('density');
    const copy=find('firstLine'), phone=find('narrow'), end=find('passageEnd');
    return (target,w,h,seconds=0,ratio=1,progress=0,density=1,firstLine=2,narrow=false,passageEnd=-1)=>{
      gl.useProgram(handle);
      gl.bindFramebuffer(gl.FRAMEBUFFER,target);
      gl.viewport(0,0,w,h);
      gl.uniform1f(time,seconds);
      gl.uniform1f(shape,ratio);
      gl.uniform1f(cut,progress);
      gl.uniform1f(scale,density);
      gl.uniform1f(copy,firstLine);
      gl.uniform1i(phone,narrow);
      gl.uniform1f(end,passageEnd);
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
  return function print(seconds,progress,width,height,density,firstLine,narrow,passageEnd) {
    if (fence) {
      if (gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED) return false;
      gl.deleteSync(fence);
    }
    // Resize only when the previous frame has retired, never on a busy GPU.
    if (canvas.width!==width) canvas.width=width;
    if (canvas.height!==height) canvas.height=height;
    const ratio=height/width;
    measure(lines,2,1024,seconds,ratio,progress);
    lay(null,width,height,seconds,ratio,progress,density,firstLine,narrow,passageEnd);
    fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    return true;
  };
}
