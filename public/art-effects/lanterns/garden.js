import {tau,dice,rod,tint,mix} from './mesh.js';
import {groves,shrubs,yews,height} from './land.js';

const {sin,cos} = Math;

// Cuttings of the same four branching sprays are planted at all angles in each
// crown. They don't face the camera; right up close one can see through them.
function spray(m,p,h,w,angle,bend,species,color) {
  m.kind=5;
  const [x,y,z]=p;
  const dx=cos(angle)*w*.5, dz=sin(angle)*w*.5;
  const X=x+bend[0], Z=z+bend[1];
  const u=(species%2)*.5+.002, v=(species>>1)*.5+.002;
  m.patch([x-dx,y,z-dz],[x+dx,y,z+dz],[X+dx,y+h,Z+dz],[X-dx,y+h,Z-dz],color,
    [u,v+.496],[u+.496,v+.496],[u+.496,v],[u,v]);
}

function poplar(m,R,x,z,h) {
  const y=height(x,z);
  let p=[x,y-.12,z];
  const drift=R(-.04,.04);
  for(let i=1;i<=13;i++) {
    const q=[x+R(-.043,.043)+drift*i,y+h*i/13,z+R(-.052,.052)];
    m.kind=4;
    rod(m,[p[0],p[1]-.036,p[2]],q,.014+.009*(14-i),.006+.009*(14-i),'#544e46',8);
    for(let j=0;j<(i===1?0:6);j++) {
      let a=R(0,tau);
      let s=(13-i)/12;
      let l=R(.21,.81)*(s+.51);
      let end=[q[0]+l*cos(a),q[1]+R(.32,1.34),q[2]+l*sin(a)];
      let end2=[end[0]+l*.57*cos(a+.23),end[1]+R(.4,1.33),end[2]+l*.57*sin(a+.23)];
      m.kind=4;
      rod(m,p,end,R(.014,.046)*(.49+s),.012,'#383431',4);
      rod(m,end,end2,.012,.002,'#35302c',3);
      for(let k=0;k<5;k++) {
        const f=k/8;
        const branch=end.map((v,i)=>v+f*(end2[i]-v));
        const twig=branch.map((v,i)=>v+(i===1?R(.16,.62):R(-.28,.28)));
        rod(m,branch,twig,.006,.002,'#272527',3);
      }
      for(let k=0;k<2;k++){
        let f=R(.2,1);
        const u=[q[0]+f*(end2[0]-q[0]),q[1]+f*(end2[1]-q[1]),q[2]+f*(end2[2]-q[2])];
        spray(m,u,R(1.45,2.81),R(1.2,1.92),a+R(-1.47,1.47),[R(-.39,.39),R(-.47,.47)],k===1?0:3,
          tint('#aaa585',R(.61,1.44)));
      }
    }
    p=q;
  }
}

function yew(m,R,x,z,h) {
  const y=height(x,z);
  m.kind=4;
  rod(m,[x,y-.12,z],[x,y+.88*h,z],h*.038,h*.013,'#201c1b');
  const ring = [0,.153,.198,.174,.122,.064,.006];
  // A very dark, irregular heart below the fine clipped needles.
  for(let i=1;i<ring.length;i++) {
    m.kind=0;
    let p,q;
    for(let j=0;j<=10;j++) {
      let a=tau*j/10, r=h*ring[i-1], t=h*ring[i];
      const u=[x+r*cos(a),y+h*(i*.136),z+r*sin(a)];
      const v=[x+t*cos(a),y+h*((i+1)*.136),z+t*sin(a)];
      m.kind=0;
      if(j)m.quad(p,q,v,u,tint('#171416',R(.78,1.3)));
      p=u; q=v;
      for(let k=0;k<(h>2.7?2:1);k++) {
        const b=a+R(-.34,.34);
        spray(m, [x+r*cos(b),y+h*(i*.134-R(0,.08)),z+r*sin(b)],h*R(.16,.27),h*R(.09,.18),b+R(.55,2.45),[(t-r+.021)*cos(b),(t-r+.021)*sin(b)],1,tint('#534f42',R(.46,1.28)));
      }
    }
  }
}

