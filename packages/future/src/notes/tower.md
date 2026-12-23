# The tower of scales (set `tower`)

Data: `data/tower.bin` (924 kB zipped, 2,327 kB open), made by `src/models/tower.mjs`. The set is `src/sets/tower.js`.

Eight discs of glass, 96 cm across and 25.2 cm apart, on three steel rods; on each, a small still life of one scale. Two steps up are not two
steps of the same size: each floor has a scale of its own, and only the things on one floor may be compared with each other.

## What is real, and from where

| Floor | What stands there | Source | Terms |
| --- | --- | --- | --- |
| 0 DNA | the nucleosome: 147 base pairs round eight histones (their loose tails left off) | PDB 1KX5 (Davey et al. 2002) | CC0 |
| | the free DNA at its two ends and the short piece before it: base pairs of the shape measured, laid along a nearly straight drawn line | PDB 1BNA for the shape of a pair | CC0 |
| 1 Proteins | an antibody (mouse IgG2a), haemoglobin with its four haems | PDB 1IGT, 1A3N | CC0 |
| | actin, calmodulin, WDR5, KRAS, 14-3-3 zeta, lysozyme, the middle part of p53 (residues 94 to 289) | AlphaFold DB, their surer parts (confidence over 62) | CC BY 4.0 |
| 2 Complexes | the human ribosome, the proteasome's core, an ATP synthase | PDB 6QZP, 5LE5, 8H9S | CC0 |
| 3 Organelles | one mitochondrion of a HeLa cell, forked, 4.9 micrometres along: its outside as measured | OpenOrganelle jrc_hela-2, voxels of 16 to 21 nm | CC BY 4.0 |
| 4 Cells | a whole HeLa cell: outline, height, nucleus, the middle lines of its 84 largest mitochondrial threads, its ER as a picture on its floor | the same, voxels of 32 by 42 nm, taken two by two or three by three | CC BY 4.0 |
| 5 Tissues | the block of stomach wall and a slide with a slice of it | `data/tissue.bin` (its own notes: `tissue.md`) | as there |
| 6 Organs | heart, brain, both kidneys, true in size to each other | BodyParts3D 4.0, read through `models/body.mjs` | CC BY 4.0 |
| 7 Body | the person of the scene `body`, and nine figures of the scene `crowd` | `data/body.bin` (BodyParts3D), `data/crowd.bin` (MakeHuman) | CC BY 4.0, CC0 |

Within a floor the things are at one scale: floor 0 18.5 mm a nanometre, floor 1 15.7, floor 2 7.5, floor 3 23.6 cm a micrometre, floor 4
1.5 cm a micrometre, floor 6 1.49 mm a millimetre. (The slide on floor 5 is not to the block's scale.)

Credit line: "Structures: Protein Data Bank (1KX5, 1BNA, 1IGT, 1A3N, 6QZP, 5LE5, 8H9S) and AlphaFold DB, CC BY 4.0. Cell data: OpenOrganelle
jrc_hela-2, Janelia (Xu et al. 2021; Heinrich et al. 2021, Nature 599), CC BY 4.0. Organs and person: BodyParts3D, (c) The Database Center for
Life Science, CC BY 4.0. Figures: MakeHuman, CC0."

The scale of time runs from a quarter of a microsecond to about 250 years: height is the logarithm of the time, a small collar stands at every
tenfold and a larger one at every thousandfold. The nine marks: electron transfer 1 microsecond, a neuron's spike 1 ms, an enzyme's turnover
0.1 s (the median enzyme makes about 10 a second, Bar-Even et al. 2011), folding 1 s, a protein's making 1 min, the day, a protein's half-life
(median 46 hours in mouse cells, Schwanhausser et al. 2011), a red blood cell's 120 days, a life of 80 years.

## What is drawn, or made simpler

- **The molecules' surfaces** are soft bodies round the atoms; a side chain is not seen. Colours are chosen: chains and parts, not chemistry.
- **The DNA** is two backbone cords through the measured phosphorus atoms with a bar for each pair, so its two grooves are the real ones.
- **The mitochondrion's inside.** Its folds could not be read from these voxels: the two membranes, the gap between them and the folds are drawn,
  at sizes from the textbooks, unevenly spaced, slanted, some stopping short or branched. The window is a cut made for looking in.
- **The cell.** Its mitochondria are round tubes of their measured width along their measured middle lines; the shorter ones are left out. Past
  its measured outline, under its neighbours, it runs out in a drawn thin edge. Its skin is a surface over the measured height, evened. The two
  nucleoli are drawn. It is a cancer cell line grown on glass: flat, as such cells are.
- **The two T cells** (7 to 8 micrometres, with short villi) **and two red cells** (7.6 micrometres) are drawn, at the cell's scale.
- **The tissue block** has four flat cut faces with the pictures of the scene `tissue`; only its top has relief.
- **The heart, brain and kidneys** were closed, evened and thinned; the brain's furrows are the body scene's own relief as a picture (`bark`); the
  heart's fat, its arteries' tint and its slow beat are drawn.
- **The nets of light** on four floors join things that stand there. They say "there is a network here" and no more: actin is not said to bind
  lysozyme. The cell floor's joins the HeLa cell and the T cells only, never the red cells. The same is true of the ties between the groups.
- **The instruments** are drawn after no real make: a scanner's arc round the heart, a syringe at the cell, a vaccine vial by the antibody.
- **The glass** is worked out, not photographed: what enters the edge is bent and leaves on the far side a little greener; two narrow bevels
  catch the lamps; the edge lets a part of what is behind it through. What its faces give back is held low on purpose (a lamp in them would be a
  white sheet), and the things' reflections are gone four centimetres down.

## How the scene goes

`tower_len`: the disc that the scene `net` leaves (radius 1, at y -0.3) is this set's from the first moment; it draws together to a floor's size
(0 to 0.32), the other floors come out of it above and below on the rods (0.27 to 0.74). The plate opens against the lowest glass and goes down
with it, and the rods end in the plate, so nothing hangs in the air. The net's beads fly to the surfaces of the proteins that grow there (0.55 to
0.74), and floor after floor each thing grows from its own foot a little over the glass and is set down (0.60 to 1). Nothing solid fades.

