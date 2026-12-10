// Ray-marched view of the rock block. World units are voxels: x right, y up,
// z into the rock; the weathering face is the z = 0 side of the box.

struct View {
  eye: vec4<f32>,      // xyz in block coordinates, layers scrolled away so far
  right: vec4<f32>,    // xyz, horizontal half-extent of the view at unit depth
  up: vec4<f32>,       // xyz, vertical half-extent
  forward: vec4<f32>,  // xyz, which rock (0 lab, 1 story)
  size: vec4<f32>,     // nx, ny, nz, view mode (0 rock, 1 water)
  sun: vec4<f32>,      // direction toward the light, 1 to draw the sky or 0 to leave it clear
  tale: vec4<f32>,     // story: how far salt has reached, deepest hollow, how near the end (0 to 1), face depth
};

@group(0) @binding(0) var<uniform> V: View;
@group(0) @binding(1) var rock: texture_3d<f32>;
@group(0) @binding(2) var smooth_: sampler;
@group(0) @binding(3) var pictures: texture_2d<f32>;  // the rock as photographed | before it weathered
@group(0) @binding(4) var maps: texture_2d<f32>;      // hollow depth, coating, weathered | rounding, root of distance, outline
@group(0) @binding(5) var grain: texture_2d<f32>;     // the clean face's sand grain, around one half, repeating
@group(0) @binding(6) var tiling: sampler;

struct Screen {
  @builtin(position) position: vec4<f32>,
  @location(0) uv: vec2<f32>,
};

@vertex
fn screen(@builtin(vertex_index) i: u32) -> Screen {
  let corner = vec2<f32>(f32((i << 1u) & 2u), f32(i & 2u)) * 2.0 - 1.0;
  return Screen(vec4<f32>(corner, 0.0, 1.0), corner);
}

fn voxel(p: vec3<f32>) -> vec4<f32> {
  return textureSampleLevel(rock, smooth_, p / V.size.xyz, 0.0);
}

// The surface is drawn a little outside the half-solid level so that walls
// a single voxel thick survive the filtering.
const SURFACE = 0.38;

fn solid(p: vec3<f32>) -> f32 {
  let inside = all(p > vec3<f32>(0.0)) && all(p < V.size.xyz);
  return select(0.0, voxel(p).r, inside);
}

// Sand grains, fixed to the rock rather than to the scrolling block.
// Wind exposure of the air at p. It is how freely air reaches a spot, which
// is also how much sky it sees. The same channel holds the dark film where
// there is rock, so any rock in the sample is counted as fully filmed and
// taken out; that errs toward shade in tight corners, where shade belongs.
fn open(p: vec3<f32>) -> f32 {
  if (p.z < 0.5) { return 1.0; }
  let texel = voxel(clamp(p, vec3<f32>(0.5), V.size.xyz - 0.5));
  return clamp((texel.b - texel.r) / max(1.0 - texel.r, 0.05), 0.0, 1.0);
}

// Random numbers from whole-number arithmetic: the same on every GPU, with
// none of the stripes that sine-based tricks leave on some phones.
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

// Sand grain: soft-edged mottling at two sizes with no lattice to see,
// fixed to the rock rather than to the scrolling block. Roughly 0.2 to 0.8.
fn speckle(p: vec3<f32>) -> f32 {
  let q = p + vec3<f32>(0.0, 0.0, V.eye.w);
  return 0.5 * mottle(q * 2.3) + 0.5 * mottle(q * 5.9 + 11.0);
}

fn sky(d: vec3<f32>) -> vec3<f32> {
  let h = clamp(0.5 + 0.5 * d.y, 0.0, 1.0);
  return mix(vec3<f32>(0.80, 0.86, 0.90), vec3<f32>(0.42, 0.62, 0.86), h * h);
}

// What lies behind the rock: nothing at all when the page supplies its own,
// otherwise sky. The story's sky is the photograph's, deep blue above and pale below.
fn backdrop(dir: vec3<f32>, uv: vec2<f32>) -> vec4<f32> {
  let above = mix(vec3<f32>(0.76, 0.88, 0.97), vec3<f32>(0.33, 0.62, 0.93), smoothstep(-0.7, 1.0, uv.y));
  let colour = select(pow(sky(dir), vec3<f32>(1.0 / 2.2)), above, V.forward.w > 0.5);
  return vec4<f32>(colour, 1.0) * V.sun.w;
}

