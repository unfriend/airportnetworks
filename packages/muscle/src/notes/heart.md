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
- **The gold**: 36 single strands on the outside, 37 to 142 mm long, 3.2 m in all, and about 5 mm apart, laid along the outermost fibres of the mesh's fibre field over both
  ventricles, over the fat too (dimmer there). They light up one after another from the tip upwards (`heart_gold` 0 to 1). Titin is in every fibre; that these few
  glow is only to show their run. Inside and on the cut the gold is a grain along the same field.
- **The opening**: the cut goes through both ventricles, both atria, the mitral and tricuspid rings (a four-chamber cut), the front part turns away
  like a door. No blood is shown. In the vessels' cut ends there is some, dark.
- **The cells**: 140 by 19 micrometres, 2-micrometre stripes, one nucleus in the middle, some with two, branches, stepped discs; the capillaries 6
  micrometres wide with one red cell after another. Drawn to these numbers, not from a scan. Red cells go by faster than in life so that one sees it.
- **The way out of the wall** (1,300 times): one picture round the place the cells are shown at, the angle across and the logarithm of the distance down
  (0.004 to 26 mm, 1280 x 1789), so that it is about as fine at every size. In it the same chains of cells go on from where the cells themselves end (the same
  curves, to 4.5 mm), with single chains that dive and sheets with dark clefts between; five fine vessels leave the gaps between the cells and grow, with their
  branches, into those one sees on the surface; from 2 mm on it is the heart's own skin, painted by the same code as its picture, with a grain of bundles over it.
  All but the skin is drawn, not measured. It is lit beforehand (stage `light` has the story's light) and even in brightness; what the skin is brighter by comes on as we draw back.

## What it costs

The cells fill the whole view, twice in a headset. Their skin is one picture made at the load (`tile` in `sets/heart.js`, 256 x 512), the light all round and
the shade are worked out at the corners, and a pixel takes two texture reads (that picture and one mirror look), no noise and no slopes from pixel to pixel. The
triangles lie front ones first. The heart itself is not drawn while the cells are (`heart_cells` over 0.70); a flat sheet of 577 points with the zoom's picture lies round
them, with a pit where they are. Under 0.70 the cells and the sheet are not drawn, and until the heart's own skin shows it is that one picture and nothing else.

## To make it again

`models/heart.py` says it in its first lines (Python packages, the two downloads, the folders). All stages are in that one file; `heart.py --list` names
them. Then `models/heart.mjs` with `HEART_OUT`, then `node packages/muscle/src/build.mjs` and `node tools/packages/scan.mjs`.

The small heart (`heartlet`): 4,700 triangles, colours and shade a point, `aSys` the way a point goes by the end of the squeeze (w: inwards, with the atria).
It has the large heart's own scale, centre and turn, so the same group transform (`MUSCLE_DATA.join.home`) puts it in the same place.

## What is weak

- The outside is not quite still: the left ventricle's moves in by about 4.5 mm, the right one's by 10 to 12. The right ring comes down a little less than
  the middle of what is measured (19 mm against 23), and the free wall makes up for it. The story's "the outside hardly changes" fits the left side only.
- The beat is the same field scaled up and down: no wave runs from the tip to the base, the septum has no motion of its own.
- The atria's walls are thickened evenly (the mesh's are 2 mm); the oval fossa and the comb muscles are only hinted at.
- The gold strands are about 0.3 mm wide and so stand for bundles, not for threads.
- In the zoom's picture the cells beyond the first quarter of a millimetre are flat: from the side, in a headset, one could tell.
- Measured on a Quest 3 before the cells were made cheaper: whole 4.7 ms, opened 5.6, gold 4.8, the cells 12.4 to 14.8. Since then only in a browser without a graphics card (the
  whole picture at 186 s there three to four times as quick). How it looks in a headset (the soft light on the muscle, the finest vessels, the size, the zoom) nobody has said yet.
