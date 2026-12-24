# hall: ten thousand strangers, their shelves and their threads

The set `sets/hall.js` (chapters Shelves, Threads and the start of Blood), its data `data/subs.bin`, `data/mols.bin`, `data/heroes.bin`, written by
`data/gen.mjs` and `data/mols.py`, `data/mols_pack.py`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the 9,887 substances, their families, their genes, the 736,470 threads and their strength, the groups | the authors' deposit (Lombardo, Hütter, Unterlass, Menche, Nat Commun 17, 5754 (2026)), Zenodo 18793297, built on the Comparative Toxicogenomics Database | CC BY 4.0 |
| where each substance hangs in the network, and the groups' colours | the authors' own layout and figure | CC BY 4.0 |
| 8,287 molecules, atom by atom | the authors' table of SMILES, folded by RDKit (ETKDG, then MMFF or UFF) | derived here |

## What is drawn, or simplified

- **A molecule is a picture of itself**: each is drawn once at the load, lit, into one sheet, and shown on a small card turned to you, so that 9,887 cost one draw
  and two triangles each. Near you (`hall_close`) the real balls and sticks of a dozen stand in their place.
- A substance with no structure of its own (a mixture, a protein, "soot") is a small clump. A salt's parts, which RDKit laid on top of each other, are set 2.7 Å apart.
- **The shelves** are ours: twelve bays, one a family (a substance of several stands in its first), small molecules above.
- **Six come forward by name** while the voice names the kinds: atrazine (a weedkiller), paracetamol, mercury, capsaicin (from chilli), oestradiol, and
  benzo[a]pyrene for soot, which has no single molecule. Mercury is one atom, so it is one ball, drawn larger than its neighbours' atoms.
- **The bows in front of the shelves** are 1,700 of those threads, dealt out by lot among those longer than a hand; how far each stands out is ours. As the network
  pulls, a bow travels with its two molecules and goes out when both have arrived (`hBow`, `iNa`, `iNb`).
- **The threads drawn** are the 13,000 strongest (the file holds 45,000, for the names of a substance's nearest). A thread a hair long is dimmed: a hundred of them in one knot burnt white.
- **Three groups have our colours** (`SPOKEN`): two of the authors' are greys, and they are the ones the voice speaks of. Whatever is not spoken of turns to slate.
- The room is warm while the shelves stand and a clear night once the threads have pulled (`mWarm`, `mNight`); the shelves' light goes out, they are not cut away.

## Explore mode

View: the shelves, the network, the dust. In the network colours go by group or by family. Pointing picks one of 9,887 by the nearest to the ray (`A.nearest`, every
fourth, then its neighbours); the picked one stands large before its place with threads to the 48 it is closest to (`S.partners`).
