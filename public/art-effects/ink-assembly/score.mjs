import nibs from './nibs.mjs';

export const duration=22;

// Contacts on the assembled skeleton, tracing outwards from the pupil.
// A signed width lets the cut work with or against the direction of the curl.
export const shapes=[
  ['iris','bowl',     344,332, 286,395,    .88],
  ['lid','cane',      286,395, 379,395,  -1.06],
  ['brow','sweep',    379,395, 390,283,    .78],
  ['fore','bow',      390,283, 281,253,    .89],
  ['hook','cane',     281,253, 193,354,  -1.07],
  ['cheek','twist',   193,354, 233,454,    .94],
  ['chin','sweep',    233,454, 350,515,   1.25],
  ['lower','cane',    350,515, 474,455,   -.71],
  ['right','stroke',  474,455, 516,337,   1.29],
  ['cap','cane',      516,337, 452,201,   -.93],
  ['crown','stroke',  452,201, 347,131,    .86],
  ['top','sweep',     347,131, 211,160,   1.01],
  ['ridge','cane',    211,160, 109,259,   -.89],
  ['shield','stroke', 109,259,  89,418,   1.02],
  ['keel','cane',      90,408, 154,563,   -.82],
  ['mouth','wave',    154,563, 238,634,   -.76],

  // The small bones bridge the two turns of the shell.
  ['rib1','wave',    383,280, 454,199,    .65],
  ['rib2','lash',    404,326, 525,297,   1.18],
  ['rib3','esse',    379,395, 503,415,    .59],
  ['rib4','sweep',   317,411, 409,499,    .59],
  ['rib5','spur',    347,131, 318,269,    .66],
  ['rib6','barb',    281,253, 211,160,    .77],
  ['rib7','lash',    219,285, 110,256,    .83],
  ['rib8','esse',     82,358, 193,354,    .87],
  ['rib9','talon',   104,512, 228,436,    .58],
  ['rib10','wave',   154,563, 270,482,    .61],
  ['lip','lash',     238,634, 350,515,  -1.04],

  // Three streaming branches, the middle one returning around itself.
  ['stem','twist',   238,634, 339,701,    .92],
  ['spine','cane',   339,701, 408,840,   1.11],
  ['coil','sweep',   408,840, 337,944,  -1.01],
  ['round','cane',   337,944, 230,903,   1.05],
  ['knot','cane',    230,903, 276,823,    .91],
  ['tip','lock',     275,823, 326,868,    .94],
  ['elbow','bow',    154,563, 162,666,    .76],
  ['left','reed',    162,666, 119,823,    .72],
  ['leftTip','lash', 119,823, 170,943,   1.16],
  ['fork','barb',    155,633,  82,698,   -.76],
  ['flick','plume',   87,694,  67,800,   -.96],
  ['rib','reed',     350,515, 450,633,  -1.03],
  ['tail','stroke',  450,633, 501,760,   -.82],
  ['wisp','lash',    501,760, 457,879,   -.93],
  ['twig','blade',   339,701, 450,633,    .96],
  ['spur','sickle',  460,653, 526,553,   -.49],
  ['inner','esse',   238,634, 240,748,    .62],
  ['spike','lash',   240,748, 185,839,   -.83],

  // Bristles, chips and dry ends.
  ['crest','plume',  211,160, 346,82,    1.27],
  ['sail','lash',    110,259, 187,111,   -.58],
  ['nick','peak',    451,201, 426,143,   -.83],
  ['nick2','fork',   410,122, 375,100,    .93],
  ['dot1','dip',     357,91,  347,87,    1.00],
  ['dot2','leaf',     54,300,  75,268,    .87],
  ['dot3','rice',     38,351,  42,327,   1.02],
  ['dot4','brim',    554,383, 541,405,    .91],
  ['dot5','pip',     531,426, 524,433,    .95],
  ['bead','leaf',     98,879, 109,917,    .74],
  ['seed','dart',    151,944, 132,933,    .80],
  ['pin','bill',     206,971, 223,977,    .82],
  ['spray','dash',   547,547, 545,522,   1.00],
  ['dew','dip',      540,502, 534,495,   1.00],
  ['drop','rice',    451,903, 444,911,   1.00],
  ['hair','lash',    518,344, 543,207,    .69],
  ['wake','lash',     88,424,  68,553,    .63],
  ['echo','lash',    415,813, 393,979,   -.66],
  ['trill','blade',  449,643, 561,736,    .53],
  ['chip','chip',    267,866, 284,859,    .83],
  ['wisp2','leaf',   310,884, 296,893,    .82],
  ['dust','pip',     469,130, 466,127,   1.14],
  ['spot','bill',    461,126, 454,124,    .98],
  ['air','dart',     154,121, 137,136,    .56],
  ['catch','claw',   509,337, 531,337,    .93],
  ['rock','hitch',   206,431, 227,449,    .95],
  ['plumelet','rise',380,926, 403,912,    .79],
  ['trace','dew',     50,591,  52,609,    .79],
  ['dust2','dip',    185,954, 189,961,   1.04],
];

