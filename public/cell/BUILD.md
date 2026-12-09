# Cell demo publication — 9 December 2026

Source: `alife-institute/webgpu_collab_stringed_entities`,
branch `feat/whole-cell-discovery`,
revision `87560c6836d3083b59b2c5302e6192416e5bcaa0`.
`build.json` records the source revision, defaults and bundle SHA-256s.

The default remains one hunter and one visible prey, without bystanders. Two
additional prey slots enter later or by touch. Teal shows simulated hunter actin
density, violet the rigid nucleus, amber the prey. Colours and fine grain are
diagnostic illustrations, not microscopy or additional simulated organelles.
The phone follow view is closer. Explore contains the legend explanation,
response readout, playback targets, achieved steps/s and completed-render FPS.

The existing physical network is coupled to an effective sensing-response model:
24-step directional/concentration memory, 180-step concentration adaptation, and
bounded modulation of hunter assembly and rear turnover. These are explicit
mechanistic hypotheses, not measured biological constants or molecular signalling.
`?response=instant` removes the response; `?response=memory` removes its assembly
coupling; `?response=coupled` is the default. The source retains executable
candidates and trajectories from a bounded three-candidate, two-seed comparison
inspired by AutoSim, not its full automated search.

All six 2,400-step candidate runs captured prey with no runtime errors, fatal
faults or retained contact residuals. Mean capture steps were 1920 (instant),
1692 (memory), 1710 (coupled). Memory alone was slightly earlier than coupling;
this does not identify a uniquely correct mechanism or prove biological realism.
See source `docs/WHOLE-CELL-DISCOVERY.md` for metrics and limitations.

Playback targets 240 steps/s, subject to device capacity. Up to eight unchanged
numerical steps are batched per render. Numerical time remains uncalibrated.
Mobile backing resolution and halo sampling cost are reduced without changing
actin count, mechanics resolution or solver iterations. Targets of 60/120/240/480
steps/s are available in Explore; actual throughput is shown separately.

Digestion switches off prey filament assembly and increases bond breaking;
the network disassembles in the model. Subsequent area shrinkage, transfer to
the hunter and membrane recycling remain imposed rules, not lysosomal chemistry.
Other imposed closures, including rigid nuclei and geometric scission, remain
described in Explore and source `docs/PHAGOCYTOSIS.md`.

WebGPU must be available. Unsupported browsers show a clear notice; there is no
server-side simulation fallback. Browser/GPU tests use a phone-sized desktop
Chrome/Metal viewport, not a physical phone.

## Publication process

Build source, copy every `dist/*.bundle.js`, `colony.html` as `index.html`, and
`single.html`. Preserve `migration/` and all unrelated site assets. Do not edit
generated simulation code here. Stage and check first; promote only this cell
asset change to a branch based on current production, not all staging content.
Source feature branches remain separate from publication.

Earlier layouts remain explicit choices: `?prey=0` for ten cells,
`?layout=pairs&prey=8&predators=6` for six cups, `?resting=9` for bystanders.
`single.html` retains the higher-detail single-cell demo.
