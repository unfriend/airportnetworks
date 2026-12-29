# `br_block`: the wall of tissue

**What it shows.** The tissue close to, from a tenth of a millimetre into one synapse (.19 um). First two pictures that meet themselves at all four sides (`models/br_felt.py`), worn by the wall behind the bodies: the **tangle** (256 um: bodies of cells of every size and tilt, glia, small vessels among a mat of branches; from lw -3.35, in `br_rim.bin`, both by the cut across the fold and by this wall) and the **felt** (52 um: the mat itself; lw -4.30 to -4.62), laid twice at two sizes so that no repeat shows. They are the far layer only: before them stand real bodies (notes/br_cell.md). Then **one cut face**: five pictures one inside the other (`models/br_wall.py`, PLATES F to J), F from lw -5.15 to -5.28. F to H by `br_pil.py`, I and J, the crowd of proteins, by `br_mol.py` (notes/br_syn.md). Plates Z and A to E, which showed this before, are gone from the files: E's cut trunks looked like brown spikes. `br_few.py` is no longer asked.

**The cut.** It lies 150 um behind the measured cell's plane while that cell is what one looks at, and comes up behind the branch between lw -4.12 and -4.60, to the thorn itself by -5.36. From plate F on it is a gently bent face (`dip` in `br_pil.py`): it goes through the head of the one thorn we aim at (its middle: 0), down its neck and along the middle of the measured branch, so that head, neck and branch are one gold section and stay joined; the neighbours are cut by the same face over the whole field. Where the measured branches dive deeper, the face goes down with them, so none of them ends in the air. The measured cell and the tissue about it are taken down to that same face from lw -5.12 on, first at the thorn, then outwards (`BR.sink`), so there is no moment at which a hole opens.

**Its light** is laid on once, when the pictures are packed (`relit` in `br_wall.py`), so it costs a headset nothing: one lamp from the upper left on every rise and fall, shade in the seams and hollows, a thin rim of light on what is round, and the shadow that the measured cell throws on the cut (rays against its own mesh). Then, from the finest picture up, the coarser one takes the light of the finer one place by place (`tie`, `even_tone`), so no plate shows as a patch in the next. While one looks, a lamp that stays with the place lets the cut go into the dark away from the middle (`uPool_`, `uLamp` in `br_block.js`).

**How it stands in space.** One net of corners ("the depths") over all one sees, and before it a net a plate (F to J, unbroken: `whole` in `br_wall.py`), thinned by its heights. Where the finer net begins, the coarser one dives under it, and both show the same colour there; so no edge is cut out and nothing is thrown away: past the last air (lw -3.8) the shaders hold no `discard` (a graphics chip then shades every hidden layer too), the nearest is drawn first. Deep inside the wall bends round the seat like a bowl.

**Everything here is grown by us.** Nothing of it is a person's tissue. What the numbers follow:

| What | Ours | After |
| --- | --- | --- |
| Thickness of the rim | 2.9 mm | hand area of the human motor cortex, 2.7 to 4 mm by region and method |
| Layers (share of depth) | I to .095, II .175, III .50, IV .575, V .77, VI 1 | area 4 has a layer IV, thin and hard to tell: Garcia-Cabezas and Barbas, Eur J Neurosci 39 (2014) 1824 |
| Cells a cubic millimetre in the cut's picture (thousands; their mean half width, um) | I 2 (3.6), II 46 (5.2), III 19 (7.4, growing with the depth), IV 74 (4.1), V 9.5 (10.2), VI 21 (6.4); small glia besides, 8 to 16, in the white core 46 | the order of the layers in Nissl plates; the contrast between them is drawn stronger than it is in area 4 |
| Bodies | pyramids 14 to 22 um wide, larger ones deep in III, giant (Betz) cells to 60 um and more in V | BA4 Betz cells: PMC7817582; Nissl plates PMC10952528 |
| Trunks | in bundles some 90 um apart, straight up from every large cell | human layer 5 cells: PMC8570452 |
| Small vessels | 6 to 8 um across, some 40 um from one to the next; arterioles come straight down from the skin | standard anatomy |
| Packed felt (tangle, felt, F to H) | thin axons .15 to .3 um, dendrites, thorns, swellings .5 to .9 um, thin sheets of star glia in the corners; 20 nm between any two | dense reconstructions of cortex (Kasthuri 2015, mouse; H01, human): sizes, not their shapes |
| Power stations | two walls, folds; .2 to .4 um across, 1 to 3 long | electron micrographs |
| The touch | dark density 30 to 45 nm deep along .5 um, straight parallel skins, a docked row of bags and a crowd behind it | electron micrographs |

**The colours** are ours: a rose and umber ground, bodies paler than it (a Nissl stain gives the opposite: dark bodies on a pale ground; the light here comes from the front), the white core a warm ivory; the measured cell and the blue ending on it are the two colours that lead.

**Two ways to make it dearer or cheaper**: the pictures' width (`packed` in `br_wall.py`: 1,200 px for a page, 768 for a headset), the nets' triangles (`t_` there).
