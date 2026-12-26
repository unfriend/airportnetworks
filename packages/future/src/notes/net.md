# The interactome (set `net`)

## What is real, and from where

- The network: 13,460 proteins and 141,296 links between them, Menche et al., *Science* 347, 1257601 (2015), read from
  `packages/ppicell/src/sets/data.js`, which holds it with the authors' permission.
  Credit line: "Interactome: Menche et al., Science 347, 1257601 (2015)".
- The layout is worked out from the links alone (`models/layout.mjs`) and frozen; its ground plan (`flat`) has not changed since
  the first version. Three things in it are ours: the whole map is turned so that the gene of the rare disease (WRN) faces the
  viewer; ATP synthase and WRN are eased to the two places the neighbouring scenes join to (`join.atp`, `join.rare`); and each
  dense community is loosened about its middle, so that its proteins can be told apart (near neighbours stay near).
- The ten groups are real complexes and pathways, by gene symbol (`N.modOf`): the spliceosome, the ribosome, the proteasome,
  the respiratory chain, the mitochondrial ribosome, growth-factor signalling, DNA repair, chromatin remodelling, Mediator,
  immune signalling. They stand together because their proteins hold on to each other, not because we put them there.
- The way out from TP53: real steps along links: 448 partners, 6,265 at two steps, 6,047 at three, 536, 26; 137 proteins
  hang in small pieces of their own and come last. Within a step the light runs along the threads that are drawn.
- TP53 in the first picture is its own folded shape: residues 94 to 292 of AlphaFold DB's model P04637 (CC BY 4.0), the part that folds on
  its own and holds the DNA, all but 14 of its 199 residues above 90 of 100 in how sure the model is. The loose rest is left out. Predicted, not measured. The
  surface is softened (a side chain shows as a swell), 7,600 triangles. The colour, the light inside (each residue's alpha carbon a small
  lamp, baked: `thick`) and the beat are ours: amber, as its bead. It is far larger there than its bead in the map, and closes into it.
- The fourteen first threads are fourteen of its real ones; that they sway, and that a gleam runs out along them, is for the eye.
- ATP synthase: 20 of its proteins are in the map. 15 stand together and are lit, with their 18 nearest neighbours. ATP5F1A,
  ATP5F1C, ATP5MC3, ATP5MK and ATPAF2 stand elsewhere, where their other links are, and stay unlit.
- The rare disease: gene WRN (28 partners), target HDAC6 (65 partners), and the five proteins that touch both (VCP, UBA52,
  RPS27A, UBB, UBC), in gold with their links. The proteins and their partners are real; pairing this gene with this target is
  an illustration.
- The signal: three seeds (POLR2M, PPP1R8, PCBD2); from each a random walk with restart (.25) over all 141,296 links; the
  product of the three, against the number of partners, ranks POLR3F first of 13,460; the next five, ringed, are WDR89, BRF1,
  CDC5L, STC2 and MED26. It lights up in the order of the walk. A real calculation on a made-up patient.
- Immunity: 173 genes in 19 clusters, Guthrie et al., *Science Advances* 9, eadg6375 (2023), table S4, CC BY-NC 4.0. 161 of
  them are in the network of 2015; the other 12 are shown too, without links, and grow in where their cluster stands:
  DNASE1L3 RNASEH2A RNASEH2B RNASEH2C SNEDS TRNT1 TTC7A SLC29A3 G6PC3 SLC37A4 LPIN2 FERMT1. 239 real links run among
  them, 102 inside a cluster. Where two of a cluster have no link but share a partner, a fainter thread says so (141 of them): these
  are not links. Where the clusters stand in the air is ours.

## What is drawn, and what is simplified

- Every protein is a bead, all 13,460 of them, larger with more partners, but never larger than its neighbours leave it.
- Not every link is a thread. A headset draws 16,807 threads (`facts.linksDrawn`) in 41,994 straight pieces: all 448 of TP53's; the
  boughs, a spanning tree that prefers busy proteins (13,327), so that all 13,397 proteins with a link hang on a thread;
  622 more that the way out from TP53 needs; and 2,410 of the links that run together in rivers. A page may draw 22,034 in 83,999
  (`api().detail(k)`, k times a headset's pieces).
- A thread's two ends are real, its way is not: it is one smooth curve; only the rivers are run together (edge bundling).
- A thread is brightest where it leaves a busy protein and fades along its way, less where many cross. This is for the eye; it
  measures nothing. The sparks that run along some threads mean nothing either.
- Colour is by community (Louvain on the links), ten muted tints that repeat; it means "belongs together", nothing else.
- When something is lit, the rest of the map loses its colour (a cool slate) and most of its light, and its least threads.
- The names hang close beside their knots, where a search in small steps found them clear of the knots, of each other and of the panel in eight
  pictures of a page 1280 x 720 (12.6 to 21 s, 454 to 468 s; `nameAt`), each on a short hair and in its knot's colour (class `m0` to `m9`,
  `labelTints` in `engine/e7_app.js`). Another camera there, or another width of panel, wants the search again.
- The capsules are drawn by hand and stand for "a drug"; no real drug is meant. Each docks beside its cluster on the side with most room, over none of its genes
  and clear of the grey map behind (`DOCK`); beads of the map in the way of one shrink while it is there (`uCap`).
- The map never fades by turning dark. As it comes its beads grow and its threads fill with light, from the rare disease's gene
  or from ATP synthase outwards where it comes from one (`uFrom`, `come`), all together else; as it goes, the reverse. Before another set its beads are light laid over the
  picture, not solids (`FX.beads`'s `adds`, `uAlone` in `sets/look.js`), and one too dim to be seen writes no depth.
- What the story's own camera passes close by shrinks away; it goes by the camera on a page and by the seat in a headset (`uSeat`), never by a head.

## To make it again

    export FUTURE_SRC=<the folder of raw files>          (net/, layout/, dna/alphafold/TP53.cif)
    node packages/future/src/models/layout.mjs           the layout, about a minute; do not run it without a reason: every
                                                         other scene joins to these places
    node packages/future/src/models/net.mjs              data/net.bin (0.88 MB packed), about two minutes, most of it the names and capsules; says so and exits 1 if
                                                         sets/data.js (facts, groups, joins) and the file do not agree

`sets/net.js` unpacks the threads in slices while the story loads (`SETS.net.prep`), then only copies.

A trap: `FX.links` takes an end of a thread whose light is nought out of the picture, and the piece then points to a corner of the
screen. Light that fades along a thread must stay a little above nought (`START`, `glow`).

## Cost

Per eye, without the page's lens, at a headset's fineness (`tools/story/cost.mjs`): 54,000 triangles in 7 draws while TP53 is alone, 117,000 to 126,000
in 5 or 6 with the whole map, 93,000 to 137,000 in 6 or 7 in the chapters. As it hands over to the crowd or the team the two together come to
210,000 to 262,000 for a second (theirs is 143,000 and 120,000); its least threads are left out then. 4.3 to 8.4 ms of a Quest 3's
frame, dearest at 250 s as immunity's genes set out. Counted in software, not measured on a headset. The page's lens
adds the threads once more for its depth (up to 230,000 triangles there).

## What is weak

- Not seen in a headset: threads below a pixel, the middle where many cross, the order of light in stereo.
- The middle is still dense from the front: single beads are hard to make out there; the closer views are for that.
- Beads of the map that stand nearer than a lit one can still cover part of it.
- In a light room the threads are drawn as colour, not as light, and the map's own beads thin out where it steps back.
- Under the page's lens a bead that comes in before a blurred crowd is sharp while the crowd is not; it reads as a spark, not as a thing among them.
