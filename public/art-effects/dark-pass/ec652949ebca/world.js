import {Mesh,PI,TAU,abs,clamp,cos,cross,floor,front,lerp,max,min,minus,mix,norm,plus,rng,sat,side,sin,smooth,tint,up} from './base.js'
import {across,at,bridge,bridges,clearance,end,finish,road,start} from './route.js'

const rock=3, bark=11, stone=2, cornice=14, deck=1
const pigments=[0x514341,0x493e3b,0x504444,0x434045,0x514746,0x43393b]

// Broken rings with persistent seams up their flanks. Wide groins at the
// base, a steeper fracture near the head and an off-centre broken cap.
function tooth(m,r,x,y,z,w,h,d,lean=0,rich=1,n=10,stages=6,ink=0x534848){
  const seams=[]
  for(let i=0;i<n;i++){
    const a=TAU*(i+r()*.43)/n
    seams.push([cos(a)*(.74+r()*.47),sin(a)*(.72+r()*.46),r()*.26-.12,r()*.36+.83])
  }
  let prev
  const cap=.235+r()*.47
  const shift=(r()-.5)*d*.34
  for(let k=0;k<=stages;k++){
    const ring=[], f=k===0?0:.37+.63*(k-1)/(stages-1)
    const taper=lerp(1,cap,Math.pow(f,2.22))+(k%2===1?.031:-.043)
    for(let i=0;i<=n;i++){
      if(i===n){ ring.push([...ring[0]]);ring[i][3]=1;break }
      const [a,b,j]=seams[i]
      const v=f+(k===0?0:(k===stages?.26:.78)*(j*.54+(r()-.55)*.084))
      const s=taper*(.82+r()*.33)
      const low=k===0&&h>11?max(0,y-h+90):0
      ring.push([x+w*(a*s+lean*(v-1))+w*.019*(r()-.5),y+h*(v-1)-low,z+d*b*s+shift*(v-1),i/n,v,sat((v-.35)*1.65)*rich])
    }
    if(prev){
      for(let i=0;i<n;i++){
        const col=tint(ink,(.87+.16*r())*seams[i][3])
        // around XZ with increasing azimuth; upper edge first for outward normals
        const a=prev[i],b=ring[i],c=ring[i+1],d=prev[i+1]
        const n=norm(cross(minus(b,d),minus(c,a)))
        m.quad(a,b,c,d,col,rock,n)
      }
    }
    prev=ring
  }
  for(let i=0;i<n;i++)m.tri(prev[i],[x,y+.026*h,z,i/n,1,rich],prev[i+1],ink,rock,up)
}
function massif(m,r,x,y,z,w,h,d,lean=0,rich=1,parts=6,col=0x534749){
  tooth(m,r,x,y,z,w,h,d,lean,rich,15,8,col)
  for(let i=0;i<parts;i++){
    const a=TAU*(i+r()*.57)/parts
    const f=r()**1.65*.56+.04
    const s=.29+r()*.33
    tooth(m,r,x+w*(cos(a)*.71-f*lean),y-h*f,z+d*sin(a)*.72,w*s,h*(1-f),d*s,lean/s*(1-f)+r()*.46-.22,rich*.89,8,6,col)
  }
  m.batch()
}

