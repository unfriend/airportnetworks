# S4: the picnic, the blanket and its things

**Files.** `models/picnic-things.mjs` (the model file, `data/blanket.bin`), its parts `picnic-place.mjs` (where everything lies, the folds,
the dents), `picnic-cloth.mjs` (wool, light map, fringe, outline), `picnic-basket.mjs`, `picnic-bits.mjs` (shoes, book, apples);
`sets/blanket.js` (`D3_BLANKET`: two figures, their materials).

**Sources.** All forms, the tartan and the book's cover are our own, modelled from everyday things; sizes from the plan (03-body.md, 3.6):
the blanket 1.6 x 2.0 m with 60 mm of fringe, the basket about 38 x 28 x 19 cm, the shoes 28 cm. No scan, photograph or other model was used.
The tartan is no clan's.

**Illustrative.** Everything here: a picnic, not a measured scene.

## How it is made

- Authored in P (mm), turned at the very end into the body level's units about the focus, so the meshes are children of the set's group
  with no transform. `AT` in `picnic-place.mjs` says where each thing stands; the wool is let down under it, and each thing stands on
  the wool's own height there.
- The wool is a height field: a net of 5 mm pressed by what lies on it, long folds (`FOLDS`), a rim that lifts, one corner turned over on a
  round roll (292 mm along the diagonal), a hem, 224 tassels.
- **Two pictures.** `blanket.wool` (512, one repeat of the tartan, 256 mm, a twill of 104 yarns; it repeats 8 times over `aUv`) and
  `blanket.light` (512, over the whole flat cloth: red and blue the way it faces, x and z of the content; green the open sky; alpha the sun). The
  second keeps the folds and shadows the same on every level, so the levels change unseen. On the turned corner it holds the underside.
- `aKind` of the wool: x 0 upper, 1 underside, 3 fringe; y brightness; w how far the light picture holds (0 on rim, roll, fringe).
- The sun is baked (`F.D3_SUN`'s direction): right from Z 2.6 to -1.2, which is when the set shows.
- Far levels (wool under 60 px, things under 130) use the plain dry material: the park may draw ten programs, and this set would be the eleventh.

## The person

The dents, the contact shade and the shadow follow the person. `picnic-place.mjs` reads `person.body` out of `data/person.bin`; while that is the
stand-in, or if it does not lie where `PL.body` says, a figure of tubes from `PL.body`'s joints stands in its place. **When person.bin
changes, build again**: `node tools/forms/run.mjs packages/dive3/src/models/picnic-things.mjs` (15 s; `--check` says STALE until then). Look then at
the feet beside the shoes and the hand beside the book: the places were chosen against the tubes.

## The edge, for the park's grass

Anchor `blanket.edge` in `data/blanket.bin` (not `blanket`: person.bin has that name, and a name may be in one file only):
`outline` is a closed line of 120 points `[east, north, height over the grass]` in metres from the focus, without the fringe; `fringe` 0.06 m
goes on past the two short sides, `head` 315 degrees, `size` [2, 1.6]. The edge stands 11 to 53 mm over the grass. No blade may stand inside the line;
blades just outside may lean over it. Its corners, roughly (east, north):

`(1.47, -0.30)  (0.44, -1.21)  (0.13, -1.21)  (-1.04, 0.03)  (-0.02, 1.05)`; between the second and third runs the turned corner's roll.

## What the integrator wires

1. `sets/body.js`: add `'blanket'` to `files: ['person', 'organs']`. Until then the set draws nothing and says so in the console.
2. Drop the stand-ins for the blanket and its things (`person.blanket`, `person.things`, the wool map) from person.bin.
3. `tools/forms/run.mjs`: a line for `blanket` in `BUDGET` (0.55 MB now, 0.11 of it pictures).
4. The park reads `blanket.edge`; `uGround` in `sets/blanket.js` (three places) takes the park's own grass colour.
5. Build blanket.bin again after person.bin.

## What is missing

- `run.mjs --check` ends with 1: the kit's `facets` rule (at most 1 % of outline edges over half a pixel at the nearest size) is not kept, 44 % on the
  wool and 61 % on the things. 14,000 triangles over 224 tassels and a woven basket cannot keep it; seen from the seat the edges look round, close
  up the apples, the hoop and the toe caps show corners.
- The weave of the basket is one cane wide and stands on two dozen uprights; its inside is not modelled behind the lining.
- Nothing has been seen in a headset.
