// Stereo running water, synthesized at the output sample rate. A continuous
// bed of filtered turbulence sits beneath many independent air resonances.
class Brook extends AudioWorkletProcessor{
  constructor(){
    super();
    this.state=[this.bank(),this.bank()];
    this.rate=sampleRate;
    this.low=1-Math.exp(-2*Math.PI*170/sampleRate);
    this.mid=1-Math.exp(-2*Math.PI*880/sampleRate);
    this.high=1-Math.exp(-2*Math.PI*5500/sampleRate);
    this.slow=1-Math.exp(-2*Math.PI*65/sampleRate);
    this.voices=Array.from({length:72},()=>({amp:0}));
    this.cursor=0;
    this.port.onmessage=({data})=>{
      if(data instanceof Uint8Array){
        for(let side=0;side<2;side++){
          const bank=this.state[side];
          let speed=0,rough=0,drag=0,peaks=0;
          for(let i=0;i<8;i++){
            const pan=(i%4+.5)*.25;
            const w=(side?pan:1-pan)/1020;
            speed+=w*data[4*i];rough+=w*data[4*i+1];
            drag+=w*data[4*i+2];peaks+=w*data[4*i+3];
          }
          bank.target=.60*speed+.33*drag+.29*rough;
          bank.air=.14+.71*rough+.24*peaks+.48*drag;
        }
      }else{
        const pan=Math.min(1,Math.max(0,data.x));
        for(let i=0;i<2;i++){
          const b=this.state[i];
          b.splash=Math.max(b.splash,data.strength*(.2+.8*(i?pan:1-pan)));
        }
      }
    };
  }
  bank(){
    return {lo:0,mid:0,hi:0,bass:0,level:0,target:.46,air:.53,splash:0,flutter:0};
  }
  bubble(side,force,offset){
    const v=this.voices[this.cursor++%this.voices.length];
    v.offset=offset;
    // A range of roughly 0.4–8 mm radii. Smaller pockets ring higher and
    // die away faster. The short upward chirp is strongest on the release.
    const radius=.43+(6.2+force*1.8)*Math.pow(Math.random(),2.4);
    const hz=Math.min(this.rate*.4,3260/radius);
    const angle=Math.PI*2*hz/this.rate;
    v.s=Math.sin(angle);v.c=Math.cos(angle);
    const sweep=(.25+1.35*Math.random())*angle/this.rate;
    v.ds=sweep*v.c;v.dc=-sweep*v.s;
    v.x=0;v.y=1;
    v.decay=Math.exp(-1/(this.rate*(.0012+.00165*radius)*(.72+.72*Math.random())));
    v.amp=(.003+.026*Math.pow(Math.random(),3))*(.52+.18*radius)*(1+.55*force);
    const x=.52*side+.48*Math.random();
    v.l=Math.sqrt(1-x);v.r=Math.sqrt(x);
  }
  process(inputs,outputs){
    const [left,right]=outputs[0],samples=left.length;
    const dt=samples/this.rate;
    for(let side=0;side<2;side++){
      const b=this.state[side],out=side?right:left;
      b.flutter+=(Math.random()-.5)*.052-b.flutter*dt*5.;
      b.level+=(b.target-b.level)*Math.min(1,dt*7);
      const rate=(320+960*b.air+1150*b.splash)*Math.max(.45,1+b.flutter);
      const wash=(.72+b.flutter)*b.level+.22*b.splash;
      const hiss=.20*b.air+.52*b.splash;
      for(let i=0;i<samples;i++){
        const n=Math.random()*2-1;
        b.lo+=this.low*(n-b.lo);b.mid+=this.mid*(n-b.mid);
        b.hi+=this.high*(n-b.hi);b.bass+=this.slow*(b.lo-b.bass);
        out[i]=wash*(.61*(b.lo-b.bass)+.24*(b.mid-b.lo)+.085*(b.hi-b.mid))
              +hiss*.06*(b.hi-b.mid);
        if(Math.random()*this.rate<rate)this.bubble(side,b.splash,i);
      }
      b.splash*=Math.exp(-dt*6.7);
    }
    for(const v of this.voices){
      if(v.amp<.00006)continue;
      for(let i=v.offset;i<samples;i++){
        const x=v.x*v.c+v.y*v.s;
        v.y=v.y*v.c-v.x*v.s;v.x=x;
        v.amp*=v.decay;v.s+=v.ds;v.c+=v.dc;
        left[i]+=v.amp*x*v.l;right[i]+=v.amp*x*v.r;
      }
      v.offset=0;
    }
    for(let i=0;i<samples;i++){
      left[i]=Math.tanh(left[i]);right[i]=Math.tanh(right[i]);
    }
    return true;
  }
}
registerProcessor('brook',Brook);
