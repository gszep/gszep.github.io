import {abs,atan2,clamp,delta,floor,hypot,lerp,max,min,mix,plus,side,smooth} from './base.js'

// X east, Z north, Y height in metres. The bridge is viewed looking north;
// descend towards the viewer, double back, then take the pale S on the ridge.
const knots=[
  [-9,-6,75],[-5,-3,51],[-4.42,-.58,37],[-4.58,0,28],[-4.61,-.37,19],[-4.34,-1.42,10.5],
  [-3.9,-2.98,-7],[-2.5,-4,-23],[2,-4.65,-34],[10,-4.95,-39],[21,-5.1,-38],
  [30,-5.3,-30],[34,-5.42,-13],[31,-5.45,6],[23,-5.36,21],[12,-5.28,39],
  [8,-5.14,53],[9,-4.9,68],[18,-4.3,86],[23,-3.3,104],[22,-2,122],
  [16,-.45,144],[14,.8,166],[19,2.9,187],[30,5,203],[34,6.8,220],
  [30,8.8,238],[19,11.4,262],[20,13.9,283],[31,16,301],[39,17.4,317],
  [39,19.4,342],[28,22,368],[6,24.6,388],[-20,26.3,399],[-42,27.5,414],
  [-50,28.6,429],[-49,29.6,447],[-41,30.4,456],[-28,31.2,460],[-11,32.4,455],
  [3,33.8,441],[21,35.6,419],[42,37.8,404],[66,40.2,404],[89,42.4,419],
  [105,44.4,439],[108,45.8,455],[101,47,467],[89,47.6,470],[74,48.4,466],
  [51,49.9,450],[34,51.4,447],[18,53.3,455],[10,55.7,475],[4,57.5,498],
  [-11,58.6,513],[-31,58.3,518],[-57,57.4,516],[-81,56,525],
  [-91,54.6,546],[-87,53.5,569],[-73,53,589],[-70,53.2,605],[-76,53.8,620],
  [-97,55.4,642],[-114,57.5,665],[-116,59,682],[-108,60.2,694],[-92,61.6,700],
  [-79,62.6,694],[-65,63.8,676],[-50,65.8,661],[-29,68.2,659],[-11,70.6,673],
  [8,73,699],[31,74.5,713],[54,76,715],[75,77.3,706],[89,79,681],[100,81,665],
  [119,83,659],[136,84.7,666],[144,85.8,680],[141,86.9,699],[129,88.4,716],
  [103,90.7,729],[84,92.8,748],[81,94.4,772],[89,96.7,793],[108,99,808],
  [131,101,816],[147,102.4,827],[151,104.3,847],[146,106.6,867],[131,109,893],
  [127,110.5,912],[129,111.3,927],[137,111.8,946],[151,111,962],[161,109,976]
]
for(let i=31;i<knots.length;i++) knots[i][0]+=[13,43,88,133,172][i-31]??185
const raw=[], markers=[]
let length=0
for(let i=0;i<knots.length-1;i++){
  const a=knots[max(0,i-1)], b=knots[i], c=knots[i+1], d=knots[min(knots.length-1,i+2)]
  for(let j=0;j<64;j++){
    let t=j/64
    const p=b.map((n,k)=>n+.5*t*((c[k]-a[k])+t*((2*a[k]-5*n+4*c[k]-d[k])+t*(-a[k]+3*n-3*c[k]+d[k]))))
    const q=raw.at(-1)
    if(q)length+=hypot(p[0]-q.p[0],p[2]-q.p[2])
    if(!j)markers[i]=length
    raw.push({p,s:length})
  }
}
const origin=markers[3]
export const at=i=>markers[i]-origin
export const start=-42, finish=at(97), end=floor(length-origin-2)
const nodes=[]
for(let i=1,s=start-1;s<=end+1;s+=.5){
  while(raw[i].s<s+origin)i++
  const a=raw[i-1],b=raw[i], p=mix(a.p,b.p,(s+origin-a.s)/(b.s-a.s))
  nodes.push({p,s})
}
for(let i=1;i<nodes.length-1;i++){
  const a=nodes[i-1].p,b=nodes[i+1].p
  nodes[i].yaw=atan2(b[0]-a[0],b[2]-a[2])
  nodes[i].grade=b[1]-a[1]
}
export const bridges=[[-20,17.5],[at(14)+4,at(16)-4],[at(33)-9,at(35)+1],[at(45)-4,at(46)+8],
  [at(56),at(59)-6],[at(63)-9,at(65)+5],[at(75)-8,at(77)+8],[at(87)-3,at(88)+12],[at(94)+4,at(96)+6]]
export function bridge(s) { return bridges.find(([a,b])=>s>=a && s<b) }
export function width(s) {
  const a=2.22+.99*smooth(13,35,abs(s))
  return a+.31*Math.sin(s*.057)*smooth(44,60,s)+1.85*smooth(finish-27,finish+1,s)
}
export function road(s) {
  s=clamp(s,start,end)
  let t=(s-start+1)*2,i=floor(t),a=nodes[i],b=nodes[i+1];t-=i
  const yaw=a.yaw+delta(a.yaw,b.yaw)*t
  return {s,p:mix(a.p,b.p,t),yaw,grade:lerp(a.grade,b.grade,t),r:side(yaw),w:width(s),
    curve:delta(nodes[i-1].yaw,b.yaw)}
}
export const across=(row,x,y=0)=>{let p=plus(row.p,row.r,x);p[1]+=y;return p}
// Distance bound used when placing promontories, so no outcrop can close a bend.
export function clearance(x,z){
  let near=1e8
  for(let i=0;i<nodes.length;i+=6) {
    const p=nodes[i].p
    near=min(near,(p[0]-x)**2+(p[2]-z)**2)
  }
  return Math.sqrt(near)-4.35
}
