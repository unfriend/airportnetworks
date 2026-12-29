# `br_cell` and `br_grove`: the one nerve cell, and what stands round it

**Measured.** The gold cell is real: H01 release, `proofread_104`, cell 4873639924, a pyramidal cell of layer III of the human **temporal** cortex; Shapson-Coe et al., Science 2024, CC BY 4.0. Read from the giver's folder, not copied: `packages/cdk5live/data/neuron.bin` (mesh `hero`; `data/neuron_hi.bin` for making `br_cell.bin`).

**What must be said beside it (and is, in the panel's small print):** the tissue came from another person's operation, unnamed; it is a cell of the temporal cortex shown at a site of the motor cortex.

**Ours.** The turn (half round about its own upright, so that its flat, cut side faces us), its depth (760 um under the skin), its colour and wet light, and how it is drawn (`models/br_gold.py`): the branches as smooth ropes along the tracing's own middle lines, each as thick as the traced skin is there, never thicker outwards; its thorns, some 5,100, each at the place, of the length and of the size the tracing has it, as a thin neck and a round head; the body and the roots of its branches as one filled, smooth solid; within 15 um of the one thorn, ropes and thorns as one skin (`arm`). The traced skin itself is in slices .03 um thick, with holes and steps, and is not shown any more. At the thorn the way goes through, neck and head (.5 um) are ours. The cell was moved .2 um towards the viewer so that the cut's plane passes through that head. The light that runs along it stands for a signal, not for a recording.

**From afar to close.** Gold from lw -2.3 on, one set of lines all the way, so nothing takes over from anything: three sets of triangles, smaller as one comes closer, the thorns from lw -3.4.

**What stands round it** (`br_grove.js`, lw -3.2 to -5.5): ours: pyramidal cells with trunk and branches, each different, other nerve cells, star-shaped glia with fine arms and a foot on a vessel, small round glia, one joined net of the finest vessels (5 to 7 um across, matt, with the kernels of their walls), thin cables. Near ones are pale and clear, far ones take the wall's tone. They come by growing thick outwards from the measured cell and go into the wall as it comes forward; none fades. Crowding is ours: the true number would hide everything (some 20,000 to 30,000 nerve cells a cubic millimetre).

**The packed tissue about the branch** (`models/br_mat.py`, lw -4.06 to -5.5): some 550 thin axons with swellings, dendrites with thorns and sheathed cables as bodies, pushed apart from the measured cell until they lie against its skin, over, under and before it, in five parts (far out, middle, below the branch, about the thorn, what touches). On 18 of its thorns a swelling of another cell's axon is pressed; the blue one is where the way goes. The ends of all go down into the wall.

**Names** (`ways/brain.js`): the measured cell, its neighbour, a support cell, a small blood vessel; at the thorn: a thorn, another cell's axon, the measured branch. The places: `names` in `br_grove.bin`.

**Its way into the wall.** From lw -5.12 on (`BR.sink` in `br.js`, one rule for the cell and the tissue) what stands higher than the wall sinks straight away from the eye, first at the thorn, then outwards, so its outline never moves, and the gold section on the wall is what is left.

**Its touch points** (for the network at a cell's size): 10,893 incoming synapses found on it (`incoming` in the giver's head), 900 of them as places: `neuron.bin`, array `syn` (900 x 3, float32, the giver's units), `way` (3,655 x 4: x, y, z, next: the way to the body), `from` (where each begins on it). In the block's micrometres: `SETS.br_cell.touch()`; into the branch's metres: `BR.of(x, y, z)`. The way goes to touch point 339.
