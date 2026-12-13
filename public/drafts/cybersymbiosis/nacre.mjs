import {shoreCells,seamGLSL} from './shore-cells.mjs?glaze=seam';
// The material evolves on the smooth parameterized torus, independent of scroll.
const around = 432, across = 192, shadowSize = 896;
const quad = `#version 300 es
void main() {
  vec2 p = vec2((gl_VertexID<<1)&2, gl_VertexID&2);
  gl_Position = vec4(p*2.-1.,0.,1.);
}`;

const shape = `
const float tau = 6.283185307;
mat2 turn(float a) {
  float c = cos(a), s = sin(a);
  return mat2(c,s,-s,c);
}
// The two lips wind once around the aperture. Their separation changes
// along the spine, so broad faces gather into tightly pressed edges.
float roll(float a, float b) {
  return b - a - .74*sin(a+.5) + .32*cos(2.*a-.6) + .34;
}
`;

const model = `#version 300 es
precision highp float;

uniform vec2 grid;
uniform float opening, unfold, focus;
layout(location=0) out vec4 highPart;
layout(location=1) out vec4 lowPart;
${shape}
void main() {
  vec2 ab = tau*floor(gl_FragCoord.xy)/grid;
  float a = ab.x, b = ab.y;
  float f = roll(a,b);
  float lip = pow(.5+.5*cos(3.*f+.7*sin(f)),6.);
  float wide = .34+.07*cos(a+.28)+.045*cos(3.*a+.7);
  float radius = .615+.074*sin(2.*a-.35)+.029*cos(3.*a+1.);
  float twist = .88*sin(a+.86) - .38*cos(2.*a) + .48*opening;
  float h = .236*sin(2.*a+.54) + .12*cos(a-.45);
  float facing = focus*smoothstep(-.12,.5,cos(a));
  float ridge = 1.-.76*facing*smoothstep(-.6,.37,cos(b));
  float rib = 1.-(.27*lip+.04*cos(6.*f))*ridge;
  // Locate the lower fold in the original opening pose, then carry that
  // selection with its material coordinates (not with the screen).
  vec2 orig=turn(twist-.48*opening)*vec2(wide*sin(b),.265*cos(b))*(1.-.27*lip-.04*cos(6.*f));
  vec3 mark=vec3((radius+orig.x)*vec2(cos(a),1.08*sin(a)),h+orig.y);
  mark.yz=turn(-.47)*mark.yz;mark.xz=turn(-.34)*mark.xz;mark.xy=turn(-.37)*mark.xy;
  float seamY=-.59+.17*(mark.x-.17)*(mark.x-.17)+.10*mark.x+.025*sin(9.*a-2.*b);
  float groove=(1.-smoothstep(.065,.215,abs(mark.y-seamY)))*
    smoothstep(-.42,-.17,mark.x)*(1.-smoothstep(.70,.94,mark.x));
  float hollow=smoothstep(-.30,.82,.66*cos(28.*a+3.*sin(6.*b))+.49*cos(14.*b-5.*a)+.29*sin(35.*a+13.*b));
  float erosion=groove*(.43+.57*hollow);
  vec2 section = vec2((wide+.052*facing)*sin(b),.265*cos(b));
  section = turn(twist*(1.-.93*facing))*(section*(rib-.092*erosion));

  h *= 1.-.54*facing;
  vec3 p = vec3((radius+section.x)*vec2(cos(a),sin(a)),h+section.y);
  p.y *= 1.08;
  // The material chart stays attached as the orbit stretches into a shore.
  // This broad silhouette change is scroll-only, never a cell displacement.
  p=mix(p,vec3(1.38*cos(a)+.11*sin(b),.26*sin(a)+.31*sin(b+.3*sin(a)),.19*cos(b)+.15*sin(a)),unfold);
  // Signed positions in two core RGBA8 targets; no float extensions or
  // CPU readback. Both the cast shadow and view use these exact vertices.
  vec3 bytes = round((p/3.+.5)*65535.);
  vec3 hi = floor(bytes/256.);
  highPart = vec4(hi/255.,erosion);
  lowPart = vec4((bytes-hi*256.)/255.,lip*ridge);
}`;

