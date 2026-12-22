import {Mesh, box, rod, lathe, tau, mix, tint, dice} from './mesh.js';
import {height,walls,wallSegments,lamps,poles,groves,shrubs,yews,doors,basins,stones,tread} from './land.js';
import {gardens} from './garden.js';
import {glass} from './lamplight.js';

const {cos,sin} = Math;

// Ambient pigment in the enclosed gardens and where objects touch the earth.
// No painted beams, silhouettes or pools on the promenade.
export function underpainting() {
  const canvas=document.createElement('canvas');
  canvas.width=2048; canvas.height=2048;
  const p=canvas.getContext('2d',{alpha:false});
  p.setTransform(32,0,0,32,1024,416);
  p.fillStyle='#808080'; p.fillRect(-32,-13,64,64);
  const ellipse=(x,z,w,d,ink,angle=0)=>{
    p.fillStyle=ink;p.beginPath();p.ellipse(x,z,w,d,angle,0,tau);p.fill();
  };
  for(const court of [
    [[-17,13.48],[-4.08,13.48],[-5.53,20.03],[-3.69,20.03],[-3.05,31.34],[-17,31.34]],
    [[3.68,12.92],[11.55,12.92],[11.55,2],[18,2],[18,30.9],[7.71,30.9],[7.71,17.75],[3.35,17.75]],
    [[-9,-8.4],[8.1,-8.4],[8.1,1.4],[-9,1.4]],
  ]) {
    p.beginPath();
    for(const [x,z] of court) p.lineTo(x,z);
    p.fillStyle='#555555'; p.fill();
  }
  for(const w of walls) wallSegments(w,(x,z,X,Z,y,h,hole)=>{
    if(hole) return;
    p.beginPath();p.moveTo(x,z);p.lineTo(X,Z);
    p.strokeStyle='rgba(0,0,0,.4)'; p.lineWidth=.21; p.stroke();
  });
  for(const [x,z,h] of [...lamps,...poles,...shrubs,...groves,...yews]) {
    const r=h*.105;
    const g=p.createRadialGradient(x,z,0,x,z,r);
    g.addColorStop(0,'rgba(0,0,0,.94)');
    g.addColorStop(1,'rgba(0,0,0,0)');
    ellipse(x,z,r,r,g);
  }
  const R=dice(142);
  // The second channel is the distant moonlit hillside beyond the lamps.
  const field=document.createElement('canvas');
  field.width=field.height=1024;
  const q=field.getContext('2d',{alpha:false});
  q.setTransform(8,0,0,8,512,120);
  q.fillStyle='#008000';q.fillRect(-64,-15,128,128);
  function stroke(x,z,x1,z1,w,green) {
    q.strokeStyle=`rgb(0 ${green} 0)`;q.lineWidth=w;
    q.beginPath();q.moveTo(x,z);q.lineTo(x1,z1);q.stroke();
  }
  for(const [x,z,h] of doors) {
    const r=.31*h, dx=.61*h,dz=h*.29;
    for(const s of [-1,1]) stroke(x+s*r,z,x+s*r+dx,z+dz,.166*h,43);
    stroke(x-r+dx,z+dz,x+r+dx,z+dz,.149*h,56);
    for(let i=0;i<18;i++)
      stroke(x+R(-.38,.33),z-.08,x+R(-1.14,1.14),z-R(.6,4.25),R(.046,.31),R(139,168));
  }
  for(const [x,z,h] of [...yews,...stones]) {
    if(z<61)continue;
    stroke(x,z,x+h*.63,z+.24*h,h*.114,73);
  }
  for(let i=0;i<2300;i++) {
    const x=R(-37,37),z=R(37,113);
    stroke(x,z,x+R(.24,4.8),z+R(-.14,.25),R(.04,.19),R(90,168));
  }
  p.resetTransform();
  p.globalCompositeOperation='multiply';p.fillStyle='#f00';p.fillRect(0,0,2048,2048);
  p.globalCompositeOperation='lighter';p.drawImage(field,0,0,2048,2048);
  return canvas;
}

