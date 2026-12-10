// Honeycomb weathering on a voxel grid. One r32float value per voxel carries
// both phase and its transported quantity: rock stores 2 + pore moisture,
// air stores wind exposure in [0, 1]. The rgba8unorm companion texture holds
// what only the voxel itself needs and what the renderer samples:
// r integrity, g moisture (rock), b dark coating (rock) or wind exposure (air),
// a hardness.
//
// A guided rock is laid out from maps read off a photograph: its outline,
// how the face rounds away toward that outline, where the hollows are and how
// deep they look, and where the dark coating sits. The maps decide where the
// rock is weak; the weathering below decides when and in what order it goes.

struct Params {
  size: vec4<u32>,   // nx, ny, nz, frame
  water: vec4<f32>,  // supply, evaporation, wetness threshold, moisture diffusion
  air: vec4<f32>,    // wind recovery, wind diffusion, loose-grain loss, gradient across the block
  wear: vec4<f32>,   // salt damage, abrasion, protection by the coating, hardness contrast
  rock: vec4<f32>,   // seed, unused, initial surface depth, layers scrolled away
  guide: vec4<f32>,  // guided (0 or 1), coating growth, coating lost per grain, deepest hollow
  tale: vec4<f32>,   // how far in from the outline salt has reached (0 to 1), unused
};

@group(0) @binding(0) var<uniform> P: Params;
@group(0) @binding(1) var stateIn: texture_3d<f32>;
@group(0) @binding(2) var auxIn: texture_3d<f32>;
@group(0) @binding(3) var stateOut: texture_storage_3d<r32float, write>;
@group(0) @binding(4) var auxOut: texture_storage_3d<rgba8unorm, write>;
@group(0) @binding(5) var maps: texture_2d<f32>;

const ROCK = 2.0;

fn pcg(v: u32) -> u32 {
  let s = v * 747796405u + 2891336453u;
  let w = ((s >> ((s >> 28u) + 4u)) ^ s) * 277803737u;
  return (w >> 22u) ^ w;
}

fn rand(p: vec3<u32>, salt: u32) -> f32 {
  let h = pcg(p.x + pcg(p.y + pcg(p.z + pcg(salt))));
  return f32(h >> 8u) * (1.0 / 16777216.0);
}

fn lattice(p: vec3<i32>, salt: u32) -> f32 {
  return rand(vec3<u32>(p + vec3<i32>(4096)), salt);
}

fn noise(x: vec3<f32>, salt: u32) -> f32 {
  let i = vec3<i32>(floor(x));
  let f = fract(x);
  let u = f * f * (3.0 - 2.0 * f);
  let a = mix(lattice(i, salt), lattice(i + vec3<i32>(1, 0, 0), salt), u.x);
  let b = mix(lattice(i + vec3<i32>(0, 1, 0), salt), lattice(i + vec3<i32>(1, 1, 0), salt), u.x);
  let c = mix(lattice(i + vec3<i32>(0, 0, 1), salt), lattice(i + vec3<i32>(1, 0, 1), salt), u.x);
  let d = mix(lattice(i + vec3<i32>(0, 1, 1), salt), lattice(i + vec3<i32>(1, 1, 1), salt), u.x);
  return mix(mix(a, b, u.y), mix(c, d, u.y), u.z);
}

// Cross-bedded laminae: tilted, gently warped layers of alternating cement
// strength, with blotchy variation and grain-scale scatter on top.
fn hardness(q: vec3<f32>, seed: u32) -> f32 {
  let warp = 16.0 * (noise(q / 37.0, seed + 11u) - 0.5) + 5.0 * (noise(q / 13.0, seed + 12u) - 0.5);
  let along = dot(q, vec3<f32>(0.42, 0.86, 0.29)) + warp;
  let thickness = 6.5 + 5.0 * noise(vec3<f32>(along / 31.0, 0.5, 0.5), seed + 13u);
  let layer = smoothstep(0.25, 0.75, 0.5 + 0.5 * sin(6.2831853 * along / thickness));
  let blotch = noise(q / 9.0, seed + 14u);
  let grain = noise(q / 1.7, seed + 15u);
  return clamp(0.5 * layer + 0.3 * blotch + 0.2 * grain, 0.0, 1.0);
}