// For each stroke: socket, second of contact, loose position, first turn,
// hinge angle on contact, end used as pivot (0 or 1). A child can arrive
// before its parent, so a chain takes its already closed joints with it.
const score = {
  fore:   [null,    8.3, 327,239, -47,   0],
  brow:   ['fore',  2.9, 413,302,  37,  24,1],
  lid:    ['brow',  6.3, 337,406, -29,  12,1],
  iris:   ['lid',   1.7, 297,335, -89,  39,1],
  hook:   ['fore',  5.5, 218,232,  31,  -6],
  cheek:  ['hook',  2.2, 196,356,  42, -28],
  chin:   ['cheek', 8.1, 262,480,   5,  13],
  lower:  ['chin',  4.8, 430,488,  64,  10],
  right:  ['lower', 3.2, 505,419, -39,  21],
  rib4:   ['lid',   4.5, 339,493,  22,  34],
  rib3:   ['right', 6.8, 417,391, -37, -31,1],
  rib5:   ['fore',  8.7, 314,158,  18,  -6,1],
  top:    ['rib5',  5.6, 211, 99,  -4,  -8],
  ridge:  ['top',   2.3, 139,177, -43,  24],
  crown:  ['top',   6.7, 405,153,  -6,  -6,1],
  cap:    ['crown', 3.7, 499,257,  48, -18,1],
  rib1:   ['crown', 7.6, 410,217,  68,  35,1],
  rib2:   ['cap',   5.1, 490,344,  31, -30,1],
  rib6:   ['hook',  4.1, 226,160, -91, -38],
  rib7:   ['ridge', 7.2, 121,251, -42,  32,1],
  shield: ['ridge', 9.6,  81,315, -29, -13],
  keel:   ['shield',5.1,  97,503,  20, -14],
  rib8:   ['shield',3.6, 136,382,  48, -36],
  rib9:   ['keel',  7.7, 164,462,  32,  29],
  rib10:  ['keel',  3.2, 164,549, -22,  31],
  mouth:  ['keel', 11.3, 200,630, -40,   6],
  lip:    ['mouth', 6.4, 281,572,  21, -24],
  stem:   ['mouth', 8.2, 303,642, -42,  -8],
  spine:  ['stem',  5.1, 395,787,  35,  11],
  coil:   ['spine', 9.8, 399,931,  28, -19],
  round:  ['coil',  3.0, 276,975, -32,  28],
  knot:   ['round', 7.2, 235,881, -42, -33],
  tip:    ['knot',  3.9, 308,822, -38, -43],
  chip:   ['tip',   7.6, 342,895,  41,  24],
  wisp2:  ['tip',  10.2, 299,903,  34,  18],
  elbow:  ['mouth', 7.5, 108,626, -51,  14],
  left:   ['elbow', 2.7, 153,749,  11,  23],
  leftTip:['left',  6.7, 141,895, -31, -30],
  fork:   ['elbow', 4.4,  88,695,  41, -26],
  flick:  ['fork',  9.1,  81,806, -36,  14],
  inner:  ['stem',  3.6, 250,748,  61, -24],
  spike:  ['inner', 6.9, 224,806,  36,  24],
  rib:    ['chin', 10.4, 414,593,  48,   8],
  tail:   ['rib',   4.1, 484,684, -28,  31],
  wisp:   ['tail',  7.3, 504,840,  47, -32],
  twig:   ['rib',   6.0, 366,695,   7, -16,1],
  spur:   ['tail',  2.4, 509,573, -55,  37],
  crest:  ['top',   9.3, 349, 88,  12, -20],
  sail:   ['ridge', 4.2,  76,175, -15, -17],
  nick:   ['crown', 5.3, 481,137, -24, -33],
  nick2:  ['nick',  2.3, 434, 83, -61,  31],
  dot1:   ['crest',10.8, 406,105,  73,  -7],
  dot2:   ['shield',5.6, 146,306,  31, -48],
  dot3:   ['dot2',  8.8,  59,237,  16,  30],
  dot4:   ['right', 5.2, 543,349,  73, -11],
  dot5:   ['dot4',  2.4, 552,420, -62,  28],
  bead:   ['leftTip',8.6, 74,911, -24,  17],
  seed:   ['bead',  4.6, 123,957,  62, -55],
  pin:    ['round',11.2, 184,955, -56, -73],
  spray:  ['spur',  7.6, 538,512, -47,  10],
  dew:    ['spray', 1.9, 511,479, -73,  44],
  drop:   ['wisp',  5.3, 519,944,  65, -61],
  hair:   ['cap',   8.6, 535,140, -27,  -5],
  wake:   ['keel',  6.1,  68,432,  11,   9],
  echo:   ['coil',  6.5, 466,938,   2, -20],
  trill:  ['tail',  7.2, 494,767,  19, -13],
  dust:   ['nick',  8.3, 477, 92, -71,  73],
  spot:   ['dust',  7.2, 469, 84, -31,  14],
  air:    ['sail',  7.2, 118,103,  31,  57],
  catch:  ['right', 6.5, 467,441, -24,  34],
  rock:   ['cheek', 2.2, 239,402, -85,  21],
  plumelet:['coil',10.2, 330,947,  53,  14],
  trace:  ['wake',  9.6,  57,574,  12,  19],
  dust2:  ['pin',  11.4, 173,987, -68,  24],
};