// Several nested distant silhouettes, not a skybox: new profiles emerge
// behind the spires as the car climbs through the pass.
function backdrop(m,r){
  for(let k=0;k<3;k++){
    let prev
    const n=1792
    const pts=Array.from({length:n},()=>r()-.5)
    for(let j=0;j<=n;j++){
      const a=(j/n-.5)*TAU
      let h=.067+.038*sin(9*a+k*2)+.016*cos(27*a-4*k)
      for(let l=1;l<=64;l*=2){
        let i=floor(j/l)*l
        h+=lerp(pts[i%n],pts[(i+l)%n],(j-i)/l)*.013*Math.pow(l,.54)
      }
      const window=smooth(-1,-.4,a)*(1-smooth(.12,.55,a))
      h=(h+.044*k-.082)*(1-.59*window)-.052*window
      const d=1450+k*860+170*cos(7*a+2*k)
      const p=[d*sin(a),d*h,d*cos(a),a,h,k], q=[p[0],-900,p[2],a,-1,k]
      if(prev)m.quad(prev[0],prev[1],q,p,tint([0x585155,0x706c6b,0x7c7775][k],.98+r()*.06),10)
      prev=[p,q]
      if(j%128===0)m.batch()
    }
  }
  // The sun is to the left of the high leaning shards. Leave a long
  // wedge of untouched sky just above the bonnet.
  const peaks=[
    [569,612,1455,142,852,178,1.31,1.76,10],[655,473,1240,146,694,133,1.81,1.72,9],
    [727,403,1160,152,634,171,1.68,1.62,8],[736,335,1210,221,540,260,.27,.98],
    [507,314,1182,123,576,146,.74,1.29],[440,241,1086,81,450,91,.38,1.3],
    [314,209,1083,45,335,121,.41,1.15],[294,178,1026,24,289,55,.62,1.12],
    [135,142,1070,82,398,130,.52,1.02],[61,80,1215,114,406,119,.62,.78],
    [555,276,672,163,459,197,-.1,1.14],[679,294,358,281,475,243,-.2,1.4],
    [483,165,56,151,360,132,.5,1.1],[618,293,-225,171,542,152,.5,1.35],
    [494,321,-449,158,548,178,.58,1.32],[550,410,-664,182,579,179,.54,1.5],
    [116,195,-695,108,360,150,-.45,1.2],[159,260,-770,107,411,134,.24,1.5],
    [210,202,-735,95,342,110,.58,1.34],[-325,244,-837,183,465,224,-.25,1.36],
    [-539,356,-650,182,553,178,-.69,1.44],[-462,312,-494,145,520,182,.15,1.31],
    [-425,185,-222,115,423,182,.4,1.22],[-569,271,136,189,456,151,.59,1.26],
    [-532,324,311,182,565,175,-.28,1.3],[-600,256,520,161,531,130,-.41,1.54],
    [-673,113,622,186,453,185,.29,.92],[-601,-54,890,114,326,201,-.38,.85],
    [-300,-89,1023,84,288,77,.33,.8],
    // Narrow western gap and a sheer south face, seen from the first descent.
    [-51,30,-115,20,92,35,-.22,.95],[-68,59,-135,20,114,21,-.36,.96],
    [-107,34,-188,31,129,27,.21,.84],[-35,16,-148,12,72,19,-.32,.88],
    [62,35,-85,15,105,28,.26,.9],[83,39,-95,23,115,35,.15,.89],
    [118,61,-144,34,133,44,.51,1.14],[26,14,-201,13,114,24,.09,1.22],
    [35,21,-240,19,115,23,.01,1.21],[-22,26,-267,32,152,57,-.18,.89],
    [279,122,-210,123,228,70,.43,1.01],[-156,87,45,36,200,71,-.31,.82],
    // Middleground talus, high col, and the cathedral of granite at the top.
    [95,41,256,32,115,54,.29,.88],[67,37,289,19,115,26,-.15,1.03],
    [62,59,313,12,86,24,.21,1.04],[52,33,292,12,80,23,.6,.92],
    [114,56,338,29,161,42,.31,1.02],[206,49,280,47,155,43,.22,.78],
    [408,196,486,79,298,121,.54,1.22],[395,156,674,40,223,63,.22,1.01],
    [27,61,709,29,164,51,-.03,.88],[-157,-61,637,94,195,68,.13,.93],
    [162,135,817,37,227,40,.35,1.03],[228,96,834,24,163,27,.11,.95],
    [362,180,916,23,227,34,-.43,1.2],[384,247,935,24,310,67,.11,1.38],
    [282,126,966,13,188,27,-.08,1.12]
  ]
  for(let p of peaks)massif(m,r,...p)
  // Oblique finger-like splinters of slate still catching the last light.
  for(const [x,y,z,w,tilt] of [[451,551,1248,81,1.43],[563,461,1158,87,1.9],[595,378,1062,76,2.04],
    [131,223,-622,53,.72],[-346,266,-633,65,.54],[-318,231,-617,48,1.01],
    [391,240,907,42,.86],[599,348,363,91,.94]]){
    for(let j=0;j<9;j++){
      let f=j/9
      const dx=w*(f-.5)*.87
      tooth(m,r,x+dx,y-(1-f)*w*1.38-r()*w*.29,z+(r()-.5)*w*.29,w*(.143+r()*.18),w*(5.15+f),w*.27,tilt*3.84,1.72,8,8,0x71605a)
    }
    m.batch()
  }
}

