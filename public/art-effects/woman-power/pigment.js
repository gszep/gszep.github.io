import {Mesh,parts,front,PI,hypot,random,rgb,tint,mix,cos,sin} from './tools.js';

// Draw lists for the paint sheet. A mark is a bent, tapered ribbon, then
// the GPU applies the changing load, cut ends and individual bristles.
class Brush extends Mesh {
  rnd=random(41289);
  box(r,base) {
    const [x,y,w,h]=r;
    this.rect=r;
    this.clip=[x,y,x+w,y+h];
    this.stroke(base,x-w*.3,y+h*.5,x+w*1.3,y+h*.5,h*1.5,0,1.4,1);
  }
  stroke(col,x,y,u,v,w,b=0,opacity=1,taper=.92) {
    const dx=u-x,dy=v-y, len=hypot(dx,dy)||1;
    const nx=-dy/len,ny=dx/len;
    const shade=[...rgb(col),opacity],seed=this.rnd(0,256);
    const N=b?6:1;
    for(let k=0;k<=N;k++) {
      const f=k/N,t=f*1.24-.12;
      const cx=x+t*dx,cy=y+t*dy, bend=b*4*t*(1-t);
      for(const s of [-1,1]) {
        const off=s*w*.62*mix(1,taper,f)+bend;
        this.point([cx+nx*off,cy+ny*off,0],0,shade,[t,s*1.24,seed,w],this.clip);
      }
      const a=this.size/16-4;
      if(k!==0)this.face(a,a+2,a+3,a+1);
    }
  }
}

