import {Mesh,front,address,cos,sin,min,max,smooth,clamp,hypot,abs,rgb,tint,random,floor} from './tools.js';
import {path,length} from './walk.js';
import {masonry} from './pigment.js';

// A few composed blocks define the view from the first roof. Elsewhere the
// city grows in distinct neighbourhoods around the same continuous promenade.
const landmarks=[
  // centre X,Z, frontage, depth, height, facade, roof type
  [-26.8,-7,12,11.5,52.6,9,2],[-21.9,13,10,14,46,7,1],[-32,25,13,14,40,2,3],
  [-39,58,18,22,49,3,1],[-34,8.5,8,11,59,10,3],[-85,-24,13,19,51,16,2],
  [-10.3,70,11.7,14,41.7,0,0],[-23,53,11,15,40,19,2],
  [23.8,8,8.7,13,52.6,5,3],[32,8,7,12,46,13,0],[31.1,-11,12,18,61,1,4],
  [36,27,12,14,51,4,0],[51,25,13,14,44,14,1],[51,-28,19,18,44,15,3],
  [24,-29,12,13,40,2,2],[38,-34,13,18,44,11,1],[36,-57,17,21,45,20,3],
  [6.3,89,16.4,12,39.2,27,5],[-4.1,105,10.8,13,32.4,32,1],
  [8,107,12.3,13,36.1,24,5],[17,113,5.5,12,42,29,0],[-10,127,10,12,32,26,3],
  [4,125,14,13,37.5,34,5],[13,137,13,10,36.3,28,1],[-2,144,16,12,33,27,5],
  [3,178,17,20,46.5,4,0]
];
const ink='223746',sill='214e50',indigo='253656',ash='676455',dove='7b8687';
const distance=(b,x,z)=>hypot(max(0,abs(x-b.x)-b.w/2),max(0,abs(z-b.z)-b.d/2));
function layout() {
  const R=random(508),blocks=[];
  const loop=Array.from({length:Math.ceil(length/4)},(_,i)=>path(i*4));
  function add(x,z,w,d,h,id,top) {
    blocks.push({x,z,w,d,h,id,top});
  }
  landmarks.forEach(l=>add(...l));
  for(let a=-18;a<=18;a++)for(let j=-18;j<=18;j++){
    let x=a*30+R(-1.6,1.6),z=j*30+R(-1.75,1.75);
    if(hypot(x,z)>552)continue;
    const near=hypot(x,z)<320;
    const w=R(15.8,23.4),d=R(16.8,23.1);
    const depth=169-z;
    const frame=depth>0&&abs(x-5)<.265*depth+w*.5&&z>-70;
    if(frame&&z>-39)continue;
    const building={x,z,w,d};
    if(near&&loop.some(p=>distance(building,p.x,p.z)<(p.z>10&&p.z<58?15.4:16.2)))continue;
    if(blocks.slice(0,landmarks.length).some(b=>abs(x-b.x)<(b.w+w)*.5+3 && abs(z-b.z)<(b.d+d)*.5+3))continue;
    const district=.5+.5*sin(a*1.73+j*.42);
    let h=R(11,35)+5*district;
    if(R()<.21)h+=R(9,near?23:43);
    if(frame)h=min(h,43+R(-6,6));
    if(z>40&&z<250&&x>-55&&x<155)h=min(h,37);
    const count=R()<.35&&near?2:1;
    for(let k=0;k<count;k++){
      const height=k===0?h:h*R(.44,.94);
      const id=height<25?floor(R(24,36)):floor(R(0,24));
      add(x+(count===1?0:k===0?-w*.255:w*.255),z+R(-1,1),w/count-.37,d*R(.83,1),height,id,floor(R(0,6)));
    }
  }
  return {blocks,loop};
}

