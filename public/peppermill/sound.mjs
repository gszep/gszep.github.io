// Glass and dry pepper have different impulse responses. Build a small bank
// at the device sample rate, then excite them with measured normal speeds.
function strike(ctx,glass,variant){
  const rate=ctx.sampleRate;
  const sound=ctx.createBuffer(1,Math.ceil(rate*(glass?.19:.046)),rate);
  const pcm=sound.getChannelData(0);
  const modes=glass
    ? [[740,.14,.011],[1648,.33,.043],[2861,.19,.031],[4517,.14,.021],[6870,.09,.013]]
    : [[582,.18,.006],[1240,.12,.005],[2543,.07,.004]];
  const body=1+.017*(variant-2);
  let last=0,low=0;
  for(let i=0;i<pcm.length;i++){
    const t=i/rate;
    const noise=2*Math.random()-1;
    low+=.37*(noise-low);
    const grit=(.75*low+.25*(noise-last))*Math.exp(-t/(glass?.0018:.0035));
    last=noise;
    let a=0;
    for(const [f,g,decay] of modes){
      a+=g*Math.sin(2*Math.PI*t*f*body)*Math.exp(-t/decay);
    }
    pcm[i]=(a+grit*.82)*(1-Math.exp(-t*22000));
  }
  return sound;
}

export function sound(){
  let ctx,bus,bank,muted=false;
  function unlock(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!ctx){
      ctx=new Audio({latencyHint:'interactive'});
      bus=ctx.createDynamicsCompressor();
      bus.threshold.value=-15;bus.knee.value=12;bus.ratio.value=5;
      bus.attack.value=.002;bus.release.value=.09;
      bus.connect(ctx.destination);
      bank=[false,true].map(glass=>Array.from({length:5},(_,i)=>strike(ctx,glass,i)));
    }
    if(ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  const active=()=>!muted && !document.hidden && ctx?.state==='running';
  function impacts(peaks){
    if(!active())return;
    const events=[];
    for(let i=0;i<16;i++){
      for(let j=0;j<2;j++){
        const glass=j===0;
        const speed=peaks[4*i+j]/127.5;
        const excess=speed-(glass?.112:.205);
        if(excess<=0.)continue;
        const level=Math.min(1.,excess**.78)*(glass?.42:.16);
        events.push({level,glass,pan:(i-7.5)/10});
      }
    }
    // Keep a dense avalanche distinct without stacking hundreds of sources.
    events.sort((a,b)=>b.level-a.level);
    const count=Math.min(7,events.length);
    for(const {level,glass,pan} of events.slice(0,count)){
      const src=ctx.createBufferSource(),gain=ctx.createGain(),panner=ctx.createStereoPanner();
      src.buffer=bank[+glass][Math.floor(Math.random()*5)];
      src.playbackRate.value=1+(Math.random()-.5)*(glass?.053:.46);
      gain.gain.value=level*(.8+.3*Math.random())/Math.sqrt(.55+.45*count);
      panner.pan.value=pan;
      src.connect(gain).connect(panner).connect(bus);
      src.start(ctx.currentTime+Math.random()*.014);
    }
  }
  return {active,unlock,impacts,mute(){muted=!muted;}};
}
