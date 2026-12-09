# Draw lab: the brief

The owner, 6 December 2026, approving the plan (`docs/plan-2026-12-06.md`, step 4, slice P1-2; "for the rest i say just
go"): a hidden test story with "balls, molecules, labels, meshes, lines, picture points up to 30,000 and plain points up
to 100,000, in count ladders" ("30000 are enough for now", "can be more points in some cases up to 100k"), measured in
one headset job of 15 to 20 minutes. Its numbers become the defaults of the shared drawing parts (step 10) and the
guide's drawing rules (step 5, `DRAWING.md`).

What the brief asked for, and where it is:

1. **A built story, hidden** (`list: "hidden"`: opened by `#drawlab`, `HOST.go('drawlab')` or the bench; on the Stories
   screen in developer mode), a story part of a few seconds with no narration, and an explore mode whose shared state
   picks one scene and one rung (`collab.state()`: `{ v, tab, scene, ctl: { <scene>: { n, <way>... } } }`, plain JSON;
   `apply(state())` gives the same state back). `src/engine/e4_explore.js`.
2. **One scene per kind of drawing, each with a ladder of counts** (and sizes where size is what costs), every one in
   front of the bench's fixed view and suited to its near and inside views; the numbers on its panel computed from its own
   geometry, never written in (`src/sets/`, `src/README.md`):
   - balls, instanced spheres up to 100,000 and beyond (to 400,000), and impostors beside them;
   - molecules at three distances: far as 6 to 24 balls each (ppicell's coarse balls), middle as low-detail surfaces,
     near as full surfaces (ppicell's `.mol` models, read only); thousands far, tens near;
   - labels: a sprite each (10, 20, 50, 100, 200) against one batched draw of the same labels;
   - meshes: N separate against one merged and one instanced draw (10, 25, 50, 100, 200);
   - lines: 1-pixel `LineSegments` against ribbons facing the eye, 1,000 to 60,000, added up and opaque, and near the head;
   - plain points: glow and discs up to 100,000;
   - picture points up to 30,000: opaque, written to depth, no `discard`, the size limit read from the chip; from a KTX2
     ETC1S page of 4,096 x 2,048 (8,192 thumbnails of 32 px), up to 4 pages; the same uncompressed beside it. One page
     committed, under 2.5 MB, made by a seeded generator in `src/` (`page.mjs`, byte for byte with `--check`); the further
     pages are more GPU textures made from the same bytes. No transcoder, or no ETC, ASTC or BC1 on the chip: the scene
     says so and draws discs.
3. **The bench's plan**, `bench/plans/drawlab.json`: 15 to 20 minutes, three jobs since 7 December 2026 (a scene group after each `open`, at most 200 steps a job: src/README.md), only the bench's existing steps
   (`bench.js` untouched), each rung set (`ctl`), settled and measured for a few seconds, at most 20 pictures (one a scene
   at its middle rung), the near view for lines and picture points. `bench.mjs run bench/plans/drawlab.json --dry` takes it.
4. **Rules**: a package only (this folder, `packages/index.json` by the scan, the plan, the named docs); no shell file, no
   other package, no `tools/engine/` part (what the story needs beyond the parts is in its own `src/sets/lab.js`); the
   headset rules (frame time, no `getWorld*` on a draw hook's camera, `HOST.makeRenderer` only, `dispose()` clears its
   timers, load steps short, no garbage a frame).

Step 10 (slice P1-6, 7 December 2026: `docs/plan-2026-12-06.md`, step 10; the parts' own spec `tools/engine/SPEC.md`,
"The drawing parts") changed rule 4 for this package: drawlab is the first story to take the shared drawing parts.

5. **Drawn through the parts** (`src/README.md`, "Drawn through the shared parts (step 10)"): the balls through `BALLD`,
   the three molecule scenes through `MOLC` (its coarse balls ppicell's own, `PPI_STRUCTS`), the labels' one
   draw through `LABELD`; the seeded numbers, shuffle and colours through `MATHS`, the load slices through `SLICE`. Its
   own drawing kept beside them behind the bench switch `drawlab.parts` (`HOST.bench.ab`, 1 the parts by default), and
   an A/B plan of about 12 minutes, `bench/plans/drawlab-ab.json` (written by `src/plan.mjs`, run by hand only), which
   also measures the far scene's mixed crowd (`MOLC`'s own levels, budgets and fade, the parts alone) and the labels on
   small pages. No other story moves onto the parts in this step. `story.json` `needs` 307: the shell whose `engine.js` holds the parts.

Plan row HB (9 December 2026; `src/README.md`, "Hidden balls"): a tenth scene, so the owner can judge the hidden-ball cuts
`tools/engine/hidden.mjs` counted, inside a Quest 3, and send the choice back.

6. **Hidden balls** (`src/sets/hidden.js`, its choices `LAB.HB` in `src/sets/lab.js`): Protein crowds' 100,000 and
   million beds and Back into the cell's cube, built as `tools/engine/hidden.html` builds them, one at a time, a slice at
   a time; the cuts before, a, b1, b2 and c switched live, and a+b1 (a and b1 at once, added after q3x's run; `LAB.HB.BITS`)
   (c on the graphics card alone, both eyes, nothing read back;
   its pyramid read at `tools/engine/hidden.html`'s level, at most 3 x 3 texels); blink; three sizes (outside, at the
   edge, inside); the last second's frames, the card's time where it has a timer and the balls drawn (read back without
   waiting, at most once a second; with blink on, the cut's); *Measure every cut here* (a table, a log line a row, never in
   the shared state); a verdict a cut and *Send my choice*, by the brief's fallback: the verdicts and the pick in this
   scene's part of the shared state (`COLLAB_V` 2, 3 with a+b1's `v_ab1`; in a room one person's verdict overwrites another's; `FORMAT` a
   shell file: networks-76 at v358 for 2, the next shell release's bump for 3), the table and the choice as lines of the log a note carries and events of
   the run log (`HOST.notes.runEvent`, while one records), the panel saying *hold B or Y and say your choice* (`notes.js`
   unchanged). Its bench plan `bench/plans/hidden.json` (each crowd, cut and size; about 9 minutes with a+b1; the million's 45 s
   build wait to be checked on the first run). A package change only; no shell file.