function floor(m) {
  m.kind=9;
  // Keep the flat apron flat; the landscape beyond is walkable in every direction.
  const lines=(min,max,near,far)=>{
    const a=[];
    for(let u=min;u<max;u+=u<near||u>=far?5:1) a.push(u);
    return a.concat(max);
  };
  const xs=lines(-190,190,-50,50),zs=lines(-170,190,-40,116);
  const row=z=>xs.map(x=>[x,height(x,z),z]);
  const slope=z=>xs.map(x=>[height(x-1,z)-height(x+1,z),2,height(x,z-1)-height(x,z+1)]
    .map(n=>n*.49));
  let r=row(zs[0]);
  let a=slope(zs[0]);
  for(let i=1;i<zs.length;i++) {
    let q=row(zs[i]);
    const b=slope(zs[i]);
    for(let j=1;j<xs.length;j++) m.quad(r[j-1],q[j-1],q[j],r[j],'#807974',a[j-1],b[j-1],b[j],a[j]);
    if(i%10===0) m.seal();
    r=q;a=b;
  }
  m.seal();
}

function plaster(m,w) {
  const horizontal = Math.abs(w[2]-w[0])>Math.abs(w[3]-w[1]);
  wallSegments(w,(x,z,X,Z,y,h,hole)=>{
    const l=Math.hypot(X-x,Z-z), a=(X-x)*.088/l, b=(Z-z)*.088/l;
    for(const s of [1,-1]) {
      const u=x+s*b, v=z-s*a, U=X+s*b, V=Z-s*a;
      const color = horizontal ? (s===1?(x>3.67?'#9a9595':'#c9bfb6'):'#a2988b') : (s===1?'#aca3a0':'#878383');
      m.kind=3;
      m.quad([u,y,v],[U,y,V],[U,h,V],[u,h,v],color);
      m.quad([u+s*b*.01,h-.036,v-s*a*.01],[U+s*b*.01,h-.036,V-s*a*.01],[U+s*b*.01,h,V-s*a*.01],[u+s*b*.01,h,v-s*a*.01],s===1?'#d0c6b8':'#b7ac9c');
      m.quad([u+s*b*.03,h-.03,v-s*a*.03],[U+s*b*.03,h-.03,V-s*a*.03],[U+s*b*.03,h-.021,V-s*a*.03],[u+s*b*.03,h-.021,v-s*a*.03],'#a29993');
    }
    m.kind=3;
    m.quad([x+b,h,z-a],[X+b,h,Z-a],[X-b,h,Z+a],[x-b,h,z+a],'#e3d9cb');
    if(hole) {
      m.quad([x+b,y,z-a],[X+b,y,Z-a],[X-b,y,Z+a],[x-b,y,z+a],'#726a63');
      m.quad([x+b,.009,z-a],[X+b,.009,Z-a],[X-b,.009,Z+a],[x-b,.009,z+a],'#887f76');
    }
    for(const [u,v,s] of [[x,z,-1],[X,Z,1]]) {
      m.quad([u+b,y,v-a],[u-b,y,v+a],[u-b,h,v+a],[u+b,h,v-a],s>0?'#cbc1b0':'#776e64');
      const t=.22*s;
      m.quad([u+1.01*b,y,v-1.01*a],[u+1.01*b-t*a,y,v-1.01*a-t*b],[u+1.01*b-t*a,h,v-1.01*a-t*b],[u+1.01*b,h,v-1.01*a],s>0?'#a2988d':'#d4cabe');
    }
  });
  m.seal();
}

function lantern(m,x,z,h,angle=0) {
  const y=height(x,z), k=h/3.32, iron='#211d1e';
  const offset=angle+tau/12;
  const shape=(profile,c=iron,n=9)=>lathe(m,x,y,z,profile.map(([v,r,col])=>[v*k,r*k,col]),c,n,n===6?offset:0);
  m.kind=8;
  shape([[0,.112],[.043,.114],[.069,.08,'#413935'],[.101,.083],[.129,.063],
    [.192,.051],[.54,.037],[.584,.064],[.607,.062,'#514943'],[.627,.039],
    [.71,.033],[.731,.046],[.766,.031],[2.39,.017],[2.405,.043],[2.426,.027],
    [2.48,.023],[2.51,.042],[2.53,.015],[2.564,.015]],iron,8);
  const point=(dx,dy,dz=0)=>[x+dx*k,y+dy*k,z+dz*k];
  rod(m,point(-.268,2.381),point(.268,2.381),k*.011,k*.009,'#332e2c');
  for(const s of [-1,1]) rod(m,point(s*.261,2.357),point(s*.261,2.417),.012,.009,iron);
  m.kind=7;
  shape([[glass[0],.086],[glass[1],.142]],'#e5d2a6',6);
  m.kind=8;
  shape([[2.565,.008],[2.595,.073],[2.624,.112],[2.635,.111,'#6a5844']],iron,6);
  shape([[2.88,.169],[2.901,.169,'#4a4034'],[2.918,.149],[3.045,.046],[3.07,.039],
    [3.103,.06],[3.129,.026],[3.21,.019],[3.256,.028],[3.32,.001]],iron,6);
  for(let i=0;i<6;i++) {
    const a=i*tau/6+offset;
    const p=(r,v)=>point(r*sin(a),v,r*cos(a));
    rod(m,p(.092,2.612),p(.149,2.898),.011*k,.015*k,iron,4);
    rod(m,p(.007,2.514),p(.094,2.611),.009*k,.008*k,iron,3);
    rod(m,p(.149,2.921),p(.039,3.045),.005,.004,'#423934',3);
    m.kind=7;
    rod(m,p(.107,2.644),p(.145,2.856),.004,.009,'#fff9d7',3);
    m.kind=8;
  }
  m.seal();
}

