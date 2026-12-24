# heart: the heart's cells, the beating heart, the heart opened

The set `sets/heart.js`, its data `data/heart.bin`, and `data/heartlet.bin` (the small heart of the scene `arm`), written by `models/heart.py` and then
`models/heart.mjs`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the shape of the muscle: both ventricles, both atria, the valve rings, the roots of the great vessels; which way the fibres run, at every place in the wall | mesh 05 of the virtual cohort of healthy four-chamber hearts, from one CT scan each: Rodero et al., PLOS Computational Biology 2021; doi 10.5281/zenodo.4590294. The fibre directions there are a rule (from +80 degrees inside to -60 outside), not a measurement | CC BY 4.0 |
| the branches of the coronary arteries on the front, and the courses of the trunks | BodyParts3D 4.0 (DBCLS), bent onto this heart by landmarks (rings, grooves, tip) and then laid on its surface | CC BY 4.0 |

Credit line: *Shape and fibre directions: a healthy heart from one CT scan, Rodero et al. (2021), CC BY 4.0. Coronary arteries of the front after
BodyParts3D, CC BY 4.0. The other vessels, valves, cords, papillary muscles, fat and cells are drawn; the beat is worked out after published measurements.*

The Human Reference Atlas heart, which the design names for the valves and papillary muscles, is not used: they are drawn to this heart's own rings and
chambers. Whether the atlas's would have fitted was not tried.

## What the beat keeps to

A formula (`SETS.heart.curves` over time, one field in space), tuned to published numbers, not a recording:

| | here | published |
| --- | --- | --- |
| left ventricle, full to empty | 118 to 60 ml (49 %) | 118 to 147 ml full; half to two thirds put out (SCMR 2025; OpenStax 19.4) |
| right ventricle | 102 to 49 ml: 53 ml put out against the left's 58 | both sides put out the same |
| atria, while the ventricles empty | left 48 to 63 ml, right 50 to 73; their own kick to 40 and 39 | atrial kick 20 to 30 % of the filling |
| the mitral ring comes down | 11 to 13 mm | 14.8 +/- 2.4 mm at 20 to 39 years, less later |
| the tricuspid ring comes down | 19 mm | 23 +/- 4 mm |
| the outside moves in, half way up | left 4.5 mm (middle value), right 10 | not compared with a source |
| twist, tip against base | 15 degrees, undone early in the filling | 20 +/- 7 (echo), less by other methods |
| the tip | under 1 mm | almost still |

The pauses are there: 50 ms before the valves open, 80 ms after they shut, and the rest before the atrial kick, which is what gets longer as the heart
slows (the squeeze goes with the root of the beat's length). Rates: 48, 62, 130; a rate between them is taken to the nearest.

The field is a smooth curve through a 4 mm lattice (7 numbers a node: squeeze x y z, twist, atria x y z), looked up once for every point as the scene
loads; the shader adds it up. Muscle, fat, vessels, valves, cords, the cut face and the outline all use the same one, so nothing slides on anything.

## What is drawn

- **The coronary tree but for its front branches**: the trunks run in this heart's own grooves (front groove, ring groove, back groove), the marginal and
  back branches, the veins and the finest vessels are ours, along the usual courses. It is right-dominant, the commonest kind.
- **The fat**, thick where it is in people: ring groove, both grooves between the ventricles, the right ventricle's edge, thinning out to the tip.
- **The two ears** of the atria (the scan has them cut short), the great vessels beyond their first two centimetres, all clean cuts.
- **Valves, cords, papillary muscles, ridges** inside. The leaflets open and shut by the beat's own times; each cord runs from a papillary tip to a leaflet's edge.
  The moderator band is there. The real number of cords is far greater.
- **The two round windows** (`heart_window`, `PIT.lens`): the whole heart beats on, small, and out of a small ring on its left wall a cone of light opens to a round window with one heart cell among its neighbours
  (`lcel`: the cells of the net once more, about 600 times larger than the heart beside it); from a ring on that cell a second one opens with one repeat of the engine, about 40,000 times larger. Both
  numbers are worked out from the sizes on show (`TIMES`) and stand in the labels. The engine lies as the arm's did at 134 s and in its colours (`sets/sarco.js`: thick threads with heads in pairs, thin ones
  of two strands, woven discs, titin as a spring); `heart_in` comes near, `heart_motor` wakes the heads, `heart_gold` lights the titin and, later, the place in the wall as the heart goes home. Its threads are thicker and fewer than they
  are, and its half length goes from 1.35 to 1.03 thousandths of a millimetre with the beat, longer than a heart's own (about 1.1 to 0.9), so that one sees the spring draw out and fold.
