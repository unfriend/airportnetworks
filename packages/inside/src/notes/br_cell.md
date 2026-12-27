# `br_cell`: the one nerve cell

**Measured.** The gold cell is real: H01 release, `proofread_104`, cell 4873639924, a pyramidal cell of layer III of the human **temporal** cortex; Shapson-Coe et al., Science 2024, CC BY 4.0. Read from the giver's folder, not copied: `packages/cdk5live/data/neuron.bin` (mesh `hero`; `data/neuron_hi.bin` for making `br_cell.bin`).

**What must be said beside it (and is, in the panel's small print):** the tissue came from another person's operation, unnamed; it is a cell of the temporal cortex shown at a site of the motor cortex.

**Ours.** The turn (half round about its own upright, so that its flat, cut side faces us), its depth (760 um under the skin), its colour and wet light. Body and the stretch about the thorn are drawn over smoothly from the giver's own finer corners (`models/br_cell.py`: filled fields .3, .115 and .04 um fine); the giver's mesh is too coarse at the thorn the way goes through: its neck and a head of true size (.5 um) are grown there. The cell was moved .2 um towards the viewer so that the cut's plane passes through that head. The light that runs along it is ours; it stands for a signal, not for a recording.

**Its way into the wall.** From lw -4.6 on its skin is taken down to the wall's cut face (`uCut` in `br_cell.js`; the face's height round the thorn, `dip` in `br_pil.py`: array `lie` in `br_cell.bin`), first at the thorn, then outwards: what stands higher sinks straight away from the eye, so its outline never moves, and the gold section on the wall is what is left. The branch we go along is a shade warmer from the body to the thorn (`path`): ours.

**Its touch points** (for the network at a cell's size): 10,893 incoming synapses found on it (`incoming` in the giver's head), 900 of them as places: `neuron.bin`, array `syn` (900 x 3, float32, the giver's units), `way` (3,655 x 4: x, y, z, next: the way to the body), `from` (where each begins on it). In the block's micrometres: `SETS.br_cell.touch()`; into the branch's metres: `BR.of(x, y, z)`. The way goes to touch point 339.
