# The liver and one lobule (`liver.js`, `tissue.js`)

Chapters 4 and 5. Both are DRAWN after textbook anatomy and histology, not data; the panel says so.

## liver.js

- micro's liver model (`ZUSE_MICRO_ORGANS().geo('liver')`, as pasted: the same mesh the person set grows to this stop's
  size, so the hand-over meets), drawn by a shader of its own: lit as micro's, plus the honeycomb of lobules on the
  surface (a hexagonal lattice on each face's main plane, a lobule across: `ZLOB.R` times the tissue stop's radius here),
  each with a central vein and portal triads at its corners. It fades in only where a lobule is several pixels across
  (`fwidth`), so at rest the true lobules do not show.
- The lens (`liver_lens`, default 1): round the thread's lobule the same lattice drawn larger (the label gives the factor,
  computed). Heading for the lobule the lens keeps its size in the view and its factor falls towards 1; it is gone by
  0.6 decades in, before the liver is.
- The thread's lobule: on the front of the dome where the surface faces mostly up (found on the mesh, not typed); its
  anchor `lobule` lies under the surface by the lobule's half height and a little more, so the tissue stop's lobule
  (level, its vein along y) stays inside until the liver dissolves.
- Vessels entering (tubes, one mesh): portal vein, hepatic artery, bile duct with the gallbladder's duct, vena cava with
  three hepatic veins. They leave first as the zoom heads in (the vena cava would show through the fading liver).
- `liver_inside` (default 0): see-through, a cool rim; inside, the trees (portal vein with artery and bile duct beside it,
  hepatic veins to the cava; seeded branching, dashes flowing outwards) and their tips as the network's nodes, one branch
  in the thread's colour to our lobule.
- Anchors: `lobule` (node), `surface`, `lens`, `hilum`, `portal`, `artery`, `bile`, `cava`, `gallbladder`.

## tissue.js

- One lobule, a hexagonal prism (`ZLOB`: corners on +-x in the xz plane, the central vein along y): plates of cells one
  cell thick radiating from the vein (they spread to their neighbours' middle, branch where the gap widens, join where
  two meet), sinusoids between them with red blood cells seeping from the edge to the vein (each a function of the time),
  six portal triads at the corners, faint outlines of this lobule and the six around it.
- A cell is the cell stop's size; drawn as a point with a cell's look (one nucleus, two in about a quarter).
- `tissue_web` (default 0): the cells shrink to nodes and the network shows: who touches whom (in the plate, above and
  below, where plates branch or join), computed at build from the generated places, dashed, cool (illustrative).
- Going in (and coming back out of the cell) the cells thin away round the thread's cell (`cell`), and the blood,
  outlines and vessels leave, so it alone fills the view as the cell stop takes over.
- Anchors: `cell` (node), `vein`, `triad`, `sinusoid`, `hex`. `set.counts`: cells, links, plates (computed).

## For the integrator

- Keys: `tissue_web` 0 to 1 at "Every cell touches its neighbours" (chapter 5, about +9.5 s), back to 0 by about +16 s
  ("We take one"), so the cell is a cell again as you go in. `liver_inside` 0 to 0.8 at "a quarter of your blood"
  (chapter 4, +1.5 s) and back to 0 by +9 s, if the vessels inside are wanted; the lens needs no key.
- Camera: the thread's view looks from 12 degrees up; the honeycomb and the lobule's plates read from about 30 degrees
  up (a nudge of +20 on the elevation for chapters 4 and 5). Both stops look the same from every side.
