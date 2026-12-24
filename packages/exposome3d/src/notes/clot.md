# The clot and its brake (`sets/clot.js`)

What is measured, what is drawn, and where it comes from.

- **The net** (`models/clot_net.py`): long, gently bowed fibres of four thicknesses that fork, zip together side by side, slide round
  the cells they meet and end only on another fibre or out of sight. Sizes to one scale: a red cell is 7.8 micrometres across. The
  fibres are 80 to 300 nanometres thick, the thick end of what is measured. The build says how deep any fibre lies in a cell as drawn
  (0.0014; a fibre is 0.0024 to 0.0092 thick). Compared by eye with scanning electron micrographs of clots; none is shipped.
- **Red cells**: Evans and Fung's measured outline, bent and dented where fibres and neighbours press; the fifteen in the heart of the
  clot squeezed to the many-sided form they have in a clot that has pulled itself together.
- **The brake** (`models/clot_brake.py`), all at 0.04 a nanometre: thrombin and antithrombin from PDB 1TB6 in the pose they have
  there; antithrombin's loop (residues 379 to 397) ends in thrombin's active site. The enzyme in 1TB6 is a stilled mutant (S195A), and
  the sugar there a synthetic one, so the long heparin chain is drawn: 26 of heparin's own sugar pairs (PDB 1HPN), about 15
  kilodaltons, laid over the two sites.
- **The ropes behind it** are fibrin fibres close to: bundles of twisted protofibrils (drawn 7 nanometres thick; about 10 are measured), dark and light every
  22.5 nanometres in step across the bundle, half the length of a fibrinogen, as stained fibres show it. They are at .0035 a nanometre,
  about an eleventh of the molecules' scale: at one scale a fibre would fill the room. Their twist is stronger than measured.
- **Drawn, not measured**: the paths, the loop's swing, and the thread from the gene to the brake ("this gene is its plan"). That the net
  begins at the platelets and at eighty places between them is our simplification, and so is a platelet as a small star that fibres
  only touch: in a real clot platelets give the surface on which thrombin is made, hold the fibres and pull. Two protofibrils run from
  the enzyme's site to the rope: "it spins the threads" as a picture. Really thrombin clips fibrinogen, and the pieces then join by
  themselves. When the brake is on, the two let go.
- **What the other three touch**: the data links substances to genes and their products, not to a place on a protein. So their threads go
  to a piece of DNA at the molecules' scale, some 180 pairs of letters of a gene of about 13,500, SERPINC1, and one more thread leads
  from there to the brake. In the group of 21, five touch SERPINC1.
- **The heparin in the row** is the synthetic five-sugar piece that antithrombin holds.
- **The newcomer** is nobody: a made-up shape in clay, so that it cannot be taken for a real substance.
- **The last strand and the drop**: a fibre lifts out of the net, sags and turns to silk; the drop is `sets/web.js`'s own water. It holds
  this net upside down (`models/clot_behind.webp`, our own picture of the view `mesh`, bent by the shader as a ball of water bends
  light), then the web's wood. If the web's water changes, change `WATER` here too. The red ground turns to a cool dark (`MOODS`).

Parameters: `clot_net`, `clot_cells`, `clot_row` (1: the four step aside), `clot_deep` (0 the net, 1 the molecules), `clot_brake`,
`clot_touch`, `clot_stir` (a wave through the net), `clot_new`, `clot_out`. All 0: `EXPO.join.four`; `clot_out` 1: `EXPO.join.drop`.
