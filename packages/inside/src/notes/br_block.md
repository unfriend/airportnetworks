# `br_block`: the wall of tissue

**What it shows.** The tissue close to, from a tenth of a millimetre into one synapse (.19 um). First two pictures that meet themselves at all four sides (`models/br_felt.py`), worn by the wall behind the bodies: the **tangle** (256 um: bodies of cells of every size and tilt, glia, small vessels among a mat of branches; from lw -3.35, in `br_rim.bin`, both by the cut across the fold and by this wall) and the **felt** (52 um: the mat itself; lw -4.30 to -4.62), laid twice at two sizes so that no repeat shows. They are the far layer only: before them stand real bodies (notes/br_cell.md). Then **one cut face**: pictures one inside the other, all of one drawing (`models/br_sect.py`, PLATES F 52, G 21, H 8.6, I 3.9, J 1.8, K .84 um across), from lw -5.13. `br_pil.py` and `br_wall.py`, which grew this tissue before, no longer make any plate (kept: `br_wall.py`'s helpers, the felt).

**A real section.** The tissue on the cut is one section (number 1148) of a volume of mouse cortex in the electron microscope: N. Kasthuri and others, Cell 162 (2015) 648, open data, ODC-By 1.0. Its outlines are found on the authors' own picture of the membranes and their own labels (watershed), and coloured by us by kind: thin axons blue grey, dendrites rose, glia green, power stations brown, myelin dark. It is laid so that its own large dendrite is the lower gold branch. Where it has nothing (its edge), another part of the same section is moved in, whole profiles at a time. **Drawn in by us** after electron micrographs: the gold branches' insides where they were missing, the thorn, the blue ending and all that is in the two, and the gap. Before this the tissue was grown on a computer; it had brown pools between the profiles and thick bevelled seams, and no one took it for tissue.

**The cut.** It lies 150 um behind the measured cell's plane while that cell is what one looks at, and comes up behind the branch between lw -4.12 and -4.60, to the thorn itself by -5.36. It is nearly level (`face()` in `br_sect.py`, kept as `lie` in `br_cell.bin`) and goes through the head of the one thorn we aim at, its neck and its branch, which stay joined. **It comes as one straight edge** that runs over the whole field from one side to the other between lw -5.135 and -5.37 (`BR.edge`): behind the edge the section, before it the bodies, which are laid down flat to the section as the edge reaches them (`BR.sink`). Before this a round disc opened in the tangle like a porthole and one flew into that.

**Its light** is in the drawing: the section's own greys, softened, over the colour of the kind. No lamp, no normals: a section is flat, and bevels made it look like leather.

**How it stands in space.** One net of corners ("the depths") over all one sees, and before it a plain sheet a plate (F to L). Where the finer net begins, the coarser one dives under it, and both show the same colour there; so no edge is cut out and nothing is thrown away: past the last air (lw -3.8) the shaders hold no `discard` (a graphics chip then shades every hidden layer too), the nearest is drawn first. Deep inside the wall bends round the seat like a bowl.

**Everything here is grown by us.** Nothing of it is a person's tissue. What the numbers follow:

| What | Ours | After |
| --- | --- | --- |
| Thickness of the rim | 2.9 mm | hand area of the human motor cortex, 2.7 to 4 mm by region and method |
| Layers (share of depth) | I to .095, II .175, III .50, IV .575, V .77, VI 1 | area 4 has a layer IV, thin and hard to tell: Garcia-Cabezas and Barbas, Eur J Neurosci 39 (2014) 1824 |
| Cells a cubic millimetre in the cut's picture (thousands; their mean half width, um) | I 2 (3.6), II 46 (5.2), III 19 (7.4, growing with the depth), IV 74 (4.1), V 9.5 (10.2), VI 21 (6.4); small glia besides, 8 to 16, in the white core 46 | the order of the layers in Nissl plates; the contrast between them is drawn stronger than it is in area 4 |
| Bodies | pyramids 14 to 22 um wide, larger ones deep in III, giant (Betz) cells to 60 um and more in V | BA4 Betz cells: PMC7817582; Nissl plates PMC10952528 |
| Trunks | in bundles some 90 um apart, straight up from every large cell | human layer 5 cells: PMC8570452 |
| Small vessels | 6 to 8 um across, some 40 um from one to the next; arterioles come straight down from the skin | standard anatomy |
| Packed felt (tangle and felt only) | thin axons .15 to .3 um, dendrites, thorns, swellings .5 to .9 um, thin sheets of star glia in the corners; 20 nm between any two | dense reconstructions of cortex (Kasthuri 2015, mouse; H01, human): sizes, not their shapes |
| Power stations | two walls, folds; .2 to .4 um across, 1 to 3 long | electron micrographs |
| The touch | dark density 30 to 45 nm deep along .5 um, straight parallel skins, a docked row of bags and a crowd behind it | electron micrographs |

**The colours** are ours: a rose and umber ground, bodies paler than it (a Nissl stain gives the opposite: dark bodies on a pale ground; the light here comes from the front), the white core a warm ivory; the measured cell and the blue ending on it are the two colours that lead.

**To make it dearer or cheaper**: the pictures' width (`pack` in `br_sect.py`: 1,536 px for a page, 1,280 for a headset). Behind the molecules lies plate L: K's window without the things that stand before it as bodies (notes/br_syn.md).
