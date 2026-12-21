# Shallow Stream

A full-screen study for `/stream/`. Touch to start the sound. Hold one or
more fingers in the current, then lift or drag. Double-tap to mute or unmute.
With a keyboard, hold Space and steer with the arrows; M toggles sound.

## Water

The reference was a photograph of clear water, rust-coloured stones and
broken tree reflections. The riverbed here is a separate relief scan.
`scripts/stream-bed.py` assigns minerals to individual stones and bakes the
static diffuse lighting. The height field, rather than stone colour, sets
the depth available to the current.

WebGL 2 runs two passes per tick on a staggered grid. `current.frag` advects
face velocities, applies the free-surface pressure gradient, slope and bottom
drag, and closes the faces under each finger. `level.frag` shares volume
fluxes between neighbours, with the upstream surface elevation and a narrower
cross-section over high stones. Open edges absorb waves beyond the camera.
A finite step budget slows time under heavy load. The shallow-water model
is illustrative: cells have a minimum film, speeds and heights are bounded,
and the shot doesn't model overturning waves or full 3D turbulence.

`surface.frag` adds the meniscus, small transported ripples and a sheet over
the highest stones. `light.frag` refracts the view into the detailed bed,
estimates sunlight focusing from neighbouring rays and mixes in the reflected
canopy with dielectric Fresnel weights. Small air pockets ride the computed
velocity field.

## Sound

No recording. Eight listening patches reduce speed, bed drag and roughness to
32 bytes on the GPU. Asynchronous readback drives `brook.mjs`, which mixes
filtered noise with a stereo bank of short, size-dependent bubble resonances.
Touch adds a transient at the finger's pan position. This is a perceptual
model, not a pressure recording or a 3D acoustic solve.

## Sources

- [Ganges River Pebbles](https://polyhaven.com/a/ganges_river_pebbles)
  by Amal Kumar, diffuse, normal, ambient occlusion and displacement maps.
- [Monbachtal Riverbank](https://polyhaven.com/a/monbachtal_riverbank)
  by Andreas Mischok, encoded as a logarithmic radiance map.
  Both assets are [CC0](https://polyhaven.com/license).
- Related approaches: [Chentanez and Müller, height-field water (2010)](https://matthias-research.github.io/pages/publications/publications.html)
  and [Zheng and James, Harmonic Fluids (2009)](https://www.cs.cornell.edu/projects/HarmonicFluids/).