function telegraph(m,R,x,z,h) {
  m.kind=4;
  const y=height(x,z),top=y+h;
  rod(m,[x,y,z],[x,top,z],.089,.066,'#342a24',10);
  rod(m,[x,top,z],[x,top+.1,z],.07,.002,'#28221f');
  for(const s of [-1,1]) {
    const b=top-(s>0?.352:.21);
    rod(m,[x,b,z],[x+.57*s,b,z],.022,.02,'#342e29');
    rod(m,[x,b-.214,z],[x+s*.34,b,z],.014,.009,'#2f2a24');
    for(const d of [.258,.507]) {
      let u=x+s*d;
      rod(m,[u,b,z],[u,b+.17,z],.014,.012,'#a59472');
      lathe(m,u,b,z,[[.048,.04],[.106,.023],[.119,.043],[.15,.025],[.165,0]],'#e6ddc2',6);
      let p=[u,b+.075,z];
      const l=R(1.7,4.19);
      for(let j=1;j<20;j++) {
        const f=j/19;
        const q=[u-.26*f*s+.038*sin(f*12),b+.075-f*l,z+sin(5*f)*.1];
        rod(m,p,q,.006,.006,'#312c2c',3);
        p=q;
      }
    }
  }
  for(let i=0;i<7;i++)
    rod(m,[x,top,z],[x+R(-.116,.116),top+R(.13,.36),z+R(-.17,.17)],.006,.002,'#322e26',3);
  m.seal();
}

function pavers(m,R) {
  m.kind=10;
  for(const s of [-1,1]) {
    const x=s<0?-3.99:3.53, z=s<0?9.66:10.16;
    box(m,x,.001,z,s<0?2.12:2.86,.006,2.5,'#494448');
    for(let i=0;i<17;i++) {
      const u= s<0 ? -5.1 : 2.12;
      const v=11.33-i*.147+(s<0?-.48:0);
      for(let j=0;j<13;j++) {
        const x=u+j*.216+((i%2)*.069),z=v+R(-.009,.009), w=R(.083,.111),d=R(.061,.076);
        if(x>-2.993&&x<2.1)continue;
        const c=tint('#8d8682',R(.81,1.28));
        const pts=[[-w,-d*.6],[-w*.71,-d],[w*.71,-d],[w,-d*.51],[w,d*.69],[w*.67,d],[-w*.72,d],[-w,d*.5]];
        let a;
        for(let k=0;k<9;k++) {
          const [dx,dz]=pts[k%8],b=[x+dx,.012,z+dz];
          if(k) m.tri(a,b,[x,.039,z],tint(c,k===7||k===6?1.17:k<4?.88:1));
          a=b;
        }
      }
    }
  }
  for(let i=0;i<380;i++) {
    const x=R(-5,5),z=R(9,31);
    if(Math.abs(x)<2.25) continue;
    const l=R(.009,.044);
    m.tri([x-l,.006,z],[x,.006,z+l],[x+2*l,.006,z],'#4f453c');
    m.tri([x-l,.007,z],[x,.018,z+l],[x+.5*l,.007,z],'#a79781');
  }
  const x=-.02,z=10.82;
  box(m,x,.002,z,1.036,.005,1.036,'#706d70');
  box(m,x,.009,z,1,.005,1,'#94939b');
  lathe(m,x,0,z,[[.014,.461],[.019,.448],[.02,.437,'#bbb5b1'],[.017,.424],[.017,0,'#827e80']],'#49474b',48);
  for(let j=0;j<48;j++) {
    const a=tau*j/48;
    const P=(r,t=a,y=.022)=>[x+r*sin(t),y,z+r*cos(t)];
    if(j%4===0) m.tri(P(.04),P(.425),P(.425,a+.027),'#423f3d');
    for(let k=1;k<=8;k++) {
      const b=a+((k%2)*.061), r=.058+.043*k;
      m.quad(P(r,b),P(r+.015,b+.034),P(r,b+.079),P(r-.017,b+.042),'#4d4949');
      m.tri(P(r,b),P(r+.015,b+.034),P(r+.009,b-.019),'#bbb8b8');
    }
  }
  m.seal();
}