function build(mesh,b,R) {
  const {x,z,w,h,d,id,top}=b;
  const pick=arr=>arr[floor(R(0,arr.length))];
  const hue=masonry[id], stroke=pick([ink,sill,indigo,'41352c']);
  const trim=random(499239+floor(x*184+z*523));
  const side=tint(pick([dove,'455768','576559','605049','44566c']),hue,.18);
  const lid=pick([ash,'746855','8d654c','ae6945','727764','916344']);
  const jitter=()=>R(-.42,.42);
  function face(points,c,style=-1) {
    if(style<0) mesh.quad(points,0,[...rgb(c),1]);
    else {
      const r=front(style);
      mesh.quad(points,1,[...rgb(c),1],[...address(r,0,0),...address(r,1,1)]);
    }
  }
  function mass(X,Z,bottom,W,D,H,color,shadow,roof,style=-1,detail=false) {
    const cap=bottom+H;
    const base=[],edge=[];
    const lean=clamp(H*.026,0,.95);
    for(const [a,c] of [[-1,1],[1,1],[1,-1],[-1,-1]]) {
      const px=X+a*W*.5,pz=Z+c*D*.5;
      base.push([px,bottom,pz]);
      edge.push([px+jitter()*lean,cap+jitter()*lean,pz+jitter()*lean]);
    }
    for(let k=0;k<4;k++){
      const j=(k+1)%4;
      let panel=style, paint;
      if(k===1||k===3){
        paint=shadow;
        if(style>=0 && detail){
          if(k===3||R()>.42){
            paint=k===3?[.91,.9,.94]:[.52,.66,.78];
            panel=style>=24?floor(R(24,36)):pick([7,8,11,14,17,18,23,style]);
          } else panel=-1;
        } else panel=-1;
      } else if(style>=0){
        const light=k===0?R(.946,1.082):R(.74,.94);
        paint=[light,light,light*(k===2?1.085:1)];
      } else paint=rgb(color,k===0?1:.88);
      face([edge[k],edge[j],base[j],base[k]],paint,panel);
    }
    face(edge,roof);
    if(detail) {
      for(let k=0;k<4;k++){
        const j=(k+1)%4;
        const a=edge[k],c=edge[j];
        const at=(v,lift)=>[v[0]+.09*Math.sign(v[0]-X),v[1]+lift,v[2]+.09*Math.sign(v[2]-Z)];
        const width=R(.56,1.22);
        face([at(a,.27),at(c,.34),at(c,-width),at(a,-width*.7)],pick([stroke,ink,sill]));
        if(k===1||k===3) {
          const u=k===1?1:-1;
          const end=Z+R(.1,.7)*D*.48;
          for(let l=0;l<3;l++){
            const start=end-D*.119*l;
            const Xs=X+u*(W/2+.26+jitter()*.11),low=bottom+H*R(.04,.65);
            const ux=at(a,0)[0];
            const y0=cap-trim(.11,.36)*H;
            face([[ux,y0,start],[ux,y0-.32,start-.5],
              [Xs,low,start-.32+jitter()],[Xs,low,start+.19]],tint(shadow,pick([hue,stroke,'e1d2b2']),R(.19,.6)));
          }
        }
      }
      // Crossing brush strokes, duct seams and worn patches on the fifth façade.
      for(let q=0;q<7;q++){
        const A=X+W*R(-.47,.2),B=min(X+W*.47,A+W*R(.19,.87)),C=Z+D*R(-.43,.32),D1=C+D*R(.018,.16);
        const y=cap+.2+q*.019;
        face([[A,y,C],[B,y,C+jitter()],[B+jitter(),y,D1],[A+jitter(),y,D1]],tint(roof,pick([hue,shadow,stroke]),R(.32,.79)));
      }
    }
  }
  const near=hypot(x,z)<365;
  mass(x,z,-.12,w,d,h+.12,hue,side,lid,id,near);
  b.crest=h+.35;
  if(!near)return;
  // Street plinth, parapets and uneven penthouses.
  mass(x,z,0,w+1.87,d+1.86,.32,'7b6954','34444a',tint(side,'bd9872',.6));
  const roof=(X,Z,W,D,H,c,style=-1)=>{
    mass(X,Z,h-.48,W,D,H+.48,c,side,stroke,style);
    mass(X,Z,h+H-.35,W+.18,D+.28,.5,stroke,stroke,tint(lid,stroke,.61));
    // Hand-shuttered vents; short returns of masonry colour beneath the rim.
    // These are on the actual housings so the vents go away at oblique views.
    if(W>2.2&&H>.94&&style<0){
      const A=X-W*.5,B=X+W*.5,P=Z+D*.5+.07;
      const y=h+H-.4;
      face([[A,y,P],[B-.13,y-.08,P],[B,y-trim(.08,.38),P],[A+.21,y-.26,P]],tint(c,'f2c280',.54));
      if(trim()>.26||id===34||id===24) {
        const count=floor(trim(2,5)),span=trim(.32,.69)*W;
        const left=A+trim(.04,.83)*(W-span);
        const sillY=h+H*trim(.17,.46);
        for(let k=0;k<count;k++) {
          const a=left+k*span/count,u=span/count*trim(.39,.79),T=y-trim(.21,.52);
          face([[a,T,P],[a+u,T-.04,P],[a+u-.062,sillY,P],[a+.05,sillY-.13,P]],tint(c,ink,.79));
          face([[a+u*.67,T+.02,P+.02],[a+u,T,P+.02],[a+u,sillY+.1,P+.02],
            [a+u*.51,sillY,P+.02]],tint(c,'e8cca0',.7));
        }
      }
    }
    b.crest=max(b.crest,h+H+.15);
  };
  if(top===1||top===2){
    const H=R(2.3,6.2)*(id===32?.42:1);
    roof(x-w*.084,z-.05*d,w*.73,d*.72,H,hue,top===2?floor(R(24,36)):-1);
    if(top===2)roof(x-.13*w,z-d*.18,w*.41,d*.43,H*1.89,hue);
  } else if(top===3||top===4){
    for(let u of [-1,1]) {
      const X=x+u*w*.336,Z=z+R(-.21,.18)*d, H=R(1.94,4.32);
      roof(X,Z,w*.142,d*.147,H,pick([ash,side,'a76b46']));
      if(R()>.43)roof(X,Z,w*.092,d*.127,H+1.12,stroke);
    }
    if(top===3)roof(x,z-d*.128,w*.49,d*.48,R(2,5),lid,29);
  } else if(top===5){
    for(let k=0;k<3;k++){
      const W=w*R(.189,.311),X=x+(k-1)*.304*w;
      let Z=z+d*R(-.24,.28),H=R(1.17,3.98),c=pick([hue,'c6975c',side]);
      if(id===27){H*=[.34,.66,.73][k];c=[side,'c6975c',hue][k];}
      if(id===34){H*=[.76,.52,.74][k];c=['be6d43','c6a77b','ae5f4b'][k];}
      roof(X,Z,W,d*.41,H,c);
    }
    roof(x,z+d*.416,w*.96,d*.118,.78,hue);
  }
  if(R()>.32) {
    const n=w>14?3:2;
    for(let k=0;k<n;k++) {
      const X=x+((k+.5)/n-.5)*w,Z=z+d/2;
      const color=pick([stroke,sill,indigo,side,'743723']);
      const ht=R(2.4,3.7);
      mass(X,Z,.25,w/n*.81,.42,ht,color,color,ink);
      mass(X,Z+.28,ht+.19,w/n*.92,1.31,.46,pick([hue,'cf903e',stroke]),side,stroke);
      mass(X-.15,Z+.26,.28,.19,.16,ht,pick(['e5b977','877970',side]),ink,ink);
    }
  }
}

