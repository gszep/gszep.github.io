# Honeycomb weathering — 10 December 2026

A real-time 3D WebGPU simulation of the lace-like hollows ("honeycomb
weathering", small tafoni) in the Hawkesbury Sandstone on the cliff path
between Bondi and Tamarama. Served at `/tafoni/`. Plain ES module and WGSL,
no build step: `index.html`, `app.mjs`, `sim.wgsl`, `draw.wgsl`, `guide.png`,
`rock.webp`, `grain.png`, `still.webp`.

There are two rocks.

- **Story** (`/tafoni/`, the default). The photographed rock, full screen,
  weathering from a smooth face to how it looks in the photograph, then
  holding still. No sliders. It is built to replicate the photograph, and
  cuts corners in physical realism to do so. Behind it, plain sky.
- **Lab** (`/tafoni/?lab`). A plain block that weathers freely and for ever,
  with Moisture, Wind and Bedding sliders, a water view and a gradient mode.

## What is simulated and what is imposed

The same weathering model runs both rocks. It is a minimal version of the
*hydraulic hypothesis*: salt damages rock where pore water evaporates, and
the geometry of the damp zone decides whether a surface pits or smooths. It
is a toy model with no physical units; its steps are not years.

In the **lab** nothing is imposed: the cells, their size and their walls
emerge from the model.

In the **story** both the layout and the look are imposed, from the
reference photograph (`scripts/tafoni-guide.py`).

`guide.png` holds maps read off it:

| Map | Read from the photograph as | Used for |
|---|---|---|
| Outline, distance | where sea and sky end, and distance in from there | the rock's silhouette; the flank rounding away to the back like the nose of a stair tread; how far salt has reached |
| Hollows | darkness relative to the local surface, inside the band where such darkness is common, minus thin bright ribs, deepening away from the ribs | weak rock down to a floor; ribs and face stay firm |
| Coating, weathered | where the surface is darker than the clean face; where anything has weathered at all | making the "before" picture; the lab's film is not used here |

`rock.webp` holds two pictures of the rock, side by side, which the rock
wears as its surface:

- the rock **as photographed**, with sea and sky painted over by the nearest
  rock, and
- the rock **as it may have looked before it weathered**: the same picture
  with the clean face's colour carried smoothly across the hollows, the dark
  coating and the flank. This one is invented.

`grain.png` is a swatch of the clean face's sandy texture with its broad
shading taken out, made to repeat without a seam. A picture taken from the
front cannot cover surfaces that face sideways, and the invented picture is
smooth where it was made up; in both places this real grain is laid on
instead, from three directions so that it wraps round the rock without
smearing, read at two sizes and angles so that its repeat does not show, and
lit from the sun's side so that it catches the light as the view turns.

The rock starts wearing the second picture and turns, place by place, into
the first: behind the advancing salt, and in each hollow as it is dug toward
its floor; in the last fifth of the story whatever has not turned is turned.
The pictures already hold the day's light, so the light worked out by the
renderer is laid over them only faintly (more strongly on unweathered rock
and on surfaces turned away from the viewer), enough for the relief to read
when the view turns. Seen from the front at the end, the rock is very nearly
the photograph.

So in the story the model decides only *when and in what order* the rock
goes; the photograph decides *where, how deep and what it looks like*. Depth
is read from shading and is a likeness, not a measurement; hollows are kept
shallow (at most 22% of the block's depth). The story also scripts its
conditions: salt reaches in from the seaward outline a little further as
time goes on, and near the end the seep dries up, which brings the rock to
rest. These are assumptions made to tell the story, not findings.

What is published of the photograph: the rock, in `rock.webp`, `grain.png`
and the still. The sea, the sky and everything else in it are not.

## The model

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

    (salt * E-flux + abrasion * X^3) / (hardness * (1 + protection * film))

plus fast loss of grains held by two neighbours or fewer. Loss is applied in
random whole quanta, so grains detach one at a time.

Both transported fields are reaction–diffusion equations with a
self-reinforcing term, and they meet at the rock surface. The pattern-forming
loop is: a hollow sits closer to damp rock, so more water evaporates there,
so more salt is left there, so the hollow deepens (local reinforcement);
evaporation from the hollow drains the rock beside it, so the walls dry and
stop eroding (lateral inhibition). Wind sheltering limits depth and sets a
preferred width. This is the same logic as a Turing or Gray–Scott pattern,
with the eroding surface as the slow variable; it is not literally a
two-species Turing instability of a uniform state.

### The dark film

Some ribs and older hollows on the real rock are dark grey, with a pale
dusting, while the clean face and the freshest hollows are pale. The model's
rule: a dark film creeps over any surface that keeps its grains, and goes
with each grain that falls. Rock that is still weathering therefore stays
pale, and rock that has come to rest darkens. The film also holds grains a
little longer (the `protection` term).

This follows Mustoe's account of coastal honeycombs, in which rock-dwelling
microbes shield surfaces against salt, and Thom's note of black algal cover
on the Bondi cliffs. It is one candidate explanation. Nobody has examined
this rock: the darkness could be a living film, a mineral crust, or grime,
and the pale dusting could be salt. The film is simulated in the lab only.
In the story the dark coating is simply the photograph's, arriving as each
place turns into the photographed rock.

### Behaviour observed in the lab (128 x 128 x 64, seed 7, sliders at their ends)

| Moisture | Wind | Result after 16 000 steps |
|---|---|---|
| low | high | tight honeycomb, 82 cells |
| low | low | honeycomb, 59 cells |
| high | high | broad scallops with a few ridges, 10 cells |
| high | low | smooth face retreating uniformly, no cells |

These counts were measured before the film was added; with it, the default
lab rock gave 86 cells at 8 000 steps and 68 at 16 000, and the film stayed
under 1% of the surface because lab walls keep eroding. A cell is a
connected patch more than one voxel deeper than the mean surface. Gradient
mode varies moisture supply 16-fold left to right and wind 16-fold bottom to
top across one block, like a Gray–Scott parameter map.

## What it leaves out

Dissolved salt is not transported as its own field: damage is simply
proportional to evaporated water. Wetting–drying cycles, gravity, rain,
temperature and crust chemistry are absent. The "top-up" term is a modelling
device, not a measured process. Walls are one to three voxels thick, at the
limit of the grid.

## Embedding

`/tafoni/?embed` drops the controls, makes the background clear (the page
behind shows through; add `&sky` to keep the drawn sky), lets touches and
scrolling pass through, fixes the camera (add `&sway` for the gentle drift),
and pauses when scrolled out of view or when the tab is hidden. It is the
story unless `&lab` is added.

Address parameters: `seed`, `pace` (steps per second, 0 to 480), `until`
(how far through the story the rock may go, 0 to 1), `x`, `y` (which part of
the rock stays in view when the frame is not three by four, 0 to 1), `yaw`,
`pitch`, `zoom`, `moisture`, `wind`, `bedding`, `water`, `steps` (a head
start), `n` (grid width), `lang`, `still`. Lab only: `fill`, `gradient`.

The embedding page can steer it while it runs, and is told what happens:

    frame.contentWindow.postMessage({ tafoni: { until: 0.4, pace: 60 } }, 'https://staging.gszep.com')
    // accepted keys: pace, until, paused, moisture, wind, bedding, gradient,
    // water, yaw, pitch, zoom, x, y, reset
    addEventListener('message', e => {
      if (e.source !== frame.contentWindow || e.origin !== 'https://staging.gszep.com') return;
      e.data.tafoni.state    // 'ready', 'done', 'lost', 'still' or 'unsupported'
      e.data.tafoni.version  // the release, for example '20261210-6'
    })

The frame takes messages only from the page it is embedded in, at one
origin, and posts only to that origin. It knows the origin at once on the
same site and in browsers that list a frame's ancestors (Chromium, Safari);
elsewhere it learns it from the embedding page's first message, so that page
should send one, even an empty `{ tafoni: {} }`, once the frame has loaded.
Requests that arrive before the rock is ready are kept and applied. Nothing
about the embedding page is sent anywhere: the frame only reports its own
state.

The rock cannot un-weather, so lowering `until` only holds it where it is.
Tying `until` to scroll position makes the rock weather as the page is read.
Raising `until` a long way does not trigger a burst: the rock catches up at
`pace`, so a reader who jumps ahead sees it still weathering.

Without WebGPU (`unsupported`), for a reader who asked for reduced motion,
or with `&still` (both `still`), the frame shows `still.webp` instead: the
weathered rock at the end of the story, clear background, framed by `x` and
`y` as the camera would frame it. No GPU work is done. The still comes from
`scripts/tafoni-still.py` and must be rendered again whenever the model, the
guide maps or the look change. There are no stills of intermediate states
and no saved snapshots to resume from; a rock always starts smooth.

The frame must be served over HTTPS (or localhost) inside a secure page, and
the embedding element should use the same light colour scheme, or browsers
paint an opaque backdrop behind it.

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
- Mustoe (2010), "Biogenic origin of coastal honeycomb weathering", *Earth
  Surface Processes and Landforms* 35, 424–434, doi:10.1002/esp.1931. Abstract
  only, via search summary. In the spray zone, honeycomb as a balance between
  salt corrosion and shielding by rock-dwelling microbes; surface hardening
  ruled out at those sites; honeycomb can appear within a few decades.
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
  `rgba8unorm` (integrity; moisture in rock; film in rock or exposure in air;
  hardness), two copies each, 16 bytes per voxel. Only core WebGPU features.
- One compute pass per step reads seven texels of state and one of rock;
  surface voxels of the story also read the guide maps.
- The story's rock is first laid down by its distance from the face measured
  across the slope, with lumps and grain in all three directions and the
  change from air to rock spread over two voxels, so that the steep flank is
  as smooth and irregular as the level face, nothing stands as a
  straight-sided wall and no layering shows. Its surface direction is taken
  from a wider neighbourhood than the lab's for the same reason.
- Random numbers in the renderer come from whole-number arithmetic, not from
  the sine trick, which leaves stripes on some phone GPUs.
- Story grid: 144 x 192 x 64, or 192 x 256 x 84 when a short timing at
  start-up shows the GPU is at least about three times faster than the Intel
  integrated GPU used for development; phones always get the smaller one.
  It runs 7 000 steps in about 75 seconds and then stops drawing.
- Lab grid: 128 x 128 x 64, or 192 wide on the same test. The lab block
  follows the weathering face: when a layer near the front has emptied, or a
  hollow has grown deeper than 60% of the block, every voxel moves one layer
  forward and fresh saturated rock enters behind. That check reads two layers
  back from the GPU about five times a second; all other state stays there.
- The view is a single ray-marched fragment pass over the filtered rock
  texture. Ambient light comes from the wind-exposure field itself (how
  freely air reaches a spot is also how much sky it sees); sun shadows are
  sampled toward the light.
- A struggling device first draws fewer pixels, then weathers more slowly.
- `?test` exposes `window.tafoni` (advance, relief statistics, GPU cost)
  without the animation loop.

## Verification

Headless Chromium with WebGPU on an Intel gen-9 integrated GPU, shared with
other work at the time, so timings are rough:

- Story at 144 x 192 x 64: about 4 ms per step, about 8 to 10 ms per frame
  at 647 x 1400. All 7 000 steps ran from a fixed seed; the result was
  compared by eye with the photograph, from the front and turned to the side.
- Lab at 128 wide: about 2 ms per step when the machine was quiet.
- Embedded in a page of another origin and of the same origin (Chromium):
  clear background, fixed camera, `until` held and released by message,
  pause by message, pause when scrolled out of view, the still shown with
  reduced motion and without WebGPU, and messages from a window other than
  the embedding page ignored. Learning the origin from the first message, as
  needed in Firefox, was not exercised.
- Story and lab pages at 390 x 844 with touch emulation.

The earlier stylised story was seen running on a phone by its owner. Not
verified: this version on any physical phone, frame rate, heat or battery
use there, and Safari.
Headless frame delivery on the development machine is throttled and says
nothing about real devices.
