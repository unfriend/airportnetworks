# The tower of scales (set `tower`)

Data: `data/tower.bin` (936 kB zipped, 2,387 kB open), made by `src/models/tower.mjs`. The set is `src/sets/tower.js`.

Eight discs of glass, 96 cm across and 25.2 cm apart, on three steel rods; on each, a small still life of one scale. Two steps up are not two
steps of the same size: each floor has a scale of its own, and only the things on one floor may be compared with each other.

## What is real, and from where

| Floor | What stands there | Source | Terms |
| --- | --- | --- | --- |
| 0 DNA | the nucleosome: 147 base pairs round eight histones (their loose tails left off) | PDB 1KX5 (Davey et al. 2002) | CC0 |
| | the free DNA at its two ends (38 pairs each) and the short piece of 20 before it: base pairs of the shape measured, laid along a nearly straight drawn line | PDB 1BNA for the shape of a pair | CC0 |
| 1 Proteins | an antibody (mouse IgG2a), haemoglobin with its four haems | PDB 1IGT, 1A3N | CC0 |
| | actin, calmodulin, WDR5, KRAS, 14-3-3 zeta, lysozyme, the middle part of p53 (residues 94 to 289) | AlphaFold DB, their surer parts (confidence over 62) | CC BY 4.0 |
| 2 Complexes | the human ribosome, the proteasome's core, an ATP synthase | PDB 6QZP, 5LE5, 8H9S | CC0 |
| 3 Organelles | one mitochondrion of a HeLa cell, forked, 4.9 micrometres along: its outside as measured | OpenOrganelle jrc_hela-2, voxels of 16 to 21 nm | CC BY 4.0 |
| 4 Cells | a whole HeLa cell: outline, height, nucleus, the middle lines of its 84 largest mitochondrial threads, its ER as a picture on its floor | the same, voxels of 32 by 42 nm, taken two by two or three by three | CC BY 4.0 |
| 5 Tissues | the block of stomach wall and a slide with a slice of it | `data/tissue.bin` (its own notes: `tissue.md`) | as there |
| 6 Organs | heart, brain, both kidneys, true in size to each other | BodyParts3D 4.0, read through `models/body.mjs` | CC BY 4.0 |
| 7 Body | the person of the scene `body`, and ten figures of the scene `crowd`, one of them put into a wheelchair that is drawn | `data/body.bin` (BodyParts3D), `data/crowd.bin` (MakeHuman) | CC BY 4.0, CC0 |

Within a floor the things are at one scale: floor 0 18.5 mm a nanometre, floor 1 15.7, floor 2 7.5, floor 3 23.6 cm a micrometre, floor 4
1.5 cm a micrometre, floor 6 1.49 mm a millimetre. (The slide on floor 5 is not to the block's scale.)

Credit line: "Structures: Protein Data Bank (1KX5, 1BNA, 1IGT, 1A3N, 6QZP, 5LE5, 8H9S) and AlphaFold DB, CC BY 4.0. Cell data: OpenOrganelle
jrc_hela-2, Janelia (Xu et al. 2021; Heinrich et al. 2021, Nature 599), CC BY 4.0. Organs and person: BodyParts3D, (c) The Database Center for
Life Science, CC BY 4.0. Figures: MakeHuman, CC0."

The scale of time runs from a quarter of a microsecond to about 250 years: height is the logarithm of the time, a small flat disc sits on the
cable at every tenfold. The nine marks: electron transfer 1 microsecond, a neuron's spike 1 ms, an enzyme's turnover
0.1 s (the median enzyme makes about 10 a second, Bar-Even et al. 2011), folding 1 s, a protein's making 1 min, the day, a protein's half-life
(median 46 hours in mouse cells, Schwanhausser et al. 2011), a red blood cell's 120 days, a life of 80 years.

## What is drawn, or made simpler

- **The molecules' surfaces** are soft bodies round the atoms; a side chain is not seen. Colours are chosen: chains and parts, not chemistry.
- **The DNA** is two round cords through the measured phosphorus atoms, with a wedge of a plate for each pair that ends in the cords. The axis
  lies 2.27 angstroms beside the middle of a pair, as in 1BNA, so the wide groove and the narrow one are the real ones. The rounded ends of
  the cords are drawn.
- **The mitochondrion's inside.** Its folds could not be read from these voxels: the two membranes, the gap between them and the folds are drawn,
  at sizes from the textbooks. Each fold is a double sheet that grows from one wall and stops before the other, most of them from alternating
  sides, unevenly spaced and slanted; some lie free, as a fold does where the cut misses its neck. The window is a cut made for looking in.
- **The cell.** Its mitochondria are round tubes of their measured width along their measured middle lines; the shorter ones are left out. Where
  the measured piece of the cell ends at the edge of the picture, its outline is rounded by hand. Its skin is a surface over the measured
  height, evened. The two nucleoli are drawn. It is a cancer cell line grown on glass: flat, as such cells are.
- **The two T cells** (7 to 8 micrometres, ruffled, with short folds) are drawn. **The two red cells** have the outline Evans and Fung measured
  (1972): 7.8 micrometres across, 2.6 thick at the rim, under 1 in the middle. One leans on the other. All at the cell's scale.
- **The tissue block** has four flat cut faces with the pictures of the scene `tissue`; only its top has relief. Behind the pits and slits of its
  front lies a second, darker front, so that no hole shows the room; the two side faces are brought to the front's stain.
- **The heart, brain and kidneys** were closed, evened and thinned; the brain's furrows are the body scene's own relief as a picture (`bark`); the
  heart's fat in its grooves and its slow beat are drawn, its small arteries are left out. The kidneys stand upright, the hilum towards the
  middle and us; the cut ends of artery, vein and ureter are drawn, and closed.
- **The people** are all of one stone, clothed and nobody in particular. Only for the way out does the man in the middle give his place to the
  anatomical figure of the scene `body`.
- **The nets of light** on four floors join things that stand there. They say "there is a network here" and no more: actin is not said to bind
  lysozyme. The cell floor's joins the HeLa cell and the T cells only, never the red cells. The same is true of the ties between the groups.
- **Medicine** is light that reaches in from its label: a scanning plane that goes through the brain (diagnosis), a lit T cell (treatment: cells of
  the immune system are what many new medicines act on), a lit site on the antibody (prevention: what a vaccine leaves behind). No instrument.
- **The glass** is worked out, not photographed: two narrow bevels catch the lamps, unevenly round the disc, and between them the edge lays a thin
  sea green over what is behind it and leaves it sharp. What its faces give back is held low on purpose (a lamp in them would be a white sheet),
  and the things' reflections are gone four centimetres down.

## How the scene goes

`tower_len`: the disc that the scene `net` leaves (radius 1, at y -0.3) is this set's from the first moment; it draws together to a floor's size
(0 to 0.32), the other floors come out of it above and below on the rods (0.27 to 0.74). The plate opens against the lowest glass and goes down
with it, and the rods end in the plate, so nothing hangs in the air. The net's beads fly to the surfaces of the proteins that grow there (0.55 to
0.74), and floor after floor each thing grows from its own foot a little over the glass and is set down (0.60 to 1). Nothing solid fades.

