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
- **The fibre lines, on the outside, inside and on the cut**, follow the mesh's fibre field; the gold is the same lines, lit. Titin is in every one of
  them; that some glow and others do not is only to show their run.
- **The opening**: the cut goes through both ventricles, both atria, the mitral and tricuspid rings (a four-chamber cut), the front part turns away
  like a door. No blood is shown. In the vessels' cut ends there is some, dark.
- **The cells**: 140 by 19 micrometres, 2-micrometre stripes, one nucleus in the middle, some with two, branches, stepped discs; the capillaries 6
  micrometres wide with one red cell after another. Drawn to these numbers, not from a scan. Red cells go by faster than in life so that one sees it.
- **The way out of the wall** (1,300 times): between the cells and the heart's own picture the grain is made up at every size, along the fibres of that place.

## To make it again

`models/heart.py` says it in its first lines (Python packages, the two downloads, the folders). All stages are in that one file; `heart.py --list` names
them. Then `models/heart.mjs` with `HEART_OUT`, then `node packages/muscle/src/build.mjs` and `node tools/packages/scan.mjs`.

The small heart (`heartlet`): 4,700 triangles, colours and shade a point, `aSys` the way a point goes by the end of the squeeze (w: inwards, with the atria).
It has the large heart's own scale, centre and turn, so the same group transform (`MUSCLE_DATA.join.home`) puts it in the same place.

## What is weak

- The outside is not quite still: the left ventricle's moves in by about 4.5 mm, the right one's by 10 to 12. The right ring comes down a little less than
  the middle of what is measured (19 mm against 23), and the free wall makes up for it. The story's "the outside hardly changes" fits the left side only.
- The beat is the same field scaled up and down: no wave runs from the tip to the base, the septum has no motion of its own.
- A small dark gap is left between the front artery and the vein beside it.
- The atria's walls are thickened evenly (the mesh's are 2 mm); the oval fossa and the comb muscles are only hinted at.
- The gold lines are about a millimetre wide and so stand for bundles, not for threads.
- Nothing has been seen in a headset yet: the soft light on the muscle, the finest vessels (they may shimmer) and the size are to be judged there.
