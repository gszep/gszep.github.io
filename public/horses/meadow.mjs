import {pencil,ink,paper,red,silks,sheet} from './pencil.mjs';

const sage='#797c58',wood='#746044',blue='#667781';

function wash(c,top,bottom,stops){
  const g=c.createLinearGradient(0,top,0,bottom);
  for(const [pos,colour] of stops)g.addColorStop(pos,colour);
  return g;
}

function cloud({line,r,shape},x,y,s){
  const points=[0,1,5,-4,15,-6,20,-14,28,-17,37,-15,43,-24,52,-29,60,-30,67,-26,
    71,-21,79,-22,88,-17,91,-10,100,-8,110,-1,89,0,76,2,47,1,32,3];
  const path=points.map((v,i)=>(v+r()*3)*s+(i%2?y:x));
  shape(path,'#fffaf0c9',.94*s,blue,.58);
  for(let i=0;i<40;i++){
    const a=x+(8+r()*86)*s,b=y-(r()**3*7-3)*s;
    line([a,b,a+6*s,b-4*s],.72,blue,.21);
  }
  line([x-9*s,y+3,x+39*s,y+5,x+128*s,y+1],.86,blue,.4);
}

function hills(p,width,layer){
  const {r,shape,line}=p;
  const high=layer===0,step=high?6:11;
  const crest=x=>{
    const a=x/width*2*Math.PI;
    return (high?211:249)+Math.sin(4*a+.7)*15+Math.sin(7*a-3*layer)*9
      +(high?Math.cos(11*a)*11+Math.sin(17*a)*4+Math.sin(39*a)*2:Math.cos(2*a)*8);
  };
  const ridge=[];
  for(let x=-8;x<=width+step;x+=step)ridge.push(x,crest(x)+(r()-.5)*(high?6:2));
  shape([...ridge,width+15,321,-9,321],high?'#e0e1d3':'#d7d6ab',0);
  line(ridge,high?1.5:1.2,high?blue:sage,.85);
  for(let j=0;j<width*1.1;j++){
    const x=r()*width,y=crest(x)+r()*6;
    const tone=crest(x-14)-crest(x+14);
    const n=(6+Math.abs(tone)*1.6)*(.35+r()*.7);
    const dx=n*(high?-.69:-1.5);
    line([x,y+1,x+dx*.52,y+n*.56,x+dx,y+n],r()+.43,high?blue:sage,tone>0?.22:.43);
    if(j%8===0)line([x,y+11,x+15,y+8,x+31,y+3],.7,wood,.26);
  }
  for(let x=0;x<width;x+=32+r()*85){
    const y=crest(x)+8;
    line([x-18,y+5,x,y,x+12,crest(x+18)+6,x+43,crest(x+43)+10],1.1,high?blue:sage,.49);
  }
}

function tree(p,x,y,s,thin=false){
  const {r,c,line,shape}=p;
  c.save();c.translate(x,y);c.scale(s,s);
  const colour=thin?'#5e6249':'#67684a';
  line([-2,0,0,-30,1,-59],3.1,wood);
  for(let i=0;i<5;i++){
    const d=(i%2?1:-1)*(thin?8:17);
    line([-1,-20-i*5,d,-38-i*6],1.3,wood);
  }
  const edge=[];
  for(let j=0;j<42;j++){
    const a=j/21*Math.PI;
    edge.push((thin?10:29)*Math.cos(a)*(.74+r()*.35)+Math.sin(4*a)*2,
      -51+(thin?39:31)*Math.sin(a)*(.89+r()*.19)+r()*6);
  }
  shape(edge,thin?'#979569':'#acaa78',1.27,colour);
  for(let j=0;j<92;j++){
    const a=r()*Math.PI*2,v=Math.sqrt(r());
    const x=(thin?10:26)*Math.cos(a)*v,y=-50+(thin?36:29)*Math.sin(a)*v;
    const k=2+r()*4;
    line([x-k,y+4,x,y-2,x-3,y+6,x+k,y-1,x-1,y+8],.75+r()*.94,
      x-y*.3<10?'#f3df9d':colour,.25+r()*.52);
  }
  c.restore();
}

function mill({c,shape,line},x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  shape([-21,1,-14,-67,12,-67,21,0],'#fff2d0',1.7,wood);
  shape([-19,-65,0,-84,18,-65,14,-59,-13,-60],'#aa5136',1.7,ink);
  for(let i=0;i<15;i++)line([14+i*.41,-58+i*4,5,-53+i*4],1,wood,.62);
  line([-6,-2,-6,-16,-1,-20,4,-17,4,0],2.3,wood);
  shape([-4,-49,1,-50,1,-40,-4,-40],ink,1);
  c.restore();
}

