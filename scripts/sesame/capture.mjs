// Sample the original guide with its real showcase worker, entirely offline. Node 24.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const [guide,output]=process.argv.slice(2),root=pathToFileURL(resolve(guide)+'/');
const url=n=>new URL(n,root),json=n=>JSON.parse(readFileSync(url(n)));
registerHooks({load(url,ctx,next){if(new URL(url).pathname.endsWith('/renderer.js'))return {shortCircuit:true,format:'module',source:`export function createRenderer(c,m){globalThis.mesh=m;return {backend:'capture',updateVertices(){},render(f){globalThis.frame=f}}}`};return next(url,ctx)}});
globalThis.fetch=async u=>new Response(readFileSync(new URL(u)));globalThis.location=root;
globalThis.ResizeObserver=class{observe(){}disconnect(){}};let draw;globalThis.requestAnimationFrame=fn=>(draw=fn,1);globalThis.cancelAnimationFrame=()=>{};
// Same worker message order as the browser. Its MuJoCo module reads the local wasm.
globalThis.Worker=class{constructor(u){globalThis.self={};globalThis.postMessage=m=>queueMicrotask(()=>this.onmessage({data:m}));this.pending=import(u)}postMessage(m){this.pending=this.pending.then(()=>self.onmessage({data:m}))}terminate(){}};
const {createServoScene}=await import(url('js/servo-scene.js')),{servoInstructionFrame}=await import(url('js/servo-instruction-model.mjs'));
const {heroPhase,danceFirstSeed,HERO_BUILD_MS,VARIANT_MS,LEGS_MS}=await import(url('js/landing-hero.mjs')),{createRobotShowcase,seededShowcaseRandom}=await import(url('js/robot-showcase.mjs'));
const manifest=json('assets/assembly.json'),binary=new Uint8Array(readFileSync(url('assets/assembly.bin'))).buffer;
const api=json('assets/build-handoff.json').firmware.interface,show=json('assets/showcase.json'),seed=danceFirstSeed(show,1),planner=createRobotShowcase(show,seededShowcaseRandom(seed),{once:true});
const groups=new Map(manifest.parts.map(p=>[p.id,p.chain.includes('YAAJ_DCDC_StepDown_LM2596_cp')?'converter':p.chain.includes('PCA9685')?'hub':p.id.startsWith('s3.component.')?'s3':p.id]));
const scene=await createServoScene({clientWidth:960,clientHeight:640,style:{},addEventListener(){},hasAttribute(){return true}},{assembly:{manifest,binary},groupForPart:id=>groups.get(id),showcaseSeed:seed});
const physicsMs=6800+planner.presets.find(p=>p.name==='dance').duration,prompt=HERO_BUILD_MS+physicsMs,end=prompt+VARIANT_MS+LEGS_MS;
const markers=[0,HERO_BUILD_MS,prompt,prompt+VARIANT_MS,end];
const times=[...new Set([...Array.from({length:Math.ceil(end/80)},(_,i)=>80*i),...markers,...[0,VARIANT_MS].flatMap(start=>[4599,4600,5400,12649,12650,12800,13050,13200].map(x=>prompt+start+x))])].sort((a,b)=>a-b);
const parts=new Map(),values=[],dictionary=new Map(),chunks=[];let bytes=0;mkdirSync(output,{recursive:true});
const push=a=>{const at=bytes;chunks.push(Buffer.from(new Uint8Array(a.buffer,a.byteOffset,a.byteLength)));bytes+=a.byteLength;return at};
function geometry(i,p){
  let first=p.vertexStart,n=p.vertexCount;const faces=mesh.indices.slice(p.indexStart,p.indexStart+p.indexCount);let used;
  if(p.sharedVertices){used=Uint32Array.from(new Set(faces));let lut=new Map(Array.from(used,(v,j)=>[v,j]));for(let j=0;j<faces.length;j++)faces[j]=lut.get(faces[j]);n=used.length}
  else for(let j=0;j<faces.length;j++)faces[j]-=first;
  function take(a,size){if(!used)return a.subarray(first*size,(first+n)*size);const b=new a.constructor(n*size);used.forEach((v,j)=>b.set(a.subarray(v*size,(v+1)*size),j*size));return b}
  return {id:p.id,kind:p.kind,n,k:faces.length,pos:push(take(mesh.positions,3)),normal:push(take(mesh.normals,3)),rgb:push(take(mesh.colors,3)),weight:push(take(mesh.decorative,1)),index:push(faces)};
}
function transform(p,origin=[0,0,0]){const a=p.rotation??p.rotationZ??0,axis=p.rotationAxis??[0,0,1],q=axis.map(v=>v*Math.sin(a/2)),w=Math.cos(a/2),pivot=p.pivot??[0,0,0],v=pivot.map((x,k)=>-x-origin[k]);const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],c=cross(q,v),d=cross(q,c);return [...p.offset.map((x,k)=>x+pivot[k]+v[k]+2*(w*c[k]+d[k])),...q,w]}
for(let j=0;j<times.length;j++){
  const t=times[j],phase=heroPhase(t,physicsMs),phys=phase.kind==='physics',ms=t-HERO_BUILD_MS;
  scene.setState({...servoInstructionFrame(api,phys?36:35,phys?0:4,phys?ms:2500,phys?planner.frame(ms):null),simulationElapsed:phys?ms:0,hero:{assembly:!phys,elapsed:phase.assembly??11000,duration:physicsMs,variant:phase.variant,legs:phase.legs}});
  if(phys)await scene.waitForSimulation();draw();
  for(let i=0;i<mesh.parts.length;i++){
    const p=mesh.parts[i],s=frame.parts[i];if(!s?.visible||!p.indexCount||p.kind==='sim-interior')continue;
    let entry=parts.get(i);if(!entry){entry={...geometry(i,p),track:new Int32Array(times.length).fill(-1),packet:t<HERO_BUILD_MS?0:t<prompt?1:t<prompt+VARIANT_MS?2:3};parts.set(i,entry)}
    const b=s.bend??[0,0,0,0],skin=b[3]<=-10000&&b[3]>-1e6;const primary=transform(s),secondary=skin?transform(frame.parts[-10000-b[3]],b.slice(0,3)):primary;
    const val=[...primary,...secondary,...(b[3]<=-1e6?[b[3]<=-2e6?2:1,b[0],b[1],b[2]]:[0,0,0,0]),...(s.tint??[0,0,0,0])].map(v=>Math.round(v*10000)/10000);
    const key=JSON.stringify(val);if(!dictionary.has(key)){dictionary.set(key,values.length);values.push(val)}entry.track[j]=dictionary.get(key);
  }
}
const tracks=[],ids=new Map();for(const p of parts.values()){const key=p.track.join(',');if(!ids.has(key)){ids.set(key,tracks.length);tracks.push(Array.from(p.track))}p.group=ids.get(key);delete p.track;}
writeFileSync(`${output}/scene.bin`,Buffer.concat(chunks));writeFileSync(`${output}/scene.json`,JSON.stringify([...parts.values()]));writeFileSync(`${output}/motion.json`,JSON.stringify({times,markers,tracks,values}));console.log({parts:parts.size,tracks:tracks.length,poses:values.length,markers,bytes});
