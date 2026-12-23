# atp: the ATP synthase

The set `sets/atp.js`, its data `data/atp.bin`, written by `models/atp.mjs`.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the human machine in four states: every shape, place and touch; the head's three states, the hinge of the betas, the bend of the side stalk | PDB 8H9S, 8H9T, 8H9U, 8H9V; Lai et al., Molecular Cell 2023, doi 10.1016/j.molcel.2023.04.029 | CC0 |
| the two helpers, ATPAF1 and ATPAF2 | AlphaFold Protein Structure Database (predicted shapes) | CC BY 4.0 |
| ATP, ADP and phosphate, atom by atom | the ligands in 8H9S | CC0 |
| how the sheet lies on the machine | OPM, Lomize et al.: only looked at, to set the height and the tilt | see OPM |
| complexes I, III and IV further off | PDB 5XTD, 5XTE, 5Z62, laid in the sheet by OPM's files | CC0; OPM |
| the crowd | PDB 2DFD (malate dehydrogenase), 5UZQ (citrate synthase), 1ZMD (dihydrolipoamide dehydrogenase), 1ACO (aconitase, from cattle), 3ZCF (cytochrome c) | CC0 |

Credit line: *PDB 8H9S, 8H9T, 8H9U, 8H9V (Lai et al., Molecular Cell 2023); ATPAF1 and ATPAF2 from AlphaFold DB (CC BY 4.0); membrane drawn.*

Measured from the files, not chosen: 61 pairs of chains touch (3,304 pairs of residues under 0.5 nm); 426 of these touches are the threads. The
ring has eight copies, so eight protons and three ATP a turn. Chain J, the inhibitor IF1, is left out: with it the motor would stand still.
The two half ways of a proton through a are the roomiest found between the atoms, from either side of a's arginine to the water (`WAYS`).

## What is drawn, or simplified

- **The membrane.** The ridge of a fold, a smooth round crest beyond the ring and the same fall on both sides, as the maps of Hahn et al. (2016) and Jiko
  et al. (2015) show; the exact curve is ours. Every lipid is beads: at the cut a head, a waist and two tails settled among each other, near the machine
  a head of two, further off one. It is cut open towards the viewer; no real membrane is.
- **The rows.** The enzyme stands in V-shaped pairs along the ridge (Strauss et al. 2008), each from 8H9S as lumps the size of a few residues, coarser
  further back. Their distance and the angle over the crest are drawn. One shape stands for all of them.
- **The motion.** Real: which way it turns (seen from below: clockwise), steps of an eighth, the head's three states one after the other, where the
  sites are, an ATP a third of a turn. Drawn: the way between two measured states is a straight blend; the open beta opens 1.18 times as far as measured;
  the overshoot of a step, the spring and the small tremble. About a hundred turns a second in life.
- **The protons** are beads of light, far larger than a proton, one file of them: one gets on and one gets off at each step. A carried one rides proud
  of the ring at the height of its glutamate (Glu58), so that it is seen; in life it sits inside. The thread through a shines through a.
- **ATP, ADP and phosphate** are drawn 1.5 times too large. An ATP waits a moment at the mouth of its site, then leaves; the path is drawn.
- **The assembly.** The order is a believable one (ring and a, shaft, side stalk, head, cap; the helpers hold a beta and an alpha and leave: Wang et al.
  2001). The paths, and where exactly the helpers hold on, are drawn. In life it goes by half-built modules.
- **Colours** are by role: alpha rose, beta brick, shaft blue, the ring's eight in two blues by turns and one cream (a mark, so that the turning can be
  followed; it is no different), a lavender, side stalk sand, cap ochre, the unnamed small ones grey. No protein has a colour.
- **The atoms' balls** are light only: the surface is a mesh of a smoothed molecular surface, and the direction from the nearest true atom (a picture in space
  the set draws at load, `SETS.atp.atoms`, 11 MB) bends the light on it.

## The network

A thread is a touch of two residues. All the threads of two parts run in one cable. As it closes, copies of one protein go to one node: three alphas, three
betas, and the ring's eight. These eight are alike and come from three genes; which copy is whose is not known, and the split drawn (three, four and
one) is a choice made so that the genes' links come out as the interactome has them. Thirteen nodes, 21 links: 19 are touches in 8H9S; the two of the helpers
(ATPAF1 to beta, ATPAF2 to alpha, Wang et al. 2001) are not in that structure and are drawn broken. The seven unnamed parts are smaller, dimmer nodes.

## For the hall of proteins in `dna`

`data/atp.bin` holds a mesh a gene symbol, and `meta.hall` has thirteen rows `{ sym, mesh, q, c, scale }` in the order of `FUTURE_DATA.atp`: a point p of the mesh
stands at `join.part(k) + turn(q, (p - c) * scale)`. The three c genes share the mesh `ATP5MC1` (they give the same protein), each turned a little otherwise.
`dna` goes through `meta.copies` in the file's order for its quiet tints, with the first colours (`OLD` in the set): keep the order, and change `OLD` in both or in
neither. While `atp_colour` is 0 the atoms' light is off, so that the thirteen look as `dna` leaves them.

## Where the eye may stand

- The haze is measured from the machine, not from the eye (`HAZE`): seen from further off (a phone's upright picture) nothing is swallowed.
- On the page the rows and the crowd draw in while one looks from behind them (`uBack`); never in a headset, where they stay.
- Over a room (AR) the rows, the complexes and the crowd are left out and the sheet ends sooner, bead by bead.

## Making the data again

Put the files above into `$FUTURE_SRC/atp/` (`crowd/` for the crowd and the OPM files), the two helpers into `$FUTURE_SRC/dna/alphafold/`, then
`FUTURE_SRC=<folder> node packages/future/src/models/atp.mjs` (about a minute; `--cache <folder>` keeps each stage, `--fresh <stage,stage>` makes these again).

## Numbers

Story views: 40,000 triangles and 3 draws in the hall, at most 130,000 while it is built, 126,000 and 8 draws running, 83,000 as threads, 3,000 as the
thirteen nodes; 993 kB zipped. The machine is 75,000 of these, 21,084 beads 42,000. `update` 0.03 to 0.09 ms, a load step at most 8 ms, the set itself 14 ms (on an
idle desktop processor). Estimated cost at most 51 per cent of a headset's frame, 62 while the next set comes in (`cost.mjs`).

## Weak

- Not seen in a headset: frame time, the light of the atoms at arm's length, the overshoot of a step.
- Closer than about half a metre the machine's outline shows its triangles, and the surface looks modelled rather than atomic.
- From behind, in a headset, the next pair of the row stands before the machine.
- Small overlaps (up to 0.6 nm, a side chain or two) for an instant while the parts come in.
- One level of detail for the machine, so far away it costs as much as near.