const {sin,cos,PI,min,max,exp}=Math;
const rad=PI/180;
const mix=(a,b,t)=>a+(b-a)*t;
function ease(a,b,t) {
  const u=min(1,max(0,(t-a)/(b-a)));
  return u*u*(3-2*u);
}

// An inhalation travels down the arms a little later than the ribs.
function contour(x,y,beat) {
  const head=1-ease(460,759,y);
  const pulse=sin(4*beat-y*.005);
  const angle=(.117+.076*sin(3*beat+.74))*head;
  const c=cos(angle),s=sin(angle);
  const width=.94+.028*pulse;
  const wave=sin(4*beat-y*.012+x*.003);
  const tail=ease(535,935,y);
  const drift=(12+12*tail)*wave + 7*sin(beat*3+x*.007);
  return [
    300+width*((x-300)*c-(y-365)*s) + mix(4*sin(beat*3),drift,1-head),
    365+(y-365)*c+(x-300)*s + 9*sin(beat*3-.002*y) +
      (y-365)*.028*head*pulse + (x-300)*.071*tail*wave
  ];
}
const strokes=new Float32Array(16*shapes.length);
const lookup={};
shapes.forEach(([id,mark,ax,ay,bx,by,width],i)=>{
  const [parent,join,x,y,angle,fold,pin=0]=score[id];
  const phase=78.33*i+.93;
  const leave=min(19.27,16.56+2.24*(1-y/1024)+.33*sin(phase)+.63*cos(x*.014));
  const variation=.020*sin(124*i)+.012*cos(124.55*i);
  strokes.set([ax,ay,bx,by,...nibs[mark],width,0,variation,.3571*i%1],16*i);
  lookup[id]={id,parent,join,x,y,angle:angle*rad,fold:fold*rad,pin,
    ax,ay,bx,by,offset:16*i,phase,leave,width,variation};
});
// score is topologically ordered. The paint order (shapes) is independent.
const rig=Object.keys(score).map(id=>{
  const member=lookup[id];
  member.parent=lookup[member.parent];
  return member;
});

