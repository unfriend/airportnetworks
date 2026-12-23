# The gap: a human neuromuscular junction

The set `gap` (`src/sets/gap.js`), its data `data/gap.bin`, made by `src/models/gap.mjs`. Parameters: `gap_open` (the knife), `gap_let` (the
release), `gap_land` (the receptors open), `gap_wave` (the light along the fibre); `gap_stay` is the set's own (explore mode: the size stays).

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

Measured: the receptor's shape. Five chains, the two alpha chains (A and C) cream, the others pink. The full level is a soft surface over the
atoms of 10VS; each of its points carries its shift to 10VW (paired by atom, the mean shift taken off). The shift is shown at its real size against
the molecule: at most 8.1 Angstrom, 1.5 on average (rms), so the opening is small to see. **Both entries were solved with carbachol**, a stand-in
for acetylcholine; "resting" is the depositors' word for 10VS, not a state without any ligand. The coarser levels are the same surface, softer.

Drawn, after the micrographs: everything else. The folds are grown (slits that keep clear of each other, bend and fork), the bud, its bubbles, bars,
mitochondria, threads, the felt of the basal lamina, the glial cap, the nerve. The myofibrils, mitochondria and nucleus on the cut face are painted.

## What is larger, fewer or nearer than it is

- The ending is about three times too large against its fibre: the fibre is 8 micrometres in radius here, about 25 in a leg.
- Membranes 20 nm thick (really about 8), and the heads of their fats, where they show, about seven times too large.
- Bubbles 63 nm across (really about 50); the cleft 88 nm (50 to 100).
- Receptors two and a half times too large and about 24 nm apart (really about 10, some ten thousand a square micrometre): 1,861 are here, the nearest 250 as shapes, the rest as beads.
- Sodium channels: studs, not their shape. Messenger molecules and ions: dots, far too large and far too few (about 100 a bubble for 10,000).
- 22 bubbles open in this one bud. In a person 20 to 30 open in the whole ending for one signal, so a bud would open about three.
- Time: the release takes a fraction of a millisecond, the crossing less, the enzyme clears it within a few. The enzyme is not drawn.
- The light on the fibre stands for the action potential. Ions stream in only in the front row.
- The stripes are 2.4 micrometres apart; the T tubules' mouths lie in two rows a stripe, many times too large.

## Make it again

`MUSCLE_SRC=<folder with 10VS.cif.gz and 10VW.cif.gz> node packages/muscle/src/models/gap.mjs [--pics <folder>] [--cache <folder>] [--fresh=receptor]`
(both files from files.rcsb.org; ImageMagick's `convert` writes the painted face). Then `src/build.mjs` and `tools/packages/scan.mjs`.

## How the set works, where it is not plain

- The cut is the plane z = 0 of the model. The knife is `uKnife`: the skins are cut in the shader, the painted face travels with it, the inside is there all along.
- The set changes its own size (25 times at the cut, 10 times more at one crest), since the camera and the headset's scale do not go that far.
- The opening bubbles are one sheet shaped in the vertex shader from `gap_let` alone; so is every dot of the messenger. Seeking works.
- Coarse receptors get their five parts in the pixel shader (`FIVES`), from colours measured on the full one. The nearest eleven are drawn in full, eight
  of them only once the fibre is out of sight, to stay under 140,000 triangles.
- Made cheap for a view that fills the headset: no pixel works out noise. The fibre's skin is one repeating picture (`SETS.gap.skin`, 1024 x 512, made at the
  load off the page's thread; its slow unevenness, the mint haze and the front of the light are worked out at the mesh's points). At most three texture reads a pixel.
- The fibre, the painted face and the nerve's outside are each two meshes (`split`): only the triangles that cross the cut's edge throw pixels away, and what a
  finished cut has taken away is not drawn. `renderOrder` runs from the front backwards. The inside's cut edges are a mesh of their own.
- The painted face ends on the skin where the skin really is: how far it stands off the cylinder is kept with each point of the face (`skinOff` in the generator).
- What that brought, in the software renderer, by its own processor time, against one plain surface filling the view (one run before, two to three after, on a busy
  machine, so rough): at the cut from 11.8 to 4.9 to 7.0, close by from 13.7 to 5.4 to 9.0, falling to one crest from 13.7 to 7.2 to 9.7, at the crest from 8.3 to
  4.8 to 6.6; the whole fibre 1.4 as before. Not measured on a headset.

## What is weak

- The bubbles are still close to balls: small differences of size and tint, a soft dimpling, nothing on their coats.
- The painted cut face is a picture: from the side, very near, it is flat.
- The coarse receptors beside the full ones in the closest view still show the straight edges of their few triangles.
- In the closest view the drop of the camera is fast if `gap_land` runs in under about three seconds.
- The half second of falling to one crest is the dearest: 16 draws, 137,000 triangles. Not seen or measured on a headset.
