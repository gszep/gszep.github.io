import {start,doors,height,push,procession,tread,sapling} from './land.js';
import {tau,mix,smooth,clamp} from './mesh.js';

const {sin,cos,atan2,hypot}=Math;
const turn=(from,to)=>atan2(sin(to-from),cos(to-from));
const ready=(x,z)=>push(x,z,.229,true);

function clear(x,z,X,Z) {
  const steps=Math.ceil(hypot(x-X,z-Z)*6);
  for(let i=1;i<=steps;i++) if(!ready(mix(x,X,i/steps),mix(z,Z,i/steps))) return false;
  return true;
}

// Paths are only planned on a tap. Sample finely enough that each small plaster
// door spans two or more nodes even after accounting for the woman's width.
export function route(x,z,X,Z) {
  if(clear(x,z,X,Z)) return [[X,Z]];
  const step=.24;
  const open=[],seen=new Map();
  function visit(i,j,from,cost) {
    const key=i*4096+j;
    if((seen.get(key)??Infinity)<=cost) return;
    const a=x+i*step,b=z+j*step;
    if(from&&!ready(a,b)) return;
    const dist=hypot(X-a,Z-b);
    const node={i,j,a,b,cost,dist,key,from,score:cost+dist*1.16};
    seen.set(key,cost);
    let l=0,r=open.length;
    while(l<r) { const m=(l+r)>>1; if(open[m].score>node.score) l=m+1;else r=m; }
    open.splice(l,0,node);
  }
  visit(0,0,null,0);
  let best=open[0];
  for(let n=0;open.length && n<5500;n++) {
    const p=open.pop();
    if(p.cost>seen.get(p.key)) continue;
    if(p.dist<best.dist) best=p;
    if(p.dist<.157) break;
    if(n%6===0 && clear(p.a,p.b,X,Z)) { best={a:X,b:Z,from:p}; break; }
    for(let i=-1;i<=1;i++) for(let j=-1;j<=1;j++) {
      if(i||j) visit(p.i+i,p.j+j,p,p.cost+(i&&j?.33941:step));
    }
  }
  const list=[];
  while(best.from) {
    if(list.length>1&&clear(best.a,best.b,...list[1])) list.shift();
    list.unshift([best.a,best.b]); best=best.from;
  }
  return list;
}

