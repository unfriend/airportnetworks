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
| what drifts in the water | PDB 2DFD (malate dehydrogenase), 5UZQ (citrate synthase), 1ZMD (dihydrolipoamide dehydrogenase), 1ACO (aconitase, from cattle), 3ZCF (cytochrome c) | CC0 |

Credit line: *PDB 8H9S, 8H9T, 8H9U, 8H9V (Lai et al., Molecular Cell 2023); ATPAF1 and ATPAF2 from AlphaFold DB (CC BY 4.0); membrane drawn.*

Measured from the files, not chosen: 61 pairs of chains touch (3,304 pairs of residues under 0.5 nm): the links of its network. The
ring has eight copies, so eight protons and three ATP a turn. Chain J, the inhibitor IF1, is left out: with it the motor would stand still.
The two half ways of a proton through a are the roomiest found between the atoms, from either side of a's arginine to the water (`WAYS`).

## What is drawn, or simplified

- **The membrane.** The ridge of a fold, a smooth round crest beyond the ring and the same fall on both sides, as the maps of Hahn et al. (2016) and Jiko
  et al. (2015) show; the exact curve is ours. About 4,900 lipids, two leaflets. At the cut each has a head and two tails settled among each other and
  against the machine (six places a tail, one round strand); further in only the head is seen. A head is one draw: four balls round its middle, one of them its
  phosphate, laid out by a chance number (`vA0` to `vA3`). The cut goes straight through the machine's foot, so that ring and side stalk stand in the sheet
  and not before it; no real membrane is cut.
- **How it comes.** Finished, from 64 nm behind, out of the haze (`uSlide`), and closes round the ring and a, which stand there first; the same way back when the
  machine becomes a network. Never lipid by lipid.
- **The neighbours.** The other half of the pair on the right, two more pairs behind along the ridge (Strauss et al. 2008), complexes I and III, and twelve
  proteins of the matrix and of the space below, all one mesh (`around`), each a soft surface of its measured atoms, dim, in the haze. Their distance and the
  angle over the crest are drawn. One shape stands for all the synthases.
- **The water** is 420 faint specks of light (`FX.glow`), most of them deep, thick in a few places and nearly none in others.
- **The motion.** Real: which way it turns (seen from below: clockwise), steps of an eighth, the head's three states one after the other, where the
  sites are, an ATP a third of a turn. Drawn: the way between two measured states is a straight blend; the open beta opens 1.18 times as far as measured;
  the overshoot of a step, the spring and the small tremble. About a hundred turns a second in life.
- **The protons** are beads of light, 0.23 nm across (a third of what they were; a proton is far smaller still). About 84 wait below, in a crowd, and a handful drift
  above: that difference drives the machine. One gets on and one gets off at each step. A carried one sits half in the ring at the height of its glutamate (Glu58).
- **Subunit a is cut open** while the machine runs (`atp_flow`): the mesh `gate` is a and the 6.8PL with the wall before the two half ways taken off towards you, a real
  face with its own light; each of its points knows its place on the whole surface, and sinks in from there. The lower way is followed to a's own mouth
  and from there straight down, 0.4 nm and more from any atom.
- **ATP, ADP and phosphate** are drawn 1.5 times too large. An ATP waits a moment at the mouth of its site, then leaves; the path is drawn.
- **The assembly.** The order is a believable one (ring and a, shaft, side stalk, head, cap; the helpers hold a beta and an alpha and leave: Wang et al.
  2001). The paths, and where exactly the helpers hold on, are drawn. In life it goes by half-built modules.
- **Colours** are by role: alpha rose, beta brick, shaft blue, the ring's eight in two blues by turns and one cream (a mark, so that the turning can be
  followed; it is no different), a lavender, side stalk sand, cap ochre, the unnamed small ones grey. No protein has a colour.
- **The atoms' balls** are light only: the surface is a mesh of a smoothed molecular surface, and the direction from the nearest true atom (a picture in space
  the set draws at load, `SETS.atp.atoms`, 11 MB) bends the light on it.

## The network

A node of light in each part, at the residue nearest to its middle (`meta.middle`), and one link for each of the 61 pairs of chains that touch, wider the more residues
touch (a square root). The parts move apart a little (`APART`, a third of the way they once went) and go to dim bodies; along your own line of sight the bodies
stand further off and the nodes nearer than they are, so every node is seen where it is. The two helpers come back with a broken link (ATPAF1 to beta, ATPAF2 to
alpha, Wang et al. 2001): that contact is not in this structure.

As it closes, copies of one protein come to one node, and every node goes to its own protein's place in the map (`D.place`, as `net` has it), at the size and
colour `net` gives it, so that the map's own fifteen take over unseen. Those that stand elsewhere in the map (alpha, gamma, ATP5MC3, ATPAF2) or not in it at all
(ATP5MC2, 6.8PL) end in a partner's node. The map lights its fifteen only as these land (`net_atp` from 153.5 s): one cluster, never two.

## For the hall of proteins in `dna`

`data/atp.bin` holds a mesh a gene symbol, and `meta.hall` has thirteen rows `{ sym, mesh, q, c, scale }` in the order of `FUTURE_DATA.atp`: a point p of the mesh
stands at `join.part(k) + turn(q, (p - c) * scale)`. The three c genes share the mesh `ATP5MC1` (they give the same protein), each turned a little otherwise.
`dna` goes through `meta.copies` in the file's order for its quiet tints, with the first colours (`OLD` in the set): keep the order, and change `OLD` in both or in
neither. While `atp_colour` is 0 the atoms' light is off, so that the thirteen look as `dna` leaves them.

## Where the eye may stand

- The haze is measured from the machine, not from the eye (`HAZE`): seen from further off (a phone's upright picture) nothing is swallowed.
- On the page what stands round the machine draws in while one looks from behind it (`back`); never in a headset, where it stays.
- Over a room (AR) only the other half of the pair is there; the sheet ends sooner, lipid by lipid, and comes as a whole out of the room itself, a short way.

## Making the data again

Put the files above into `$FUTURE_SRC/atp/` (`crowd/` for the crowd and the OPM files), the two helpers into `$FUTURE_SRC/dna/alphafold/`, then
`FUTURE_SRC=<folder> node packages/future/src/models/atp.mjs` (about a minute; `--cache <folder>` keeps each stage, `--fresh <stage,stage>` makes these again).

## Numbers

Story views (a headset's eye): 41,000 triangles and 4 draws in the hall, 139,000 and 9 draws while it is built, 137,000 and 11 running, 76,000 and 7 as
a network, 1,000 as nodes alone; 1,302 kB zipped. The machine is 75,000 of these, the neighbours 32,000, 5,600 heads 11,000, 686 tails 11,000.
`update` 0.04 to 0.09 ms on the cloud machine. Estimated cost 4.0 to 6.1 ms of 11.1 (`cost.mjs`), 6.3 while the map comes in.

## Weak

- Not seen in a headset: frame time, the light of the atoms at arm's length, the overshoot of a step.
- Closer than about half a metre the machine's outline shows its triangles; the neighbours' do sooner (they are far off and dim).
- The lipids' tails are plain bent strands: no double bonds, one length.
- From behind, in a headset, the next pair of the row stands before the machine.
- Small overlaps (up to 0.6 nm, a side chain or two) for an instant while the parts come in.
- One level of detail for the machine, so far away it costs as much as near.
