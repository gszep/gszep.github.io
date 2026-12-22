// Metres, feet on y=0. Both processions share a stride and a portrait sculpt.
// The rows, stitches, and even the tiny glints keep their indices through a step.
const {sin, cos, sqrt, abs, max, min, PI} = Math;
const tau = 2 * PI, O = [0,0,0], X = [1,0,0], Y = [0,1,0], Z = [0,0,1];
const mix = (a,b,t) => a + (b-a)*t;
const clamp = x => max(0,min(1,x));
const smooth = x => (x=clamp(x), x*x*(3-2*x));
const add = (a,b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const mul = (a,t) => [a[0]*t, a[1]*t, a[2]*t];
const cross = (a,b) => [a[1]*b[2]-a[2]*b[1], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
const unit = a => mul(a,1/(Math.hypot(...a) || 1));
const blend = (a,b,t) => add(a,mul(sub(b,a),t));
const seq = n => Array.from({length:n+1},(_,i)=>i/n);
const flesh = [191,154,125], umber = [168,129,101], ink = [24,23,30];

// Local frame about a pivot, including normals. Positive pitch lowers the gaze.
function frame(m,pivot,at,yaw=0,pitch=0,lean=0) {
  const c=cos(yaw), s=sin(yaw), h=cos(pitch), k=sin(pitch), r=cos(lean), t=sin(lean);
  function rotate([x,y,z]) {
    const a=r*x+t*y, b=r*y-t*x, d=k*b+h*z;
    return [c*a+s*d,h*b-k*z,c*d-s*a];
  }
  const delta=sub(at,rotate(pivot));
  const point=p=>add(rotate(p),delta), normal=n=>n && rotate(n);
  return {
    tri(a,b,c,col,A,B,C) {
      m.tri(point(a),point(b),point(c),col,normal(A),normal(B),normal(C));
    },
    quad(a,b,c,d,col,A,B,C,D) {
      m.quad(point(a),point(b),point(c),point(d),col,normal(A),normal(B),normal(C),normal(D));
    }
  };
}

// Closed sections take an angle; open patches take a fraction. Differentiate
// across the deformed fabric so its lighting follows the folds, not a cylinder.
function sheet(m,n,rows,point,paint,open=false) {
  const step=(open ? 1 : tau)/n;
  const grid=rows.map((row,j)=>Array.from({length:n+Number(open)},(_,i)=>point(i*step,row,i,j)));
  const normals=grid.map((row,j)=>row.map((p,i)=>{
    const prev=row[i-1] || (open ? p : row[n-1]), next=row[i+1] || (open ? p : row[0]);
    return unit(cross(sub(next,prev),sub((grid[j+1]||row)[i],(grid[j-1]||row)[i])));
  }));
  for (let j=0;j<rows.length-1;j++) {
    const a=grid[j], b=grid[j+1], A=normals[j], B=normals[j+1];
    for (let i=0;i<n;i++) {
      const l=open ? i+1 : (i+1)%n;
      const col=typeof paint==='function' ? paint((i+.5)*step,i,j) : paint;
      m.quad(a[i],a[l],b[l],b[i],col,A[i],A[l],B[l],B[i]);
    }
  }
}

// Elliptical sections and curved limbs with independent width and depth.
function oval(a,[y,xr,zr,zc=0,xc=0]) {
  return [xc+xr*sin(a),y,zc+zr*cos(a)];
}
function sweep(m,n,path,paint,guide=X) {
  const rings=path.map((p,i)=>{
    const axis=unit(sub(path[i+1]||p,path[i-1]||p));
    const v=unit(cross(guide,axis)), u=cross(axis,v);
    return [p,mul(u,p[3]),mul(v,p[4] ?? p[3])];
  });
  sheet(m,n,rings,(a,[p,u,v])=>add(p,add(mul(u,cos(a)),mul(v,sin(a)))),paint);
}

// Right heel lands at phase 0. In stance the sole travels back linearly; the
// return cubic matches that velocity at both ends. Heel-off pivots on the toe.
function gait(phase) {
  phase%=tau;
  const still=phase<0, s=still ? 0 : sin(phase), c=still ? 0 : cos(phase);
  const bob=-.023*c*c, sway=.019*s, hipTurn=-.11*c;
  const steps=[-1,1].map(side=>{
    const t=still ? 0 : (phase/tau+(side<0 ? .5 : 0))%1;
    const u=2*t-1, swing=still ? 0 : max(0,-side*s);
    const z=still ? side*.025 : u<0 ? .28-1.12*t : -.28+.56*u*(u*(6-4*u)-1);
    const pitch=.49*smooth((t-.37)/.19)*(1-smooth((t-.56)/.29));
    const lift=.052*swing*swing;
    const x=side*(still ? .058 : .055+.009*swing);
    const hip=[sway+side*.076,.905+bob,side*.009*c];
    const ankle=[x,lift+.073*cos(pitch)+.175*sin(pitch),z+.175*(1-cos(pitch))+.073*sin(pitch)];
    const dy=hip[1]-ankle[1], dz=ankle[2]-hip[2], d=Math.hypot(dy,dz);
    const bend=still ? .028 : sqrt(max(.00025,.431**2-.25*d*d))/d;
    const knee=add(blend(hip,ankle,.5),[0,bend*dz,bend*dy]);
    return {side,x,z,pitch,lift,ankle,knee,hip};
  });
  return {s,c,bob,sway,hipTurn,steps,still};
}

function legs(m,g,white) {
  for (const {side,x,z,pitch,lift,ankle,knee,hip} of g.steps) {
    const foot=frame(m,[0,0,.175],[x,lift,z+.175],0,pitch);
    const shoe=[[0,.043,.118,.057],[.012,.045,.118,.057],[.025,.044,.115,.055],
      [.039,.041,.098,.043],[.054,.038,.069,.017],[.077,.032,.044,.003],[.095,.03,.033]];
    function leather(a,r) {
      const p=oval(a,r);
      p[0]*=.89+.18*cos(a);
      p[0]+=side*.008*cos(a);
      return p;
    }
    const n=white?8:12;
    sheet(foot,n,shoe,leather,(a,i,j)=>j===0 ? '#433331' : white ? (j===1?'#986f50':umber) : j===1?'#19131b':'#282430');
    for (let i=0;i<n;i++) {
      foot.tri([0,0,.057],leather(tau*i/n,shoe[0]),leather(tau*(i+1)/n,shoe[0]),'#35282a');
    }
    if (!white) {
      // The stocking only needs to reach the opaque part of the skirt.
      sweep(m,8,[[...ankle,.031,.036],[...blend(ankle,knee,.2),.034,.04],
        [...blend(ankle,knee,.48),.043,.047]],'#332c34');
      continue;
    }
    sweep(m,8,[
      [...ankle,.03,.037],[...blend(ankle,knee,.11),.028,.033],
      [...blend(ankle,knee,.33),.039,.047],[...blend(ankle,knee,.61),.051,.063],
      [...blend(ankle,knee,.83),.046,.049],[...knee,.049,.048],
      [...blend(knee,hip,.17),.052,.06],[...blend(knee,hip,.44),.059,.069],
      [...blend(knee,hip,.72),.041,.051]
    ],(a,i,j)=>mul(umber,(j===5?.93:1)+.055*sin(a)+.045*side));
  }
}

// The jaw, cheek plane, orbital hollow and temples. Front and back depths
// are separate so that a bowed head has a jawline rather than a round base.
const skull=[
  [0,.008,.079,.061],[.006,.025,.09,.029],[.018,.04,.091,-.004],
  [.031,.052,.091,-.033],[.044,.06,.094,-.055],[.058,.064,.094,-.071],
  [.076,.069,.096,-.08],[.089,.072,.097,-.085],[.101,.072,.093,-.087],
  [.111,.071,.091,-.088],[.122,.071,.094,-.087],[.131,.071,.096,-.084],
  [.149,.069,.094,-.078],[.166,.066,.089,-.069],[.183,.058,.077,-.061],
  [.197,.044,.061,-.04],[.209,.013,.023,-.02]
];
function facePoint(a,[y,w,f,b]) {
  const x=w*sin(a), c=cos(a);
  const socket=max(0,1-abs(abs(x)-.029)/.025)*max(0,1-abs(y-.105)/.018);
  return [x,y,.5*(f+b+(f-b)*c*(1+.26*sin(a)**2))-.004*socket*max(0,c)];
}
function cheek(x,y) {
  let j=1;
  while (j<skull.length-1 && skull[j][0]<y) j++;
  const l=skull[j-1], r=skull[j], t=clamp((y-l[0])/(r[0]-l[0]));
  const row=l.map((v,k)=>mix(v,r[k],t));
  return facePoint(Math.asin(max(-1,min(1,x/row[1]))),row)[2];
}

function portrait(m,small) {
  sheet(m,small?12:28,small?skull.filter((_,i)=>i%2===0):skull,facePoint,(a,i,j)=>{
    const y=skull[small?2*j:j][0];
    const rouge=cos(a)>.22 && abs(sin(a))>.43 && y>.054 && y<.093;
    return mul(rouge?[193,145,117]:flesh,(y<.019?.81:y<.035?.94:1)*(small?.9:1));
  });
  const nose=[[.057,.007,.096],[.062,.015,.109],[.067,.014,.118],
    [.073,.009,.116],[.099,.007,.102],[.124,.009,.095]];
  sheet(m,small?4:8,nose,(u,[y,w,z])=>{
    const x=(2*u-1)*w;
    return [x,y,mix(cheek(x,y)-.002,z,sin(PI*u)**.7)];
  },(u,i,j)=>j===0?'#915d4b':j===1?'#b68163':j===2?'#d8a985':flesh,true);

  // Glaze the features onto the curved surface, not a flat face card.
  const onFace=(x,y,d)=>[x,y,cheek(x,y)+d];
  for (const side of [-1,1]) {
    const eye=(u,h,d)=>{
      const v=2*u-1, f=1-.96*v*v;
      return onFace(side*(.029+.016*v),.101+.001*v+f*h,d+f*.002);
    };
    if (small) {
      m.tri(eye(0,0,.002),eye(1,0,.002),eye(.5,.005,.003),'#55392e');
      continue;
    }
    sheet(m,8,[-.003,.0035,.0055,.009,.011],(u,h)=>eye(u,h,.0017),
      (u,i,j)=>j===0 ? (i===3||i===4?'#403530':'#bca08a')
        : ['','#482e28','#c99576','#9f7056'][j],true);
    sheet(m,7,[0,1],(u,v)=>onFace(side*(.011+.041*u),
      .119+.005*sin(PI*u)-.003*u+v*(.0036-.002*u),.0019),'#78513b',true);
    m.tri([side*.003,.062,.108],[side*.01,.062,.103],[side*.007,.064,.108],'#784a3c');
    // A little helix of the ear, the concha in shadow beneath the hair.
    sheet(m,10,[.06,.44,.73,1,1.08,1.09],(a,r)=>[
      side*(r>1.08?.054:.071+.009*sin(PI*r*.81)),.087+r*(.025*cos(a)-.002*sin(a)),
      .004+r*(.013*sin(a)-.005*cos(a))
    ],(a,i,j)=>['#9a624b','#be876b','#d8a684','#b3795f','#aa795d'][j]);
  }
  sheet(m,small?4:10,[-1,-.18,.15,1],(u,r)=>{
    const v=2*u-1, w=1-.96*v*v, x=.021*v;
    const y=.036+w*(.001+r*(r>0?.0036+.002*sin(abs(v)*5):.005));
    return onFace(x,y,.0016+w*(.0045-.0018*abs(r)));
  },(u,i,j)=>['#b46e5c','#743d36','#985548'][j],true);
}

// Hair is combed back from a high forehead, then wound under at the nape.
// Highlights follow locks of hair through the turn instead of a painted stripe.
function hair(m,small,second=false) {
  function cap(a,t) {
    const c=cos(a), root=.113+.065*c-.014*c*c+.002*sin(7*a);
    if (t<0) return [.054*sin(a),root+.005,.002+.058*c];
    const f=cos(t*PI/2), r=f+.21*sin(PI*t);
    const w=a+.23*t*sin(a)+.07*t*t;
    const relief=1+.018*sin(24*a+.8*sin(5*a)+t)+.008*cos(37*a-2*t);
    return [.082*r*sin(w)*relief, mix(root,.223,sin(PI*t/2)),.002+.097*r*cos(w)*relief];
  }
  const gold=small ? (second?[86,65,49]:[126,98,67]) : [99,83,64];
  const gleam=(a,i,j)=>mul(gold,(.91+.13*sin(9*a)+.15*sin(24*a+.8*sin(5*a))+
    .09*cos(4.8*i))*(j===0?.51:j===1?.61:j===2?.73:1));
  sheet(m,small?18:72,small?[-1,0,.21,.47,.74,.995]:
    [-1,0,.06,.15,.26,.39,.52,.65,.78,.9,.995],cap,gleam);
  if (!small) {
    for (let k=0;k<26;k++) {
      const a=tau*(k+.19*sin(k*4))/26, start=.055+.15*(.5+.5*sin(k));
      sheet(m,1,seq(6),(u,f)=>{
        const t=mix(start,.87+.09*cos(k*3),f);
        const p=cap(a+.032*sin(f*5+k)+(u-.5)*(.004+.027*sin(PI*f)),t);
        return add(p,mul(unit(sub(p,[0,.131,0])),.0018));
      },(u,i,j)=>mul(k%4?[155,130,91]:[66,52,41],.78+.19*sin(j*.68+k)),true);
    }
  }
  if (small && second) return;
  function coil(a,t) {
    const h=(t-.5)*PI, r=cos(h)*(1+.046*sin(16*a+.9*t)+.021*cos(9*a));
    const b=a+.74*t+.15*sin(PI*t);
    return [.062*r*sin(b),.049+.045*sin(h)+.004*r*sin(b),-.094+.054*r*cos(b)];
  }
  sheet(m,small?10:48,small?[.01,.3,.68,.99]:[.005,.1,.21,.35,.5,.64,.78,.9,.995],
    coil,(a,i,j)=>mul(gold,(.83+.16*sin(16*a)+.15*sin(7*a)+.08*cos(5*i))*
      (small ? .82 : .63+.47*sin(.4*j-.48))));
  if (!small) {
    for (let k=0;k<11;k++) {
      sheet(m,1,seq(4),(u,t)=>{
        const a=1.5+k*.27+.044*u*sin(.15+2.8*t);
        const p=coil(a,mix(.23+.12*sin(k),.94,t));
        return add(p,mul(unit(sub(p,[0,.056,-.089])),.0016));
      },(u,i,j)=>mul([155,127,93],.69+.28*sin(.6*j+1.4*k)),true);
    }
  }
}

// Two related bands of jet embroidery. The bertha follows a deep arc across
// the back, the peplum a shallower one over the hips. Both have a rolled edge.
function collar(a,t) {
  const c=cos(a), scallop=.0016*sin(24*a)*t*t;
  const w=.122+.067*t+.004*sin(PI*t), depth=.084+.037*t+.005*sin(PI*t);
  return [w*sin(a),1.415-.024*t-(.061+.057*t-.009*c)*c*c+scallop,
    depth*c+(.003+.012*t)*c*c];
}
function peplum(a,t) {
  const c=cos(a), f=.015*sin(t*PI)+.004*t+.002*sin(13*a+t);
  return [(.145+f)*sin(a),.967-.09*t-.023*c*c+.002*sin(26*a)*t*t,
    (.118+f)*c-.005];
}
function embroidery(m,shape) {
  const rows=[0,.065,.14,.28,.5,.72,.83,.92,1];
  sheet(m,64,rows,shape,(a,i,j)=>{
    const shade=[.65,1.22,.8,1.02,.96,1.23,.68,.88][j];
    return mul([49,39,41],shade*(1+.16*cos(i*2.7+j*1.4)+.08*sin(7*a)));
  });
  // Stitch the 64-point lace to the 32-point neckline and waist without
  // slivers of the landscape showing through the finer arc.
  for (const t of shape===collar ? [0,1] : [0]) {
    for (let i=0;i<64;i+=2) {
      m.tri(shape(tau*i/64,t),shape(tau*(i+1)/64,t),shape(tau*(i+2)/64,t),'#271f23');
    }
  }
  function setting(a,t) {
    const p=shape(a,t);
    const u=unit(sub(shape(a+.005,t),shape(a-.005,t)));
    const v=unit(sub(shape(a,t+.005),shape(a,t-.005)));
    const n=unit(cross(v,u));
    return [add(p,mul(n,.0016)),u,v,n];
  }
  for (const [count,t,width] of [[48,.1,.0044],[24,.475,.0082],[64,.927,.0057]]) {
    for (let i=0;i<count;i++) {
      const a=tau*(i+.18)/count;
      const [p,u,v,n]=setting(a,t);
      const r=width*(1+.13*cos(i*8.87)), cap=add(p,mul(n,r*.88));
      const edge=[add(p,mul(u,-r)),add(p,mul(v,-r)),add(p,mul(u,r)),add(p,mul(v,r))];
      const col=mul(count===24?[134,101,84]:[172,158,147],.82+.24*sin(i*4.4+t)+.1*cos(i));
      for (let k=0;k<4;k++) m.tri(edge[k],edge[(k+1)%4],cap,mul(col,[1.25,.84,.4,.63][k]));
      if (count===24) {
        // Paired, slanted stitches around each bronze centre.
        for (const sign of [-1,1]) {
          const [q,x,y]=setting(a+.073*sign,t);
          const top=add(q,mul(x,.004*sign)), base=add(q,mul(x,-.003*sign));
          m.tri(q,add(top,mul(y,.012)),base,'#81695c');
          m.tri(q,base,add(top,mul(y,-.012)),'#a6907b');
        }
      }
    }
  }
}

function corsage(m) {
  const neck=[[1.533,.047,.05,.007],[1.485,.043,.046,.005],
    [1.459,.047,.05],[1.443,.06,.056],[1.43,.089,.069],null];
  sheet(m,32,neck,(a,r)=>r ? oval(a,r) : collar(a,0),
    (a,i,j)=>mul(flesh,[.69,.83,.96,1,.98][j]*(1+.025*cos(5*a))));
  const shape=[null,[.994,.132,.11,-.004],[1.04,.109,.092,-.002],
    [1.086,.092,.079],[1.12,.089,.076,.003],[1.163,.099,.081,.007],
    [1.209,.115,.094,.012],[1.237,.128,.106,.014],.46,.78,.96,1];
  sheet(m,32,shape,(a,r,i,j)=>{
    if (!r) return peplum(a,0);
    const p=j<8 ? oval(a,r) : blend(oval(a,shape[7]),collar(a,1),r);
    const seam=r===1 ? 0 : .002*sin(8*a+.2*j);
    p[0]+=seam*sin(a);
    p[2]+=seam*cos(a)+(j>7 ? .011*max(0,cos(a))*sin(PI*r) : 0);
    return p;
  },(a,i,j)=>mul(ink,(.96+.12*sin(8*a)+.09*sin(5*a)+.045*cos(6*a+j))*(j>=9?.76:1)));
  embroidery(m,collar);
  embroidery(m,peplum);
}

function foldedArms(m) {
  for (const s of [-1,1]) {
    const y=1.205+.034*s, z=.163+.013*s;
    const path=[
      [.14,1.392,0,.019],[.145,1.369,0,.042,.051],[.146,1.331,.003,.045,.05],
      [.149,1.268,.01,.041,.046],[.151,1.213,.026,.042,.047],
      [.15,1.178,.047,.045],[.143,1.164,.078,.044,.039],
      [.124,mix(1.163,y,.27),.115,.04,.037],[.086,mix(1.163,y,.56),.14,.036],
      [.047,mix(1.163,y,.79),z-.002,.031],[.006,y-.004,z+.003,.027],
      [.001,y-.003,z+.003,.029],[-.016,y,z,.028],[-.02,y,z,.024]
    ];
    // A fixed diagonal guide keeps the sleeve's weave continuous round the elbow.
    sweep(m,14,path.map(([x,...r])=>[s*x,...r]),(a,i,j)=>{
      if (j>=10) return j===11 ? (i%2?'#503d3a':'#695550') : '#382e35';
      return mul(ink,1.03+.17*cos(5*a+.6*j)+.12*sin(3*a)+.065*cos(j*2));
    },[s,1,.2]);
    const hand=(x,h,d,r,b)=>[s*x,y+h,z+d,r,b];
    sweep(m,8,[hand(-.014,0,0,.022,.015),hand(-.045,.004,.001,.025,.016),
      hand(-.073,.01,-.004,.03,.015),hand(-.097,.012,-.011,.027,.011)],flesh,Y);
    for (let k=0;k<4;k++) {
      const dy=.012+(k-1.5)*.012, reach=[.048,.058,.062,.055][k];
      sweep(m,6,[hand(-.089,dy,-.009,.0068),hand(-.113,dy+.002,-.017,.0064),
        hand(-.09-reach*.82,dy+.001,-.03,.0058),
        hand(-.09-reach,dy-.004,-.046,.0047),hand(-.09-reach,dy-.007,-.05,.001)],
        mul(flesh,.93+.024*k),Y);
    }
    sweep(m,6,[hand(-.049,.019,.002,.011),hand(-.067,.034,-.001,.01),
      hand(-.088,.045,-.011,.008),hand(-.101,.046,-.022,.004)],'#bc9172',Y);
  }
}

// A bias-cut skirt. Each side of the silk is supported by the nearest knee
// and instep, but floats clear between them and trails the moving pelvis.
function skirt(m,g) {
  const levels=[0,.012,.026,.07,.14,.23,.34,.45,.56,.67,.77,.86,.94,1];
  const {steps,s,c,bob,sway,hipTurn,still}=g;
  function flutes(a,t) {
    const b=a+.045*sin(3*a+t*4)-.045*t;
    return .69*sin(11*b+.46*sin(4*b))+.32*cos(17*b+1.2*t)+.24*sin(6*b-.8*t);
  }
  sheet(m,64,levels,(a,t)=>{
    const turn=hipTurn*t*t+.11*(1-t)*s;
    const l=sin(a+turn), f=cos(a+turn), nearest=.5+.5*Math.tanh(3.4*l);
    const wave=flutes(a,t), height=.052+.022*f+.01*wave+
      (still ? 0 : .018*(1+sin(3*a)*s)+.027*max(0,-s*l));
    const y=mix(height,.931+bob,t), lift=(1-t)**2;
    const support=steps.map(({ankle,knee,hip})=>{
      const z=y<knee[1] ? mix(ankle[2],knee[2],clamp((y-ankle[1])/(knee[1]-ankle[1]))) :
        mix(knee[2],hip[2],clamp((y-knee[1])/(hip[1]-knee[1])));
      return f>0 ? max(0,z-.045) : min(0,z+.045);
    });
    // A little transverse tension bridges the two shins at full extension.
    const reach=f>0 ? max(...support) : min(...support);
    const push=still ? 0 : mix(mix(support[0],support[1],nearest),reach,.24)*abs(f)**.7;
    const pleat=(.008+.016*(1-t))*wave;
    const w=.141+.06*(1-t)+.034*lift+pleat;
    const d=.11+.089*(1-t)+.024*lift+pleat;
    return [sway*t+.027*lift*c+w*l,y,d*f-.007-.031*lift+push];
  },(a,i,j)=>{
    const t=levels[j], crest=flutes(a+.041,t);
    const light=.92+.32*crest+.29*max(0,crest)**2+.055*cos(13*a+3*t);
    return mul(j===1?[31,28,34]:ink,light*(j===0?.74:j===12?.79:1));
  });
}

export function woman(m,phase) {
  const g=gait(phase);
  legs(m,g,false);
  skirt(m,g);
  const body=frame(m,[0,1.02,0],[g.sway,1.02+g.bob,0],.085*g.c,.012,-.024*g.s);
  corsage(body);
  foldedArms(body);
  const head=frame(body,O,[0,1.477,.002],-.036-.058*g.c,.025+.012*g.s,.014*g.s);
  portrait(head,false);
  hair(head,false);
}

// The two figures carry the same rigid rails. Their shoulders yield to the
// rhythm of walking, but the fingers stay closed around the moving handles.
function attendant(m,g,rear,rail) {
  const {sway,bob,steps,s,c}=g;
  const forward=rear?.036:.049;
  legs(m,g,true);
  const rows=[
    [.591,.189,.166,-.016],[.604,.187,.165,-.015],[.644,.186,.16,-.014],
    [.745,.164,.139,-.009],[.89,.152,.127,-.003],[1.038,.125,.109,.008],
    [1.13,.114,.099,.013],[1.245,.133,.12,.026],[1.323,.151,.104,.034],
    [1.375,.17,.08,forward],[1.402,.142,.067,forward],[1.414,.065,.052,forward]
  ];
  function tunic(a,[h,width,depth,center]) {
    const t=clamp((.95-h)/.36), f=cos(a), l=sin(a);
    const fold=.009*sin(8*a+h*4)+.006*sin(5*a-h*7)+.004*cos(11*a+h*4);
    const knee=mix(steps[0].knee[2],steps[1].knee[2],.5+.5*l);
    const stride=max(0,steps[0].knee[2],steps[1].knee[2]);
    const move=t*(.69*knee+.31*f*stride-.018);
    const edge=t*t*(.029*sin(3*a+.4)+.035*f+.038*f*f+.033*c*l);
    return [sway+(width+fold+.015*t)*l+.011*s*t,h+bob+edge-.027*Number(rear)*t,
      center+(depth+fold)*f+move];
  }
  sheet(m,24,rows,tunic,(a,i,j)=>{
    const glint=.943+.056*sin(8*a+rows[j][0]*4)+.036*sin(5*a-rows[j][0]*7);
    return mul(j===0||j===9?[235,222,202]:[220,209,196],glint);
  });
  // The overfold of the chiton is pinned at a shoulder and crosses the ribs.
  sheet(m,6,seq(7),(u,t)=>{
    const j=10-5*t, i=Math.floor(j);
    const a=(rear?-1:1)*(-1.06+2.31*t+(u-.5)*.76);
    const p=blend(tunic(a,rows[i]),tunic(a,rows[i+1]),j-i);
    return add(p,mul([sin(a),0,cos(a)],.007+.011*sin(PI*u)**2+.004*sin(4*PI*u)));
  },(u,i)=>['#c6b9aa','#efe1cc','#e2d3bd','#d6c6b5','#efe3ce','#eadbc7'][i],true);
  sheet(m,12,[[1.401+bob,.068,.054,forward,sway],[1.44+bob,.049,.049,forward+.004,sway],
    [1.476+bob,.042,.043,forward+.012,sway],[1.536+bob,.046,.05,forward+.019,sway]],
    oval,(a,i,j)=>mul(umber,j===2?.86:1));
  for (const side of [-1,1]) {
    const hold=rear?.069:-.081;
    const arm=[
      [sway+.123*side,1.399+bob,forward,.023],
      [sway+.146*side,1.371+bob,forward,.04,.047],
      [sway+.157*side,1.31+bob,forward-.01,.039,.043],
      [sway+.166*side,1.22+bob,hold*.37,.035,.04],
      [sway+.177*side,1.098+bob,hold*.64-.036,.029,.034],
      [sway*.6+.185*side,1.044+bob,hold*.83-.027,.031,.034],
      [sway*.35+.19*side,.964+bob,hold-.012,.029,.033],
      [.198*side,rail+.065,hold,.019,.023],
      [.199*side,rail+.028,hold,.026,.037],
      [.204*side,rail-.002,hold,.027,.04],
      [.198*side,rail-.027,hold,.022,.032],
      [.184*side,rail-.031,hold,.009,.023]
    ];
    sweep(m,8,arm,(a,i,j)=>mul(umber,(side<0?.96:1.03)*(j===9?.87:1)));
    sweep(m,5,[[side*.187,rail+.038,hold+.009,.012],[side*.169,rail+.02,hold+.024,.01],
      [side*.174,rail-.004,hold+.019,.007]],flesh);
  }
  const head=frame(m,O,[sway,1.478+bob,forward+.021],rear?-.085:.027,rear?.16:.235);
  portrait(head,true);
  hair(head,true,rear);
}

function bier(m,g,rail) {
  m.quad([-.8,rail,-.192],[.8,rail,-.192],[.8,rail,.192],[-.8,rail,.192],'#917e6b');
  for (const side of [-1,1]) {
    const z=.197*side;
    sweep(m,6,[[.8*side,rail,-.192,.016],[.8*side,rail,.192,.016]],'#7a6147',Y);
    sweep(m,8,[[-1.161,rail,z,.005],[-1.153,rail,z,.02],[-1.125,rail,z,.017],
      [1.125,rail,z,.017],[1.153,rail,z,.02],[1.161,rail,z,.005]],
      (a,i,j)=>j===2?'#675135':'#97704b',Y);
  }
  // One continuous cut of linen from one selvedge over the crest to the
  // other. The long triangular lappet hangs at the head of the litter.
  const fall=[-1,-.973,-.85,-.68,-.53,-.46,-.39,-.3,-.2,-.1,0,.1,.2,.3,.39,.46,.53,.68,.85,.973,1];
  const mound=(t,at,width)=>Math.exp(-(((t-at)/width)**2));
  sheet(m,36,fall,(t,v)=>{
    const w=abs(v), side=Math.sign(v), hanging=clamp((w-.46)/.54);
    const end=(2*t-1)**6, diagonal=t+.055*w+.027*sin(6*t+g.s);
    const folds=.017*sin(13*PI*diagonal)+.009*sin(22*PI*diagonal+v*2);
    const crest=.087+.147*mound(t,.218,.158)+.063*mound(t,.51,.24);
    const tail=mound(t,v<0?.233:.32,.118);
    const hem=.172+.308*tail+.074*mound(t,.79,.115)-.084*end+.016*sin(20*t+v);
    const height=crest*cos(min(1,w/.46)*PI/2)*(1-.81*end);
    const wave=.025*sin(8*t+g.s*1.6)*hanging;
    const x=(2*t-1)*(.83+.083*w)+hanging*(.022*g.c+.061*tail)+folds*w;
    const y=rail+.042+height-hanging*hem+folds*(1-.75*hanging)+wave;
    const z=side*((.239+.011*sin(6*t))*sin(min(1,w/.50)*PI/2)+
      .046*hanging+.042*tail*hanging+folds*w+wave);
    return [x,y,z];
  },(t,i,j)=>{
    const v=abs(fall[j]), f=sin(13*PI*(t+.055*v));
    const linen=v>.52 ? [205,193,179] : [225,214,198];
    return mul(linen,.972+.049*f+.026*cos(i*2.2+j*.47)+(j===0||j===19?.034:0));
  },true);
}

export function bearers(m,phase) {
  const g=gait(phase), rail=.756+.85*g.bob;
  attendant(frame(m,O,[-1.06,0,0],-PI/2),g,false,rail);
  attendant(frame(m,O,[1.06,0,0],-PI/2),g,true,rail);
  bier(m,g,rail);
}