function ground(mesh,loop,R) {
  mesh.quad([[-850,0,850],[850,0,850],[850,0,-850],[-850,0,-850]],5,[1,1,1,1]);
  function plaza(k,u0,u1,t0,t1,height,color) {
    const pt=(j,u)=>{
      const {x,z,yaw}=loop[(j+loop.length)%loop.length];
      return [x+cos(yaw)*u,height,z-sin(yaw)*u];
    };
    mesh.quad([pt(k,u0),pt(k,u1),pt(k+1,t1),pt(k+1,t0)],0,[...rgb(color),1]);
  }
  for(let i=0;i<loop.length;i++) {
    plaza(i,-13,13,-13,13,.025,tint('756964','8c7e71',R(.12,.78)));
    for(const s of [-1,1]) {
      plaza(i,s*12,s*15.3,s*12,s*15.3,.041,tint('957561','bfa387',R(.05,.78)));
      plaza(i,s*11.4,s*12,s*11.4,s*12,.052,'3d4850');
      const offset=s*R(1,10),width=R(.05,2.3);
      plaza(i,offset,offset+width,offset+.11,offset+width*.77,.069,
        tint('7b7065','bfa582',R(.13,.59)));
      if(i%2)plaza(i,s*9,s*9.32,s*9,s*9.25,.082,'b5956c');
    }
  }
}