function sails({c,shape,line,oval},x,y,s,angle){
  c.save();c.translate(x,y-62*s);c.scale(s,s);c.rotate(angle);
  for(let i=0;i<4;i++){
    c.rotate(.5*Math.PI);
    shape([13,0,56,0,55,11,14,6],paper,1.24,wood);
    for(let k=15;k<56;k+=6)line([k,.5,k-2,5+k*.08],1.03,wood);
    line([-1,0,58,-1],2.7);
  }
  oval(0,0,4,4,wood,1.2);
  c.restore();
}

function barn({c,shape,line,oval},x,y,s){
  c.save();c.translate(x,y);c.scale(s,s);
  shape([30,0,30,-52,33,-61,42,-65,49,-62,54,-54,54,0],'#eedcb7',1.8,wood);
  for(let k=0;k<8;k++)line([31,-48+k*6,53,-47+k*6],1,wood,.7);
  shape([-59,0,-57,-34,-37,-54,11,-54,38,-33,37,1],'#b66447',1.8);
  for(let i=-54;i<37;i+=4)line([i,-31,i-1,-2],1.2,i<0?wood:'#df9c73',.76);
  shape([-64,-31,-49,-56,-35,-64,12,-64,30,-57,42,-32,37,-34,25,-53,
         12,-58,-1,-51,-13,-30],'#686456',2);
  for(let k=0;k<14;k++)line([-45+k*4,-59,-61+k*4,-34],1,paper,.35);
  shape([1,0,2,-24,23,-25,23,0],wood,2,paper);
  line([1,-1,22,-23,1,-23,23,0],1.9,paper);
  for(let k=0;k<3;k++)shape([-53+k*13,-23,-45+k*13,-23,-45+k*13,-16,-53+k*13,-16],ink,1.4,paper);
  oval(12,-41,4.6,4.6,ink,1.7,paper);
  line([11,-64,11,-78,22,-79,18,-81,22,-78,18,-75],1.24);
  c.restore();
}

function grass({line,r,oval},x,y,s,flower=false){
  const tip=s*(9+r()*14);
  for(let i=0;i<5;i++){
    const a=(r()-.5)*25*s,b=s*(3+r()*12);
    line([x+r()*6*s,y,x+a*.5,y-b*.72,x+a,y-b],.62+s*.5,sage,.8);
  }
  if(flower){
    const a=x-6*s+r()*10*s,b=y-tip;
    line([x,y,x+1,y-tip*.5,a,b],s*.94,sage);
    oval(a,b,s*3.7,s*2.7,r()<.52?'#bc4c2b':paper,.6,wood);
    oval(a,b,s*1.25,s*1.1,'#ca8b27');
  }
}

function fence(p,width){
  const {r,shape,line}=p;
  for(let k=0;k<width;k+=76){
    for(const y of [17,29]){
      shape([k-3,y,k+78,y+1,k+78,y+5,k-3,y+5],'#ece0bf',1.2,wood);
      line([k+3,y+3,k+38,y+2.6,k+61,y+4],.86,wood,.72);
    }
    const a=k+4*r();
    shape([a-1,41,a,9,a+4,5,a+8,8,a+6,42],'#d9c295',1.54,wood);
    line([a+6,9,a+4,40],1.53,wood);
    for(let j=0;j<6;j++)grass(p,a+r()*71,42+3*r(),r()*.66+.24,j===1);
  }
}

function track(p,width){
  const {r,c,line,oval}=p;
  c.fillStyle=wash(c,0,690,[[0,'#dfd5ad'],[.08,'#efe1bc'],[.36,'#f3e6c8'],[.94,'#f3e4c5'],[1,'#d9cd9d']]);
  c.fillRect(0,0,width,700);
  for(let j=0;j<4;j++){
    const y=152+j*150;
    c.fillStyle=wash(c,y-44,y+23,[[0,'#fff5d600'],[.62,'#fff5df66'],[1,'#b68b5000']]);
    c.fillRect(0,y-44,width,68);
    for(let k=0;k<145;k++){
      const x=width*r(),b=y+(r()+r()-1)*23;
      line([x,b,x+3+r()**4*114,b+r()*1.8-1],.5+r(),wood,.08+r()*.29);
    }
  }
  for(let j=0;j<410;j++){
    const x=r()*width,y=r()*677;
    const n=1+Math.floor(r()*6);
    for(let k=0;k<n;k++){
      const a=x+r()*21,b=y+r()*6;
      line([a,b,a+2+r()*9,b-.6-r()*2],.74+r()*.8,wood,.14+r()*.22);
    }
    if(j%6===0)oval(x,y,2+4*r(),1+r(),'#b38f644c',.75,'#795e435e');
    if(j%9===0)grass(p,x,y,.26+.43*r());
  }
}