fn surfaceDepth(xy: vec2<f32>, seed: u32) -> f32 {
  let swell = (noise(vec3<f32>(xy / 46.0, 0.5), seed + 21u) - 0.5) * 7.0;
  let ripple = (noise(vec3<f32>(xy / 6.0, 0.5), seed + 22u) - 0.5) * 1.6;
  return P.rock.z + swell + ripple;
}

// The atlas holds two maps side by side. Left: hollow depth, coating, weathered.
// Right: rounding toward the outline, square root of distance from the outline, outline. The block's y runs
// upward and the picture's downward.
fn guide(xy: vec2<f32>, half: f32) -> vec3<f32> {
  let extent = vec2<f32>(textureDimensions(maps)) * vec2<f32>(0.5, 1.0);
  let at = vec2<f32>(xy.x, f32(P.size.y) - xy.y) / vec2<f32>(P.size.xy) * extent - 0.5;
  let low = clamp(vec2<i32>(floor(at)), vec2<i32>(0), vec2<i32>(extent) - 2);
  let f = clamp(at - vec2<f32>(low), vec2<f32>(0.0), vec2<f32>(1.0));
  let o = low + vec2<i32>(i32(half * extent.x), 0);
  return mix(mix(textureLoad(maps, o, 0).rgb, textureLoad(maps, o + vec2<i32>(1, 0), 0).rgb, f.x),
             mix(textureLoad(maps, o + vec2<i32>(0, 1), 0).rgb, textureLoad(maps, o + vec2<i32>(1, 1), 0).rgb, f.x), f.y);
}

// Depth of the guided rock's face. Toward its outline the face rounds away
// like the nose of a stair tread, a quarter ellipse that is flush with the
// face on one side and edge-on at the outline, where it reaches the back of
// the block. Nothing is left standing as a straight-sided wall.
fn faceDepth(xy: vec2<f32>) -> f32 {
  let wide = f32(P.size.x);
  let far = guide(xy, 1.0).y;
  let inward = far * far * 0.75 * wide;
  let t = 1.0 - clamp(inward / (0.17 * wide), 0.0, 1.0);
  return P.rock.z + (f32(P.size.z) - P.rock.z + 2.0) * (1.0 - sqrt(max(1.0 - t * t, 0.0)));
}

@compute @workgroup_size(4, 4, 4)
fn init(@builtin(global_invocation_id) id: vec3<u32>) {
  if (any(id >= P.size.xyz)) { return; }
  let seed = u32(P.rock.x);
  let q = vec3<f32>(id) + 0.5;
  var hard = hardness(q + vec3<f32>(0.0, 0.0, P.rock.w), seed);
  var cover = clamp(q.z - surfaceDepth(q.xy, seed) + 0.5, 0.0, 1.0);
  if (P.guide.x > 0.5) {
    let hollows = guide(q.xy, 0.0);
    let face = faceDepth(q.xy);
    // How much of this voxel is rock is its distance from the face, measured
    // across the slope, so that a steep flank is as smooth as a level one;
    // lumps and grain of several sizes, in all three directions, roughen it
    // most where the face turns away.
    let lean = 0.5 * vec2<f32>(faceDepth(q.xy + vec2<f32>(1.0, 0.0)) - faceDepth(q.xy - vec2<f32>(1.0, 0.0)),
                               faceDepth(q.xy + vec2<f32>(0.0, 1.0)) - faceDepth(q.xy - vec2<f32>(0.0, 1.0)));
    let steep = length(lean);
    let lumps = 2.6 * (noise(q / 9.0, seed + 31u) - 0.5) + 1.5 * (noise(q / 3.7, seed + 32u) - 0.5) + 0.7 * (noise(q / 1.6, seed + 33u) - 0.5);
    let within = (q.z - face) / sqrt(1.0 + steep * steep) + lumps * mix(0.25, 0.8, smoothstep(0.1, 1.5, steep));
    // The change from air to rock is spread over a little more than two
    // voxels, which lets the drawn surface sit smoothly between them.
    cover = clamp(within / 2.2 + 0.5, 0.0, 1.0) * smoothstep(0.35, 0.65, guide(q.xy, 1.0).z);
    // Weak rock fills each hollow down to its floor; ribs, the smooth face
    // and everything beneath the floors are firm. The edge of the weak rock
    // wanders with depth, so hollows are not cut like holes with a punch.
    let wander = noise(q / 5.0, seed + 34u) - 0.5;
    let bed = min(face + P.guide.w * hollows.x + 3.0 * wander, f32(P.size.z) - 6.0);
    let weak = smoothstep(0.06, 0.28, hollows.x + 0.09 * wander) * (1.0 - smoothstep(bed - 1.5, bed + 1.5, q.z));
    hard = mix(0.86, 0.1, weak) + 0.14 * (noise(q / 1.7, seed + 15u) - 0.5);
  }
  let p = vec3<i32>(id);
  if (cover > 0.0) {
    textureStore(stateOut, p, vec4<f32>(ROCK + 1.0, 0.0, 0.0, 0.0));
    textureStore(auxOut, p, vec4<f32>(cover, 1.0, 0.0, hard));
  } else {
    textureStore(stateOut, p, vec4<f32>(1.0, 0.0, 0.0, 0.0));
    textureStore(auxOut, p, vec4<f32>(0.0, 0.0, 1.0, hard));
  }
}

