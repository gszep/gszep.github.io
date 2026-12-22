export const {sin,cos,atan2,sqrt,abs,max,min,pow,hypot,floor,PI}=Math, TAU=Math.PI*2
export const sat=t=>max(0,min(1,t)), clamp=(t,lo,hi)=>max(lo,min(hi,t))
export const lerp=(a,b,t)=>a+(b-a)*t
export const smooth=(a,b,t)=>{t=sat((t-a)/(b-a)); return t*t*(3-2*t)}
export const delta=(a,b)=>atan2(sin(b-a),cos(b-a))
export const mix=(a,b,t)=>a.map((x,i)=>lerp(x,b[i],t))
export const plus=(a,b,s=1)=>[a[0]+b[0]*s,a[1]+b[1]*s,a[2]+b[2]*s]
export const minus=(a,b)=>plus(a,b,-1)
export const cross=([x,y,z],[u,v,w])=>[y*w-z*v,z*u-x*w,x*v-y*u]
export const norm=a=>{let k=1/(hypot(...a)||1);return [a[0]*k,a[1]*k,a[2]*k]}
export const front=(a,g=0)=>norm([sin(a),g,cos(a)]), side=a=>[cos(a),0,-sin(a)]
export const up=[0,1,0]
export const rng=seed=>()=> (seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296
export const tint=(rgb,k)=>{
  if(typeof rgb==='string')rgb=parseInt(rgb.slice(1),16)
  return min(255,(rgb>>16)*k)<<16 | min(255,((rgb>>8)&255)*k)<<8 | min(255,(rgb&255)*k)
}

// One interleaved static stream. Each batch has a 3D extent for culling.
export class Mesh{
  constructor(){
    this.v=new Float32Array(12*32768)
    this.count=0; this.part=0; this.batches=[]; this.start=0
  }
  vertex(p,material,n,color){
    let i=this.count++*12,v=this.v
    v[i]=p[0]; v[i+1]=p[1]; v[i+2]=p[2]; v[i+3]=material
    v[i+4]=n[0];v[i+5]=n[1];v[i+6]=n[2];v[i+7]=this.part
    v[i+8]=color;v[i+9]=p[3]??0;v[i+10]=p[4]??0;v[i+11]=p[5]??0
  }
  tri(a,b,c,color,material=4,normal=null){
    if((this.count+3)*12>this.v.length){
      let u=new Float32Array(this.v.length*2);u.set(this.v);this.v=u
    }
    let n=normal??norm(cross(minus(b,a),minus(c,a)))
    if(typeof color==='string') color=parseInt(color.slice(1),16)
    this.vertex(a,material,n,color); this.vertex(b,material,n,color); this.vertex(c,material,n,color)
  }
  quad(a,b,c,d,color,m=4,n=null){
    this.tri(a,b,c,color,m,n);this.tri(c,d,a,color,m,n)
  }
  batch(range=1e5){
    if(this.count===this.start)return
    const lo=[1e6,1e6,1e6],hi=[-1e6,-1e6,-1e6]
    for(let i=this.start*12;i<this.count*12;i+=12){
      for(let j=0;j<3;j++){
        let p=this.v[i+j];lo[j]=min(p,lo[j]);hi[j]=max(p,hi[j])
      }
    }
    const center=mix(lo,hi,.5), radius=hypot(...minus(hi,center))
    this.batches.push({center,radius,range,start:this.start,count:this.count-this.start})
    this.start=this.count
  }
}
