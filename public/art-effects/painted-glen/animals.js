import {TAU, mix, clamp, random} from './common.js'

const {sin, cos, abs} = Math
const plus = (a,b,s=1)=>a.map((x,i)=>x+b[i]*s)
const scale = (v,k)=>v.map(x=>x*k)
const unit = v=>scale(v,1/(Math.hypot(...v)||1))
const minus = (a,b)=>plus(a,b,-1)
const cross = ([a,b,c],[d,e,f])=>[b*f-c*e,c*d-a*f,a*e-b*d]
const rgb = s=>[1,3,5].map(i=>parseInt(s.slice(i,i+2),16)/255)
const front=[0,0,1]
const sky=[0,1,0]

// Pigment, not a spectral gradient. Some repeated darks for negative space.
const plum='#271c35', wine='#512944', ink='#1b192b', damson='#37213e'
const ivory='#ffe2b8', ochre='#efa342', cream='#ffedcc', rose='#f57f93'
const coat=[plum,'#de3352','#57264d','#ed647f','#faa693','#9cd0a0','#48bfa9',
  '#36304b','#963653','#f7ba47','#bca2cc','#95d6d6','#932043','#eb6954',ink,
  '#4e8190','#ffdfab','#bb647b','#2d967a','#7a4863','#fe8889',damson,'#ffd06a']

class Mesh {
  data=[]
  index=[]
  part=0
  vertex(p,n,c,t=0,s=0,u=0) {
    const id=this.data.length/13
    this.data.push(...p,...n,...c,this.part,t,s,u)
    return id
  }
  join(a,b,c,d) { this.index.push(a,b,c,b,d,c) }
  egg(center,r,color,sides=12,rings=9,tilt=0) {
    const base=this.data.length/13
    const rot=([x,y,z])=>[x,y*cos(tilt)-z*sin(tilt),z*cos(tilt)+y*sin(tilt)]
    for(let j=0;j<=rings;j++) {
      const phi=(j/rings-.5)*Math.PI
      for(let i=0;i<sides;i++) {
        const a=i*TAU/sides
        const normal=[cos(phi)*sin(a),sin(phi),cos(phi)*cos(a)]
        const c=typeof color==='function'?color(normal):color
        this.vertex(plus(center,rot(normal.map((x,k)=>x*r[k]))),
          unit(rot(normal.map((x,k)=>x/r[k]))),rgb(c))
        if(j>0) {
          const a=base+j*sides+i,b=base+j*sides+(i+1)%sides
          this.join(a,b,a-sides,b-sides)
        }
      }
    }
  }
  tube(path,widths,color,sides=9) {
    const base=this.data.length/13
    let ref=front
    for(let i=0;i<path.length;i++) {
      const axis=unit(minus(path[i+1]||path[i],path[i-1]||path[i]))
      if(i===0 && Math.abs(axis[2])>.95)ref=sky
      const u=unit(cross(axis,ref)),v=unit(cross(u,axis))
      ref=v
      for(let j=0;j<sides;j++) {
        const phi=j*TAU/sides
        const n=plus(scale(u,cos(phi)),v,sin(phi))
        const c=typeof color==='function'?color(n,i,j):color
        this.vertex(plus(path[i],n,widths[i]),n,rgb(c))
        if(i>0) {
          const a=base+i*sides+j,b=base+i*sides+(j+1)%sides
          this.join(a,b,a-sides,b-sides)
        }
      }
    }
  }
  // Each lock has a fixed root, a spine and two ragged edges. Attribute t
  // measures elastic distance from root; u measures brush pressure across it.
  ribbon(points,width,color,normal,s,split=false) {
    const base=this.data.length/13
    const pigment=rgb(color)
    const rails=split?3:2
    for(let j=0;j<points.length;j++) {
      const t=j/(points.length-1), p=points[j]
      const axis=unit(minus(points[j+1]||p,points[j-1]||p))
      const side=unit(cross(axis,normal))
      const n=unit(cross(side,axis))
      const w=width*(.49+.064*sin(s*62+j*2.23))*(1-.94*t**3)*(.73+.35*sin(Math.PI*t))
      for(let k=0;k<rails;k++) {
        const u=k*2/(rails-1)-1
        const q=plus(plus(p,side,u*w),n,(1-Math.abs(u))*w*.18)
        this.vertex(q,unit(plus(n,side,.18*u)),pigment,t,s,u)
        if(j>0&&k>0) {
          const h=base+j*rails+k
          this.join(h-1-rails,h-rails,h-1,h)
        }
      }
    }
  }
}

