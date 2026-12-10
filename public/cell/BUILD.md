# Live cell model

Source `8e704061d7878d8ce246bc039ccec2efa92c3f91`, build `7faa558e951e9ea44180`.

Actual GPU simulation, not recorded playback. The three tabs, top icon controls,
fixed composite optics and touch interactions retain UI source `2b9fdd2`.
Target/explore use the coupled geometry transaction by default. Tissue retains
its existing mechanics.

The core model at `b735dff` completed one bounded sequence: capture3792,
digestion/recycling4950, checks through5000. The UI integration is a different
build; it is checked separately for startup, rendering, controls and placement.
This is not a deterministic-replay, universal-capture or biological-validation claim.

The existing digestion closure transfers94% of target area, hides6% residue,
and recycles membrane; it does not resolve lysosomal chemistry.
Physical-phone performance is unmeasured. See `build.json` for exact hashes.
