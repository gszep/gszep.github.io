// Distances are measured in seconds at the pack's cruising speed. Leaving the
// display out of the course keeps the same jump windows in both orientations.
export const rails=[3.5,6.46,8.97,12.21,14.77,17.13,20.48];
export const finish=23;
export const flight=1.12;
const pace=[1.35,1.58,1.24,1.72];
export function stride(id,distance){
  return Math.floor(distance*pace[id]*8+id*1.94)%8;
}
export const clamp=x=>Math.min(1,Math.max(0,x));
export function ease(x){
  x=clamp(x);
  return x*x*(3-2*x);
}

export function race(player,random=Math.random){
  // Everyone has a different stride and a few awkward fences. A clean round
  // can win with any drawing; the pace between obstacles is deliberately close.
  const field=Array.from({length:4},(_,id)=>{
    const leads=rails.map(()=>.37+.36*random());
    if(id!==player){
      const fences=rails.map((_,i)=>i);
      const faults=1+((id-player+4)%4-1+Math.floor(2*random()))%3;
      for(let j=0;j<faults;j++){
        leads[fences.splice(Math.floor(random()*fences.length),1)[0]]=random()>.6?1.11:.04;
      }
    }
    return {id,leads,phase:random()*6.28,distance:0,pace:0,rail:0,clears:0,
            air:0,stumble:0,kick:0,rank:0,passedAt:[],cleared:[]};
  });
  const order=[];
  let time=0;
  function leap(h){
    if(h.air || h.stumble || h.rank)return false;
    h.air=flight;
    return true;
  }
  function step(dt){
    time+=dt;
    const arrivals=[];
    for(const h of field){
      const left=rails[h.rail]-h.distance;
      if(h.id!==player && left>0 && left<h.leads[h.rail])leap(h);
      h.air=Math.max(0,h.air-dt);
      h.kick=Math.max(0,h.kick-dt);
      h.stumble=Math.max(0,h.stumble-dt);
      const speed=1+.042*Math.sin(time*1.51+h.phase)+h.pace;
      const previous=h.distance;
      h.distance+=dt*speed;
      h.pace*=Math.exp(-dt*2.5);
      if(h.distance>=rails[h.rail]){
        h.passedAt.push(time);
        h.rail++;
        const success=h.air>.115 && h.air<flight-.12;
        h.cleared.push(success);
        if(success){
          h.clears++;
          h.pace+=.19;h.kick=.57;
        }else{
          h.air=0;h.pace-=.43;h.stumble=.46;
        }
      }
      if(!h.rank && h.distance>=finish){
        h.arrival=time-dt+(finish-previous)/speed;
        arrivals.push(h);
      }
    }
    arrivals.sort((a,b)=>a.arrival-b.arrival);
    for(const h of arrivals)h.rank=order.push(h);
  }
  return {field,order,player,get time(){return time;},
    jump:()=>leap(field[player]),
    advance(dt){
      // Resolve contacts in course time even on a dropped animation frame.
      while(dt>0 && order.length<4){
        const slice=Math.min(dt,1/120);
        step(slice);dt-=slice;
      }
    }
  };
}