On the way out (from 380.9 s) `tower_lone` sends the other people off the top floor and takes the backdrop over to the scene `body`'s. At 381 s, while the
camera is still far off, that scene's own person takes the place of the man in the middle (this set's twin of him, object 0, stands there only
when the scene `body` is not in); the camera comes down on him (`close`: the eye over the last glass, 378 of 1,080 pixels of person). Then (`tower_a`, once `tower_len`
is over 0.5) the whole tower goes down like a lift, stiff, every floor with what stands on it: the last glass stays under the person's feet, which
the scene `body` moves by `body_pet` (the curve is in both: `lerp(top, -1, smooth(prog(body_pet, 0, .22)))`; change both). What comes to the plate
is cut off there and not drawn below it, the plate itself sinks at the end, and the last glass grows wide and thin until the body scene's own
floor is there (from `body_pet` 0.195 on; earlier it would lie over the last glass).

`tower_time`: a solid cable outside the glass, 2.1 mm in radius, about six even turns, so that all nine marks lie on the right of the story's
cameras, each with its own bead and a short line to its label; it steps back while the nets or medicine are shown. `tower_net`: 31 threads from
points on the things' skins, `tower_syn`: 22 ties from floor to floor. Both are found with the models (`netsOf`, `tiesOf`: meta `nets`, `ties`), each
tried against everything that stands there until its arc is clear. `tower_med`: three bundles of light, one after the other. `tower_rg`: light in the
bevels of floors 0 to 2, 3 to 5 and 6 to 7, stronger on one side, with a faint pool on the glass; the fourth group's runs up one of the three rods, which
touches every floor. Threads are drawn only as far as there is something of them (`many`).

The set stops the page's lens down (`stop: .12`, read by `engine/e2_scene.js`): the lens takes its depth from the glass's edge, and would blur what is
seen through it.

Over a real room (`uAR`) the edges are a thin veil that lets the room through, the threads are dyed, and light in the glass is a dye as well.
(`tools/engine/shot.mjs --ar` lays its picture on a solid wall: threads look paler there than they will in a headset, where they also cover.)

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

Triangles 136,000 with everything set down, 138,000 to 141,000 with cable, nets, medicine or groups (limit 140,000), 157,000 with the person of the scene `body` from 381 s; draws 10 to 14, 15 with the page's
own (limit 16). `update` 0.002 to 0.006 ms, the unpacking nine to twelve steps, most of them 8 to 12 ms, the longest seen 28 (on a busy machine, in
software). `cost.mjs`: 4.1 to 5.2 ms for the set's seconds, 5.7 at 322.5 with the net still there. Solid things cover at most 0.31 of the eye, glass 0.41.

## What is weak

- Nothing has been seen in a headset: neither how the glass looks from close by, nor the lift under the last person, nor the threads in a room.
- At the join in, the net's own 198,000 triangles are still there with this set's first disc: 213,000 for a second and a half.
- In the whole-tower view the things are small; the story shows them close only from 326 to 333 and 340 to 348 s.
- The molecules have the look of clay; at the size they are seen their surfaces carry no finer grain.
- The scanner's ring of the scene `body` appears over the person in the air, small at first (from 385.3 s).
- The glass does not bend what is seen through its faces or its edge.
