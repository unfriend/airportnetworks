# Inside a heart cell (`sets/ht_cell.js`, `flesh_cell.js`, `models/ht_cell.py`, `data/ht_cell.bin`)

Widths lw -4 to -7.05 (its outside is the net's own cell: notes/ht_net.md). Its frame is packages/muscle's cell (`heart_cells` 1): thousandths of a millimetre, x along the cell, z out of the wall. The threads in the break: `ht_rods.md`.

## Real

| What | Number here | Where from |
| --- | --- | --- |
| Share of the room taken by power plants (mitochondria) | about a third of what the break shows | 27.9 % in a human left ventricular cell cut in series (PMC4295200); "up to one third" in reviews; .34 in the rat |
| One stripe (sarcomere) | 2.2 um at rest, 1.8 drawn together | textbook range of the working heart, 1.8 to 2.2 um |
| The skin's own tubes (T tubules) | one at every Z line, .17 um thick | textbook: in the heart at the Z line, wider than in other muscle |
| Rods (myofibrils) | 1.1 to 1.9 um thick, branching into rows | electron micrographs looked at for proportion (list below); in a heart cell they are not cleanly apart |
| The stepped joint to the next cell | steps of one stripe | electron micrographs |

Looked at for order and crowding, nothing traced or shipped: the electron micrographs and scanning micrographs found on Wikimedia Commons and in open-access papers on 26 December 2026 (heart muscle, long and cross
sections). The rest is from general textbook knowledge and was not looked up number by number.

## Drawn

- Everything's place. Rods are the cells of crowded points across the cell, their corners rounded, and keep that one outline along their whole length; between them, in rows, lie the power plants: long soft ovals, now and then bent, a few cut open flat (`models/cell_parts.py`: `Rods`, `pod`, `nucleus`, `Tear`). Until 29 December 2026 both were cells of one crowd in space with walls between: bricks, with creases and torn ends.
- The window in the skin, its curled lip (.25 um, ten times too thick, so that it can be seen), the break through what lies under it; no picture of a torn cell looks quite so. A rod that ends does so at a band of its own, with a flat, very slightly domed face; power plants that are cut open show a double rim and folds, mostly across, that wave and fork (worked out in the pixel from slow noise: a magnified picture gave zigzags).
- The capillary along the cell is opened (`sets/ht_cell.js`): red cells in single file, about 7.5 um across, a wall 6 to 8 um wide (textbook).
- One rod is opened from disc to disc (`ht_rods.md`): a clean window in its side, so that one whole pulling piece can be seen as a cylinder between two discs. Power plants stand back from it. Between those discs the rod's skin is taken off (`sets/flesh_unit.js`): its outermost threads run whole, the thick from end to end of their own length, the thin from their disc inwards, over a dark core that stands for all the threads below them; the discs are plates .09 um thick with their lattice. The arm's the same.
- The calcium store (sarcoplasmic reticulum): one picture for one stripe and 1.5 um round a rod (`FLESH.store`): tubes that run along the rod and join, over the middle of the stripe a collar with round holes, at the skin's own tubes flat sacs that lie against them. In the heart the tubes lie at the Z line, small sacs on them here and
  there (one tube a stripe); in the arm two a stripe, where the dark and the pale band meet, with a swollen sac on either side. After the drawings and deep-etched pictures of C. Franzini-Armstrong's papers, looked at for order; nothing traced. Here and there it is torn away so that the rod's bands can be seen.
- The bands, the folds in a broken power plant (each two pale walls with a dark slit): patterns in the pixel (`FLESH.tile`), spaced as in micrographs (folds .08 um), no two alike.
- Colours (`FLESH.INK`, the same in the arm and at every width): dark band wine red, pale band a pale rose, the disc in it a violet near black (the darkest line, as under the microscope), thin threads a pale blue, the store a muted sage, the skin's tubes ivory, power plants a dull brown red, nuclei a dark muted purple. In truth none has a colour an eye could see here.

## The beat

62 a minute, packages/muscle's own curve (`SETS.heart.curves`). A cell gets shorter and thicker about the fall's end and keeps its bulk, so what we look at stays where it is.

## Making it

`node tools/forms/python.mjs packages/inside/src/models/ht_cell.py`: a few seconds, about 75,000 triangles (the power plants round the fall's end twice as finely as the rest: their outline is seen as large as a hand). `WIN`, `HT.open` and `HT.TEAR` have to say the same window. What no eye can see is taken away by rays out of each triangle (`finish`), and the shadow is worked out with the lip's sheet let down a little, or the lip's foot was a dotted black line. The lip's inner side stays .05 to .10 um inside the skin's own edge (`lip(tuck=True)`): where the skin came out through it one saw a long black slit.