function way(m,r){
  const cuts=new Set([start,end,...bridges.flat()])
  for(let s=start+1;s<end;s+=1.55)cuts.add(s)
  let last
  for(const s of [...cuts].sort((a,b)=>a-b)){
    const b=road(s)
    if(last){
      const a=last, mid=(s+a.s)/2, arch=bridge(mid)
      if(arch){
        const span=arch[1]-arch[0], bays=Math.max(1,Math.round(span/32))
        for(let j=0;j<=bays;j++){
          const u=arch[0]+j*span/bays
          if(u>=a.s&&u<b.s){
            const w=road(u).w+.415
            const quad=(k,v,x,y)=>[...across(road(u+k),v*w,y),u+k+x,y,0]
            for(const side of [-1,1]){
              m.quad(quad(-1.4,side,0,-10),quad(1.4,side,0,-10),quad(1.4,side,0,-65),quad(-1.4,side,0,-65),0x473832,stone)
              m.quad(quad(1.4*side,-1,-w,-10),quad(1.4*side,1,w,-10),quad(1.4*side,1,w,-65),quad(1.4*side,-1,-w,-65),0x3e3430,stone)
            }
          }
        }
      }
      const point=(q,k,dy=0,...uv)=>[...across(q,q.w*k,dy),k,q.s,...uv]
      const sep=.032
      // The crown and both weathered margins are shaded in road coordinates.
      m.quad(point(a,-1),point(b,-1),point(b,1),point(a,1),0xb39975,deck,up)
      for(let sign of [-1,1]){
        const first=arch&&arch[0]<0, cap=first?.56:arch?.44:.33
        const tall=arch?(first?.82:.68):.225
        const row=(q,x,y,v)=>[...across(q,sign*(q.w+x),y),q.s,v,sign]
        const back=(q,x,y,v)=>row(q,x,y,v)
        const inside=q=>row(q,-.018,tall,tall)
        const out=q=>row(q,cap,tall,cap)
        const c=q=>row(q,-.018,-sep,-sep)
        const col=sign<0?0x68503b:0x725944
        m.quad(c(a),c(b),inside(b),inside(a),col,stone,b.r.map(x=>-sign*x))
        m.quad(inside(a),inside(b),out(b),out(a),first?0xcbaa7b:arch?0xb69772:0x947759,cornice,up)
        // Stone over a real open arch; repeated bays on the longer viaducts.
        function under(q){
          if(!arch)return -.65
          const len=arch[1]-arch[0],count=Math.max(1,Math.round(len/32)),bay=len/count
          const u=(q.s-arch[0])/bay
          return -1.22-bay*(.022+.61*(1-Math.sqrt(max(0,1-((u%1)*2-1)**2*1.09))))
        }
        const low=q=>row(q,cap,under(q),under(q))
        m.quad(out(a),out(b),low(b),low(a),0x5e4838,stone,b.r.map(x=>sign*x))
        if(arch){
          if(sign>0)m.quad(low(a),low(b),back(b,-2*b.w-cap,under(b),0),back(a,-2*a.w-cap,under(a),0),0x342b2a,stone,[0,-1,0])
          for(const q of [a,b])if(arch.includes(q.s)){
            m.quad(c(q),inside(q),out(q),low(q),0x554234,stone)
          }
        }else{
          const slope=(q,j)=>{
            let t=q.s, rough=sin(t*1.6+sign)*.11+cos(t*.43)*.17
            const x=[0,1.55+.9*sin(.19*t+sign)+rough,4.5+2*sin(t*.11)+rough,10+3*cos(t*.05+sign),18][j]
            let y=[-.28,-.49+rough,-1.7+rough*3,-9+sin(t*.15)*3+rough*4,-65][j]
            if(t>17&&t<37&&sign<0)y-=min(1,j*.48)*(2.1+smooth(18,25,t)*9)
            return [...across(q,sign*(q.w+cap*.84+x),y),t/23,j*.21,.32]
          }
          for(let j=0;j<4;j++){
            let p=slope(a,j), q=slope(b,j), v=slope(b,j+1), w=slope(a,j+1)
            const n=norm(cross(minus(q,w),minus(v,p))).map(x=>x*sign)
            m.quad(p,q,v,w,tint(j<2?0x423536:0x31292c,.92+.16*r()),rock,n)
            for(const edge of [a,b])if(bridge(edge.s-.001)||bridge(edge.s+.001)){
              const abutment=(l)=>[...edge.p,0,l*.2,.12]
              const toe=abutment(j+1);toe[1]-=65
              m.quad(slope(edge,j),slope(edge,j+1),toe,abutment(j),0x342c2b,rock)
            }
          }
        }
      }
    }
    if(last && floor(last.s/50)!==floor(s/50))m.batch()
    last=b
  }
  m.batch()
}

