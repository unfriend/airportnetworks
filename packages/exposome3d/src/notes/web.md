# web: the web that was there all along

The set `sets/web.js` (the chapter The web, and the web of Dew), its data `data/web.bin`, `data/more/dis.bin`, written by `data/gen.mjs`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| 18,815 proteins and 482,935 contacts, each protein's number of partners | the authors' human interactome, in their deposit (Zenodo 18793297) | CC BY 4.0 |
| which proteins a substance touches, how it hits the web (a group in the middle, only the hubs, a corner at the rim, scattered) | the same: 43, 15, 8 and 34 % | CC BY 4.0 |
| hazard | the NORMAN network's score, for 3,165 substances; r = 0.24 with the best connected target | as the authors used it |
| the wood behind the web, out of focus, and in every drop | Poly Haven, 'Mossy Forest' (a panorama), put out of focus and graded by `models/web_garden.py` | CC0 |
| the leaves of the hedge | ambientCG, 'LeafSet014', cut out, bent and lit by `models/web_twigs.py` | CC0 |
| closeness of substance and illness, papers that name both | the authors' tables (z; PubMed counts) | CC BY 4.0 |

## What is drawn, or simplified

- **The place** is ours: a wood in the morning, the sun behind the web, upper left. A drop is a ball of water (refractive index 1.333): each point of it shows the wood as a ray bent twice goes, by up to
  82 degrees at its rim, so upside down; the web's own threads are not seen through it. The wood is drawn once, as the scene's backdrop (`look.js`, `uWood`, a mood's `wood: 1`).
- The web is not drawn with a compass (`orb.js`, `wild`): spokes and turns uneven, strands slack, some stuck to the next turn in. Three shoots of a hedge pass through its seven moorings' ends:
  change the web's shape and `models/web_twigs.py` needs the new ends (its table E).
- What touches the web at the rim and in the middle is a molecule of caffeine, as large as it has to be to be seen. The golden threads then show at most eight partners a direction (of 2,553 in the middle).

- **Where a protein hangs is ours.** One drop a protein on one spiral, from the hub outwards by how many partners it has (2,553 at the hub, ESR2; one at the rim,
  CTAGE8); its side of the web by its partners', settled in a few hundred rounds. So "in the middle" and "at the rim" are true, and "beside" is roughly true.
- A drop's size: its partners. The silk (spokes, spiral, bow and sag, the frame threads) is after photographs of orb webs at dawn; it shines across the light, not along it.
- **The four patterns are four real substances**, picked by eye among those whose pattern is clearest: crocin, potassium nitrate, gabapentin, 2,3-pentanedione.
- **Asthma and ozone**: 32 short routes over the drawn contacts, up to five a protein, the fewest steps first, then the shortest drawn. On the drawn contacts the mean is
  2.26 steps; the authors' mean over all contacts is 1.79, and only theirs is quoted.
- Where harm sits: the drops the substances with the highest hazard touch, by turn of the spiral: a trend, and the panel says how weak.

## Explore mode

View: the whole web, the middle, the rim. Show: nothing, where harm sits, the four patterns, asthma and ozone. Press a drop: the web shakes from it and its partners light.
A picked substance hangs before the web with a thread to each protein it touches (up to 640); a picked illness lights its proteins, and both together show where they meet.