export function highland(detail) {
  const m=new Mesh(), r=random(893)
  const near=detail===2, mid=detail>=1
  const egg=(p,d,c,t=0)=>m.egg(p,d,c,near?22:mid?10:7,near?14:mid?7:4,t)
  const spot=(p,d,c,t=0)=>m.egg(p,d,c,near?12:7,near?8:4,t)
  function pick(bright=0) {
    if(r()<bright)return [cream,'#ffcb6b','#a6ece2','#ff8b8b','#b2d791','#ffc2ca'][Math.floor(r()*6)]
    return coat[Math.floor(r()*coat.length)]
  }
  function stroke(path,width,c,n=front,split=false) {
    m.ribbon(path,width,c,n,r(),split&&near)
  }
  // Chest, haunch and shoulder. The deep ground shows between strokes.
  egg([0,1.195,-.14],[.698,.747,1.148],damson)
  egg([0,1.37,.49],[.67,.704,.63],wine)
  egg([0,1.215,-.809],[.646,.716,.64],plum)
  if(mid)egg([0,1.37,-.48],[.67,.63,.85],'#6b354f')
  // Jointed legs and cloven hooves, visible through moving skirts.
  for(let s of [-1,1])for(let j=0;j<2;j++) {
    m.part=3+(s===1?1:0)+2*j
    const x=s*(j?.405:.399),z=j?-.918:.51
    m.tube([[x,1.14,z],[x,.77,z],[x,.47,z+(j?-.115:.056)],[x,.205,z-.04],[x,.1,z]],
      [.245,.186,.118,.104,.123],(n,i)=>i<2?wine:n[0]*s>0?'#61364d':plum,near?10:6)
    spot([x,.104,z+.02],[.143,.102,.19],ink)
    if(mid){
      for(let k of [-1,1])spot([x+.062*k,.086,z+.12],[.064,.076,.112],'#392c40')
      for(let k=0;k<(near?11:4);k++) {
        const a=r()*TAU, dx=sin(a),dz=cos(a)
        const n=[dx,0,dz]
        stroke([[x+.185*dx,.85,z+.19*dz],[x+.19*dx,.62,z+.19*dz],
          [x+.145*dx,.46,z+(j?-.1:.06)+.15*dz],[x+.125*dx,.23+r()*.18,z+.158*dz]],
        .035+r()*.081,k%2?pick():wine,n)
      }
    }
  }
  m.part=0
  const layers=near?3:mid?2:1
  // Draped flank locks run across the ridge then cascade down each side.
  // Dense skirts are in broken tiers, not points sprayed on an ellipsoid.
  for(const s of [-1,1]) {
    for(let layer=0;layer<layers;layer++){
      const count=near?54:mid?24:13
      for(let k=0;k<count;k++){
        const z=(k+.9*r())/count*1.94-1.226
        const sx=Math.max(0,-z-.8)*1.22
        const sy=.114*Math.sin(z*3)+.052*cos(z*7)
        const root=1.93+.04*cos(5*z)+sy*.55-sx*sx*.59
        const length=layer===0?1.12+r()*.515:.65+r()*.75
        const drift=r()*.29-.28
        const steps=near?10:mid?5:3, ph=r()*TAU
        const pts=[]
        for(let i=0;i<=steps;i++){
          const t=i/steps
          const x=.041+.73*Math.sin(Math.min(1,t*1.69)*1.59)
          const wave=.087*sin(8.9*t+4*z+ph*.34)+.033*sin(14*t+ph)
          pts.push([s*(x*(1-sx*sx*.73)+wave*t+layer*.018),
            root+.143*sin(t*4.9)-length*Math.pow(t,1.72)+layer*.028,
            z+drift*t+wave+.035*sin(t*11+z*7)])
        }
        stroke(pts,(near?.053:mid?.13:.248)*(.58+r()),pick(layer*.048),
          [s,.23,z*.42],layer===layers-1)
      }
    }
  }
  // Hindquarters, the portion you see most when driving the herd.
  for(let k=0,n=near?94:mid?35:16;k<n;k++) {
    const x=1.28*r()-.64
    const w=Math.sqrt(Math.max(0,1-x*x*1.97))
    const y=1.38+.57*w+r()*.08
    const pts=[],phase=r()*TAU,depth=.64*w+r()*.083
    const len=.8+r()*.69
    for(let i=0,L=near?9:mid?5:3;i<=L;i++){
      const t=i/L
      pts.push([x+.038*sin(t*12+phase)+x*t*.21,
        y-len*t**1.37,-.833-depth*Math.sin(Math.min(1,t*1.57)*1.63)-.038*cos(8*t+phase)])
    }
    stroke(pts,(near?.086:mid?.136:.19)*(.5+r()),pick(.07),[x,.16,-1],k%4===0)
  }
  m.part=2
  m.tube([[0,1.71,-1.32],[0,1.45,-1.522],[0,1.036,-1.59],[0,.595,-1.61]],
    [.105,.085,.059,.036],wine,mid?8:5)
  for(let k=0;k<(near?21:mid?9:4);k++) {
    const x=.137*r()-.068
    stroke([[x,1.04,-1.605],[1.3*x,.77,-1.674],[x*1.64,.54,-1.71-r()*.06],[1.2*x,.24+r()*.24,-1.75]],
      .048+r()*.063,pick(),[0,0,-1])
  }

  m.part=1
  egg([0,1.645,.922],[.652,.62,.493],damson)
  egg([0,1.381,1.144],[.454,.486,.386],wine,.11)
  for(const s of [-1,1]) {
    // Swept, slightly asymmetrical ivory horn, with dark broken facets.
    const horn=[], radii=[]
    const N=near?20:mid?10:6
    for(let i=0;i<=N;i++){
      const t=i/N
      horn.push([s*(.37+1.183*t),2.064+.08*t+(.449+.039*s)*t*t-.056*sin(3.3*t),.79-.134*sin(t*3.6)+.12*t*t])
      radii.push(.177*(1-.957*t**1.51))
    }
    m.tube(horn,radii,(n,i,j)=>{
      if(i<=1&&mid)return n[1]<-.23?plum:ochre
      const streak=n[1]+.1*sin(i*7+j*12)
      if(streak<-.22)return ink
      if(streak<-.057)return i%4===0?plum:'#975641'
      if(streak<.02)return ochre
      return streak>.57?cream:ivory
    },near?18:mid?10:7)
    if(near){
      for(let i=3;i<N-1;i+=2) {
        const [x,y,z]=horn[i],rad=radii[i]
        stroke([[x,y-.4*rad,z+.928*rad],[x+s*.008,y,z+1.045*rad],
          [x+s*.022,y+rad*(.14+r()*.52),z+rad*.958]],.019,i%3===0?ochre:plum)
      }
    }
    // Drooping ear with ochre rim and a dark, wine-pink concha.
    const outline=[[s*.438,1.93,.966],[s*.754,2.039,1.012],[s*.894,1.958,1.001],
      [s*.94,1.774,1.013],[s*.874,1.552,.981],[s*.752,1.483,.984]]
    egg([s*.749,1.776,.916],[.231,.335,.184],plum)
    spot([s*.76,1.785,1.039],[.157,.23,.09],'#9b355a')
    m.tube(outline,[.077,.052,.049,.044,.035,.022],ochre,mid?8:5)
    for(let i=0;i<(near?21:mid?9:4);i++){
      const x=.65+r()*.273
      const y=1.99-Math.abs(x-.77)*.57
      const z=1.054+r()*.091
      const path=[[x*s,y,z],[s*(x+.05),y-.128,z+.038],[s*(x+.083),y-.306,z+.025],
        [s*(x+.13),1.5,z-.028],[s*(x+.1),1.133+r()*.29,z-.16]]
      stroke(path,near?.044+r()*.051:.092,i%5===0?ink:pick())
    }
  }
  // Draped sideburns follow the face plane; beard is tucked below the lip.
  for(const s of [-1,1])for(let i=0;i<(near?47:mid?16:6);i++) {
    const x=.34+r()*.33
    const z=1.469-(x-.34)*.739+.091*r()
    const h=.5+r()*.53, a=r()*6.28
    const path=[]
    for(let k=0,n=near?9:mid?5:3;k<=n;k++){
      const t=k/n
      path.push([s*(x+.081*sin(3.3*t)+.053*sin(12*t+a)+.03*t),
        1.94-t*(1.94-h),z-.224*(1-t)**3-.13*t*t+.03*sin(t*7+a)])
    }
    stroke(path,(near?.064:mid?.103:.176)*(.63+r()),pick(.053),[.44*s,0,1],i%3===0)
  }
  for(let i=0;i<(near?37:mid?14:7);i++){
    const x=(r()-.5)*.805
    const z=1.43-.31*Math.abs(x)+r()*.08
    stroke([[x,1.257,z],[x,1.045,z+.053],[x*.95,.85,z],
      [x*1.19,.78,z-.06],[x*1.11,.49+r()*.34,z-.16]],near?.04+r()*.076:.12,pick())
  }
  // The mask folds either side of the bridge without obscuring both eyes.
  for(let s of [-1,1]) {
    for(let i=0,n=near?18:mid?8:4;i<n;i++) {
      const f=i/n, x=s*(.044+.187*f), z=1.49+.034*r()
      stroke([[x,2.018,1.24],[x*1.06,1.847,1.402],[x,1.684,1.49],
        [x+s*.04,1.51,z+.05],[s*(.173+.188*f),1.42,z+.012],[s*(.354+.129*f),1.154,z-.036]],
      near?.05+r()*.043:.083,pick(.095),front,true)
    }
    const x=s*.326
    m.part=7
    spot([x,1.639,1.389],[.146,.158,.047],'#893452')
    spot([x,1.65,1.426],[.135,.13,.039],ink)
    spot([x,1.644,1.454],[.089,.087,.036],'#864634')
    spot([x,1.658,1.465],[.074,.083,.04],'#190f22')
    spot([x+.025,1.693,1.503],[.022,.021,.009],'#fff1db')
    if(mid) {
      spot([x-.044,1.634,1.501],[.011,.009,.006],'#ffc397')
      m.tube([[x-s*.096,1.69,1.465],[x,1.759,1.472],[x+s*.14,1.728,1.435],[x+s*.194,1.769,1.419]],
        [.01,.027,.019,.002],ink,7)
      stroke([[x-.083,1.565,1.452],[x,1.537,1.466],[x+.082,1.568,1.444]],.022,'#fa9f8b')
    }
    m.part=1
  }
  // Warm broad nose with flared nostrils, a milky rim and a crooked lip.
  egg([0,1.078,1.404],[.362,.148,.237],ivory)
  egg([0,1.205,1.44],[.423,.238,.254],n=>n[1]<-.42?'#b76759':'#f6ccb0')
  egg([0,1.249,1.508],[.342,.175,.204],n=>n[1]>.57?'#ffbdac':n[1]<-.3?'#c77380':'#f69493')
  for(const s of [-1,1]){
    const x=s*.205
    spot([x,1.236,1.661],[.093,.081,.036],'#cd6a7c')
    const nostril=[[x+s*.044,1.352,1.641],[x+s*.026,1.308,1.671],[x,1.246,1.694],[x-s*.012,1.204,1.683],[x-s*.019,1.181,1.675]]
    m.tube(nostril,[.006,.043,.059,.043,.006],ink,mid?10:6)
    if(near)stroke([[x+s*.084,1.295,1.645],[x+s*.087,1.23,1.657],[x+s*.056,1.199,1.68]],.023,'#ffe9bf')
  }
  if(mid){
    m.tube([[-.324,1.02,1.51],[-.237,1.045,1.596],[-.061,1.057,1.653],
      [.085,1.055,1.653],[.236,1.05,1.59],[.327,1.016,1.508]],
      [.004,.011,.012,.013,.011,.002],'#7c3f41',7)
    stroke([[-.182,1.345,1.655],[-.092,1.36,1.679],[.035,1.359,1.682],[.148,1.337,1.66]],.026,'#ffdbc0')
    stroke([[.015,1.28,1.713],[.008,1.21,1.714],[.025,1.153,1.693]],.026,'#c87885')
  }
  // Crown and windblown forelock. Broad fans, alternating tufts with a
  // long diagonal sweep over the bridge. Fine pale flicks above the poll.
  for(let i=0,n=near?74:mid?26:11;i<n;i++){
    const q=i/n, lateral=(r()-.5)*1.37
    const endX=lateral+.072
    const h=1.737+.099*r()-.201*Math.abs(lateral)
      -(Math.abs(endX)<.224?.294*r():Math.abs(endX)<.44?0:.237*r())
    const startX=-.137+lateral*.43, depth=.943+.029*r()
    const wave=r()*TAU
    const pts=[]
    for(let j=0,L=near?9:mid?5:3;j<=L;j++){
      const t=j/L
      pts.push([mix(startX,endX,t)-.078*sin(t*3.58)+.031*sin(t*14+wave),
        mix(2.29-.092*abs(lateral),h,t*t)+.065*sin(t*4.1)+q*.041,
        depth+(.595-.285*lateral*lateral)*Math.sin(t*1.54)+q*.048+.02*cos(t*7+wave)])
    }
    stroke(pts,(near?.071:mid?.125:.19)*(.56+r()*.89),pick(.093+q*.14),front,q>.53)
  }
  if(mid)for(let i=0;i<(near?46:11);i++){
    const x=(r()-.5)*.74,z=.89+r()*.34,y=2.263+r()*.083
    const dx=(r()-.61)*.352
    stroke([[x,2.135,z-.152],[x,2.264,z],[x+dx*.38,y,z+.05],[x+dx,y+r()*.217,z+.12]],
      .024+r()*.057,pick(.56))
  }
  return m
}

