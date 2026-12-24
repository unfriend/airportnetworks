# One molecule (`sets/entry.js`)

What is measured, what is drawn, and where it comes from. The shapes are carved from atoms by `models/entry.py` into `data/entry.bin`.

- **To one scale**: the skin, the receptor with its minders, the DNA, the polymerase and the gate keep one scale (the whole
  picture grows and shrinks, never one thing against another), and so does the molecule from the moment it reaches the skin. Alone at the start it is shown larger.
- **The receptor and its minders**: PDB 8QMO (human AHR with benzo(a)pyrene, two HSP90, XAP2). The molecule comes to rest on the
  measured one, 0.004 nm off. The window is a ball cut out of the surface; its pale face is where the receptor's own matter was.
- **On the DNA**: PDB 8XS8 (AHR and ARNT on DNA, with the same molecule; its AHR is the pig's, its ARNT human). The receptor's
  shape changes from the first structure to the second while it is small and far: laid over each other the part that holds the molecule differs by 0.07 nm.
  The DNA in the crystal is short; on both sides ideal B-DNA goes on from its last pairs.
- **The gate**: the scaffold of a human nuclear pore, PDB 5A9Q, one spoke set round eight times. The fine, moving threads that fill the
  real channel are in no structure and are left out, so ours looks emptier and wider than a real one.
- **The polymerase**: PDB 5FLM (from cattle). It bends the DNA by about 90 degrees; we draw a gentler dip. The RNA is a drawing: about where it comes
  out, its length and its way are free.
- **The skin**: lipids of one common kind (POPC) with cholesterol, laid out by hand, the sheet about 4 nm thick; aquaporin (4CSK) and a glucose
  carrier (4PYP), set into it as the OPM database (Lomize et al.) lays them. The sugars are glucose rings in made-up chains: real ones are mixed.
  How fast the molecule slips through is a drawing.
- **The rest of the water**: enolase (3B97) and ubiquitin (1UBQ); in the nucleus nucleosomes (1AOI, from a frog). Real cells are far fuller.
- **The thread at the end**: DNA round its spools, 2 nm and 11 nm to scale with each other, open at the gene. A drawing; `genome` begins with the same one
  (the same lines stand in both files, as do the loose threads behind, `LOOSE`: change both).

Sources: Protein Data Bank (CC0), OPM for how two proteins sit in the skin (only the turn is used).

Parameters: `entry_slip` (through the skin), `entry_dock` (window open, in, closed), `entry_free` (the minders go), `entry_go` (through the
gate), `entry_grip` (ARNT, then the DNA), `entry_on` (the gene is read, and out to the thread). All 0: `EXPO.join.bap`; all 1: `EXPO.join.gene`.

Cost, per eye (counted by `cost.mjs`): 4.1 to 5.8 ms; 11 to 14 draws and 76,000 to 130,000 triangles, for half a second (92.4 to 92.9 s, the skin leaves as
the receptor comes) 154,000 and 17. Not yet measured on a headset.