On the way out (`tower_a`, once `tower_len` is over 0.5) the last glass stays under the person and follows their feet, which the scene `body` moves
by `body_pet` (the curve is in both: `lerp(top, -1, smooth(prog(body_pet, 0, .22)))`; change both). The floor below it runs down the rods and
gathers the others, each thing folding into its foot as the glass above comes down on it; the pile goes into the plate, the rods after it,
the plate last. The last glass grows wide and thin until the body scene's own floor takes over.

`tower_time`: a solid cable outside the glass, three turns, now slower and now faster, so that all nine marks lie on the right of the story's
cameras. `tower_net`: threads from points on the things' skins (`meta.grips`), most of them low. `tower_med`: the three instruments, one after
the other, set down at the edge of their own floor, then slid in; a green light where each touches. `tower_rg`: light round the edges of floors 0 to
2, 3 to 5 and 6 to 7, and the fourth group's cable at the right, clamped to every floor. `tower_syn`: six short ties from edge to edge at the
sides.

Over a real room (`uAR`) the edges let the room through, the threads are dyed, and light in the glass is a dye as well.

## How to make the data again

    export FUTURE_SRC=<the downloads>            # tower/pdb/*.cif, tower/hela2/*.npz, dna/, atp/, bodyparts3d as models/body.mjs reads it
    node packages/future/src/models/tower.mjs --cache <a folder outside the repository>

About a minute and a half the first time. It reads `data/body.bin`, `data/tissue.bin`, `data/crowd.bin` and `data/net.bin`: after one of them
changes, make this again (`--cache <folder> --fresh m-people,m-tissue,m-organs,brain,heart,kidneys,mirror`), or the person at the way out no longer
covers the one of the body scene. `--fresh a,b` makes only those stages again; the stages' names are those it prints. After any change to a stage,
the last build is one without a cache: an old stage in it is not noticed.

The meshes are packed as streams of differences (`squeezed` in the generator, `SHELF` in the set: change both); the set puts them together again in
steps of about 10 ms while the story loads.

## Numbers

Triangles 127,000 with everything set down, 138,000 with cable, nets and instruments (limit 140,000); draws 10 to 16 (limit 16). The set's
own build 17 ms, its unpacking ten steps of at most 10.5 ms, `update` 0.003 ms (all in this machine's desktop browser). `cost.mjs`: 4.3 to 5.8 ms.

## What is weak

- Nothing has been seen in a headset.
- At the join in, the net's own 198,000 triangles are still there with this set's first disc: 213,000 for a second and a half.
- In the whole-tower view the things are small; the story shows them close only from 326 to 333 and 340 to 348 s.
- The body scene's person begins to come down only as this set leaves; the last glass is gone while they are still in the air.
- The slide on floor 5 is a flat slab, not see-through glass.
- The glass does not bend what is seen through its faces.
