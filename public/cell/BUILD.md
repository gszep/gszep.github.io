# Cell demo publication

Source: `alife-institute/webgpu_collab_stringed_entities`, branch
`feat/nucleus-links`, commit `69922a4` (staging only; production still serves
`89c1fa0`).

`/cell/` publishes the source build's `colony.html`. It now opens on a chase by
smell. One large cell (the hunter) finds one small cell (the prey) by its scent
among nine resting cells. The prey rests until the hunter's scent is strong,
then runs between the resting cells; the hunter follows, wraps it and digests
it, and another prey enters. A touch releases another prey. `Whole dish` and
`Follow` switch the view; on a phone the page opens on `Follow`.

Two earlier pages remain. `/cell/?layout=pairs&prey=8&predators=6` is the page
with six cups at once. `/cell/?prey=0` is the page with ten cells that follow a
touch. `single.html` retains the higher-detail single-cell demo and its
diagnostics.

Simulated for every cell: membrane, actin network and the forces between them.
In the chase also the two scents, which are released at membranes, spread
around the cells and fade, and what each cell reads of them around its own
membrane. Nobody is told where anybody is.

New on this build: the nucleus of a large cell is tied to its actin network by
links that shorten, as motor links do, and a membrane of the cell that presses
on the nucleus shares the overlap with it instead of being held off a body that
does not move. Before, the nucleus lay against the trailing membrane and was
pushed along. Nothing says where it should sit: in a crawling cell it now rides
a quarter of the way from the rear (0.25 of the cell's length, against 0.13),
with about 10 units of cell behind it. How many links there are and how hard
they pull are our numbers, not measurements; `?links=0` shows the cells of
before.

Imposed, and labelled on the page and in the source: how a cell turns its front
once it has read a side; the prey's two gaits and its stop once a third of it
is wrapped; that a running prey turns along what it leans on; resting cells
without a network that keep round and give way when pushed; the rigid nucleus;
extra membrane for a cell that holds a prey; the joining of the two lips of a
cup; the breakdown that follows, with the remains kept a round droplet inside
their phagosome; a wall that stops the hunter later than the other cells, so
that a cup can close on a prey at the wall; and the correction that stops
membranes of two cells from staying crossed. Everything is 2D mechanics with
uncalibrated time, not microscopy.

Source notes, checks and evidence: `docs/PHAGOCYTOSIS.md`,
`docs/PHAGOCYTOSIS-SOURCES.md`, `docs/COLONY.md`, `evidence/nucleus-links/` and
`evidence/chase/` in the source repository. The build is that of commit
`71bc204`; the commit after it changed notes and evidence. Checked on it: the
page as it opens for 4000 steps in three seeds and for 3600 steps in a
phone-sized window in seven (every cup closes; no runtime errors, faults or
residuals; up to 20 membrane vertices of one cell inside another at a sampled
round while a cup closes), the six-cup page for 2000 steps in four seeds, the
ten-cell page for 2000 steps, the single-cell page, and a live phone-sized run.
The 20,000-step run was made before the links (`3080f3e`) and has not been
repeated. The live rate at phone size was 21 to 23 steps per second on an Intel
UHD 630, as before, and the first capture takes 2000 to 2900 steps; performance
varies by device. No Tailscale connection or server-side simulation is
required.

To update, build the source repository and copy **all** `dist/*.bundle.js`
files (including worker dependencies), `colony.html` as `index.html`, and
`single.html` unchanged. Delete hashed bundles that the new build no longer
emits. Keep the linked `migration/` reference page. The public
defaults live in source; no publication-only bootstrap is needed. Do not edit
generated simulation code in this repository.
