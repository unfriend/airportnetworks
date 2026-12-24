# The gap: a human neuromuscular junction

The set `gap` (`src/sets/gap.js`), its data `data/gap.bin`, made by `src/models/gap.mjs`. Parameters: `gap_open` (the knife), `gap_cleft` (light
along the gap), `gap_sig` (the signal runs down the nerve and stops at its edge), `gap_near` (how near: 0 the cut, 1 the three bubbles, 2 one channel),
`gap_let` (the release), `gap_land` (the messenger lands, the channels open), `gap_wave` (the light along the fibre), `gap_go` (the nerve goes).
Views: default, whole, cut, edge, edge2, close, close2, spill, channel, channel2, away, along. Explore mode offers default, cut, close, channel, along.

## What was looked at

All pictures CC BY 4.0, looked at for proportions and arrangement; none is copied, traced or shipped.

| What for | Source |
| --- | --- |
| The human junction: small separate boutons, 2 to 5 micrometres; deep dense folds; cleft; vesicle clusters; the numbers in the panel | Slater, Int J Mol Sci 2017, 18, 2183 (PMC5666864) |
| Micrographs and drawings of end plates | Hermitte et al., J Cachexia Sarcopenia Muscle 2025 (PMC12624223); Ohno et al., Int J Mol Sci 2023, 24, 3730 (PMC9961056) |
| Receptors on the crests, active zones over the mouths of the folds (mouse) | York et al., eNeuro 2017 (PMC5550840) |
| The glial cell's cap (mouse) | Jung et al., Sci Rep 2019 (PMC6901572) |
| Further reading for the shapes | PMC12272245, PMC9208267 |
| The receptor | PDB 10VS ("Human muscle nAChR resting state") and 10VW ("Human muscle nAChR open state"), CC0; Nat Struct Mol Biol 2026, doi 10.1038/s41594-026-01929-x |

## What is measured, what is drawn

Measured: the receptor's shape and how it moves. The levels that stand about are a soft surface over the atoms of 10VS; each point carries its shift to
10VW (paired by atom, the mean shift taken off), at its real size: about 1.5 Angstrom, at most 8. **Until December 2026 these shifts were wrong in the
data**: the writer puts a mesh's points in a new order and the list of shifts kept the old one, so each point moved by another's shift. `inOrder` in the
generator now puts both in one order; any list that goes with a mesh's points needs it.

The one channel we stop before (`hero`) is the surface of the open entry, 10VW, each point with its way back to 10VS. Drawn, not measured: at the narrow
place the walls are drawn together until they nearly touch when shut, and 4.6 Angstrom further apart than in the entry when open, so that the opening can
be seen; a wedge is cut out of it through both pockets. **Both entries were solved with carbachol**, a stand-in for acetylcholine; the two molecules that
land are carbachol's shape in its own two places, drawn 1.8 times too large. "Resting" is the depositors' word for 10VS, not a state without any ligand.

Drawn, after the micrographs: everything else. The folds are grown (slits that keep clear of each other, bend and fork), the bud, its bubbles, bars,
mitochondria, threads, the felt of the basal lamina, the glial cap, the nerve. The ending seen from outside (twelve flat swellings, 2 to 4 micrometres, each sunk in a bed of its own in the fibre and joined by
thin branches that lie on it, under a thin film of the glial cell) follows scanning micrographs of junctions; how the branches run is ours. The myofibrils, mitochondria and nucleus on the cut face are painted. The
double skins (heads and tails of the fats), the beads of the bars and the grain in the bubbles are drawn to be read, not counted. How a bubble's skin joins
the nerve's (neck, wide mouth, flat) follows the usual picture of fusion; real ones may also close again.

## What is larger, fewer or nearer than it is

