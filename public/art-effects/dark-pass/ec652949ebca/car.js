// Metres, centred between the axles. +Z points out through the radiator.
export const hubs = [
  [-.785, .41, 1.325], [.785, .41, 1.325],
  [-.785, .41, -1.325], [.785, .41, -1.325],
  [.235, .985, -.266],
];
export const eyes = [.235, 1.335, -.70];
export const lamps = [[-.485, .993, 1.623], [.485, .993, 1.623]];

const red = '#cd3420', scarlet = '#e44a29', lacquer = '#9f241a', oxblood = '#6f1b16';
const steel = '#a69b85', nickel = '#dfd3b6', brass = '#bc8949', iron = '#393431';
const black = '#201c1b', hide = '#542d21', piping = '#965537', walnut = '#703c24';
const enamel = 5, metal = 6, rubber = 9;
const up = [0, 1, 0], front = [0, 0, 1], back = [0, 0, -1];
const sides = [-1, 1], turn = 2 * Math.PI;
const add = (p, v, k = 1) => p.map((x, i) => x + k * v[i]);
const unit = v => v.map(x => x / Math.hypot(...v));
const cross = ([x,y,z], [a,b,c]) => [y*c-z*b, z*a-x*c, x*b-y*a];
const loop = pts => [...pts, pts[0]];
const around = (n, point) => Array.from({length:n}, (_, i) => point(turn * i / n));

// Ordered so the tangent around each section crossed with the sweep is outward.
function basis(axis) {
  const u = unit(cross(Math.abs(axis[1]) > .95 ? front : up, axis));
  return [u, cross(axis, u)];
}