function avenueTree(m,x,z,h) {
  const R=dice(3708),bark='#382f2a';
  m.kind=4;
  const base=[x,0,z],fork=[x-.032,.44,z+.018];
  rod(m,base,fork,.046,.028,bark,7);
  for(let i=0;i<11;i++) {
    const a=i*2.4,r=R(.19,.57);
    const middle=[x+r*.58*cos(a),R(.58,.91),z+r*.58*sin(a)];
    const tip=[x+r*cos(a),h-R(.09,.36)-r*.65,z+r*sin(a)];
    rod(m,fork,middle,.021,.013,bark,5);
    rod(m,middle,tip,.014,.005,bark,4);
    for(let j=0;j<12;j++) {
      const f=R(.08,.95),b=a+j*2.43,l=R(.11,.36);
      const p=middle.map((v,k)=>mix(v,tip[k],f));
      const q=[p[0]+l*cos(b),p[1]+R(.09,.31),p[2]+l*sin(b)];
      rod(m,p,q,.009,.003,bark,3);
      for(let k=0;k<5;k++) {
        const u=R(.24,1),t=b+k*2.1;
        const v=p.map((w,k)=>mix(w,q[k],u));
        const e=[v[0]+.126*cos(t),v[1]+R(0,.135),v[2]+.126*sin(t)];
        rod(m,v,e,.004,.002,bark,3);
        for(let j=0;j<4;j++) {
          const X=e[0]+R(-.046,.046),Y=e[1]+R(-.061,.061),Z=e[2]+R(-.044,.044);
          const s=R(.012,.026);
          const col=tint('#494539',R(.53,1.55));
          m.tri([X-s,Y,Z],[X+s,Y+s,Z],[X,Y+2*s,Z+s],col);
        }
      }
    }
  }
}

function shrub(m,R,x,z,h,type) {
  if(type===4) return avenueTree(m,x,z,h);
  const y=height(x,z);
  for(let i=0;i<32;i++) {
    const a=R(0,tau), r=h*R(.025,.43), y1=y+h*R(.23,.61)-r*.34;
    const p=[x+r*cos(a),y1,z+r*sin(a)];
    const q=[x+r*.22*cos(a+.5),y+(y1-y)*.62,z+r*.22*sin(a+.5)];
    m.kind=4;
    rod(m,[x,y-.03,z],q,R(.018,.047),.013,'#28231e',4);
    rod(m,q,p,.02,.004,'#272220',3);
    if(type===2) {
      for(let j=0;j<8;j++) {
        const end=[p[0]+R(-.21,.21),p[1]+R(.12,.48)*h,p[2]+R(-.24,.24)];
        rod(m,p,end,.011,.003,'#28241f',3);
      }
    }
    for(let j=0;j<(type===2?2:3);j++) {
      const light=type===1 && j===2;
      const col=light?'#fffaf0':type===1?'#968767':type===2?'#877760':'#544f36';
      spray(m,p,h*R(.28,.62),h*R(.26,.54),R(0,tau),[r*.27*cos(a),r*.27*sin(a)],light?2:type===2?3:j%2,tint(col,R(.53,1.21)));
    }
    if(type===1) {
      m.kind=0;
      for(let j=0;j<27;j++) {
        const u=p[0]+R(-.19,.19),v=p[1]+R(.19,.45)*h,w=p[2]+R(-.22,.22);
        const t=R(.008,.024);
        m.tri([u-t,v,w],[u+t,v+t,w],[u,v+1.98*t,w+t],tint('#f5ead0',R(.71,1.22)));
      }
    }
  }
}

// Broad laurel leaves, painted one folded blade at a time in the foreground.
function laurel(m,R,x,z,h) {
  for(let b=0;b<34;b++) {
    let p=[x,0,z], a=R(0,tau);
    let r=R(.32,1.36);
    let q=[x+r*cos(a),h*R(.6,1.18),z+r*sin(a)];
    m.kind=4;
    rod(m,p,q,.038,.009,'#332922');
    for(let j=2;j<10;j++) {
      const f=j/9;
      const A=a+j*3.04+R(-.6,.6);
      const u=[x+f*(q[0]-x),q[1]*f,z+f*(q[2]-z)];
      const l=R(.31,.74), w=R(.104,.219), lift=R(-.16,.38), tilt=R(-.074,.11);
      const c=tint('#29261e',R(.67,1.36));
      let mid=u,left=u,right=u;
      m.kind=6;
      for(let k=1;k<=5;k++) {
        const t=k/5, s=sin(Math.PI*t)**.74;
        const C=[u[0]+cos(A)*l*t,u[1]+lift*t+.085*s,u[2]+sin(A)*l*t];
        const L=[C[0]+w*sin(A)*s,C[1]+(tilt-.036)*s,C[2]-w*cos(A)*s];
        const B=[C[0]-w*sin(A)*s,C[1]-(tilt+.036)*s,C[2]+w*cos(A)*s];
        m.quad(left,L,C,mid,c);
        m.quad(mid,C,B,right,tint(c,.79));
        if(k<5) m.tri(mid,C,[C[0]+.008,C[1]+.006,C[2]],'#5a5240');
        mid=C; left=L; right=B;
      }
    }
  }
}

export function gardens(m) {
  const R=dice(41853);
  for(const p of groves) { poplar(m,R,...p); m.seal(); }
  for(const p of yews) { yew(m,R,...p); m.seal(); }
  for(const p of shrubs) { (p[3]===3?laurel:shrub)(m,R,...p); m.seal(); }
}
