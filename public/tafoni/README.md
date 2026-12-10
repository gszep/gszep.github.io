# Honeycomb weathering — 10 December 2026

A real-time 3D WebGPU simulation of the lace-like hollows ("honeycomb
weathering", small tafoni) in the Hawkesbury Sandstone on the cliff path
between Bondi and Tamarama. Served at `/tafoni/`. Plain ES module and WGSL,
no build step: `index.html`, `app.mjs`, `sim.wgsl`, `draw.wgsl`.

## What it claims

The simulation is a minimal version of the *hydraulic hypothesis*: salt
damages rock where pore water evaporates, and the geometry of the damp zone
decides whether a surface pits or smooths. It is a toy model. It is not
calibrated to rock properties, has no physical units, and its time is not
geological time.

Three fields live on a voxel grid.

Moisture `w` in rock (0 dry, 1 saturated):

    dw/dt = div(D w^2 grad w) + R w (1 - w) - E min(1, w / w0) X    (last term at the surface)

- `D w^2`: capillary conductivity collapses as pores empty, so damp fronts
  are sharp and thin walls can dry out completely.
- `R w (1 - w)`: damp rock is topped up from the wider rock mass; dry rock is
  hydraulically cut off. `R` is the Moisture slider. This stands in for
  seepage and repeated wetting, which the model does not resolve.
- `X` is the wind exposure of the adjoining air, summed as `sqrt(v)` over
  open faces.

Wind exposure `v` in air (0 still, 1 free stream):

    dv/dt = Da lap v + S v (1 - v),   v = 0 on rock,   v = 1 in front of the block

Moving air stirs its neighbours and is stilled at rock. Hollows wider than
about `pi sqrt(Da / S)` are ventilated to the floor; narrower ones go still
with depth. `S` is the Wind slider.

Rock integrity falls at rate

    (salt * E-flux + abrasion * X^3) / hardness

plus fast loss of grains held by two neighbours or fewer. Hardness follows
procedural cross-bedding (the Bedding slider sets its contrast). Loss is
applied in random whole quanta, so grains detach one at a time.

Both transported fields are reaction–diffusion equations with a
self-reinforcing term, and they meet at the rock surface. The pattern-forming
loop is: a hollow sits closer to damp rock, so more water evaporates there,
so more salt is left there, so the hollow deepens (local reinforcement);
evaporation from the hollow drains the rock beside it, so the walls dry and
stop eroding (lateral inhibition). Wind sheltering limits depth and sets a
preferred width. This is the same logic as a Turing or Gray–Scott pattern,
with the eroding surface as the slow variable; it is not literally a
two-species Turing instability of a uniform state.

Behaviour observed in this model (128 x 128 x 64 grid, seed 7, sliders at
their ends, headless Chromium):

| Moisture | Wind | Result after 16 000 steps |
|---|---|---|
| low | high | tight honeycomb, 82 cells |
| low | low | honeycomb, 59 cells |
| high | high | broad scallops with a few ridges, 10 cells |
| high | low | smooth face retreating uniformly, no cells |

A cell here is a connected patch more than one voxel deeper than the mean
surface. At the default sliders the honeycomb coarsens into larger hollows
and reaches a steady relief by about 40 000 steps; it was still stable at
120 000 steps.

Gradient mode varies moisture supply 16-fold left to right and wind 16-fold
bottom to top across one block, like a Gray–Scott parameter map.

## What it leaves out

Dissolved salt is not transported as its own field: damage is simply
proportional to evaporated water. Wetting–drying cycles, gravity, rain,
temperature, crust formation and biology are absent. The "top-up" term is a
modelling device, not a measured process. Cell size is a few voxels of wall and 10–20 voxels of
hollow, so thin walls are at the limit of the grid.

## Sources

Read on 10 December 2026:

- Bruthans, Filippi, Slavík, Svobodová (2018), "Origin of honeycombs: Testing
  the hydraulic and case hardening hypotheses", *Geomorphology* 303, 68–83,
  doi:10.1016/j.geomorph.2017.11.013. Abstract only. Reports evaporation
  concentrated at pits with lips outside the wet zone under low flux, pattern
  reversal and smoothing under heavy flow, and no meaningful lip/pit contrast
  in strength.
- Huinink, Pel, Kopinga (2004), "Simulating the growth of tafoni", *Earth
  Surface Processes and Landforms* 29, 1225–1233, doi:10.1002/esp.1087.
  Abstract only, via search summary. Short drying gives smooth surfaces; long
  drying concentrates salt in sheltered spots and deepens the pit.
- Thom (2017), "Honeycomb Weathering", Australian Coastal Society blog,
  https://australiancoastalsociety.org.au/acs-blog/2017/06/honeycomb-weathering/.
  Locates honeycomb weathering on the cliff face along the path between Bondi
  and Tamarama in Hawkesbury Sandstone; notes iron-oxide bands standing proud,
  black algal cover on wet cavity-free surfaces, and loose sand in cavities.
  Quotes Rodriguez-Navarro, Doehne and Sebastian (1999), *GSA Bulletin* 111,
  1250–1255, on wind-driven evaporative salt growth.
- Wikipedia, "Honeycomb weathering" and "Sydney sandstone" (Hawkesbury
  Sandstone: Middle Triassic, Anisian, quartz sandstone with clay matrix and
  siderite, braided-river deposit, up to 290 m thick).

Turkington and Phillips (2004), "Cavernous weathering, dynamical instability
and self-organization", *ESPL* 29, 665–675, is the standard reference for the
self-organisation framing; it was not read for this work.

## Implementation notes

- State: `r32float` (rock stores 2 + moisture, air stores exposure) and
  `rgba8unorm` (integrity, moisture in rock, exposure in air, hardness), two
  copies each, 16 bytes per voxel in total. Only core WebGPU features are used.
- One compute pass per step reads seven texels of state and one of rock.
- The block follows the weathering face: when a layer near the front has
  emptied, or a hollow has grown deeper than 60% of the block, every voxel
  moves one layer forward and fresh saturated rock enters behind. Rock that
  reaches the front face crumbles instead of being sliced by it. The check
  reads two layers back from the GPU about five times a second; all other
  state stays on the GPU.
- The view is a single ray-marched fragment pass over the filtered rock
  texture. Ambient light comes from the wind-exposure field itself (how
  freely air reaches a spot is also how much sky it sees); sun shadows are
  sampled toward the light.
- Phones use a 128-wide block. Other devices get 192 only if a short timing
  at start-up shows the GPU is at least about three times faster than the
  Intel integrated GPU used for development. `?n=64|128|192|256` overrides.
- Weathering runs at 240 steps per second on phones and 360 elsewhere,
  independent of refresh rate; a struggling device first draws fewer pixels
  and then weathers more slowly.
- `?seed=` fixes the rock, `?lang=ja|en` the language, `?test` exposes
  `window.tafoni` (advance, relief statistics, GPU cost) without the
  animation loop.

## Verification

Headless Chromium with WebGPU on an Intel gen-9 integrated GPU:
one step costs about 2 ms at 128 wide and 6–9 ms at 192 wide; one frame
costs about 2.5 ms at 647 x 1400 pixels. Shaders compile without errors, the
four regimes in the table above reproduce from a fixed seed, and the layout
was checked at 390 x 844 and 844 x 390 with touch emulation, and at
1280 x 720, in English and Japanese.

Not verified: frame rate, heat or battery use on a physical phone, and Safari.
Headless frame delivery on the development machine is throttled and says
nothing about real devices.
