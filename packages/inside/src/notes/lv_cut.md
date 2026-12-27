# The liver cut open (set `lv_cut`)

A window cut into the figure's own liver (the organs' set), 4 cm wide, in shelves, down to one cell 9 mm under the skin: one unbroken cut, in place of All the way in 3's liver, lobules and rows of cells. It opens from
10^-1.02 to 10^-1.44 m a view unit, and is shown to 10^-5.7.

- `src/models/lv_cut.py`: grows and paints it: `cut`, `cells`, `ways`, `paint`, `pack` (numpy, scipy, numba, pillow, scikit-image; some 5 min; its work in `$LV_WORK`). Writes `data/lv_cut.bin`: eight plates,
  4.8 cm to 0.1 mm wide, one inside the other, each a net of heights (193 x 193; the wider ones drawn with a half, a quarter and an eighth of its lines), a picture of colour and light and one of the way the skin faces with its wetness; and the rows of red cells.
- `src/sets/plates.js` draws such plates (the nose's cut too), `src/sets/lv_cut.js` hangs the liver's and lets the red cells flow; `src/wings/liver.js` (CUT) lays it so that our cell is the giver's own cell.

## How it is made
- The shape (27 December 2026, the second one; a cleft with smooth sides until then, in which no lobule could be told, opening as an orange disc on a second liver): whole blocks are taken out. Each lobule stands
  upright, an uneven hexagon (`seed`, `two`), as high as its shelf (`level`): three shelves under the clean edge of the window (`rim`), then a stair of single blocks round ours, which stands a little higher than its six neighbours, whole.
  At each corner a cord of three vessels holds to the highest block there (`tract`). `high` is all of that as a height over the plane; `march` goes down to it from where the way's eyes stand, and into the bores of the vessels.
- The window lies as each figure's own liver lies: `lies` reads that liver's skin from `data/organs_fine.bin` and writes how far it stands from ours (ten numbers each). **Whoever changes the liver's shape there runs `lv_cut.py lies` and `pack` again**,
  and looks whether the colour of the skin beyond the edge (`sk` in `paint`) is still the organs' own.
- The window opens in the vertices alone (`WINDOW` in lv_cut.js): what lies beyond its edge is drawn in to the edge, and it is nowhere deeper than its edge is far. A lid that writes only depth keeps the organs' liver out of it.
  That liver goes from -2.24 to -2.42, when nothing of it is in the picture any more; then our own skin goes on beyond the edge.
- The plates of cells (27 December 2026; stripes grown by a rule until then, which read as a fingerprint at every size): the cells first, scattered over the cut some 25 um apart and evened out, then the blood's channels between them
  (`cells`, `net_`): most of the sides that run along the way to the middle vein lie on a channel, few of those across it. So a plate is short, one or two cells thick, breaks off and joins the next; a channel is 5 to 14 um wide,
  wider near the middle vein, and ends round. The same cells on every plate.
- The cells: middles sown in the plates, each cell the places nearest to its middle. The middle one has the outline of the giver's cell, and that cell's own skin wears our picture until it opens.
- The channels' lining, its windows, the short hairs towards the blood, the fine channel for the bile between two cells: worked out from how far a place is from the plate's edge and from the next cell.
- From far off one sees the houses, not the cells: dark round the middle vein, pale at the corners; of the cells a grain, whose strength sinks from our cell outwards (`eased_`); on the 1 cm plate and wider no cell is drawn at all.
- And where one cell would take up fewer than some twenty points of a headset's picture it sinks by up to two thirds into the mean colour round it (`uCalm` in plates.js: worked out from size and distance, never from the card's own sharpness, which foveation changes).
- Round the cut the liver's skin goes on in one even colour as far as the picture reaches (`skin` in plates.js, on a ball of 85 mm), once the figure's liver has gone; not where the real room is to be seen.
- Where our own cell opens, the plate sinks away under it into the dark of the blood (`uOwn`): no hole to look through.
- The haze and the wall behind are warm from -1.7 to -5.7: `src/wings/liver.js` sets that story's violet dark (`uMed`, `uTop`) to our own there.
- Two plates hand over by the picture: at its border the finer one has the coarser one's colours, its broad tone is the coarser one's altogether (`packed`), and it comes in over it. Where the finer lies the coarser has no triangles.

## True to size
- A lobule 1 to 1.5 mm across, its middle vein 50 to 100 um; portal tracts at its corners with a wide thin vein, a small thick artery and one or two ducts lined by cubes of cells (Ross and Pawlina, Histology; Junqueira's
  Basic Histology).
- Liver cells 20 to 30 um, in plates one cell thick; channels 7 to 15 um wide (the same). The windows in their lining 0.1 to 0.2 um, in groups: Braet and Wisse, Comparative Hepatology 1:1 (2002). We draw them
  0.2 to 0.35 um, or none could be seen.
- Red cells 7.8 um, the disc of Evans and Fung, Microvascular Research 4:335 (1972), a little bent, one behind the other.
- The nuclei 7 to 8 um; one cell in five has two. The bile's channel 1 to 2 um.

## Illustrative
- In people the borders between lobules are hardly marked; in a pig's liver each has a fine pale skin of collagen round it, and there blocks can be broken out whole. We draw that skin (some 15 um), or no block could be told from the next: the card says so.
  That the liver parts along these borders in shelves is ours too.
- Where everything lies is chance; the lamps; how dark the blood is. The red cells go some 4 um a second: in life 50 to 200.
- The cells and channels are laid by a rule, not taken from a scan; no stellate or Kupffer cells are drawn, and the net of fibres round the plates is left out.

## Looked at, not copied
Wellcome Collection's liver sections (H and E) and electron micrographs of its windows, CC BY. Nothing of them is in the files; nobody's tissue is shown.