export function collie() {
  const m=new Mesh(),r=random(14214)
  const black='#181a2a', blue='#35354c', slate='#55556c', dark='#100f20'
  const milk='#fff5da', oat='#e5d5c1', grey='#b0abb2', chestnut='#aa6247'
  const egg=(p,d,c,t)=>m.egg(p,d,c,16,11,t)
  const fleck=(p,d,c)=>m.egg(p,d,c,10,7)
  const white=()=>r()>.54?milk:r()>.28?oat:grey
  const jet=()=>r()>.64?blue:r()>.27?black:r()>.4?dark:slate
  function tuft(p,delta,width,c,n) {
    const mid=plus(plus(p,delta,.46),n,.048)
    m.ribbon([p,mid,plus(plus(p,delta,.78),n,.031),plus(p,delta)],width,c,n,r(),true)
  }
  // A lithe working collie, low belly line rising towards the hips.
  egg([0,.61,-.017],[.221,.223,.62],black,-.047)
  egg([0,.618,-.41],[.225,.217,.272],black)
  egg([0,.657,.357],[.239,.287,.268],oat)
  egg([0,.831,.447],[.245,.323,.25],milk,.36)
  for(const s of [-1,1]){
    for(let j=0;j<2;j++) {
      m.part=3+(s===1?1:0)+2*j
      const x=.144*s,z=j?-.419:.394
      egg([x,.519,z],[.125,j?.239:.22,j?.166:.105],j?black:milk,j?.29:-.1)
      m.tube([[x,.59,z],[x,.371,z+(j?.06:-.049)],[x,.201,z+(j?-.124:-.027)],[x,.088,z-.021]],
        [.091,.078,.05,.044],(n,i)=>j&&i<2?blue:oat)
      fleck([x,.062,z+.023],[.075,.062,.126],milk)
      for(let k=0;k<9;k++)tuft([x+s*.058,.54+r()*.14,z-r()*.095],[s*.024,-.224,-r()*.14],.062,j?jet():white(),[s,0,-.23])
    }
    m.part=0
    for(let k=0;k<93;k++) {
      const z=.266-r()*.824, a=r()*2.5
      const x=.221*sin(a),y=.601+.226*cos(a)
      tuft([s*x,y,z],[s*.049,-.069-.147*r(),-.091-r()*.114],.04+r()*.052,jet(),[s*sin(a),cos(a),-.14])
    }
    for(let k=0;k<47;k++) {
      const a=r()*Math.PI, y=.765+r()*.23
      const n=[s*sin(a),0,cos(a)]
      tuft([.219*n[0],y,.448+.212*n[2]],scale([.079*n[0],-.203,.092*n[2]-.055],.68+r()*.772),
        .051+r()*.055,white(),n)
    }
  }
  m.part=2
  const tail=[[0,.69,-.518],[0,.73,-.719],[0,.702,-.939],[0,.618,-1.121],[0,.592,-1.26],[0,.667,-1.382]]
  m.tube(tail,[.081,.1,.096,.085,.067,.005],(n,i)=>i>=4?milk:black)
  for(let k=0;k<81;k++){
    const t=r()*4.5,i=Math.floor(t)
    const a=TAU*r(), n=[cos(a),sin(a),0]
    const p=plus(plus(tail[i],minus(tail[i+1],tail[i]),t-i),n,.06)
    tuft(p,[.039*n[0],-.072+.081*n[1],-.16-r()*.139],.053+r()*.052,t>2.72?white():jet(),n)
  }
  m.part=1
  // Scarlet neckerchief wraps all the way round with a gold-edged point.
  const neck=[]
  for(let i=0;i<=24;i++) {
    const a=i/24*TAU
    neck.push([.238*sin(a),.901-.061*cos(a),.459+.234*cos(a)])
  }
  m.tube(neck,neck.map(()=>.049),'#e3443e')
  m.ribbon([[0,.99,.201],[0,.933,.152],[.01,.876,.087],[.03,.85,.031]],.253,'#ed503a',[0,.54,-1],.33)
  fleck([-.225,.91,.334],[.066,.061,.073],'#b2263a')
  fleck([0,.8,.719],[.048,.054,.021],ochre)
  egg([0,1.034,.606],[.245,.226,.251],black)
  egg([0,.982,.825],[.145,.118,.239],milk,.105)
  egg([0,.925,.849],[.137,.058,.174],dark,.086)
  fleck([0,.9,.956],[.071,.048,.096],rose)
  egg([0,1.034,1.02],[.094,.066,.067],dark)
  fleck([.02,1.07,1.064],[.045,.009,.009],slate)
  egg([0,1.146,.657],[.073,.119,.21],milk,-.311)
  for(const s of [-1,1]){
    const x=s*.174
    const path=[[x*.718,1.128,.555],[x,1.244,.529],[x*1.24,1.375,.479],[x*1.33,1.438,.573],[x*1.382,1.36,.643]]
    m.tube(path,[.102,.108,.066,.047,.006],(n,i)=>n[2]>.75&&i===2?chestnut:black)
    fleck([x*.822,1.095,.785],[.057,.054,.037],chestnut)
    fleck([x*.817,1.097,.806],[.049,.042,.039],dark)
    fleck([x*.78,1.115,.84],[.014,.013,.007],milk)
    for(let k=0;k<18;k++){
      const a=r()*Math.PI
      tuft([s*.226*sin(a),1.047,.618+.211*cos(a)],[s*.047,-.091-r()*.094,-.067],
        .061,k%4?jet():white(),[s*sin(a),0,cos(a)])
    }
  }
  return m
}
