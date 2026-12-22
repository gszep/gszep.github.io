import {pigment} from './pigment.js'

// Metres. The easel is at (0,7,0), looking down the inlet towards +Z.
const {min,max,sin,cos,abs,hypot,sqrt,pow,exp} = Math
const tau = Math.PI*2
export const clamp = (s,lo=0,hi=1)=>min(hi,max(lo,s))
const mix = (a,b,t)=>a+(b-a)*t
const ease = t=>t*t*(3-2*t)
const smooth = (a,b,x)=>ease(clamp((x-a)/(b-a)))
const bump = (x,z,w,d)=>exp(-((x/w)**2+(z/d)**2))
function ridge(path, z) {
  let i=2
  while(i<path.length-2 && path[i]<z) i+=2
  return mix(path[i-1],path[i+1],clamp((z-path[i-2])/(path[i]-path[i-2])))
}
const west = [0,-6, 10,-3, 13,-3.5, 15,-5.1, 17,-4.7, 20,-3.25, 22,-4.4, 27,-7.4, 32,-10.2, 39,-22, 43,-35, 55,-62, 82,-110, 130,-270]
const east = [0,1, 12,1.3, 14,4.1, 17,8.8, 21,18, 28,29, 33,41, 44,65, 62,150, 130,260]

// The same shore function is used for contact, walking and the bed of the sea.
export function bed(x,z) {
  const a=sin(.87*x+.46*z)*cos(.54*z-.35*x)
  const b=sin(.46*z+.1*x)*cos(.32*x+.3*z)
  const c=.45*sin(.29*z+.39*x)+.55*sin(.15*z-.32*x)
  const l=(ridge(west,z)-x)*(.32+.22*smooth(17,26,z))+.33*b+.13*a
  const r=(x-ridge(east,z))*.42+.42*b+.13*a
  const shore=12-z+.48*c+.16*a
  const t=shore*(.23+.24*smooth(0,11,shore))
  let y=max(l,r,t) + .26*exp(-abs(l-t)*1.7) + .26*exp(-abs(r-t)*1.7)
  const dry=smooth(-.1,2,y)
  y+=min(1,max(0,l+.1))*2.32*bump(x+10.1,z-27,6.5,5.2)
  y=min(y,5.36+1.24*c+1.83*bump(x+23,z-32,9,9)+.78*sin(.19*x-.06*z)*sin(.15*z))
  y+=dry*(.17*a+.20*b+.26*c+.09*sin(1.67*x+.33*z)*cos(1.36*z-.63*x))
  y+=dry*(3.1*bump(x-18,z+5,9,11)+3.8*bump(x+18,z+13,12,8)+3.4*bump(x+39,z-11,11,23))
  y+=smooth(22,54,-z)*(3.9+sin(.085*x+.04*z)*2.3+.64*b)
  return max(-3,y)
}

