# dna: from the double helix to all our proteins

The set `sets/dna.js`, its data `data/dna.bin`, written by `models/dna.mjs`. The thirteen at the end are `data/atp.bin`'s.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the double helix: every atom's place, the two grooves, 10 pairs a turn, right-handed | PDB 1BNA, Drew et al., PNAS 1981 | CC0 |
| the spool: eight histones and 147 pairs of DNA, 1.7 left-handed turns | PDB 1KX5, Davey et al., J Mol Biol 2002 | CC0 |
| the 25 proteins, each one's real predicted shape, all to one scale | AlphaFold Protein Structure Database, model v6; Jumper et al., Nature 2021 | CC BY 4.0 |
| lengths of the 23 chromosomes, their centromeres and bands, the stalks of 13, 14, 15, 21 and 22 | UCSC Genome Browser, GRCh38/hg38, `cytoBand` | free to use, credit asked |
| where the genes of the 25 lie (`GENES` in the generator) | Ensembl, GRCh38 | free to use |
| how long the 20,000 are: 65 steps of the lengths of the reviewed human proteins | UniProt | CC BY 4.0 |

Credit line: *PDB 1BNA (Drew et al. 1981) and 1KX5 (Davey et al. 2002); AlphaFold DB (Google DeepMind and EMBL-EBI, CC BY 4.0; Jumper et al. 2021);
chromosome bands UCSC hg38; gene places Ensembl; protein lengths UniProt (CC BY 4.0).*

The 25: SRP9 (the one that is seen folding), LENEP, GNG5, HBB, MB, ACTB, CALM1, CYCS, KRAS, LYZ, FTH1, RHO, AQP1, VDAC1, WDR5, TPI1, B2M, RNH1, SOD1, PCNA,
YWHAZ, GNB1, CTNNB1, ALB, TP53. Loose ends, signal pieces and floppy tails are cut off (the residues kept are in `FOLDS`); TP53 is its DNA-binding part alone.

The pictures the look was judged by (never in the app or the repository): Hans Ris's electron micrographs of metaphase chromosomes (CIL 35378 and 35380).

## What is drawn, or simplified

- **The helix** is one turn of 1BNA, copied and gently bent; each pair is a breath lighter or darker so that the turns are not alike. The letters are
  the crystal's, not SRP9's. The atoms that gather first are the same ones; the smooth skin that follows is their shared surface.
- **The first spool** is 1KX5's histones with the story's own DNA wound on it along the measured line, made even. It stands alone for a while on purpose.
- **The string.** 29 spools as models, and behind them 5,978 more as flat round beads, each with a wound rim: the skin of chromosome 1 near the gene.
  20 to 70 pairs lie between two spools. Which way the string and its loops go is drawn: no linker histone, no other proteins.
- **The chromosomes.** Length, centromere, bands and stalks are the data's (all to one scale); thickness, bends, lean, the loops on the skin and the tufts
  at the edge are drawn after Ris's pictures. His cells were swollen, so life is tighter. Dark bands are darker, denser fibre: in a real cell they show
  only after staining. They stir a little, and hang in two rows before a plate that takes their shade.
- **One movement.** The way out is one zoom, some 2,300 times; what is too small to see is swapped for a coarser copy that fades up under it.
- **The folding** is a film made backwards from the finished fold (its far contacts let go first, its helices last). It is not a simulation. The thread out
  of the gene leaves out the step through the messenger and the ribosome; the panel or the voice must not say that a gene turns into a protein by itself.
- **The hall** is 19,975 places and the 25 in front: 20,000, the number in `FUTURE_DATA.facts.genes`. They are sized by real lengths, but the hall shows
  the shapes of the 25 and of the thirteen again and again, turned and sized. Nobody should say that each one there is its own protein.
- **Colours** are ours. Orange and blue on a folding chain: helix and strand.

## What the params do

| param | runs | what must stay true |
| --- | --- | --- |
| `dna_helix` | threads, atoms (.3 to .84), skin (.87 to 1) | at 0 the threads are `join.helix`, turn for turn as the web leaves them |
| `dna_chrom` | the DNA winds up (to .15), the spool alone (to .36), the string and its loops (to .65), chromosome 1, the 23 (from .85) | one zoom `Z`; every level of detail hangs on `Z`, not on the param |
| `dna_fold` | gene light and thread, SRP9 folds (.17 to .50) and stands alone in its clear skin (to about .62), the others leave their genes and fold, 25 in clear skins | the chromosomes sink away behind; from .42 they use their coarse half |
| `dna_field` | the skins close one after another (0 to .20), the hall comes up from near to far | the front row never moves |
| `dna_pick` | thirteen light up where they are (to .24), then come forward one after another; the rest go dark | at 1 they are `join.part`, `atp`'s own places, sizes and turns |