// Branches fork unevenly, then hook back under their own weight.
function tree(m,r,root,height,yaw,tilt=0,droop=.35,depth=4){
  const right=side(yaw), out=front(yaw)
  const project=(p,a,len,dz=0)=>plus(plus(plus(p,right,len*sin(a)),up,len*cos(a)),out,dz*len)
  function limb(p,a,len,rad,level,turn,dz){
    let thick=rad,prev
    const steps=level>=3?10:level===2?6:4
    for(let i=0;i<steps;i++){
      const t=(i+1)/steps, w=rad*(1-t*.98)
      a+=turn/steps+(r()-.48)*(.64-.067*level)+sin(a)*droop*.76/steps
      const q=project(p,a,len/steps*(.77+.46*r()),dz)
      const l=prev?.[0]??project(p,a-PI/2,thick),h=prev?.[1]??project(p,a+PI/2,thick)
      const f=project(q,a-PI/2,w),g=project(q,a+PI/2,w)
      prev=[f,g]
      const col=level<=1?0x302726:0x211c21
      m.quad(l,h,g,f,col,bark,out)
      if(level>=2)m.quad(plus(p,out,-thick*.85),plus(p,out,thick*.85),plus(q,out,w*.85),plus(q,out,-w*.85),0x292024,bark,right)
      if(level>=3)m.tri(l,f,mix(l,h,.21),0x624737,bark)
      if(level>0&&i>0&&i<steps-1&&r()<(level>=3?.86:.65)){
        const dir=(i%2?-1:1)*(r()>.84?-1:1)
        limb(q,a+dir*(.50+r()*.99),len*(.17+r()*.49)*(1-.52*t),min(.61*thick,rad*.47),level-1,(r()-.48)*1.63,(r()-.5)*.71)
      }
      thick=w;p=q
    }
  }
  limb(root,tilt,height,height*(tilt>.9?.019:.031),depth,(r()-.6)*.72,0)
}

function falls(m,r,x,y,z,width,height,yaw){
  const l=side(yaw), f=front(yaw)
  for(let j=0;j<24;j++){
    const x1=(r()-.5)*width, s=width*(.013+r()*.102), phase=r()
    let prev
    for(let i=0;i<=14;i++){
      const t=i/14
      const p=plus(plus([x,y-t*height,z],l,x1*(.7+t*1.83)+.22*sin(4*t+phase*1.4)),f,width*(1.24*Math.sqrt(t)+phase*.18))
      const a=[...p,phase,t,r()],b=[...plus(p,l,s*(1+.7*t)),phase+.14,t,r()]
      if(prev)m.quad(prev[0],prev[1],b,a,0xd8c198,12)
      prev=[a,b]
    }
  }
  m.batch()
}

// Grow three exposed trees on the rock shelves around the bridge.
function snags(m){
  const r=rng(348)
  tree(m,rng(536),[-13.04,-.54,27],6.2,.37,.16,.39,4)
  tree(m,rng(2807),[6.51,-2.15,12.17],5.8,-.64,-.44,.28,4)
  tree(m,rng(235),[1.59,-2.96,14],2.5,.17,-.34,.63,3)
  tooth(m,r,-13.04,-.36,27,2.7,39,2.45,-.02,.3,9,5,0x221e23)
  tooth(m,r,6.51,-1.94,12.17,1,32,1.24,-.02,.3,9,5,0x221e23)
  tooth(m,r,1.59,-2.78,14,1.37,36,1.41,-.02,.3,9,5,0x221e23)
  for(let i=0;i<48;i++){
    const k=i/48, p=[-.83+k*1.68,-1.94+.49*cos(k*3.9),10.4+sin(3*k)]
    const end=plus(plus(p,up,.036+r()*.146),[1,0,0],r()*.13)
    m.tri(p,plus(p,[1,0,0],.026+r()*.023),end,0x281f20,13)
    const toe=plus(p,up,-2.86)
    m.quad(p,plus(p,[1,0,0],.08),plus(toe,[1,0,0],.08),toe,0x231f21,bark)
  }
  m.batch(300)
}