// The block follows the weathering face into the rock: every voxel moves one
// layer toward the viewer and a fresh, saturated layer arrives at the back.
@compute @workgroup_size(4, 4, 4)
fn scroll(@builtin(global_invocation_id) id: vec3<u32>) {
  if (any(id >= P.size.xyz)) { return; }
  let p = vec3<i32>(id);
  let q = p + vec3<i32>(0, 0, 1);
  if (q.z < i32(P.size.z)) {
    textureStore(stateOut, p, textureLoad(stateIn, q, 0));
    textureStore(auxOut, p, textureLoad(auxIn, q, 0));
    return;
  }
  let hard = hardness(vec3<f32>(id) + vec3<f32>(0.5, 0.5, 0.5 + P.rock.w), u32(P.rock.x));
  textureStore(stateOut, p, vec4<f32>(ROCK + 1.0, 0.0, 0.0, 0.0));
  textureStore(auxOut, p, vec4<f32>(1.0, 1.0, 0.0, hard));
}

// Outside the front face is open, moving air. Every other boundary mirrors
// the voxel itself, which makes it a no-flux wall for moisture and exposure.
fn neighbour(q: vec3<i32>, mine: f32) -> f32 {
  if (q.z < 0) { return 1.0; }
  let n = vec3<i32>(P.size.xyz);
  if (any(q < vec3<i32>(0)) || any(q >= n)) { return mine; }
  return textureLoad(stateIn, q, 0).r;
}

// Unbiased 8-bit accumulation: increments far below one quantum still land
// with the right average rate, and grains detach one at a time.
fn quanta(amount: f32, p: vec3<u32>, salt: u32) -> f32 {
  let q = amount * 255.0;
  return floor(q) + step(rand(p, salt), fract(q));
}

