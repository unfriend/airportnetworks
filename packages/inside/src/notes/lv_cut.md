# The liver: one cut from its skin to the DNA (sets `lv_cut`, `mol_nuc`), and the nose's nucleus (`ns_nuc`)

A piece cut out of the figure's own liver from its front edge: two flat faces that meet in a crease, from there without a break down to the threads of DNA in one cell's nucleus. Fourteen plates, one inside the other, each a picture of 768 to
1280 points with its heights: 130 mm, 42, 18.5, 7.1, 2.7, 1.05, .4 mm, 155 um, 60, 23, 8.8, 3.4, 1.3, .5 um. They all draw **the same things in the same places**: a block's edge, a cord, a cell, its power stations, a gate, a
spool stand where they stood on the wider plate, so nothing is swapped for another drawing of itself on the way.

It took the place (30 December 2026) of three things: stairs of hexagons cut out of the liver, from above an even orange grain; All the way in 3's own liver cell, whose parts lay evenly sprinkled in it; and a hollow nucleus with
purple masses standing round its wall.

- `src/models/cut_light.py`, `lv_light.py`: the light on such a cut (heights, colours and wetness in, a lit picture out) and how plates are written; `lv_cut.py`: window, blocks, vessels, and `pack`; `lv_cell.py`: the cells and what fills
  them; `lv_nuc.py`: the nucleus and its thread; `ns_nuc.py`: the nose's. Work in `$LV_WORK`. From nothing: `lv_nuc.py grow`, `lv_cell.py world`, `lv_cut.py paint 0 1 .. 12`, `lv_cut.py pack` (some 25 minutes). Only the nucleus's two finest plates: `lv_nuc.py grow`, `lv_cut.py finest` (a minute).