const vertex = `#version 300 es
precision highp float;
uniform highp sampler2D topBytes, bottomBytes;
uniform vec3 angle;
uniform ivec2 grid;
uniform vec2 scale, offset;
uniform bool shadowPass;
out vec3 normal;
out vec3 lightUV;
out vec2 angles;
out vec2 wear;
${shape}
vec3 rotate(vec3 p) {
  p.yz = turn(angle.x)*p.yz;
  p.xz = turn(angle.y)*p.xz;
  p.xy = turn(angle.z)*p.xy;
  return p;
}
vec3 point(ivec2 q) {
  q = (q+grid)%grid;
  vec3 bytes = 256.*texelFetch(topBytes,q,0).rgb + texelFetch(bottomBytes,q,0).rgb;
  return 3.*(bytes/257.-.5);
}
void main() {
  ivec2 ij = ivec2(gl_VertexID%(grid.x+1),gl_VertexID/(grid.x+1));
  angles = tau*vec2(ij)/vec2(grid);
  vec3 p = rotate(point(ij));
  vec3 sun = normalize(vec3(-.64,.75,.58));
  vec3 sx = normalize(cross(vec3(0.,1.,0.),sun));
  vec3 sy = cross(sun,sx);
  vec3 light = vec3(dot(sx,p),dot(sy,p),-dot(sun,p))*.74;
  if (shadowPass) {
    gl_Position = vec4(light,1.);
    return;
  }
  ivec2 du = ivec2(1,0), dv = ivec2(0,1);
  vec3 along = point(ij+du)-point(ij-du);
  vec3 across = point(ij+dv)-point(ij-dv);
  normal = rotate(normalize(cross(across,along)));
  lightUV = light*.5+.5;
  wear = vec2(texelFetch(topBytes,ij%grid,0).a,texelFetch(bottomBytes,ij%grid,0).a);
  gl_Position = vec4((p.xy-offset)*scale,-p.z*.66,1.);
}`;

const material = `#version 300 es
precision highp float;
uniform highp sampler2DShadow shadow;
uniform highp sampler2D living;
uniform float tide;
uniform int taps;
in vec3 normal;
in vec2 angles;
in vec2 wear;
in vec3 lightUV;
out vec4 frag;
${shape}
${seamGLSL}
float lightAt(float cosine, float noise) {
  vec2 d = turn(noise*tau)*vec2(1.,0.);
  float visibility = 0.;
  float bias = .0016+.004*(1.-clamp(cosine,0.,1.));
  for (int i=0;i<taps;i++) {
    d = mat2(-.737,.676,-.676,-.737)*d;
    visibility += texture(shadow,vec3(lightUV.xy+d*(.001+.00744*float(i)/float(taps)),lightUV.z-bias));
  }
  return visibility/float(taps);
}
void main() {
  float a=angles.x, b=angles.y, f=roll(a,b);
  vec3 n = normalize(normal);
  vec3 sun = normalize(vec3(-.64,.75,.58));
  float nd = dot(n,sun);
  float grain = fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
  float exposed = lightAt(nd,grain);
  float pearl = pearlAt(angles);
  vec4 state=texture(living,angles/tau);
  float v=(state.b*256.+state.a)/257.;
  // V moves the boundary between the *existing* pigments; it is neither
  // another layer of spots nor a perturbation to the surface normal.
  float coast=pearl;
  pearl=clamp(pearl+seamAt(pearl)*(.11*smoothstep(.10,.31,v)-.03),0.,1.);
  float porcelain = smoothstep(.10,.82,pearl);
  vec3 ink = vec3(.025,.144,.205), celadon = vec3(.24,.695,.69);
  vec3 clay = mix(ink,celadon,smoothstep(.06,.38,pearl));
  clay = mix(clay,vec3(.985,.92,.78),porcelain);
  float warm = smoothstep(.5,1.,cos(f*3.+.7*sin(f)-.69))*smoothstep(.40,.94,pearl);
  clay = mix(clay,vec3(.99,.55,.24),warm*.82);
  // One breaking front runs up the sand, thins, and drains away. The next
  // arrives from the blue. Distances are in the torus chart, never screen X/Y.
  float phase=fract(tide+.045*sin(3.*a)+.017*sin(8.*a-b));
  float run=smoothstep(0.,.64,phase)-smoothstep(.64,1.,phase);
  float shore=.28+.38*run+.024*sin(9.*a+2.*sin(2.*b))+.055*(v-.16);
  float d=coast-shore;
  float fade=smoothstep(.015,.14,phase)*(1.-smoothstep(.72,.99,phase));
  float strip=smoothstep(.08,.28,coast)*(1.-smoothstep(.67,.81,coast));
  float water=strip*(1.-smoothstep(-.035,.012,d));
  clay=mix(clay,mix(vec3(.035,.37,.54),vec3(.18,.76,.80),smoothstep(-.20,.02,d)),water*.82);
  float lace=.50+.24*cos(48.*a-14.*b+3.*sin(11.*a))+ .26*cos(21.*b+13.*a);
  float foam=(1.-smoothstep(.008,.034,abs(d)))+
    .72*(1.-smoothstep(.009,.031,abs(d+.060+.019*sin(21.*a))))*smoothstep(.22,.64,lace+v*.6);
  clay=mix(clay,vec3(.98,.995,.93),clamp(foam*fade*strip,0.,1.));
  // Chalk in the lower fold: warm, dry edges, cooler in the scoops.
  // Bounce light keeps the recesses pale without flattening their relief.
  float chalk=smoothstep(.035,.55,wear.x);
  float ao=1.-.45*wear.y;
  float sky = .5+.5*n.y;
  vec3 ambient = mix(vec3(.41,.32,.24),vec3(.39,.54,.61),sky);
  vec3 key = vec3(1.,.91,.76)*(.78*max(0.,nd)+.21)*exposed;
  vec3 color = clay*(ao*ambient+key*sqrt(ao));
  float rim = pow(1.-max(0.,n.z),3.);
  float shine = max(dot(n,normalize(sun+vec3(0.,0.,1.))),0.);
  color += exposed*vec3(1.,.97,.82)*(.18*pow(shine,14.)+.23*pow(shine,88.));
  color += ao*vec3(.43,.72,.74)*(.54*rim+.16*max(n.x,0.));
  color += vec3(.07,.12,.17)*(1.-porcelain)*(.6+.4*sky);
  vec3 limestone=mix(vec3(1.,.922,.788),vec3(.96,.969,.954),smoothstep(.09,.60,wear.x));
  float diffuse=.74+.085*sky+.14*nd+.105*exposed-.07*wear.x;
  color=mix(color,limestone*diffuse,chalk);
  // Raked hairlines wrap the folds. Filter the strokes at grazing angles.
  float score = f*115.+7.*sin(3.*a+b)+2.*cos(6.*a);
  float line = cos(score)*(1.-smoothstep(.8,3.2,fwidth(score)));
  color += (.015+.03*(1.-porcelain))*line*ao*(1.-.85*chalk);
  color += (.018+.032*chalk)*(grain-.5);
  frag = vec4(color,1.);
}`;

