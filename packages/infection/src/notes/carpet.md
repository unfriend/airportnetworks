# The lawn (set `carpet`) and the slime on it (set `gel`)

The lining of the soft palate's upper face at WORLD.SITE, cut by the same plane as the head. 1 unit = 1 um, the skin at y 0, what lies at z > 0 is
cut away. Shown from 4 mm down to about 0.1 um a view unit: "carpet" (146 to 183 s), "out.ring" and "cut.alarm".

## Files
- `src/sets/carpet.js`: the set. Five programs: hairs, ground, cut face, slime, things in it. `BELT` (how far the slime has gone) is here, and `gel` reads it.
- `src/sets/gel.js`: inside the slime at the size of a virus (carpet.race, 175 to 190 s), 1 unit = 1 nm, 7.15 um over the skin. All of it is made at the load, by seeded chance; no data file.
- `src/models/carpet.py <work> [--only cells,face,tissue,fur]`: the numbers and the four pictures (numpy, scipy, pillow, numba; seeded; about 2 min).
- `src/models/carpet.mjs --work <work>`: packs `data/carpet.bin` (1.3 MB) and makes the pollen, the soot, the skin flake and the cotton fibre.
- `data/carpet.bin`: arrays `near`, `full`, `mid`, `far`, `stubs` (a hair's or tuft's root x, z and its cell's middle x, z, um) with `...B` (rank,
  length / 8 um, the cell's own number, its own number); pictures `cells` (256 um, repeats: way to the cell's middle, distance to its rim, goblet or not),
  `face` (256 x 50 um, the cells in section as distances: wall, nucleus, filling, kind), `tissue` (1024 x 512 um), `fur` (24 um of lawn from above).

## How it works
- The beat is a table (96 moments x 17 places along a hair) built at the load; every hair, the ground's texture, the slime and what floats in it read
  their moment from one function, `swell(place)`, so near hairs and far ground move as one lawn.
- Levels of detail: single hairs within 34 um of the spot, behind and beside them ribbons of 6 to 8 hairs cut out by the samples' share, from about
  150 um a view unit the ground's own shading (tufts, then cells, then folds). Each level goes by thinning out, hair by hair.
- `fate(cell)`: what the ring and the alarm do to a cell, by the cell's middle, so whole cells change, never a part of one.
- Near SITE the hairs calm down as we come close; none stands within 0.42 um of the spot. SITE's own cell face (left wall about -3.5 um, right 5.5)
  has its own share and gives way to the set `cell` between 10^-4.75 and 10^-5.05 m a view unit; the neighbours' plasm turns to that set's teal there.
- With the skin 1.5 to 2.2 view units above what is looked at, and a view unit under about 2 um, the set goes, and its warm light with it.

- The whole lawn: `carpet_whole` lets it grow over this side of the cut (`uCut`, um) before we look down on it at out.ring and cut.alarm; the front half
  of the ground is drawn only then. From above (`uOver`) the ground is a mosaic of cells, each its own shade.
- The skin's edge along the cut is a rounded lip in the ground's mesh, about 0.026 of a view unit thick (at most 0.34 um), a little wavy, pinched where
  two cells meet; under about 1.1 um a view unit it is gone, since the set `virus` draws its own there.
- The cut face: the teal of the opened cell falls off with the distance from its walls (7 um), so no neighbour changes at a border.
- The cut face ends at 200 view units from the middle when close (14 when far off). Long thin triangles of it came out of the card with a wrong depth,
  right at the seat: after a change run `seat.mjs` over 300 to 354 s in steps of a tenth, not of a second.
- The slime close to: threads are ribbons lit as round cords, their sugars stalks with round tips; the net, the soot and the other viruses go once ours is
  through (MARK.free + 2.35 to 2.85). Ours hangs on four strands, let go at MARK.cut1, cut2, cut3 and free; it ends in the pose the set `virus` begins with.
- `head_catch` is 0 while the lawn is seen from above: the head's drop on SITE lay on the middle of the ring.

## What is true to size, and what is illustrative
- True: cells about 4 to 9 um across and 45 to 50 um deep, irregular; hairs 6.5 um long and 0.25 um thick; stubs about 0.8 um; one cell in five to ten
  a goblet cell; basal cells, a thin basement membrane, loose tissue with small vessels and mixed glands, muscle under them; the quick stiff stroke and
  the slow, curled way back; waves running over the field; pollen 25 um, cotton fibre over 100 um long.
- Illustrative: which cells stand where (drawn by chance); the number of hairs drawn (about 6 a square um by the spot, fewer and in tufts further off);
  the length, direction and evenness of the waves (about 25 um; in life they are patchier); the pace (about 1.2 strokes a second on screen for more than 10);
  the slime's flow (8 um a second on screen); soot clumps drawn large (a few um); the depth of the muscle (about 1 mm); all colours (the
  hairs and plasm have next to none in life). On the soft palate's upper face hair-bearing and flat lining lie side by side; we show the hairy kind.
- In the slime, true: the virus about 120 nm, its hooks (HA) and fewer scissors (NA, in clusters), most mucin threads far thinner than it, sugars standing
  all round a thread, the hooks holding the sugars' tips and the scissors cutting those tips off, soot in branched chains of round grains about 30 nm each.
- In the slime, illustrative: four strands and four cuts (in life many weak bonds break and form again all the time); each cut shown as one small cyan
  light; the threads' number, course and gold colour; the sway; how many viruses hang there; the straight fall between the hairs afterwards, which in life
  is a random walk through a second, denser layer of tethered mucins round the hairs, which we leave out.
- In the neighbours' cut faces, power plants and folded sheets are drawn by a rule in the shader, not from a cell.
- The ring: about 420 um wide at the end, in hours; its jagged edge is by chance. The tired cells behind it lose hairs, as infected cells do. The alarm stands
  for interferon: it runs ahead of the ring and the neighbours close; how far it reaches here is ours.

## Read
- The slime's sugars as traps and the scissors that free the virus: Cohen et al., Virology Journal 10:321 (2013); named in carpet.credits.

## Looked at, not copied (nothing of them is in the files)
- "Bronchiolar epithelium 3 - SEM", Louisa Howard, Dartmouth Electron Microscope Facility, public domain, Wikimedia Commons.
- Wellcome Collection, CC BY: B0000712 to B0000715, B0001112, B0002517, B0003232, B0003234 (electron micrographs of airway lining).
- A mouse windpipe's slime, PLoS ONE article e4938, figure 2, CC BY.
All shapes, pictures and numbers in the data are generated by the two scripts here: no credit line is owed.

## Weak
- The spots of flat lawn between the tufts, 10 to 40 um behind the cut, read a little like combed cloth in a still.
- From outside the slime is seen by its lights and its cut edge more than by its body.
- `gel` is at 140,000 to 153,000 triangles from 177 to 187 s (asked: 140,000) and in 17 or 18 draws from 179 to 187 s (asked: 16).
- 188.8 to 190 s and 303 to 311 s: 230,000 to 280,000 triangles in all, since `virus` or `cell` is on together with the lawn.
- Not yet looked at in a headset: ribbons cut by the samples' share, the lawn's shimmer far off, the slime's fine sugars, the frame time (cost.mjs only estimates it).