export function frame(t) {
  const beat=2*PI*t/duration;
  for(const m of rig) {
    const {parent:p,join:j,pin,phase:f,leave:r,offset}=m;
    const [ax,ay]=contour(m.ax,m.ay,beat);
    const [bx,by]=contour(m.bx,m.by,beat);
    const dx=bx-ax,dy=by-ay;
    const cx=ax+pin*dx,cy=ay+pin*dy;
    // Two impulses with a catch between them. The turn leads the translation.
    const span=min(j-.03,1.94+.45*cos(f));
    const a=j-span;
    const arrival=.31*ease(a,a+.51*span,t)+.69*ease(a+.43*span,j,t);
    const fall=ease(r,r+2.20+.26*sin(f),t);
    const grip=arrival*(1-fall);
    const turn=ease(max(0,a-.24*span),j-.075*span,t)*(1-ease(r+.18,r+2.32,t));
    const prep=ease(.1,3.97+sin(f),t)*(1-ease(r-.03,r+2.08,t));
    const arch=sin(PI*arrival)*(1-fall);
    const peel=sin(PI*fall);
    const rest=m.angle*(1-.82*prep)+.085*sin(beat*7+f)+.045*cos(beat*13+f);
    const u=max(0,t-j);
    const open=1-ease(j+.14,j+2.2+.38*cos(f),t);
    const bounce=sin(8.6*u)*exp(-3.1*u);
    const curl=m.fold*(open-.33*bounce-.50*ease(r-.74,r+.40,t));
    m.turn=mix(rest,(p?.turn||0)+curl,turn)+.14*arch*sin(f);
    const flake=1-ease(28,74,Math.hypot(dx,dy));
    const loose=.576+.068*cos(f)+.21*prep+.34*flake*(1-prep);
    const size=mix(loose,p?p.size:1,grip);
    m.size=size;
    m.c=cos(m.turn)*size; m.s=sin(m.turn)*size;

    // Carry contact points by the parent's *current* transform, then turn
    // about the nib rather than the bounding box or the centre of the page.
    const gx=p?p.tx+p.c*cx-p.s*cy:cx;
    const gy=p?p.ty+p.s*cx+p.c*cy:cy;
    const aim=mix(.05,.64,prep);
    const hx=mix(m.x,(ax+bx)/2,aim);
    const hy=mix(m.y,(ay+by)/2,aim);
    const fx=hx+5*sin(beat*5+f)+3*sin(beat*8-f);
    const fy=hy+7*cos(beat*4+f)+2*sin(beat*9+2*f);
    const x=mix(fx+(pin-.5)*(m.c*dx-m.s*dy),gx,grip)
           +(22*arch-39*peel)*sin(f+1.12);
    const y=mix(fy+(pin-.5)*(m.s*dx+m.c*dy),gy,grip)
           +15*arch*cos(f)-peel*(10+13*cos(f+.23));
    m.tx=x-m.c*cx+m.s*cy;
    m.ty=y-m.s*cx-m.c*cy;
    strokes[offset]=x-pin*(m.c*dx-m.s*dy);
    strokes[offset+1]=y-pin*(m.s*dx+m.c*dy);
    strokes[offset+2]=x+(1-pin)*(m.c*dx-m.s*dy);
    strokes[offset+3]=y+(1-pin)*(m.s*dx+m.c*dy);
    // Pressure settles into the tooth of the paper as the link takes hold.
    strokes[offset+12]=m.width*(1+.12*(1-grip)+.085*bounce+.026*sin(beat*4+f));
    strokes[offset+13]=.014*sin(beat*5+f)+.05*(bounce+arch-peel)*sin(f);
    strokes[offset+14]=m.variation+.018*(1-grip)-.034*exp(-4*u)*arrival+.011*peel;
  }
  return strokes;
}
