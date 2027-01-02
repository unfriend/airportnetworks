# The liver: one cut from its skin to the DNA (sets `lv_cut`, `mol_nuc`), and the nose's nucleus (`ns_nuc`)

A piece cut out of the figure's own liver from its front edge: two flat faces that meet in a crease, from there without a break down to the threads of DNA in one cell's nucleus. Fourteen plates, one inside the other, each a picture of 768 to
1280 points with its heights: 130 mm, 42, 18.5, 7.1, 2.7, 1.05, .4 mm, 155 um, 60, 23, 8.8, 3.4, 1.3, .5 um. They all draw **the same things in the same places**: a block's edge, a cord, a cell, its power stations, a gate, a
spool stand where they stood on the wider plate, so nothing is swapped for another drawing of itself on the way.

It took the place (30 December 2026) of three things: stairs of hexagons cut out of the liver, from above an even orange grain; All the way in 3's own liver cell, whose parts lay evenly sprinkled in it; and a hollow nucleus with
purple masses standing round its wall.

- `src/models/cut_light.py`, `lv_light.py`: the light on such a cut (heights, colours and wetness in, a lit picture out) and how plates are written; `lv_cut.py`: window, blocks, vessels, and `pack`; `lv_cell.py`: the cells and what fills
  them; `lv_nuc.py`: the nucleus and its thread; `ns_nuc.py`: the nose's. Work in `$LV_WORK`. From nothing: `lv_nuc.py grow`, `lv_cell.py world`, `LV_PX=1536 lv_cut.py paint 0 1 2`, `lv_cut.py paint 3 4 .. 12`, `lv_cut.py pack` (some 25 minutes). Only the nucleus's two finest plates: `lv_nuc.py grow`, `lv_cut.py finest` (a minute).
- In those two (1.3 and .5 um) the bare thread runs on from spool to spool of a chain (2 nm thick, in a low bow: `links`), each spool and each chain has a shade of its own, and what lies deeper is darker. In truth all spools are alike in size, and so they are here. From lw -7.0 to -7.5 the ground goes back into the dusk and the one thread we go to keeps the light (`hazed` in `mol_nuc.js`).
- `src/sets/plates.js` draws the plates (the nose's cut too); `lv_cut.js` the first nine and the red cells; `mol_nuc.js` the last four; `ns_nuc.js` the nose's five; `src/wings/liver.js` hangs them.

## How it is made
- **The cut** (1 January 2027; before it a round window with a pale rim, which was taken for a porthole). A knife sweeps up from the lower edge at -1.06 to -1.32: what lies before its plane is pressed flat into it, in the vertices of the organs' own skin (`SLAB` in sets/organs.js, `uSlab`), so the liver's own shape is the cut's outline and no lid or hole is needed. `CREASE` and `slab` in lv_cut.py
  and `slab9` in organs.js and lv_cut.js are the same numbers: the face we go into, and a second one that leans away at the side. Its picture is the three widest plates, lent by the liver's wing (`VIEW.slab`, `FACE` in organs.js), finer as one comes near. What is under the liver, and the fat behind it, is pressed down with it. The face: see below; the six-sided blocks faintly (`SHOW`).
  At -1.58 to -1.775 the cut's own round plate (sets/lv_cut.js, `uWide`) grows over that face in the same colours (`uTone`), a little faster than the picture does, and keeps inside the cut's outline until that is out of the picture; the figure is gone at -1.81. `lv_cut.py front` packs the five widest plates alone again (after `paint`; 0, 1 and 2 with `LV_PX=1536`; the five take 12 minutes).
- **Its edge** (2 January 2027). The line in which the face meets the liver's skin had corners: that skin has triangles of up to 29 mm. `lv_edge.py` (run after models/organs.py has written data/organs_fine.bin, once) makes them 1 mm small along the line, lays their sides along it, and tells every corner how far it is from it (`aUv.x`, mm): a smooth curve. By that the shader (`EDGE`
  in sets/organs.js) rolls the skin over into the face, with a thin broken thread for the cut capsule and the flesh drawn back behind it. An even pale line round the whole cut looked like piping on a cushion; noise out of the skin's picture gave steps, because it is flat within each of its small fields: two sines do it. The knife's planes are bent (`BOW`), or the cut is a box. What comes in the middle of the sweep still takes `vOver`.
- **The vessels** (2 January 2027, `lv_trees.py`; before it holes strewn evenly, which read as cork, then trees with trunks laid along the face, which read as pink tubing stuck on it). Two trees are grown in space, each fork by Murray's rule, and the knife's plane goes through them. `THROUGH` says by hand where each
  trunk goes **through** the face, a vein and a tract in turn, most of them steep; `steep` takes out what would lie along it, `fewer` two thirds of the small ones, `apart` what would lie in another. One vein alone runs along (`ALONG`): a shallow groove in one bow that gets deeper and goes in under the flesh. A tract's vein,
  artery and duct lie in one thin skin, nearer the flesh than white, uneven, nothing standing out and nothing shiny in it; at which side, how wide and how close differs from tract to tract, or they look stamped. Some small ways are full of blood, or it is a cloth with black dots. How deep each goes is found by marching down the field, so the picture's own light makes the floor.
- **Wet**: the glint comes from a smoother lie of the same face (the widest plate's, three steps coarser), as a film of water has; out of the fine relief it was frost. It goes as one comes near (`uSlab.y`), for the plates have their own.
- **The blocks** are the cells of an uneven six-sided net. From the second ring about ours on they differ (`Tissue.outer`, plates 0 to 4): large and small (a power diagram), lighter and darker, some with their vein missed or cut along, borders that come and go, tracts from a thread to a quarter of a millimetre, the open ones gathered about the larger tracts. Our own block may not change: nine finer plates hang on it; the six about it have their outer corners moved. All but ours are drawn quietly (`ours`), and from -1.6 to -2.3 the blocks come and go in fields of some millimetres (`patches`): at one strength everywhere they were orange peel. Where one plate ends and the wider one goes on, both must show as much: `SHOW` and the .62 to .50 in `tissue` are matched by measure (the blocks' band, .2 to .6 mm), and plate 3's cords run together in tongues towards its side, for 12 um a point cannot hold lines 34 um apart and one saw the plate's square. A vein in each one's middle, named, and so are the three vessels of the corner nearest the way (`names` in the data, `spot` in lv_cut.js); at most corners a wide thin portal vein, a small thick artery and a duct lined with cubes; pale borders. Dark round the middle vein, paler outwards.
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

## One colour all the way (1 and 2 January 2027)
A cut liver is a dark, moist red-brown. `tone` in sets/lv_cut.js takes the light down from 11 to 44 mm of width on for the hand's breadth, and the salmon out of it up to a width of 2.5 mm; only from -2.6 to -3.08, where single cells are told apart, it gives all of it back. Measured on the page: hue 11.4 to 12.2 and the same brightness from -1.6 to
-2.6 (before: 11 to 16, and a fifth lighter on the way), then evenly to the stop's own look, which is unchanged.
