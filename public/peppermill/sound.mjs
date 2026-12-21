// In the three pours in the recording, most of the rattle lies at 6–8 kHz.
// Isolated ticks lose about 15 dB in 2 ms. Excite a few *bands* rather
// than pitching a glass note up: rough surfaces keep scattering the attack.
function tick(ctx,rim){
  const rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,Math.ceil(rate*(rim?.055:.014)),rate);
  const pcm=buffer.getChannelData(0);
  function band(hz,width,level,decay){
    const phase=2*Math.PI*Math.random();
    const step=2*Math.PI*hz/Math.max(18000,rate);
    if(step>Math.PI*.9)return;
    const memory=Math.exp(-Math.PI*width/rate);
    const c=memory*Math.cos(step),s=memory*Math.sin(step);
    const scatter=Math.sqrt(3*(1-memory*memory));
    const fade=Math.exp(-1/(rate*decay));
    let x=Math.cos(phase),y=Math.sin(phase);
    for(let i=0;i<pcm.length;i++){
      pcm[i]+=level*x;
      const next=c*x-s*y+scatter*(2*Math.random()-1);
      y=s*x+c*y;x=next;
      level*=fade;
    }
  }
  if(rim){
    band(5160,28,.22,.005);
    band(7340,15,.32,.009);
    band(11250,42,.12,.004);
  }else{
    const pitch=7300+1120*(Math.random()+Math.random()-1);
    const decay=.00085+.00058*Math.random();
    band(pitch,220,.92,decay);
    band(6900+Math.random()*1100,440,.32,.0021);
    band(4950+Math.random()*820,470,.14+.42*Math.random(),.00095);
    band(3100,900,.19,.00054);
    band(2*pitch,1800,.29,.0006);
  }
  for(let i=0;i<pcm.length;i++)pcm[i]*=1-Math.exp(-i/(rate*.000085));
  return buffer;
}

// Bake loose clusters of louder ticks and faint rebounds. Stagger the
// attacks within each cluster so even a slow display doesn't set the rhythm.
function clusters(ctx,seeds,count,spread){
  const span=ctx.sampleRate*spread;
  return Array.from({length:16},()=>{
    const buffer=ctx.createBuffer(1,Math.ceil(span)+seeds[0].length,ctx.sampleRate);
    const pcm=buffer.getChannelData(0);
    for(let i=0;i<count;i++){
      const seed=seeds[Math.floor(Math.random()*seeds.length)].getChannelData(0);
      const phase=i===0?0:(i-1+Math.random())/(count-1);
      const at=Math.floor(span*phase**1.24);
      const gain=(i===0?.86:.18+.97*Math.random()**2)*(1-.45*phase);
      for(let j=0;j<seed.length;j++)pcm[at+j]+=gain*seed[j];
    }
    return buffer;
  });
}

// One brittle crack followed by a rasp as the teeth shear the fragments.
// Each pulse has a short, lower body beneath the high pepper transients.
function crush(ctx,seeds){
  const rate=ctx.sampleRate;
  const buffer=ctx.createBuffer(1,Math.ceil(rate*.147),rate);
  const pcm=buffer.getChannelData(0);
  const hi=1-Math.exp(-2*Math.PI*4700/rate),lo=1-Math.exp(-2*Math.PI*640/rate);
  for(let j=0;j<19;j++){
    const start=j===0?0:Math.floor(rate*.113*Math.random()**1.5);
    const seed=seeds[Math.floor(Math.random()*seeds.length)].getChannelData(0);
    const level=j===0?.95:(.11+.52*Math.random())*(1-start/pcm.length);
    const pitch=380+Math.random()*1150;
    let fast=0,slow=0;
    for(let i=0;i<seed.length;i++){
      const t=i/rate,noise=2*Math.random()-1;
      fast+=hi*(noise-fast);slow+=lo*(noise-slow);
      const body=.28*Math.sin(2*Math.PI*pitch*t)*Math.exp(-t/.0024);
      pcm[start+i]+=level*(body+.23*seed[i]+1.36*(fast-slow)*Math.exp(-t/.005));
    }
  }
  return buffer;
}

export function sound(){
  let ctx,bus,single,trickle,shower,ring,cracks,muted=false,lastRing=-1,previous=-1;
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!ctx){
      ctx=new Audio({latencyHint:'interactive'});
      bus=ctx.createDynamicsCompressor();
      bus.threshold.value=-15;bus.knee.value=12;bus.ratio.value=5;
      bus.attack.value=.002;bus.release.value=.09;
      bus.connect(ctx.destination);
      single=Array.from({length:32},()=>tick(ctx,false));
      trickle=clusters(ctx,single,4,.032);
      shower=clusters(ctx,single,11,.077);
      ring=Array.from({length:5},()=>tick(ctx,true));
      cracks=Array.from({length:8},()=>crush(ctx,single));
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  const active=()=>!muted && !document.hidden && ctx?.state==='running';
  function play(buffers,level,pan,delay,speed=1){
    const src=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner();
    src.buffer=buffers[Math.floor(Math.random()*buffers.length)];
    src.playbackRate.value=speed*(1+(Math.random()-.5)*(buffers===ring?.024:.084));
    gain.gain.value=level;
    panner.pan.value=pan;
    src.connect(gain).connect(panner).connect(bus);
    src.start(ctx.currentTime+delay);
  }
  function impacts(peaks){
    if(!active())return;
    // Limit the number of simultaneous sources per second, not per frame.
    const elapsed=ctx.currentTime-previous;
    const dt=elapsed>.1?1/60:Math.max(1/120,Math.min(.05,elapsed));
    previous=ctx.currentTime;
    const events=[];
    let strongest=.24,side=0,landing=0,where=0;
    for(let i=0;i<16;i++){
      const wall=peaks[4*i]/127.5,grain=peaks[4*i+1]/127.5;
      const count=peaks[4*i+3],pan=(i-7.5)/10;
      const cut=peaks[4*i+2]/255;
      if(cut>.65)play(cracks,.52*cut,0,0,.87+.24*Math.random());
      else if(cut>landing){landing=cut;where=pan;}
      if(wall>strongest){strongest=wall;side=pan;}
      if(!count || grain<=.08)continue;
      const level=Math.min(1.,(grain-.08)**.66)*(.58+.42*Math.min(1,count/10));
      events.push({level,count,pan});
    }
    if(landing>.11)play(single,.14*landing,where,Math.random()*.005,.34+.22*Math.random());
    events.sort((a,b)=>b.level-a.level);
    const voices=Math.min(Math.round(180*dt),events.length);
    for(let i=0;i<voices;i++){
      const {level,count,pan}=events[i];
      const group=count>10?shower:count>2?trickle:single;
      const delay=(i+Math.random())*dt/voices;
      play(group,.46*level,pan,delay);
    }
    if(strongest>.24 && ctx.currentTime-lastRing>.047){
      play(ring,.105*Math.min(1,(strongest-.24)**.7),side,.002);
      lastRing=ctx.currentTime;
    }
  }
  return {active,unlock,impacts,mute(){muted=!muted;}};
}
