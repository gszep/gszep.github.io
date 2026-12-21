# Peppermill

Serve this directory over HTTPS. Tap once to rattle the pepper and enable sound
and motion. Drag sideways to tip the mill, vertically to turn it, pinch or
scroll to inspect it, and double tap to return upright. Keyboard: arrows,
space, M for sound, R to reset the view.

The silhouette, interior clearances and flutes are estimated from upright
and inverted photos. The barrel narrows around the drive shaft and opens
into the hollow head. Grain contacts and refracted rays use the same inner
wall, including the curved shoulder and the roof under the knob.
`model.mjs` specifies the turned cross sections in millimetres. The GPU traces
the glass using Snell refraction, dielectric Fresnel weights, total internal
reflection and thickness-dependent attenuation. It caches the ray crossing the
air inside the reservoir, then intersects it with the moving grains. This is a
real-time approximation: one index of refraction (1.515), at most nine boundary
events, environment lighting for secondary reflections and an approximate
caustic on the table. It is not a measured optical or acoustic calibration.

`grains.frag` advances 480 peppercorns with soft contacts at a fixed 1/720 s step on WebGL 2.
Positions, velocities and rolling texture coordinates stay on the GPU. In 16
stereo bins, the GPU counts grains making new contacts and records peak
incoming speeds. Those counts turn isolated ticks into overlapping showers
of short, high-frequency seed sounds. Hard wall hits add a quieter ring.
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
The icons are crops of the rendered mill. The reference photos are not served.
