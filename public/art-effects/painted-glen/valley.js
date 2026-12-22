import {clamp,mix,meadow,gates,walls,random,TAU,program,texture,triangles} from './common.js'

const {sin,cos,abs,exp,pow,floor}=Math
const palette=(arr,rand)=>arr[floor(rand()*arr.length)]
function paint(gl,unit,w,h,draw) {
  const cloth=document.createElement('canvas')
  cloth.width=w
  cloth.height=h
  draw(cloth.getContext('2d'),w,h)
  texture(gl,unit,gl.LINEAR,unit===2?gl.REPEAT:gl.CLAMP_TO_EDGE)
  gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cloth)
  gl.generateMipmap(gl.TEXTURE_2D)
  gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR)
  cloth.width=cloth.height=1
}

// A short loaded stroke drawn into the baked grounds. Left edge sharp,
// return edge broken, with the stroke narrowing as the brush empties.
function dab(ctx,x,y,dx,dy,w,c) {
  ctx.beginPath()
  ctx.moveTo(x,y)
  ctx.quadraticCurveTo(x+dx*.34,y+dy*.32-w,x+dx,y+dy)
  ctx.lineTo(x+dx*.68,y+dy*.64+w*.22)
  ctx.lineTo(x+dx*.82,y+dy*.83+w*.21)
  ctx.quadraticCurveTo(x+dx*.31,y+dy*.48+w*.57,x,y+w*.21)
  ctx.fillStyle=c
  ctx.fill()
}
function sky(ctx,w,h) {
  const r=random(873)
  const g=ctx.createLinearGradient(0,120,0,812)
  for(const [stop,col] of [[0,'#514982'],[.31,'#7987ae'],[.5,'#cea0ac'],
    [.672,'#f5ab8d'],[.814,'#fee1a3'],[1,'#eedebf']])g.addColorStop(stop,col)
  ctx.fillStyle=g;ctx.fillRect(0,0,w,h)
  const X=883,Y=475
  const sun=ctx.createRadialGradient(X,Y,33,X,Y,345)
  sun.addColorStop(0,'#ffdf90');sun.addColorStop(.26,'#ffd198b9');sun.addColorStop(1,'#ffc8a000')
  ctx.fillStyle=sun;ctx.fillRect(0,0,w,h)
  for(let j=0;j<8400;j++){
    let x=r()*w,y=120+r()*580
    ctx.globalAlpha=r()*.115
    dab(ctx,x,y,18+r()*159,(r()-.33)*17-11*sin(x*.009),4+r()*16,r()>.5?'#fff5e1':'#644477')
  }
  ctx.globalAlpha=1
  ctx.beginPath()
  ctx.arc(X,Y,35,0,TAU)
  ctx.fillStyle='#fff2b8';ctx.fill()
  const vapour=['#f5b790','#ffe5b2','#f7c69f','#ffd4ab','#ffd4bc']
  for(const [x,y,length,depth] of [[230,351,502,67],[412,445,391,31],[851,519,293,32],
    [1049,227,566,62],[1170,353,362,52],[974,417,819,38],[431,223,450,26],
    [528,511,423,19],[1483,270,260,72],[0,523,454,46],[1082,486,429,12]]) {
    for(let i=0;i<208;i++){
      const f=r(),t=r(),l=pow(sin(f*3.14),.83)
      const dy=sin(f*9.7+y)*7+f*11
      const shade=t<.49?palette(vapour,r):t<.78?'#f59984':'#d28c91'
      ctx.globalAlpha=.13+r()*.52
      dab(ctx,x+f*length,y-l*depth*t+dy,26+r()*133,-5+r()*15,2+r()*11,shade)
    }
  }
  ctx.globalAlpha=1
  for(let k=0;k<4;k++) {
    const cols=[
      ['#b57e91','#cb8f94','#ffc39b','#eea382','#875c85'],
      ['#826485','#9d778e','#e5a08d','#c57778','#745679'],
      ['#625375','#97718b','#b6838a','#995876','#433c62'],
      ['#51465d','#726478','#af776c','#736070','#363852']][k]
    const ridge=x=>{
      const t=x/690
      const gap=1-.66*exp(-pow((x-1034-68*sin(k*1.67))/130,2))
      return 678+k*21-gap*((174-k*26)+58*sin(t*8+k*2.67)+25*sin(t*19+k*13)
        +12*cos(t*33+k*5)+5*sin(t*63+k*22)+2*cos(t*121))
    }
    ctx.beginPath();ctx.moveTo(0,h)
    for(let x=0;x<=w;x+=2)ctx.lineTo(x,ridge(x)+r()*3)
    ctx.lineTo(w,h);ctx.closePath()
    ctx.fillStyle=cols[0];ctx.fill()
    for(let x=1;x<w;x+=1.7) {
      const y=ridge(x)
      const aspect=ridge(x+5)-y
      const light=aspect<0
      const len=21+r()*111
      for(let j=0;j<7;j++) {
        const t=r(), b=x+(light?-t:t)*len*.53
        ctx.globalAlpha=.15+r()*.53
        dab(ctx,b,Math.max(y+t*len,ridge(b))+1,(light?-1:1)*(r()*42+13),16+r()*37,2+r()*10,
          light?cols[t<.18?2:r()>.63?3:1]:cols[r()>.26?4:1])
      }
    }
    ctx.globalAlpha=1
  }
  // A few distant paired silhouettes above the glen.
  for(let i=0;i<9;i++){
    const x=1046+r()*99,y=334+r()*52,a=3+r()*4
    dab(ctx,x,y,-a,-a*.57,1.8,'#5a4259')
    dab(ctx,x,y,a,-a*.26,1.6,'#5a4259')
  }
}

