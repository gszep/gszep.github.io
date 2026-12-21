// A dry seed has a tiny, noisy attack and dies in milliseconds. Only a
// hard strike on the wall gets the longer, more pitched response.
const pepper=[[2630,.13,.0027],[4110,.24,.0035],[6020,.19,.0024],[8310,.10,.0015]];
const glass=[[3850,.24,.018],[5790,.18,.012],[8940,.09,.007]];

function tick(pcm,rate,offset,gain,rim){
  const pitch=rim?.97+.06*Math.random():.78+.44*Math.random();
  const modes=rim?glass:pepper;
  const end=Math.min(pcm.length-offset,Math.ceil(rate*(rim?.085:.018)));
  let fast=0,slow=0,previous=0;
  const a=1-Math.exp(-2*Math.PI*9500/rate),b=1-Math.exp(-2*Math.PI*2800/rate);
  for(let i=0;i<end;i++){
    const t=i/rate;
    const noise=2*Math.random()-1;
    fast+=a*(noise-fast);slow+=b*(noise-slow);
    // Round off the very top of the noise band; preserve the papery attack.
    const band=fast-slow;
    let wave=(band+previous)*(rim?.24:.8)*Math.exp(-t/.0028);
    previous=band;
    for(const [frequency,level,decay] of modes){
      const f=frequency*pitch;
      if(f<rate*.43)wave+=level*Math.sin(2*Math.PI*t*f)*Math.exp(-t/decay);
    }
    pcm[offset+i]+=gain*wave*(1-Math.exp(-t*18500));
  }
}

// Bake short, irregular showers so dozens of overlapping micro-impacts
// don't each require their own audio graph on the phone. No looping bed.
function bank(ctx,count,spread,rim=false){
  const rate=ctx.sampleRate;
  return Array.from({length:8},()=>{
    const buffer=ctx.createBuffer(1,Math.ceil(rate*(spread+(rim?.085:.018))),rate);
    const pcm=buffer.getChannelData(0);
    for(let i=0;i<count;i++){
      const phase=i===0?0:(i-1+Math.random())/(count-1);
      const at=Math.floor(rate*spread*phase**1.35);
      const gain=(.64+.36*Math.random())*(1-.56*phase)/count**.24;
      tick(pcm,rate,at,gain,rim);
    }
    return buffer;
  });
}

export function sound(){
  let ctx,bus,single,trickle,shower,ring,muted=false,lastRing=-1;
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!ctx){
      ctx=new Audio({latencyHint:'interactive'});
      bus=ctx.createDynamicsCompressor();
      bus.threshold.value=-15;bus.knee.value=12;bus.ratio.value=5;
      bus.attack.value=.002;bus.release.value=.09;
      bus.connect(ctx.destination);
      single=bank(ctx,1,0);
      trickle=bank(ctx,5,.053);
      shower=bank(ctx,15,.135);
      ring=bank(ctx,1,0,true);
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  const active=()=>!muted && !document.hidden && ctx?.state==='running';
  function play(buffers,level,pan){
    const src=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner();
    src.buffer=buffers[Math.floor(Math.random()*buffers.length)];
    src.playbackRate.value=1+(Math.random()-.5)*(buffers===ring?.055:.23);
    gain.gain.value=level;
    panner.pan.value=pan;
    src.connect(gain).connect(panner).connect(bus);
    src.start(ctx.currentTime+Math.random()*.012);
  }
  function impacts(peaks){
    if(!active())return;
    const events=[];
    let strongest=.24,side=0;
    for(let i=0;i<16;i++){
      const wall=peaks[4*i]/127.5,grain=peaks[4*i+1]/127.5;
      const count=peaks[4*i+3],pan=(i-7.5)/10;
      if(wall>strongest){strongest=wall;side=pan;}
      if(!count || grain<=.08)continue;
      const level=Math.min(1.,(grain-.08)**.64)*(.55+.45*Math.min(1,count/9));
      events.push({level,count,pan});
    }
    events.sort((a,b)=>b.level-a.level);
    const voices=Math.min(6,events.length);
    for(const {level,count,pan} of events.slice(0,voices)){
      play(count>10?shower:count>2?trickle:single,.48*level/Math.sqrt(.7+.3*voices),pan);
    }
    if(strongest>.24 && ctx.currentTime-lastRing>.047){
      play(ring,.12*Math.min(1,(strongest-.24)**.7),side);
      lastRing=ctx.currentTime;
    }
  }
  return {active,unlock,impacts,mute(){muted=!muted;}};
}
