# The living cell (a story package, Experiments)

A human cell, cut open and modelled in 3D, and in it the map of 13,460 proteins and 141,296 links put back where the
proteins live: which of them can ever meet, which need a door, which run into a wall, and why a line on such a map is a
moment and not a wire. The remake of *Back into the cell* (`packages/ppicell/`, which stays as it is): the same data and
the same judgement, everything drawn anew. Ten chapters (6:03, a synthetic voice), then explore mode: search a protein or
point at its bead, see its homes and its partners, light up a room, open the crowd, the wall and the door.

- **Made by**: the app's authors, with the interactome of Jörg Menche and colleagues.
- **Data**, all taken from `packages/ppicell/` at build time (its README has each source, licence and what is still to
  confirm; nothing is copied by hand):
  - the interactome: J. Menche et al., Uncovering disease-disease relationships through the incomplete interactome,
    Science 347, 1257601 (2015), Data S1. Used with Jörg Menche's permission.
  - the addresses: the Human Protein Atlas's subcellular locations (proteinatlas.org).
  - the sides of a membrane: UniProtKB/Swiss-Prot 2026_04 (CC BY 4.0). The complexes: the EBI Complex Portal (its terms
    are still to be confirmed before `main`, as for *Back into the cell*).
- **Which links can be** is this story's own judgement from those addresses, and the story says so.
- **A sample is drawn**: 7,200 of the map's links in the first chapter, 960 of the judged ones at home (560 that can be, 250 that
  need a door, 150 that cannot be: the rare ones shown more often than they are); one protein's own links are all drawn. The
  numbers in the text count every link. Where a protein stands in the map means only its community, never a distance.
- **Shapes**: Protein Data Bank entries (public domain, CC0), each made into a surface by `src/models/mols.py`: 4UG0
  (ribosome), 6MSB (proteasome), 7LUM (TRiC), 5FWK (HSP90), 1T5A, 1U8F, 4ALD, 1I10, 3B97, 2XE7, 1HTI (seven enzymes of
  the sugar pathway), 1QJB (14-3-3), 1UBQ (ubiquitin), 1EHZ (tRNA), 5OOE (actin), 6DPU (microtubule), 1GRI (GRB2), 3NJP
  (EGFR outside, with EGF), 2GS6 (EGFR's kinase), 1XD2 (SOS with RAS), 2SHP (SHP2), 2CBL (CBL), 1NFI (RELA
  with p50; the inhibitor in the crystal left out), 1QGK (importin beta), 7E1Z (the sodium pump), 4PYP (GLUT1), 1HZH (an antibody), 1AO6
  (albumin), 2CV5 (nucleosome), 7R5J (the nuclear pore). Where a protein stands in a membrane: OPM (M. A. Lomize et al.,
  Nucleic Acids Research 40, D370, 2012).
- **What is made by hand**: the cell itself (`src/models/cell.py`, after volume electron microscopy of whole HeLa cells:
  L. Heinrich et al., Nature 599, 141, 2021), who stands where in the crowd, at the wall and round the pore, the threads,
  the sugars, the fat molecules, and every protein's exact spot inside its room. No patient or donor data anywhere.
- **Not to one scale**: in the whole cell the membranes, the sheets, the pores, the ribosomes, the microtubules and the
  vesicles are larger than life, and so are the outer wall's fingers and the centrioles, so that they can be seen (the numbers: `src/models/cell.py`). Each close-up (the crowd,
  the wall, the pore) is in one scale.

Its sources are `src/` (`src/README.md` says what each file is for).
