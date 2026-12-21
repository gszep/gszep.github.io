# Derpy Derby

Tap one of the four drawings, then tap as the red-striped hurdles approach.
A clear gives a short burst of speed. A miss knocks down the pole and costs
ground. The crown goes to the first horse across the line. Tap the result
to return to the galloping lineup. Keyboard: 1–4, Space, M, Escape.

The horses come from four photographs of drawings on small paper notes.
`scripts/derby-cels.py` separates graphite from paper, masks the individual
bodies and tails, and draws new legs and saddlecloths. Each sheet has eight
gallop exposures, three jump poses and a stumble. The original photographs
aren't needed at runtime.

The player holds each exposure instead of interpolating it. The 15 fps
picture rate is independent of the race clock. `race.mjs` resolves the
four runners, hurdle contacts and finish order in course time, so rotating
the phone doesn't move a hurdle or change a jump. The hoof sounds follow
the same stride indices as the drawings.

`meadow.mjs` draws scrolling plates with the seeded brush in `pencil.mjs`.
`paper.mjs` uses WebGL 2 to add fixed paper fibres and a changing registration
error, with the underlying Canvas drawing available on its own. Both adapt
ideas from [Brutalism and Pencil Shaders](https://gszep.com/en/blog/brutalism-and-pencil-shaders/).
Only the game assets are cached, under the scope of `/horses/`.
