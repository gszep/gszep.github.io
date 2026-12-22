import {Mesh,parts,PI,cos,sin,smooth,abs,unit,sub,cross,address} from './tools.js';

// Contours, not primitives. Each row is a transverse section:
// height, half-width, front/back radius, sagittal offset, lateral offset.
const core=[
  [47.3,.6,1,.35],[48.3,5,4,.2],[49.8,9,6.3,-.83],[52,10.88,7.11,-.92],
  [54.2,10.77,7.23,-.29],[56,10.1,7,.43],[58.1,9.41,7.08,.82],
  [60.2,9.04,6.85,.72],[63.4,9.32,6.65,.4],[65.4,9.75,7.13,.37],
  [68.3,10.68,7.98,.34],[70.1,10.9,8.18,.08],[72.5,10.43,7.63,-.57],
  [74.8,11.43,7.32,-1.06],[76.65,13.38,6.75,-.78],[78.22,14.83,5.82,-.45],
  [79.82,14.2,4.71,-.5],[81.18,11.53,4.68,-.41],[82.38,7.62,4.49,-.37],
  [83.48,5.54,4.4,-.26],[84.8,5.03,4.73,.1],[87.6,4.8,4.79,.12],[88.2,2.6,2.8,.31]
];
const head=[
  [84.83,.65,1.18,5.94],[85.28,2.81,3.57,4.45],[86.31,4.74,5.78,2.32],
  [87.81,5.66,7.06,1.08],[89.78,6.42,7.66,.45],[91.45,6.81,7.83,.09],
  [92.89,6.74,7.88,-.05],[94.33,6.53,7.9,-.09],[96.3,6.34,7.51,-.4],
  [97.4,5.87,6.94,-.44],[98.72,4.92,5.73,-.32],[99.92,3.34,3.32,-.2],
  [100.46,1.9,1.74,-.52],[100.64,.001,.001,-.62]
];
const legs=[
  [0,2.56,6.33,2.9,5.2],[.79,2.97,7.22,3.25,5.2],[1.7,2.91,6.98,3,5.2],
  [2.66,2.42,5.57,1.9,5.2],[3.83,2,3.45,.19,5.2],[5.23,1.88,2.21,-.68,5.2],
  [7.3,1.87,2.15,-.55,5.2],[11.44,2.26,2.71,-.69,5.4],[17.42,3.39,3.83,-.99,5.54],
  [20.25,3.56,3.97,-.94,5.4],[23.73,3.02,3.34,-.44,5.16],[25.8,2.94,3.24,.34,5.18],
  [27.5,3.46,3.84,.5,5.19],[29.63,3.92,4.14,.2,5.24],[32.11,4.26,4.52,.09,5.4],
  [37.55,5.14,5.39,.34,5.6],[41.91,5.8,6.17,.44,5.67],
  [45.68,6.11,6.41,-.09,5.62],[48.2,6.18,6.86,-.43,5.61],[51.16,5.53,6.56,-.54,5.5],
  [53.76,3.67,4.13,-.24,5.26],[54.9,.01,.01,.04,5.26]
];
const arms=[
  [40.54,.21,.49,1.56,12.67],[40.97,.61,1.39,1,12.69],[42.7,.88,2.07,.45,12.81],
  [44.78,1.15,2.39,.25,12.72],[46.5,1.33,2.29,.23,12.61],[48.6,1.45,1.69,.25,12.58],
  [52.45,1.95,2.07,.35,12.78],[56.23,2.81,2.85,.28,13.28],
  [59.09,3.13,3.03,-.23,13.73],[61.31,2.78,2.89,-.64,13.94],
  [63.57,2.97,3.36,-.6,13.91],[67.84,3.44,3.84,-.34,14.04],
  [72.03,3.49,3.74,-.39,13.95],[75.56,3.87,4.34,-.16,13.72],
  [78.12,3.78,4.24,.08,13.39],[79.85,3.22,3.73,-.21,12.84],
  [81.07,2.14,2.28,-.32,12.27],[81.68,.1,.2,-.41,11.69]
];
const fall=(x,w)=>Math.exp(-((x/w)**2));
const shaped=(a,e)=>Math.sign(a)*abs(a)**e;

