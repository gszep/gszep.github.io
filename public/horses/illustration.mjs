import {ease,clamp,rails,flight,finish,stride} from './race.mjs';
import {ink,paper,silks,red,pencil,write,random} from './pencil.mjs';
import {meadow} from './meadow.mjs';

const mix=(a,b,u)=>a+(b-a)*u;
const brown='#856341';
const rank=['1ST','2ND','3RD','4TH'];

function swash({line},x,y,width){
  line([x-width*.56,y+2,x-width*.23,y-2,x+width*.13,y-3,x+width*.54,y],2.9,red,.88);
  line([x-width*.37,y+5,x-width*.14,y+2,x+width*.33,y+1],1.2,red,.79);
}

function title(c,w,top){
  const p=pencil(c,3091),h=Math.min(70,w/13.14);
  const x=w*.5,y=top+Math.max(49,h*.84);
  write(p,'DERPY DERBY',x,y,h,ink,2.28,1.45);
  const size=Math.min(25,w/21);
  const cy=y+h*.91+size*.65;
  write(p,'PICK A HORSE',x,cy,size,red,1.27,.4);
  swash(p,x,cy+size*.95,size*8.8);
  for(let side of [-1,1]){
    const ax=x+side*h*5.47;
    for(let i=-1;i<=1;i++){
      p.line([ax,y+(i*.23+.12)*h,ax+side*h*(i?.38:.57),y+h*(.12+i*.49)],2.84,red,.86);
    }
  }
}

function crown({line,shape,oval},x,y,s){
  shape([x-s*.48,y,x-s*.6,y-s*.58,x-s*.25,y-s*.31,x,y-s*.74,
         x+s*.29,y-s*.3,x+s*.58,y-s*.59,x+s*.46,y],'#e8b340',2.8);
  line([x-s*.42,y-s*.13,x+s*.44,y-s*.13],2,brown);
  oval(x,y-.31*s,s*.055,s*.065,red);
}

function pointer(p,x,y,s,id){
  const {shape}=p;
  shape([x-.55*s,y-.56*s,x+.52*s,y-.58*s,x,y+.08*s],silks[id],3,paper);
}

function post({line,shape},x,y,s,colour){
  shape([x-3*s,y,x-4*s,y-36*s,x,y-41*s,x+4*s,y-36*s,x+3*s,y],paper,1.75,brown);
  line([x,y-35*s,x,y-25*s],3.4*s,colour);
  line([x-7*s,y,x+8*s,y],2.2,brown);
}

function hurdle(p,x,y,size,broken,selected){
  const {c,line,shape}=p;
  c.save();c.translate(x,y);c.scale(size/112,size/112);
  const colour=selected?red:'#947452';
  line([-45,5,15,1,39,7],2,brown,.51);
  post(p,15,-11,1,colour);
  c.save();c.translate(-17,-24);
  // The pole goes flying out of the horse's way after a miss.
  if(broken>=0){
    c.translate(-broken*31,broken*28-30*Math.sin(broken*Math.PI));
    c.rotate(-broken*3.59);
  }
  shape([-2,-6,34,-26,37,-18,2,4],paper,1.65);
  for(let i=0;i<3;i++){
    const a=i*12,b=-.56*a;
    line([a+1,b-2,a+7,b-5],6.2,colour);
  }
  c.restore();post(p,-17,9,1.08,colour);c.restore();
}

function banner(p,x,y,s,reverse=false){
  const {line,shape}=p,k=s*(reverse?-1:1);
  line([x,y+15*s,x,y-58*s],3*s,brown);
  for(let j=0;j<3;j++)for(let i=0;i<5;i++){
    const a=x+i*8*k,b=y+(-58+j*8)*s-3*Math.sin(i*1.2)*s;
    const u=x+(i+1)*8*k,v=y+(-58+j*8)*s-3*Math.sin((i+1)*1.2)*s;
    shape([a,b,u,v,u,v+8*s,a,b+8*s],(i+j)%2?paper:ink,.57);
  }
}