// The lab's rock shows its bedding as bands of colour.
fn stone(texel: vec4<f32>, p: vec3<f32>) -> vec3<f32> {
  let soft = vec3<f32>(0.85, 0.72, 0.53);
  let firm = vec3<f32>(0.91, 0.85, 0.72);
  return mix(soft, firm, smoothstep(0.15, 0.85, texel.a)) * (0.9 + 0.2 * speckle(p));
}

fn water(moisture: f32) -> vec3<f32> {
  let dry = vec3<f32>(0.94, 0.92, 0.87);
  let damp = vec3<f32>(0.36, 0.67, 0.86);
  let soaked = vec3<f32>(0.05, 0.22, 0.58);
  return mix(mix(dry, damp, smoothstep(0.0, 0.3, moisture)), soaked, smoothstep(0.3, 1.0, moisture));
}

fn slope(p: vec3<f32>, e: f32) -> vec3<f32> {
  return vec3<f32>(
    solid(p + vec3<f32>(e, 0.0, 0.0)) - solid(p - vec3<f32>(e, 0.0, 0.0)),
    solid(p + vec3<f32>(0.0, e, 0.0)) - solid(p - vec3<f32>(0.0, e, 0.0)),
    solid(p + vec3<f32>(0.0, 0.0, e)) - solid(p - vec3<f32>(0.0, 0.0, e)));
}

// The photograph's own sand grain, as a factor around one. It is laid on
// from three directions and blended by which way the surface faces, so it
// wraps round the rock without smearing, and it is read twice, at two sizes
// and angles, so that the swatch's repeat does not show.
fn sandOn(uv: vec2<f32>) -> f32 {
  let turned = vec2<f32>(0.8 * uv.x - 0.6 * uv.y, 0.6 * uv.x + 0.8 * uv.y) * 1.31 + 0.37;
  return textureSampleLevel(grain, tiling, uv, 0.0).r + textureSampleLevel(grain, tiling, turned, 0.0).r - 1.0;
}

fn sand(p: vec3<f32>, normal: vec3<f32>) -> f32 {
  // The swatch spans 256 of the photograph's 896 pixels.
  let q = p / (0.2857 * V.size.x);
  let w = pow(abs(normal), vec3<f32>(4.0));
  let mixed = (w.x * sandOn(q.zy) + w.y * sandOn(q.xz) + w.z * sandOn(q.xy)) / (w.x + w.y + w.z);
  return 1.0 + 0.75 * mixed;
}

