# The liver cut open (set `lv_cut`)

One unbroken cut from the liver's own skin down to one cell, 6 mm deep, in place of All the way in 3's lobules and rows of cells. Shown from 10^-1.7 to 10^-5.7 m a view unit.

- `src/models/lv_cut.py`: grows and paints it: `cut`, `cells`, `ways`, `paint`, `pack` (numpy, scipy, numba, pillow, scikit-image; some 5 min; its work in `$LV_WORK`). Writes `data/lv_cut.bin`: eight plates,
  6.4 cm to 0.1 mm wide, one inside the other, each a net of heights (193 x 193; the wider ones drawn with a half, a quarter and an eighth of its lines), a picture of colour and light and one of the way the skin faces with its wetness; and the rows of red cells.
- `src/sets/plates.js` draws such plates (the nose's cut too), `src/sets/lv_cut.js` hangs the liver's and lets the red cells flow; `src/wings/liver.js` (CUT) lays it so that our cell is the giver's own cell.

## How it is made
- The cut is a cleft that narrows down to our cell; its wall is level there and stands up round one further out. Heights are found by going down to it from where the way's eyes stand (`march`).
- The plates of cells (27 December 2026; stripes grown by a rule until then, which read as a fingerprint at every size): the cells first, scattered over the cut some 25 um apart and evened out, then the blood's channels between them
  (`cells`, `net_`): most of the sides that run along the way to the middle vein lie on a channel, few of those across it. So a plate is short, one or two cells thick, breaks off and joins the next; a channel is 5 to 14 um wide,
  wider near the middle vein, and ends round. The same cells on every plate.
- The cells: middles sown in the plates, each cell the places nearest to its middle. The middle one has the outline of the giver's cell, and that cell's own skin wears our picture until it opens.
- The channels' lining, its windows, the short hairs towards the blood, the fine channel for the bile between two cells: worked out from how far a place is from the plate's edge and from the next cell.
- From far off one sees the houses, not the cells: dark round the middle vein, pale at the corners; of the cells a grain, whose strength sinks from our cell outwards (`eased_`); on the 1 cm plate and wider no cell is drawn at all.
- And where one cell would take up fewer than some twenty points of a headset's picture it sinks by up to two thirds into the mean colour round it (`uCalm` in plates.js: worked out from size and distance, never from the card's own sharpness, which foveation changes).
- Round the cut the liver's skin goes on out of focus as far as the picture reaches (`skin` in plates.js: that same outermost picture in ever smaller copies, on a ball of 85 mm); once it stands, All the way in 3's whole liver is not drawn. Where the real room is to be seen that liver stays.
- Where our own cell opens, the plate sinks away under it into the dark of the blood (`uOwn`): no hole to look through.
- The haze and the wall behind are warm from -1.7 to -5.7: `src/wings/liver.js` sets that story's violet dark (`uMed`, `uTop`) to our own there.
- Two plates hand over by the picture: at its border the finer one has the coarser one's colours, and it comes in over it.

## True to size
- A lobule 1 to 1.5 mm across, its middle vein 50 to 100 um; portal tracts at its corners with a wide thin vein, a small thick artery and one or two ducts lined by cubes of cells (Ross and Pawlina, Histology; Junqueira's
  Basic Histology). In people the borders between lobules are hardly marked: so here.
- Liver cells 20 to 30 um, in plates one cell thick; channels 7 to 15 um wide (the same). The windows in their lining 0.1 to 0.2 um, in groups: Braet and Wisse, Comparative Hepatology 1:1 (2002). We draw them
  0.2 to 0.35 um, or none could be seen.
- Red cells 7.8 um, the disc of Evans and Fung, Microvascular Research 4:335 (1972), a little bent, one behind the other.
- The nuclei 7 to 8 um; one cell in five has two. The bile's channel 1 to 2 um.

## Illustrative
- Where everything lies is chance; the lamps; how dark the blood is. The red cells go some 4 um a second: in life 50 to 200.
- The cells and channels are laid by a rule, not taken from a scan; no stellate or Kupffer cells are drawn, and the net of fibres round the plates is left out.

## Looked at, not copied
Wellcome Collection's liver sections (H and E) and electron micrographs of its windows, CC BY. Nothing of them is in the files; nobody's tissue is shown.