export function roadster(mesh) {
  mesh.part = 0;

  function strip(a, b, color, mat = enamel, flip = false) {
    // Keep the same diagonal on both sides of a curved sheet.
    for (let i = 1; i < a.length; i++) {
      if (flip) mesh.quad(a[i-1], b[i-1], b[i], a[i], color, mat);
      else mesh.quad(a[i-1], a[i], b[i], b[i-1], color, mat);
    }
  }

  function face(pts, color, mat = 4) {
    for (let i = 2; i < pts.length; i++) mesh.tri(pts[0], pts[i-1], pts[i], color, mat);
  }

  // A lathe section gives distance up the axis, radius, then finish to the next section.
  function lathe(center, axis, sections, n = 16) {
    const [u, v] = basis(axis);
    const radial = around(n, t => add(u.map(x => x * Math.cos(t)), v, Math.sin(t)));
    let prev;
    for (let i = 0; i < sections.length; i++) {
      const [d, r] = sections[i], p = add(center, axis, d);
      const ring = r ? radial.map(dir => add(p, dir, r)) : null;
      if (i) {
        const [, , color, mat = metal] = sections[i-1];
        if (!prev) face([...ring].reverse(), color, mat);
        else if (!ring) face(prev, color, mat);
        else strip(loop(prev), loop(ring), color, mat);
      }
      prev = ring;
    }
  }

  function rod(a, b, r, color, mat = metal, n = 6, end = r) {
    const v = add(b, a, -1);
    lathe(a, unit(v), [[0, r, color, mat], [Math.hypot(...v), end]], n);
  }

  function rail(pts, r, color, mat = metal, n = 5) {
    for (let i = 1; i < pts.length; i++) rod(pts[i-1], pts[i], r, color, mat, n);
  }

  function block([x,y,z], w, h, l, color, mat = 4) {
    const rect = d => [[x-w/2,y-h/2,d], [x+w/2,y-h/2,d], [x+w/2,y+h/2,d], [x-w/2,y+h/2,d]];
    const a = rect(z-l/2), b = rect(z+l/2);
    strip(loop(a), loop(b), color, mat);
    face(a.reverse(), color, mat);
    face(b, color, mat);
  }

  // Oval sections, bottom to top, for the leatherwork, cap and coat.
  function ovals(x, rows, color, n = 10) {
    let prev;
    for (const [y, z, w, d] of rows) {
      const ring = around(n, t => [x+w*Math.cos(t), y, z-d*Math.sin(t)]);
      if (prev) strip(loop(prev), loop(ring), color, 4);
      else face([...ring].reverse(), color);
      prev = ring;
    }
    face(prev, color);
  }

  function wheel(p, axis) {
    // Warm road dust on the tread, black sidewalls, painted felloe and a bright bead.
    lathe(p, axis, [
      [-.048,.246, lacquer,enamel], [-.056,.279, iron,rubber], [-.074,.327, '#352f2b',rubber],
      [-.068,.375, '#574d40',rubber], [-.042,.404, '#837460',rubber], [-.022,.410, '#90816b',rubber],
      [.022,.410, '#837460',rubber], [.042,.404, '#574d40',rubber], [.068,.375, '#352f2b',rubber],
      [.074,.327, '#4d433a',rubber], [.065,.296, black,rubber], [.054,.279, steel],
      [.058,.271, lacquer,enamel], [.057,.252, scarlet,enamel], [.046,.246, oxblood,enamel], [-.048,.246],
    ], 28);
    lathe(p, axis, [
      [-.098,0, iron], [-.098,.119, iron], [-.063,.119, '#5f5446'], [-.055,.11, iron],
      [-.055,.068, oxblood,enamel], [.054,.068, red,enamel], [.064,.056, steel],
      [.083,.056, nickel], [.094,.039, brass], [.094,0],
    ], 14);
    const [u, v] = basis(axis);
    const point = (t,r,d) => add(add(add(p, axis, d), u, r*Math.cos(t)), v, r*Math.sin(t));
    for (let i = 0; i < 28; i++) {
      const t = i*turn/28, s = i%2 ? 1 : -1;
      rod(point(t+.63*s,.059,.04*s), point(t,.25,-.013*s), .005, i%2 ? steel : '#736252', metal, 3);
    }
    for (const s of sides)
      rod(point(.32,0,.084), point(.48,.106*s,.095), .016, nickel, metal, 5, .008);
  }

  for (let i = 0; i < 4; i++) {
    mesh.part = i + 1;
    wheel(hubs[i], [sides[i%2],0,0]);
  }
  mesh.part = 0;
  wheel([0,.776,-1.765], [0,.28,-.96]);

  // Underslung chassis, leaf springs and exposed front tie rod.
  for (const z of [1.325,-1.325]) rod([-.725,.41,z],[.725,.41,z],.046,iron);
  rod([-.737,.326,1.43],[.737,.326,1.43],.019,iron);
  block([0,.371,-.03],.81,.098,2.11,black);
  for (const s of sides) {
    block([s*.31,.349,.021],.075,.09,3.39,iron);
    rail([[s*.42,.4,.72],[s*.48,.305,1.27],[s*.435,.367,1.723]],.035,iron);
    rod([s*.48,.315,1.30],[s*.72,.38,1.34],.023,steel);
    block([s*.658,.317,-.035],.449,.053,1.19,oxblood,enamel);
    block([s*.684,.348,-.035],.376,.014,1.1,iron);
    for (const x of [.641,.729,.817,.878]) rod([s*x,.357,-.54],[s*x,.357,.47],.007,steel);
  }

  // Each wing is a flared sheet, not a solid wheel housing. The low inner edge
  // rises from the radiator into a rolled eyebrow and falls away into a step.
  function wing(s, rows) {
    let last;
    const edge = [];
    for (const [z,y,w,root] of rows) {
      const sag = y - root;
      const row = [[.31,root],[.475,y-.57*sag],[.599,y-.215*sag],[.69,y-.022],
        [.772,y],[w-.041,y-.007],[w,y-.032],[w-.001,y-.061]]
        .map(([x,h]) => [s*x,h,z]);
      if (last) {
        strip(last, row, red, enamel, s<0);
        const lining = pts => pts.map(([x,h,d]) => [x,h-.013,d]);
        strip(lining(last), lining(row), oxblood, 4, s>0);
      } else rail(row,.012,scarlet,enamel);
      edge.push(row[6]);
      last = row;
    }
    rail(last,.012,lacquer,enamel);
    rail(edge,.009,scarlet,enamel,4);
  }

  for (const s of sides) {
    wing(s, [
      [1.62,.833,.91,.465],[1.546,.88,.934,.486],[1.44,.916,.938,.515],
      [1.318,.93,.938,.54],[1.18,.911,.938,.534],[1.059,.859,.933,.50],
      [.958,.776,.923,.47],[.874,.65,.91,.427],[.80,.514,.901,.39],
      [.711,.424,.893,.367],[.60,.377,.886,.35],[.451,.361,.882,.345],
    ]);
    wing(s, [
      [-.521,.361,.882,.35],[-.656,.395,.888,.362],[-.769,.488,.90,.41],
      [-.853,.621,.912,.447],[-.942,.763,.923,.508],[-1.059,.863,.932,.563],
      [-1.192,.914,.937,.61],[-1.325,.932,.937,.627],[-1.46,.908,.935,.605],
      [-1.59,.846,.932,.569],[-1.70,.744,.92,.482],[-1.78,.615,.899,.415],
      [-1.817,.491,.878,.394],[-1.825,.432,.865,.386],
    ]);
  }

  // The long, ridged bonnet changes from the narrow peaked radiator to a wide scuttle.
  function bonnet(s, z) {
    const k = (1.674-z)/1.62, w = .326+.227*k, y = 1.144-.059*k;
    return [[0,y],[w*.73,y-.057],[w*.931,y-.093],[w*.996,y-.148],
      [w,.534],[w*.927,.376],[0,.376]].map(([x,h]) => [s*x,h,z]);
  }
  for (const s of sides) {
    let prev = bonnet(s,1.674);
    const cowl = bonnet(s,.054);
    // Inset the straps into the skin so they don't flicker along the sightline.
    for (const z of [1.427,.417]) {
      const a = bonnet(s,z+.019), b = bonnet(s,z-.019);
      strip(prev,a,red,enamel,s<0);
      strip(a.slice(0,5),b.slice(0,5),hide,4,s<0);
      strip(a.slice(4),b.slice(4),red,enamel,s<0);
      prev = b;
      const x = b[3][0];
      block([x,.866,z],.018,.067,.055,brass,metal);
      block([x*1.016,.866,z],.015,.037,.033,hide);
    }
    strip(prev,cowl,red,enamel,s<0);
    for (let i = 0; i < 13; i++) {
      const z = .636+.051*i, x = s*(.326+.227*(1.674-z)/1.62);
      const a = [x,.65,z], b = [x,.912,z];
      const c = [x+s*.018,.898,z-.023], d = [x+s*.018,.659,z-.023];
      strip([a,b],[d,c],scarlet,enamel,s>0);
      strip([d,c],[[x,.659,z-.03],[x,.898,z-.03]],oxblood,4,s>0);
    }
    rail(cowl.slice(0,4),.013,steel);
  }
  rod([0,1.09,.051],[0,1.15,1.683],.011,brass);
  for (const z of [.335,.87,1.51]) {
    const y = 1.09+.037*(z-.05);
    rod([0,y,z-.046],[0,y+.003,z+.046],.015,nickel);
  }

  // Recessed, fluted radiator with a gabled enamel surround and a central stile.
  const border = (w,b,t,z) => loop([[0,t],[-w*.89,t-.072],[-w,t-.106],[-w,b+.06],
    [-w*.84,b],[w*.84,b],[w,b+.06],[w,t-.106],[w*.89,t-.072]].map(([x,y]) => [x,y,z]));
  const shell = [border(.33,.324,1.154,1.632), border(.339,.326,1.16,1.692),
    border(.319,.344,1.14,1.717),border(.276,.376,1.056,1.717),
    border(.261,.39,1.041,1.709),border(.257,.396,1.037,1.686)];
  strip(shell[0],shell[1],red);
  strip(shell[1],shell[2],scarlet);
  strip(shell[2],shell[3],lacquer);
  strip(shell[3],shell[4],steel,metal);
  strip(shell[4],shell[5],oxblood);
  face(shell[5].slice(0,-1),black);
  for (let i = -8; i <= 8; i++) {
    const x = i*.029, y = 1.032-Math.abs(x)*.31;
    rod([x,.401,1.698],[x,y,1.698],i ? .0065 : .012,i ? '#8b7057' : nickel,metal,4);
  }
  for (const y of [.482,.77,.938]) rod([-.251,y,1.692],[.251,y,1.692],.005,iron,metal,4);
  lathe([0,1.144,1.654],up,[[0,.047,brass],[.032,.041,iron],[.045,.048,nickel],[.057,.04,brass],[.057,0]],12);
  for (const sign of sides) {
    const z = sign>0 ? 1.756 : -1.903;
    block([0,.327,z],.563,.133,.032,iron,metal);
    block([0,.327,z+sign*.018],.536,.108,.017,'#d6c6a4',metal);
    for (const x of [-.23,.23]) {
      rod([x,.327,z],[x,.35,sign*1.64],.022,iron);
      lathe([x,.327,z+sign*.026],[0,0,sign],[[0,.012,iron],[.009,.01,brass],[.009,0]],6);
    }
  }

  for (let i = 0; i < 2; i++) {
    const s = sides[i], lamp = lamps[i];
    rod([s*.365,.56,1.462],[s*.485,.935,1.506],.019,iron);
    rod([s*.315,.931,1.49],[s*.485,.958,1.51],.014,steel);
    lathe(lamp,front,[
      [-.24,0,iron],[-.24,.016,iron],[-.206,.077,iron],[-.141,.113,iron],[-.077,.125,steel],
      [-.052,.126,nickel],[-.029,.116,brass],[-.026,.103,'#ffdf9c',7],
      [-.008,.068,'#fff0c9',7],[0,.031,'#fff6d5',7],[0,0],
    ],20);
  }

  // Cut-down doors curve around the two seats, with a stitched dark leather roll.
  const body = [[.054,.553,.937],[-.105,.569,.921],[-.286,.58,.853],[-.50,.588,.818],
    [-.714,.589,.829],[-.9,.582,.896],[-1.038,.57,.928],[-1.23,.55,.895],
    [-1.49,.516,.825],[-1.666,.45,.744],[-1.736,.379,.682]];
  for (const s of sides) {
    let prev, deck;
    const sill = [];
    for (const [z,w,y] of body) {
      const row = [[w-.043,y],[w,y-.017],[w+.014,y-.082],[w+.006,.541],[w-.051,.375],[0,.375]]
        .map(([x,h]) => [s*x,h,z]);
      if (!prev) {
        const [, , , shoulder, side, rocker, floor] = bonnet(s,z);
        row.splice(1,5,shoulder,add(shoulder,add(side,shoulder,-1),.2),side,rocker,floor);
      }
      if (prev) strip(prev,row,red,enamel,s<0);
      if (z >= -1.038) {
        const lip = row[0];
        if (sill.length) {
          const inside = ([x,h,d]) => [[x,h,d],[x,.396,d]];
          strip(inside(sill.at(-1)),inside(lip),hide,4,s>0);
        }
        sill.push(lip);
      }
      if (z <= -1.038) {
        const top = [[0,y+.03,z],row[0]];
        if (deck) strip(deck,top,red,enamel,s<0);
        else {
          const backrest = [...top,[top[1][0],.395,z],[0,.395,z]];
          face(s>0 ? backrest.reverse() : backrest,hide);
        }
        deck = top;
      }
      prev = row;
    }
    rail(sill,.024,hide,4,7);
    face(s>0 ? [deck[0],...prev] : [deck[0],...prev].reverse(),lacquer,enamel);
    rail([[s*.574,.704,-.724],[s*.597,.782,-.724],[s*.597,.78,-.62]],.012,nickel);
    rod([s*.42,.42,-1.679],[s*.55,.63,-1.772],.021,iron);
    lathe([s*.55,.63,-1.774],back,[
      [-.049,.037,iron],[.008,.069,steel],[.023,.067,nickel],[.027,.055,'#cf271a',8],
      [.047,.047,'#e52b17',8],[.051,0],
    ],12);
  }

  // Twin-belt valise on the rear deck, just ahead of the spare.
  block([0,.923,-1.299],.875,.203,.391,'#613622');
  block([0,1.002,-1.299],.891,.056,.407,'#814829');
  for (const s of sides) {
    block([s*.301,.939,-1.299],.055,.193,.428,iron);
    block([s*.301,.959,-1.518],.068,.056,.013,brass,metal);
    block([s*.301,.959,-1.526],.043,.032,.009,hide);
    for (const z of [-1.47,-1.13]) block([s*.413,1.005,z],.076,.063,.079,brass,metal);
  }
  rail([[-.085,1.02,-1.33],[-.071,1.067,-1.33],[.071,1.067,-1.33],[.085,1.02,-1.33]],.012,hide,4);

  // Pleated seats, instrument board and the raked, open windscreen frame.
  for (const s of sides) {
    const x = s*.249;
    ovals(x,[[.455,-.618,.211,.29],[.557,-.618,.242,.33],[.585,-.618,.206,.275]],hide,12);
    ovals(x,[[.548,-.84,.224,.085],[.807,-.901,.234,.081],[.957,-.934,.206,.08],[.985,-.944,.168,.055]],hide,12);
    for (let i = -2; i <= 2; i++) {
      const d = .052*i;
      rod([x+d,.59,-.765-d*d],[x+d,.95,-.858-d*d],.009,walnut,4,4);
    }
    rail([[x-.212,.899,-.91],[x-.165,.979,-.914],[x,.99,-.913],[x+.165,.979,-.914],[x+.212,.899,-.91]],.008,piping,4);
    const cowl = bonnet(s,.054);
    face(s>0 ? cowl : cowl.reverse(),walnut);
    rail([[s*.542,.879,.073],[s*.542,1.007,.041],[s*.529,1.42,-.055]],.015,steel,metal,8);
    rod([s*.515,.92,.277],[s*.529,1.195,-.003],.009,nickel);
    rod([s*.54,1.375,-.044],[s*.457,1.416,-.053],.006,nickel);
  }
  rod([-.54,1.42,-.055],[.54,1.42,-.055],.012,steel,metal,8);
  for (const [x,y,r,angle,part=0] of [[.149,.961,.072,-2.25,7],[.298,.949,.055,-2.25,8],[-.002,.96,.044,.99],[-.115,.952,.043,-.3]]) {
    lathe([x,y,.056],back,[[0,r,brass],[.017,r,nickel],[.022,r-.008,black],[.022,0]],14);
    const dial = (t,k) => [x+r*k*Math.sin(t),y+r*k*Math.cos(t),.031];
    for (let i=-5; i<=5; i++) rod(dial(i*.45,.66),dial(i*.45,.79),.0015,steel,metal,3);
    mesh.part = part;
    rod(dial(angle,-.14),dial(angle,.7),.0025,'#ffdb93',7,4);
    mesh.part = 0;
    lathe([x,y,.031],back,[[0,.005,brass],[.005,.005,brass],[.005,0]],6);
  }
  rod([0,.409,-.332],[.011,.708,-.432],.012,steel);
  lathe([.011,.708,-.432],up,[[-.018,.015,walnut,4],[0,.031,walnut,4],[.022,.019,brass],[.022,0]],8);

  const hub = hubs[4], axis = [0,-.407,.913416];
  rod(hub,add(hub,axis,.438),.032,iron);
  mesh.part = 5;
  lathe(hub,axis,[[0,.17,walnut,4],[-.014,.178,walnut,4],[-.014,.193,piping,4],
    [0,.199,walnut,4],[.014,.192,hide,4],[.014,.177,hide,4],[0,.17]],28);
  lathe(hub,axis,[[-.041,0,brass],[-.041,.025,nickel],[-.026,.04,iron],[.024,.04]],12);
  for (let i = 0; i < 4; i++) {
    const t = turn*i/4;
    rod(hub,add(hub,[Math.cos(t),.913416*Math.sin(t),.407*Math.sin(t)],.183),.014,steel,metal,5,.009);
  }

  // Driver disappears as a single part for the bonnet camera.
  mesh.part = 6;
  const x = eyes[0], coat = '#393430', wool = '#494039', scarf = '#8c5432', skin = '#a36d49';
  ovals(x,[[.519,-.67,.175,.122],[.825,-.707,.17,.112],[1.056,-.732,.23,.137],
    [1.115,-.739,.18,.114],[1.155,-.725,.097,.092]],coat,12);
  for (const s of sides) {
    const shoulder = [x+s*.17,1.054,-.731], elbow = [x+s*.215,.85,-.539], wrist = [x+s*.176,.996,-.299];
    rod(shoulder,elbow,.076,wool,4,9,.061);
    rod(elbow,wrist,.063,coat,4,9,.046);
    ovals(wrist[0],[[.954,-.292,.033,.033],[.991,-.267,.044,.052],[1.043,-.253,.031,.038]],hide,8);
  }
  ovals(x,[[1.09,-.737,.125,.111],[1.154,-.727,.146,.137],[1.207,-.72,.123,.122]],wool);
  ovals(x,[[1.161,-.712,.124,.121],[1.196,-.71,.136,.121],[1.225,-.712,.109,.102]],scarf);
  ovals(x,[[1.203,-.685,.066,.075],[1.27,-.694,.089,.106],[1.366,-.708,.095,.105],[1.406,-.728,.081,.089]],skin);
  ovals(x,[[1.281,-.596,.02,.018],[1.295,-.582,.019,.029],[1.335,-.61,.012,.012]],skin,6);
  ovals(x,[[1.217,-.764,.084,.064],[1.332,-.746,.105,.097],[1.379,-.74,.101,.101]],iron);
  ovals(x,[[1.317,-.701,.1,.118],[1.351,-.706,.103,.118]],hide);
  for (const s of sides)
    lathe([x+s*.047,1.335,-.606],front,[[-.012,.042,hide,4],[.018,.04,brass],[.023,.033,iron],[.023,0]],8);
  ovals(x,[[1.356,-.655,.121,.142],[1.373,-.655,.115,.136]],coat,12);
  ovals(x,[[1.351,-.732,.104,.121],[1.388,-.718,.128,.147],[1.433,-.743,.102,.112],[1.451,-.748,.048,.062]],wool,12);
  mesh.part = 0;
}