@compute @workgroup_size(4, 4, 4)
fn step_(@builtin(global_invocation_id) id: vec3<u32>) {
  if (any(id >= P.size.xyz)) { return; }
  let p = vec3<i32>(id);
  let mine = textureLoad(stateIn, p, 0).r;
  let aux = textureLoad(auxIn, p, 0);
  // Gradient mode lays a phase diagram across the block: moisture supply
  // rises 16-fold from left to right and wind 16-fold from bottom to top.
  let across = (vec2<f32>(id.xy) + 0.5) / vec2<f32>(P.size.xy) - 0.5;
  let supply = P.water.x * exp2(4.0 * P.air.w * across.x);
  let recovery = P.air.x * exp2(4.0 * P.air.w * across.y);
  let near = array<f32, 6>(
    neighbour(p + vec3<i32>(1, 0, 0), mine), neighbour(p - vec3<i32>(1, 0, 0), mine),
    neighbour(p + vec3<i32>(0, 1, 0), mine), neighbour(p - vec3<i32>(0, 1, 0), mine),
    neighbour(p + vec3<i32>(0, 0, 1), mine), neighbour(p - vec3<i32>(0, 0, 1), mine));

  if (mine < ROCK) {
    // Air: moving air stirs its neighbours into motion and is stilled at
    // rock. The free stream therefore fills wide hollows to the floor but
    // dies away with depth inside any hollow narrower than
    // pi * sqrt(diffusion / recovery).
    var spread = 0.0;
    for (var i = 0; i < 6; i++) {
      let other = select(near[i], 0.0, near[i] >= ROCK);
      spread += other - mine;
    }
    let exposure = clamp(mine + P.air.y * spread + recovery * mine * (1.0 - mine), 0.0, 1.0);
    textureStore(stateOut, p, vec4<f32>(exposure, 0.0, 0.0, 0.0));
    textureStore(auxOut, p, vec4<f32>(0.0, 0.0, exposure, aux.a));
    return;
  }

  let moisture = mine - ROCK;
  var flow = 0.0;
  var exposure = 0.0;
  var open = 0.0;
  for (var i = 0; i < 6; i++) {
    if (near[i] >= ROCK) {
      // Capillary conductivity collapses as pores empty.
      let other = near[i] - ROCK;
      let mean = 0.5 * (moisture + other);
      flow += mean * mean * (other - moisture);
    } else {
      exposure += sqrt(max(near[i], 0.0));
      open += 1.0;
    }
  }

  // Evaporation runs at the rate the air demands while the surface stays
  // hydraulically connected, then falls with the remaining moisture.
  let wet = clamp(moisture / P.water.z, 0.0, 1.0);
  let drying = wet * exposure;
  // A guided rock is salted from its seaward outline inward, a little
  // further as the story goes on, and coated only where the photograph is.
  var salted = 1.0;
  var suits = 1.0;
  if (P.guide.x > 0.5 && open > 0.5) {
    let here = vec2<f32>(id.xy) + 0.5;
    let far = guide(here, 1.0).y;
    salted = 1.0 - smoothstep(P.tale.x - 0.1, P.tale.x + 0.1, far * far);
    suits = guide(here, 0.0).y;
  }
  let after = clamp(moisture + P.water.w * flow + supply * moisture * (1.0 - moisture) - P.water.y * drying, 0.0, 1.0);

  // Salt is left where water evaporates and prises grains apart there.
  // Wind and rain wear whatever stands proud, the more so the more exposed.
  // A dark living film on the surface holds grains a little longer.
  let hard = exp2(2.0 * P.wear.w * (aux.a - 0.5)) * (1.0 + P.wear.z * aux.b);
  // Grains held by two neighbours or fewer simply fall away.
  let loose = P.air.z * step(3.5, open);
  // In a scrolling block, rock reaching the front face crumbles rather than being sliced by it.
  let brink = 0.004 * max(4.0 - f32(id.z), 0.0) * step(0.5, open) * (1.0 - P.guide.x);
  let rate = (P.wear.x * drying * salted + P.wear.y * exposure * exposure * exposure) / hard + loose + brink;
  let lost = quanta(rate, id, P.size.w);
  let integrity = aux.r * 255.0 - lost;
  if (integrity < 0.5) {
    textureStore(stateOut, p, vec4<f32>(0.0));
    textureStore(auxOut, p, vec4<f32>(0.0, 0.0, 0.0, aux.a));
    return;
  }
  // The film creeps over any surface that salt spray reaches and that keeps
  // its grains, as far as the place suits it, and goes with each grain that falls. Rock that is still
  // weathering stays pale; rock that has come to rest darkens.
  var film = aux.b * 255.0;
  if (open > 0.5) {
    film += quanta(P.guide.y * salted * max(suits - aux.b, 0.0), id, P.size.w + 7919u) - P.guide.z * lost;
  }
  textureStore(stateOut, p, vec4<f32>(ROCK + after, 0.0, 0.0, 0.0));
  textureStore(auxOut, p, vec4<f32>(integrity / 255.0, after, clamp(film, 0.0, 255.0) / 255.0, aux.a));
}