export function city() {
  const {blocks,loop}=layout(),mesh=new Mesh(),R=random(5919),groups=new Map();
  ground(mesh,loop,R);
  const groundEnd=mesh.count;
  for(const b of blocks){
    const X=floor(b.x/78),Z=floor(b.z/78),key=X+32*Z;
    if(!groups.has(key))groups.set(key,{x:X*78+39,z:Z*78+39,list:[]});
    groups.get(key).list.push(b);
  }
  for(const g of groups.values()){
    g.from=mesh.count;
    for(const b of g.list)build(mesh,b,R);
    g.count=mesh.count-g.from;
  }
  const local=blocks.filter(b=>hypot(b.x,b.z)<416);
  const skyline=blocks.filter(b=>b.crest>=20);
  return {
    mesh,blocks:local,
    visible(x,z,yaw,fov){
      const ranges=[[0,groundEnd]],s=sin(yaw),c=cos(yaw);
      for(const g of groups.values()){
        const dx=g.x-x,dz=g.z-z;
        const along=dx*s-dz*c,across=abs(dx*c+dz*s);
        if(along< -86||across>(max(0,along)+125)*fov+91||along>525)continue;
        const last=ranges[ranges.length-1];
        if(last[0]+last[1]===g.from)last[1]+=g.count;
        else ranges.push([g.from,g.count]);
      }
      return ranges;
    },
    clear(x,z,r=1.62) {
      return abs(x)<274&&abs(z)<280&&!local.some(b=>distance(b,x,z)<r);
    },
    ceiling(x,z,p){
      let y=0;
      const r=p?hypot(p.x-x,p.z-z):1;
      const ux=p?(p.x-x)/r:0,uz=p?(p.z-z)/r:0;
      for(const b of skyline) {
        if(abs(b.x-x)<52&&abs(b.z-z)<52){
          const gap=distance(b,x,z);
          if(gap<36)y=max(y,b.crest+3.4-max(0,gap-3)*.87);
        }
        if(!p||b.crest<47)continue;
        // The roof camera eases up before a parapet crosses her face.
        // Shoulders may briefly disappear; there is no cutaway geometry.
        const u=b.x-x,v=b.z-z,across=abs(u*uz-v*ux)-.5*(abs(uz)*b.w+abs(ux)*b.d);
        const along=u*ux+v*uz-.5*(abs(ux)*b.w+abs(uz)*b.d);
        if(across>32||along>r||along< -34)continue;
        const f=clamp(along/r,0,.85);
        const rise=clamp((b.crest+1.26-f*64)/(1-f)-49,0,28);
        y=max(y,49+rise*(1-smooth(across/31))*smooth(1+along/34)*smooth((r-along)/23));
      }
      return y;
    }
  };
}
