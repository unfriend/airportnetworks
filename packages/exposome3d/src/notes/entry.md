# One molecule (`sets/entry.js`)

What is measured, what is drawn, and where it comes from. The shapes are carved from atoms by `models/entry.py` (`data/entry.bin`), `models/entry_skin.py`
(`data/entry_skin.bin`) and `models/entry_gate.py` (`data/entry_gate.bin`); the spools of DNA are `genome.bin`'s.

- **The order**: the molecule goes through the cell's skin, into the receptor's pocket, and the receptor goes into the nucleus with its minders (two HSP90, XAP2) still on it.
  It lets go of them there, takes ARNT, and only then grips the DNA.
- **To one scale**: the skin, the receptor with its minders, the gate, the DNA and the polymerase keep one scale (the whole
  picture grows and shrinks, never one thing against another), and so does the molecule from the moment it reaches the skin. Alone at the start it is shown larger. Distances are not to scale.
- **The receptor and its minders**: PDB 8QMO (human AHR with benzo[a]pyrene, two HSP90, XAP2). The molecule comes to rest on the
  measured one, in its measured turn. The window is a slice taken off the front; its pale face is where the receptor's own matter was. Only the part of the receptor that holds
  the molecule is in 8QMO; the rest of it is not shown until it is on the DNA.
- **On the DNA**: PDB 8XS8 (AHR and ARNT on DNA, with the same molecule; its AHR is the pig's, its ARNT human). The receptor's
  shape changes from the first structure to the second as the minders leave: laid over each other the part that holds the molecule differs by 0.07 nm.
  The DNA in the crystal is short; on both sides ideal B-DNA goes on from its last pairs. How the minders come off, and how the receptor's arm, which ran through HSP90, draws in, are drawings.
  At that moment the second structure takes the first one's place, from one frame to the next: its outline changes a little.
- **The gate**: a human nuclear pore, PDB 7R5J (Mosalaganti et al. 2022, the pore as it stands open in a cell), one spoke set round. It has eight; the four
  towards us are left out so that one looks in. Its rings and spokes are measured. Drawn: the threads to the cytosol, the basket, and the two membranes, which turn over
  into one another at the pore (their place is where 7R5J has the parts that sit in them).
- **The threads in the channel** (the FG repeats): each begins where 7R5J has its last known amino acid; its way is a drawing, a chain that settled by itself. Three quarters of those
  of the four spokes are shown. They give way to the complex and close behind it; in a cell they are far quicker.
- **The polymerase**: PDB 5FLM (from cattle). It bends the DNA by about 90 degrees; we draw a gentler dip. The RNA is a drawing: about where it comes
  out, its length and its way are free.
- **The skin**: the last picture of a computed (molecular dynamics) warm sheet of 400 molecules after 300 ns: POPC, POPE, POPS, sphingomyelin, cholesterol and the
  ganglioside GM1. It is laid beside itself and cut askew; the sugars on the inner side are left off, since a cell has them on its outer side only. The mixture is the
  same on both sides, which a real cell's is not. Through it stand the sodium pump (7E1Z), aquaporin (4CSK) and the glucose carrier GLUT1 (4PYP), as the OPM database lays them.
  Its slow waves, and how fast the molecule slips through, are drawings.
- **The rest of the water**: enolase (3B97) and ubiquitin (1UBQ), out of focus; in the nucleus nucleosomes (1AOI, from a frog). Real cells are far fuller.
- **The thread at the end**: see `genome.md`; `genome` begins with the same one (the block `thread` stands alike in both files: change both).

Sources: Protein Data Bank (CC0); OPM for how three proteins sit in the skin (only the turn is used); the sheet of fats: Suman Samantray, Zenodo
10.5281/zenodo.8331752, **CC-BY 4.0, so its author has to be named where the story's sources are**.

Parameters: `entry_slip` (through the skin), `entry_dock` (window open, in, held, closed), `entry_go` (through the gate, minders and all), `entry_free` (the minders go,
inside), `entry_grip` (ARNT, then the DNA), `entry_on` (the gene is read, and out to the thread). All 0: `EXPO.join.bap`; all 1: `EXPO.join.gene`.

Cost, per eye (counted by `cost.mjs`, every second): 4.3 to 5.9 ms; 6 to 16 draws and 59,000 to 139,000 triangles. Not yet measured on a headset.
