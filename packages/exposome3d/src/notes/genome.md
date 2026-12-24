# Your genes (`sets/genome.js`)

What is measured, what is drawn, and where it comes from.

- **The chromosomes**: one of each, 1 to 22, X and Y, at one scale (249 million letters are 1.2 units), all centromeres at one height and pinched
  where they are (GRCh38). How each is wound, round an axis and in small loops, is a drawing after what is known (loops on a scaffold);
  the thread is far too thick for its length, and a real cell has two of most.
- **The genes**: a bead each, at its real place along the thread (GRCh38). The thread that we come on is chromosome 15 at CYP1A1;
  the chromosome is turned so that this gene faces us.
- **What is lit**: the genes a substance touches in the story's table (`EXPO.genes()`, from CTD): benzo(a)pyrene, raspberry ketone with its three,
  CASP3 with its 1,701 substances (one thread each, none left out), diethylstilbestrol and zearalenone. The light runs out from CYP1A1 by
  distance; that says nothing about time in a cell.
- **CASP3's tail**: where a substance stands and the turn of its thread are free; the colours are the substances' groups. The 64 nearest are
  drawn atom by atom, the others as a point.
- **Caspase-3**: PDB 2DKO (CC0), beside its gene, very much larger than the chromosomes' scale.
- **The spools on the thread at the start**: see `entry.md`. They end where the thread is wound up: a drawing, not a count.

Parameters: `genome_all` (wound up), `genome_bap` (the followed substance's genes; `genome_who` says whose), `genome_few`, `genome_gene`,
`genome_casp`, `genome_two`. All 0: `EXPO.join.gene`; all and two at 1: `EXPO.join.pair`.
In explore mode the set shows the substance found (`api.show`), and a gene can be pointed at and pressed (`api.pick`, 0.2 ms).

Cost, per eye (counted by `cost.mjs`): 4.1 to 6.6 ms, the dearest at 151 s (CASP3's threads, 0.9 layers); 5 to 10 draws, up to 140,000 triangles.
Not yet measured on a headset.