const oil={
  butter:'f9d496',flour:'f9dfbc',ochre:'eeb651',apricot:'efbc88',coral:'e88d6d',
  rose:'da7763',red:'c1533c',peach:'e4af94',clay:'a96b57',wine:'83544d',
  slip:'c89581',plum:'816365',lilac:'ae9597',pearl:'c3aca4',shell:'d7bea4',
  ash:'918482',grey:'939192',sage:'89917e',lichen:'acac8b',lake:'3d876f',
  pine:'38645d',jade:'7fb196',slate:'666e7e',blue:'526b94',air:'7ca7b6',
  petrol:'30485b',umber:'625554',honey:'e8bf89',aqua:'478e9a',lead:'797775'
};
function figurePaint(brush,part,base,palette,lines) {
  const r=parts[part],R=brush.rnd;
  const [x,y,w,h,radius,minY,maxY]=r;
  const half=PI*radius,X=(w-14)/(2*half),Y=(h-14)/(maxY-minY);
  brush.box(r,oil[base]);
  function mark(color,a,b,c,d,width,bend=0,opacity=.93,taper=R(.67,1.14)) {
    const theta=Math.atan2(b-d,c-a);
    const scale=hypot(sin(theta)*X,cos(theta)*Y);
    for(let i=-1;i<=1;i++) {
      const offset=half*i*2;
      if(Math.min(a,c)+offset>half+width || Math.max(a,c)+offset< -half-width)continue;
      brush.stroke(oil[color],x+w*.5+(a+offset)*X,y+7+(maxY-b)*Y,
        x+w*.5+(c+offset)*X,y+7+(maxY-d)*Y,width*scale,bend*scale,opacity,taper);
    }
  }
  for(let k=0;k<145;k++) {
    const u=R(-half,half),v=R(minY,maxY);
    mark(palette[k%palette.length],u,v,u+R(-6,5),v+R(-10,4),R(1.4,6),R(-.72,.64),R(.13,.57));
  }
  for(const args of lines) mark(...args);
  // Thin, skipping returns of the same brush over the heavier passages.
  for(const [col,a,b,c,d,width,bend=0] of lines) {
    if(R()>.56||width<1)continue;
    const ox=R(-.47,.49)*width,oy=R(-.46,.46)*width;
    mark(col,a+ox,b+oy,c+ox*.8,d+oy*.8,width*R(.04,.35),bend+R(-.24,.24),R(.23,.65));
  }
}
function woman(b) {
  // Angular coordinates (arc length, height) keep each stroke attached
  // as she turns, including the planes on the back of the head and neck.
  figurePaint(b,'face','shell',['ash','slate','apricot','jade','peach','honey'],[
    ['slate',12,88,18,97,7,-1],['ash',21,99,19,89,6,2],['lead',-18,85,-14,97,7,.4],
    ['air',-23,93,-15,99,6,-1],['sage',13,91,20,87,3,.6],['lake',-14,98,-10,90,2,-1,.66],
    ['peach',-14,89,-7,87,4,.4],['ochre',-12,98,-8,90,4,1,.68],
    ['butter',-10,96,-3,102,7,-.2],['butter',-5,100,-1,87,6,.36],
    ['apricot',-7,95,-3,88,4,.38,.84],['flour',-5,96,.2,99,2.3],
    ['ash',-10,94,-7.6,90,2,-.5],['rose',-9,92,-6,88,1.2,-.25,.8],
    ['peach',-5.4,88,-2.6,92.6,3,.4],['coral',-6,89,-1,93,1.4,.34,.69],
    ['flour',-2.3,87,.9,88,2.9],['lead',-6.4,88,1,85.9,.84,.54],
    ['red',-5,87,-2.7,86,.6,.32],['slate',2,86.3,7,96,6,-.35],
    ['air',1,97,11,95,4,.74],['aqua',7,99,2,94,3,-.7,.76],
    ['sage',6,100,.3,96,2,-.4],['lake',4,96.5,7,98,1.7,.5,.75],
    ['slate',-.7,99,3.2,100,2.4],['lead',1,99.4,2,97.6,3],
    ['clay',1.2,87,3,94,2.9,.2],['coral',2.2,93.4,4.6,94.1,1.7],
    ['grey',3.4,90.7,7.2,93.9,2.5,.34],['lilac',4,90,8.1,93.4,1.1,1],
    ['slip',6,89,9,93,2,-.2],['honey',8,89.2,11,92.6,2,.35],
    ['clay',9,88.8,7,86.3,.92,-.22],['coral',1.8,86,6,89,.87,.54],
    ['ash',-1.6,93.4,1.5,94,2.5,-.45],['plum',1.9,94.9,1.6,92.2,1.35,-.4],
    ['honey',-3.9,91.9,.57,93,1.74,-.2],['butter',-.9,95.6,-2.7,94.3,.72],
    ['plum',-2.1,90.5,.71,91.42,.55,-.12,.87],['clay',.4,91.6,1.8,90.4,.61],
    ['peach',-2.6,89.2,1,89.75,1,.14],['sage',1.6,88,3.4,89,1.3,-.32,.79],
    ['ash',2.1,87.7,1.2,86,.75],['red',7.3,88.3,8.9,91,.48,.21],
    ['honey',-1.9,88.1,.42,87.2,2.6,.21],['slate',2.1,97,.24,99,2.22,-.47],
    ['lake',4.1,96.8,6.72,98.86,1.7,.32],['peach',-3.9,92,-6.2,88,1.75,.21],
    ['air',2.46,95,6.61,95.62,2.2,.16],['butter',-.52,92.8,-2,92,1.32,.19],
    ['coral',2.67,93.2,4.62,94.2,1.6,.15],['lilac',3.6,89.9,7,92.6,1.71,.32],
    ['flour',-4.3,95.9,-1.1,96.37,.31],['clay',.5,91.49,2.12,90.76,.51],
    ['red',-4.1,86.81,-1.6,85.8,.56,.22],['pearl',-1.4,85.63,2.1,85.84,.61,.11]
  ]);
  figurePaint(b,'trunk','shell',['sage','pearl','ash','honey','slip','slate','apricot'],[
    ['slate',25,84,34,75,8,-2],['ash',-29,83,-21,72,6,.82],
    ['sage',24,82,17,68,7,.46],['blue',21,73,19,60,4,-.83],
    ['butter',-14,80,-24,82,4,-.6],['peach',-25,79,-30,74,7,1],
    ['slip',23,79,29,74,5,.2],['pearl',26,77,30,66,6,-.74],
    ['ochre',-21,68,-27,75,3,.3,.72],['slate',-27,59,-24,71,4,1],
    ['honey',-26,53,24,63,7,1,.34],['ash',30.5,74,31,57,1.2,1],
    ['lake',25,69,28,71,1,-.2],['peach',28,51,23,60,4,-1],
    ['coral',19,56,22,64,2,.36],['red',-18,67,-20,60,.99,.29],
    ['slate',13,70,16,56,6,.5],['sage',17,53,13,70,4,-1.27],
    ['pine',15,65,14,57,2,.1,.7],['jade',12,59,17,54,2,-1],
    ['plum',-15,55,-12,66,4,.48],['ash',-14,72,-10,56,7,.31],
    ['slate',-10,68,-8.8,56,1.9,-.38],['ochre',-16,78,-12,63,2,.3,.68],
    ['pearl',-6,76,10,76,9,-1],['sage',-12,72,-7,80,4,.4,.82],
    ['slate',14,66,11,77,6,-.6,.69],['slate',5.2,63,12,72,3,.67],
    ['blue',10,66,7.3,60,3,.69],['ash',-6,64,1,70,2,.44],
    ['honey',-5,55,-4.3,67,7,-.27],['honey',-6.3,58,5,65,8,.16],
    ['apricot',-6.3,61,-1,68,4.26,-1,.64],['butter',.5,57,2.6,66,6,-.35,.78],
    ['peach',-6,58,4,58,4,.6,.69],['shell',-6,57,3,58,2,.51,.69],
    ['pearl',-7.8,57,7,53,5,-.28,.73],['slip',-8,57,-3.9,50,4,-.32],
    ['plum',-5.3,56,-1,49,3,.21,.7],['lilac',-2,55,0,49,2,.13],
    ['honey',7,60,2,51,5,.78],['peach',11,57,6,52,4,-.2],
    ['red',7.5,59,12.6,61.8,.99,.35],['aqua',13,58,10,66,.76,.63],
    ['sage',6,61,7,63,.76,-.1],['ash',-8.7,63,-8.3,68,1.2],
    ['peach',-10.2,66,-.3,72,5.3,-.38],['honey',-9.3,69,-.8,73,4,-.66],
    ['shell',-8.7,67,-.9,71.6,2.1,.37],['apricot',-7,65,-1,69,2,.21],
    ['ash',-8.6,64.8,-2.1,67.3,.81,.54],['pearl',.43,68,9.3,67,5,.44],
    ['honey',1.4,70,9,68,3.3,.05,.78],['plum',2.3,68.1,7.7,66.5,.79,.81,.68],
    ['peach',2.4,68.9,7,68.2,1.86,-.33],['coral',4.8,69.8,6.4,70.1,1.05,0,.72],
    ['ash',-4,75,9.4,73,3.4,-.26,.78],['pearl',-9,75,6,74,3,-.43],
    ['sage',-3,76,5,74,2,-.29,.76],['shell',-9.7,78,-2.2,77,2,.26],
    ['honey',-17,80,-6.8,82,3.2,.15],['butter',-12.8,80,-4.9,83.4,2,.36],
    ['sage',-9,78,-3.1,78.4,1.2,.2],['lake',-8.1,78.7,-5.6,78.2,.72,.07],
    ['sage',13.2,77,3.2,80,4.2,.43],['honey',6,81.9,16.3,78.8,3,-.3],
    ['apricot',7.1,83,16,80.5,1.8,-.3],['butter',10.4,79.5,13.9,78.3,1.14],
    ['lead',-11,86,5,81,7,.44],['slate',-3,84.2,10,83,5,.28,.62],
    ['ash',-8,83.5,6,83.1,3.2,.75],['sage',4,81,-4,75.5,2,.3,.87],
    ['red',11.3,81,12.1,86,1.92,-.36],['butter',10.1,80,11.2,84.1,1.44],
    ['lichen',-6.3,84,-7.1,81.8,.81],
    ['sage',-15.5,87.4,-22.4,80.3,4.5,.54],['ochre',-16,80,-7.5,82,2,.36,.68],
    ['honey',-15.2,80,-6.2,82.7,2.43,.51],['peach',16.2,80.1,9.7,83.4,2,-.29],
    ['slate',-20,83.9,-24.6,86.74,3.21,-.4],['sage',-28.1,85.5,-34.7,83.1,5,.4],
    ['ash',19.3,78.5,22,86.2,4,.31],['slip',13,86.9,14.1,81.6,2.92,.67],
    ['rose',8.7,85.8,8.3,81.6,1.72,.32],['butter',10,82.7,10.9,80.7,1.62],
    ['ash',1.3,82,-4,81.6,1.38,.17],['shell',-6.8,84,-4.8,83.5,.59],
    ['grey',-9.72,60,-10.1,70.22,1.5,.23,.88],['apricot',-7.39,61.4,-4.2,66.4,3,.14,.67],
    ['honey',-5.85,58.21,2.4,58.51,3.1,.47,.71],
    ['plum',-11.58,55.6,-5.76,45,4.83,-.31,.69],['lilac',-9,55,-3.91,44,3.74,-.67],
    ['pearl',-5.6,55.8,-.44,47.2,2.78,.43,.84],['ash',-5.42,54.58,-1,46.37,1.72,.33,.71],
    ['honey',7.3,58.81,3.12,45.18,5.83,-.41],['shell',8,53.5,3.17,46.2,3.02,-.55],
    ['slip',11.61,56.7,7.36,47.3,2.14,-.34],['aqua',13.78,58.11,11,47.23,1.4,-.81],
    ['ash',-19.81,46,-17.24,55.6,5,-.62],['slip',23.56,50.76,26.65,46.9,7.23],
    ['slate',14.83,51.23,16.34,45.81,4.5,.44],['honey',-24.31,53.1,-30.9,43.6,4.9,.65],
    ['clay',-6.77,51.36,-.19,47.43,.69,.42,.79],['pearl',-1,48,1.53,52,1.81,-.41]
  ]);
  for(const s of [-1,1]) {
    const warm=s>0;
    const lines=[
      ['slate',-10,79,-8,60,4.1,.6],['jade',-8,62,-11,53,3.1,.32],
      ['honey',9,78,12,65,4.8,-.54],['slip',9,75,9,56,3,.8],
      ['slate',-4.4,76,-5.2,66,4,.45],['sage',-4,64,-3.4,71,3,.34],
      ['ash',-.3,79,-3,71,3.5,.5],['honey',1,80,5,77,3.8,-.83],
      ['apricot',4,79,3.6,66,3.4,-.43],['butter',6,79.9,6.4,63,2.9,.4],
      ['rose',-2.3,59,2.4,64,4.3,.08],['coral',-.3,62.5,2.5,67,3.7,.19],
      ['honey',1,58,4,65,3.7,.39,.78],['red',-3.1,61,-.8,63,1.4,-.1,.75],
      ['sage',-4,56,-4.4,63,2,.18],['jade',-7,65,-6.8,59,1.5,.24],
      ['ash',.7,44,-2.4,57,3.1,-.24],['honey',4,58,.59,45,3.6,.67],
      ['plum',-2,49,-1.4,43,.85,-.14],['slate',5,49,4,42,.91,-.3]
    ];
    if(!warm)lines.push(
      ['ochre',4.3,77,3,64,3.1,.46],['slate',4.2,71,4.8,64,.54,-.36],
      ['sage',-.12,73,-1.1,56,4.68,.19],['pine',-2,64,-2.5,53,2,.24,.66],
      ['lake',-3,54,-4.1,60,1.4,-.35],['rose',-3.6,61.6,.6,65,2.4,.35],
      ['clay',4.6,64,3,54,2,.56],['butter',3.4,63.7,.72,54,3.7,-.38],
      ['shell',.8,56,3,47,2.9,-.27],['pine',-1,49,.3,45,.77,.16]
    );
    else lines.push(
      ['grey',-1.8,74,.82,79,3,.12],['slate',-1.75,70,1.1,73,2,.23,.67],
      ['honey',1.9,70,6.6,74,3,.08,.86],['peach',.5,67,5.1,70,2.6,.25],
      ['apricot',1.5,64,4.2,61,3,-.3],['red',-2.5,61,.6,63,1.4,.2,.6]
    );
    lines.push(['slip',1.9,41.1,.78,46.4,1.18,.18],['honey',3.64,41.1,3,46,1.74],
      ['ash',4.1,40.8,4.03,44.9,.44],['honey',-3.7,44.2,-2.1,46.8,.93,-.24],
      ['slate',1.3,43.2,1.68,46.46,.47,.28],['plum',6.2,41.4,6.46,44.29,.49]);
    figurePaint(b,warm?'rightArm':'leftArm',warm?'slip':'sage',['sage','coral','honey','butter','ash','slate'],
      lines.map(([c,a,y,v,z,w,k=0,o])=>[c,a*s,y,v*s,z,w,k*s,o]));
    const leg=[
      ['slate',10,4,13,31,6,-1],['sage',-13,8,-12,26,4,-1],
      ['lilac',11,30,14,51,5,-.6],['honey',-14,36,-10,54,5,.63],
      ['peach',13,44,11,35,3,.2],['plum',7,52,6,35,3.5,.25],
      ['ash',-6,41,-5,29,4,.4],['clay',-5,31,1,26,4,.2],
      ['peach',1,30,4,26,2.9,.4],['plum',2,27,-4,26,1.3,-.73],
      ['slip',-3,25,-4,10,6,-.45],['apricot',.81,27,.55,11,4,-.59],
      ['blue',-6,10,-6.3,25,2,-.32],['sage',4,8,5,20,2,-.66],
      ['pearl',-1,17,1.1,4,2,.33],['slate',1,3,11,4,4,-.5],
      ['pine',-7,1,3,.6,1.73],['honey',-.6,5,-3,1.6,3],
      ['rose',-2,2,5,1.6,1.8,-.1]
    ];
    if(warm)leg.push(
      ['peach',6,53,1,34,8,-.24],['honey',3,55,-3.5,34,6.12,-.72],
      ['shell',5.4,49,.03,40,3,-.26],['pearl',5.9,45,1.1,34,3.7,.36],
      ['honey',-.55,39,-2.2,32,3.6,-.18],['butter',-4.6,47,-5.3,33,1.5],
      ['plum',4,44,5,32,1,.45],['apricot',-4.2,32,1.2,30,3,.4],
      ['slip',4,34,1,29,3,.28],['lake',7,33,8,49,1.1,.35],
      ['honey',-1.2,21,1.5,10,3,.27]
    );
    else leg.push(
      ['lilac',-4,49,1,34,6,.1],['ash',3,53,-2,44,3.8,.1],
      ['pearl',1.4,45,-2,35,1.84,.21,.7],['plum',4,46,4.1,32,3,.4,.72],
      ['clay',5.6,38,4.3,29,1,.34],['rose',2,33,4,27,1.7,.12,.8],
      ['sage',-5.2,44,-4.7,30,1.1]
    );
    figurePaint(b,warm?'rightLeg':'leftLeg',warm?'shell':'lilac',['ash','peach','slip','plum','shell','sage'],
      leg.map(([c,a,y,v,z,w,k=0])=>[c,a*s,y,v*s,z,w,k*s,.88]));
  }
}

