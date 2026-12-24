# airway: a small airway of the lung

`sets/airway.js`, `models/airway_fold.py`, `models/airway.py`, `models/airway_towns.py`, `data/airway.bin` (1.6 MB zipped).

## What is worked out, what is drawn

- **Worked out.** The folds. The lining is a sheet that keeps its length while the ring of muscle round it gets 19 % shorter: `airway_fold.py` lets such a sheet buckle against soft tissue and keeps five states of it. The opening left
  is 1, .83, .66, .50 and .35 of the first by area. The light in the airway (from our side, from the far end, and once more off the walls) is worked out for each of the five states.
- **In true order, from the inside out**: wet film, cilia on tall cells with their kernels low down, club cells (domes, about one cell in five) between them, a thin base, loose tissue with small vessels, muscle bundles that wind round both
  ways, air sacs, and the artery that runs with every airway.
- **Drawn, not measured.** One airway made up after micrographs, nobody's own. Taken as about a millimetre across, the hairs are about four times too long and far too few, or they could not be seen; the cells are two to three times too large. The hairs beat towards us, up and out of
  the lung, as a wave. The ozone is about a hundred thousand times too large. How far the airway tightens is an example, not a patient's figure. The set shows that it narrows, never by how much ozone does it.
- **The pairs.** 1,900 pairs of specks stand for 60,855,804 pairs of a substance and an illness; 50 of them (2.63 %) come together and are joined, as 1,601,884 (2.63 %) did. Which speck stands where means nothing. One joined pair is named:
  ozone and asthma, which the airway itself has shrunk to.
- **The end.** 760 of the specks settle where the brightest towns are on the side of the Earth that faces us as `europe` begins (`europe_edge` 1, `europe_sun` .34; made by `airway_towns.py` from the same night map). Whoever changes that
  first picture runs it again: `python airway_towns.py <work folder of europe_maps.py> <work folder>/towns.npz 52 11 4`, then `python airway_fold.py` and `airway.py <work folder>`.

## How it is made

Faces, normals and light of the five states lie in small number pictures (224 x 60 each); the lining, its cut, the hairs and the film look them up at their corners, so nothing can come apart. `airway_in` lets the tube grow towards us, its cut
in front (`wEdge`); `airway_pairs` takes the whole piece back into the dark (`uFar`). Every state follows from the parameters and the time alone.

## Sources

No picture of anybody else is in the set: micrographs were looked at only. The towns: NASA Earth Observatory, Black Marble (free to use with credit).

## Cost

Counted by `cost.mjs`, not measured on a headset: at most 4.9 ms of 11.1 for an eye (340 s), 11 draws, 122,000 triangles (130,000 for a moment as the specks come); the field alone 3.9 ms, 3 draws, 8,000 triangles.
