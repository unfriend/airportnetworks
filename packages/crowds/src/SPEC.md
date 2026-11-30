# Protein crowds: the brief

The owner, 28 November 2026: "I would be interested in using instanced balls to represent proteins like we do in the
crowds scene in ppicell; let's create an example scene under Experiments that has some sliders, for example for the
number of balls/proteins and settings like shading etc. for balls that represent proteins; also how would we cull them
efficiently."

Decided with the owner:

1. **Two ways of drawing, with a switch**, the same balls: sphere impostors as `packages/ppicell/src/sets/crowd.js`
   draws them (one point a ball, a lit sphere with its true depth) and instanced low-poly spheres with a few levels of
   detail.
2. **Two contents, with a switch**: a made-up cloud (seeded: nothing random differs between devices) and the crowd's
   real packed proteins (`PPI_STRUCTS`' coarse balls: ubiquitin, calmodulin, actin, GAPDH, tubulin), packed as crowd.js
   packs them, in bigger cubes, the packing in slices. ppicell's sources are read at build time by path, never copied
   or changed.
3. **Culling, each a switch whose effect can be read**: cells out of view (both eyes in a headset; the camera's
   matrices read, never a `getWorld*` call in a draw hook); detail by distance (far balls cheaper, sub-pixel ones
   thinned with the survivors enlarged); front-to-back order of cells (and what `gl_FragDepth` does to early depth
   rejection: measured); hidden cells (a cheap conservative CPU test on the grid that never makes a visible hole).
   *As built* (`README.md`, "Hidden cells"): the test is a lower bound on the optical depth in front of each cell for a
   random crowd, its threshold set from the pixels drawn (on average at most 0.01 pixel a frame wrongly left empty, for
   a random crowd); for the packed proteins it counts molecules, not balls (each kind's shadow share), and is checked by
   rays (`test-cull.mjs`) and by pictures (`sweep.mjs`), not proved. Honestly counted, the packed crowd at its own size is
   never deep enough to hide a cell; the test leaves cells out only for the made-up cloud seen from outside and at the
   Larger size.
4. **Shading**: lit, flat, outline; a cheap ambient shading from the grid's local density at build time; shadows only
   if cheap (they are not: a shadow pass draws every ball again).
5. **A measured sweep** (`sweep.mjs`), written up in `README.md` under "What the sweep says", with a plain answer to
   "how would we cull them efficiently" and what a Quest would change (untested on a device).

6. **How hard the culling works** (the owner, 29 November 2026, from a Quest 3: "Can you give me level of detail settings
   here so that I can make it more aggressive? I think we can go way more aggressive with the levels of detail here."
   and "also give me settings for culling and how aggressive the culling is"; agreed: a test scene, the settings stay on
   its Culling tab for everyone, harder steps may show holes and popping, the defaults look as before): stepped rows for
   how soon detail falls off, the smallest ball drawn, how sure the hidden-cell test must be and a limit on draws a
   frame (`README.md`, "How hard the culling works").

7. **A million balls in a headset** (the owner, 29 November 2026, from the Quest 3 bench: a million balls at 50 and 60
   frames a second, 1,472 draw calls and 11 ms of script from the fixed view, 2 million points from near; agreed: the
   Culling tab's settings stay for everyone, bold settings may show holes or popping, the defaults may not; the defaults
   should hold 120 Hz at every size if at all possible, and where a million cannot, degrade by themselves and say what is
   drawn). *As built* (`README.md`, "Why the join did nothing in a headset" and "Automatic detail"): the impostors draw
   each piece of the buffer in one call (`WEBGL_multi_draw`, a cell's enlargement from a texture), and *Detail falls
   off* starts at *Automatic*, a budget of points a frame (v241: and of covered pixels, the budgets swept on the device
   without a rebuild, `README.md`, "Automatic detail budgets fill"). `window.__crowds.stats()`'s points' sizes and cells'
   kinds (v247) are worked out always while the headset bench is on; elsewhere its first call arms that pass and gives 0
   and `cellKinds` null, the next ones the numbers (a copy).

Rules kept: the story rules of `AGENTS.md`; `collab.state()` holds the controls (outcomes), never the camera, Hold or the
read-out; its shape is the package's own `v` (no `FORMAT` change: `tools/packages/SPEC.md`, "Shared rooms").