// The story's rock wears the photograph. It starts as the picture of the rock
// before it weathered and turns, place by place, into the picture of it
// today: behind the advancing salt, and in each hollow as it is dug toward
// its floor. The pictures already hold the day's light, so the light worked
// out here is only laid over them faintly, enough for the relief to read as
// the view turns. `light` is that light relative to the open, level face.
fn pictured(p: vec3<f32>, normal: vec3<f32>, sun: vec3<f32>, light: f32) -> vec3<f32> {
  let at = clamp(vec2<f32>(p.x / V.size.x, 1.0 - p.y / V.size.y), vec2<f32>(0.002), vec2<f32>(0.998));
  let facing = smoothstep(0.15, 0.6, -normal.z);
  let hollows = textureSampleLevel(maps, smooth_, vec2<f32>(0.5 * at.x, at.y), 0.0);
  let outline = textureSampleLevel(maps, smooth_, vec2<f32>(0.5 + 0.5 * at.x, at.y), 0.0);

  // The same face the simulation started from (see faceDepth in sim.wgsl).
  let inward = outline.g * outline.g;
  let t = 1.0 - clamp(inward * 0.75 / 0.17, 0.0, 1.0);
  let face = V.tale.w + (V.size.z - V.tale.w + 2.0) * (1.0 - sqrt(max(1.0 - t * t, 0.0)));
  let dug = smoothstep(0.05, 0.7, (p.z - face) / max(V.tale.y * hollows.r, 2.0));
  let salted = smoothstep(0.02, 0.4, V.tale.x - inward);
  let hollow = smoothstep(0.06, 0.28, hollows.r);
  let turned = max(mix(salted, min(salted, dug), hollow), V.tale.z);

  // Real sand grain, lit from the sun's side: where the grain rises toward
  // the sun it is brighter, where it falls away darker.
  let here = sand(p, normal);
  let along = sun - normal * dot(sun, normal);
  let rough = here * clamp(1.0 + 1.2 * (here - sand(p + along * 0.45, normal)), 0.8, 1.2);

  // Where the surface turns edge-on, a picture taken from the front would
  // smear along the line of sight. There only its broad colour is kept, and
  // the grain, which wraps round the rock, stands in for the detail.
  let sharp = textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 * at.x, at.y), 0.0).rgb;
  let d = vec2<f32>(0.007, 0.011) * (1.0 + 2.0 * (1.0 - facing));
  let broad = 0.25 * (textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 * clamp(at.x + d.x, 0.002, 0.998), at.y + d.y), 0.0).rgb
    + textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 * clamp(at.x - d.x, 0.002, 0.998), at.y + d.y), 0.0).rgb
    + textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 * clamp(at.x + d.x, 0.002, 0.998), at.y - d.y), 0.0).rgb
    + textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 * clamp(at.x - d.x, 0.002, 0.998), at.y - d.y), 0.0).rgb);
  let today = mix(broad * rough, sharp, facing);
  // The picture of the unweathered rock is smooth where it had to be made
  // up. The grain goes back on there, with the faint unevenness of tone
  // that real stone has, and on whatever faces away.
  let made = max(hollows.b, 1.0 - facing);
  let once = textureSampleLevel(pictures, smooth_, vec2<f32>(0.5 + 0.5 * at.x, at.y), 0.0).rgb
    * mix(1.0, rough, made) * (1.0 + 0.07 * hollows.b * (mottle(p / 13.0) + 0.5 * mottle(p / 5.0) - 0.75));
  let colour = mix(once, today, turned);
  return colour * pow(clamp(light, 0.2, 1.6), mix(mix(0.6, 0.4, facing), 0.18, turned * facing));
}

