// Pressure, dry filaments and seeded marks adapted from the pencil study.
export const ink='#342f2d',paper='#fff8e5',red='#b63927';
export const silks=[red,'#295a88','#ae671c','#286b52'];
export function random(seed){
  return ()=>{
    seed=Math.imul(seed^(seed>>>16),0x21f0aaad);
    seed=Math.imul(seed^(seed>>>15),0x735a2d97);
    seed^=seed>>>15;
    return (seed>>>0)/4294967296;
  };
}

export function pencil(c,seed){
  const r=random(seed);
  const wobble=()=>r()+r()-1;
  c.lineJoin=c.lineCap='round';

  // Lay graphite in short overlapping runs. The low-frequency error belongs
  // to the hand, the much smaller, faster error to individual fibres.
  function line(points,w=1,colour=ink,alpha=1){
    const p=[];
    for(let i=2;i<points.length;i+=2){
      const x=points[i-2],y=points[i-1],dx=points[i]-x,dy=points[i+1]-y;
      const n=Math.ceil(Math.hypot(dx,dy)/(4+w*.42))||1;
      const bow=(n>2?1:0)*wobble()*Math.min(n*.12,2.6);
      for(let j=0;j<n;j++){
        const t=j/n,b=bow*Math.sin(t*Math.PI);
        p.push(x+t*dx+b*.6,y+t*dy+b);
      }
    }
    p.push(points.at(-2),points.at(-1));
    const old=c.globalAlpha;
    c.strokeStyle=colour;
    const fibres=w>2?4:w>1?3:2;
    for(let j=0;j<fibres;j++){
      c.globalAlpha=old*alpha*(j?.51:.78);
      c.lineWidth=j?Math.max(.38,w*(.15+.35*r())):w*.83;
      c.beginPath();
      const ox=wobble()*w*.54,oy=wobble()*w*.54;
      const tooth=Math.min(1.75,.48+w*.14);
      for(let k=0;k<p.length;k+=2){
        const x=p[k]+ox+wobble()*tooth,y=p[k+1]+oy+wobble()*tooth;
        if(!k || (j && r()<.043))c.moveTo(x,y);else c.lineTo(x,y);
      }
      c.stroke();
    }
    c.globalAlpha=old;
  }
  function shape(points,fill,w=1,colour=ink,alpha=1){
    c.beginPath();
    for(let i=0;i<points.length;i+=2)c.lineTo(points[i],points[i+1]);
    c.closePath();
    if(fill){c.fillStyle=fill;c.fill();}
    if(w)line([...points,points[0],points[1]],w,colour,alpha);
  }
  function oval(x,y,rx,ry,fill,w=0,colour=ink,angle=0){
    const p=[];
    for(let i=0;i<18;i++){
      const a=i*Math.PI/9;
      const u=rx*Math.cos(a)*(1+.05*wobble()),v=ry*Math.sin(a)*(1+.1*wobble());
      p.push(x+u*Math.cos(angle)-v*Math.sin(angle),y+v*Math.cos(angle)+u*Math.sin(angle));
    }
    shape(p,fill,w,colour);
  }
  return {c,r,line,shape,oval};
}

// Hand-lettered on a seven-by-ten grid. No fonts or text rasterization.
const letters={
  A:'0a 31 40 7a/16 66',B:'0a 00 50 61 63 54 05 45 66 68 5a 0a',
  C:'72 60 20 01 08 2a 5a 79',D:'0a 00 40 62 68 4a 0a',
  E:'60 00 0a 6a/05 55',F:'60 00 0a/05 55',G:'62 50 20 02 08 2a 5a 69 65 45',
  H:'00 0a/60 6a/05 65',I:'00 40/20 2a/0a 4a',J:'10 60 5a 1a 08',
  K:'00 0a/60 05 7a',L:'00 0a 6a',M:'0a 00 46 80 8a',
  N:'0a 00 6a 60',O:'20 50 72 78 5a 2a 08 02 20',P:'0a 00 50 61 64 45 05',
  Q:'20 50 72 78 5a 2a 08 02 20/47 8a',R:'0a 00 50 62 54 05 25 7a',
  S:'71 50 20 02 14 65 78 5a 2a 09',T:'00 80/40 4a',U:'00 08 2a 5a 78 70',
  V:'00 3a 4a 70',W:'00 2a 55 7a 90',X:'00 7a/70 0a',Y:'00 35 70/35 3a',
  Z:'00 70 0a 7a','!':'00 06/09 0a','/':'60 0a',
  0:'20 40 62 68 4a 2a 08 02 20',1:'02 30 3a/0a 6a',2:'02 20 40 62 64 0a 6a',
  3:'01 20 50 62 54 25 55 67 69 4a 1a 09',4:'50 06 76/50 5a',
  5:'60 10 04 44 65 68 4a 1a 09',6:'60 30 02 08 2a 4a 68 65 44 24 05',
  7:'00 70 2a',8:'20 50 72 54 15 07 19 4a 69 77 55 14 02 20',9:'65 24 02 20 50 62 68 4a 1a'
};
const glyphs={};
for(const [key,s] of Object.entries(letters)){
  const paths=s.split('/').map(group=>[...group.replaceAll(' ','')].map(d=>parseInt(d,16)));
  glyphs[key]={paths,width:Math.max(...paths.flatMap(p=>p.filter((_,i)=>!(i%2))))};
}

export function write(p,text,x,y,size,colour=ink,bold=1.14,arc=0){
  const {c,line,r}=p;
  const gap=bold>1.7?3.45:2.7;
  const widths=[...text].map(k=>(glyphs[k]?.width??3.6)+gap);
  const length=widths.reduce((a,b)=>a+b)-gap;
  size=Math.min(size,9.05*c.canvas.width/c.getTransform().a/(length+bold));
  c.save();c.translate(x,y);c.scale(size/10,size/10);
  let pos=-length/2;
  for(let i=0;i<text.length;i++){
    const g=glyphs[text[i]];
    if(g){
      const t=(2*pos+g.width)/length;
      c.save();c.translate(pos+g.width/2,arc*t*t+(r()-.5)*.52);
      c.rotate((r()-.5)*.134+t*arc*3.5/length);
      c.transform(1,0,-.07,1,0,0);c.translate(-g.width/2,-5);
      if(bold>1.7){
        for(const path of g.paths)line(path.map((v,k)=>v+(k%2?.86:.47)),bold+.35,'#634936',.36);
        for(const path of g.paths)line(path,bold+1,paper);
      }
      for(const path of g.paths)line(path,bold,colour);
      c.restore();
    }
    pos+=widths[i];
  }
  c.restore();
}

export function sheet(width,height,scale,paint){
  const image=document.createElement('canvas');
  image.width=Math.ceil(width*scale);image.height=Math.ceil(height*scale);
  const c=image.getContext('2d');
  c.scale(image.width/width,image.height/height);
  paint(c);
  return image;
}