- In those two (1.3 and .5 um) the bare thread runs on from spool to spool of a chain (2 nm thick, in a low bow: `links`), each spool and each chain has a shade of its own, and what lies deeper is darker. In truth all spools are alike in size, and so they are here. From lw -7.0 to -7.5 the ground goes back into the dusk and the one thread we go to keeps the light (`hazed` in `mol_nuc.js`).
- `src/sets/plates.js` draws the plates (the nose's cut too); `lv_cut.js` the first nine and the red cells; `mol_nuc.js` the last four; `ns_nuc.js` the nose's five; `src/wings/liver.js` hangs them.

## How it is made
- **The cut** (1 January 2027; before it a round window with a pale rim, which was taken for a porthole). A knife sweeps up from the lower edge at -1.06 to -1.32: what lies before its plane is pressed flat into it, in the vertices of the organs' own skin (`SLAB` in sets/organs.js, `uSlab`), so the liver's own shape is the cut's outline and no lid or hole is needed. `CREASE` and `slab` in lv_cut.py
  and `slab9` in organs.js and lv_cut.js are the same numbers: the face we go into, and a second one that leans away at the side. Its picture is the three widest plates, lent by the liver's wing (`VIEW.slab`, `FACE` in organs.js), finer as one comes near. What is under the liver, and the fat behind it, is pressed down with it. The face: branching vessels cut lengthwise and across (`TREE`, `runs`), a fine grain, and the
  six-sided blocks only from some -2 on (`SHOW`). No rim but a thin brown line where the skin ends. At -1.64 to -1.77 the cut's own round plate (sets/lv_cut.js, `uWide`) grows over that face in the same colours (`uTone`), and the figure is gone at -1.81. `lv_cut.py front` makes the three widest plates alone again.
- **The blocks** are the cells of an uneven six-sided net. A vein in each one's middle, named, and so are the three vessels of the corner nearest the way (`names` in the data, `spot` in lv_cut.js); at most corners a wide thin portal vein, a small thick artery and a duct lined with cubes; pale borders. Dark round the middle vein, paler outwards.
- **The cords**: cells first, laid along the way to the middle vein, then the blood's channels between the cords; one or two cells thick; they fork, break off and join.
- **A cell**: rough reticulum in stacks round the power stations, glycogen in fields of its own and in the gaps the stacks leave (bare ground there read as holes in the drawing), bile channels where two cells meet, fingers and a gap behind the channel's thin wall with its holes, fat drops, lysosomes. A thing knows its
  neighbours: no two lie in one another. From afar the same things are drawn plainer: no plate has a pattern of its own.
- **The nucleus**: the thread is grown, spool after spool, 2.6 million of them in the upper third of a micrometre, each at its true size and where a field says how dense it should be: dense under the wall, but for a clear way behind each gate, and round
  the nucleoli; loose in the middle; a soft tone for each chromosome's neighbourhood. The wall: two membranes, 40 nm in all, which turn into one another at each gate; a thin mesh inside.
- Two plates hand over by the picture: at its border the finer one has the coarser one's colours (`packed`), and it comes in over it. Where the finer lies the coarser has no triangles, and dips under its border.
- **In the wearer's room** (AR) the cut's far horizon thins out into the room (`melt` in plates.js): it ended there in a ragged black line.
- A pattern too fine for a headset's points sinks into its mean (`uCalm` in plates.js: worked out from size and distance).
- **The gene's place** is a clear pocket in the nucleus, 380 by 260 nm; the thread that is copied hangs in it as bodies (`mol_fibre.py`), over the plate's own spools.

## The nose's nucleus (`ns_nuc`)
- An egg of 6.3 by 8.3 um where the drawn cell has its own (`ns_cell.py`), with a thread of its own grown for it by the same rules, rose and plum as that cell is. Its widest plate is the drawn cell's picture with this nucleus in it, so that it
  comes in over the other unseen. All round the nucleus, as far as its own cell goes (`cell_`), what a cell holds there is drawn finer: rough reticulum along the wall, power stations, free ribosomes, threads of keratin. Before (30 December 2026) half a ball rose out of the cut there and opened: the flu story's nucleus with its yarn.
- **The gate** is the measured one: every amino acid of 7R5J (Mosalaganti and others 2022; 0.2 million places behind the cut), cut through its middle, so that one looks into its way through. Drawn: the loose threads in it, the arms outside, the basket within.

## True to size
- A block 1 to 1.3 mm across, its middle vein .1 mm (Ross and Pawlina; Junqueira). Liver cells 20 to 30 um, channels 7 to 15 um.
- Power stations a fifth of a cell's room, a thousand and more in each (Weibel and others 1969; Blouin and others 1977). In one thin cut one sees a few hundred.
- The holes in the channels' wall .1 to .2 um (Braet and Wisse 2002). Red cells 7.8 um (Evans and Fung 1972). Bile channels about 1 um.
- Spools 11 by 5.5 nm; chains 5 to 24 nm thick, disordered, packed to different densities (Ou and others 2017); dense masses with channels between (Cremer and others 2015). Gates 120 nm across, one every .28 um.

## Illustrative
- In people the borders between blocks are hardly marked; in a pig's liver they are plain. We draw them: the card says so.
- Where everything lies is ours; so are the colours, the lamps and the pace of the red cells (4 um a second: in life 50 to 200). No stellate or Kupffer cells.
- How deep the cut's relief is: a cut face is flat; the things in it stand out a little, so that two eyes have something to hold on to.

## Looked at, not copied
Wellcome Collection's liver sections and electron micrographs of liver, kidney and pancreas cells, CC BY. Nothing of them is in the files; nobody's tissue is shown.

## From a hand's breadth (1 January 2027)
The first picture of the cut (-1.3 to -1.7) was one even brick orange. A cut liver is a dark, moist red-brown from there: `tone` takes the light down further from 11 to 44 mm of width on, and gives it all back before the small blocks are told apart, so that nothing changes where the two drawings of the cut
meet (-1.8). The outermost plate is too wide to hold the blocks: the liver's own skin picture, which has them, lends its grain (`sets/organs.js`, FACE), and goes as the second plate comes.
