import {PI,cos,sin,hypot,mix,turn,smooth,clamp,min,max,sqrt,plus,sub,mul,unit,cross} from './tools.js';

// An irregular circuit through the open avenues. Resampling the spline by
// arc length keeps each planted foot at a fixed address even on the bends.
const corners=[
  [0,0],[4,34],[42,78],[104,86],[168,45],[183,-38],[131,-87],
  [68,-115],[15,-179],[-74,-190],[-134,-137],[-157,-38],[-126,48],
  [-78,46],[-53,-18],[-24,-55],[-2,-35]
];
const tape=[];
function makeTape() {
  const point=k=>corners[(k+corners.length)%corners.length];
  let total=0;
  for(let k=0;k<=corners.length*80;k++){
    const j=Math.floor(k/80), t=k/80-j;
    const interpolate=(a,b,c,d)=>.5*(2*b+t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-a-3*c+d))));
    const pos=[0,1].map(i=>interpolate(...[j-1,j,j+1,j+2].map(n=>point(n)[i])));
    if(k)total+=hypot(pos[0]-tape[k-1].x,pos[1]-tape[k-1].z);
    tape.push({x:pos[0],z:pos[1],d:total});
  }
  return total;
}
export const length=makeTape();
const period=8.1, stride=length/23;
export const journey=period*23;
export function path(d) {
  d=((d%length)+length)%length;
  let a=0,b=tape.length-1;
  while(b-a>1){
    const m=(a+b)>>1;
    if(tape[m].d<=d)a=m;else b=m;
  }
  const p=tape[a],q=tape[b],f=(d-p.d)/(q.d-p.d);
  return {x:mix(p.x,q.x,f),z:mix(p.z,q.z,f),
    yaw:Math.atan2(q.x-p.x,q.z-p.z)};
}
function heading(d,gap) {
  const a=path(d-gap),b=path(d+gap);
  return Math.atan2(b.x-a.x,b.z-a.z);
}
export function walker(time) {
  const d=time*stride/period;
  const p=path(d);
  p.yaw=heading(d,10);
  p.d=d;
  return p;
}

// Rigid transforms stored as three rows in a compact vertex uniform block.
const yaw=t=>[cos(t),0,sin(t),0, 0,1,0,0, -sin(t),0,cos(t),0];
const nod=t=>[1,0,0,0, 0,cos(t),-sin(t),0, 0,sin(t),cos(t),0];
const tilt=t=>[cos(t),-sin(t),0,0, sin(t),cos(t),0,0, 0,0,1,0];
const apply=(m,[x,y,z])=>[0,4,8].map(i=>m[i]*x+m[i+1]*y+m[i+2]*z+m[i+3]);
function anchor(m,src,dst) {
  const d=sub(dst,apply(m,src));
  m[3]+=d[0];m[7]+=d[1];m[11]+=d[2];return m;
}
function combine(a,b,...rest) {
  const m=[];
  for(let j=0;j<12;j+=4)for(let i=0;i<4;i++)
    m.push(a[j]*b[i]+a[j+1]*b[i+4]+a[j+2]*b[i+8]+(i===3?a[j+3]:0));
  return rest.length?combine(m,...rest):m;
}
function limb(from,to,side,origin) {
  const up=unit(sub(from,to)),forward=unit(cross(side,up)),right=cross(up,forward);
  const mat=[];
  for(let i=0;i<3;i++)mat.push(right[i],up[i],forward[i],0);
  return anchor(mat,origin,from);
}
function step(d,phase,sign) {
  // Heel, sole and toe successively bear the weight. Keep the pivot
  // in place while the back of the foot peels away from the pavement.
  const contact=d+(.246-phase)*stride;
  const target=s=>{
    const a=path(s), angle=heading(s,9);
    return [a.x+sign*3.34*cos(angle),a.z-sign*3.34*sin(angle),angle+sign*.058];
  };
  const A=target(contact),B=target(contact+stride), f=clamp((phase-.565)/.435);
  const swing=smooth(f);
  const turnAngle=turn(A[2],B[2],swing);
  const pitch=.59*smooth((phase-.437)/.17)*(1-smooth((phase-.65)/.25))
    -.136*(smooth((phase-.81)/.16)+1-smooth(phase/.079));
  const shoe=combine(yaw(turnAngle),nod(pitch));
  const pivot=pitch>=0?9.29:-3.5;
  const offset=sub(apply(yaw(turnAngle),[0,0,pivot]),apply(shoe,[0,-4,pivot]));
  const lift=sin(f*PI)**2;
  const ankle=plus([mix(A[0],B[0],swing)+sign*lift*.83*cos(turnAngle),lift*5.1,
    mix(A[1],B[1],swing)-sign*lift*.83*sin(turnAngle)],offset);
  return {ankle,shoe:anchor(shoe,[sign*5.2,4,0],ankle),turnAngle};
}

