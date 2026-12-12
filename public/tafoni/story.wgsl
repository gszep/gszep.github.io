// The story: the photographed rock, seen from the front, weathering in two
// dimensions. Each cell of a grid laid over the photograph holds how deep the
// rock has been dug there and how damp it is. Lengths are in units of 1/144
// of the picture's width, the size of a voxel in the three-dimensional lab.
//
// Maps read off the photograph decide where the rock is weak and how deep
// each hollow may go; the weathering below decides when and in what order.
// The rock wears two pictures: one invented, of the rock before it weathered,
// and the photograph itself, which it turns into place by place.

struct Params {
  size: vec4<u32>,   // grid width, grid height, frame, unused
  water: vec4<f32>,  // seep from within, evaporation, wetness threshold, sideways spread
  wear: vec4<f32>,   // salt damage, weak-to-firm contrast, deepest hollow, seed
  tale: vec4<f32>,   // how far salt has reached, how near the end, 1 to draw the sky, the depth the bare relief writes out as one
  view: vec4<f32>,   // the part of the picture on screen: left, top, width, height (each 0 to 1)
  sun: vec4<f32>,    // direction toward the light (x right, y up, z into the rock), unused
  frame: vec4<f32>,  // canvas width and height in pixels, seconds gone by, unused
  look: vec4<f32>,   // 1 to draw in pigment or 2 to write out the bare relief, 1 to keep the rock's outline, strength of relief, amount of grain
  tint: vec4<f32>,   // pigment on open rock
  deep: vec4<f32>,   // pigment on the floor of a hollow
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var stateIn: texture_2d<f32>;   // r depth dug, g moisture
@group(0) @binding(2) var maps: texture_2d<f32>;      // hollow depth, coating, weathered | rounding, root of distance, outline
@group(0) @binding(3) var smooth_: sampler;
// What never changes is worked out once, cell by cell: r the floor each
// hollow is dug toward, g how weak the rock above that floor is, b grain-
// scale scatter in hardness, a distance in from the outline (-1 off the rock).
@group(0) @binding(9) var groundIn: texture_2d<f32>;

const WIDE = 144.0;   // units across the picture
const TALL = 192.0;   // units down it
const BACK = 64.0;    // how far back the flank rounds away
const FRONT = 5.0;    // depth of the level face

fn pcg(v: u32) -> u32 {
  let s = v * 747796405u + 2891336453u;
  let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}

fn dice(q: vec3<i32>) -> f32 {
  let u = vec3<u32>(q + vec3<i32>(1048576));
  return f32(pcg(u.x + pcg(u.y + pcg(u.z))) >> 8u) * (1.0 / 16777216.0);
}

fn mottle(x: vec3<f32>) -> f32 {
  let i = vec3<i32>(floor(x));
  let f = fract(x);
  let u = f * f * (3.0 - 2.0 * f);
  let a = mix(dice(i), dice(i + vec3<i32>(1, 0, 0)), u.x);
  let b = mix(dice(i + vec3<i32>(0, 1, 0)), dice(i + vec3<i32>(1, 1, 0)), u.x);
  let c = mix(dice(i + vec3<i32>(0, 0, 1)), dice(i + vec3<i32>(1, 0, 1)), u.x);
  let d = mix(dice(i + vec3<i32>(0, 1, 1)), dice(i + vec3<i32>(1, 1, 1)), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}

// The two halves of the map atlas, at a place in the picture (0 to 1 each way).
fn hollowsAt(at: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(maps, smooth_, vec2<f32>(0.5 * clamp(at.x, 0.003, 0.997), at.y), 0.0);
}

fn outlineAt(at: vec2<f32>) -> vec4<f32> {
  return textureSampleLevel(maps, smooth_, vec2<f32>(0.5 + 0.5 * clamp(at.x, 0.003, 0.997), at.y), 0.0);
}

// Depth of the face before anything is dug, from distance in from the
// outline. Toward the outline the face rounds away like the nose of a stair
// tread: flush with the face on one side, edge-on at the outline.
fn faceFrom(inward: f32) -> f32 {
  let t = 1.0 - clamp(inward * 0.75 / 0.17, 0.0, 1.0);
  return FRONT + (BACK - FRONT + 2.0) * (1.0 - sqrt(max(1.0 - t * t, 0.0)));
}

// ---------------------------------------------------------------- weathering

@group(0) @binding(4) var stateOut: texture_storage_2d<rgba32float, write>;
@group(0) @binding(8) var groundOut: texture_storage_2d<rgba16float, write>;
// For drawing, which wants to read between cells: r depth dug, g face depth, b moisture.
@group(0) @binding(10) var shownOut: texture_storage_2d<rgba16float, write>;

@compute @workgroup_size(8, 8)
fn init(@builtin(global_invocation_id) id: vec3<u32>) {
  if (any(id.xy >= P.size.xy)) { return; }
  let p = vec2<i32>(id.xy);
  let at = (vec2<f32>(id.xy) + 0.5) / vec2<f32>(P.size.xy);
  let pos = at * vec2<f32>(WIDE, TALL);
  let seed = P.wear.w;
  let hollows = hollowsAt(at);
  let outline = outlineAt(at);
  let inward = outline.g * outline.g;
  let bed = P.wear.z * hollows.r * (0.85 + 0.3 * mottle(vec3<f32>(pos / 17.0, seed)));
  let weak = smoothstep(0.06, 0.28, hollows.r + 0.09 * (mottle(vec3<f32>(pos / 5.0, seed + 3.0)) - 0.5));
  let scatter = 0.14 * (mottle(vec3<f32>(pos / 1.7, seed + 7.0)) - 0.5);
  textureStore(groundOut, p, vec4<f32>(bed, weak, scatter, select(-1.0, inward, outline.b >= 0.5)));
  textureStore(stateOut, p, vec4<f32>(0.0, 1.0, 0.0, 0.0));
  textureStore(shownOut, p, vec4<f32>(0.0, faceFrom(inward), 1.0, 0.0));
}

fn cell(q: vec2<i32>) -> vec4<f32> {
  return textureLoad(stateIn, clamp(q, vec2<i32>(0), vec2<i32>(P.size.xy) - 1), 0);
}

@compute @workgroup_size(8, 8)
fn step_(@builtin(global_invocation_id) id: vec3<u32>) {
  if (any(id.xy >= P.size.xy)) { return; }
  let p = vec2<i32>(id.xy);
  let mine = cell(p);
  let ground = textureLoad(groundIn, p, 0);
  if (ground.a < 0.0) {
    textureStore(stateOut, p, mine);
    textureStore(shownOut, p, vec4<f32>(0.0, faceFrom(0.0), mine.g, 0.0));
    return;
  }
  let near = array<vec4<f32>, 4>(cell(p + vec2<i32>(1, 0)), cell(p - vec2<i32>(1, 0)), cell(p + vec2<i32>(0, 1)), cell(p - vec2<i32>(0, 1)));

  let depth = mine.r;
  let moisture = mine.g;
  var flow = 0.0;
  var beside = depth;
  for (var i = 0; i < 4; i++) {
    // Capillary conductivity collapses as pores empty.
    let mean = 0.5 * (moisture + near[i].g);
    flow += mean * mean * (near[i].g - moisture);
    beside = max(beside, near[i].r);
  }

  // A hollow is sheltered from the wind, the more so the deeper it is, and
  // sits closer to the damp rock within. Evaporation runs at the rate the
  // air demands while the surface stays damp, then falls with the moisture.
  let shelter = 1.0 / (1.0 + depth / 5.0);
  let wet = clamp(moisture / P.water.z, 0.0, 1.0);
  let drying = wet * shelter;
  let after = clamp(moisture + P.water.w * flow + P.water.x * (1.0 + depth / 6.0) * (1.0 - moisture) - P.water.y * drying, 0.0, 1.0);

  // Salt is left where water evaporates and prises grains apart there. It
  // reaches in from the seaward outline, a little further as the story goes
  // on. Rock is weak above each hollow's floor and firm everywhere else, and
  // a neighbour's hollow lays this place's flank open to the same attack.
  let salted = 1.0 - smoothstep(P.tale.x - 0.1, P.tale.x + 0.1, ground.a);
  let weak = ground.g * (1.0 - smoothstep(ground.r - 1.5, ground.r + 0.5, depth));
  let hard = exp2(2.0 * P.wear.y * (mix(0.86, 0.1, weak) + ground.b - 0.5));
  let open = 1.0 + 0.6 * min(beside - depth, 3.0);
  // Grains leave one at a time: the rate is right on average, uneven moment to moment.
  let chance = 0.6 + 0.8 * dice(vec3<i32>(p, i32(P.size.z)));
  let dug = depth + P.wear.x * drying * salted * open * chance / hard;

  textureStore(stateOut, p, vec4<f32>(dug, after, 0.0, 0.0));
  textureStore(shownOut, p, vec4<f32>(dug, faceFrom(ground.a), after, 0.0));
}

// ------------------------------------------------------------------- drawing

@group(0) @binding(11) var shown: texture_2d<f32>;    // r depth dug, g face depth, b moisture
@group(0) @binding(5) var pictures: texture_2d<f32>;  // the rock as photographed | before it weathered
@group(0) @binding(6) var grain: texture_2d<f32>;     // the clean face's sand grain, around one half, repeating
@group(0) @binding(7) var tiling: sampler;

struct Screen {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn screen(@builtin(vertex_index) i: u32) -> Screen {
  let corner = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u));
  return Screen(vec4<f32>(corner * 2.0 - 1.0, 0.0, 1.0), vec2<f32>(corner.x, 1.0 - corner.y));
}

// Depth of the rock's surface at a place in the picture: the face, plus
// whatever has been dug there.
fn surfaceAt(at: vec2<f32>) -> f32 {
  let there = textureSampleLevel(shown, smooth_, at, 0.0);
  return there.r + mix(FRONT, there.g, P.look.y);
}

// A step of so many units across the picture.
fn along(units: vec2<f32>) -> vec2<f32> {
  return units / vec2<f32>(WIDE, TALL);
}

fn sky(d: vec3<f32>) -> vec3<f32> {
  let h = clamp(0.5 + 0.5 * d.y, 0.0, 1.0);
  return mix(vec3<f32>(0.80, 0.86, 0.90), vec3<f32>(0.42, 0.62, 0.86), h * h);
}

// The photograph's own sand grain, as a factor around one, read twice at two
// sizes and angles so that the swatch's repeat does not show. The swatch
// spans 256 of the photograph's 896 pixels.
fn sand(at: vec2<f32>) -> f32 {
  let uv = at * vec2<f32>(3.5, 4.668);
  let turned = vec2<f32>(0.8 * uv.x - 0.6 * uv.y, 0.6 * uv.x + 0.8 * uv.y) * 1.31 + 0.37;
  return 1.0 + 0.75 * (textureSampleLevel(grain, tiling, uv, 0.0).r + textureSampleLevel(grain, tiling, turned, 0.0).r - 1.0);
}

fn today(at: vec2<f32>) -> vec3<f32> {
  return textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 * clamp(at.x, 0.002, 0.998), at.y), 0.0).rgb;
}