// Strata are grouped, not sprinkled. Centre, horizontal radii, exposed
// height, turn, palette. The first six stones break the sun road.
const stones=[
  [-2.71,25.9,.74,.56,.44,.22,0],[-2.25,26.2,.48,.37,.39,-.2,0],
  [-.67,25.55,1.08,.76,.66,-.09,1],[-.88,24.95,.82,.45,.31,.12,0],
  [1.93,25.92,.73,.76,.75,.04,1],[2.16,25.37,.59,.55,.41,-.27,1],
  // The dark tongue running into the water
  [-3.75,16.6,1.61,1.4,.83,.05,2],[-1.96,16.95,1.51,.87,.67,-.15,2],
  [-.64,16.75,.92,.61,.38,.17,2],[-2.92,16,1.47,.77,.43,.19,3],
  [-4.28,17.68,2.05,1.12,1.17,-.47,3],[-2.15,18.58,1.59,1.19,.83,.31,2],
  [-1.27,19.35,1.25,1.03,.56,-.48,2],[-3.54,19.44,1.22,.73,1.15,-.21,2],
  [-5.86,18.98,1.61,.88,1.34,-.41,3],[-4.03,21.51,.87,.82,.79,.32,2],
  [-4.68,23.51,.75,.56,.79,-.47,3],[-5.53,23.8,.68,.92,1.05,-.31,1],
  [-6.36,24.92,.92,.71,1.21,.08,1],[-6.56,26.74,1.37,.92,1.55,-.12,3],
  [-8.36,27.38,1.96,1.81,2.02,-.25,2],[-10.4,28.73,2.22,1.35,2.71,.37,3],
  [-13.12,30.9,2.19,1.39,3.12,.34,3],[-15.95,32.58,2.82,1.6,3.4,.48,1],
  // Ultramarine ridge on the right
  [2.14,12.77,.78,.73,1.12,.31,3],[1.23,12.11,.46,.4,.25,.1,3],
  [4.28,14.22,1.28,.92,.65,.66,3],[6.28,16.53,1.38,1.16,1.94,.48,4],
  [6.53,16.1,1.09,.71,.84,.11,4],[9.12,17.82,1.98,1.08,1.35,.53,3],
  [12.53,19.27,1.63,1.43,2.63,.28,4],[13.89,20.53,2.47,1.34,2.02,-.56,2],
  [16.93,20.07,2.58,1.94,2.91,-.41,3],[19.98,20.16,1.74,1.15,1.79,-.22,4],
  [22.59,23.8,2.39,1.82,1.81,.5,4],[23.81,23.2,1.38,1.14,.85,.2,3],
  [29,26.1,2,1.6,1.3,.4,2],[31,30.2,3.2,2.26,2.98,.39,4],
  [32.38,27.84,1.29,.91,1.45,.38,3],[-23,39,3.19,1.56,2.1,-.13,3],
  [-26.2,39.56,1.41,1.2,1.83,-.23,1],[-30,42.35,2.38,1.14,1.42,.8,3]
]
const palettes=[
  [0x725a72,0xa57d80,0xcc977c],[0x5f323d,0x974651,0xcd7560],
  [0x211b25,0x43323b,0x765448],[0x151f40,0x384869,0x565c7d],
  [0x22233b,0x39515d,0x6f6873]
]
const rgb = n=>[(n>>16)/255,(n>>8&255)/255,(n&255)/255]
const dim = (a,k)=>a.map(v=>v*k)
const wash = (a,b,k)=>a.map((v,i)=>mix(v,b[i],k))
const norm=(x,y,z)=>{const d=hypot(x,y,z)||1;return [x/d,y/d,z/d]}
const obstacles=[],trees=[]
export function free(x,z){
  return !trees.some(([a,b,r])=>(x-a)**2+(z-b)**2<r*r)
}
export function floorAt(x,z) {
  const sand=max(-.48,bed(x,z))
  let top=sand
  for (const [cx,cz,rx,rz,h,c,s,lip] of obstacles) {
    const dx=x-cx,dz=z-cz
    if(abs(dx)+abs(dz)>rx+rz+1)continue
    const d=((dx*c+dz*s)/rx)**2+((dz*c-dx*s)/rz)**2
    if(d<1)top=max(top,sand+(lip||h-sand)*smooth(1.,.18,d))
  }
  return top
}

