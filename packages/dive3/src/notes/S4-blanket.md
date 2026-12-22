# S4: the picnic, the blanket and its things

**Files.** `models/picnic-things.mjs` (the model file, `data/blanket.bin`), its parts `picnic-place.mjs` (where everything lies, the folds,
the dents), `picnic-cloth.mjs` (wool, light map, fringe, outline), `picnic-basket.mjs`, `picnic-bits.mjs` (shoes, book, apples);
`sets/blanket.js` (`D3_BLANKET`: two figures, their materials).

**Sources.** All forms, the tartan and the book's cover are our own, modelled from everyday things; sizes from the plan (03-body.md, 3.6):
the blanket 1.6 x 2.0 m with 60 mm of fringe, the basket about 38 x 28 x 20 cm, 44 cm to the top of its hoop, the shoes 28 cm. No scan, photograph or other model was used.
The tartan is no clan's.

**Illustrative.** Everything here: a picnic, not a measured scene.

## How it is made

- Authored in P (mm), turned at the very end into the body level's units about the focus, so the meshes are children of the set's group
  with no transform. `AT` in `picnic-place.mjs` says where each thing stands; the wool is let down under it, and each thing stands on
  the wool's own height there.
- The wool is a height field: a net of 5 mm pressed by what lies on it, long folds (`FOLDS`), a rim that lifts, one corner turned over on a
  round roll (292 mm along the diagonal), a bound hem, 240 tassels: a knot, a twisted strand, a tip frayed in three.
- **Two pictures.** `blanket.wool` (512, one repeat of the tartan, 256 mm, a twill of 104 yarns; it repeats 8 times over `aUv`) and
  `blanket.light` (512, over the whole flat cloth: red and blue the way it faces, x and z of the content; green the open sky; alpha the sun). The
  second keeps the folds and shadows the same on every level, so the levels change unseen. On the turned corner it holds the underside.
- **The turned corner** must never look like a hole: a fold at 45 degrees maps this tartan onto itself, and its lines ran on into
  those beside it. So the reverse reads the tartan 148 mm further on (`TURNED` in `picnic-cloth.mjs`, 0.578125 in `sets/blanket.js`: change both),
  is paler and more orange, its free edges stand 17 mm up, and the wool close beside them is shaded (`shade`).
- **The basket** is turned (`AT.basket.turn` -128) so that the seat and the page both see its hoop open, the lifted lid's woven inner face and the
  sunlit long side. Rods on the sides the seat never sees (`BACK`) are one flat band each; from every side it still reads as wicker. The lining is a gingham
  of 22 mm checks, each a field with corners of its own, so its edges are sharp without a picture.
- **The things' levels are made one by one** and return `morph: false`. The kit's default would grow each out of the next and tears rods, pictures
  and laces between Z 0.5 and 0.35. The middle level paints the weave as light and dark fields, one an upright, so the change is small (0.0007).
- After the light is baked every kind of thing has a floor to its shade (`floor` in `picnic-things.mjs`): pages 0.85, canes 0.34, cloth 0.5.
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
goes on past the two short sides, `head` 315 degrees, `size` [2, 1.6]. The edge stands 11 to 61 mm over the grass. No blade may stand inside the line;
blades just outside may lean over it. Its corners, roughly (east, north):

`(1.47, -0.30)  (0.54, -1.21)  (0.13, -1.21)  (-1.08, -0.01)  (0.05, 1.12)`; between the second and third runs the turned corner's roll.

## What the integrator wires

1. `sets/body.js`: add `'blanket'` to `files: ['person', 'organs']`. Until then the set draws nothing and says so in the console.
2. Drop the stand-ins for the blanket and its things (`person.blanket`, `person.things`, the wool map) from person.bin.
3. `tools/forms/run.mjs`: a line for `blanket` in `BUDGET` (0.53 MB now, 0.11 of it pictures).
4. The park reads `blanket.edge`; `uGround` in `sets/blanket.js` (three places) takes the park's own grass colour.
5. Build blanket.bin again after person.bin.

## What is missing

- `run.mjs --check` ends with 1: the kit's `facets` rule (at most 1 % of outline edges over half a pixel at the nearest size) is not kept, about 39 % on
  the wool and 53 % on the things. 14,000 triangles over 240 tassels and a woven basket cannot keep it.
- The basket has no bottom and the standing shoe no tread: neither can be seen.
- At the middle level (Z 0.9 to 0.61) the lining is one pink, its checks come in at Z 0.61.
- The apples' streaks are one colour a meridian (18 of them); no pale dots.
- Nothing moves: wind in the fringe waits (03-body.md, 7).
- Nothing has been seen in a headset.