- **The stepped cut** (`heart_layers`, explore mode's "Its wall"; `PIT.lay`): one clean opening through skin and fat, then three sheets, each cut back further than the one above and its fibres turned against it. Drawn as the peeled wall
  below is, with the same words of caution.
- **The opening** (`heart_cut`): the cut goes through both ventricles, both atria, the mitral and tricuspid rings (a four-chamber cut). The cut sweeps through the closed heart from
  the front to the middle and what it passes is gone; there is one heart, not two halves. No blood is shown. In the vessels' cut ends there is some, dark.
- **The marks** (`heart_ghost`): 0 to 1 the shape at rest as a soft shell round the heart (its back half only, so that nothing lies over the cut), 1 to 2 a light in the wall where it is now thicker than it was, 2 to 3 one bar on
  the ring of the valves, with a point that says which way it goes, a veil over the way it has come and a faint line where it was. All against the pose of the end of filling.
- **The twist** (`heart_wring`): at most 20 bands, 7 mm wide, thin at both ends, that lie in the surface along the outermost fibres and are moved by the same field; the skin under them is dimmed. Their courses are
  picked out of 1,146 lines traced through the mesh's own fibre field (stage `s19`; a rule, see above), at least 9 mm apart. Real fibres are far finer; the bands stand for many. **While `heart_wring`
  is 1 the twist is drawn twice as large as it is worked out to be** (about 30 degrees between the ends instead of 15).
- **The slow beats** (`heart_slow`, 202.4 to 216 s): five beats in 13.6 s instead of fourteen, held a little at the end of the squeeze; they join the usual beat at both ends.
- **The cells**: about 110 by 19 micrometres, 2-micrometre stripes, one or two nuclei that bulge a little, forked ends: two neighbours run together into one cell at a common disc and part again. The discs between
  them are thin and stepped. One cell and then one junction light up as they are named (`heart_tell`). The net is loosened so that one can see between the cells (in the wall they lie closer); the capillaries are 6
  micrometres wide with one red cell after another. Drawn to these numbers and to the textbook's picture (OpenStax 10.7), not from a scan (`net` in `models/heart.py`).
  The wave of contraction runs through them far slower than in life and shortens them by 15 %.
- **The way out of the wall** (`heart_cells` 0.89 to 0, 1,300 times): the left wall peeled open, four torn holes one in the other, each sheet's fibres turned about 25 degrees
  against the next one's: the outermost as the mesh's own fibre field has them there, the deepest along the cells. A real wall has no such sheets, it turns evenly, and through its whole
  thickness; this is a drawing of what anatomists do with their hands. The torn ends are cut in the pixel (`TORN`: every fibre ends at its own place), the plies are real layers.
  Its sides close as we leave (`uPit`). The floor is one picture (`deep`, the angle across and the logarithm of the distance down) in which the same net of cells goes on; the
  other sheets wear a tile of bundles (`weave`).

## What it costs

The cells fill the whole view, twice in a headset. Their skin is one picture made at the load (`tile` in `sets/heart.js`, 256 x 512), the light all round and
the shade are worked out at the corners, and a pixel takes two texture reads (that picture and one mirror look), no noise and no slopes from pixel to pixel. The
triangles lie front ones first. The heart itself is not drawn while the cells are; under `heart_cells` 0.70 the cells are not drawn. The skin has three materials: whole, being cut (both
sides drawn, the back ones painted as cut meat), with a hole (peeled wall or stepped cut: seen from both sides too, its inside plain dark, so that nothing shines through past the hole's sides); a solid that may drop a pixel is dearer, so the whole one is used whenever it can be.

## To make it again

`models/heart.py` says it in its first lines (Python packages, the two downloads, the folders). All stages are in that one file; `heart.py --list` names
them. The engine's rope is the picture that
`sets/sarco.js` makes, so the heart asks for that scene's file too. Then `models/heart.mjs` with `HEART_OUT`, then `node packages/muscle/src/build.mjs` and `node tools/packages/scan.mjs`.

The small heart (`heartlet`): 4,700 triangles, colours and shade a point, `aSys` the way a point goes by the end of the squeeze (w: inwards, with the atria).
It has the large heart's own scale, centre and turn, so the same group transform (`MUSCLE_DATA.join.home`) puts it in the same place.

## What is weak

- The outside is not quite still: the left ventricle's moves in by about 4.5 mm, the right one's by 10 to 12. The right ring comes down a little less than
  the middle of what is measured (19 mm against 23), and the free wall makes up for it. The story's "the outside hardly changes" fits the left side only.
- The beat is the same field scaled up and down: no wave runs from the tip to the base, the septum has no motion of its own.
- The atria's walls are thickened evenly (the mesh's are 2 mm); the oval fossa and the comb muscles are only hinted at.
- On the floor of the pit the cells beyond the middle quarter of a millimetre are flat; the peeled wall and the stepped cut are made to be looked into from in front. The two
  windows are shallow drums: from far round to the side one sees their rims, not what is in them.
- Measured on a Quest 3 before the cells were made cheaper: whole 4.7 ms, opened 5.6, the cells 12.4 to 14.8. Since then nothing of it (peeled wall, windows, engine, bands, marks) was measured there,
  only worked out by `cost.mjs`. How it looks in a headset (the soft light on the muscle, the finest vessels, the size, the zoom) nobody has said yet.
