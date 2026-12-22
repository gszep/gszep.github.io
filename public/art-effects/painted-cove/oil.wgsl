// ---- shared
fn tide(p:vec3f,seconds:f32)->f32 {
  return .041*sin(p.z*1.68+p.x*.52+seconds*1.08)+.036*cos(.78*p.z-.38*p.x+seconds*.75);
}
fn bell(x:f32)->f32 {return exp(-x*x);}
// ---- common
// Tube colours are specified in display space; mixes below model paint, not radiance.
fn hash(q:vec2f)->f32 {
  var p:vec3f = fract(q.xyx * vec3f(.1031,.1030,.0973));
  p = p + vec3f(dot(p,p.yzx+vec3f(33.33)));
  return fract((p.x+p.y)*p.z);
}
fn noise(q:vec2f)->f32 {
  let i:vec2f = floor(q);
  let f:vec2f = fract(q);
  let s:vec2f = f*f*(vec2f(3.)-2.*f);
  return mix(mix(hash(i),hash(i+vec2f(1.,0.)),s.x),
             mix(hash(i+vec2f(0.,1.)),hash(i+vec2f(1.)),s.x),s.y);
}
fn sat(k:f32)->f32 {return clamp(k,0.,1.);}
fn sq(x:f32)->f32 {return x*x;}
fn brush(q:vec2f)->vec4f {return paint(q/vec2f(17.,23.))-vec4f(.5);}
fn grit(p:vec2f)->f32 {return hash(fract(p*.018371)*59.);}
fn swash(q:vec2f)->vec2f {
  return vec2f(noise(q+vec2f(1.71,2.37)),noise(q.yx-vec2f(2.2)))-vec2f(.5);
}
// ---- atlas
// Press, load, comb and lift a flat brush. Layers of bowed strokes cross
// the four edges of this seamless paint field. It is made once on the GPU.
fn atlas(uv:vec2f)->vec4f {
  let cells:vec2f = vec2f(17.,23.);
  let q:vec2f = uv*cells;
  var pigment:vec4f = vec4f(.5,.5,.31,.5);
  for (var j:i32 = -1; j<=1; j++) {
    for (var i:i32 = -1; i<=1; i++) {
      let tile:vec2f = floor(q)+vec2f(f32(i),f32(j));
      let key:vec2f = tile-cells*floor(tile/cells);
      let a:f32 = hash(key+vec2f(7.));
      let b:f32 = hash(key+vec2f(1.));
      let c:f32 = hash(key+vec2f(3.));
      let d:f32 = hash(key+vec2f(12.));
      let p:vec2f = q-tile-vec2f(.5)-(vec2f(a,b)-vec2f(.5))*.7;
      let x:f32 = p.x/(.58+.61*c);
      let t:f32 = (p.y+(.51-d)*.92*x+(b-.5)*1.12*(x*x-.32)+.066*sin(x*4.+a*27.))/(.34+.32*d);
      let y:f32 = t*(1.+.28*x*(a-.4));
      let trace:f32 = y+.041*sin(x*6.+d*13.+y*4.)+.021*cos(13.*x+c*23.);
      let r:f32 = sin(12.*trace+a*311.)*.49+sin(trace*29.-a*11.)*.37+sin(trace*56.+c*8.)*.32;
      let tip:f32 = abs(x)-.135*r+.26*sq(y);
      let body:f32 = max(tip,abs(y)+.35*x*x-.067*r);
      let skim:f32 = .48+.5*sin(6.*x+18.*c+3.*y);
      let amount:f32 = (1.-smoothstep(.83,1.,body))*(.93+.23*a+.26*r-.27*skim);
      let ridge:f32 = .47*bell((body-.816)*11.)+.28*bell((body-.56)*24.);
      let load:f32 = .48+.24*b+.19*r+ridge-.21*skim-.08*x*x;
      let stria:f32 = .45+.31*r+.15*sin(6.*trace+.84*x)+.09*cos(45.*trace)+.31*ridge;
      pigment = mix(pigment,vec4f(a+.11*skim-.05,b,load,stria),sat(amount*1.3));
    }
  }
  return pigment;
}
// ---- filberts
// A different pressure curve for each of 64 brushes. R carries excess oil
// on the ridges, G a warm/cool split, A the loaded tip. The first two rows
// lay in broad masses; the bottom two catch individual knife edges.
fn filberts(uv:vec2f)->vec4f {
  let tile:vec2f = floor(uv*8.);
  let q:vec2f = fract(uv*8.)*2.-vec2f(1.);
  let ground:f32 = 1.-step(2.,tile.y);
  let tip:f32 = step(6.,tile.y);
  let knife:f32 = step(7.,tile.y);
  let a:f32 = hash(tile+vec2f(3.,12.));
  let b:f32 = hash(tile+vec2f(7.,2.));
  let c:f32 = hash(tile+vec2f(9.,33.));
  let d:f32 = hash(tile+vec2f(17.,21.));
  let x:f32 = q.x;
  let arc:f32 = (b-.5)*(1.45+.62*tip)*(x*x-.18)+(.089+.027*knife)*sin(x*5.37+a*36.);
  let y:f32 = (q.y-arc+.018*sin(13.*x+q.y*3.))* (1.+.52*x*(c-.5));
  let stria:f32 = y+.034*sin(5.2*x+11.*d+4.*y)+.014*sin(21.*x+27.*c+5.*y);
  let hair:f32 = .44*sin(18.*stria+17.*a)+.36*cos(42.*stria+15.*d)+.23*sin(85.*stria+c*46.);
  let split:f32 = smoothstep(.35,.8,sin(13.*stria-3.*d)*cos(7.*x+4.*c)+.57*hair);
  let torn:f32 = .079*hair-.13*split+.043*cos(14.*y+22.*b);
  let r:f32 = abs(x)-torn;
  let v:f32 = abs(y)+.039*cos(9.*x+21.*d)+.035*hair;
  let ellipse:f32 = sq(r)+sq(v);
  let body:f32 = mix(max(r+.28*v*v,v+.36*r*r),sqrt(ellipse),.18+.45*d);
  let falloff:f32 = exp(-ellipse*(1.05+ground-.43*tip));
  let comb:f32 = .087*hair+.039*sin(y*6.+5.*a-1.3*x);
  let fade:f32 = .17+.33*ground+.17*a-.097*tip+.157*knife;
  let edge:f32 = (1.-smoothstep(.79-fade,.885,body))*(1.-smoothstep(.77,.985,max(abs(x),abs(q.y))));
  let ridge:f32 = bell((body-.583-.054*hair)*28.)*smoothstep(-.46,.38,y+.21);
  let lip:f32 = bell((stria-.235-.27*a)*48.)-.69*bell((stria-.176-.27*a)*49.);
  let drag:f32 = sin(7.*y+.82*x+c*31.)+.39*sin(21.*stria-13.*d);
  let track:f32 = .34*hair+.32*ridge+.18*drag-.23*split+knife*(.13*hair+.15*ridge+.46*lip);
  let density:f32 = (1.47+.23*c)*falloff+.42*comb+ridge*.33-split*(.26+.4*tip);
  return vec4f(.5+track,.5+.22*drag+.24*y,.5+.5*lip,sat(density+knife*.12)*edge);
}
// ---- bounds
fn inside(centre:vec4f,axis:vec4f,side:vec4f)->bool {
  let d:vec3f = centre.xyz-frame.eye.xyz;
  let z:f32 = dot(d,frame.front.xyz);
  let r:f32 = 1.6*length(axis.xyz)+.18;
  let w:f32 = max(.0,z+r)*.5;
  return z+r>.04 && abs(dot(d,frame.right.xyz))<w*frame.right.w+r &&
         abs(dot(d,frame.up.xyz))<w*frame.up.w+r && dot(d,side.xyz)<.30*length(d);
}
// ---- ellipsoid
  // In normalized ellipsoid coordinates, the apparent contour is the
  // great circle perpendicular to the transformed viewing ray. Orient the
  // first basis vector along the projected brush handle; retain both its
  // real depth gradient and the thickness that shows at a grazing angle.
  let toEye:vec3f = frame.eye.xyz-centre.xyz;
  let n:vec3f = side.xyz;
  let len:f32 = max(length(axis.xyz),.0001);
  let w:f32 = side.w;
  let h:f32 = tube.w;
  let t:vec3f = axis.xyz/len;
  let across:vec3f = cross(n,t);
  let k:vec3f = normalize(vec3f(dot(t,toEye)*w/len,dot(across,toEye),dot(n,toEye)*w/h));
  let yz:f32 = max(length(k.yz),.00001);
  let a:vec3f = yz*axis.xyz-(w*across*k.y+h*n*k.z)*(k.x/yz);
  let b:vec3f = (w*across*k.z-h*n*k.y)/yz;
  let dist:f32 = max(.001,length(toEye));
  let facing:f32 = dot(n,toEye)/dist;
  let kind:f32 = floor(axis.w/64.);
  let code:f32 = floor(axis.w-64.*kind);
  let front:f32 = smoothstep(-.29,.075,facing);
  let close:f32 = smoothstep(.24,.88,dist/len);
  let lod:f32 = smoothstep(.38,1.38,w*900./dist);
  let air:f32 = 1.-exp(-.0055*max(0.,dist-5.));
  let mist:vec3f = mix(vec3f(.597,.566,.588),vec3f(.765,.616,.583),smoothstep(155.,330.,dist));
  var col:vec3f = mix(tube.rgb,mist,.87*air);
  col = mix(col,vec3f(.742,.591,.576),smoothstep(250.,435.,dist)*.8);
  var ink:f32 = centre.w*front*close*lod*smoothstep(.014,.21,yz);
  if(kind==3.) {
    col = mix(col,vec3f(.539,.461,.536),.59*bell((centre.x+28.)*.032)*bell((centre.y-6.)*.19));
    ink *= .27+.73*smoothstep(.25,4.,centre.y);
  }
  let xy:vec2f = (vec2f(fract(code/8.)*8.,floor(code/8.))+vec2f(.5)+.5*corner)/8.;
  var relative:vec3f = a*corner.x+b*corner.y-toEye;
  var edge:f32 = 1.;
  if(kind>4.5) {
    let beat:f32 = sin(frame.eye.w*1.17+2.63*centre.x+4.41*centre.z);
    relative.x += .041*beat;
    relative.z -= .053*beat;
    let p:vec3f = relative+frame.eye.xyz;
    relative.y = tide(p,frame.eye.w)-frame.eye.y+.009;
    ink *= .8+.19*beat;
  } else if(kind<2.5 && centre.y<len+.21) {
    edge = relative.y+frame.eye.y-tide(centre.xyz,frame.eye.w);
  }
  let st:vec3f = vec3f(xy,edge);
  let dye:vec4f = vec4f(col,ink);
  let depth:f32 = dot(relative,frame.front.xyz);
  let x:f32 = 2.*dot(relative,frame.right.xyz)/frame.right.w;
  let y:f32 = 2.*dot(relative,frame.up.xyz)/frame.up.w;
  let bias:f32 = min(.33*h,.025*dist);
  var clip:vec4f = vec4f(x,y,depth*1.000018-.045-.045*bias/max(.08,dist-bias),depth);
  if(ink<.005){clip=vec4f(0.,0.,-1.,1.);}