@fragment
fn shade(in: Screen) -> @location(0) vec4<f32> {
  let dir = normalize(V.forward.xyz + in.uv.x * V.right.w * V.right.xyz + in.uv.y * V.up.w * V.up.xyz);
  let origin = V.eye.xyz;

  let inv = 1.0 / dir;
  let a = (vec3<f32>(0.0) - origin) * inv;
  let b = (V.size.xyz - origin) * inv;
  let lo = min(a, b);
  let hi = max(a, b);
  let tEnter = max(max(lo.x, lo.y), max(lo.z, 0.0));
  let tExit = min(min(hi.x, hi.y), hi.z);
  if (tExit <= tEnter) { return backdrop(dir, in.uv); }

  let waterView = V.size.w > 0.5;
  let sun = normalize(V.sun.xyz);
  let start = tEnter + 0.02;
  var t = start;
  var hit = false;
  var cut = false;
  if (solid(origin + dir * start) > SURFACE) {
    hit = true;
    cut = true;
  } else {
    // Open air is crossed in long strides: exposure near 1 means the nearest
    // rock is several voxels off. Close to rock the steps are short.
    var previous = t;
    for (var i = 0; i < 224; i++) {
      let around = voxel(origin + dir * t);
      t += mix(0.7, 3.0, smoothstep(0.75, 0.97, around.b) * step(around.r, 0.0));
      if (t >= tExit) { break; }
      if (solid(origin + dir * t) > SURFACE) { hit = true; break; }
      previous = t;
    }
    if (hit) {
      var near = previous;
      var far = t;
      for (var i = 0; i < 5; i++) {
        let middle = 0.5 * (near + far);
        if (solid(origin + dir * middle) > SURFACE) { far = middle; } else { near = middle; }
      }
      t = far;
    }
  }
  if (!hit) { return backdrop(dir, in.uv); }

  let p = origin + dir * t;
  var normal: vec3<f32>;
  if (cut) {
    // The block's sawn sides: whichever box face the ray came through.
    let face = step(vec3<f32>(tEnter - 0.001), lo);
    normal = -sign(dir) * face;
  } else {
    // Wide enough to hide the voxel terraces, narrow enough to keep thin walls
    // crisp. The story's rock, whose detail comes from the photograph, is
    // given a second, wider look so that no layering shows.
    normal = -normalize(slope(p, 1.35) + V.forward.w * slope(p, 2.6) + vec3<f32>(1e-5));
  }

  // Moisture exists only in rock, so filtering across the surface dilutes
  // it with air; read a little way inside instead.
  let bounds = V.size.xyz - 0.5;
  let here = voxel(clamp(p, vec3<f32>(0.5), bounds));
  let inner = voxel(clamp(p - normal * 0.9, vec3<f32>(0.5), bounds));
  let moisture = max(inner.g, voxel(clamp(p - normal * 1.6, vec3<f32>(0.5), bounds)).g);

  var albedo = stone(inner, p);
  let story = V.forward.w > 0.5 && !waterView;
  if (story) {
    albedo = vec3<f32>(1.0);
  } else if (cut) {
    albedo *= 0.9;
    if (waterView) { albedo = water(here.g); }
  } else if (waterView) {
    albedo = water(moisture);
  } else {
    // The film lives on single voxels, so it is averaged along the surface.
    // It is dark, with a pale dusting like the salt on the real rock.
    let side = normalize(cross(normal, select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(normal.y) > 0.9)));
    let over = cross(normal, side);
    let skin = p - normal * 0.45;
    let film = 0.45 * voxel(skin).b
      + 0.28 * (voxel(skin + side * 1.4).b + voxel(skin - side * 1.4).b + voxel(skin + over * 1.4).b + voxel(skin - over * 1.4).b);
    let dust = smoothstep(0.6, 0.78, speckle(p * 0.7 + 40.0));
    let dark = mix(vec3<f32>(0.20, 0.20, 0.21), vec3<f32>(0.66, 0.65, 0.62), 0.3 * dust);
    albedo = mix(albedo, dark, 0.9 * smoothstep(0.08, 0.7, film));
    albedo *= 1.0 - 0.18 * smoothstep(0.15, 0.9, moisture);
  }

  var occlusion = 1.0;
  var shadow = 1.0;
  if (!cut) {
    // The sheltered floor of a hollow sees little sky; a wall's crest sees it all.
    let airy = 0.55 * open(p + normal * 1.5) + 0.45 * open(p + normal * 3.2);
    occlusion = airy / (airy + 0.09);
    // Each sample toward the sun that lands in rock removes part of the light.
    // Starting each pixel's samples at a different offset turns banding into grain.
    let lift = p + normal * 1.8;
    let jitter = dice(vec3<i32>(vec2<i32>(in.position.xy), 0)) - 0.5;
    for (var i = 1; i <= 10; i++) {
      let k = f32(i) + jitter;
      let reach = k * (1.3 + 0.13 * k);
      shadow *= 1.0 - 0.75 * smoothstep(0.15, 0.55, solid(lift + sun * reach)) * (1.0 - reach / 30.0);
    }
  }

  let direct = max(dot(normal, sun), 0.0) * shadow;
  let ambient = sky(normal) * (0.12 + 0.6 * occlusion);
  let bounce = vec3<f32>(0.20, 0.16, 0.11) * occlusion * (0.5 - 0.5 * normal.y);
  var colour = albedo * (vec3<f32>(1.16, 1.06, 0.92) * direct + ambient + bounce);
  if (story) {
    // The same light on the open, level face, for comparison.
    let level = vec3<f32>(1.16, 1.06, 0.92) * max(-sun.z, 0.0) + sky(vec3<f32>(0.0, 0.0, -1.0)) * (0.12 + 0.6 * 0.8)
      + vec3<f32>(0.20, 0.16, 0.11) * 0.8 * 0.5;
    let weight = vec3<f32>(0.2126, 0.7152, 0.0722);
    return vec4<f32>(min(pictured(p, normal, sun, dot(colour, weight) / dot(level, weight)), vec3<f32>(1.0)), 1.0);
  }
  // Soft shoulder so sunlit stone keeps its texture instead of clipping.
  colour = 1.0 - exp(-1.25 * colour);
  return vec4<f32>(pow(colour, vec3<f32>(1.0 / 2.2)), 1.0);
}
