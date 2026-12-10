# Draw lab (a story package)

A test bench, not a story (on the Experiments set since 10 December 2026 as *Draw lab: hidden balls*, kick *For you to
judge*, its explore mode opening on the scene Hidden balls after the 8 s title; hidden before, and still opened by its address
`#drawlab` and by the headset bench): one scene for each kind of drawing the stories do, each with a ladder of counts
and the ways it can be drawn, and what each rung draws (draws, triangles, points, bytes) computed from its own geometry.
It answers "what does each kind of drawing cost a headset, and from what count on?", for the shared drawing parts and
`DRAWING.md` that come after it (`docs/plan-2026-12-06.md`, steps 5 and 10).

- Scenes: balls; molecules far, middle and near; labels; meshes; lines; points; picture points; hidden balls, the cuts for
  the owner to judge (plan row HB) (`src/README.md`).
- Made by: the app's authors.
- Data: none of its own. The molecules are the Back into the cell story's (`packages/ppicell/`: `src/sets/structs.js`,
  `balls.js` and `crowd.js` read at build time; the five crowd models, `models/*.mol`, fetched from that package as it runs;
  all from the Protein Data Bank, whose data are CC0, credited in the panel). The network and every layout are seeded random
  draws; the picture page, `data/page.ktx2`, is drawn from a seed by `src/page.mjs` (made-up thumbnails, numbered).
  Nothing to ask permission for.
- Narration: none.
- Measured by the bench's plan `bench/plans/drawlab.json` (`node tools/bench/bench.mjs run bench/plans/drawlab.json`).
- Sources, the scenes and their ladders, what the bench cannot show: `src/README.md`; the brief: `src/SPEC.md`.
