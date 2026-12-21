import {stride} from './race.mjs';

// Felt-tipped hoof beats: a low hollow knock and a much shorter, harder tap.
export function effects(){
  let ctx,level,muted=false,beat;
  const strikes=[0,312,393,0,0,265,358,0];
  function enable(){
    const Context=window.AudioContext||window.webkitAudioContext;
    if(!Context)return;
    if(!ctx){
      ctx=new Context();
      level=ctx.createGain();level.connect(ctx.destination);
    }
    if(!muted && ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function note(hz,amount,seconds,sweep=1,delay=0){
    if(muted || !ctx || ctx.state==='closed')return;
    const t=ctx.currentTime+delay;
    const source=ctx.createOscillator(),env=ctx.createGain();
    source.frequency.setValueAtTime(hz,t);
    source.frequency.exponentialRampToValueAtTime(hz*sweep,t+seconds*.63);
    env.gain.setValueAtTime(0,t);
    env.gain.linearRampToValueAtTime(amount,t+.003);
    env.gain.exponentialRampToValueAtTime(.00001,t+seconds);
    source.connect(env);env.connect(level);
    source.start(t);source.stop(t+seconds);
  }
  function step(h){
    const frame=stride(h.id,h.distance);
    if(frame===beat)return;
    beat=frame;
    const pitch=strikes[frame];
    if(!pitch || h.air || h.stumble || h.rank)return;
    const volume=.034+Math.random()*.024;
    note(pitch,volume,.099,.39);
    note(pitch*3.15,volume*.45,.042,.46);
  }
  return {
    start(){beat=-1;enable();note(659,.083,.38);note(988,.074,.45,1,.16);},
    resume(){if(ctx)enable();},
    step,
    jump(){note(202,.065,.19,2.15);},
    land(clear,count){
      if(clear)note(660*2**(count/12),.068,.34);
      else {note(184,.13,.32,.31);note(132,.11,.31,.42,.061);}
    },
    finish(won){
      (won?[523,659,784,1046]:[523,659,523]).forEach((hz,i)=>note(hz,.092,.45,1,.109*i));
    },
    toggle(){
      muted=!muted;
      if(!muted)enable();
      if(level)level.gain.setTargetAtTime(muted?0:1,ctx.currentTime,.012);
    },
    visibility(){
      if(!ctx)return;
      if(document.hidden)ctx.suspend().catch(()=>{});else enable();
    },
    get muted(){return muted;}
  };
}
