# Honeycomb weathering — 11 December 2026

A real-time WebGPU simulation of the lace-like hollows ("honeycomb
weathering", small tafoni) in the Hawkesbury Sandstone on the cliff path
between Bondi and Tamarama. Plain ES modules and WGSL, no build step: `index.html` and `main.mjs` (the shell), `story.mjs` and
`story.wgsl` with `guide.png`, `rock.webp`, `grain.png` and `still.webp`
(the story), `lab.mjs`, `sim.wgsl` and `draw.wgsl` (the lab).

## Where it is served

Privately, over Tailscale, straight from the working tree:
`https://calcifer.tail6e864b.ts.net/tafoni/`. An edit to a file shows on the
next reload; there is nothing to deploy and no release string that must be
bumped for it to show.

    tmux new-session -d -s tafoni-preview "python3 scripts/tafoni-preview.py 8958"
    sudo tailscale serve --bg --set-path /tafoni http://127.0.0.1:8958/tafoni

The first line must be run again after the machine restarts; the Tailscale
route persists. `staging.gszep.com` is no longer used for this work, at its
owner's request (11 December): the copy there stays at release `20261211-3`
until someone removes or replaces it. Work is kept on the `tafoni` branch,
which deploys nowhere.

There are two rocks.

- **Story** (`/tafoni/`, the default). The photographed rock seen from the
  front, in two dimensions, full screen, weathering from a smooth face to how
  it looks in the photograph, then holding still. No sliders, no turning. It
  is built to replicate the photograph, and cuts corners in physical realism
  to do so. Behind it, a sky drawn like a woodblock print.
- **Lab** (`/tafoni/?lab`). A plain block in three dimensions that weathers
  freely and for ever, with Moisture, Wind and Bedding sliders, a water view
  and a gradient mode.

Until 11 December the story was a three-dimensional block of voxels that
could be tilted. It was made flat on request: seen from the front it looks
the same, the grid is several times finer for less work, and nothing blocky
can show.

## What is simulated and what is imposed

Both rocks run on the same idea, a minimal version of the *hydraulic
hypothesis*: salt damages rock where pore water evaporates, and the geometry
of the damp zone decides whether a surface pits or smooths. Both are toy
models with no physical units; their steps are not years.

In the **lab** nothing is imposed: the cells, their size and their walls
emerge from the model described under "The model" below.

The **story** runs a flattened version of it, described under "The story's
model", on a grid laid over the photograph.

In the **story** both the layout and the look are imposed, from the
reference photograph (`scripts/tafoni-guide.py`).

`guide.png` holds maps read off it:

| Map | Read from the photograph as | Used for |
|---|---|---|
| Outline, distance | where sea and sky end, and distance in from there | the rock's silhouette; the flank rounding away like the nose of a stair tread, which only shades it now; how far salt has reached |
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
shading taken out, made to repeat without a seam. The invented picture is
smooth where it was made up, and the photograph is stretched thin where the
rock turns away toward its outline; in both places this real grain is laid
on instead, read at two sizes and angles so that its repeat does not show,
and lit from the sun's side.

The rock starts wearing the second picture and turns, place by place, into
the first: behind the advancing salt, and in each hollow as it is dug toward
its floor; in the last fifth of the story whatever has not turned is turned.
The pictures already hold the day's light, so the light worked out from the
dug surface (sun, shadow, and how much sky each spot sees) is laid over them
only faintly, more strongly on unweathered rock and toward the outline: it is
what makes a hollow visible while it is still being dug. At the end the rock
is very nearly the photograph.

The sky behind the story is not the photograph's. It is drawn: deep blue
along the top wiped off downward to a pale, slightly warm horizon, as a
woodblock print grades a sky; flat-bottomed clouds in two tones drifting
slowly, smaller and slower toward the horizon; and paper grain over it all.
An embedded story has a clear background instead unless `&sky` is given.

So in the story the model decides only *when and in what order* the rock
goes; the photograph decides *where, how deep and what it looks like*. Depth
is read from shading and is a likeness, not a measurement; hollows are kept
shallow (at most about a tenth of the picture's width). The story also scripts its
conditions: salt reaches in from the seaward outline a little further as
time goes on, and near the end the seep dries up, which brings the rock to
rest. These are assumptions made to tell the story, not findings.

What is published of the photograph: the rock, in `rock.webp`, `grain.png`
and the still. The sea, the sky and everything else in it are not.

## The story's model

Each cell of the grid holds two numbers: how deep the rock has been dug there,
`h`, and how damp it is, `w`.

    dw/dt = div(D w^2 grad w) + R (1 + h/6) (1 - w) - E min(1, w / w0) / (1 + h/5)
    dh/dt = salt * E-flux * reach * (1 + 0.6 * step down to the deepest neighbour) / hardness

- Damp spreads sideways through the rock as in the lab, is topped up from
  within (faster in a hollow, which sits closer to the damp interior), and
  evaporates at the surface (more slowly in a hollow, which is sheltered).
- Rock is dug where water evaporates and salt has reached. A neighbour's
  hollow lays this cell's flank open, so hollows widen up to firm rock. Loss
  is uneven from moment to moment, as grains leave one at a time.
- `hardness` is imposed: weak above each hollow's floor, firm in the ribs,
  on the face and below the floors, with grain-scale scatter. `reach` is
  scripted: 1 behind the advancing salt, 0 ahead of it.

There is no wind field and no overhang: a surface that is one depth per
place cannot hold either. The spacing and shape of the cells are therefore
the photograph's, not the model's; what the model contributes is the order
and the manner in which they open. Cells that emerge by themselves are in
the lab.

## The model (lab)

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
device, not a measured process. In the lab, walls are one to three voxels
thick, at the limit of the grid. The story leaves out more: see its model
above.

## Embedding

`/tafoni/?embed` drops the controls, makes the background clear (the page
behind shows through; add `&sky` to keep the drawn sky), lets touches and
scrolling pass through, and pauses when scrolled out of view or when the tab
is hidden. It is the story unless `&lab` is added.

Address parameters, both rocks: `seed`, `pace` (steps per second, 0 to 480),
`zoom`, `steps` (a head start), `n` (grid width), `lang`. Story only: `until`
(how far through the story the rock may go, 0 to 1), `x`, `y` (which part of
the rock stays in view when the frame is not three by four, 0 to 1), `still`.
Lab only: `yaw`, `pitch`, `moisture`, `wind`, `bedding`, `water`, `fill`,
`gradient`.

### The story in pigment

An embedding page that wants the weathering without the photograph can add
`&pigment`. The story's rock is then drawn from the model's own fields and
nothing else: the light is the light worked out from the dug surface (sun,
shadow, how much sky each spot sees) at full strength, and the colour runs
from `tint` on open rock to `shade` on the floor of a hollow, by how far the
place has been dug toward its floor and how damp it is. The grain is made
up. `rock.webp` and `grain.png` are not fetched. The weathering itself is the
story's and unchanged: where the hollows open still comes from `guide.png`.

| Parameter | In the address | By message | Meaning |
|---|---|---|---|
| `pigment` | yes | no | draw in pigment; decided when the frame loads |
| `tint`, `shade` | `tint=d9c7a8` | `tint: '#d9c7a8'` | the two pigments, six hex digits |
| `relief` | 0 to 2 | yes | strength of the light; 0 is flat colour, 1 the default |
| `grain` | 0 to 1 | yes | amount of made-up grain; default 0.5 |
| `edge` | `edge=0` | no | drop the rock's outline: the whole picture is material and its face is level. Only rock inside the outline weathers, so a faint step shows along it |
| `view` | `view=0,0,1,1` | `view: [0, 0, 1, 1]` or `null` | the part of the picture that fills the frame: left, top, width, height, as fractions of the picture, exactly, with no cropping to fit; it may reach beyond the picture, where nothing is drawn. `null` returns to `x`, `y`, `zoom`. Works without `pigment` too |

Every message from the story now carries `view`, the part of the picture on
screen when it was sent. With white `tint`, grey `shade` and no grain the
frame is a plain light map, which a page can lay over its own material with
`mix-blend-mode: multiply`. Without WebGPU or with reduced motion a frame in
pigment shows nothing (the still is of the photographed rock) and reports
`unsupported` or `still`, so the page can show something of its own.

### The story as bare relief

A page that wants to draw the rock entirely by itself can add
`&material=relief`. Nothing is drawn then. The frame's canvas holds the
model's depth field as numbers, for a page on the same origin to read, for
instance with WebGL's `texImage2D(..., frame.contentDocument.querySelector('canvas'))`.

- **Size and crop.** The canvas is exactly the grid: one pixel to each cell,
  448 x 598 by default and 320 x 427 on a phone (`n` sets the width), whatever
  size the frame is shown at. It is always the whole picture, never cropped;
  `x`, `y`, `zoom` and `view` do nothing. Row 0 is the top of the picture.
- **Red and green: depth dug**, a 16-bit number, high byte in red, low byte
  in green: `depth = (R * 256 + G) / 65535 * 20`, with R and G as bytes, in
  units of 1/144 of the picture's width. 0 is the untouched face; the deepest
  hollow ends near 16. It is linear, and is only the depth dug: the rounding
  of the face toward the outline is not in it. The two bytes must be put
  together before any smoothing, so the texture should be read with nearest
  filtering and smoothed afterwards.
- **Blue: coverage**, 0 off the rock to 255 on it, soft over about a cell
  at the outline. It does not change.
- **Alpha** is always 255 and carries nothing. The canvas is opaque, because
  a canvas with alpha is stored premultiplied and would spoil the numbers.
- **Marker.** `canvas.dataset.material` and the `material` field of every
  message hold `{ kind: 'relief', size, depth: { high, low, bits, range, unit }, coverage }`.
  A frame without them is not in this mode. `canvas.dataset.pace` holds the
  current `stepCount`, so a page can skip reading a canvas that has not
  changed. On `lost`, `still` or `unsupported` the canvas holds nothing
  useful.
- The frame pauses, as always, when it is scrolled out of view, when the tab
  is hidden or when it is `display: none`. To keep it running unseen, give it
  a few pixels on screen and `opacity: 0`.

The flat story has no camera to turn, so it ignores `yaw`, `pitch` and
`sway`, in the address and in messages. Its `n` is the grid's width in cells,
288 to 896 (default 448, or 320 on a phone); smaller values, which were grid
sizes of the three-dimensional story, give the default. The rock is framed
as before, but its outline now follows the photograph's more closely than
the block of voxels could: in a three-by-four frame its seaward edge sits
about 2% of the frame's width further out, and up to 5% near the bottom. A
page that wraps text around the rock should allow for that.

The embedding page can steer it while it runs, and is told what happens:

    const origin = 'https://calcifer.tail6e864b.ts.net'  // wherever the frame is served
    frame.contentWindow.postMessage({ tafoni: { until: 0.4, pace: 60 } }, origin)
    // accepted keys, story: pace, until, paused, zoom, x, y, view, reset
    // and in pigment: tint, shade, relief, grain
    // accepted keys, lab: pace, paused, moisture, wind, bedding, gradient,
    // water, yaw, pitch, zoom, reset
    addEventListener('message', e => {
      if (e.source !== frame.contentWindow || e.origin !== origin) return;
      e.data.tafoni.state    // 'ready', 'done', 'lost', 'still' or 'unsupported'
      e.data.tafoni.version  // the release, for example '20261213-2'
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
`y` as the story would frame it. No GPU work is done. The still comes from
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

- Story state: one `rgba32float` texture, two copies (depth dug, moisture),
  plus two `rgba16float` textures: what never changes, worked out once when
  the rock is laid down (each hollow's floor, weak rock, scatter, distance in
  from the outline), and what the drawing reads between cells, rewritten
  with every step. Only core WebGPU features.
- Story grid: 448 x 598 cells over the 896 x 1195 photograph, 320 x 427 on a
  phone; the two look the same, because the fine detail is the photograph's.
  Each of the 1 500 steps is two half-steps, so that moisture keeps up with
  the digging. At the default pace of 60 steps a second it runs for about 25
  seconds; a struggling device may take up to twice that. An embedded story
  then stops drawing; a full-page one keeps redrawing about fifteen times a
  second, for the drifting clouds.
- Until 11 December the story took 7 000 smaller steps and about 75 seconds.
  Moisture settles much faster than rock is dug, so digging five times as
  much per step gives the same rock at each stage: depth and extent of the
  hollows agreed to within about 1% at a quarter, a half and the end.
- The story is drawn in one fragment pass: the surface's slope gives its
  facing, eight samples toward the sun give its shadow, four around give how
  much sky it sees.
- Lab state: `r32float` (rock stores 2 + moisture, air stores exposure) and
  `rgba8unorm` (integrity; moisture in rock; film in rock or exposure in air;
  hardness), two copies each, 16 bytes per voxel. One compute pass per step
  reads seven texels of state and one of rock.
- Lab grid: 128 x 128 x 64, or 192 wide when a short timing at start-up shows
  the GPU is at least about three times faster than the Intel integrated GPU
  used for development; phones always get the smaller one. The block follows
  the weathering face: when a layer near the front has emptied, or a hollow
  has grown deeper than 60% of the block, every voxel moves one layer forward
  and fresh saturated rock enters behind. That check reads two layers back
  from the GPU about five times a second; all other state stays there.
- The lab's view is a single ray-marched fragment pass over the filtered rock
  texture. Ambient light comes from the wind-exposure field itself (how
  freely air reaches a spot is also how much sky it sees); sun shadows are
  sampled toward the light.
- Random numbers come from whole-number arithmetic, not from the sine trick,
  which leaves stripes on some phone GPUs.
- A struggling device first draws fewer pixels, then weathers more slowly.
- `?test` exposes `window.tafoni` (advance, statistics, GPU cost) without the
  animation loop.

## Verification

Headless Chromium with WebGPU on an Intel gen-9 integrated GPU, shared with
other work at the time, so timings are rough:

- Story at 448 x 598: about 3.5 ms per step and about 5 ms per frame at
  647 x 1400; at 320 x 427, about 1.2 ms per step. The whole story ran from a
  fixed seed at 288, 448 and 896 cells wide, ending alike, and the result was
  compared by eye with the photograph. The drawn sky adds roughly a tenth to
  the cost of a frame.
- Lab at 128 wide: about 2 ms per step when the machine was quiet.
- Embedded in a page of another origin and of the same origin (Chromium):
  clear background, `until` held and released by message,
  pause by message, pause when scrolled out of view, the still shown with
  reduced motion and without WebGPU, and messages from a window other than
  the embedding page ignored. Learning the origin from the first message, as
  needed in Firefox, was not exercised.
- Story and lab pages at 390 x 844 with touch emulation, over Tailscale.
- The story in pigment, embedded cross-origin: the photographs not fetched,
  colours, relief, grain and `view` changed by message, malformed messages
  ignored, nothing shown without WebGPU, and the photographed story
  unchanged beside it.
- The story as bare relief, in a frame 8 pixels square with `opacity: 0` on
  a page of the same origin: the canvas uploaded as a WebGL texture and read
  back gave the same deepest, mean and extent of hollows as the numbers read
  straight off the GPU, at a quarter, a half and the end, and kept changing
  while the story ran.

An earlier, three-dimensional story was seen running on a phone by its
owner. Not verified: this version on any physical phone, frame rate, heat or
battery use there, Safari and Firefox.
Headless frame delivery on the development machine is throttled and says
nothing about real devices.
