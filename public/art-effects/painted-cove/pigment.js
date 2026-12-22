// Three sittings: a dragged ground, patches of local colour and a few
// strokes left sitting proud. Each sample carries a complete 3-D ellipsoid:
// centre / opacity, first radius / brush, normal / width, colour / thickness.
const {min,max,abs,sqrt,cos,sin,floor}=Math
const clamp=x=>min(1,max(0,x))
const lerp=(a,b,t)=>a+t*(b-a)
const palettes=[
  [0x864332,0x653b30,0xb37437,0xd0974e,0x354634,0x55583d,0x7b5961,0xe2b574],
  [0x664454,0x876474,0x515273,0x52516a,0xc2887b,0xd99b83,0xdcb092,0xd6b7a2],
  [0x4b293d,0x552937,0x61425b,0x67607e,0x944044,0xb45b4c,0xd1896b,0xe3a781],
  [0x181422,0x302839,0x26334c,0x502b30,0x682e32,0x694441,0x977466,0x957564],
  [0x111a39,0x252844,0x223869,0x2e4171,0x572438,0x753442,0x557997,0x8d827d],
  [0x122439,0x212742,0x315562,0x296366,0x462233,0x733949,0x648888,0x887b71],
  [0x39334f,0x534257,0x46435b,0x59425a,0x624458,0x735b5b,0x937673,0x7c7584],
  [0x292838,0x302734,0x45343a,0x40513d,0x4b5940,0x766742,0x867f52,0xb29260]
]