function field(ctx,w,h) {
  const r=random(8929)
  const grass=['#244953','#29645c','#508264','#789857','#a4ad54','#d6bb61','#e9c677']
  function light(x,y){
    const dx=x/w-.5
    const up=y/h-.5, f=1-abs(dx)*2
    const folds=.118*cos(up*39+2.84*sin(dx*12))+.105*sin(dx*29+up*11)+.11*cos(up*22-dx*8)
    const path=exp(-pow((dx-.066*sin(up*9))/.097,2))
    return (.23+.283*f+.128*path+folds+.06*sin(up*62+dx*37))
  }
  for(let j=0;j<h;j+=12)for(let i=0;i<w;i+=12) {
    ctx.fillStyle=grass[clamp(floor(light(i,j)*6),0,6)]
    ctx.fillRect(i,j,12,12)
  }
  const tones=['#19505a','#445d53','#1f7061','#779557','#abb853','#daca65','#f8d585','#ffe39d']
  for(let k=0;k<3;k++){
    const count=[25500,51900,98900][k]
    for(let i=0;i<count;i++){
      const x=r()*(w+136)-136,y=r()*h
      const len=[117,46,19][k]*(.38+r())
      let l=light(x,y)+.076*sin((.042*x+.077*y))+(r()-.51)*(.49+k*.094)
      const c=r()>.48?grass:tones
      ctx.globalAlpha=.17+r()*.53
      dab(ctx,x,y,len,len*(.176*sin(y*.018)+.194*cos(x*.022)+.38*r()-.176),len*(.082+r()*.224),
        c[clamp(floor(l*c.length),0,c.length-1)])
    }
  }
  // Worn aprons at the jumps and a hint of an old winding drove road.
  const earth=['#d8a564','#f6cf73','#bf8448','#9d7963','#dda564','#cbb96a']
  for(let i=0;i<16062;i++){
    const dist=r()*90-27, jump=i%2===0
    const z=jump?(r()>.5?15:34)+(r()+r()-1)*3.68:dist
    const x=jump?(r()-.5)*28:2.68*sin(z*.195)+(r()-.5)*2.37+(r()>.5?1.46:-1.46)
    ctx.globalAlpha=.09+r()*(jump?.27:.194)
    dab(ctx,(.5+x/66)*w,(z+27)/90*h,7+r()*31,3+r()*6,1+r()*7,palette(earth,r))
  }
}

