# Sensory filopodia and contractile cortex — 9 December 2026

Source: `alife-institute/webgpu_collab_stringed_entities`,
branch `feat/sensory-filopodia-cortex`. Exact source revision, defaults and all
JavaScript SHA-256s are in `build.json`.

## What the default does

One hunter and one visible prey remain, without bystanders. The hunter's two
finite-pool actin bundles grow and retract as **chemical sensors only**. Their
actual world-space ends sample the existing molecular field; a coarse exposed-cap
offset clears the field's excluded cell interior. Integrated local differences
drive left/right polarity and assembly. There is no target-aimed reach, tip
tether or prey adhesion along their shafts, even if `reach=1` is requested.
Steric contact and forces on the hunter's own membrane remain.

Gold marks actual sensor endpoints; coral marks regulated cortical activity.
Teal actin density, violet nucleus and amber prey retain their meanings.
Fine grain remains an illustration, not additional organelles.

The hunter's existing myosin slots now recruit cortical actin and respond to
local actin density and membrane extension. The existing equal/opposite motor
forces and actin–membrane attachments are reused, not supplemented with a
second ring-contraction force. New sensing, response and cortical state remain
GPU-resident. The pre-existing small CPU molecular-field solver is retained and
documented, not misrepresented as GPU code.

Explore offers tip/base/off sensing and cortex-off controls.
`?sensors=legacy` retains the previous membrane-sensing model.
`?feedback=0` removes strain-dependent cortical recruitment;
`?filopodia=0` disables bundle generation.

## Evidence and limits

Ten GPU causal cases passed: uniform fields, left/right and rotated cues,
base-site/sensing-off/cortex-off/feedback-off controls, finite-pool growth and
retraction, and a natural-field run. Concentrations match the analytic test
fields at actual reported sample points. An initially discovered regrowth
filter-age bias was fixed and its failed receipt retained.

The contact-kernel fixture had zero sensory-sleeve attraction while preserving
repulsion. Cortical motor force sums were zero; cortex-off removed those forces.
The 3,600-step natural release completed with no runtime errors, fatal faults or
retained residuals, but did not capture prey during that window. Capture speed
is not the correctness objective. One direct natural-field diagnostic in the
causal suite recorded a transient crossing bond; later samples were zero.

The final 390×844/DPR-2 desktop-headless comparison measured 16.34 → 19.32
fixed steps/s, while rendering stayed around 5 FPS. Improved scheduling uses
completed-render cadence, unnecessary cup readbacks are skipped, and motor
recruitment avoids repeated spatial scans. Numerical step and solver iteration
counts are unchanged. These are not physical-phone performance guarantees.

This is a chosen coarse 2D model, not validated filopodial signalling, a
molecular cortex or a calibrated biological whole cell. The primary-source
rationale, full results, exemptions and CPU/GPU boundary are in source
`docs/SENSORY-CORTEX.md`. Existing geometric capture and imposed digestion
bookkeeping remain separate mechanisms.

## Publication

Build the source; copy all `dist/*.bundle.js`, `colony.html` as `index.html`,
and `single.html`. Preserve `migration/` and unrelated site assets. Stage and
check, then promote only cell assets on current production. Never modify
generated simulation code here. WebGPU is required; unsupported devices get
an explicit notice, not a server-side fallback.
