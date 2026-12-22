// Original little dance in six, with a plucked ground. The Web Audio clock
// keeps the notes even on slow displays. Nothing runs before a gesture.
const scale=[146.83,165,174.61,196,220,246.94,261.63,293.66,330,349.23,392,440,493.88,523.25,587.33,660,698.46];
const phrases=[
  [7,9,10,11,10,9,8,7,6,7,4,6],
  [7,8,9,11,12,13,12,11,9,10,9,8],
  [9,8,7,6,7,8,4,5,6,7,4,3],
  [4,6,7,8,10,9,8,7,6,7,4,7]
];
const roots=[0,3,4,0,0,5,3,4,2,0,3,4,0,3,4,0];
export class Consort {
  muted=false;
  paused=false;
  start(){
    if(this.muted)return;
    try {
      if(!this.ctx){
        const ctx=this.ctx=new AudioContext();
        const master=this.master=ctx.createGain();
        master.gain.value=.64;
        const safety=ctx.createDynamicsCompressor();
        safety.threshold.value=-20;
        master.connect(safety).connect(ctx.destination);
        const echo=ctx.createDelay();
        echo.delayTime.value=.197;
        const volume=ctx.createGain();
        volume.gain.value=.125;
        master.connect(echo).connect(volume).connect(safety);
        const noise=this.noise=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate);
        const samples=noise.getChannelData(0);
        for(let n=0;n<samples.length;n++) samples[n]=Math.random()-.5;
        this.bar=0;this.tick=0;
      }
      if(!this.paused&&this.ctx.state!=='running')this.ctx.resume().catch(()=>{});
    } catch {this.muted=true;}
  }
  gate(pause){
    this.paused=pause;
    if(!this.ctx)return;
    if(pause||this.muted)this.ctx.suspend().catch(()=>{});
    else this.ctx.resume().catch(()=>{});
  }
  tone(freq,at,volume,length,rise=.005,end=1){
    const ctx=this.ctx;
    const osc=ctx.createOscillator(),g=ctx.createGain();
    osc.frequency.setValueAtTime(freq,at);
    if(end!==1)osc.frequency.exponentialRampToValueAtTime(freq*end,at+length*.5);
    g.gain.setValueAtTime(.00001,at);
    g.gain.linearRampToValueAtTime(volume,at+rise);
    g.gain.exponentialRampToValueAtTime(.00001,at+length);
    osc.connect(g).connect(this.master);
    osc.start(at);osc.stop(at+length+.02);
  }
  sound(i,at,v,voice){
    const f=scale[i];
    switch(voice) {
      case 'reed':
        this.tone(f*2,at,v,.61,.062,1.006);
        this.tone(f*4.006,at,v*.09,.55,.054);
        break;
      case 'glass':
        this.tone(f*2,at,v*.7,1.7);
        this.tone(f*2.008,at,v*.33,1.33);
        this.tone(f*5.4,at,v*.13,.65);
        break;
      case 'tambour':
        this.tone(144,at,v,.27,.004,.47);
        this.tone(247,at,v*.4,.14,.002,.72);
        break;
      case 'water':
        this.tone(f*1.6,at,v,.23,.017,1.65);
        break;
      default:
        this.tone(f,at,v,1.02,.008,.998);
        this.tone(f*2.001,at,v*.32,.48);
        this.tone(f*3.02,at,v*.12,.36);
    }
  }
  answer(g,n){
    if(!this.ctx||this.muted||this.paused)return;
    const t=this.ctx.currentTime+.02;
    if(t-this.last<.11)return;
    this.last=t;
    const voice=({spring:'water',water:'water',elephant:'tambour',toast:'glass',
      silver:'glass',mercury:'reed',band:'reed',cymbals:'glass',song:'reed'})[g];
    const start=[7,9,10,8,7][n%5];
    [0,2,4].forEach((step,i)=>this.sound(start+step,t+[0,.16,.44][i],.063-i*.009,voice));
    if(voice==='water'){
      const stream=this.ctx.createBufferSource(),filter=this.ctx.createBiquadFilter(),fade=this.ctx.createGain();
      stream.buffer=this.noise;
      filter.type='bandpass';filter.frequency.value=1430;filter.Q.value=.64;
      fade.gain.setValueAtTime(0,t);
      fade.gain.linearRampToValueAtTime(.094,t+.14);
      fade.gain.exponentialRampToValueAtTime(.00001,t+1.96);
      stream.connect(filter).connect(fade).connect(this.master);
      stream.start(t);
    }
  }
  settle(){this.triumph=Infinity;}
  cadence(seconds){if(this.ctx)this.triumph=this.ctx.currentTime+seconds;}
  step(){
    if(!this.ctx||this.ctx.state!=='running'||this.paused||this.muted)return;
    const t=this.ctx.currentTime;
    if(this.tick<t-.12)this.tick=t+.025;
    while(this.tick<t+.25){
      const n=this.bar++%48, beat=this.tick;
      const note=phrases[n/12|0][n%12];
      const elapsed=beat-this.triumph;
      const swell=elapsed>=0&&elapsed<7.6;
      const gain=swell?1.57:1;
      if(n%3===0)this.sound(roots[n/3],beat,.043*gain);
      if(n%3!==1||swell)this.sound(note,beat+.007,.024*gain);
      if(n%6===0||swell&&n%3===0)this.sound(4,beat,.038,'tambour');
      if(swell||n>=12&&n<24&&n%3!==1)this.sound(note,beat+.03,.019*gain,'reed');
      if(swell&&n%6===0)this.sound(11,beat+.15,.03,'glass');
      this.tick+=swell ? .205 : .254;
    }
  }
}
