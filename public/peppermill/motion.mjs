const radians=Math.PI/180;
const axes=['x','y','z'];
const valid=a=>axes.every(k=>Number.isFinite(a?.[k]));
const bounded=x=>Math.max(-5,Math.min(5,x));

// Motion axes follow the handset's natural orientation, even in landscape.
export function screenVector([x,y,z],angle){
  const s=Math.sin(angle*radians), c=Math.cos(angle*radians);
  return [c*x-s*y,s*x+c*y,z];
}

export function motion(canvas){
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent) ||
    (navigator.platform==='MacIntel' && navigator.maxTouchPoints>1);
  let gravity=null,updated=-Infinity,lastMotion=-Infinity,accelerometer;
  let pushes=[];
  function accept(g,a,kind){
    const now=performance.now();
    const f=gravity?1-Math.exp(-(now-updated)/46):1;
    const n=Math.hypot(...g);
    if(n>.25 && n<2.1){
      gravity=g.map((x,i)=>x/n*f+(gravity?.[i]??0)*(1-f));
    }
    if(!gravity)return;
    // If fusion is missing, the residual of the raw accelerometer after
    // low-pass gravity is still a translational acceleration, including free fall.
    pushes.push({at:now,a:(a??g.map((x,i)=>x-gravity[i])).map(bounded)});
    if(pushes.length>32)pushes.shift();
    updated=now;
    if(kind!=='orientation')lastMotion=now;
    if(canvas.dataset.sensor!==kind)canvas.dataset.sensor=kind;
  }
  function measure(e){
    const total=e.accelerationIncludingGravity,linear=e.acceleration;
    if(!valid(total))return;
    // Core Motion reports gravity at rest; Android reports proper acceleration.
    const sign=(apple?1:-1)/9.80665;
    const a=valid(linear)?axes.map(k=>sign*linear[k]):null;
    accept(axes.map((k,i)=>sign*total[k]-(a?.[i]??0)),a,'motion');
  }
  function orient(e){
    if(performance.now()-lastMotion<450 || !Number.isFinite(e.beta) || !Number.isFinite(e.gamma))return;
    const b=e.beta*radians,g=e.gamma*radians;
    accept([Math.cos(b)*Math.sin(g),-Math.sin(b),-Math.cos(b)*Math.cos(g)],[0,0,0],'orientation');
  }
  const gated=new Map();
  for(const [api,name,listener] of [[window.DeviceMotionEvent,'devicemotion',measure],
                                   [window.DeviceOrientationEvent,'deviceorientation',orient]]){
    const listen=()=>window.addEventListener(name,listener);
    if(typeof api?.requestPermission==='function')gated.set(api,listen);
    else listen();
  }
  let requesting=false;
  function enable(){
    if(requesting)return;
    if(gated.size){
      requesting=true;
      // Start both permission requests synchronously inside the tap.
      Promise.allSettled(Array.from(gated,async ([api,listen])=>{
        if(await api.requestPermission()==='granted')listen();
        gated.delete(api);
      })).finally(()=>{requesting=false;});
    }else if(!accelerometer && !gravity && window.Accelerometer){
      try{
        accelerometer=new Accelerometer({frequency:60});
        accelerometer.onreading=()=>{
          if(canvas.dataset.sensor==='motion' && performance.now()-lastMotion<450)return;
          if(valid(accelerometer))accept(axes.map(k=>-accelerometer[k]/9.80665),null,'accelerometer');
        };
        accelerometer.onerror=()=>{accelerometer=null;};
        accelerometer.start();
      }catch{accelerometer=null;}
    }
  }
  function read(now,dt){
    if(!gravity)return null;
    const v=[...gravity];
    // Time-weight sensor samples between draws. Expire the shove, not the
    // pose, if the browser pauses delivery while a phone is being shaken.
    for(let i=0;i<pushes.length;i++){
      const {at,a}=pushes[i];
      const end=Math.min(now,at+70,pushes[i+1]?.at??Infinity);
      const weight=Math.max(0,end-Math.max(now-dt,at))/dt;
      for(let k=0;k<3;k++)v[k]+=weight*a[k];
    }
    return screenVector(v,screen.orientation?.angle??window.orientation??0);
  }
  document.addEventListener('visibilitychange',()=>{pushes=[];});
  return {enable,read};
}