export const masonry=[
  'be743b','e27f63','ce9756','daa555','db765c','939097','9e654c','75857c','616e89','eda845','ba603d','778791',
  'e5b665','cf7b45','9c9888','ca6750','c48765','7a8389','d69b66','b88664','b29d70','c65939','d99756','54908c',
  'c76d44','d3a15c','ae6841','ad6249','e59764','e4b368','c84e36','566c67','c4895c','ba663e','d8a059','547085'
];
function architecture(b) {
  const R=b.rnd;
  const navy='233951',green='245056',ink='343d4b',cream='f3d7a5',brick='944429',milk='bbb29d';
  const pick=arr=>arr[Math.floor(R(0,arr.length))];
  for(let i=0;i<36;i++) {
    const panel=front(i), [x,y,w,h]=panel;
    const base=masonry[i], dark=pick([navy,green,ink]), high=tint(base,cream,.47);
    const stroke=(c,a,v,d,g,f,k=0,o=1,t=R(.73,1.2))=>b.stroke(c,x+a,y+v,x+d,y+g,f,k,o,t);
    b.box(panel,base);
    for(let k=0;k<29;k++) {
      let u=R(0,w),v=R(0,h);
      const dir=R()>.49;
      stroke(pick([brick,high,cream,'d58851',dark,base]),u,v,u+R(-12,dir?155:21),
        v+R(-1,dir?23:170),R(18,88),R(-6,6),R(.05,.32));
    }
    let rows=[4,9,5,6,7,6,5,5,9,7,5,6][i%12];
    if(i>=24)rows=3;
    const kind=i%6;
    const dy=(h-48)/rows;
    const n=[2,1,3,2,4,2][kind],dx=(w-37)/n;
    const strip=tint(base,dark,.34);
    for(let j=0;j<rows;j++) {
      const v=35+dy*j+R(-4,4);
      const ht=dy*R(.42,.66);
      if(kind===1||kind===5) {
        stroke(pick([high,brick,strip]),15,v+ht+6,w-11,v+ht+R(-2,11),R(6,18),R(-3,3),.77);
      }
      for(let k=0;k<n;k++) {
        const u=22+k*dx+R(-4,3), e=u+dx*R(.69,.92);
        if(R()<.086&&i>1)continue;
        if(kind===1) {
          const accent=i===1?pick([high,'e8a957','dd8058']):pick([dark,strip,high]);
          stroke(accent,u,v,e,v+R(-4,4),ht,R(-3,3),.9);
          if(j===0||R()<.44)for(let c=u;c<e;c+=R(32,57))
            stroke(pick([high,cream,milk]),c,v-3,c+R(10,32),v,ht*.62,.6,R(.38,.95));
        } else if(kind===3) {
          stroke(strip,u,v+ht*.5,e,v+ht*.56,ht*1.3,R(-2,2),.87);
          stroke(dark,u-1,v,e+7,v+R(0,6),R(5,13),R(-1,2));
          if(R()>.14)stroke(high,u-2,v+ht,e+3,v+ht-4,R(5,15),R(0,4));
          stroke(dark,u,v-3,u+2,v+ht,R(3,8));
        } else {
          const panels=kind===0?4:kind===4?1:kind===5?2:3;
          const step=(e-u)/panels;
          stroke(tint(base,dark,.62),u-4,v+ht*.5,e,v+ht*.52,ht*1.19,R(-3,2));
          for(let q=0;q<panels;q++){
            const l=u+step*q;
            const z=v+R(-3,4),end=v+ht+R(-5,6),tilt=R(-3.4,3);
            stroke(pick([navy,dark,ink]),l,z,l+tilt,end,step*.73,R(-3,2));
            if(kind!==4||R()<.51)
              stroke(pick([cream,milk,'d8cdb0','c6ad89','8a928d']),l+step*.36,z+R(-3,6),
                l+step*.46+tilt,end+R(-6,2),step*R(.42,.83),R(-3,3),R(.65,1.0));
          }
          if(kind===5||R()<.35)stroke(strip,u-4,v-2,e+2,v+1,8);
        }
      }
    }
    for(let k=0;k<=n;k++){
      const u=7+dx*k+R(-3,5);
      if(kind===0 || kind===5 || R()<.29){
        stroke(tint(base,ink,.45),u,21,u+R(-4,7),h,R(9,21),R(-6,4),.79);
        stroke(high,u+7,24,u+R(7,19),h-R(0,90),R(3,8),R(-4,5),.82);
      }
    }
    if(i>=12) {
      const u=R(23,150),k=w*.168;
      stroke(tint(base,navy,.65),u,h-5,u+2,h-55,k+21,1);
      stroke(dark,u,h,u+5,h-47,k);
      stroke(cream,u+22,h,u+23,h-44,3);
      stroke(pick([dark,brick,base]),u-k,h-53,u+k,h-54,11,-3);
    }
    stroke(dark,9,7,6,h,16,-2,.72);
    stroke(strip,w-5,12,w-13,h,22,-3,.83);
    stroke(green,-9,9,w+16,12,22,1,.86);
    stroke(pick([ink,navy,dark]),R(-12,20),18,w-R(1,30),R(12,23),10,-3,.84);
    stroke(high,0,28,w*.71,24,6,2,.89);
    stroke(dark,2,h-8,w+2,h-10,17,1,.85);
  }
}
export function wetPaint() {
  const b=new Brush();
  woman(b);
  architecture(b);
  return b;
}