const sceneVS=`
layout(location=0)in vec3 pos;
layout(location=1)in vec3 colour;
layout(location=2)in float sway;
out vec3 tint;
out float depth;
out vec2 uv;
void main(){
  vec3 p=pos;
  float gust=sin(p.z*.25+p.x*.51-time*2.08)+.39*sin(1.21*p.x+p.z*2.4-time*3.2);
  if(sway<0.){
    p.z+=gust*sway*.28;
    p.y+=sin(time*4.4+p.z*3.+p.x*3.)*sway*.16;
  }else if(sway>0.) {
    p.x+=sway*(.12+.25*gust);
    p.z+=sway*(.11*gust);
  }
  gl_Position=project(p);
  depth=gl_Position.w;
  tint=colour;
  uv=vec2(.5+p.x/66.,(p.z+27.)/90.);
}`

const skyVS=`
out vec3 ray;
out float depth;
out vec3 tint;
void main(){
  depth=0.;tint=vec3(1.);
  vec2 st=vec2(gl_VertexID==2?3.:-1., gl_VertexID==1?3.:-1.);
  ray=vec3(st.x*lens.z,st.y*lens.w*lens.x-lens.y,lens.x+st.y*lens.w*lens.y);
  ray.xz=mat2(pan.x,-pan.y,pan.y,pan.x)*ray.xz;
  gl_Position=vec4(st,.999,1.);
}`
const skyFS=`
in vec3 ray;
uniform sampler2D sky;
void main(){
  vec2 uv=vec2(.5+atan(ray.x,ray.z)/3.2,.695-atan(ray.y,length(ray.xz))/1.6);
  painted=vec4(canvas(texture(sky,uv).rgb),1.);
}`
const fieldFS=`
in vec2 uv;
uniform sampler2D ground;
void main(){
  vec3 c=texture(ground,uv).rgb*tint;
  painted=vec4(canvas(veil(c)),1.);
}`
const sceneFS=`
void main(){
  painted=vec4(canvas(veil(tint)),1.);
}`

