# Peppermill

Serve this directory over HTTPS. Tap **Grind** for one twist or hold it to
keep turning. The mill lifts to show the grounds on the table. Pinch or
scroll over the pile for a closer look. Double-tap the mill to clear the
table, refill and reset the view.

Tap the glass to shake and enable motion. Drag sideways to tip the mill or
drag the head vertically to turn it. Swipe up from the foot to see underneath,
then down to return. `?view=base` opens the underside directly. Keyboard:
G to grind, arrows to turn, space to shake, B for the bottom, M for sound,
R to reset.

The silhouette, interior clearances and flutes are estimated from upright,
inverted and underside photos. The barrel narrows around the drive shaft and opens
into the hollow head. Grain contacts and refracted rays use the same inner
wall, including the curved shoulder and the roof under the knob.
`grinder.glsl` traces the recessed white bridge, its two curved openings and
the toothed burr inside the stepped glass foot. `imprint.svg` is the ink
mask for the bridge. The fluted head and burr turn together against the
stationary bridge.

Each stroke makes three cuts. At each cut `feed.frag` picks one peppercorn
at the intake, favouring the cutting circle. If the burr is empty, the head
still turns but nothing drops. Otherwise the solver removes that grain and
`chips.frag` releases 96 pieces through the two slots. Flakes tumble, bounce
and skid in table coordinates. `bed.vert` accumulates a height field of settled
fragments so the next ones can pile up or slide down a slope. `grounds.vert`
and `grounds.frag` draw the shadows, dark husks and pale cut faces. The
fracture pattern and the sound of the burr are procedural approximations.

`model.mjs` specifies the turned cross sections in millimetres. The GPU traces
the glass using Snell refraction, dielectric Fresnel weights, total internal
reflection and thickness-dependent attenuation. It caches the ray crossing the
air inside the reservoir, then intersects it with the moving grains. This is a
real-time approximation: one index of refraction (1.515), at most nine boundary
events, environment lighting for secondary reflections and an approximate
caustic on the table.

`grains.frag` advances 480 peppercorns with soft contacts at a fixed 1/720 s step on WebGL 2.
Positions, velocities and rolling texture coordinates stay on the GPU. In 16
stereo bins, the GPU counts grains making new contacts and records peak
incoming speeds. The same impact buffer carries cracks at the burr and softer
ticks as pieces settle on the wood. Contact counts turn isolated ticks into overlapping showers
of short, high-frequency seed sounds. Hard wall hits add a quieter ring.
The synthesis follows the three pours in the reference recording: a broad
peak near 7.2 kHz, isolated ticks that drop roughly 15 dB in 2 ms and closely
spaced attacks during a pour. The sound bank is generated at the device's
sample rate. No part of the recording is played back.
The mill sleeps after settling and wakes on input. Motion axes follow
the [device coordinate frame](https://www.w3.org/TR/orientation-event/).

## Assets

- [Warm Restaurant Night](https://polyhaven.com/a/warm_restaurant_night)
  by Greg Zaal and Jarod Guest. The reflection map stores the 1K HDR panorama
  with channels encoded as `18 * log2(1 + 32 * radiance)` in bytes.
- [Dark Wood](https://polyhaven.com/a/dark_wood) by Dimitrios Savva, Rico
  Cilliers and Dario Barresi. The table uses the 1K diffuse map.

Both are [CC0 assets from Poly Haven](https://polyhaven.com/license), converted
to WebP. The pepper skin is a procedural, tileable height and slope texture.
The icons are crops of the rendered mill. The reference photos and recording
are not served.
