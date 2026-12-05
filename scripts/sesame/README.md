# Article assembly

The display geometry, articulated motion, OLED artwork and prompt timing are baked from the APS builder (APS commit `e02ea22dbd0e72dac322f2efb8bab8a1eb77b9c2`). The original MuJoCo showcase worker runs once **offline** with a deterministic dance-first seed. Reader interaction uses a transparent WebGL player, not a simulation worker or embedded guide.

Run from the blog checkout with Node 24 and Python with numpy, scipy and fast-simplification:

```sh
node --max-old-space-size=7168 scripts/sesame/capture.mjs /path/to/aps/docs/ii/sesame-build /path/to/scratch
python scripts/sesame/mesh.py /path/to/scratch
```

The exporter samples the base build, rise/dance/sit, two-eye variant and six-leg variant, then deduplicates motion tracks. Batches retain mesh colour, skin weights, stretch, OLED visibility and prompt highlights. Each chapter fetches its additional geometry before its cue. The player replays the same tracks backwards on the return loop.
