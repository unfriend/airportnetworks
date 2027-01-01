# Inside a fibre of the arm (`sets/mu_cell.js`, `mu_rods.js`, `mu_motor.js`; `models/mu_cell.py`; `data/mu_cell.bin`)

Its own short program (`models/mu_cell.py`; made anew on 31 December 2026), put together from the same parts as the heart's (`models/cell_parts.py`) and drawn by the same makers (`flesh_cell.js`, `flesh_rods.js`; what only the arm has stands there behind `o.arm`). Rods of unequal width, their corners rounded, sway a little together and are a little out of step with one another, as in the electron microscope. The outer layer is broken away in a round, ragged hole; each broken end is a brush of its threads. The edge of every band is a fringe of threads, not a line. What differs from the heart, and why:

| | Heart | Arm | Where from |
| --- | --- | --- | --- |
| A stripe at rest | 2.2 um | 2.6 | `mu_cut.md` |
| Thin threads | 1.0 um | 1.25 | human muscle's are longer than a frog's or a rabbit's; 1.27 is often written, we could not trace it to its paper |
| Rods | 1.1 to 1.9 um, running together | 1.0 to 1.2, cleanly apart, side by side in thousands | electron micrographs, by eye |
| Power plants | a third of the room, in rows | thin, lying across the rods in pairs, one on either side of each Z line; a few along a furrow; some broken open, with packed folds in two skins | Ogata and Yamasaki, The Anatomical Record 1997; 248: 214 to 223 (human limb muscle, [doi](https://doi.org/10.1002/(SICI)1097-0185(199706)248:2<214::AID-AR8>3.0.CO;2-S)), and Cell and Tissue Research 1985; 241: 251 to 256 (rat, [doi](https://doi.org/10.1007/BF00217168)); both read as abstracts, through PubMed |
| The skin's tubes | one a stripe, at the Z line | two a stripe, where the bands meet | textbook, true of mammals |
| The calcium store's sacs | small, here and there, on the one tube | swollen, on either side of each tube | textbook (dyads and triads) |
| Nucleus | in the middle | at the edge | textbook |
| Stepped joint | yes | none | textbook |

The motor protein at the end is packages/muscle's `head`: measured in the **heart's** muscle. The arm's own is its near twin; the card says so.

- **Measured in the Quest 3** (27 December 2026, sixteen places from the opened arm to the motor and to the channel): 90 Hz everywhere, at most three frames missed (at lw -1.75). The most triangles stand at lw -6.4, the crowd of motors: 355,000 an eye then; since 29 December 2026 every front thread has its heads and the most is 249,000 (lw -6.9).
- On the way to the nerve's end the fibre's inside, its rods and the motor are not drawn (`aside`, wings/muscle.mjs): they lie 64 thousandths of a millimetre off.
- **It lies in its fibre's true skin** (`LIE`, sets/flesh_cell.js): the model takes the fibre for a half-round about the fall, but the fibre of `mu_fibre` lies aslant there (one side .6 um lower, the other up to 4 higher). The vertex shader lays all but the rod of the fall and its neighbours to that skin, and what lies past the torn edge .8 um under it: before, rods stood through the whole skin like a dark comb. Who changes the fibre's section (models/mu_cut.py) fits the two numbers there again.
- The calcium store lies in patches with torn edges that grow as one comes nearer: everywhere it was chicken wire. (The paper of 1997 has it round every rod: a net at the pale bands, thinner over the dark ones. That is how a patch looks; that it is missing between them is ours, so that one sees the rods.)
- **What the picture does not reach is not drawn**: the triangles lie in rings round the fall (`G.userData.rings`, sets/flesh_unit.js), and from lw -5.7 on only those within the picture's edge are drawn: 270,000 an eye became 180,000 to 241,000. **From afar (down to -4.72) the same shapes are drawn closed and without the power plants** (`plain` numbers after `all` in the mesh's list of triangles, sets/flesh_unit.js): these are 42,000 of the 97,000 triangles and smaller than a few pixels there. From -4.72 to -4.95 they come up from between the rods (`uGrow`, sets/flesh_cell.js). Whoever changes the order looks at -4.7: once the wrong triangles were left out there, and one saw black holes between the rods.
- **From further off one sees the rods, not their stripes**: past a pixel of .006 to .028 um the bands lose two thirds of their contrast and each rod goes dark at its sides (`far9`). At full strength it was a checked cloth.
- Looked at for look alone: Wellcome Collection B0003815, B0001125, B0003860 (electron micrographs of muscle).