// A row of domes of uneven height, so many to a unit of length.
fn domes(x: f32, many: f32, row: i32) -> f32 {
  let f = fract(x * many) - 0.5;
  let tall = 0.5 + 0.5 * dice(vec3<i32>(i32(floor(x * many)), row, 17));
  return tall * sqrt(max(1.0 - 4.0 * f * f, 0.0));
}

// The top edge of the clouds in one row: nothing where there is no cloud,
// and a heap of domes, rising toward its middle, where there is one.
fn heaped(x: f32, row: i32) -> f32 {
  let here = sqrt(smoothstep(0.5, 0.66, mottle(vec3<f32>(x * 0.55, f32(row) * 7.3, 0.0))));
  let tops = max(domes(x, 2.6, row), max(domes(x + 0.37, 4.3, row + 50), 0.8 * domes(x + 0.71, 7.1, row + 90)));
  return here * (0.25 + 0.75 * tops);
}

// The sky, laid down the way a woodblock print lays one: deep blue pressed
// along the top and wiped off downward, paler and a little warm toward the
// horizon, flat-bottomed clouds in two tones sailing slowly across it,
// smaller and slower the further off they are, and the grain of the paper
// over everything.
fn heavens(uv: vec2<f32>, pixel: vec2<f32>) -> vec3<f32> {
  let up = 1.0 - uv.y;
  let wide = P.frame.x / P.frame.y;
  var colour = mix(vec3<f32>(0.84, 0.92, 0.97), vec3<f32>(0.40, 0.67, 0.93), smoothstep(0.0, 0.62, up));
  colour = mix(colour, vec3<f32>(0.14, 0.34, 0.70), 0.88 * smoothstep(0.5, 1.05, up));
  colour = mix(colour, vec3<f32>(0.99, 0.94, 0.85), 0.45 * smoothstep(0.24, 0.0, up));
  // The block's own grain shows in the wiped colour as faint level streaks.
  colour *= 1.0 + 0.035 * (mottle(vec3<f32>(uv.x * wide * 2.0, uv.y * 90.0, 3.0)) - 0.5) * smoothstep(0.3, 0.9, up);

  // Each row of clouds stands on its own level line; rows nearer the horizon
  // are further off, so their clouds are smaller, lower and slower.
  let rows = 7.0;
  let line = uv.y * rows + 0.35;
  let row = i32(floor(line));
  let far = clamp((f32(row) + 0.15) / rows, 0.0, 1.0);
  let lift = f32(row + 1) - line;
  let size = mix(3.0, 7.5, far * far);
  let x = (uv.x * wide + 0.37 * f32(row)) * size - (0.02 + 0.004 * f32(row % 3)) * size * P.frame.z + 11.0 * f32(row);
  let tall = mix(0.85, 0.5, far);
  let soft = 1.5 * rows / P.frame.y;
  let top = tall * heaped(x, row);
  let body = smoothstep(0.0, 2.0 * soft, top - lift);
  // The underside is in shade, up to a line that echoes the top.
  let under = smoothstep(0.0, 2.0 * soft, 0.36 * top - lift);
  let tone = mix(vec3<f32>(0.97, 0.97, 0.95), mix(colour, vec3<f32>(0.76, 0.84, 0.95), 0.7), under);
  colour = mix(colour, tone, 0.92 * body);
  let paper = dice(vec3<i32>(vec2<i32>(pixel), 5)) - 0.5;
  return colour * (1.0 + 0.03 * paper) + 0.008 * paper;
}