function verge(p,width){
  const {c,line,r,shape}=p;
  const ground=[];
  for(let x=-1;x<=width+10;x+=8)ground.push(x,76+Math.sin(x*.021)*4+r()*4);
  shape([...ground,width+10,138,-1,138],wash(c,71,128,[[0,'#c3bc87'],[1,'#9c9c67']]),1.6,sage);
  for(let k=0;k<340;k++){
    const x=r()*width,y=76+r()*58;
    line([x,y,x-16,y-4,x+1,y-3,x-18,y-10],1,sage,.5);
    if(k%2===0)grass(p,x,y,r()*1.85+.54,k%4===0);
  }
}

// Draw the detailed plates once. Only the windmill, birds and the offsets
// change on an exposure, like four long strips under a rostrum camera.
export function meadow(w,scale){
  const density=Math.min(2,scale);
  const plate=(width,height,seed,paint)=>sheet(width,height,density,c=>paint(pencil(c,seed),width));
  const skyline=plate(1560,324,7,(p,width)=>{
    for(let i=0;i<9;i++)cloud(p,156*i+20,83+p.r()*108,.76+p.r()*.74);
    hills(p,width,0);hills(p,width,1);
  });
  const farWidth=Math.max(1110,Math.ceil(w));
  const size=Math.max(.77,Math.min(1.32,w/1080));
  const wind=w*.132,house=Math.min(farWidth-89,w*.836);
  const fields=plate(farWidth,322,911,(p,width)=>{
    const {r,line,shape}=p;
    shape([-5,282,width*.21,252,width*.38,269,width*.72,241,width+5,282,width+5,322,-5,322],'#d0c48d',1.4,sage);
    for(let i=0;i<width;i++){
      const x=r()*width,y=282+r()*28;
      line([x,y,x+(.5-x/width)*68,y-17*r()],.86,wood,.36);
    }
    for(let i=0;i<width/11;i++){
      const x=r()*width,y=264+21*Math.cos(x/width*Math.PI*4);
      p.oval(x,y+12,10+r()*7,7+r()*8,r()<.5?'#a5a77d':'#c2bb82',.91,sage);
      for(let j=0;j<10;j++){
        const z=x-9+r()*14,b=y+r()*11;
        line([z,b+10,z+8,b+2,z+5,b+11],.9,sage,.49);
      }
    }
    for(let i=0;i<width/35;i++){
      const x=r()*width;
      if(Math.abs(x-wind)>59*size && Math.abs(x-house)>64*size)
        tree(p,x,286+r()*9,.28+r()*.55,r()<.48);
    }
    for(const x of [wind-71*size,wind+49*size,house-63*size,house+68*size]){
      tree(p,x,292,size*.83,true);
      tree(p,x+14,294,size*.69,true);
    }
    mill(p,wind,288,size);
    barn(p,house,290,size*.97);
    for(let i=0;i<width/5;i++)grass(p,r()*width,297+r()*16,.6+r()*.65,i%5===0);
  });
  const rail=plate(1216,58,80,fence),dust=plate(1250,700,729,track);
  const flowers=plate(1200,135,77,verge);
  const sky=sheet(w,293,density,c=>{
    c.fillStyle=wash(c,0,255,[[0,'#e3e9e2'],[.65,'#faf2dc'],[1,'#fbe5b6']]);c.fillRect(0,0,w,293);
    const p=pencil(c,313),x=w*.842,y=151,s=size*40;
    p.oval(x,y,s,s,'#f2cc78',1.27,'#d3994e');
    for(let j=0;j<22;j++){
      const a=j*.285;
      p.line([x+Math.sin(a)*(s+7),y+Math.cos(a)*(s+7),
              x+Math.sin(a)*(s+12+p.r()*8),y+Math.cos(a)*(s+12+p.r()*8)],1.29,'#ca8b41',.72);
    }
  });
  return (c,t,scroll)=>{
    function repeat(image,width,top,height,move,extra){
      const start=-(scroll*move%width);
      for(let x=start;x<w;x+=width){
        c.drawImage(image,x,top,width+.5,height);
        extra?.(x);
      }
    }
    c.drawImage(sky,0,0,w,293);
    repeat(skyline,1560,0,324,.027);
    const p=pencil(c,77);
    repeat(fields,farWidth,0,322,.095,x=>{
      if(wind+x>-91 && wind+x<w+91)sails(p,wind+x,288,size,t*.53+.26);
    });
    repeat(dust,1250,302,700,1);
    repeat(rail,1216,271,58,.56);
    for(let j=0;j<5;j++){
      const x=(w*.18+j*19+t*17)%(w+80)-30,y=131+Math.sin(j*4.5)*13+j*5;
      const a=3.7*Math.sin(t*7+j);
      p.line([x-7,y-a,x-3,y-2,x,y+1,x+4,y-3,x+8,y-a],1.7,ink,.84);
    }
    repeat(flowers,1200,868,135,1.38);
  };
}
