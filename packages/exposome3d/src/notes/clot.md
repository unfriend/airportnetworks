# The clot and its brake (`sets/clot.js`)

What is measured, what is drawn, and where it comes from.

- **The net** (`models/clot_net.py`): fibrin grown from platelets by tips that branch, meet and join, then pulled taut round the cells.
  Three fibres meet at nearly every joint, as in real clots. Sizes to one scale: a red cell is 7.8 micrometres across. The fibres are 80
  to 300 nanometres thick, the thick end of what is measured. A fibre may press a groove into a cell; the build says how deep any fibre
  lies in a cell as drawn (0.001, less than its own thickness), and none goes through one.
- **Red cells**: Evans and Fung's measured outline, dented where fibres and neighbours press.
- **The brake** (`models/clot_brake.py`), all at 0.04 a nanometre: thrombin and antithrombin from PDB 1TB6 in the pose they have
  there; antithrombin's loop (residues 379 to 397) ends in thrombin's active site. The enzyme in 1TB6 is a stilled mutant (S195A), and
  the sugar there a synthetic one, so the long heparin chain is drawn: 26 of heparin's own sugar pairs (PDB 1HPN), about 15
  kilodaltons, laid over the two sites. The fibre is fibrinogen (PDB 3GHG), 45 nanometres long, half a rod on from row to row.
- **Drawn, not measured**: the paths, the loop's swing, and the thread from the gene to the brake ("this gene is its plan").
  Thrombin stands free beside the fibre on purpose: once held by fibrin it is partly out of this brake's reach.
- **What the other three touch**: the data links substances to genes and their products, not to a place on a protein. So their threads go
  to a loop of DNA, the gene SERPINC1, and one more thread leads from there to the brake. In the group of 21, five touch SERPINC1.
- **The heparin in the row** is the synthetic five-sugar piece that antithrombin holds.
- **The newcomer** is nobody: a made-up shape in clay, so that it cannot be taken for a real substance.
- **The drop** is `sets/web.js`'s own water, so that nothing changes at the cut.

Parameters: `clot_net`, `clot_cells`, `clot_row` (1: the four step aside), `clot_deep` (0 the net, 1 the molecules), `clot_brake`,
`clot_touch`, `clot_stir` (a wave through the net), `clot_new`, `clot_out`. All 0: `EXPO.join.four`; `clot_out` 1: `EXPO.join.drop`.