// Mesh layout: position, normal, tube colour + material, two surface
// coordinates, local brush width and a fourth parameter specific to the paint.
const stride=14
export function makeWorld() {
  let seed=42203
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Static upload: fill the vertex streams in place, rather than holding
  // several million transient doubles while the adapter is starting up.
  let vert=new Float32Array(194000*stride),ind=new Uint32Array(1070000)
  let vCount=0,iCount=0
  obstacles.length=trees.length=0
  const grow=array=>{
    const copy=new array.constructor(Math.floor(array.length*1.25))
    copy.set(array)
    return copy
  }
  function put(...data){
    vert.set(data,vCount)
    vCount+=stride
  }
  const shade=[],outcrops=[]
  function grid(n,m,vertex) {
    while(vCount+(n+1)*(m+1)*stride>vert.length)vert=grow(vert)
    while(iCount+n*m*6>ind.length)ind=grow(ind)
    const start=vCount/stride
    for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
      vertex(i/n,j/m,i,j)
      if(!j||!i)continue
      const k=start+j*(n+1)+i
      ind[iCount++]=k-n-2;ind[iCount++]=k-n-1;ind[iCount++]=k
      ind[iCount++]=k-n-2;ind[iCount++]=k;ind[iCount++]=k-1
    }
  }
  function rock(x,z,w,d,h,angle,p,baseY=-.09) {
    const c=cos(angle),s=sin(angle),a=rand()*tau,b=rand()*tau
    const [shadow,middle,high]=palettes[p].map(rgb)
    const k=rand()*.25+.12, slope=(rand()-.5)*1.08
    const sides=w>1?18:12
    const setInBank=baseY!==-.09
    const root=setInBank?bed(x,z):0
    if(h+baseY>.14)obstacles.push([x,z,1.29*w+.14,1.29*d+.14,h+baseY,c,s,setInBank?h:0])
    shade.push([x,z,w,d,h])
    if(!setInBank||w>.68)outcrops.push({start:vCount/stride,sides,rows:w>1?9:7,w,h,p,x,z,bank:setInBank})
    grid(sides,w>1?9:7,(u,v)=>{
      const t=tau*u, r=(v*1.3-.30)*tau/4
      const l=cos(t),m=sin(t)
      const jag=1+.104*sin(t*3+a)*cos(r*3+b)+.085*cos(t*4+b)+.06*sin(8*t+4*r+a)+.044*rand()
      const breadth=jag*pow(max(0,cos(r)),.78)*(1.-.11*sin(r))
      const dx=breadth*(l+.23*l*m)+.16*v*cos(a),dz=breadth*m+.12*v*sin(a)
      const y=sin(r)*(1+.085*sin(t*3+b)*cos(r)+.08*sin(2*t+r+a)*cos(r))+slope*dx*.67
      const X=x+w*dx*c-d*dz*s,Z=z+w*dx*s+d*dz*c
      const Y=baseY+h*(v===0?-.59:y)+(setInBank?(bed(X,Z)-root)*.94:0)
      const nx=(l*cos(r)-slope*sin(r)+.23*sin(a+5*t+v))/w
      const nz=(m*cos(r)+.16*cos(4*t-b+3*r))/d
      const N=norm(nx*c-nz*s,(sin(r)+.06*sin(t*4+r*3))/h,nx*s+nz*c)
      const light=clamp(.26+.38*N[1]+.45*N[2]-.17*N[0]+.14*cos(dx*4+y*7+b)+.1*(rand()-.5))
      let col=light<.5?wash(shadow,middle,light*2):wash(middle,high,2*light-1)
      if(p>=2)col=wash(col,rgb(p===2?0x442834:0x822939),smooth(.29,.89,sin(y*5+b+dx*2.4)*cos(a+dz*2.8))*k*1.9)
      if(setInBank)col=wash(col,rgb(p===1?0x552324:0x564434),.3)
      if(p===2 && !setInBank)col=wash(col,rgb(0x1b141c),.18)
      col=dim(col,.74+.26*smooth(.0,.53,y))
      const scale=clamp(sqrt(w*h)*.79,.34,1.7)
      const lean=x>1&&x<14&&z<21?-.71:.39*cos(a)
      const cut=dx*w*(lean+.28*sin(t*2+b))+.11*sin(t*3+r+a)
      put(X,Y,Z,...N,...col,2, u*6*w+a-r*.27,r*h+cut+b,scale,p)
    })
  }

  // Cut bank, warm sand and the scrub uphill. Nonuniform mesh preserves
  // detail where a visitor can walk; no distant precision budget on the coast.
  const coord=(u,mid,step)=>mid+step*u+Math.sign(u)*pow(max(0,abs(u)-93)*.058,4)
  grid(268,268,(u,v,i,j)=>{
    const x=coord(i-134,0,.42),z=coord(j-134,12,.42)
    const y=bed(x,z)
    const N=norm(bed(x-.19,z)-bed(x+.19,z),.38,bed(x,z-.19)-bed(x,z+.19))
    const ochre=sin(.74*x-.69*z)*.21+cos(.36*x+.67*z)*.31+sin(.78*z+.13*x)*.12
    const rose=sin(x*1.31+z*.91)*cos(.64*x-z*1.15)
    const heather=smooth(2,6,y)*smooth(.06,.83,.18+.3*sin(.45*x+.38*z)+.55*sin(.23*x-z*.24)+rose*.18)
    let col=wash(rgb(0x74533e),rgb(0xc28b49),clamp(.53+ochre+.23*rose))
    col=wash(col,rgb(0x672737),smooth(.24,.9,rose)*.46)
    col=wash(col,rgb(0x484838),heather*.94)
    col=wash(col,rgb(0x484333),.48*smooth(.5,.93,sin(.68*x+.91*z)*cos(1.34*x-.67*z)+rose*.27))
    col=wash(col,rgb(0xb88855),1-smooth(-.33,1.22,y))
    col=wash(col,rgb(0xc09c70),.32*bump(x-1.4*sin(.58*z),z-4,1.43,11))
    col=wash(col,rgb(0x634122),.43*bump(x-4,z-9.2,5.7,4.7))
    col=wash(col,rgb(0xad835a),.51*bump(x+10,z-19,7,6.8))
    const cliff=bump(x+12,z-28,8,4.8)
    col=wash(col,wash(rgb(0x262439),rgb(0x77253a),smooth(-.4,.6,ochre+.23*rose)),smooth(.12,.72,cliff)*.94)
    col=wash(col,rgb(0x637474),smooth(.04,1.3,-y))
    col=dim(col,1+.11*N[2]+.12*N[0]+.06*rose)
    const flow=sin(.24*x+.19*z)+.7*cos(.45*x-.23*z)+.32*rose
    // Change direction where the long washes of the bank meet the path.
    const spur=.23*sin(1.27*x+.16*z)+.21*cos(.85*z-.66*x)+.17*sin(.87*x-.75*z)
    put(x,y,z,...N,...col,1, x-.17*z+.44*flow, z-.16*y-.086*abs(x)+.33*flow+spur,1.32,heather)
  })
  for(const s of stones)rock(...s)
  // Embedded chips follow the folds in the path. Keep a clean way down.
  for(let i=0;i<360;i++){
    const x=(rand()-.5)*78,z=rand()*58-20,y=bed(x,z)
    if(y<.23 || (abs(x)<1.55 && z>0) || (z<13 && z>6&&rand()<.45))continue
    const a=rand()*2.1-1.05
    const w=.18+rand()**3*1.36
    const p=[1,2,3,4][i%4]
    rock(x,z,w,w*(.3+.45*rand()),w*(.15+rand()*.45),a,p,y-.05)
    if(i%3===0)rock(x+w*.81,z+w*.18,w*.46,w*.38,w*.31,a,p,bed(x+w*.81,z+w*.18)-.08)
  }
  for (const [x,z,w,d,h,p] of [
    [-.98,11.22,.85,.4,.21,1],[-.73,11.13,.38,.37,.3,2],[-.32,11.25,.52,.29,.16,1],
    [3.2,10.65,.85,.44,.16,2],[5.4,11.81,.83,.41,.23,3],[4.48,10.2,.69,.38,.22,4],
    [2.07,11.63,.62,.35,.11,1],[6.22,13.55,.82,.38,.18,2],[5.62,12.91,.57,.22,.17,4],
    [-4.64,12.87,.79,.5,.38,1],[-4.24,13.55,.51,.42,.27,2],[-3.52,14.17,.89,.31,.18,3],
    [-6.57,15.2,1.37,.85,.38,1],[-7.43,14.72,.97,.6,.36,2],[-6.92,16.22,.84,.54,.22,3],
    [-3.59,16.23,.72,.39,.28,1],[-6.17,17.4,1.12,.58,.41,3],[-9.6,18.52,.74,.42,.35,3],
    [-11.7,26.82,2.23,1.12,.46,3],[-15.73,27.31,2.59,1.3,.49,1],[-16.92,28.2,2.11,.98,.46,2]
  ])rock(x,z,w,d,h,x>0?.38:-.27,p,bed(x,z)-.035)

  // Low, coloured scars of granite. Several ridgelines slope *away* from
  // the eye. Their silhouettes get softer as the sea mist sets in.
  function cape(path,depth,span,high,low) {
    grid(155,21,(u,v)=>{
      const x=mix(path[0],path[path.length-2],u)
      const y0=ridge(path,x)
      const f=.51+.15*sin(x*.053)+.05*cos(x*.22)
      const z=depth+span*(v-f)+.25*x+3.5*sin(.26*x)+cos(.67*x)
      const wave=sin(x*.17+.12*z)*cos(z*.21-x*.19)
      const y=y0*(1-((v-f)*2.28)**2)+min(1,y0*.1)*(.52*wave+.22*sin(x*.63)+.21*rand())-.27
        -9*(1-smooth(0,.27,min(v,1-v)))
      const col=wash(rgb(low),rgb(high),clamp(.35+.52*y/max(y0,1)+.18*wave+.14*sin(z*.32+x*.13)))
      put(x,y,z,0,.5,-.5,...col,3, x*.63+.07*z,z*.11+.83*y+x*.025,8,wave)
    })
  }
  cape([-375,-2,-286,15,-189,19,-139,14,-99,18,-82,17.8,-65,16.1,-51,14.9,-38,14,-25,12.2,-17,10.9,-13,7.4,-7,4.1,-1,3.3,2,.1,4,-2],216,56,0x473b51,0x8a7872)
  cape([-430,-2,-280,28,-208,24,-107,23,-73,17,-40,11,1,6,34,4,82,2,112,3,177,7,253,16,288,18,434,-2],350,75,0x846975,0x8c8188)
  cape([121,-1,133,4,155,8,169,7,192,13,214,12,268,24,340,16,482,-3],125,81,0x59445c,0x69686e)

  function tree(x,y,z,h,lean,far=false) {
    const bark=rgb(far?0x72504a:0x4f3029)
    const w=h*(far?1.55:.79+rand()*.44)
    if(!far){
      shade.push([x,z,w*.48,w*.32,h])
      trees.push([x+lean*.34-.036*h,z,.34+.047*h])
    }
    function stem(px,py,pz,tx,ty,tz,width) {
      grid(5,4,(u,v)=>{
        const t=u*tau,k=width*(1.12-.66*v),bend=.048*h*sin(v*3.14159)
        put(mix(px,tx,v)+k*cos(t)-bend,mix(py,ty,v),mix(pz,tz,v)+k*sin(t)+.3*bend,cos(t),0,sin(t),...dim(bark,.93+.3*sin(t)),4,u,v,1,0)
      })
    }
    stem(x,y-.27,z,x+lean,y+h*.78,z,h*.032)
    for(let j=0;j<8;j++){
      const a=tau*j/8
      const dx=j?cos(a)*w*.36:0,dz=j?sin(a)*w*.3:0
      const cx=x+lean+dx,cy=y+h*(j?.76+rand()*.13:.92),cz=z+dz
      if(j%2===1)stem(x+lean*.69,y+h*.57,z,cx,cy,cz,h*.018)
      const leaf=rand(),r=w*(.13+leaf*.2)
      grid(10,6,(u,v)=>{
        const t=u*tau,rr=(v-.5)*tau/2
        const l=r*cos(rr)*(.94+.21*sin(4*t+a)+.37*(rand()-.5))
        const col=wash(rgb(far?0x342332:0x2a2d30),rgb(far?0x704639:0x77723f),clamp(v*.9-.19+leaf*.34+.31*(rand()-.5)))
        put(cx+l*cos(t),cy+h*(.1+.045*leaf)*sin(rr)+.11*(rand()-.5)*h,cz+l*sin(t),cos(t),sin(rr),sin(t),...col,4,u*r*4,v*r,h*.22,1)
      })
    }
  }
  tree(-99,17.4,194,4.55,-1.7,true)
  tree(-89,17.3,194,3.57,-1.32,true)
  tree(-105,16.7,193,2.7,-1.23,true)
  for (const [x,z,h,lean] of [[-16,-2,6,1.1],[-19,-4,5,.45],[-27,13,5.5,.68],[-34,18,5.8,1.23],[16,-6,4.5,-1.35],[14,-6,3,-.68],[28,10,5,-1.67],[31,11,4,-.81],[9,-17,4,-.8],[-8,-23,6,.81],[-4,-26,5,.14],[-14,-24,5,.83],[-5,-37,6,2],[38,6,5,1.7],[6,-4,4.7,-.95],[8.3,-5,3.71,-1.1],[-10,-8,4.6,.98],[-12,-11,4,1.68]]){
    tree(x,bed(x,z),z,h,lean)
  }
  // Baked contact and short violet shadows pull scattered facets together.
  for(const [x,z,w,d,h] of shade){
    const radius=Math.ceil(max(w,d,h)*5.4)
    const cx=134+Math.round(x/.42),cz=134+Math.round((z-12)/.42)
    for(let j=max(0,cz-radius);j<=min(268,cz+radius);j++){
      for(let i=max(0,cx-radius);i<=min(268,cx+radius);i++){
        const k=(j*269+i)*stride
        const m=.43*bump(vert[k]-x-.14*h,vert[k+2]-z+.55*h,w+.16,d+.57*h)
        for(let a=0;a<3;a++)vert[k+6+a]=mix(vert[k+6+a],[.074,.062,.104][a],m)
      }
    }
  }

  const land=iCount
  const marks=pigment(vert.subarray(0,vCount),ind.subarray(0,land),outcrops)
  // Transparent water shares the signed shore height. A skirt continues
  // beyond the last visible horizon, even looking out from the headland.
  function seaCoord(i){
    const a=abs(i)
    return Math.sign(i)*(.375*a+.008*max(0,a-40)**2+pow(max(0,a-66)*.185,4))
  }
  const shoals=obstacles.filter(([x,z,w,d,h])=>h>.14 && bed(x,z)<max(w,d))
  grid(204,204,(u,v,i,j)=>{
    const x=seaCoord(i-102),z=seaCoord(j-102)+19
    let y=bed(x,z)
    for(const [cx,cz,rx,rz,h,c,s] of shoals){
      const dx=x-cx,dz=z-cz
      if(dx*dx+dz*dz>30)continue
      const dist=hypot((dx*c+dz*s)/rx,(dz*c-dx*s)/rz)
      y=max(y,min(-.073,(.67-dist)*min(rx,rz)))
    }
    put(x,0,z,0,y,0,0,0,0,0,x,z,1,0)
  })
  return {vertices:vert.subarray(0,vCount),indices:ind.subarray(0,iCount),land,marks}
}