function arch(m,R,x,z,h) {
  const y=height(x,z);
  const w=h*.164;
  m.kind=3;
  for(const s of [-1,1]) {
    const a=x+s*h*.314;
    const b=Math.min(y,height(a,z))-.35;
    box(m,a,b,z,w,y+h-w-b,.47,'#847e77');
    for(let i=0;i<9;i++) {
      const u=R(-w*.42,w*.42);
      const Y=y+R(0,h-w), l=R(.035,.54);
      m.tri([a+u,Y,z-.237],[a+u+.022,Y,z-.237],[a+u+.008,Math.max(b,Y-l),z-.237],'#8b8785');
    }
    m.kind=0;
    m.quad([a-.026,y+.25,z-.239],[a,y+.25,z-.239],[a,y+h-w,z-.239],[a-.026,y+h-w,z-.239],'#c7bcaa');
    m.kind=3;
  }
  box(m,x,y+h-w-.006,z,h*.8,w,.49,'#938c81');
  m.kind=12;
  m.patch([x-.24*h,y-.24,z],[x+.24*h,y-.24,z],[x+.24*h,y+h-w,z],[x-.24*h,y+h-w,z],
    '#efdcb3',[0,0],[1,0],[1,1],[0,1]);
  m.seal();
}

function water(m,x,z,r) {
  m.kind=3;
  lathe(m,x,0,z,[[0,r],[.25,r],[.29,r+.04],[.345,r+.04],[.35,r-.116],[.07,r-.116]],'#938476',32);
  m.kind=14;
  for(let j=0;j<40;j++) {
    const point=a=>[x+(r-.112)*cos(a),.286,z+(r-.112)*sin(a)];
    const coord=a=>[cos(a),sin(a)];
    const a=j*tau/40,b=(j+1)*tau/40;
    m.tri(point(a),point(b),[x,.286,z],'#4b4946',null,null,null,coord(a),coord(b),[0,0]);
  }
  m.seal();
}

function flights(m,R) {
  // Dots of linen-white pigment: pairs of wings with the crease anchored at
  // the same place. Time for these, as for the bearers, is distance walked.
  m.kind=13;
  function moth(x,z,y,r) {
    const angle=R(0,tau);
    const pt=(a,b)=>[x+cos(angle)*a*r+sin(angle)*b*r,y,z-sin(angle)*a*r+cos(angle)*b*r];
    const c=tint('#fff2ca',R(.84,1.22)),n=[0,1,0];
    for(const side of [-1,1]) {
      const root=[angle,0],tip=[angle,r];
      m.quad(pt(0,-.28),pt(.85*side,-.55),pt(side,.76),pt(0,.14),c,n,n,n,n,root,tip,tip,root);
      m.tri(pt(0,.37),pt(.58*side,-.35),pt(0,-.68),c,n,n,n,root,tip,root);
    }
  }
  for(const [x,z,r] of basins) {
    for(let j=0;j<19;j++) moth(x+R(-r,r),z+R(-r,r),R(.37,1.71),R(.022,.063));
    m.seal();
  }
  for(const [x,z] of doors) {
    for(let j=0;j<35;j++) {
      let a=x+R(-1.21,1.21),b=z-R(.51,4.89);
      moth(a,b,height(a,b)+R(.18,1.82),R(.025,.054));
    }
    m.seal();
  }
  for(let i=0;i<112;i++) {
    const z=R(30,92),x=-1.4+1.56*sin(z*.44)+R(-1.07,1.07);
    moth(x,z,height(x,z)+R(.17,.86),R(.018,.054));
  }
  m.seal();
}

