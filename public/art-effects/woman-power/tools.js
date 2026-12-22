// Coordinates are in hundredths of her height. +Y is up, +Z is her first heading.
export const { cos, sin, atan2, abs, min, max, sqrt, hypot, floor, PI } = Math;
export const clamp = (n, a = 0, b = 1) => min(b, max(a, n));
export const mix = (a, b, f) => a + (b - a) * f;
export const smooth = t => (t = clamp(t), t * t * (3 - 2 * t));
export const turn = (a,b,t) => a + atan2(sin(b-a), cos(b-a))*t;
export const plus = (a, b) => [a[0]+b[0], a[1]+b[1], a[2]+b[2]];
export const sub = (a, b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
export const mul = (a, t) => [a[0]*t,a[1]*t,a[2]*t];
export const dot = (a,b) => a[0]*b[0]+a[1]*b[1]+a[2]*b[2];
export const cross = (a,b) => [a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const unit = a => mul(a, 1/(hypot(...a)||1));
export function random(seed) {
  return (lo=0, hi=1) => {
    seed = Math.imul(seed, 1664525) + 1013904223 >>> 0;
    return mix(lo,hi,seed/4294967296);
  };
}
export function rgb(code, light = 1) {
  if (typeof code === 'string') {
    const n = parseInt(code,16);
    code = [(n>>16)/255, (n>>8&255)/255, (n&255)/255];
  }
  return code.map(c=>c*light);
}
export function tint(a,b,t) {
  const c=rgb(b);
  return rgb(a).map((v,i)=>mix(v,c[i],t));
}

// All faces, stamps and lofts use one interleaved format. Quads can warp
// independently of their painted rectangles (the wonky lintels are geometry).
export class Mesh {
  constructor() {
    this.v = new Float32Array(65536);
    this.i = new Uint32Array(8192);
    this.size = this.count = 0;
  }
  point(p, kind, color, uv, normal=[0,0,0,0]) {
    if (this.size+16>this.v.length) {
      let t = new Float32Array(this.v.length*2); t.set(this.v); this.v=t;
    }
    const n=this.size;
    this.v.set(p,n);
    this.v[n+3]=kind;
    this.v.set(color,n+4);
    this.v.set(uv,n+8);
    this.v.set(normal,n+12);
    this.size+=16;
    return n/16;
  }
  face(a,b,c,d) {
    if (this.count+6>this.i.length) {
      let t = new Uint32Array(this.i.length*2); t.set(this.i); this.i=t;
    }
    this.i.set([a,b,c,c,d,a],this.count);
    this.count+=6;
  }
  quad(points, kind, col, uv=[0,0,1,1], a=0, b=0) {
    let [x,y,r,t]=uv;
    let i=this.point(points[0],kind,col,[x,y,a,b]);
    this.point(points[1],kind,col,[r,y,a,b]);
    this.point(points[2],kind,col,[r,t,a,b]);
    this.point(points[3],kind,col,[x,t,a,b]);
    this.face(i,i+1,i+2,i+3);
  }
}

export const sheet = 3072;
export const front = i => [(i%12)*256, floor(i/12)*512, 256, i<24?512:256];
// Top-down texture addresses. Torso, legs, arms, head each get their own
// area. Angles unwrap around the long axis rather than facing the viewer.
export const parts = {
  trunk:[0,1280,1120,900, 10,46,89],
  face:[0,2180,1120,640, 6.9,84,102],
  leftLeg:[1120,1280,512,1216, 5, -1,55],
  rightLeg:[1632,1280,512,1216, 5, -1,55],
  leftArm:[2144,1280,464,1216, 4,40,83],
  rightArm:[2608,1280,464,1216, 4,40,83],
};
export function address(r, u, v, margin=7) {
  return [(r[0]+margin+(r[2]-2*margin)*u)/sheet, (r[1]+margin+(r[3]-2*margin)*v)/sheet];
}
