# Cell demo publication — 7 December 2026

Source: `alife-institute/webgpu_collab_stringed_entities`, branch
`feat/nucleus-links`, revision `2ee25adeb6fbe9111c662b8be3c997f8ad7f5618`.
`build.json` records the source revision, default counts and bundle SHA-256s.

`/cell/` publishes `colony.html`. It starts with **one hunter, one visible prey,
and no static bystanders**. Two further prey slots are initially hidden, for
later entry. The hunter follows the prey's scent, wraps it and digests it.
A tap releases another prey. `Whole dish` and `Follow` switch the view; a
phone-sized window opens on `Follow`.

The muted transmitted-light colours are microscope-inspired, not an optical
simulation or microscopy data. Scent remains simulated but its illustrative
pink/blue overlay is now off by default. Turn it on under Explore.

Digestion switches off prey filament assembly and increases bond breaking;
the network really disassembles within this model. Subsequent membrane/area
shrinkage, transfer to the hunter and membrane recycling are imposed rules,
not lysosomal chemistry. A 6% residual prey area is hidden at completion.
Sensing, polarity-setting, geometric scission, rigid nuclei, area constraints
and the other model limitations are described under Explore and in the source
`docs/PHAGOCYTOSIS.md`. Time and forces are not biologically calibrated.

Removing nine resting cells removes their simulation/rendering work; it does
not increase the physical timestep. Adaptive pacing still targets 120 steps/s
with at most two steps/frame. Actual speed depends on the device. A bounded
phone-sized Chrome/Metal check advanced 3600 steps with capture at step 1848
and completed digestion at 3000, with no errors, faults or residuals.
Types, build, eight occupancy tests and seven scent tests passed.
This is not validation on a physical phone or a guarantee for every seed.

WebGPU must be available on the visiting browser/device. Unsupported devices
get an explicit notice; there is no server-side simulation fallback.

Earlier modes are deliberately available only by selection:
`?prey=0` opens the ten-cell touch demonstration;
`?layout=pairs&prey=8&predators=6` opens six cups;
`?resting=9` restores the old bystanders.
`single.html` retains the higher-detail single-cell demo.

To publish: build the source, copy every `dist/*.bundle.js`, `colony.html` as
`index.html`, and `single.html`; preserve `migration/`. Do not edit generated
simulation code here. Source PRs #47–#50 and the separate blog publication
remain separate decisions; this deployment does not merge that source stack.
