# The door (`virus`): notes

What the set shows: `sets/virus.js`, its head. This page: where the forms come from, what is drawn and not measured, what the ride takes over and how, how to rebuild, what is weak.

## Sources

Everything with a PDB number was built from the coordinates of the Protein Data Bank (wwPDB), which are CC0; a credit is a courtesy, not a condition. No picture, map or model of anybody else is in the files.

| Part | From | Done to it |
| --- | --- | --- |
| hook, closed (`ha`) | 3LZG, haemagglutinin of the 2009 H1N1, chains A to F | stood upright, 13.6 nm; `pockets`: the three sites that take the sugar |
| hook, heads let go (`haopen`), folded back (`haback`) | 3LZG's heads; the long HA2 rod and 1QU1 | put together by us, the steps between are not measured |
| scissors (`na`) | 4B7R, neuraminidase of the 2009 H1N1 | the head is measured, the stalk is drawn (its length gives 14.7 nm in all) |
| threads (`rnp0` to `rnp7`) | 4BBL (nucleoprotein in its double helix), 4WSB (polymerase) | the helix run on to each length; the longest are kept at 78 nm so that they fit |
| antibody (`igg`) | 1IGT | arms and stem as measured, turned into an even Y |
| basket | drawn: a cage of 88 faces with every strut 18.6 nm, three bent legs a corner, after clathrin's known build (1XI4) | the pins fit where the edge of the pit has passed |
| proteins in the skin | 1CX8, 1JV2, 3NJP, 1HHK, 3Q2V | as measured, stiff |
| actin | 3J8I | as measured |
| the crowd (pictures that know their surface's slope) | 6QZP, 5LE5, 1ZAH, 1I10, 1T5A, 1ZNQ, 2CG9, 1EHZ, 1QJA, 1UBQ, 1CFC inside; 1AO6, 1LFG, 1REX outside | seen from one or two sides |

Counts: 300 hooks, 40 scissors, a body of about 90 to 100 nm: Harris et al., PNAS 103:19123 (2006), as the story's text quotes them; not looked up again for this set. How the scissors stand in small groups is drawn after published tomograms by eye.

Credit line: "Structures: Protein Data Bank (CC0), 3LZG, 4B7R, 1QU1, 4BBL, 4WSB, 1IGT and others." The panel's line names 3TI6 for the scissors; the model is made from 4B7R, also the 2009 virus's.

## Drawn, not measured

- Colours. The virus's skin is taken from the cell's: a bud turns plum as it rises, so that you see which is which.
- The sugars: slender trees 4 to 27 nm tall, their tips about twice too large, thinner on the ground than on a real cell so that you see between them. Which sugar goes to which hook is worked out so that it reaches the real pocket; the tip sits 1.3 nm further out than in the crystal, to be seen.
- Heads of lipids in the cut are about their true size (0.9 to 1 nm); in the plane they are a grain.
- The pace: touching, holding, wrapping and pinching off take minutes, here seconds. Nothing pulls the skin shut in the picture (dynamin is left out). The basket comes off within a second.
- Beyond the cut plane only the virus, the basket's front rim below it and the antibodies stand.
- Nine buds side by side at different stages, one of them cut open; in truth they are further apart. The eight threads gather as seven round one.
- No two viruses alike (`BUD`, `OTHER`): 80 to 130 nm across with their hooks, some oval, a rod, two fingers 240 to 290 nm long, set thickly or thinly. That influenza varies like this is well documented (Harris et al., 2006, and any picture of a clinical strain); which shapes stand here, how many and where is ours. The one we follow, and the one that is cut free, are round.
- The one cut free (at `MARK.snip`, the second in the table): its neck is drawn 44 nm tall and slender, so that it can be seen between the hooks; hooks are left out round it. The five sugar strands that hold it stand 15 to 35 nm tall and 1.6 times too thick, and are let go one after the other within .7 s; each flash marks a cut and stands for nothing that shines. The neck closing (by the virus's M2) and the scissors taking the last sugars off are two known steps in this order; their pace is not measured. What the scissors take off is the last sugar only; the strand stays.
- The other viruses about at the door drift in the water between the hairs; they are dimmer, so that ours is the one you follow. How many come at a time is not told.
- 96 antibodies, each across two neighbouring heads whose tops are 9 to 13.5 nm apart; their arms are not bent to fit each pair.
- M2 is not drawn (a real virus has a few of them, standing about 2 nm out of its skin). The matrix is in the file; here it shows only as a row of beads in the cut bud.

## What the ride takes (`sets/cell.js`)

`MODELS.geo('virus', name, level)`; unit 1 nm. Spikes, antibody and skin proteins have their foot at y 0 and stand along y. Envelope, matrix, rods and `spikes` share the virus's own middle (half axes `meta.axes`, 44.5 x 49.5 x 47).

- **Hooks and scissors**: `ha` (560, 200, 76, 40 triangles), `na` (560, 210, 70), `haopen` (640, 220), `haback` (640, 220). All stand on the same foot: change the geometry, keep the place.
- **Layout**: `MODELS.arr('virus', 'spikes')`, ten numbers each: foot x y z, quaternion x y z w (turns y outwards), kind (0 hook, 1 scissors), two random tints. The 300 hooks come first. Into `iPos` (x, y, z, 1) and `iQuat`.
- **Tint** (so nothing jumps): the line that fills `TINT` in `sets/virus.js`; `iTint` is in bytes, 255 is 1.
- **Skin and shell**: `envelope` (1620, 500, 180), `matrix` (5120, 500), both whole, not cut.
- **Threads**: `rnp0` to `rnp7` along y about their middles, places in `MODELS.arr('virus', 'rods')`, eight numbers each: middle x y z, quaternion, length. Four levels (3600, 1800, 1000, 260 triangles): the first near on a page, the third near in a headset.
- **Basket**: `basket` round the bubble's middle, `pins` its corners, `pinOf` the pin of each point.
- **The moment**: until `MARK.gulp` (`VIRUS.HAND`; every moment the set goes by is a `MARK` in `sets/way.js`, written by `score.mjs`) the door draws bubble and virus at (0, -80, 0) nm, from then on it draws neither, and the basket is gone. The turn: `VIRUS.euler(new THREE.Euler(), 1, t, 0)` with the same `t` the set's `update` gets; it trembles by one or two degrees and by .2 nm. The bubble is `VIRUS.R` = 65.5 nm to the middle of its skin, 68 to the outside.
- **The bubble's skin in section**: `VIRUS.SHEAD`, `VIRUS.ROW`, `VIRUS.SBODY` with `skinGeo`'s rows and the uniforms `uB uF uG uSk uVS uVSz uVP uVQ` (their meaning is told in `VIRUS.SKIN`): the same shader for the ride's bubble keeps heads, tails and colours the same.
- After it the door still draws the skin and the sugars near SITE; the sugars shrink away once SITE is 2.4 to 4.4 view units over the middle of the picture, and on the ride the whole set leaves (its mood too, which else browns the cell) between 1.6 and 2.8 view units. Its crowd and actin melt away .3 to 1.9 s after it; from then on, and on the way out too, the ride's own thinner crowd stands there alone.
- `hafar` (24 triangles): the hook for viruses farther off.
- The ride reads meshes `ha` 0, 1, 3 and `na` 0, 1, 2, the arrays `spikes` and `rods`, the image `tiles` and meta `tiles`: keep those names and units.

## Rebuild

```
node tools/forms/python.mjs packages/infection/src/models/virus-atoms.py <folder of .cif.gz files> <atoms folder>
node packages/infection/src/models/virus.mjs <atoms folder>      # data/virus.bin, about a minute
```

The downloads (files.rcsb.org) are not in the repository; the script's head names each entry.

## Weak

- The sugars' tips are eight-sided: seen from very near they are little diamonds.
- The far skin is one plain surface with painted sugars; it needs the lawn's hairs and stubs round it.
- The basket reads as a tangle where you look along its edge in the cut; its hexagons show only from below.
- The door's far viruses are plain: hooks of one kind, no scissors on them.
- With five other viruses and nine buds the set draws 135,000 to 165,000 triangles; `cost.mjs` says 6.1 to 6.8 ms.
- Nothing of the varied viruses, the buds and the snip has been seen in a headset.