function finishLine(p,x){
  for(let j=0;j<55;j++){
    const y=313+11.55*j;
    for(let k=0;k<2;k++){
      const a=x+11*(k-1);
      p.shape([a,y,a+11,y,a+11,y+11.55,a,y+11.55],(j+k)%2?'#594733c9':paper,0);
    }
  }
  banner(p,x,310,1.51);
  banner(p,x,947,1.51);
}

function progress(c,w,race,top){
  const p=pencil(c,256),you=race.field[race.player],colour=silks[race.player];
  const length=Math.min(w*.62,806),x=(w-length)*.5,y=top+37;
  const fraction=clamp(you.distance/finish);
  p.line([x,y,x+length,y-1],2.4,brown,.84);
  p.line([x,y,x+length*fraction,y-1],4.2,colour);
  for(let i=0;i<rails.length;i++){
    const a=x+rails[i]/finish*length;
    p.line([a,y-5,a-1,y+6],1.9,brown);
    if(i<you.rail){
      if(you.cleared[i])p.line([a-6,y-14,a,y-8,a+9,y-20],3,colour);
      else{
        p.line([a-5,y-19,a+5,y-9],2.68,red);
        p.line([a+5,y-19,a-5,y-9],2.68,red);
      }
    }
  }
  p.oval(x+length*fraction,y,7,7,colour,2,paper);
  banner(p,x+length,y,.72);
  const hint=race.time<3.85;
  const h=Math.min(w/(hint?14:22),hint?41:30);
  const position=1+race.field.filter(a=>a.distance>you.distance).length;
  write(p,hint?'TAP TO JUMP':rank[(you.rank||position)-1],w*.5,y+57,h,hint?red:ink,1.46);
  if(hint)swash(p,w*.5,y+57+h*.92,h*8);
}

function results(c,w,race,top,time){
  const p=pencil(c,73),you=race.field[race.player];
  const s=Math.min(56,w*.089),y=top+s*.72;
  write(p,you.rank===1?'YOU WON!':`YOU CAME ${rank[you.rank-1]}`,w*.5,y,s*.84,ink,2.04,.5);
  write(p,`${you.clears}/${rails.length} CLEARED`,w*.5,y+s*.97,s*.41,brown);
  const h=Math.min(25,w/19);
  write(p,'TAP TO RACE AGAIN',w*.5,y+s*1.35+h,h,red,1.32);
  swash(p,w*.5,y+s*1.35+h*1.86,h*12);
  if(time<4){
    const r=random(883);
    for(let i=0;i<89;i++){
      const x=r()*w+Math.cos(time*3+i)*38,y=(time*.41-r()*.62)*1000;
      p.line([x,y,x+Math.sin(i+time*6)*9,y+10],4.4,silks[i%4],.87);
    }
  }
}

function shadow(p,x,y,s,altitude,exposure){
  const {line,c}=p,r=random(exposure%4+801);
  c.save();c.translate(x,y+3);c.scale(s/150,s/150);
  c.globalAlpha*=1-altitude*.4;
  p.oval(-2,0,83,6.8,'#714c2926');
  for(let j=0;j<22;j++){
    const dx=r()*125-83,dy=r()*10-6;
    line([dx-25*r(),dy,dx+12+r()*41,dy-r()*3],.6+r()*1.4,brown,.24+r()*.45);
  }
  // Kicked-up pencil crumbs and little speed lines trail the hooves.
  for(let i=0;i<13;i++){
    const a=(exposure*.13+i*.27)%1;
    const b=-(61+i%4*7+a*78);
    const h=-(8+24*r())*Math.sin(Math.PI*a);
    line([b,h,b+2+r()*8,h+2],.91+r()*2,brown,(1-a)*.83);
  }
  for(let i=0;i<3;i++){
    const a=-99-18*r(),y=-64-i*8;
    line([a-r()*31,y+1,a,y],1.3,brown,.6);
  }
  c.restore();
}

