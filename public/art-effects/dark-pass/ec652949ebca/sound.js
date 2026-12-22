// The motor has a low, uneven two-revolutions cycle underneath the four
// exhaust beats. Turbulence and the tyre bed share one filtered noise loop.
export function orchestra(){
  let ctx,master,motor,body,intake,wind,tyre,grit,knock,gear=1,muted=false,quiet=false
  function bank(){
    ctx=new AudioContext()
    master=ctx.createGain()
    master.gain.value=0
    master.connect(ctx.destination)
    const noise=ctx.createBuffer(1,2*ctx.sampleRate,ctx.sampleRate)
    const a=noise.getChannelData(0)
    for(let j=0;j<a.length;j++)a[j]=Math.random()*2-1
    function pipe(source,hz,q,kind='lowpass'){
      const f=ctx.createBiquadFilter(),g=ctx.createGain()
      f.type=kind; f.frequency.value=hz;f.Q.value=q;g.gain.value=0
      source.connect(f);f.connect(g);g.connect(master);source.start()
      return {source,f,g}
    }
    function hiss(hz,q,kind){
      const s=ctx.createBufferSource()
      s.buffer=noise;s.loop=true
      return pipe(s,hz,q,kind)
    }
    const shaft=ctx.createOscillator()
    const harmonics=Float32Array.of(0,.14,.28,.055,.85,.16,.12,.065,.36,.06,.073,.025,.23,.052,.025,.035,.19,0,.06,0,.11,0,.018,0,.08)
    shaft.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(harmonics.length),harmonics))
    motor=pipe(shaft,387,1.18)
    const low=ctx.createOscillator();low.type='triangle';body=pipe(low,174,.32)
    intake=hiss(298,2.77,'bandpass')
    wind=hiss(422,.36)
    tyre=hiss(1058,1.29,'bandpass')
    grit=hiss(2241,.77,'bandpass')
    knock=hiss(174,1.46)
  }
  function unlock(){
    if(!window.AudioContext)return
    if(!ctx)bank()
    if(ctx.state!=='running')ctx.resume().catch(()=>{})
    quiet=false
  }
  function gain(pipe,g,tau=.068){ pipe.g.gain.setTargetAtTime(g,ctx.currentTime,tau) }
  function update(g,input){
    if(!ctx)return
    const t=ctx.currentTime
    master.gain.setTargetAtTime(quiet||muted||!g.running?0:.54,t,.046)
    if(!g.running||quiet||muted)return
    const pitch=6.1+g.rpm*26.4+.177*Math.sin(t*17)+.12*Math.sin(t*27.5)
    const speed=Math.abs(g.v)/24
    const load=g.finish?0:input.gas+.43*input.brake
    const cutoff=236+pitch*8+352*load
    motor.source.frequency.setTargetAtTime(pitch,t,.029)
    motor.f.frequency.setTargetAtTime(cutoff,t,.049)
    body.source.frequency.setTargetAtTime(pitch*4.015,t,.035)
    intake.f.frequency.setTargetAtTime(161+pitch*11,t,.082)
    wind.f.frequency.setTargetAtTime(254+speed*491+90*Math.sin(t*.78),t,.12)
    gain(motor,.19+load*.148+g.rpm*.048)
    gain(body,.071+.037*load)
    gain(intake,.074+.124*load)
    gain(wind,.17+speed*.56)
    gain(tyre,.083*speed+Math.min(.32,Math.abs(g.slip)*.37))
    gain(grit,g.scrape*.19+g.brake*speed*.12,.046)
    gain(knock,g.impact*1.25+(g.gear!==gear?.58:0),.02)
    gear=g.gear
  }
  return {unlock,update,toggle(){muted=!muted;if(!muted)unlock();return muted},
    hush(){quiet=true;master?.gain.setTargetAtTime(0,ctx.currentTime,.047)}}
}