// ---- splat
fn splat(dye:vec4f,st:vec3f)->vec4f {
  let brushwork:vec4f = paint(st.xy);
  let groove:f32 = brushwork.r-.5;
  let tint:f32 = brushwork.g-.5;
  let knife:f32 = step(.875,st.y);
  let col:vec3f = dye.rgb+vec3f(.279,.245,.222)*(groove*(1.+.37*knife)+.77*knife*(brushwork.b-.5))+vec3f(.102,.02,-.066)*tint;
  return vec4f(col,brushwork.a*dye.a*smoothstep(-.034,.081,st.z));
}
// ---- sky
fn sky(uv:vec2f)->vec4f {
  let view:vec2f = (uv-vec2f(.5))*vec2f(frame.right.w,-frame.up.w);
  let ray:vec3f = normalize(frame.front.xyz+view.x*frame.right.xyz+view.y*frame.up.xyz);
  let sun:vec3f = normalize(vec3f(-.038,.128,1.));
  let p:vec2f = vec2f(ray.x+.34*ray.x*(1.-ray.z),ray.y);
  let cloud:vec2f = swash(p*vec2f(6.,21.));
  let warp:vec2f = p+cloud*vec2f(.014,.007)+vec2f(.0,.011*sin(9.*p.x+2.*p.y));
  let a:vec4f = brush(warp*vec2f(8.,28.));
  let b:vec4f = brush((warp+vec2f(.005,.0)*a.x)*vec2f(21.,94.));
  let c:vec4f = brush((p+cloud*.004)*vec2f(56.,227.));
  let scud:vec4f = brush((vec2f(p.x+p.y*.83,p.y-p.x*.14)+cloud*.017)*vec2f(37.,10.));
  let d:f32 = distance(ray,sun);
  let h:f32 = ray.y+cloud.y*.036+a.x*.027;
  let side:f32 = sat(.8*(1.-ray.z));
  var col:vec3f = mix(vec3f(.748,.578,.526),vec3f(.771,.709,.572),smoothstep(.002,.18,h));
  col = mix(col,vec3f(.632,.663,.653),smoothstep(.15,.44,h+cloud.x*.08));
  col = mix(col,vec3f(.42,.55,.675),smoothstep(.32,.78,h));
  col = mix(col,vec3f(.74,.66,.685),.62*side*bell(h*4.));
  col += vec3f(.073,.053,.014)*(a.y+cloud.x*.76+b.y*.47);
  col += vec3f(.038,.074,.09)*(a.x+b.x*.44+c.x*.34+cloud.y*.7);
  col += (scud.y+.58*scud.w)*vec3f(.046,.034,.041)*smoothstep(.055,.325,h);
  col += vec3f(.034,-.036,.019)*bell((h-.023+.024*sin(13.*p.x))*29.)*(.5+cloud.x);
  col += vec3f(.008,.017,-.003)*bell((h-.109)*12.);
  // Unblended touches caught in the haze, cooler near the top.
  let veil:f32 = .63+.49*a.x+.61*b.y+.36*c.a;
  let pink:f32 = bell((p.y-.192+.005*sin(17.*p.x)+.009*b.x)*82.)*bell((p.x+.29)*7.);
  let streak:f32 = bell((p.y-.024+.018*p.x+.005*a.x)*67.)*bell((p.x+.01)*6.);
  let slate:f32 = bell((p.y-.259-.13*p.x+.013*b.x)*28.)*bell((p.x-.24)*6.);
  col += (vec3f(.083,-.059,-.029)*(pink+streak)+vec3f(-.104,-.059,.005)*slate)*veil*sat(ray.z);
  col = mix(col,vec3f(.736,.608,.60),.82*(1.-smoothstep(-.017,.012,h)));
  // Diffused gold in thin apricot air, a warm pearl with a cream rim.
  let halo:f32 = bell(d*7.1)*(.57+.26*b.x+.17*a.a);
  col = mix(col,vec3f(.993,.868,.54),halo);
  col += vec3f(.052,.052,.018)*bell(d*16.);
  let ds:f32 = d+.006*c.x+.003*b.a+.0018*a.y;
  col = mix(col,vec3f(1.,.964,.793)+vec3f(.102,.101,.184)*(b.y+c.x),
            (1.-smoothstep(.020,.033,ds))*.94);
  col += vec3f(.029,.035,.054)*(b.a+c.a+.4*a.a)+vec3f(.036,.042,.061)*scud.z*bell(d*32.);
  let relief:f32 = .44+.19*b.b+.25*c.b+.07*a.b+.24*bell((ds-.023)*235.);
  return vec4f(col,relief);
}
// ---- solid
fn solid(p:vec3f,n:vec3f,tube:vec4f,st:vec4f,uv:vec2f)->vec4f {
  let mat:f32 = tube.w;
  let rock:f32 = 1.-step(.45,abs(mat-2.));
  let soil:f32 = 1.-step(.45,abs(mat-1.));
  let pine:f32 = step(3.5,mat);
  let cape:f32 = 1.-step(.45,abs(mat-3.));
  let dist:f32 = distance(p,frame.eye.xyz);
  // The reflection gets combed into the tide later. Only the broad local
  // colours and the silhouette survive; don't shade buried detail twice.
  if(frame.front.w<0.) {
    let mist:f32 = 1.-exp(-.005*max(0.,dist-4.));
    let mass:vec3f = tube.xyz+vec3f(.063,.041,.042)*sat(n.y);
    return vec4f(mix(mass,vec3f(.632,.578,.602),mist),1.);
  }
  let s:f32 = st.z;
  let raw:vec2f = st.xy/s;
  let curl:vec2f = swash(raw*vec2f(1.14,1.32));
  let uvw:vec2f = raw+curl*vec2f(.135,.087);
  let a:vec4f = brush(uvw*vec2f(1.33,2.66));
  let b:vec4f = brush((uvw+vec2f(.071,-.087)*curl.y)*vec2f(2.69,5.85)+vec2f(4.));
  let c:vec4f = brush((raw+curl*.086)*vec2f(5.7,14.7));
  let fine:f32 = (c.x+.71*c.a)*.5+b.a+.51*a.a;
  let warm:f32 = .92*a.y+.48*b.y+.29*c.y;
  let touch:f32 = a.x+.59*b.x+.39*c.x+.47*fine;
  let intensity:f32 = (1.-.41*cape)*(.71+.08*rock+.16*soil);
  var col:vec3f = tube.xyz;
  let lit:f32 = sat(.54*n.y+.44*n.z-.27*n.x+.25);
  col += vec3f(.196,.168,.159)*touch*intensity;
  col += vec3f(.105,.032,-.079)*warm*intensity;
  col += vec3f(.046,.058,.076)*(b.a+.63*c.a)*intensity;
  let limestone:f32 = smoothstep(.42,.85,b.x+.57*b.a+.25*a.x);
  col += vec3f(.164,.146,.112)*limestone*(.31+lit);
  let scuff:f32 = smoothstep(.36,.65,-a.y+.48*b.x+.33*c.y);
  col = mix(col,vec3f(.27,.285,.414)+vec3f(.17*touch),.77*scuff*(soil+rock));
  let madder:f32 = smoothstep(.38,.63,a.y-.54*b.y+.25*c.x);
  col = mix(col,vec3f(.46,.147,.196)+vec3f(.14*touch),.51*madder*(rock+soil));
  let moss:f32 = smoothstep(.32,.67,a.x-.79*b.y-.16*c.a);
  col = mix(col,vec3f(.196,.243,.15)+vec3f(.146*fine),moss*soil*.78);
  col += vec3f(.054,.057,.034)*soil*lit;
  col -= vec3f(.068,.069,.046)*soil*bell((p.z-9.)*.49)*bell((p.x-.58)*.25);
  col -= vec3f(.017,.009,.022)*rock*step(1.7,st.w)*(1.-step(2.8,st.w));
  // A cold vein runs under each stone, a dry dragged edge catches the sky.
  let wash:f32 = tide(p,frame.eye.w);
  let edge:f32 = bell((p.y-wash-.041-.07*b.x)*14.);
  col *= 1.-.21*rock*(1.-smoothstep(-.08,.37,p.y));
  col += edge*vec3f(.19,.206,.214)*(.69+b.x);
  let froth:f32 = bell((p.y-wash-.038-.034*c.x)*54.)*sat(.19+a.x+.69*b.a+.4*sin(3.*p.z+frame.eye.w));
  col = mix(col,vec3f(.923,.818,.724),froth*(rock+.65*soil));
  col = mix(col,vec3f(.496,.522,.491),.59*(1.-smoothstep(-.36,-.021,p.y)));
  col += vec3f(.086,.069,.046)*rock*bell((st.w-2.)*5.)*smoothstep(.14,.73,p.y);
  col += vec3f(.108,.074,.047)*rock*lit*sat(.43+a.x);
  col += vec3f(.11,.098,.053)*pine*lit*(st.w+.25);
  col += vec3f(.091,.064,.046)*cape*(bell((p.y-3.)*.3)-bell((p.y-10.)*.22));
  col -= vec3f(.132,.112,.038)*cape*bell((p.x+34.)*.038)*bell((p.y-6.)*.19);
  let haze:f32 = (1.-exp(-.0055*max(0.,dist-5.)));
  let fog:vec3f = mix(vec3f(.597,.566,.588),vec3f(.765,.616,.583),smoothstep(155.,330.,dist));
  col = mix(col,fog,haze*(.9-.09*warm));
  col = mix(col,vec3f(.742,.591,.576),smoothstep(250.,435.,dist)*.8);
  col = mix(col,vec3f(.732,.606,.601),cape*.87*(1.-smoothstep(-2.,4.,p.y+2.1*b.y+1.7*a.w)));
  let relief:f32 = .45+(.49*a.b+.51*b.b+.29*c.b+.18*touch)*(1.-.48*haze)*smoothstep(-.055,.12,p.y-wash);
  return vec4f(col,relief);
}
// ---- water
// One broken sweep of the wet knife. Stagger the strokes with the current,
// curl their ends and keep a second, shallower furrow beside the ridge.
// Coordinates are in the moving surface, not window or reflection space.
fn skim(q:vec2f,bristle:f32)->vec3f {
  let p:vec2f = vec2f(q.x+.391*floor(q.y),q.y);
  let id:vec2f = floor(p);
  let k:f32 = hash(id+vec2f(13.,7.));
  let v:f32 = hash(id+vec2f(3.,5.));
  let s:vec2f = fract(p)-vec2f(.5);
  let x:f32 = (s.x+.23*(k-.5))*(2.65+1.17*v);
  let y:f32 = s.y+.27*(v-.5)-x*(k-.5)*.21-(v-.24)*.29*(x*x-.21)+.021*bristle;
  let fade:f32 = (1.-smoothstep(.43,.99,abs(x)+.09*bristle))*(1.-smoothstep(.36,.498,max(abs(s.x),abs(s.y))));
  let spread:f32 = bell(6.2*y)*fade;
  let raised:f32 = (bell((y+.011*bristle)*32.)+.68*bell((y-.075-.014*bristle)*53.))*fade;
  return vec3f(spread,raised,k);
}
fn water(p:vec3f,n:vec3f,tube:vec4f,st:vec4f,uv:vec2f)->vec4f {
  let t:f32 = frame.eye.w;
  let delta:vec3f = p-frame.eye.xyz;
  let ray:vec3f = normalize(delta);
  let dist:f32 = length(delta);
  let xz:vec2f = p.xz;
  let horiz:vec2f = normalize(delta.xz);
  let tilt:f32 = -ray.y;
  let sun:f32 = horiz.x+.038*horiz.y;
  let coast:f32 = sat(horiz.y*1.6);
  // Receding bands change their physical size, not their point of
  // attachment: neither brush grain nor the ripple front follows the eye.
  let waves:vec2f = swash(xz*vec2f(.63,1.32)+vec2f(.05,.21)*t);
  let swell:f32 = sin(dot(xz,vec2f(.81,3.37))+.92*t+.86*waves.x);
  let low:vec2f = swash(xz*vec2f(.13,.29)+vec2f(-.013,.044)*t);
  let q:vec2f = xz+waves*vec2f(.093,.061)+low*vec2f(.36,.43)+vec2f(.043,.14)*t;
  let a:vec4f = brush(q*vec2f(.71,1.16));
  let b:vec4f = brush((q+vec2f(.14,.072)*a.x)*vec2f(1.64,3.83));
  let threads:vec4f = brush((q+vec2f(.067,.025)*b.x)*vec2f(3.74,9.82));
  let c:vec4f = brush((xz+.68*low+vec2f(-.032,.19)*t)*vec2f(.196,.219));
  let longwave:vec4f = brush((xz+vec2f(.017,.18)*t+low)*vec2f(.052,.063));
  let far:f32 = smoothstep(32.,134.,dist);
  let brine:f32 = mix(a.x+.38*b.x+.96*c.x+.055*swell,c.x+1.27*longwave.x,far);
  let load:f32 = mix(.56*a.y+.32*b.y+.73*c.y+.86*low.x,c.y+longwave.y,far);
  let light:f32 = bell((sun-.011+.041*brine+.049*load)/(.089+.112*tilt))*coast;
  let flicker:f32 = .41*brine+.35*load+.39*(a.a+b.a+c.a);
  let near:f32 = smoothstep(.11,.52,tilt);
  var col:vec3f = mix(vec3f(.548,.559,.561),vec3f(.653,.641,.549),near);
  col += vec3f(.111,.054,.008)*load+vec3f(.111,.115,.106)*brine;
  col += vec3f(.033,.018,.067)*low.y;
  col += vec3f(.046,.068,.079)*(a.a+.64*b.a+c.a);
  col += vec3f(.105,.114,.097)*(threads.a+threads.b+.5*b.b)*smoothstep(.038,.195,tilt);
  col -= vec3f(.16,.07,.004)*smoothstep(.08,.64,-load+.28*brine)*bell((tilt-.092)*10.);
  col = mix(col,vec3f(.799,.643,.583)+vec3f(.16,.17,.086)*brine,.49*sat(load*1.43)*(1.-far));
  let sunwash:vec3f = mix(vec3f(.843,.568,.496),vec3f(.984,.873,.611),sat(.54+flicker*1.63));
  col = mix(col,sunwash,sat(light*(.87+flicker*.18)*(.48+.52*bell((tilt-.167)*5.))));
  col += vec3f(.037,.043,.024)*bell((sun-.012)*6.)*coast*bell((tilt-.19)*7.);
  let silver:f32 = smoothstep(.15,.61,flicker+.12*light);
  col += vec3f(.099,.093,.104)*silver*(.27+light);
  col = mix(col,vec3f(.738,.606,.593)+vec3f(.051*brine),.99*(1.-smoothstep(.0,.067,tilt)));
  // Geometry reflected about the tide plane, combed apart by the wavelets.
  let offset:vec2f = vec2f(.057*(waves.x+.77*brine+.7*b.a),.049*(swell+.95*waves.y+brine+.95*b.y));
  let sway:vec2f = offset*(.68+.54*near)*smoothstep(.01,.078,tilt);
  let reflection:vec4f = mix(mix(mirror(uv+sway),mirror(uv-.97*sway),.46),mirror(uv+sway.yx*.67),.34);
  let echo:f32 = sat(.51+.41*brine+.32*waves.x)*smoothstep(.003,.051,tilt);
  col += (reflection.rgb-reflection.a*(col-vec3f(.064,.06,.072)*(1.+brine)))*echo;
  let depth:f32 = -n.y;
  let contact:f32 = depth+p.y+.065*swell+.053*brine+.03*low.y;
  let bank:f32 = 1.-smoothstep(.04,.42,contact);
  let lace:f32 = bell((contact-.127)*17.)*sat(.59+brine+.36*swell);
  let comb:f32 = a.a+b.a+.49*waves.x;
  let drift:vec2f = low*vec2f(.96,.42)+waves*vec2f(.24,.097);
  let cut:vec3f = skim((xz+vec2f(.017,.184)*t+drift)*vec2f(.54,1.31),comb);
  let pool:vec3f = skim((xz+vec2f(.06,.24)*t+drift*2.1)*vec2f(.137,.261),comb);
  let nearMark:f32 = smoothstep(.023,.138,tilt);
  let field:vec3f = mix(pool,cut,nearMark);
  // The broken facets glint across a crest, not along it. Lose the dry
  // strokes in the wash looking lengthwise down the wave train.
  let skimLight:f32 = (.28+.72*abs(horiz.y))*(.85+.42*low.x+.36*c.y);
  let lip:f32 = field.y*(.61+.76*comb+.44*brine)*smoothstep(.019,.091,tilt)*skimLight;
  let oil:f32 = field.x*(.83+.6*comb+.47*load)*smoothstep(.003,.065,tilt)*skimLight;
  let fleck:vec3f = mix(vec3f(.274,.402,.571),vec3f(.94,.686,.539),smoothstep(.19,.89,field.z+.25*load));
  let flush:f32 = sat(light+.26*bank);
  col = mix(col,mix(fleck,vec3f(.986,.601,.47),flush),sat(oil*(.58+.24*bank)));
  col += vec3f(.167,.141,.119)*lip;
  col = mix(col,vec3f(.999,.884,.721),sat(lace*.56+lip*(.91*bank+.78*light)));
  col += vec3f(.056,.037,.018)*smoothstep(.31,.86,load)*bank;
  // Broken crests, including long hooks in the amber pool. Their phase
  // moves landward; jittering the light alone would read as blinking.
  let crest:f32 = sin(8.4*p.z+2.2*t+1.63*sin(2.4*p.x+.36*t)+1.1*waves.x);
  let glint:f32 = smoothstep(.829,.992,crest)*sat(.58+brine+waves.y);
  let gild:f32 = bell(16.*sun)*coast*(.5+.47*bell((tilt-.183)*15.));
  col = mix(col,vec3f(1.,.938,.749),sat(gild*glint*1.24*(1.-far)));
  let hook:f32 = (sun-.016+.01*sin(p.z*3.2+.63*t))/.046;
  let lift:f32 = (.145*hook+.345*sq(hook))*smoothstep(2.,12.,dist)+.024*waves.y+.039*low.x;
  let seam:f32 = fract((p.z+.23*t-lift+.11*low.x)/1.29+.29)-.5;
  let split:f32 = 1.-smoothstep(.63,1.14,abs(hook)+.19*brine+.126*sin(111.*seam));
  let thick:f32 = (.28*bell(seam*8.)+.97*bell(seam*24.)+.89*bell((seam+.146+.013*comb)*31.)+.73*bell((seam-.123)*48.));
  let pearl:f32 = split*coast*bell((tilt-.433)*17.)*(1.-.72*reflection.a)*smoothstep(1.84,10.,dist)*(.96+.52*brine);
  col += vec3f(.097,.078,-.056)*pearl;
  col -= vec3f(.101,.083,.052)*pearl*bell((seam+.245)*21.);
  col = mix(col,vec3f(1.,.992,.834),sat(thick*pearl*1.82));
  let close:f32 = (1.-smoothstep(2.,6.,dist))*gild;
  let sliver:f32 = bell((seam+.018*brine)*28.)+bell((seam-.055+.017*load)*71.);
  col = mix(col,vec3f(1.,.966,.767),sat(close*sliver*(1.1+brine)));
  let opacity:f32 = mix(.72,.986,smoothstep(-.08,.84,contact));
  return vec4f(col,sat(opacity+lace*.42+gild*glint+pearl*thick+.21*lip));
}
// ---- varnish
fn varnish(uv:vec2f)->vec4f {
  let px:vec2f = vec2f(1.)/frame.size.xy;
  let v:vec2f = uv*frame.size.xy;
  let grain:f32 = grit(v)-.5;
  let pull:vec4f = brush(v*vec2f(.039,.081)+vec2f(.5,.31)*noise(.048*v));
  let ink:vec4f = mirror(uv);
  let jump:vec2f = vec2f(.92*pull.x+.51*pull.a,.72*pull.y+.58*pull.b)+vec2f(grain*.33);
  let q:vec2f = uv+px*jump*2.24;
  let mainColor:vec4f = mirror(q);
  let high:vec4f = mirror(q+px*vec2f(-.65,-.87));
  let low:vec4f = mirror(q+px*vec2f(.65,.87));
  let comb:vec4f = mirror(q+px*vec2f(8.,-2.)*(pull.y+.42));
  let weight:f32 = .32+.55*abs(pull.g);
  var col:vec3f = mix(mainColor.rgb,ink.rgb,.16);
  col = mix(col,(high.rgb+low.rgb)*.5,.23);
  col = mix(col,comb.rgb,weight*.27);
  let lip:f32 = dot(low-high,vec4f(.115,.116,.105,.32));
  let thread:f32 = sin(2.4*v.y+.92*grain)*sin(2.95*v.x+.42*grain);
  col += vec3f(lip+.053*grain+.014*thread+.046*pull.a+.037*pull.b);
  col += vec3f(.019,.002,-.018)*pull.x;
  return vec4f(col,1.);
}
