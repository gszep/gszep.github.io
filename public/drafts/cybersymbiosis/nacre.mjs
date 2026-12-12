// A shell in three passes: form in material coordinates, light-space depth,
// then the view. Scroll turns the same surface; only the field weathers it.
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
uniform highp sampler2D rawField;
uniform vec2 grid;
uniform float opening, cut, focus;
layout(location=0) out vec4 highPart;
layout(location=1) out vec4 lowPart;
${shape}
// The producer exports one opaque pixel per cell, top row first. Each
// sounding is in 1/144 picture widths. Decode BEFORE reconstructing the
// continuous surface: an interpolated low byte is not a sounding.
float dug(ivec2 cell) {
  vec3 v = texelFetch(rawField, cell, 0).rgb;
  return dot(round(255.*v.rg),vec2(256.,1.)) * (20./65535.) * v.b;
}
float sounding(vec2 uv) {
  vec2 at = clamp(uv*vec2(textureSize(rawField,0)),vec2(2.),vec2(textureSize(rawField,0))-2.);
  ivec2 cell = ivec2(floor(at));
  vec2 f = fract(at);
  vec2 l = .5*(1.-f)*(1.-f), r = .5*f*f;
  vec2 m = 1.-l-r;
  vec3 xw = vec3(l.x,m.x,r.x), yw = vec3(l.y,m.y,r.y);
  float depth = 0.;
  for (int j=0; j<3; j++) for (int i=0; i<3; i++)
    depth += xw[i]*yw[j]*dug(cell+ivec2(i-1,j-1));
  return depth;
}
void main() {
  vec2 ab = tau*floor(gl_FragCoord.xy)/grid;
  float a = ab.x, b = ab.y;
  float f = roll(a,b);
  float lip = pow(.5+.5*cos(3.*f+.7*sin(f)),6.);
  float wide = .34+.07*cos(a+.28)+.045*cos(3.*a+.7);
  float radius = .615+.074*sin(2.*a-.35)+.029*cos(3.*a+1.);
  float twist = .88*sin(a+.86) - .38*cos(2.*a) + .48*opening;
  float h = .236*sin(2.*a+.54) + .12*cos(a-.45);
  float front = smoothstep(.22,.6,cos(a))*smoothstep(.02,.61,cos(b));
  float facing = focus*smoothstep(-.12,.5,cos(a));
  float weather = 0.;
  if (front*cut>0.) {
    // Give the guide's seaward band the long sweep of the right lip.
    // This chart moves with the material, never with the camera.
    float y = .53+.38*atan(sin(a),cos(a));
    float x = .288+.235*y*y+.335*sin(b-.06)-.022*cos(3.*a);
    weather = cut*front*sounding(vec2(x,y));
  }
  // As the lip unrolls its broad face is almost parallel to the light.
  // The soundings carve into the face, not sideways towards the spine.
  float ridge = 1.-.76*facing*smoothstep(-.6,.37,cos(b));
  float rib = 1.-(.27*lip+.04*cos(6.*f))*ridge;
  vec2 section = vec2((wide+.052*facing)*sin(b),.265*cos(b));
  section = turn(twist*(1.-.93*facing))*(section*(rib-weather*.021*(1.-facing)));
  section.y -= weather*.0086*facing;
  h *= 1.-.54*facing;
  vec3 p = vec3((radius+section.x)*vec2(cos(a),sin(a)),h+section.y);
  p.y *= 1.08;
  // Signed positions in two core RGBA8 targets; no float extensions or
  // CPU readback. Both the cast shadow and view use these exact vertices.
  vec3 bytes = round((p/3.+.5)*65535.);
  vec3 hi = floor(bytes/256.);
  highPart = vec4(hi/255.,weather/20.);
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
uniform float patina;
uniform int taps;
in vec3 normal;
in vec2 angles;
in vec2 wear;
in vec3 lightUV;
out vec4 frag;
${shape}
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
  float pearl = .5+.5*sin(f+.6*sin(a));
  float porcelain = smoothstep(.10,.82,pearl);
  vec3 ink = vec3(.025,.144,.205), celadon = vec3(.24,.695,.69);
  vec3 clay = mix(ink,celadon,smoothstep(.06,.38,pearl));
  clay = mix(clay,vec3(.985,.92,.78),porcelain);
  float warm = smoothstep(.5,1.,cos(f*3.+.7*sin(f)-.69))*smoothstep(.40,.94,pearl);
  clay = mix(clay,vec3(.99,.55,.24),warm*.82);
  float chalk = patina*smoothstep(-.05,.73,cos(a))*smoothstep(-.7,.7,cos(b));
  clay = mix(clay,vec3(.96,.895,.78),.81*chalk);
  float cavity = wear.x;
  float ao = (1.-.45*wear.y)*(1.-.88*cavity);
  float sky = .5+.5*n.y;
  vec3 ambient = mix(vec3(.41,.32,.24),vec3(.39,.54,.61),sky);
  vec3 key = vec3(1.,.91,.76)*(.78*max(0.,nd)+.21)*exposed;
  vec3 color = clay*(ao*ambient+key*sqrt(ao));
  float rim = pow(1.-max(0.,n.z),3.);
  float shine = max(dot(n,normalize(sun+vec3(0.,0.,1.))),0.);
  color += exposed*vec3(1.,.97,.82)*(.18*pow(shine,14.)+.23*pow(shine,88.));
  color += ao*vec3(.43,.72,.74)*(.54*rim+.16*max(n.x,0.));
  color += vec3(.07,.12,.17)*(1.-porcelain)*(.6+.4*sky);
  vec3 chalkLight = 1.-.18*exp(-max(color-.82,0.)/.18)-max(.82-color,0.);
  color = mix(color,chalkLight,patina);
  // Raked hairlines wrap the folds. Filter the strokes at grazing angles.
  float score = f*115.+7.*sin(3.*a+b)+2.*cos(6.*a);
  float line = cos(score)*(1.-smoothstep(.8,3.2,fwidth(score)));
  color += (.015+.03*(1.-porcelain))*line*ao;
  color += (.036+.069*chalk)*(grain-.5);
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
  tex(0,320,427);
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
  gl.uniform1i(form('rawField'),0);
  for (const [p,loc] of [[paint,view],[cast,depth]]) {
    gl.useProgram(p);
    gl.uniform1i(loc('topBytes'),1);gl.uniform1i(loc('bottomBytes'),2);
    gl.uniform1i(loc('shadowPass'),p===cast?1:0);
  }
  gl.useProgram(paint);
  gl.uniform1i(view('shadow'),3);
  const opening=form('opening'),cut=form('cut'),focus=form('focus'),pose=view('angle'),lamp=depth('angle');
  const fieldGrid=form('grid'),viewGrid=view('grid'),lightGrid=depth('grid'),taps=view('taps');
  const zoom=view('scale'),center=view('offset'),patina=view('patina');
  let fence;
  return {
    busy() {
      if (!fence) return false;
      if (gl.clientWaitSync(fence,0,0)===gl.TIMEOUT_EXPIRED) return true;
      gl.deleteSync(fence);
      fence=null;
      return false;
    },
    upload(image) {
      gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,gl.RGBA,gl.UNSIGNED_BYTE,image);
    },
    draw(t, amount, macro=0, w=canvas.width, h=canvas.height, scrolling=false) {
      // Dolly into the lip, then back to the same orbit. Keep one backing
      // store even when the stage opens to the full viewport mid-scroll.
      const mix = (a,b) => a+(b-a)*macro;
      const orbit=[mix(-.47+.8*t,-.17),mix(-.34+.54*t,.075),mix(-.37+1.28*t,.03)];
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
      gl.uniform1f(cut,amount);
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
      gl.bindFramebuffer(gl.FRAMEBUFFER,null);
      gl.uniform2i(viewGrid,u,v);
      gl.uniform1i(taps,scrolling?5:12);
      gl.uniform3fv(pose,orbit);
      gl.uniform2f(zoom,size/width,size/height);
      // Trace the lip through the close-up, rather than freezing the camera
      // throughout the dolly's middle. Stay centred on the original relief.
      const trace=Math.sin(Math.PI*2*(t-.5));
      gl.uniform2f(center,mix(.067,.61+.025*trace)+(width-w)/size,mix(-.015,-.025+.22*trace)-(height-h)/size);
      gl.uniform1f(patina,macro*.92);
      gl.viewport(0,canvas.height-height,width,height);
      gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
      gl.drawElements(gl.TRIANGLES,k,gl.UNSIGNED_INT,0);
      fence=gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE,0);
    }
  };
}