function contours(mesh,rings,name,sign,joint,tag) {
  const r=parts[name],n=name==='face'?48:36;
  const positions=[];
  for(const [y,w,d,zc,lateral=0] of rings) {
    const ring=[];
    for(let j=0;j<n;j++) {
      const theta=(j/n-.5)*2*PI;
      const sx=sin(theta),cz=cos(theta);
      let x=sign*lateral+w*shaped(sx,.918);
      let z=zc+d*shaped(cz,.937);
      let Y=y;
      if(name==='face') {
        // A projecting plane, the hollow beneath it, and bevelled temples.
        if(cz>0){
          z+=fall(x,1.46)*fall(y-91.49,1.62)*1.19;
          z-=fall(y-92.89,.97)*fall(abs(x)-2.88,2.06)*.56;
          z+=fall(y-89.91,1.5)*fall(abs(x)-3.3,1.93)*.39;
        }
        x+=Math.sign(sx)*fall(z+.9,1.65)*fall(y-90.78,2.19)*.94;
      } else if(name==='trunk') {
        if(cz>0) {
          z+=fall(y-68.5,3.22)*(1.32*fall(abs(x)-5.24,3.6)-.25*fall(x,1.5));
          z+=fall(y-58,4.44)*fall(x,6.2)*.51;
          z-=fall(y-65.4,1.72)*.65*fall(abs(x)-5.7,2.95);
        } else z-=fall(y-74.6,4.6)*fall(abs(x)-5.1,3.2)*1.18;
        Y+=.48*sx*fall(y-69,5.1)-.42*sx*fall(y-79,3);
      } else if(name.includes('Arm')) {
        x-=sign*.69*fall(y-44.91,1.56)*fall(z-1.5,1.4);
        Y-=.46*fall(y-41.42,1.06)*cz+.42*sign*fall(y-79,3);
      } else {
        x+=sign*.74*fall(y-1,1.8)*fall(z-7,3.64);
      }
      // A hand-cut silhouette, held in object space.
      const chip=.063*sin(j*2.19+y*1.578)+.058*sin(j*.9+y*1.11);
      ring.push([x+chip*sx,Y,z+chip*cz]);
    }
    positions.push(ring);
  }
  const start=mesh.size/16;
  for(let k=0;k<rings.length;k++) {
    const row=positions[k],y=rings[k][0];
    const [a,b,f]=joint(y);
    for(let j=0;j<=n;j++) {
      const p=row[j%n];
      const across=sub(row[(j+1)%n],row[(j+n-1)%n]);
      const up=sub((positions[k+1]||row)[j%n],(positions[k-1]||row)[j%n]);
      const normal=unit(cross(across,up));
      const [u,v]=address(r,j/n,(r[6]-y)/(r[6]-r[5]));
      // A continuous stroke across the moving join, not a ball joint.
      const bridge=name.endsWith('Leg')?smooth((y-42.7)/6.31):
        name.endsWith('Arm')?.72*smooth((y-76)/5):0;
      const alpha=Math.atan2(p[0],p[2]+.45);
      const uv=address(parts.trunk,.5+alpha/(2*PI),(89-Math.max(46,y))/43);
      const i=mesh.point(p,tag,[a,b,f,bridge],[u,v,...uv],normal);
      if(k&&j)mesh.face(i-n-2,i-n-1,i,i-1);
    }
  }
  for(let j=1;j<n-1;j++)mesh.face(start,start+j+1,start+j,start);
}
export function sculpture() {
  const mesh=new Mesh();
  for(const kind of [3,2]) {
    contours(mesh,core,'trunk',0,y=>y>77?[1,2,smooth((y-81)/6)]:[0,1,smooth((y-52)/18)],kind);
    for(const s of [-1,1]){
      const k=s<0?3:9,name=s<0?'left':'right';
      contours(mesh,legs,name+'Leg',s,y=>y>41?[k,0,smooth((y-42)/12)]:
        y>15?[k+1,k,smooth((y-23.3)/7.63)]:[k+2,k+1,smooth((y-2.8)/3.8)],kind);
      contours(mesh,arms,name+'Arm',s,y=>y>71?[k+3,1,smooth((y-73)/8)]:
        y>54?[k+4,k+3,smooth((y-58)/8)]:[k+5,k+4,smooth((y-46)/4)],kind);
    }
    contours(mesh,head,'face',0,()=>[2,2,0],kind);
  }
  return mesh;
}
