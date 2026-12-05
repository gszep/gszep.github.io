# Article assembly

The binary draw lists are baked from the APS builder's seated hardware and final prompt poses (APS commit `e02ea22dbd0e72dac322f2efb8bab8a1eb77b9c2`). Only the three removable covers move independently in the article: the electrical harness, its plugs and the motors remain together. Source colours come from the guide. Geometry is prepared offline; article readers do not run the guide or a physics solver.

From the blog checkout, with Node 24 and a Python environment containing numpy, scipy and fast-simplification:

```sh
node --max-old-space-size=7168 scripts/sesame/capture.mjs /path/to/aps/docs/ii/sesame-build /path/to/scratch
python scripts/sesame/mesh.py /path/to/scratch
```

Stage 0 contains shared hardware. Stages 1 and 2 contain only additional draw batches. Each batch has a stage visibility mask, a removable-cover group, quantised positions/normals, guide RGB, indices and a hull used for fitting the complete assembly during rotation.
