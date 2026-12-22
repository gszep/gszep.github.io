// All modelling here is in metres. +z is up the promenade.
export const tau = 2 * Math.PI;
export const clamp = (n, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, n));
export function smooth(lo, hi, x) {
  const v = clamp((x - lo) / (hi - lo));
  return v * v * (3 - 2 * v);
}
export const mix = (a, b, f) => a + (b - a) * f;
export function dice(seed) {
  return (a = 0, b = 1) => {
    seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
    return mix(a, b, seed / 4294967296);
  };
}

export function rgb(c) {
  if (typeof c !== 'string') return c;
  const x = parseInt(c.slice(1), 16);
  return [x >> 16, (x >> 8) & 255, x & 255];
}
export const tint = (c, t) => rgb(c).map(x => x * t);
const sub = (a,b) => [a[0]-b[0], a[1]-b[1], a[2]-b[2]];
const cross = (a,b) => [a[1]*b[2]-b[1]*a[2], a[2]*b[0]-a[0]*b[2], a[0]*b[1]-a[1]*b[0]];
function unit(v) {
  const d = Math.hypot(...v) || 1;
  return [v[0]/d,v[1]/d,v[2]/d];
}
const uv0 = [0,0];
export const stride = 28;
// Position | signed normal | sRGB and paint index | brush coordinates.
export class Mesh {
  constructor(kind = 0, limit = 4096) {
    this.init(new ArrayBuffer(limit * stride));
    this.kind = kind;
    this.count = 0;
    this.ranges = [];
    this.start = 0;
  }
  init(buffer) {
    this.buf = buffer;
    this.f = new Float32Array(buffer);
    this.n = new Int8Array(buffer);
    this.ink = new Uint8ClampedArray(buffer);
  }
  vertex(p, n, c, uv) {
    const i = this.count++ * 7, j = i * 4;
    if (i >= this.f.length) {
      const old = this.f;
      this.init(new ArrayBuffer(this.buf.byteLength * 2));
      this.f.set(old);
    }
    const {f, ink, kind} = this;
    f[i]=p[0]; f[i+1]=p[1]; f[i+2]=p[2];
    this.n[j+12]=127*n[0]; this.n[j+13]=127*n[1]; this.n[j+14]=127*n[2];
    ink[j+16]=c[0]; ink[j+17]=c[1]; ink[j+18]=c[2]; ink[j+19]=kind;
    f[i+5]=uv[0]; f[i+6]=uv[1];
  }
  tri(a,b,c,color, na,nb,nc, ua=uv0,ub=uv0,uc=uv0) {
    const col = rgb(color);
    na ||= unit(cross(sub(b,a),sub(c,a)));
    this.vertex(a,na,col,ua);
    this.vertex(b,nb || na,col,ub);
    this.vertex(c,nc || na,col,uc);
  }
  quad(a,b,c,d,color, na,nb,nc,nd, ua,ub,uc,ud) {
    this.tri(a,b,c,color,na,nb,nc,ua,ub,uc);
    this.tri(c,d,a,color,nc,nd,na,uc,ud,ua);
  }
  patch(a,b,c,d,color,ua,ub,uc,ud) {
    this.quad(a,b,c,d,color,null,null,null,null,ua,ub,uc,ud);
  }
  // Record visibility bounds without splitting the GPU vertex buffer.
  seal() {
    if (this.start === this.count) return;
    let x=Infinity, z=Infinity, X=-Infinity, Z=-Infinity,low=Infinity,high=-Infinity;
    for(let i=this.start*7;i<this.count*7;i+=7) {
      x=Math.min(x,this.f[i]); z=Math.min(z,this.f[i+2]);
      X=Math.max(X,this.f[i]); Z=Math.max(Z,this.f[i+2]);
      low=Math.min(low,this.f[i+1]);high=Math.max(high,this.f[i+1]);
    }
    const kind=this.ink[this.start*stride+19];
    this.ranges.push({x:(x+X)/2,z:(z+Z)/2,r:Math.hypot(X-x,Z-z)*.5+.15,ground:kind===9,kind,low,high,
      start:this.start,count:this.count-this.start});
    this.start=this.count;
  }
  data() {
    this.seal();
    return new Uint8Array(this.buf, 0, this.count * stride);
  }
}

export function box(m, x,y,z, w,h,d,color) {
  const x0=x-w/2,x1=x+w/2,z0=z-d/2,z1=z+d/2;
  const a=[x0,y,z0], b=[x1,y,z0], c=[x1,y,z1], e=[x0,y,z1];
  const A=[x0,y+h,z0], B=[x1,y+h,z0], C=[x1,y+h,z1], E=[x0,y+h,z1];
  m.quad(a,A,B,b,color);
  m.quad(c,C,E,e,tint(color,.86));
  m.quad(b,B,C,c,tint(color,.81));
  m.quad(e,E,A,a,tint(color,.94));
  m.quad(A,E,C,B,tint(color,1.13));
  m.quad(a,b,c,e,tint(color,.56));
}
export function rod(m,a,b,ra,rb,color,sides=6) {
  const axis = unit(sub(b,a));
  const i = unit(cross(axis, Math.abs(axis[1])>.85 ? [0,0,1] : [0,1,0]));
  const j = cross(axis,i);
  let last, top, n;
  for (let k=0;k<=sides;k++) {
    const t = k*tau/sides;
    const v = i.map((u,l)=>u*Math.cos(t)+j[l]*Math.sin(t));
    const p = a.map((u,l)=>u+ra*v[l]), q = b.map((u,l)=>u+rb*v[l]);
    if (k) m.quad(last,top,q,p,color,n,n,v,v);
    last=p; top=q; n=v;
  }
}
export function lathe(m,x,y,z, profile,color,sides=10,offset=0) {
  for (let i=1;i<profile.length;i++) {
    const [ya,ra]=profile[i-1], [yb,rb,shade=color]=profile[i];
    let a,b;
    for (let k=0;k<=sides;k++) {
      const t = k*tau/sides+offset;
      const p = [x+Math.sin(t)*ra,y+ya,z+Math.cos(t)*ra];
      const q = [x+Math.sin(t)*rb,y+yb,z+Math.cos(t)*rb];
      if(k) m.quad(a,b,q,p,shade);
      a=p; b=q;
    }
  }
}