@fragment
fn shade(in: Screen) -> @location(0) vec4<f32> {
  // The bare relief, for a page that draws the rock itself: no light and no
  // colour, one pixel to each cell of the grid. Depth dug, from none to the
  // most that can be written, is a sixteen-bit number with its high byte in red
  // and its low byte in green; blue is how much of the cell is rock.
  if (P.look.x > 1.5) {
    let q = min(vec2<i32>(in.position.xy), vec2<i32>(P.size.xy) - 1);
    let sounding = floor(clamp(textureLoad(shown, q, 0).r / P.tale.w, 0.0, 1.0) * 65535.0 + 0.5);
    let high = floor(sounding / 256.0);
    let covered = smoothstep(0.3, 0.7, outlineAt((vec2<f32>(q) + 0.5) / vec2<f32>(P.size.xy)).b);
    return vec4<f32>(high / 255.0, (sounding - high * 256.0) / 255.0, covered, 1.0);
  }
  let at = P.view.xy + in.uv * P.view.zw;
  let outline = outlineAt(at);
  let rock = mix(1.0, smoothstep(0.3, 0.7, outline.b), P.look.y) * step(0.0, at.x) * step(at.x, 1.0) * step(0.0, at.y) * step(at.y, 1.0);
  // Behind the rock: the sky, or nothing at all when the page supplies its own.
  var backdrop = vec4<f32>(0.0);
  if (rock < 1.0 && P.tale.z > 0.5) { backdrop = vec4<f32>(heavens(in.uv, in.position.xy), 1.0); }
  if (rock <= 0.0) { return backdrop; }
  let hollows = hollowsAt(at);

  // Which way the surface faces, from how its depth changes across it.
  let e = 1.3;
  let here = surfaceAt(at);
  let lean = vec2<f32>(surfaceAt(at + along(vec2<f32>(e, 0.0))) - surfaceAt(at - along(vec2<f32>(e, 0.0))),
                       surfaceAt(at - along(vec2<f32>(0.0, e))) - surfaceAt(at + along(vec2<f32>(0.0, e)))) / (2.0 * e);
  let normal = normalize(vec3<f32>(lean, -1.0));
  let sun = normalize(P.sun.xyz);

  // Sunlight is cut off wherever, on the way to the sun, the rock stands
  // nearer than the line of sight; each pixel starts its samples at a
  // different offset, which turns banding into grain.
  var shadow = 1.0;
  let jitter = dice(vec3<i32>(vec2<i32>(in.position.xy), 0)) - 0.5;
  for (var i = 1; i <= 8; i++) {
    let k = f32(i) + jitter;
    let reach = k * (1.1 + 0.16 * k);
    let there = surfaceAt(at + along(vec2<f32>(sun.x, -sun.y) * reach));
    shadow *= 1.0 - 0.75 * smoothstep(0.3, 1.6, here + sun.z * reach - there) * (1.0 - reach / 24.0);
  }
  // A hollow sees less sky than the rock around it.
  let around = 0.25 * (surfaceAt(at + along(vec2<f32>(3.0, 0.0))) + surfaceAt(at - along(vec2<f32>(3.0, 0.0)))
    + surfaceAt(at + along(vec2<f32>(0.0, 3.0))) + surfaceAt(at - along(vec2<f32>(0.0, 3.0))));
  let dugHere = textureSampleLevel(shown, smooth_, at, 0.0).r;
  let occlusion = 0.82 / (1.0 + 0.3 * max(here - around, 0.0) + 0.04 * dugHere);

  let direct = max(dot(normal, sun), 0.0) * shadow;
  let lit = vec3<f32>(1.16, 1.06, 0.92) * direct + sky(normal) * (0.12 + 0.6 * occlusion)
    + vec3<f32>(0.20, 0.16, 0.11) * occlusion * (0.5 - 0.5 * normal.y);
  // The same light on the open, level face, for comparison.
  let level = vec3<f32>(1.16, 1.06, 0.92) * max(-sun.z, 0.0) + sky(vec3<f32>(0.0, 0.0, -1.0)) * (0.12 + 0.6 * 0.82)
    + vec3<f32>(0.20, 0.16, 0.11) * 0.82 * 0.5;
  let weight = vec3<f32>(0.2126, 0.7152, 0.0722);
  let light = dot(lit, weight) / dot(level, weight);

  // In pigment, nothing of the photograph is used. The colour comes from the
  // model's own fields: how far each place has been dug toward its floor,
  // and how damp the dug rock is; the light is the light worked out above,
  // at full strength; the grain is made up.
  if (P.look.x > 0.5) {
    let field = textureSampleLevel(shown, smooth_, at, 0.0);
    let sunk = clamp(field.r / P.wear.z, 0.0, 1.0);
    let floor_ = clamp(1.2 * sunk * (0.75 + 0.5 * field.b) + 0.25 * (1.0 - occlusion / 0.82), 0.0, 1.0);
    let grit = at * vec2<f32>(WIDE, TALL);
    let speck = 0.5 * mottle(vec3<f32>(grit / 0.33, 11.0)) + 0.3 * mottle(vec3<f32>(grit / 0.9, 12.0)) + 0.2 * mottle(vec3<f32>(grit / 4.0, 13.0)) - 0.5;
    let pigment = mix(P.tint.rgb, P.deep.rgb, floor_) * (1.0 + P.look.w * speck);
    let shaded = min(pigment * pow(clamp(light, 0.15, 1.8), P.look.z), vec3<f32>(1.0));
    return vec4<f32>(shaded, 1.0) * rock + backdrop * (1.0 - rock);
  }

  // The rock starts as the picture of it before it weathered and turns into
  // the picture of it today: behind the advancing salt, and in each hollow as
  // it is dug toward its floor; near the end whatever has not turned is turned.
  let facing = smoothstep(0.15, 0.6, -normal.z);
  let inward = outline.g * outline.g;
  let dug = smoothstep(0.05, 0.7, dugHere / max(textureSampleLevel(groundIn, smooth_, at, 0.0).r, 2.0));
  let salted = smoothstep(0.02, 0.4, P.tale.x - inward);
  let hollow = smoothstep(0.06, 0.28, hollows.r);
  let turned = max(mix(salted, min(salted, dug), hollow), P.tale.y);

  // Real sand grain, lit from the sun's side.
  let grainy = sand(at);
  let rough = grainy * clamp(1.0 + 1.2 * (grainy - sand(at + along(vec2<f32>(sun.x, -sun.y) * 0.45))), 0.8, 1.2);
  // Where the face turns away the photograph, taken from the front, is
  // stretched thin; there only its broad colour is kept, under the grain.
  let d = vec2<f32>(0.007, 0.011) * (1.0 + 2.0 * (1.0 - facing));
  let broad = 0.25 * (today(at + d) + today(at - d) + today(at + vec2<f32>(d.x, -d.y)) + today(at + vec2<f32>(-d.x, d.y)));
  let now = mix(broad * rough, today(at), facing);
  // The picture of the unweathered rock is smooth where it had to be made up.
  // The grain goes back on there, with the faint unevenness of tone that real
  // stone has, and on whatever faces away.
  let made = max(hollows.b, 1.0 - facing);
  let pos = at * vec2<f32>(WIDE, TALL);
  let once = textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 + 0.5 * clamp(at.x, 0.002, 0.998), at.y), 0.0).rgb
    * mix(1.0, rough, made) * (1.0 + 0.07 * hollows.b * (mottle(vec3<f32>(pos / 13.0, 1.0)) + 0.5 * mottle(vec3<f32>(pos / 5.0, 2.0)) - 0.75));
  // The pictures already hold the day's light, so the light worked out here
  // is laid over them only faintly.
  let colour = min(mix(once, now, turned) * pow(clamp(light, 0.2, 1.6), mix(mix(0.6, 0.4, facing), 0.15, turned * facing)), vec3<f32>(1.0));
  return vec4<f32>(colour, 1.0) * rock + backdrop * (1.0 - rock);
}