function landscape(gl) {
  const r=random(12874)
  const art=random(1246)
  const terrain=[],things=[],tufts=new Map()
  function patch(x,z){
    const key=Math.floor(x/8)+16*Math.floor(z/8)
    if(!tufts.has(key))tufts.set(key,{x:Math.floor(x/8)*8+4,z:Math.floor(z/8)*8+4,v:[]})
    return tufts.get(key).v
  }
  const rgb=hex=>[hex>>16,(hex>>8)&255,hex&255].map(i=>i/255)
  function y(x,z){
    let side=Math.max(0,abs(x)-22)
    let end=Math.max(0,z-53)
    return meadow(x,z)+side*(.219+.15*sin(z*.18+x*.04)+.12*sin(x*.26+z*.08))
      +end*(.121+.074*cos(x*.17-z*.13))+.0017*end*end
  }
  function vertex(x,z){
    const l=.973+.061*(y(x-.5,z)-y(x+.5,z))-.052*(y(x,z-.6)-y(x,z+.6))
    return [x,y(x,z),z,l,l,l,0]
  }
  for(let z=-36;z<102;z+=1)for(let x=-54;x<54;x++){
    const a=vertex(x,z),b=vertex(x+1,z),c=vertex(x,z+1),d=vertex(x+1,z+1)
    terrain.push(...a,...b,...c,...b,...c,...d)
  }
  const tri=(a,b,c,col,k=0)=>things.push(...a,...rgb(col),0,...b,...rgb(col),k,...c,...rgb(col),k)
  const quad=(a,b,c,d,col)=>{tri(a,b,c,col);tri(a,c,d,col)}
  function post(x,z,h,size,cap){
    const base=y(x,z)-.04,H=base+h
    quad([x-size,base,z-size],[x+size,base,z-size],[x+size,H,z-size],[x-size,H,z-size],0x733e3c)
    quad([x-size,base,z-size],[x-size,base,z+size],[x-size,H,z+size],[x-size,H,z-size],0xc17d47)
    quad([x+size,base,z-size],[x+size,base,z+size],[x+size,H,z+size],[x+size,H,z-size],0x4c3039)
    quad([x-size,H,z-size],[x+size,H,z-size],[x+size,H,z+size],[x-size,H,z+size],0xffda95)
    if(cap)quad([x-size,H-.16,z-size-.004],[x+size,H-.16,z-size-.004],[x+size,H,z-size-.004],[x-size,H,z-size-.004],0xffc754)
    tri([x-size*.8,H-.2,z-size-.004],[x-size*.75,base+.1,z-size-.004],[x-size*.32,H-.47,z-size-.004],0xd49561)
    tri([x-size,base+.08,z],[x+size,base+.08,z],[x+.47,base+.075,z+.49],0x5b5a3c)
  }
  function board(x,z,X,Z,h,size,low) {
    const a=y(x,z)+h,b=y(X,Z)+h
    const sx=x===X?size*.68:0,sz=x===X?0:size*.68
    const face=(x,z,a,X,Z,b)=>quad([x,a-size,z],[x,a+size,z],[X,b+size,Z],[X,b-size,Z],low?0xba6741:0x7d4941)
    face(x-sx,z-sz,a,X-sx,Z-sz,b)
    face(x+sx,z+sz,a,X+sx,Z+sz,b)
    quad([x-sx,a+size,z-sz],[x+sx,a+size,z+sz],[X+sx,b+size,Z+sz],[X-sx,b+size,Z-sz],low?0xffce69:0xe2aa69)
    tri([x-sx,a+size,z-sz-.003],[X-sx,b+size*.57,Z-sz-.003],[x-sx,a+size*.55,z-sz-.003],low?0xffc352:0xbe7352)
  }
  function fence(x,z,X,Z,low=false) {
    const count=Math.ceil(Math.hypot(x-X,z-Z)/(low?3.6:2.9))
    for(let i=0;i<=count;i++){
      let u=mix(x,X,i/count),v=mix(z,Z,i/count)
      post(u,v,low?.694:1.396,.073+r()*.036,low)
      if(i===count)break
      let U=mix(x,X,(i+1)/count),V=mix(z,Z,(i+1)/count)
      board(u,v,U,V,.478,.085,low)
      if(!low)board(u,v,U,V,1.036,.081,false)
    }
  }
  const {left,right,foot,top}=walls
  fence(left,foot,left,top)
  fence(right,foot,right,top)
  fence(left,foot,right,foot)
  fence(left,top,right,top)
  function flag(x,z,h,fold){
    post(x,z,h,.108,true)
    const top=y(x,z)+h-.13
    const c=fold?0xf16b61:0xffc341
    tri([x,top,z],[x+.032,top-.83,z],[x+1.55,top-.26,z],c,-.7)
    tri([x,top-.126,z-.032],[x,top-.68,z-.032],[x+.627,top-.356,z-.032],fold?0xffd07b:0xce4848,-.233)
    tri([x,top-.614,z],[x+.013,top-.959,z],[x+.928,top-.96,z],0xbd3946,-.54)
  }
  for(let [z,x,w] of gates) {
    fence(left,z,x-w,z);fence(x+w,z,right,z)
    fence(x-w,z,x+w,z,true)
    for(let s of [-1,1]) flag(x+s*w,z,z===15?2.91:3.62,z>20)
  }
  for(let s of [-1,1])flag(2+6*s,53,3.57,true)
  // Croft: warm windows, a gabled slate roof and fieldstone chimneys.
  function cottage(x,z,s){
    const base=y(x,z)-.31
    const pt=(a,b,c)=>[x+s*a,base+s*b,z+s*c]
    quad(pt(-3,0,0),pt(3,0,0),pt(3,2.65,0),pt(-3,2.65,0),0xf4c68e)
    quad(pt(-3,0,0),pt(-3,2.65,0),pt(-3,2.65,4),pt(-3,0,4),0xb87965)
    tri(pt(-3,2.65,0),pt(-3,2.65,4),pt(-3,4.27,2),0xc17b62)
    quad(pt(-3.32,2.53,-.34),pt(3.32,2.53,-.34),pt(3.32,4.32,2),pt(-3.32,4.32,2),0x55354c)
    quad(pt(-3.31,4.32,2),pt(3.31,4.32,2),pt(3.31,2.5,4.2),pt(-3.31,2.5,4.2),0x894f53)
    for(let j=0;j<80;j++){
      const f=r(),a=r()*6.13-3.15,b=2.52+f*1.79,c=-.38+2.34*f
      tri(pt(a,b,c),pt(a+.43,b,c),pt(a+.084,b+.133,c+.162),r()>.53?0x7c4853:0x9d5150)
    }
    for(let a of [-2.31,1.61]) {
      quad(pt(a,.82,-.02),pt(a+.71,.82,-.02),pt(a+.71,1.87,-.02),pt(a,1.87,-.02),0x583047)
      quad(pt(a+.1,.97,-.04),pt(a+.61,.97,-.04),pt(a+.61,1.7,-.04),pt(a+.1,1.7,-.04),0xffed9b)
      quad(pt(a+.325,.97,-.06),pt(a+.394,.97,-.06),pt(a+.394,1.7,-.06),pt(a+.325,1.7,-.06),0xa35143)
      quad(pt(a+.1,1.31,-.06),pt(a+.61,1.31,-.06),pt(a+.61,1.4,-.06),pt(a+.1,1.4,-.06),0x934f49)
      quad(pt(a-.13,.76,-.06),pt(a+.84,.76,-.06),pt(a+.89,.88,-.06),pt(a-.12,.88,-.06),0x9f574b)
      for(const side of [-1,1]){
        const edge=side<0?a-.045:a+.753
        quad(pt(edge,.86,-.04),pt(edge+side*.26,.87,-.19),
          pt(edge+side*.25,1.87,-.19),pt(edge,1.861,-.04),side===1?0x42625b:0x32484a)
      }
      for(let j=0;j<33;j++){
        const f=a+art()-.13,b=art()*.24+.85
        tri(pt(f-.063,b,-.139),pt(f+.06,b+.038,-.161),pt(f+.046,b+.104,-.152),
          palette([0xa33747,0xc32e47,0xed5b58,0x52724d,0x304d41],art))
      }
    }
    quad(pt(-.515,0,-.04),pt(.535,0,-.04),pt(.535,2.157,-.04),pt(-.515,2.157,-.04),0x573846)
    quad(pt(-.411,0,-.061),pt(.426,0,-.061),pt(.426,2,-.061),pt(-.411,2,-.061),0xa14144)
    for(let j=0;j<5;j++){
      const u=j*.156-.343
      tri(pt(u,0,-.067),pt(u+.034,0,-.069),pt(u+.011,1.94,-.071),0x713641)
    }
    quad(pt(-.74,2.1,-.48),pt(.76,2.1,-.48),pt(.7,2.34,-.03),pt(-.71,2.34,-.03),0x75404a)
    quad(pt(-3,2.43,-.04),pt(3,2.34,-.04),pt(3,2.61,-.04),pt(-3,2.61,-.04),0xb56551)
    quad(pt(-2.5,3,1.31),pt(-1.95,3,1.31),pt(-1.95,4.95,1.31),pt(-2.5,4.95,1.31),0xad6f60)
    quad(pt(-2.6,4.76,1.22),pt(-1.86,4.76,1.22),pt(-1.86,4.97,1.22),pt(-2.6,4.97,1.22),0x66374a)
    for(let j=0;j<108;j++){
      const a=art()*6-3,b=art()*2.31
      tri(pt(a,b,-.006),pt(a+.31*art(),b+.05,-.006),pt(a+.03,b+.091,-.006),
        palette([0xeab687,0xd99e71,0xffda91,0xffcd87],art))
    }
  }
  cottage(3,57,1.56);cottage(-5,62,1.01)

  // Clusters of firs; boughs come in short, tilted strokes with sunlit tips.
  for(let i=0;i<422;i++) {
    let x=(r()>.5?1:-1)*(22.8+r()*24), z=r()*103-20
    if(i>320) { x=(r()-.5)*57;z=59+24*r() }
    if(abs(x)<10 && z<68)continue
    const H=1.32+pow(r(),1.3)*8.22
    const base=y(x,z)-.13, w=H*(.133+r()*.124)
    const tint=palette([0x254047,0x27364a,0x2e4f50,0x414058,0x325755],r)
    const pt=(a,b,c)=>[x+w*a,base+H*b,z+w*c]
    tri(pt(-.076,0,0),pt(.076,0,0),pt(0,.8,0),0x543446)
    for(let j=0;j<6;j++) {
      const u=j/6,d=.108+u*.849,l=.94-u*.72
      tri(pt(-l,d,-.033),pt(l,d+.072,0),pt(.006,d+l*.39+.108,0),tint)
      tri(pt(0,d,-l),pt(0,d,l),pt(.04,d+l*.37+.109,0),tint)
      tri(pt(-l,d+.04,-.057),pt(0,d+.172,-.107),pt(-.04,d+l*.368+.106,-.044),r()>.29?0x496856:0x779052)
      tri(pt(l*.98,d+.04,-.084),pt(.036,d+.18,-.072),pt(.056,d+l*.4+.08,0),0x27384b)
      if(H>3)for(const side of [-1,1])for(let k=0;k<3;k++) {
        const start=art()*.147
        const mid=d+start,spread=l*side*(.73+.49*art())
        const c=side<0?palette([0x2a534c,0x50714f,0x849345,0x546644],art):palette([0x24394a,0x333452,0x234c4e],art)
        tri(pt(-.074,mid+.146*l,-.26*l),pt(spread,mid-.067*l,-.37*l),
          pt(.117,mid+.064*l,-.48*l),c)
      }
    }
  }
  // Windblown blades, drifts of bell heather and small cream oxeyes.
  const blade=[0x467256,0x255a52,0x789d52,0x94aa51,0xc3bb60,0xe5cc6e]
  for(let i=0;i<16524;i++) {
    const x=(r()-.5)*52,z=-17+r()*74,base=y(x,z)-.032
    const plants=patch(x,z)
    const lush=abs(x)>13 || abs(z-15)<.6 || abs(z-34)<.7
    const height=.074+r()**2*(lush?.432:.222)
    for(let j=0;j<3;j++){
      const X=x+r()*.19,W=.012+r()*.034,H=height*(.63+r()*.73)
      plants.push(X-W,base,z,...rgb(0x305543),0,X+W,base,z,...rgb(0x668043),0,
        X+(r()-.215)*H,base+H,z-.09,...rgb(palette(blade,r)),H)
    }
  }
  for(let i=0;i<306;i++){
    let u=(r()-.5)*43,v=r()*67-14
    if(i<6){u=[-1.46,1.28,-2.42,1.74,-3.25,.245][i];v=[-3.43,-3.526,-1.94,-.74,1.47,-4.64][i]}
    if(i>=6&&abs(u)<2.16&&v<-.5)continue
    const purple=r()>.694
    const head=purple?palette([0xda6894,0xb386bf,0x815daa],r):palette([0xffe9ad,0xffd15c,0xf5b153,0xffebe0],r)
    const plants=patch(u,v)
    for(let j=0;j<13;j++){
      const x=u+(r()+r()-1)*2.45,z=v+(r()+r()-1)*1.267
      const base=y(x,z)-.017, h=(purple?.316:.142)+r()*(purple?.354:.196)
      const top=x+.15*h, w=.026+.034*r()
      plants.push(x-.016,base,z,...rgb(0x3e5e49),0,x+.016,base,z,...rgb(0x57674c),0,top,base+h,z,...rgb(0x9eb44f),h)
      const dot=(X,Y,W,H,c,Z=z)=>plants.push(
        X-W,Y,Z,...rgb(c),h,X-W*.233,Y+H,Z+.019,...rgb(c),h,X+W*.88,Y+H*.44,Z,...rgb(c),h,
        X-W,Y,Z,...rgb(c),h,X,Y-H,Z-.024,...rgb(c),h,X+W*.88,Y+H*.44,Z,...rgb(c),h)
      if(purple){
        for(let k=0;k<6;k++){
          const s=k%2?1:-1,b=base+h-.039*k
          dot(top+s*.019,b,w*(.51+.092*k),.033,k%2?head:0x994975)
          dot(top+s*.037,b-.006,w*.45,.013,k%2?0xf3b1bf:0xc385b3,z-.017)
        }
      }else{
        for(let k=0;k<5;k++){
          const a=k/5*TAU+x*.65,s=sin(a),c=cos(a)
          plants.push(top,base+h,z,...rgb(0xe9ad53),h,
            top+(c-.59*s)*w,base+h+(.46+.61*s+.36*c)*w,z+(s+.5*c)*w*.65,...rgb(head),h,
            top+(c+.59*s)*w,base+h+(.41+.61*s-.36*c)*w,z+(s-.5*c)*w*.65,...rgb(head),h)
        }
        dot(top,base+h,w*.511,w*.55,0xe7973e,z-.013)
      }
      plants.push(x,base+.041,z,...rgb(0x39624e),.02,x-.037,base+.064,z,...rgb(0x4b7a3c),.05,
        x-.109,base+.162,z,...rgb(0x9ca83a),.136)
    }
  }
  const plants=[],tiles=[]
  for(const {x,z,v} of tufts.values()) {
    tiles.push({x,z,first:plants.length/7,count:v.length/7})
    for(let i=0;i<v.length;i++)plants.push(v[i])
  }
  return [...[terrain,things,plants].map(t=>triangles(gl,t,[3,3,1])),tiles]
}

