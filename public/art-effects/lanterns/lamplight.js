import {lamps,height} from './land.js';

// The two lips of the glass in the lantern's 3.32 m profile. Share these with
// the model: a short garden lamp and a lamp on the hillside are not at y=3.
export const glass=[2.617,2.884];
export const lights=lamps.map(([x,z,h])=>[x,height(x,z)+h*(glass[0]+glass[1])/(2*3.32),z]);
export const reach=8;

// Four side views and one looking straight down, all with the *same* centre
// of projection. The roof cuts off upward light. Render a little beyond 90°
// so the filtering footprint sees real geometry on both sides of every edge.
export const aperture=.958;
export const atlases=[
  {cols:13,rows:13,size:156}, // immobile scenery; fits a 2048 px target
  {cols:6,rows:5,size:224},   // only faces intersecting a moving actor
];
export function rect(atlas,tile) {
  const {size,cols}=atlases[atlas];
  return [(tile%cols)*size,Math.floor(tile/cols)*size,size,size];
}

// A 2 m cell indexes every overlapping pool, not the N lamps closest to the
// observer. Two packed words per cell leave the entire table below 16 KiB.
export function lightTable() {
  const table=new Float32Array(384+768*4);
  const cells=new Uint32Array(table.buffer,1536);
  for(const [id,pos] of lights.entries()) {
    const [x,,z]=pos;
    table.set(pos,4*id);
    const a=lamps[id][3]||0;
    table.set([Math.sin(a),Math.cos(a),Math.cos(a),-Math.sin(a)],256+4*id);
    for(let i=Math.floor((x-reach)/2);i<=(x+reach)/2;i++)
      for(let j=Math.floor((z-reach)/2);j<=(z+reach)/2;j++) {
        const dx=Math.max(0,Math.abs(i*2+1-x)-1);
        const dz=Math.max(0,Math.abs(j*2+1-z)-1);
        if(dx*dx+dz*dz>=reach*reach) continue;
        const base=2*((j+16)*32+i+16);
        const word=base+(cells[base]>>>24?1:0);
        if(i< -16||i>=16||j< -16||j>=32||cells[word]>>>24)
          throw Error('Light grid capacity');
        cells[word]=cells[word]*256+id+1;
      }
  }
  return table;
}

// Conservative sphere in plan, with a separate vertical interval. Keep a
// caster on *both* faces wherever it can straddle an edge of the cube.
function faces(light,x,y,z,r,h,visit) {
  x-=light[0];z-=light[2];
  if(x*x+z*z>(reach+r)**2) return;
  const drop=light[1]-y;
  if(drop>0 && drop>=(Math.max(Math.abs(x),Math.abs(z))-r)*aperture) visit(0);
  const side=(u,v)=>u+r>Math.max(Math.abs(v)-r,drop-h,-drop,0)*aperture;
  if(side(x,z)) visit(1);
  if(side(-x,z)) visit(2);
  if(side(z,x)) visit(3);
  if(side(-z,x)) visit(4);
}

export function scenery(ranges) {
  const lists=Array.from({length:lights.length*5},()=>[]);
  for(const [id,light] of lights.entries()) {
    for(const b of ranges) {
      // The floor and cobbles receive light, not their own depth. Omit only
      // this lamp's housing, not the poles of other lamps or the wall caps.
      if(b.lamp===id||b.ground||b.kind===10||b.kind===13) continue;
      faces(light,b.x,b.low,b.z,b.r,b.high-b.low,f=>lists[id*5+f].push(b));
    }
  }
  return lists;
}

export function movers(table,view) {
  const tiles=[],players=[[],[]];
  function add(n,[x,y,z],r,h) {
    for(const [i,light] of lights.entries()) {
      faces(light,x,y,z,r,h,face=>{
        const slice=i*5+face;
        let tile=tiles.indexOf(slice);
        if(tile<0) {tile=tiles.length;tiles.push(slice);}
        // The spare component of each position holds its downward tile;
        // a second vec4 contains the four side tiles. Zero means unoccupied.
        table[face?128+i*4+face-1:i*4+3]=tile+1;
        players[n].push({slice,tile});
      });
    }
  }
  table.fill(0,128,256);
  for(let i=3;i<128;i+=4) table[i]=0;
  add(0,view.hero,.49*view.scale,1.73*view.scale);
  add(1,view.partner,1.56,1.73);
  if(tiles.length>atlases[1].cols*atlases[1].rows) throw Error('Moving shadow capacity');
  return players;
}
