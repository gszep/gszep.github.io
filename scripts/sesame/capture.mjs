// Offline adapter for the APS guide's own scene. Node 24; no browser, GPU or physics.
import {registerHooks} from 'node:module';
import {readFileSync,writeFileSync,mkdirSync} from 'node:fs';
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
const [guide,output]=process.argv.slice(2), root=pathToFileURL(resolve(guide)+'/');
const url=name=>new URL(name,root),json=name=>JSON.parse(readFileSync(url(name)));
registerHooks({load(url,ctx,next){if(new URL(url).pathname.endsWith('/renderer.js'))return {shortCircuit:true,format:'module',source:`export function createRenderer(c,m){globalThis.mesh=m;return {backend:'capture',gpuPhysics:{suspend(){}},updateVertices(){},render(f){globalThis.frame=f}}}`};return next(url,ctx)}});
globalThis.fetch=async u=>new Response(readFileSync(new URL(u)));
globalThis.location=root;globalThis.ResizeObserver=class{observe(){}disconnect(){}};
let draw;globalThis.requestAnimationFrame=fn=>(draw=fn,1);globalThis.cancelAnimationFrame=()=>{};
const {createServoScene}=await import(url('js/servo-scene.js'));
const {servoInstructionFrame}=await import(url('js/servo-instruction-model.mjs'));
const {heroPhase,VARIANT_MS,LEGS_MS,HERO_BUILD_MS}=await import(url('js/landing-hero.mjs'));
const manifest=json('assets/assembly.json'),binary=new Uint8Array(readFileSync(url('assets/assembly.bin'))).buffer;
const scene=await createServoScene({clientWidth:960,clientHeight:640,style:{},addEventListener(){},hasAttribute(){return true}},{assembly:{manifest,binary}});
const base=servoInstructionFrame(json('assets/build-handoff.json').firmware.interface,35,4,2500);
mkdirSync(output,{recursive:true});
for(const [stage,time] of [0,VARIANT_MS-1,VARIANT_MS+LEGS_MS-1].entries()){
  const {variant,legs}=heroPhase(HERO_BUILD_MS+time,0);
  // Base also uses the guide's lit single eye. No prompt highlights.
  scene.setState({...base,faceOn:true,hero:{assembly:true,elapsed:11000,variant:stage?variant:{...variant,faces:true},legs}});draw();
  const parts=[];let bytes=0;const chunks=[];
  const push=a=>{const at=bytes,b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);chunks.push(b);bytes+=b.byteLength;return at};
  for(const [i,p] of mesh.parts.entries()){
    const pose=frame.parts[i];if(!pose.visible||!p.vertexCount||!p.indexCount)continue;
    const {vertexStart:v,vertexCount:n,indexStart:f,indexCount:k}=p;
    const skin=pose.bend?.[3];
    parts.push({id:p.id,kind:p.kind,joint:p.joint,n,k,pose,other:skin<=-10000&&skin>-1e6?frame.parts[-10000-skin]:null,
      pos:push(mesh.positions.subarray(v*3,(v+n)*3)),normal:push(mesh.normals.subarray(v*3,(v+n)*3)),rgb:push(mesh.colors.subarray(v*3,(v+n)*3)),weight:push(mesh.decorative.subarray(v,v+n)),index:push(mesh.indices.subarray(f,f+k).map(x=>x-v))});
  }
  writeFileSync(`${output}/${stage}.bin`,Buffer.concat(chunks));writeFileSync(`${output}/${stage}.json`,JSON.stringify(parts));console.log(stage,parts.length,bytes);
}
