# Clean microscope observations — 10 December 2026

Source: `alife-institute/webgpu_collab_stringed_entities`, branch
`feat/clean-microscopy-views`. `build.json` records the exact source revision,
bundle hashes and reference-footage hashes.

## Image, not annotations

The image contains no sensor badges, text, legend, readouts, arrows, goal markers
or touch pulses. All instrument controls and channel descriptions are outside
the image. The expandable panel resizes the viewport instead of covering it.
Still-image capture exports only the image.

The default is a fluorescence-style composite: membrane geometry cyan, F-actin
occupancy green, regulated cortical motor activation magenta. Each is also
available as a grayscale channel, alongside the actual two chemical fields.
Both cell types contribute the same quantities, not arbitrary species stains.
Tip geometry is seen through actin/membrane fields, not an artificial point tag.
Decorative granules are absent.

Other views: DIC-inspired directional structural-path contrast, brightfield
transmission proxy and darkfield edge/scatter proxy. Exposure and DIC shear
direction are external controls. Direct links accept `?optics=dic`,
`?optics=brightfield`, `?optics=darkfield`, or `?channel=1` through `5`.

These are simplified observation transfer functions, not fluorescent tags,
protein-concentration measurements, calibrated PSFs, coherent optical models,
3-D reconstructions or light-field acquisitions. Motor activation is not myosin
protein abundance. The generic coarse-cell model is not a validated dendritic
cell. Sensory/cortical mechanics, numerical timestep and solver resolution were
not changed by this observation-layer update.

## Reference microscopy

`reference-footage/` contains attributed CC BY 4.0 H.264 versions of Chabaud
et al. (2015), supplementary movies 1 and 4, plus posters and a mobile viewer
with external playback-rate controls. Author/source/license/conversion details
are on that page. Original acquisition intervals differ from playback time.
Renkawitz et al. (2019) footage is linked at its publisher, not rehosted.
The reference page is reached from the external instrument panel.

## Verification and publication

Phone-width checks cover all nine mode/channel combinations, no UI overlap or
overflow, unchanged physical state when switching observations, grayscale and
zero-exposure behaviour, DIC shear reversal and a zero motor channel with the
regulated actuator off. Reference clips decode and actually advance at their
selected playback rate. Type/build, nineteen unit tests and retained GPU sensing/
resource fixtures pass. Details: source `docs/OBSERVATION-VIEWS.md`.

Headless desktop throughput was essentially unchanged: 19.51 → 19.54 fixed
steps/s and about 5 render submissions/s. This does not establish physical-phone
FPS or optical/biological validity.

Build source; copy all `dist/*.bundle.js`, `colony.html` as `index.html`,
`single.html`, and the entire `dist/reference-footage/` folder. Preserve
`migration/` and unrelated site assets. Stage and verify before promoting only
these cell assets on current production. Never hand-edit generated bundles.