What is not yet lit is not drawn at all: the page's lens works out contact shade from depth, and an unlit thing would leave a dark ghost.

Views: `helix`, `chrom`, `fold`, `field`, `pick`. `chrom` and `fold` stand far enough back that the 23 and the 25 are clear of the story's panel on a
16 to 9 screen.

## What every state draws (this set alone; ms: `src/cost.mjs`, one eye of a Quest 3, worked out and not measured)

| story second | state | draws | triangles | about |
| --- | --- | --- | --- | --- |
| 78.4 | the threads | 3 | 2,000 | |
| 81 | the skin comes over the atoms | 5 | 139,000 | 5.1 ms |
| 84 | the helix | 3 | 133,000 | 4.7 ms |
| 87.5 | the spool alone | 3 | 72,000 | 4.5 ms |
| 88.6 | the string and its loops | 7 | 132,000 | 5.5 ms |
| 89.35 | chromosome 1 close by | 5 | 101,000 | 5.5 ms |
| 92.5 | the 23 | 5 | 101,000 | 4.7 ms |
| 96.9 | SRP9 folded, in its clear skin | 8 | 64,000 | 4.5 ms |
| 98 | the others fold | 10 | 89,000 | 4.8 ms |
| 101 | the 25 | 3 | 107,000 | 4.6 ms |
| 103.8 | their skins close | 7 | 126,000 | 4.7 ms |
| 110 | the hall | 5 | 110,000 | 5.2 ms |
| 111.5 | the thirteen light up | 6 | 100,000 | 5.1 ms |
| 113 | the thirteen | 2 | 40,000 | 4.1 ms |

The most any held value of any param draws is 139,706 triangles (`dna_chrom` .04 to .10) and 10 draws. Data 1,533 kB.

What is made at the load comes in slices from `SETS.dna.prep` (`atoms`, `crowd`, `ribbons`, `hall`, `skins`): 172 slices, about 0.7 s in all, nearly all
under 15 ms and the longest about 25 ms on a quiet machine. The set itself is then put together in one step of 35 to 65 ms.

**The join with `atp`.** The thirteen stand where `atp` has its own (`join.part`), a hair in front. From 114.0 s they go in small patches (`uGo`, from
`dna_a`), and `atp`'s, by then fully up, show in the gaps. `atp`'s own show (113.3 s, 0.7 s) must be over before `dna` hides.

## Making the data again

Put into `$FUTURE_SRC/dna/`: `pdb/1BNA.cif`, `pdb/1KX5.cif`; `alphafold/<GENE>.cif` for the 25; `ucsc/cytoBand.txt.gz` (hg38); `uniprot/human_reviewed.tsv`
(accession, gene, length, name). Then `FUTURE_SRC=<folder> node packages/future/src/models/dna.mjs` (several minutes; `--cache <folder>` keeps each part,
`--only chr1,loop` makes parts anew). Same input, same file. The triangles are stored as a walk from neighbour to neighbour, low and high bytes apart:
`SETS.dna.geo` puts them together again. The set and its data belong together: a new `dna.bin` with an old `dna.js` draws nonsense.

## Weak

- Not seen in a headset: frame time, the size of the hall, whether the way out is comfortable, whether the small beads shimmer.
- The way out passes the string and its loops in about a second (88.2 to 89.3 s): they can be followed in a still, less so in passing.
- SRP9 stands finished and alone for well under a second before the others begin.
- The set is put together in one step a little longer than the 30 ms asked for.
- LENEP and GNG5 are small and mostly one or two helices: they look like twigs among the rest.
- At arm's length the helix's skin shows a few flat places, and the near proteins of the hall have soft outlines.
- From the side some of the clear skins overlap; the seats are laid out for the view in front. The hall is not there behind you.
- Around 89.3 s the tufts and loops at the edge of the nearest chromosomes are seen from closer than they were drawn for: some read as flat pale scraps.
- Over a light room the dark body behind the beads (88.8 to 89.1 s) shows a straight edge.
- In a window narrower than 16 to 9 the panel still covers the first chromosome.
