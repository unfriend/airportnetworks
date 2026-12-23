# How to write a model file

The kit makes the models of a story before it runs: a model file says how each thing is built, `run.mjs` builds, checks and
packs them into `packages/<key>/data/<file>.bin`, and the story reads that with `FORMS` (`packages/dive3/src/sets/forms.js`).
No model is made in the browser. Three finished examples: `proofs/hand.mjs`, `proofs/mitochondrion.mjs`, `proofs/blanket.mjs`.

```js
export default {                                    // packages/dive3/src/models/<file>.mjs
  file: 'cell', unit: 2.2e-5, uses: [], sun: null,  // metres a model unit; more files the hash hangs on; F.D3_SUN outdoors
  models: { bean: {
    mat: { family: 'wet', grain: true },            // what D3.mat takes
    close: { px: 600, seat: 0.8, Z: -5 },           // widest on the screen, nearest to the seat (m), the mood it is seen in
    levels: [{ tris: 9000, px: 250 }, { tris: 900, px: 60 }, { tris: 200, px: 12 }],   // from how many px on; last: 12
    seen: ['two walls with a gap', 'folds that stop short'],   // what must be seen in it
    build(F) {                                      // F: everything in this folder, by name
      const m = F.loft({ rows: 40, sides: 32, at: (t, a) => [..] });
      F.paint(m, (p, n, i) => ({ col: F.lin('#4c8a78'), rough: 0.4, wet: 0.6, part: 0, grain: 5, strength: 0.4 }));
      F.light(m, { reach: 0.4, rays: 96, thick: 0.1 });
      return { mesh: m };
    },
  } },
};
```

**Run it.** `node tools/forms/run.mjs <model file> [--only bean]` builds what changed (a model is kept under a hash of its own
text, so an edit to one builds one; `--cache <dir>`), `--check` says whether the data file is today's (not after a change to the packer either:
run it again, nothing is built for that). Give a model under 90 s; one that crashes, throws or runs over `--limit` (300 s) is named with why, no data
file is written and the exit code is 1.
Its colour pictures are packed by a headless browser. **Look at it** without one: `node tools/forms/render.mjs <file.bin>
--only bean --clay --out <picture.jpg>` (six sides). The picture that counts is the story's own (`src/harness.html`, `--turn`).

**Which maker.** Round things with a direction (digits, stems, pipes, bottles): `loft`, `sweep`, `limb`, `lathe`, never a field.
Cloth, leaves, plates, walls: `sheet`, which has thickness and a rolled rim. Smooth shells with few faces: a cage by hand,
`subdivide`, `shrink` onto a field, `skin`. Only soft masses that flow into each other (a palm, a liver): a field, taken out by
`surface`. Parts meet by `sew` (ring to ring; `rims` finds the rings), `collar` (a fillet) or `joinNormals`; never by a field
that blends two things that are separate. `slice` cuts a finished solid and gives it a real lid.

**A mesh** is typed arrays: `pos nrm idx`, and `tan uv col rough ao sun thick kind move cut`. Colours are linear light
(`lin('#..')`). `kind` holds the part's number, wetness, grain (tile 0 to 7 plus 32 times its strength, 0 to 7) and movement:
let `paint` write it. `uv` must lie in 0..1. `pig` is yours (a maker's mark a vertex); it is not packed. **Scale**: model units are
yours, the box's longest side best near 1 to 10; every length you give (`reach`, `cell`, `thick`) is in them, nothing is assumed.
Above 1e-4 view units a 16-bit step `run` refuses the mesh: split it, or say `f32: true` (land; one with a cut too).

**Levels** are made for you, each from the finer one: its vertices stay where they were, so a level grows out of the one before.
A painted stripe or vein costs like a dent (`paint` in `decimate`), and what is still lost is averaged into the paint, so
nothing sparkles. `return { mesh, weight }`: `weight(p, n, i, m)` over 1 where a mistake would show (a face, a fingertip). A
level may bring its own `mesh`, or `keep(part, pig) => false` to leave hidden insides out.

**More to return**: `meshes: { name: mesh }`, `crowds: { name: F.crowd(items, { of: 'mesh', leave }) }` (an item: `p, s, q, tint,
ao`, and `win: [Z in, Z out]`; Z falls as the story goes), `maps: { name: F.image(w, h, fn) }`, `tile` (from `F.tile`), `anchors`.
`F.clusters(m, leaveOf)` stores a wide mesh so that what leaves the view first is drawn no more. Files read by a model:
`src: ['name']` in its entry, `F.src('name')` in `build`, the folder by `--src`.

**What `run` checks**: triangles a level; `gaps: 0.02` with `parts` and `names` (what should be separate is); `closed: true`; your own
`checks: [F.ends(..), F.unique(crowd)]`. `node tools/forms/test-forms.mjs [part ..]` tests the kit itself and the loader (a minute).

**What it only prints**: `facets`, how many of the outline's edges lie over half a pixel off the round form at the `close` size, and the
worst (`outline: [parts]` looks at those parts alone). No rich model keeps 1 % of that within the triangles a Quest 3 allows, so it never
fails a model: `facets: 40` in the entry says from what percent on `run` and `--check` warn (1 where nothing is said). Write
the figure you accept once you have looked at the outline; a warning later says that an edit made it coarser.

**What saves an evening.** Look from six sides in clay before you paint. A field needs a `cell` three times finer
than its smallest fold; most of the time a loft is the answer. Give `light` the parts that stand near (`bvh: F.bvh([..])`).
Bake a sun only for what stands under the park's still sun (`sun: F.D3_SUN`). Repeat nothing exactly: `noise3(seed)`, `rng(seed)`,
never `Math.random`. Real shapes and sizes where they are known, with the source in the file's first lines.

`math`, `loft`, `join`, `sheet`, `bake` and `maps` hold close ports of parts of Cloud Forest (Robin Witzner, MIT): the notice stays in
those files, and the licence is `packages/dive3/LICENSE-cloud-forest.txt`.
