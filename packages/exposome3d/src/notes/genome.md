# Your genes (`sets/genome.js`)

What is measured, what is drawn, and where it comes from.

- **The chromosomes**: one of each, 1 to 22, X and Y, at one scale (249 million letters are 1.2 units), in two rows, 1 to 11 above and 12 to Y below, each row on
  an arc round the viewer, its centromeres at one height and pinched where they are (GRCh38). How each is wound, leans and bows is a drawing after what is known
  (loops on a scaffold), a little different for each; the thread is far too thick for its length, and a real cell has two of most. The colours only tell neighbours apart.
- **The genes**: a bead each, at its real place along the thread (GRCh38): 22,699 of the 25,579 genes in the story's table, 88.7 %, could be placed. The others are not drawn,
  but they are in the numbers told. The thread that we come on is chromosome 15 at CYP1A1; the chromosome is turned so that this gene faces us.
- **The thread at the start** (`models/genome_thread.py`, `data/genome.bin`): nucleosomes from PDB 1AOI (from a frog), 146 pairs of letters round each, 188 from one to the
  next. Sizes, windings and the lengths between are measured, the way of the whole is a drawing. It lies bare at the gene, as it does where a gene is being read. The
  picture then draws back to the chromosome; that step is not to scale.
- **What is lit**: the genes a substance touches in the story's table (`EXPO.genes()`, from CTD): benzo[a]pyrene, raspberry ketone with its three (AR, DDIT3, GADD45A, named from the
  table), CASP3 with its 1,701 substances (one thread each, none left out), diethylstilbestrol and zearalenone. The light runs out from CYP1A1 by
  distance; that says nothing about time in a cell.
- **CASP3**: chromosome 4 is lifted out of its row and leaned so that the gene is in the middle; the gene keeps its place on it. Where a substance stands and the turn of
  its thread are free; the colours are the substances' groups. 54 are drawn as balls and sticks, the others as a point.
- **Caspase-3**: PDB 2DKO (CC0), beside its gene, very much larger than the chromosomes' scale.

Parameters: `genome_all` (wound up), `genome_bap` (the followed substance's genes; `genome_who` says whose), `genome_few`, `genome_gene`,
`genome_casp`, `genome_two`. All 0: `EXPO.join.gene`; all and two at 1: `EXPO.join.pair`.
In explore mode the set shows the substance found (`api.show`), and a gene can be pointed at and pressed (`api.pick`, 0.2 ms).

Cost, per eye (counted by `cost.mjs`, every second): 4.3 to 6.4 ms, the dearest at 155.5 s (CASP3's threads); 5 to 11 draws and 53,000 to 132,000 triangles.
Not yet measured on a headset.
