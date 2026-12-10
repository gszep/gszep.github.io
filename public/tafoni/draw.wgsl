// Ray-marched view of the rock block. World units are voxels: x right, y up,
// z into the rock; the weathering face is the z = 0 side of the box.

struct View {
  eye: vec4<f32>,      // xyz in block coordinates, layers scrolled away so far
  right: vec4<f32>,    // xyz, horizontal half-extent of the view at unit depth
  up: vec4<f32>,       // xyz, vertical half-extent
  forward: vec4<f32>,
  size: vec4<f32>,     // nx, ny, nz, view mode (0 rock, 1 water)
  sun: vec4<f32>,      // direction toward the light, unused
};

@group(0) @binding(0) var<uniform> V: View;
@group(0) @binding(1) var rock: texture_3d<f32>;
@group(0) @binding(2) var smooth_: sampler;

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
// Wind exposure of the air at p, undoing the dilution by any rock nearby.
// It is how freely air reaches a spot, which is also how much sky it sees.
fn open(p: vec3<f32>) -> f32 {
  if (p.z < 0.5) { return 1.0; }
  let texel = voxel(clamp(p, vec3<f32>(0.5), V.size.xyz - 0.5));
  return clamp(texel.b / max(1.0 - texel.r, 0.05), 0.0, 1.0);
}

fn speckle(p: vec3<f32>) -> f32 {
  let q = floor((p + vec3<f32>(0.0, 0.0, V.eye.w)) * 2.5);
  return fract(sin(dot(q, vec3<f32>(12.9898, 78.233, 37.719))) * 43758.5453);
}

fn sky(d: vec3<f32>) -> vec3<f32> {
  let h = clamp(0.5 + 0.5 * d.y, 0.0, 1.0);
  return mix(vec3<f32>(0.80, 0.86, 0.90), vec3<f32>(0.42, 0.62, 0.86), h * h);
}

fn stone(texel: vec4<f32>, p: vec3<f32>) -> vec3<f32> {
  let soft = vec3<f32>(0.85, 0.72, 0.53);
  let firm = vec3<f32>(0.91, 0.85, 0.72);
  let grain = 0.93 + 0.14 * speckle(p);
  return mix(soft, firm, smoothstep(0.15, 0.85, texel.a)) * grain;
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

@fragment
fn shade(in: Screen) -> @location(0) vec4<f32> {
  let dir = normalize(V.forward.xyz + in.uv.x * V.right.w * V.right.xyz + in.uv.y * V.up.w * V.up.xyz);
  let origin = V.eye.xyz;
  let background = sky(dir);

  let inv = 1.0 / dir;
  let a = (vec3<f32>(0.0) - origin) * inv;
  let b = (V.size.xyz - origin) * inv;
  let lo = min(a, b);
  let hi = max(a, b);
  let tEnter = max(max(lo.x, lo.y), max(lo.z, 0.0));
  let tExit = min(min(hi.x, hi.y), hi.z);
  if (tExit <= tEnter) { return vec4<f32>(pow(background, vec3<f32>(1.0 / 2.2)), 1.0); }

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
    let stride = max(0.7, (tExit - tEnter) / 220.0);
    var previous = t;
    for (var i = 0; i < 224; i++) {
      t += stride;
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
  if (!hit) { return vec4<f32>(pow(background, vec3<f32>(1.0 / 2.2)), 1.0); }

  let p = origin + dir * t;
  var normal: vec3<f32>;
  if (cut) {
    // The block's sawn sides: whichever box face the ray came through.
    let face = step(vec3<f32>(tEnter - 0.001), lo);
    normal = -sign(dir) * face;
  } else {
    // Wide enough to hide the voxel terraces, narrow enough to keep thin walls crisp.
    normal = -normalize(slope(p, 1.35) + vec3<f32>(1e-5));
  }

  // Moisture exists only in rock, so filtering across the surface dilutes
  // it with air; read a little way inside instead.
  let bounds = V.size.xyz - 0.5;
  let here = voxel(clamp(p, vec3<f32>(0.5), bounds));
  let inner = voxel(clamp(p - normal * 0.9, vec3<f32>(0.5), bounds));
  let moisture = max(inner.g, voxel(clamp(p - normal * 1.6, vec3<f32>(0.5), bounds)).g);

  var albedo = stone(inner, p);
  if (cut) {
    albedo *= 0.9;
    if (waterView) { albedo = water(here.g); }
  } else if (waterView) {
    albedo = water(moisture);
  } else {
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
    let jitter = fract(sin(dot(in.position.xy, vec2<f32>(12.9898, 78.233))) * 43758.5453) - 0.5;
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
  // Soft shoulder so sunlit stone keeps its texture instead of clipping.
  colour = 1.0 - exp(-1.25 * colour);
  return vec4<f32>(pow(colour, vec3<f32>(1.0 / 2.2)), 1.0);
}