export function pose(time,out,echo=false) {
  const p=walker(time),a=p.yaw;
  const cycle=time/period+.023, t=cycle*2*PI;
  const sway=sin(t-.13)*1.46;
  const x=p.x+sway*cos(a),z=p.z-sway*sin(a);
  const pelvic=combine(yaw(a-.129*cos(t-.19)),tilt(-.055*sin(t)),nod(.018));
  const legs=[-1,1].map(s=>{
    const hip=[s*5.2,50,0];
    return {s,hip,offset:apply(pelvic,[hip[0],0,0]),...step(p.d,(cycle+(s>0?1:1.5))%1,s)};
  });
  let h=49.04-.69*cos(t*2-.43);
  for(const {ankle,offset} of legs) {
    const gap=hypot(x+offset[0]-ankle[0],z+offset[2]-ankle[2]);
    h=min(h,sqrt(max(1,45.96**2-gap**2))+ankle[1]-offset[1]);
  }
  const bones=[];
  bones[0]=anchor(pelvic,[0,50,0],[x,h,z]);
  const chest=combine(yaw(a+.104*cos(t-.28)),tilt(.044*sin(t+.55)),nod(.035+.013*sin(t)));
  bones[1]=anchor(chest,[0,58,0],apply(bones[0],[0,58,0]));
  const look=turn(a,heading(p.d+14,12),.55)+.133*sin(.39*t+.46);
  const head=combine(yaw(look),nod(-.112-.042*sin(.48*t)),tilt(-.047+.046*sin(.71*t)));
  bones[2]=anchor(head,[0,84.4,0],apply(bones[1],[0,84.4,0]));
  for(const {s,ankle,shoe,turnAngle,hip} of legs) {
    const base=s<0?3:9;
    const top=apply(bones[0],hip);
    const line=sub(ankle,top),dist=hypot(...line),down=unit(line);
    const dir=turn(a,turnAngle,.54)+s*.084,ref=[cos(dir),0,-sin(dir)];
    const axis=unit(cross(down,ref));
    const run=dist/2;
    const knee=plus(plus(top,mul(down,run)),mul(axis,sqrt(max(0,23**2-run**2))));
    const bend=cross(axis,down);
    bones[base]=limb(top,knee,bend,hip);
    bones[base+1]=limb(knee,ankle,bend,[s*5.2,27,0]);
    bones[base+2]=shoe;
    const anchorArm=[s*13.53,78,0],elbow=[s*13.9,62,0],hand=[s*12.5,48,0];
    const swing=s*cos(t-.38);
    const upper=combine(chest,tilt(s*(.06+.037*sin(t+.4)*s)),nod(.287*swing+.049));
    bones[base+3]=anchor(upper,anchorArm,apply(bones[1],anchorArm));
    const lower=combine(upper,nod(-.241-.068*s*cos(t-1.26)),tilt(-s*.063));
    bones[base+4]=anchor(lower,elbow,apply(bones[base+3],elbow));
    bones[base+5]=anchor(combine(lower,nod(.137-.084*sin(t)*s)),hand,apply(bones[base+4],hand));
  }
  for(let k=0;k<bones.length;k++) out.set(bones[k],(echo?62:8)*4+12*k);
  if(!echo){
    out.set(legs.flatMap(l=>[l.ankle[0],l.ankle[2]]),20);
    out.set([x,z],24);
  }
  return {p,bones,legs};
}