function horse(p,image,h,x,y,size,t,exposure,chosen,winner,hover){
  const {id,air,stumble,kick}=h;
  const {c,line}=p;
  const flightTime=air?1-air/flight:0;
  const height=4*flightTime*(1-flightTime);
  const cel=air?8+Math.min(2,Math.floor(flightTime*3)):stumble>.14?11:stride(id,h.distance??t);
  shadow(p,x,y,size,height,exposure+id);
  const base=y-size*height*.38;
  const scale=size/708;
  c.drawImage(image,(cel%4)*512,Math.floor(cel/4)*400,512,400,
    x-652*scale,base-948*scale,1344*scale,1050*scale);
  if(hover || chosen){
    const s=size*.22;
    const b=base-size*.91+Math.sin(t*6)*4;
    pointer(p,x,b,s,id);
    line([x-size*.55,y+size*.072,x+size*.47,y+size*.057],3.2,silks[id]);
    line([x-size*.36,y+size*.095,x+size*.19,y+size*.088],1.7,silks[id]);
  }
  if(winner)crown(p,x+size*.36,base-size*1.1,size*.32);
  if(kick>.12 || stumble){
    const colour=stumble?red:'#bf7710';
    const age=stumble?1-stumble/.46:1-kick/.57;
    for(let i=0;i<6;i++){
      const a=(i*1.3+age*.74),s=size*(.12+age*.28);
      const u=x-size*.56+Math.cos(a)*s,v=base-size*.54+Math.sin(a)*s;
      line([u-5,v,u+5,v],2.74,colour);
      line([u,v-5,u,v+5],2.74,colour);
    }
  }
}

function lineup(w,t){
  const wide=ease((w-540)/720);
  const size=Math.min(w*.378,178+wide*57);
  return Array.from({length:4},(_,i)=>({
    x:w*(mix([.352,.62,.37,.646][i],[.414,.683,.275,.572][i],wide)+
      .024*Math.sin(t*1.14+i*2)+.012*Math.sin(t*2.22+i)),
    y:452+i*151+(i===0?-.02*size:0),
    size:size*[.98,.93,1,1.13][i]
  }));
}

export function scene(w,scale,top,images){
  const background=meadow(w,scale);
  return function draw(c,t,scroll,race,after,hover){
    const exposure=Math.floor(t*15),p=pencil(c,808+exposure%4);
    background(c,t,scroll);
    const pick=lineup(w,t);
    if(!race){
      title(c,w,top);
      for(let i=0;i<4;i++){
        const {x,y,size}=pick[i];
        horse(p,images[i],{id:i},x,y,size,t,exposure,false,false,hover===i);
      }
      return pick;
    }
    const {field,player,order}=race;
    const settle=ease(after/.78),start=ease(race.time/.9);
    const lo=Math.min(...field.map(h=>h.distance)),hi=Math.max(...field.map(h=>h.distance));
    const speed=Math.min(482,w*.29,w*.38/Math.max(.1,hi-lo));
    const lead=.462+.071*ease((hi-finish+1.65)/2.26);
    const project=d=>w*lead+speed*(d-.5*(hi+lo));
    const finishX=project(finish)-settle*w*.8;
    if(finishX<w+60 && finishX>-80)finishLine(p,finishX);
    if(!order[3])progress(c,w,race,top);
    for(const h of field){
      const i=h.id;
      const target=pick[i];
      const size=mix(mix(target.size,Math.min(139,w*.286)*(.95+.035*i),start),target.size,settle);
      const x=mix(mix(target.x,project(h.distance),start),target.x,settle);
      const y=target.y;
      for(let j=0;j<rails.length;j++){
        const xpos=project(rails[j]);
        if(xpos < -80 || xpos>w+80 || order[3])continue;
        const miss=j<h.rail && !h.cleared[j];
        hurdle(p,xpos,y,size,miss?clamp((race.time-h.passedAt[j])/.58):-1,player===i);
      }
      const winner=order[3] && h.rank===1 && settle>.54;
      horse(p,images[i],order[3]?{id:i}:h,x,y,size,t,exposure,i===player,winner,false);
    }
    if(order[3])results(c,w,race,top,after);
  };
}
