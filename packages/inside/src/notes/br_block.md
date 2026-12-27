# `br_block`: the wall of tissue

**What it shows.** The cortex cut open, from the whole crown (28 mm) into one synapse (.19 um), as **one cut face**: eleven pictures one inside the other (`models/br_wall.py`, PLATES Z, A to J), all of the same moist face, as a thick slice of tissue shows it with a lamp from the upper left. A to D by `br_cut.py` (layers, cells' bodies, trunks, sheathed cables, vessels), E to H by `br_pil.py` (the packed felt, cut), I and J, the crowd of proteins, by `br_mol.py` (notes/br_syn.md).

**The cut.** It lies 95 um behind the measured cell's plane (`FACE`) while that cell is what one looks at (its branches run up to 110 um back), and comes up to the thorn between lw -3.85 and -4.55. From plate D on it is a gently bent face (`dip` in `br_pil.py`): it goes through the head of the one thorn we aim at (its middle: 0), down its neck and along the middle of the measured branch, so that head, neck and branch are one gold section and stay joined; the neighbours are cut by the same face over the whole field. Where the measured branches dive deeper (to 64 um at plate D's sides), the face goes down with them, so none of them ends in the air. The measured cell's own mesh is taken down to that same face, first at the thorn, then outwards (`br_cell.js`, uCut), so there is no moment at which a hole opens. Colour and light of the packed felt in plates A to D is plate E's own picture, laid on in patches (`felt.npz`), so the felt of one width is the felt of the next.

**Its light** is laid on once, when the pictures are packed (`relit` in `br_wall.py`), so it costs a headset nothing: one lamp from the upper left on every rise and fall, shade in the seams and hollows, a thin rim of light on what is round, and the shadow that the measured cell throws on the cut (rays against its own mesh). Then, from the finest picture up, the coarser one takes the light of the finer one place by place (`tie`, `even_tone`), so no plate shows as a patch in the next. While one looks, a lamp that stays with the place lets the cut go into the dark away from the middle (`uPool_`, `uLamp` in `br_block.js`).

**Three depths.** In front of the cut the measured cell; bodies the slice left whole, standing half out of it in the round (`before`); bodies cut through, with their nucleus; and dim ones sunk in the slice.

**How it stands in space.** One net of corners ("the depths") over all one sees, and before it a net a plate (B to J, unbroken: `whole` in `br_wall.py`), thinned by its heights. Where the finer net begins, the coarser one dives under it, and both show the same colour there; so no edge is cut out and nothing is thrown away: past the last air (lw -3.8) the shaders hold no `discard` (a graphics chip then shades every hidden layer too), the nearest is drawn first. Deep inside the wall bends round the seat like a bowl.

**Everything here is grown by us.** Nothing of it is a person's tissue. What the numbers follow:

| What | Ours | After |
| --- | --- | --- |
| Thickness of the rim | 2.9 mm | hand area of the human motor cortex, 2.7 to 4 mm by region and method |
| Layers (share of depth) | I to .095, II .175, III .50, IV .565, V .77, VI 1 | area 4 has a layer IV, thin and hard to tell: Garcia-Cabezas and Barbas, Eur J Neurosci 39 (2014) 1824 |
| Cells a cubic millimetre (thousands; their mean half width, um) | I 1.2 (4.6), II 40 (5.9), III 19 (8.6), IV 62 (4.7), V 10 (11), VI 21 (7) | the order of the layers in Nissl plates; the contrast between them is drawn stronger than it is in area 4 |
| Bodies | pyramids 14 to 22 um wide, larger ones deep in III, giant (Betz) cells to 60 um and more in V | BA4 Betz cells: PMC7817582; Nissl plates PMC10952528 |
| Trunks | side by side, straight up from every large cell | human layer 5 cells: PMC8570452 |
| Small vessels | 6 to 8 um across, some 40 um from one to the next; arterioles come straight down from the skin | standard anatomy |
| Packed felt (E to H) | thin axons .15 to .3 um, dendrites, thorns, swellings .5 to .9 um, thin sheets of star glia in the corners; 20 nm between any two | dense reconstructions of cortex (Kasthuri 2015, mouse; H01, human): sizes, not their shapes |
| Power stations | two walls, folds; .2 to .4 um across, 1 to 3 long | electron micrographs |
| The touch | dark density 30 to 45 nm deep along .5 um, straight parallel skins, a docked row of bags and a crowd behind it | electron micrographs |

**The colours** are ours: a deep mauve and umber ground, bodies paler than it (a Nissl stain gives the opposite: dark bodies on a pale ground; the light here comes from the front), the white core a warm ivory; the measured cell and the blue ending on it are the two colours that lead. A few cells stand out silver, as Golgi's stain picks a few.

**Two ways to make it dearer or cheaper**: the pictures' width (`packed` in `br_wall.py`: 1,200 px for a page, 768 for a headset), the nets' triangles (`t_` there).