function ledges(m,r){
  // The escarpment, birch and two skeletal trees that frame the bridge.
  massif(m,r,-28,12,40,8.2,58,10,-.02,.77,5,0x3e3738)
  massif(m,r,-26,10,36,6.5,53,9,-.2,.77,4,0x393135)
  massif(m,r,-28,-.1,50,12,51,11,-.28,.59,6,0x2b2426)
  massif(m,r,-15,-.4,26,4.3,39,6,-.21,.67,3,0x322928)
  tooth(m,r,-21.7,9.64,35.3,5.1,26,4.6,-.17,.69)
  falls(m,r,-20.42,8.75,31.5,1.03,24,2.04)
  snags(m)
  m.batch()
  tooth(m,r,6.4,-2.1,13,2.1,39,3,.06,.5,9,6,0x28232a)
  tooth(m,r,1.9,-2.95,14,1.19,29,1.3,.16,.63,9,6,0x302626)
  tooth(m,r,12.4,-2.56,16,3.4,27,2.96,.16,.68,9,6,0x241e21)
  tree(m,rng(731),[12.2,-2.68,16],11.7,0,-.24,.36,4)
  // Keep the two banks of the ravine distinct in the opening light.
  massif(m,r,10.1,-3.99,30,6.37,34,5.72,.09,.38,5,0x3e3432)
  m.batch()
  // Promontories on the journey. Screen the canyon only on one side at
  // a time, preserving the long view on the other.
  const ridges=[
    [35,62,1,10],[83,125,-1,9],[115,148,1,14],[199,223,-1,2.1],
    [227,260,1,11],[283,307,-1,7],[325,360,1,14],[393,430,1,12],
    [at(29),at(31),-1,16],[at(32),at(33)-5,1,18],[at(35),at(38),1,12],
    [at(39),at(41),-1,20],[at(42),at(44),1,12],[at(46),at(49),-1,16],
    [at(49),at(51),1,22],[at(52),at(55),-1,9],[at(54),at(56),1,14],
    [at(59)+5,at(61),1,25],[at(61),at(63),-1,13],[at(65)+4,at(67),-1,11],
    [at(68),at(71),1,14],[at(71),at(73),-1,19],[at(73),at(75),1,10],
    [at(78),at(80),-1,13],[at(80),at(83),1,17],[at(84),at(87),-1,13],
    [at(89),at(93),1,28],[at(90),at(92),-1,20],[at(96),at(97)-7,-1,19]
  ]
  for(const [a,b,sign,h] of ridges){
    for(let s=a;s<b;s+=4+r()*8){
      const q=road(s),place=(radius,height,k)=>{
        const [x,y,z]=across(q,sign*(q.w+1.32+radius*1.03),height)
        let w=min(radius,clearance(x,z)*.82)
        if(w<.45)return
        tooth(m,r,x,y,z,w,height+19,w,.26*(r()-.5),k,8,6,pigments[floor(r()*pigments.length)])
      }
      place(r()*7+5,(.38+r()*.72)*h,.68)
      place(r()*3+1.9,r()*.49*h,.82)
      place(r()+.7,r()*1.7,.73)
    }
    m.batch(720)
  }
  // Tree silhouettes are deliberately infrequent, in small conversations.
  for(let s=31;s<finish;s+=16+r()*33){
    if(bridge(s))continue
    const q=road(s), k=r()>.48?-1:1, h=2+r()*5
    tree(m,r,across(q,k*(q.w+1.1),-.79),h,q.yaw+(r()-.5)*1.18,k*r()*.4,.42,3)
    if(r()>.72)tree(m,r,across(road(s+1.7),k*(q.w+1.5),-.86),h*.56,q.yaw+.8,k*r()*.59,.56,3)
    m.batch(370)
  }
  for(let s=20;s<end;s+=1.75+r()*3.2){
    if(bridge(s))continue
    const q=road(s), k=r()>.5?1:-1, t=across(q,k*(q.w+.69),-.36)
    if(r()<.32)tooth(m,r,t[0],t[1]+r()*.68+.38,t[2],.5,1.6,.56,0,.52,5,2)
    for(let i=0;i<9;i++){
      const a=plus(t,front(q.yaw),r()*.85), b=plus(a,q.r,r()*.23+k*.08)
      m.tri(a,plus(a,front(q.yaw),.042+r()*.13),plus(b,up,.28+r()*.47),r()<.85?0x2c2221:0x8e6f4a,13)
    }
    if(m.count-m.start>1200)m.batch(120)
  }
  m.batch(120)
  // Low stone plinths at the summit and twin wind-bent trees.
  for(const k of [-1,1]){
    let q=road(finish),t=across(q,(q.w+1)*k,-.42)
    tooth(m,r,t[0],t[1]+1,t[2],1,4,1,0,1,9,4)
    tree(m,r,across(road(finish+5),6*k,-.43),k<0?7.1:4.8,q.yaw,k*.32,.3,4)
    m.batch()
  }
}

export function landscape(){
  const m=new Mesh()
  way(m,rng(31))
  ledges(m,rng(3557))
  backdrop(m,rng(712))
  return m
}
