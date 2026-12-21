// Millimetres, estimated from the upright, inverted and underside views.
export const chamber = {bottom:12, top:122, radius:19.5, shaft:2.15, throat:13.2, head:14.8};
export const lens=375, foot=26.7, insert=14.85;
export const rows = 15, columns = 32, hz = 720;

// Follow the glass up the outside and back down one continuous inner wall.
// Only the thin roof between the hollow head and the knob hugs the spindle.
// Two numbers: line to (radius, height); four: quadratic control and endpoint.
const {radius:r, bottom, top, throat, head} = chamber;
const contours = [
  // The lip rests at y=0. Two polished steps surround the recessed grinder.
  [[16.65,3.35], [17.6,3.35], [18.2,3.35,18.64,2.95], [20.1,1.65],
   [20.75,1.1,21.6,1.1], [22.55,1.1], [23.6,1.1,24,.55], [24.4,0,24.95,0],
   [25.45,0], [foot,0,foot,1.55], [foot,6.2], [foot,9.4,23.9,10.7], [22,11.6,22,14.6],
   [22,67.6], [22,69.2,23.8,69.8], [27.5,70.9], [29.7,71.6,29.7,74],
   [29.7,76.1], [29.7,78.5,27.6,80], [24.2,82.2], [20,84.5,20,89.7],
   [20,91.2,19,91.2], [14.5,91.2], [14.5,91.6], [19.1,91.6],
   [20.3,91.6,20.3,92.6], [20.3,93.2],
   [20.3,94,21.5,94.8], [22.5,95.5,22.5,96.7], [22.5,97.6,21.7,98.3],
   [21.1,98.9,22.1,99.5], [30.6,104,30.6,113.1], [30.6,123,21.4,126.2],
   [14,128.8,7.6,128.8], [7,128.8,7,129.6], [7,130.1,6.4,130.1],
   [3.1,130.1], [2.65,130.1,2.65,129.5], [2.65,top+.6], [2.65,top,3.25,top],
   [head-4,top], [head,top,head,top-4], [head,109],
   [head,105,(head+throat)/2,103], [throat,101,throat,97], [throat,86],
   [throat,82,(throat+r)/2,79], [r,76,r,72], [r,bottom+1.8],
   [r,bottom,r-1.8,bottom], [16.15,bottom], [15.18,bottom,15.18,11.15],
   [15.18,5.1], [15.18,4.6,15.6,4.25], [15.95,4.05,16,3.8], [16.12,3.35,16.65,3.35]]
];

// Bake a small signed-distance texture once. One lookup then evaluates the
// entire turned profile at any point along a ray, from either side of a wall.
export function lathe(){
  const width=384, height=1340, data=new Float32Array(width*height);
  data.fill(7*7);
  const winding=new Uint8Array(data.length);
  function edge(x,y,u,v){
    const dx=u-x, dy=v-y, inv=1/(dx*dx+dy*dy);
    const lo=Math.max(0,Math.floor((Math.min(x,u)-7)*10));
    const hi=Math.min(width,Math.ceil((Math.max(x,u)+7)*10));
    for(let j=0;j<height;j++){
      const py=(j+.5)/10-2-y;
      const offset=j*width;
      if((py<0)!==(py<dy)){
        const end=Math.round(10*(x+dx*py/dy));
        for(let i=0;i<end;i++)winding[offset+i]^=1;
      }
      if(py<Math.min(0,dy)-7 || py>Math.max(0,dy)+7)continue;
      for(let i=lo;i<hi;i++){
        const px=(i+.5)/10-x;
        const t=Math.max(0,Math.min(1,(px*dx+py*dy)*inv));
        const d=(px-t*dx)**2+(py-t*dy)**2;
        if(d<data[offset+i])data[offset+i]=d;
      }
    }
  }
  for(const [start,...segments] of contours){
    let [x,y]=start;
    for(const seg of segments){
      const [a,b,u,v]=seg;
      if(seg.length===2){edge(x,y,a,b);x=a;y=b;continue;}
      const n=Math.ceil(6+Math.hypot(x-u,y-v)*2.8);
      const sx=x,sy=y;
      for(let k=1;k<=n;k++){
        const t=k/n,s=1-t;
        const nx=s*s*sx+2*s*t*a+t*t*u, ny=s*s*sy+2*s*t*b+t*t*v;
        edge(x,y,nx,ny);x=nx;y=ny;
      }
    }
  }
  for(let i=0;i<data.length;i++)data[i]=Math.sqrt(data[i])*(winding[i]?-1:1);
  return {data,width,height};
}

export function seeds(){
  const data=new Float32Array(columns*rows*4);
  let seed=2411;
  const random=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296);
  // Stratify the initial pour; the contact solver does the actual packing.
  for(let i=0;i<columns*rows;i++){
    const layer=Math.floor(i/40), j=i%40;
    const theta=i*2.399963+layer*1.2+random()*.1;
    const radius=Math.sqrt(4.9**2+((j+.5)/40)*(17.2**2-4.9**2));
    const size=2.23+.54*random();
    data.set([radius*Math.cos(theta),bottom+3.3+layer*4.8+1.2*(random()-.5),
      radius*Math.sin(theta),size],i*4);
  }
  return data;
}