export class Valley {
  constructor(gl,camera,surface) {
    this.gl=gl
    this.skies=program(gl,camera+skyVS,surface+skyFS)
    this.earth=program(gl,camera+sceneVS,surface+fieldFS)
    this.detail=program(gl,camera+sceneVS,surface+sceneFS)
    paint(gl,1,2048,1024,sky)
    paint(gl,2,2048,2048,field)
    ;[this.grid,this.features,this.grass,this.tiles]=landscape(gl)
  }
  batch(obj) {
    this.gl.bindVertexArray(obj.vao)
    this.gl.drawArrays(this.gl.TRIANGLES,0,obj.count)
  }
  backdrop(use) {
    const gl=this.gl
    gl.disable(gl.DEPTH_TEST)
    gl.bindVertexArray(null)
    use(this.skies)
    gl.uniform1i(this.skies.u.sky,1)
    gl.drawArrays(gl.TRIANGLES,0,3)
    gl.enable(gl.DEPTH_TEST)
    use(this.earth)
    gl.uniform1i(this.earth.u.ground,2)
    this.batch(this.grid)
  }
  details(use,cam,economy) {
    use(this.detail)
    this.batch(this.features)
    if(cam.y>19)return
    const gl=this.gl
    gl.bindVertexArray(this.grass.vao)
    for(let patch of this.tiles){
      const d=(patch.z-cam.z)*cam.right+(patch.x-cam.x)*cam.side
      const u=(patch.x-cam.x)*cam.right-(patch.z-cam.z)*cam.side
      if(d<-6||d>(economy?21:35)||abs(u)>cam.tx*(d*cam.c+cam.y*cam.s+6)+7)continue
      gl.drawArrays(gl.TRIANGLES,patch.first,patch.count)
    }
  }
}