export function makeNacre(canvas) {
  const gl = canvas.getContext('webgl2', {alpha:true, depth:true, antialias:true});
  if (!gl) return null;
  function program(vs, fs) {
    const p = gl.createProgram();
    for (const [kind,src] of [[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]) {
      const s = gl.createShader(kind);
      gl.shaderSource(s,src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s,gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(s));
      gl.attachShader(p,s);
      gl.deleteShader(s);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p,gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(p));
    return [p,name => gl.getUniformLocation(p,name)];
  }
  const [build, form] = program(quad,model);
  const [paint, view] = program(vertex,material);
  const [cast, depth] = program(vertex,`#version 300 es
    precision highp float;
    void main(){}`);
  const tex = (unit, w, h, format=gl.RGBA8, filter=gl.NEAREST) => {
    const t = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0+unit);
    gl.bindTexture(gl.TEXTURE_2D,t);
    gl.texStorage2D(gl.TEXTURE_2D,1,format,w,h);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filter);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
    return t;
  };
  const fbo = (...attachments) => {
    const target = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER,target);
    for (const [attachment,t] of attachments)
      gl.framebufferTexture2D(gl.FRAMEBUFFER,attachment,gl.TEXTURE_2D,t,0);
    const buffers = attachments.map(([a])=>a===gl.DEPTH_ATTACHMENT?gl.NONE:a);
    gl.drawBuffers(buffers);
    gl.readBuffer(buffers[0]);
    if (gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)
      throw Error('No render target for the shell');
    return target;
  };
  const evolve=shoreCells(gl,quad,program,tex,fbo);
  let waveStep=126;
  function advance(n){waveStep=(waveStep+n)%396;return evolve(n)}
  const mesh = fbo([gl.COLOR_ATTACHMENT0,tex(1,around,across)],
    [gl.COLOR_ATTACHMENT1,tex(2,around,across)]);
  const light = fbo([gl.DEPTH_ATTACHMENT,tex(3,shadowSize,shadowSize,gl.DEPTH_COMPONENT24,gl.LINEAR)]);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE);
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL);
  gl.activeTexture(gl.TEXTURE0);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,false);
  gl.disable(gl.DITHER);
  gl.clearColor(0,0,0,0);
  // Only topology crosses from JS, once. The smooth shell can get by with
  // a coarser grid in motion. Keep all the vertices once the hollows open.
  function topology(u,v) {
    const indices = new Uint32Array(6*u*v);
    let k=0;
    for(let y=0;y<v;y++) for(let x=0;x<u;x++) {
      const a=y*(u+1)+x,b=a+u+1;
      indices[k++]=a;indices[k++]=b;indices[k++]=a+1;
      indices[k++]=a+1;indices[k++]=b;indices[k++]=b+1;
    }
    const buffer=gl.createBuffer();
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,indices,gl.STATIC_DRAW);
    return {buffer,u,v,k};
  }
  const full=topology(around,across), moving=topology(around/2,across/2);
  gl.useProgram(build);

  for (const [p,loc] of [[paint,view],[cast,depth]]) {
    gl.useProgram(p);
    gl.uniform1i(loc('topBytes'),1);gl.uniform1i(loc('bottomBytes'),2);
    gl.uniform1i(loc('shadowPass'),p===cast?1:0);
  }
  gl.useProgram(paint);
  gl.uniform1i(view('shadow'),3);gl.uniform1i(view('living'),4);
  const opening=form('opening'),spread=form('unfold'),focus=form('focus'),pose=view('angle'),lamp=depth('angle');
  const fieldGrid=form('grid'),viewGrid=view('grid'),lightGrid=depth('grid'),taps=view('taps');
  const zoom=view('scale'),center=view('offset'),tide=view('tide');
  let fence;
  return {
    busy() {
      if (!fence) return false;
      if (gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(fence);
      fence=null;
      return false;
    },
    advance,
    draw(t, amount, macro=0, w=canvas.width, h=canvas.height, scrolling=false) {
      // Dolly into the lip, then back to the same orbit. Keep one backing
      // store even when the stage opens to the full viewport mid-scroll.
      const mix = (a,b) => a+(b-a)*macro;
      const orbit=[mix(-.47+.8*t,-.17),mix(-.34+.54*t,.075),mix((-.37+1.28*t)*(1-amount),.03)];
      const magnify=mix(.82+.072*Math.sin(t*Math.PI),2.56);
      const size=Math.min(w,h)*magnify;
      // During the dolly, w/h frame the subject, not the drawing area.
      // Project beyond that moving frame so it can't slice off the lip.
      const width=macro>0?canvas.width:w, height=macro>0?canvas.height:h;
      const {buffer,u,v,k}=scrolling && amount<.25 && macro===0 ? moving : full;
      gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,buffer);
      gl.useProgram(build);
      gl.bindFramebuffer(gl.FRAMEBUFFER,mesh);
      gl.disable(gl.DEPTH_TEST);
      gl.viewport(0,0,u,v);
      gl.uniform2f(fieldGrid,u,v);
      gl.uniform1f(opening,mix(t,.78));
      gl.uniform1f(spread,amount);
      gl.uniform1f(focus,macro);
      gl.drawArrays(gl.TRIANGLES,0,3);
      gl.enable(gl.DEPTH_TEST);
      gl.useProgram(cast);
      gl.uniform2i(lightGrid,u,v);
      gl.uniform3fv(lamp,orbit);
      gl.bindFramebuffer(gl.FRAMEBUFFER,light);
      gl.viewport(0,0,shadowSize,shadowSize);
      gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,k,gl.UNSIGNED_INT,0);
      gl.useProgram(paint);
      gl.uniform1f(tide,waveStep/396);
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.uniform2i(viewGrid,u,v);
      gl.uniform1i(taps,scrolling?5:12);
      gl.uniform3fv(pose,orbit);
      gl.uniform2f(zoom,size/width,size/height);
      // Trace the lip through the close-up, rather than freezing the camera
      // throughout the dolly's middle. Stay centred on the original relief.
      const trace=Math.sin(Math.PI*2*(t-.5));
      gl.uniform2f(center,mix(.067,.61+.025*trace)+(width-w)/size,mix(-.015,-.025+.22*trace)-(height-h)/size);

      gl.viewport(0,canvas.height-height,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,k,gl.UNSIGNED_INT,0);
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    }
  };
}