- The ending is about three times too large against its fibre: the fibre is 8 micrometres in radius here, about 25 in a leg.
- Membranes 20 nm thick, 11.5 nm round the three bubbles (really about 8), and the heads of their fats several times too large.
- Bubbles about 65 to 73 nm across for the three (really about 50); the cleft 88 nm (50 to 100).
- Receptors two and a half times too large and about 24 nm apart (really about 10, some ten thousand a square micrometre); the nearest 260 are shapes, the rest beads.
- Sodium channels: studs, not their shape. Messenger molecules and ions: dots, far too large and far too few (a few hundred a bubble for 10,000).
- 22 bubbles open in this one bud. In a person 20 to 30 open in the whole ending for one signal, so a bud would open about three.
- Time: the release takes a fraction of a millisecond, the crossing less, the enzyme clears it within a few. The enzyme is not drawn.
- The light in the nerve and on the fibre stands for the action potential. It leaves the end plate both ways.
- The stripes are 2.4 micrometres apart; the T tubules' mouths lie in two rows a stripe, many times too large.

## Make it again

`MUSCLE_SRC=<folder with 10VS.cif.gz and 10VW.cif.gz> node packages/muscle/src/models/gap.mjs [--pics <folder>] [--cache <folder>] [--fresh=receptor|hero|fibre|nerve|sheet]`
(both files from files.rcsb.org; ImageMagick's `convert` writes the painted face). Then `src/build.mjs` and `tools/packages/scan.mjs`.

## How the set works, where it is not plain

- The cut is the plane z = 0 of the model. It opens out of the front swelling of the ending, the one it goes through: first the raised rim round that bed goes down (`uRim`, until `OPENS`), then the hole
  grows from it to its last size (`uReach`, `gCut`); the skins are cut in the shader, the painted face travels with it, the inside is there all along. What stands behind and above the open cut goes dark
  and dull (`uBack`).
- As we leave (`gap_go`) the nerve, its ending and the parts of the fibre that the next scene's fibre does not have sink into the backdrop, before the next scene stands there (`uEnds`).
- The set changes its own size (25 times at the cut, 10 times more at one crest), since the camera and the headset's scale do not go that far.
- The opening bubbles are one sheet shaped in the vertex shader from `gap_let` alone (finer for the three we watch); so is every dot of the messenger. Seeking works.
- Coarse receptors get their five parts in the pixel shader (`FIVES`), from colours measured on the full one.
- The joins. From `cord`: nothing is faded across. Both sets draw the same place, cord dims under a bluish light at the ending, and in one frame its things are
  off and ours on (`shown`, the light `flash`; cord's half is in `sets/cord.js`, `ga`). To `sarco`: the nerve has faded before (113.0 to 113.7 s), and the fibre's
  right part repeats the stretch 76.8 micrometres back, so that it equals sarco's where the two change over.
- Made cheap for a view that fills the headset: no pixel works out noise. The fibre's skin is one repeating picture (`SETS.gap.skin`, 1024 x 512, made at the
  load off the page's thread; its slow unevenness, the mint haze and the front of the light are worked out at the mesh's points). At most three texture reads a pixel.
- The fibre, the painted face and the nerve's outside are each two meshes (`split`): only the triangles that cross the cut's edge throw pixels away, and what a
  finished cut has taken away is not drawn. `renderOrder` runs from the front backwards. The inside's cut edges are a mesh of their own.
- Only the few triangles round the one channel make room for it by throwing pixels away (`aroundHole`, meshes of their own, drawn while the room is open): the large walls keep the card's early look at
  depth. While the one channel is before us and the rest is dark (`dark`), the 18 nearest channels are drawn in full and the three bubbles in their coarser sheet; dots that are gone are not drawn (`stays`).
- The painted face ends on the skin where the skin really is: how far it stands off the cylinder is kept with each point of the face (`skinOff` in the generator).

## What is weak

- The painted cut face is a picture: from the side, very near, it is flat.
- The receptors just behind the one channel still show the edges of their few triangles.
- The change-over from `cord` is one frame: the nerve's outline moves by a few pixels in it.
- Not seen or measured on a headset.
