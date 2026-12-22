// The tap regions are ensembles rather than pin-sized hotspots. Each name maps
// to a lead actor, listening neighbours and a response in the score.
export const houses={
  staff:    [610,1430,'company','elephant'],
  company:  [1300,1500,'servants','staff'],
  servants: [1800,1550,'company','silver'],
  elephant: [1800,852,'servants','company'],
  silver:   [2550,1210,'beasts','toast'],
  beasts:   [3150,913,'toast','silver'],
  toast:    [3330,1380,'silver','counsel'],
  spring:   [3430,2190,'toast','bread'],
  counsel:  [3810,1240,'fruit','toast'],
  fruit:    [4080,1190,'song','counsel'],
  song:     [4340,1365,'fruit','band'],
  bread:    [4090,1730,'herald','fruit'],
  band:     [3960,411,'cymbals','fruit'],
  cymbals:  [4580,385,'band','mercury'],
  herald:   [4610,1250,'mercury','bread'],
  mercury:  [5110,1250,'herald','cymbals'],
  water:    [6450,1510,'mercury','spring']
};
const itinerary=['elephant','silver','band','mercury','water','company','toast','bread','song','fruit','cymbals','herald','staff','beasts','spring','counsel','servants'];
const smooth=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
const identity=[1,0,0,0];

function pose(t,track){
  const f=t-Math.floor(t);
  let i=1;
  while(i<track.length-1&&track[i][0]<f)i++;
  const l=track[i-1],r=track[i];
  const blend=smooth((f-l[0])/(r[0]-l[0]));
  return [l[1]+blend*(r[1]-l[1]),l[2]+blend*(r[2]-l[2]),l[3]+blend*(r[3]-l[3])];
}
function carry(p,origin,weight,keys){
  const [x,y]=p.pivot,[a,b,h,k]=origin;
  const rad=keys[0]*weight*.01745329252, c=Math.cos(rad),s=Math.sin(rad);
  const u=x*(1-c)+y*s+keys[1]*weight;
  const v=y*(1-c)-x*s+keys[2]*weight;
  return [a*c-b*s,b*c+a*s,h+a*u-b*v,k+b*u+a*v];
}
const accents={toast:.09,fruit:.21,bread:.15,silver:.28,herald:.14,mercury:.15,counsel:.06,company:.2,water:.1,
  elephant:.2,staff:.06,servants:.19,band:.13,cymbals:.29,beasts:.5,spring:.75,song:.04};

export class Stage {
  constructor(cast,score,announce){
    this.cast=cast;
    this.score=score;
    this.announce=announce;
    this.index=new Map(cast.map(p=>[p.id,p]));
    this.time=0;
    this.restart();
  }
  restart(){
    this.marks=[];
    this.seen=new Set();
    this.ensemble=Object.fromEntries(Object.keys(houses).map(name=>[name,{accent:0,clock:0,turn:0,events:[]}]));
    this.finale=null;
    this.score.settle();
  }
  get won(){return this.seen.size>=5;}
  get next(){
    if(this.won) return null;
    return itinerary.find(name=>!this.seen.has(name));
  }
  energy(g){return this.ensemble[g].accent;}
  elapsed(g){return this.ensemble[g].clock;}
  nearest(x,y) {
    let best=Infinity,group;
    for(const [name,[a,b]] of Object.entries(houses)){
      const d=Math.hypot(x-a,(y-b)*1.1);
      if(d<best){best=d;group=name;}
    }
    // The instrument, not just the face, is playable.
    for(const p of this.cast) {
      const [l,t,w,h]=p.box,[a,b,u,v]=p.to;
      // Undo this actor's current transform, not the one in the still print.
      const i=(x-u)*a+(y-v)*b,j=(y-v)*a-(x-u)*b;
      const d=Math.hypot(Math.max(l-i,i-l-w,0),Math.max(t-j,j-t-h,0))+.095*Math.hypot(w,h);
      if(d<best){best=d;group=p.group;}
    }
    if(x>5580) return 'water';
    if(x>2120&&x<2790&&y>900&&y<1330) return 'silver';
    return group;
  }
  call(g,delay,gain,grand=false){
    const e=this.ensemble[g];
    e.events.push({start:this.time+delay,gain,grand});
    if(e.events.length>7)e.events.shift();
  }
  play(g,x,y,r){
    const [a,b,one,two]=houses[g];
    const count=this.ensemble[g].turn++;
    const swap=count%2;
    this.call(g,0,1);
    this.call(swap?two:one,.28+.07*swap,.86);
    this.call(swap?one:two,.76+.16*swap,.68);
    this.score.answer(g,this.seen.size+count);
    this.marks.push({x:x??a,y:y??b,r,time:this.time});
    if(this.marks.length>7)this.marks.shift();
    if(!this.won&&!this.seen.has(g)){
      this.seen.add(g);
      if(this.won){
        this.finale=this.time+1.32;
        this.score.cadence(1.32);
        for(const key of Object.keys(houses)){
          const start=1.48+Math.abs(houses[key][0]-3920)*.00036;
          this.call(key,start,.96,true);
          this.call(key,start+3.36,1,true);
        }
      }
      this.announce(this.seen.size);
    }
  }
  advance(dt,view,still=false){
    this.time+=dt;
    this.marks=this.marks.filter(m=>this.time-m.time<.84);
    for(const group of Object.values(this.ensemble)){
      let intensity=0, speed=0, grand=0, cue=0;
      group.events=group.events.filter(event=>{
        const t=this.time-event.start;
        if(t<0)return true;
        if(t>3.3)return false;
        const a=smooth(t/.22)*smooth((3.3-t)/1.66)*event.gain;
        intensity=Math.max(intensity,a);
        speed=Math.max(speed,a*(event.grand ? .35 : .97)*smooth((2.3-t)/1.1));
        if(event.grand)grand=Math.max(grand,smooth(t/.63)*smooth((3.3-t)/1.14));
        else cue=Math.max(cue,smooth(t/.48)*smooth((1.51-t)/.89)*event.gain);
        return true;
      });
      group.clock+=dt*speed;
      group.accent=intensity;
      group.grand=Math.max(grand,cue*.82);
    }
    const frame=this.epoch=(this.epoch||0)+1;
    const articulate=p=>{
      if(p.frame===frame) return p.to;
      p.frame=frame;
      const group=this.ensemble[p.group];
      const [gx,gy]=houses[p.group];
      const parallax=still?0:Math.tanh((view.x-gx)/690);
      p.from=p.parent?articulate(this.index.get(p.parent)):
        p.depth?[1,0,-p.depth*parallax,-p.depth*.46*Math.tanh((view.y-gy)/620)]:identity;
      const pos=p.phase+(this.time+group.clock)/p.period;
      const amount=1+((p.boost??1.45)-1)*group.accent;
      const keys=pose(pos,p.motion);
      // The closing pair of toasts borrows the full raised pose, then releases
      // the strings back to each person's original tempo without a phase cut.
      if(group.grand&&p.group in accents) {
        const high=pose(p.phase+accents[p.group],p.motion);
        for(let i=0;i<3;i++)keys[i]+=(high[i]-keys[i])*group.grand*.92;
      }
      p.to=still?identity:carry(p,p.from,amount,keys);
      return p.to;
    };
    this.cast.forEach(articulate);
    this.score.step();
  }
}