export class Walk {
  constructor(){this.reset();}
  reset(day=0) {
    [this.x,this.z]=start;
    this.yaw=.32;this.heading=this.yaw;this.tilt=0;
    this.hike=0;this.step=0;this.clock=0;this.still=true;
    this.day=day;this.flash=0;this.crossing=0;this.path=[];
    this.ease=0;this.ground=0;this.weight=0;
  }
  view(aspect) {
    const ease=this.ease, portrait=1-smooth(.49,1.29,aspect);
    // Look across the garden gate, then move in behind the walker.
    const focal=mix(1.02-.21*portrait,.882-.159*portrait,ease);
    const horizon=mix(.297,.322,ease)+this.tilt;
    const dist=mix(5.83-1.12*portrait,4.17-.62*portrait,ease);
    const y=this.ground+mix(3.42,2.758,ease);
    const s=sin(this.yaw), c=cos(this.yaw);
    const [x,z,a]=procession(this.hike,this.day);
    return {
      eye:[this.x-dist*s,y,this.z-dist*c,this.yaw],
      lens:[focal*2/aspect,focal*2,0,1-2*horizon],
      time:[this.clock,this.hike,this.day,this.flash],hero:[this.x,tread(this.x,this.z),this.z,this.heading],
      partner:[x,height(x,z),z,a],dist,scale:1,
      pose:this.step,weight:this.weight,gait:this.hike*.247/1.12,
    };
  }
  aim(u,v,aspect) {
    const {eye,lens}=this.view(aspect);
    const fx=(u*2-1-lens[2])/lens[0],fy=(1-v*2-lens[3])/lens[1];
    const s=sin(this.yaw),c=cos(this.yaw);
    const dx=s+c*fx, dz=c-s*fx;
    let dist=125;
    for(let k=1;k<125;k+=.14) {
      if(eye[1]+k*fy<=height(eye[0]+k*dx,eye[2]+k*dz)){dist=k;break;}
    }
    let X=eye[0]+dx*dist,Z=eye[2]+dz*dist;
    // A finger on the thin crown means "past the tree", not "stop on its
    // trunk". The route finder chooses the open side of the little island.
    const t=(sapling[1]-eye[2])/dz;
    const y=eye[1]+fy*t;
    if(dz>.87 && this.z<sapling[1] && Math.abs(eye[0]+dx*t-sapling[0])<.84 && y>-.08 && y<sapling[2]) {
      const [a]=procession(this.hike+39-this.z,this.day);
      X=clamp(a+(this.day?-.72:.72),-4.9,4.9);
      Z=39;
    }
    // Even a small distant arch is an easy finger target. Walk *through*, not
    // merely to the threshold; the player can always interrupt with a direction.
    let best=.054;
    for(const [a,b,h] of doors) {
      const x=a-eye[0],z=b-eye[2],d=x*s+z*c;
      if(d<=0)continue;
      const error=hypot(((x*c-z*s)/d-fx)*lens[0]*.5,((height(a,b)+h*.45-eye[1])/d-fy)*lens[1]*.5);
      if(error<best) {X=a;Z=b+Math.sign(b-this.z)*.47;best=error;}
    }
    this.path=route(this.x,this.z,X,Z);
  }
  update(dt,input) {
    this.clock+=dt;
    if(this.crossing) {
      this.crossing+=dt;
      if(this.crossing>=.56) {
        this.reset(1-this.day);
        this.flash=1;
      } else this.flash=smooth(0,.56,this.crossing);
      return;
    }
    if(this.flash>0) { this.flash=Math.max(0,this.flash-dt*.78); if(this.flash>.62) return; }
    this.yaw+=input.turn*dt*1.69;
    const s=sin(this.yaw),c=cos(this.yaw);
    let dx=c*input.x+s*input.z,dz=c*input.z-s*input.x;
    let mag=hypot(dx,dz), target;
    if(mag>.001||input.turn) this.path=[];
    let length=Math.min(1,mag)*dt*(input.run?4.78:2.48);
    while(this.path.length) {
      const [X,Z]=this.path[0];
      dx=X-this.x;dz=Z-this.z;mag=hypot(dx,dz);
      if(mag<.061) {this.path.shift();mag=0;continue;}
      target=atan2(dx,dz);
      this.yaw+=clamp(turn(this.yaw,target),-dt*1.24,dt*1.24);
      length=Math.min(mag,2.48*dt);
      break;
    }
    this.still=true;
    if(mag>.001) {
      target=atan2(dx,dz);
      this.heading+=turn(this.heading,target)*(1-Math.exp(-12*dt));
      const n=Math.ceil(length/.063);
      const [oldX,oldZ]=[this.x,this.z];
      for(let i=0;i<n;i++) {
        [this.x,this.z]=push(this.x+length*dx/(n*mag),this.z+length*dz/(n*mag));
      }
      const d=hypot(this.x-oldX,this.z-oldZ);
      if(d>.00001) {
        this.hike+=d;this.step+=d/(input.run?2.11:1.71);
        this.still=false;
        for(const [x,z,h] of doors) {
          if(Math.abs(x-this.x)<h*.236 && (oldZ-z)*(this.z-z)<=0) this.crossing=.001;
        }
        if(this.z>122||this.z< -38||Math.abs(this.x)>54) this.crossing=.001;
      } else this.path=[];
    }
    this.ease=smooth(0,4.75,this.hike);
    this.weight=clamp(this.weight+(this.still?-1:1)*dt*6.2);
    this.ground=mix(this.ground,height(this.x,this.z),1-Math.exp(-dt*12));
    if(Math.abs(this.yaw)>tau*2) this.yaw%=tau;
  }
}