function hillFigure(m,x,z,h,step,cloth) {
  const y=tread(x,z);
  const point=(u,v,w=0)=>[x+u*h,y+v*h,z+w*h];
  m.kind=1;
  const skin='#b7987b';
  for(const s of [-1,1]) {
    const knee=point(.02+s*step*.44,.268,s*.026);
    const ankle=point(s*step,.027,s*.035);
    rod(m,point(0,.56,s*.037),knee,.042,.033,skin,5);
    rod(m,knee,ankle,.032,.021,skin,5);
    rod(m,ankle,point(s*step+.06,.012,s*.035),.023,.01,skin,4);
    const elbow=point(.007-s*.039,.67,s*.108);
    rod(m,point(0,.82,s*.089),elbow,.029,.021,skin,4);
    rod(m,elbow,point(.051-s*.086,.499,.1*s),.023,.016,skin,4);
  }
  lathe(m,x,y,z,[[.325*h,.162],[.47*h,.128],[.641*h,.076],[.784*h,.11],[.849*h,.104],[.87*h,.051]],cloth,7);
  rod(m,point(.008,.85),point(.016,.964),.045,.069,skin,6);
  rod(m,point(0,.95),point(-.016,1.),.074,.041,'#503f37',6);
  rod(m,point(-.035,.955),point(-.042,.905),.049,.042,'#493b35',5);
}

function terrace(m,R) {
  // The worn white stairs and the solitary chalk uprights of the plateau.
  m.kind=11;
  for(let i=0;i<16;i++) {
    let z=65+i*.625;
    for(const x of [-1.9,15.2]) box(m,x,height(x,z)-.28,z+.3125,6.85,.4,.631,'#b8b1a6');
  }
  // A second, shallower flight cuts across the hill above the white terrace.
  for(let z=75;z<83;z++) {
    for(let i=0;i<8;i++) {
      const x=-28.8+i*1.07;
      const a=[x,height(x,z+1)+.073,z],b=[x+1.07,height(x+1.07,z+1)+.073,z];
      const c=[a[0],height(x,z)-.05,z],d=[b[0],height(b[0],z)-.05,z];
      m.quad(a,b,d,c,'#978f8b');
      m.quad(a,b,[b[0],b[1],z+1],[x,a[1],z+1],'#dfd4bd');
      m.kind=0;
      m.quad(a,b,[b[0],b[1]-.038,z-.009],[x,a[1]-.038,z-.009],'#d1cabf');
      m.kind=11;
    }
  }
  for(const x of [-28.85,-20.22]) {
    for(let z=75;z<83;z++) {
      const p=[x,height(x,z)+.329,z],q=[x,height(x,z+1)+.329,z+1];
      rod(m,p,q,.13,.13,'#c6bfb6',5);
      m.quad(p,q,[x,q[1]-.47,z+1],[x,p[1]-.47,z],'#a39d97');
    }
  }
  m.kind=3;
  for(const [x,z,h] of stones) {
    const shade=tint('#bab4ac',R(.81,1.14));
    m.kind=1;
    lathe(m,x,height(x,z)-.16,z,[[0,.226],[h*.36,.179],[h*.96,.103],[h,.064]],shade,5);
  }
  m.seal();
  for(const [x,z,h] of doors) arch(m,R,x,z,h);
  for(const figure of [
    [-20.63,66.7,1.47,.153,'#b6a48e'],[-19.05,66.63,1.49,.044,'#e5d6bd'],
    [-18.59,66.1,1.58,.112,'#c8b697'],[-18.33,66.85,1.52,.063,'#cdbca2'],
    [-17.71,66.72,1.53,.175,'#dac7aa'],[-16.27,66.5,1.62,.178,'#e4d6bd'],
    [-21.84,78,1.39,.082,'#dad1b8'],[-20.76,78.2,1.54,.149,'#dfd3bd'],
  ]) hillFigure(m,...figure);
  m.seal();
}

export function makeScene() {
  const m=new Mesh(0,393216),R=dice(1958);
  floor(m);
  for(const w of walls) plaster(m,w);
  for(const [i,l] of lamps.entries()) {
    lantern(m,...l);
    m.ranges.at(-1).lamp=i;
  }
  for(const p of poles) telegraph(m,R,...p);
  pavers(m,R);
  for(const b of basins) water(m,...b);
  terrace(m,R);
  flights(m,R);
  gardens(m);
  return m;
}
