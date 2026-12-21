// The worklet runs independently of rendering. Only eight patches of flow
// measurements and the fingertip envelopes cross the audio boundary.
export function brook(){
  let ctx,node,gain,muted=false,first;
  function volume(){
    gain.gain.setTargetAtTime(muted || document.hidden?0:.87,ctx.currentTime,.045);
  }
  function unlock(){
    const Context=window.AudioContext || window.webkitAudioContext;
    if(!Context)return;
    if(!ctx){
      ctx=new Context({latencyHint:'interactive'});
      gain=ctx.createGain();gain.gain.value=0;gain.connect(ctx.destination);
      ctx.audioWorklet.addModule('./brook.mjs').then(()=>{
        node=new AudioWorkletNode(ctx,'brook',{numberOfInputs:0,outputChannelCount:[2]});
        node.connect(gain);volume();
        if(first)node.port.postMessage(first);
      }).catch(console.error);
    }
    if(!muted && ctx.state!=='running')ctx.resume().catch(()=>{});
  }
  function toggle(){
    if(!ctx){unlock();return;}
    muted=!muted;volume();
    if(!muted)unlock();
  }
  function visibility(){
    if(!ctx)return;
    volume();
    if(document.hidden)ctx.suspend().catch(()=>{});
    else if(!muted)unlock();
  }
  function touch(x,strength){
    const event={x,strength};
    if(node)node.port.postMessage(event);else first=event;
  }
  return {unlock,toggle,visibility,touch,active:()=>node && !muted && ctx.state==='running',
          listen:packet=>node?.port.postMessage(packet)};
}