export function pigment(v,idx,outcrops) {
  let seed=71443
  const rnd=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  const jitter=()=>rnd()-.5
  const streams=[new Float32Array(16*80000),new Float32Array(16*108000),new Float32Array(16*79000)]
  const used=[0,0,0]
  function load(layer,kind,x,y,z,opacity,tx,ty,tz,nx,ny,nz,length,width,thickness,r,g,b,knife=false){
    const s=streams[layer],o=used[layer]
    if(o>=s.length)throw Error('Overfull brush')
    // Gram-Schmidt fixes the grain to the local tangent, even as the eye
    // moves above, below or around the stone.
    const dp=nx*tx+ny*ty+nz*tz
    tx-=dp*nx;ty-=dp*ny;tz-=dp*nz
    const scale=length/sqrt(tx*tx+ty*ty+tz*tz+.0000001)
    s[o]=x;s[o+1]=y;s[o+2]=z;s[o+3]=opacity
    s[o+4]=tx*scale;s[o+5]=ty*scale;s[o+6]=tz*scale
    s[o+7]=64*kind+(knife?56+floor(rnd()*8):
      [0,16,48][layer]+floor(rnd()*(layer===1?32:layer===0?16:8)))
    s[o+8]=nx;s[o+9]=ny;s[o+10]=nz;s[o+11]=width
    s[o+12]=r;s[o+13]=g;s[o+14]=b;s[o+15]=thickness
    used[layer]+=16
  }
  // Stratify by area, not vertex count. Small formations get smaller marks;
  // far land and the outer hills mass together under a much broader knife.
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*14,b=idx[i+1]*14,c=idx[i+2]*14
    const X=v[a],Y=v[a+1],Z=v[a+2],mat=v[a+9]
    if(max(Y,v[b+1],v[c+1])<-.1)continue
    const bank=mat===1,stone=mat===2,cape=mat===3,pine=mat===4
    const leaf=pine&&v[a+13]===1
    const inCove=abs(X)<22 && Z>3 && Z<35
    const site=max(abs(X),abs(Z-10))
    if(bank&&site>82)continue
    const xx=v[b]-X,xy=v[b+1]-Y,xz=v[b+2]-Z
    const yx=v[c]-X,yy=v[c+1]-Y,yz=v[c+2]-Z
    const f=xy*yz-xz*yy,g=xz*yx-xx*yz,h=xx*yy-xy*yx
    const area=.5*sqrt(f*f+g*g+h*h)
    const rock=stone?v[a+13]+1:0
    const palette=palettes[stone?rock:cape?6:pine?7:0]
    const radius=bank?.67+.044*max(0,site-16)+.08*max(0,site-40):
      stone?(.118+.255*v[a+12])*(inCove?1:1.6):cape?7.2:
      leaf?.46+.12*v[a+12]:.34
    const density=(cape?4.3:leaf?4.1:pine?6.4:stone?8.3:7.2)/(radius*radius)
    const count=min(50,floor(density*area+rnd()))
    for(let j=0;j<count;j++){
      let u=rnd(),w=rnd()
      if(u+w>1){u=1-u;w=1-w}
      const x=X+xx*u+yx*w,y=Y+xy*u+yy*w,z=Z+xz*u+yz*w
      if(y<-.096)continue
      const interp=k=>v[a+k]*(1-u-w)+v[b+k]*u+v[c+k]*w
      let nx=interp(3),ny=interp(4),nz=interp(5)
      const dn=1/sqrt(nx*nx+ny*ny+nz*nz+.0000001)
      nx*=dn;ny*=dn;nz*=dn
      const choice=rnd()
      const layer=choice<.34?0:choice<.8?1:2
      const grouping=sin(2.82*x+1.73*z-2*y)*cos(.85*x-1.42*z+4.5*y)
      const swirl=sin(2.17*x+4.38*y+1.33*z)+.58*sin(7.35*y-1.41*x)
      const spin=jitter()*(layer===2?1.72:.81)
      let tx=1,ty=0,tz=0
      if(stone){
        const diagonal=rock>=4?.48:.02
        const slant=diagonal+.44*swirl+spin
        // Winding arc around the strata, opening into flat facets on top.
        tx=-nz+.16*ny
        ty=-nz*slant-.24*nx
        tz=nx+slant*ny+.25
        if(ny>.77||layer===2&&grouping>.28){tx=1;ty=slant;tz=.3*swirl+spin}
      }else if(bank){
        const dir=.19+.46*sin(.57*x+.9*z)+.39*cos(.97*x-.64*z)+spin
        tx=cos(dir);tz=sin(dir)
        ty=.36*(nx*tx+nz*tz)/min(-.23,-ny)
        if(ny<.72&&layer!==0){tx=-nz;tz=nx;ty=.14*spin+.19*swirl}
      }else if(cape){
        ty=.087*sin(x*.08)+spin*.13;tz=.085*sin(z*.17)
      }else if(leaf){
        tx=cos(grouping);ty=.33*swirl+spin;tz=sin(grouping)+spin
      }else{tx=spin*.24;ty=1;tz=.08}

      const length=radius*(layer===0?1.38:layer===1?.93:.74)*(.6+.75*rnd())
      let width=length*(layer===0?.37+.21*rnd():layer===1?.225+.22*rnd():.105+.16*rnd())
      if(pine&&!leaf)width*=.6
      if(cape)width*=.69
      const thickness=width*(bank?.40:cape?.56:pine?.54:layer===0?.41:.73)
      const accent=layer===2&&rnd()>.24
      const amount=(accent?.69:layer===0?.19:.39)*(.72+.55*rnd())
      const lit=clamp(.38+.36*ny+.34*nz-.17*nx)
      const warm=sin(x*1.87-z*.92+y*4.7)+.57*grouping
      const tone=clamp(.19+.46*lit+.165*warm+.16*grouping+jitter()*(accent?.85:.58))
      const pick=palette[min(7,floor(8*tone))]
      const value=(.062*grouping+.025*swirl+jitter()*(layer===0?.094:.149))*(cape?.41:1)
      let r=lerp(interp(6),(pick>>16)/255,amount)+value
      let green=lerp(interp(7),(pick>>8&255)/255,amount)+value*.87
      let blue=lerp(interp(8),(pick&255)/255,amount)+value*.89
      if(bank){
        r+=.017*lit;green+=.021*lit;blue+=.021*lit
        if(x<-5&&z>23&&z<33){r-=.061;green-=.06;blue+=.015}
      }else if(stone){
        const reflected=.024*(1-clamp(y*4))+.042*lit
        const cool=rock<=2?.037:0
        r+=reflected-cool;green+=reflected-.38*cool;blue+=reflected+.009
        if(rock===1){r-=.038;green-=.031;blue-=.041}
        if(rock===3){r-=.041;green-=.039;blue-=.047}
        if(rock>=4){r-=.039;green-=.008;blue-=.002}
      }else if(cape){
        r-=.038;green-=.04;blue-=.019
      }
      const opacity=(layer===0?.72:layer===1?.91:.9)*(.70+.39*rnd())*(cape?.59:1)
      const shift=thickness*(.23*jitter()+(accent?.19:0))
      load(layer,mat,x+nx*shift,y+ny*shift,z+nz*shift,opacity,tx,ty,tz,nx,ny,nz,length,width,thickness,r,green,blue)
    }
  }
  // Take a second pass over a few motifs. A single pull of the knife is
  // *several* interrupted impressions with related hues and directions.
  // Walk the actual triangles before insetting them: strokes never jump
  // from a crown to an unrelated piece of background.
  function sample(start,cols,rows,u,vv){
    const U=clamp(u)*cols,V=clamp(vv)*rows
    const i=min(cols-1,floor(U)),j=min(rows-1,floor(V))
    const f=U-i,g=V-j
    const a=(start+j*(cols+1)+i)*14
    const b=a+(f>g?1:cols+1)*14,c=a+(cols+2)*14
    const at=k=>v[a+k]*(1-max(f,g))+v[b+k]*abs(f-g)+v[c+k]*min(f,g)
    return [at(0),at(1),at(2),at(3),at(4),at(5)]
  }
  function pull(mat,point,n,w,pig,loadAmount){
    for(let i=0;i<n;i++){
      const t=2*(i+.5+.15*jitter())/n-1
      const a=point(t-.8/n),b=point(t+.8/n)
      const [x,y,z,X,Y,Z]=point(t)
      if(y<.012)continue
      const norm=1/Math.hypot(X,Y,Z),nx=X*norm,ny=Y*norm,nz=Z*norm
      const A=b[0]-a[0],B=b[1]-a[1],C=b[2]-a[2]
      const l=Math.hypot(A,B,C)
      if(l<.006||l>1.12)continue
      const width=w*(1-.62*t*t)*(.67+.68*rnd())
      const length=min(6.4*w,(.66+.45*rnd())*l+.43*w)
      const lift=width*(.27+.16*rnd())
      const light=(rnd()-.54)*.081
      load(2,mat,x+nx*lift,y+ny*lift,z+nz*lift,loadAmount*(.68+.39*rnd()),
        A,B,C,nx,ny,nz,length,width,width*.68,(pig>>16)/255+light,
        (pig>>8&255)/255+light,(pig&255)/255+light,true)
    }
  }
  const tints=[
    [0x493044,0x78647a,0xb99283,0x554767,0xd6b495],
    [0x542636,0x80373e,0xbb6452,0x69516a,0xe69972],
    [0x18141f,0x392739,0x6e4f42,0x342f45,0xa07e66],
    [0x101939,0x243764,0x532336,0x30527e,0x8198ab],
    [0x152339,0x293b57,0x543043,0x33616c,0x7b9190]
  ]
  for(const {start,sides,rows,w,h,p,x,z,bank} of outcrops){
    const at=(u,v)=>sample(start,sides,rows,u-floor(u),v)
    const near=abs(x)<21&&z>9&&z<32
    const cobalt=x>1&&z<21&&p>=3
    const scale=.34+.66*min(1.55,sqrt(w*h))
    const col=tints[p]
    for(let j=0;j<(bank?2:near?9:4);j++){
      const U=j<3?.68+.049*j:rnd()
      const V=j<3?.39+.119*j:.31+.48*rnd()
      const width=(j<3?.117:.071)+.058*rnd()
      const tilt=cobalt&&j<3?.166:.205*jitter()
      const curl=(j<3?.058:.008)+.12*rnd()
      const kick=.023+.048*rnd()
      const tint=floor(rnd()*4)
      for(let k=0;k<(j<3?3:2);k++){
        const v=V+.049*k
        const len=width*(1-.12*k+.16*jitter())
        const dip=.034*jitter()
        const track=t=>at(U+t*len+dip,v+tilt*t+curl*(1-t*t)-kick*sin(5*t+2.4*U))
        const pigment=col[k===2&&rnd()>.46?4:(j<3?j+k:tint+k)%4]
        const emphasis=(p<=1?.56:p===2?.67:.9)*(j===0||j===2?1:.78)
        pull(2,track,5,(k===0?.093:k===1?.059:.028)*scale,pigment,emphasis)
      }
    }
  }
  const sand=(x,z)=>sample(0,268,268,.5+x/(268*.42),.5+(z-12)/(268*.42))
  // Warm/cool counter-strokes break across the prevailing wash on the
  // slopes. A darker sibling sets the pale one forward.
  const earth=[
    [0x3c3a28,0x686235,0x968343],[0x633537,0x924033,0xce7550],
    [0x252944,0x45536e,0x818693],[0x693822,0xba6b28,0xe3a74b],
    [0x392a32,0x553832,0xa67658],[0x333b29,0x354736,0x75773d]
  ]
  const patches=[
    [-2.54,9.41,1.08,-.34,0],[-4.41,10.25,.85,.19,4],[-5.51,9.76,.88,-.23,1],
    [-3.47,8.9,.91,.48,3],[-1.28,9.1,.66,.14,5],[.56,9.33,.55,.62,3],
    [2.94,10.5,.69,.56,4],[3.92,10.54,.72,.53,2],[4.88,11.86,1.16,.4,5],
    [5.06,11.4,.82,.62,1],[-4.27,11.37,1.,-.22,0],[3.16,8.54,.86,.54,5],
    [-4.21,15.5,1.16,-.29,2],[-5.84,15.29,.74,.1,3],[5.57,14.97,1,.49,0]
  ]
  for(let i=0;i<960;i++){
    const x=jitter()*73,z=jitter()*59+6
    if(sand(x,z)[1]<.15)continue
    patches.push([x,z,.24+.72*rnd(),.47*sin(.81*x+z)+jitter(),floor(rnd()*6)])
  }
  for(const [X,Z,size,slope,k] of patches){
    const bend=jitter()*.52
    for(let j=0;j<4;j++){
      const l=size*(.43+.61*rnd())
      const x=X+.54*jitter(),z=Z+.097*(j-1)+jitter()*.18
      const lean=slope+jitter()*.41
      const path=t=>sand(x+l*t,z+l*(lean*t+bend*(1-t*t)+.063*sin(5.*t)))
      pull(1,path,3,.078+.12*rnd(),earth[k][j===3?2:j%2],j===3?.59:.71)
    }
  }
  // Pick up the wet pigment where the tide actually cuts the triangles.
  // Re-lay it sideways in the neighbouring water; some patches stay cool
  // and dark, only a few load up with cream. Waves carry these last dabs.
  const spume=[0x6b6070,0x766777,0x87827f,0xb48e76,0xe3b68b,0xf8e7c8]
  for(let i=0;i<idx.length;i+=3){
    const a=idx[i]*14,b=idx[i+1]*14,c=idx[i+2]*14
    if(v[a+9]>2||abs(v[a])>40||abs(v[a+2]-20)>22||
       min(v[a+1],v[b+1],v[c+1])>=0||max(v[a+1],v[b+1],v[c+1])<0)continue
    const segment=[]
    for(const [u,w] of [[a,b],[b,c],[c,a]]){
      if((v[u+1]<0)===(v[w+1]<0))continue
      const t=v[u+1]/(v[u+1]-v[w+1])
      segment.push(lerp(v[u],v[w],t),lerp(v[u+2],v[w+2],t))
    }
    const [x,z,X,Z]=segment
    const dx=X-x,dz=Z-z
    const len=Math.hypot(dx,dz)
    const r=Math.hypot(v[a+3],v[a+5])||1,nx=v[a+3]/r,nz=v[a+5]/r
    const area=sin(x*2.2-z*1.9)+.48*cos(z*4+x)
    const n=floor(6.6*len+rnd())
    for(let k=0;k<n;k++){
      const t=rnd(),d=.152*rnd()-.018
      const hue=min(5,floor(2.55+1.26*area+2.04*jitter()))
      const col=spume[max(0,hue)]
      const warm=clamp(.49+.28*area+.42*jitter())
      const tint=(f,w)=>lerp(v[a+f],w/255,warm)+.089*(1-warm)
      const span=.114+.243*rnd()
      load(2,5,x+t*dx+d*nx,0,z+t*dz+d*nz,.32+.27*rnd(),
           dx/len+.27*jitter(),0,dz/len+.4*jitter(),0,1,0,span,
           span*(.15+.36*rnd()),.023,tint(6,col>>16),tint(7,col>>8&255),tint(8,col&255))
    }
  }
  // A few scumbles spill out from the chips into the folds of the bank.
  // Avoid a distinct hard oval at the base of each embedded stone.
  for(const {x,z,p,w,bank} of outcrops)if(bank){
    const slope=.37*cos(x*2+z)
    for(let i=0;i<8;i++){
      const X=x+w*jitter()*2.42,Z=z+w*(.9*jitter()-.18)
      const l=(.18+.38*rnd())*w,bend=slope+.41*jitter()
      const track=t=>sand(X+t*l,Z+l*(bend*t+.173*cos(3*t)))
      pull(1,track,3,.121+.19*rnd(),tints[p][i%4],.39+.18*rnd())
    }
  }
  // Dry paint caught in the grass of the foreground. Use short broken
  // groups to interrupt the longer strokes, not a row of individual hairs.
  const dry=[0xe6b573,0x796039,0x613e29,0xb47738,0xa5754d,0x444939]
  for(let i=0;i<182;i++){
    const x=13*jitter(),z=6.31+5.12*rnd(),dir=.38+.57*sin(.67*x-z*.91)
    for(let j=0;j<3;j++){
      const X=x+.54*jitter(),Z=z+.41*jitter()
      const l=.116+.243*rnd(),turn=dir+.72*jitter()
      const track=t=>sand(X+l*t,Z+l*(t*turn+.34*sin(t*3)))
      pull(1,track,2,.039+.038*rnd(),dry[(i+j)%6],.58+.23*rnd())
    }
  }
  // The guide is an opaque, inset block-in. Paint, not the block-in,
  // should break the contour. Do not shrink trunk widths or the sea floor.
  for(let i=0;i<v.length;i+=14){
    const mat=v[i+9]
    if(mat===1)v[i+1]-=.052*clamp(v[i+1]*2)
    else if(mat===3)v[i+1]-=.69
    else if(mat===2||v[i+13]===1){
      const inset=mat===2?.055*v[i+12]:.104*v[i+12]
      v[i]-=v[i+3]*inset
      v[i+1]-=v[i+4]*inset
      v[i+2]-=v[i+5]*inset
    }
  }
  const marks=new Float32Array(used[0]+used[1]+used[2])
  let offset=0
  for(let i=0;i<3;i++){
    marks.set(streams[i].subarray(0,used[i]),offset)
    offset+=used[i]
  }
  return marks
}
