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

- **One stuff.** All that is a molecule is its atoms, a ball each, with the light that reaches it worked out before (`shadeOf`: how much of the sky each side of
  the atom sees). Where an atom would be under three pixels, pictures of the same atoms, drawn at the load from 24 sides, stand for them: the change is made
  by distance, at one zoom (`ZN`), for all of them at once, and nothing is ever half one and half the other. Atoms that no eye outside can see are left out.
- **The helix** is one turn of 1BNA, copied and gently bent; each pair is a breath lighter or darker so that the turns are not alike. The letters are
  the crystal's, not SRP9's.
- **The first spool** is 1KX5's histones, atom by atom, with the story's own DNA wound on it along the measured line, made even. The histones come out of
  the haze behind the DNA. It stands alone for a while on purpose.
- **The string.** 29 spools and behind them 5,978 more: the skin of chromosome 1 near the gene. Each is a picture of the real spool from the side it is seen
  from, its axis tipped its own way, turned so that its DNA comes in from the one before and leaves for the next on a bent double helix. 20 to 70 pairs lie
  between two spools. Which way the string and its loops go is drawn: no linker histone, no other proteins.
- **The chromosomes.** Length, centromere, bands and stalks are the data's (all to one scale); thickness, bends, lean and the loops on the skin are drawn after
  Ris's pictures. His cells were swollen, so life is tighter. Every loop goes into the skin at both ends. Dark bands are darker, denser fibre: in a real cell
  they show only after staining. 1 to 11 above, 12 to 22 and X below, the waists of a row on one line; they stir a little before a plate that takes their shade.
- **One movement.** The way out is one zoom, some 2,300 times.
- **The folding** is a film made backwards from the finished fold (its far contacts let go first, its helices last). It is not a simulation. A chain is one
  ribbon from the first frame to the last: a soft line through its residues, worked out in the vertex shader from a film of 40 (SRP9) or 9 pictures, round
  while loose, flat where it winds or lies in a sheet, with a head where a strand ends. The thread out of the gene leaves out the step through the messenger
  and the ribosome; the panel or the voice must not say that a gene turns into a protein by itself.
- **The hall** is 19,975 places and the 25 in front: 20,000, the number in `FUTURE_DATA.facts.genes`. They are sized by real lengths, but the hall shows
  the shapes of the 25 and of the thirteen again and again, turned and sized. Nobody should say that each one there is its own protein. All of it hangs at
  least twice as far off as the 25, in the haze, so that the 25 can be counted.
- **The thirteen** are `atp`'s own meshes with `atp`'s own shader, atoms and role colours, from the moment one sees them in the hall.
- **Colours** are ours. Orange and blue on a folding chain: helix and strand. On the 25, one of twelve quiet tones each, no two alike side by side.

## What the params do

| param | runs | what must stay true |
| --- | --- | --- |
| `dna_helix` | the threads, the atoms (.1 to .92) | at 0 the threads are `join.helix`, turn for turn as the web leaves them |
| `dna_chrom` | in even time: the histones come and the DNA winds up (to .29), the spool alone (to about .45), the string, its loops, chromosome 1, the 23 | one zoom `Z`; every level of detail hangs on `Z`, not on the param |
| `dna_fold` | in even time: gene light and chain (to .30), the chromosomes recede (.05 to .29), SRP9 folds (.22 to .60) and stands alone, goes home (.66 to .80), the others come and fold (.63 to 1) | from about .29 the stage is empty but for the chain |
| `dna_field` | in even time: each ribbon's atoms bud from it (.02 to .24), then the hall comes up from near to far (from .36) | the front row never moves |
| `dna_pick` | in even time: the 25 and the hall sink into the haze (to .56), the thirteen come forward one after another (.14 to .88) | at 1 they are `join.part`, `atp`'s own places, sizes and turns; they have landed before `atp` shows (113.3 s) |

"In even time": the timeline eases every ramp; the set takes that off again (`even`) and eases each part by itself.

A thing that goes, goes into the haze or away; it is never made dark, or it would stand as a dark shape before what follows. What is not yet lit is not
drawn at all: the page's lens works out contact shade from depth, and an unlit thing would leave a ghost. For the same reason the chromosomes, as they go, are
pushed back along each eye's own line of sight (`uBack`: the same place in the picture, no nearness left to shade), and the atoms of the 25 shrink away in
the last fifth of their fade (they cannot be pushed back: the hall behind would cut through them).

Views: `helix`, `chrom`, `fold`, `field`, `pick`. On the page the last four are moved clear of the story's panel (`FIT` in `engine/e3_story.js`).

## What every state draws (`tools/story/cost.mjs`, one eye of a Quest 3, worked out and not measured)

| story second | state | draws | triangles | about |
| --- | --- | --- | --- | --- |
| 80 | the atoms gather | 3 | 36,000 | 8.1 ms |
| 82 | the helix | 2 | 35,000 | 6.4 ms |
| 84.9 to 85.5 | the DNA winds, for a moment | 4 | 174,000 | 6.1 to 6.9 ms |
| 85.6 | the spool from its face | 4 | 80,000 | 8.0 ms |
| 87 | the spool alone | 4 | 80,000 | 5.5 ms |
| 87.4 | the nearest others, still atoms | 5 | 110,000 | 7.2 ms |
| 87.5 | the string comes up behind them, for a moment | 7 | 167,000 | 7.4 to 7.8 ms |
| 88 | the string and its loops | 3 | 57,000 | 5.6 ms |
| 89 | chromosome 1 close by | 4 | 119,000 | 5.4 ms |
| 92 | the 23 | 4 | 119,000 | 4.9 ms |
| 97 | SRP9 folds | 2 | 16,000 | 4.1 ms |
| 101 | the 25 | 3 | 132,000 | 4.6 ms |
| 103.4 to 104.6 | their atoms come | 4 | 193,000 | 5.2 ms |
| 110 | the hall | 4 | 101,000 | 5.5 ms |
| 112 | the thirteen come | 5 | 123,000 | 5.7 ms |
| 113.6 | the join with `atp` | 4 | 79,000 | 4.3 ms |

**Atoms and depth.** An atom that writes its own depth in every pixel meets the next in an exact seam, but then the headset lights every hidden atom too, and
`cost.mjs` does not see that (it counts what passes the depth test). So only the first helix has it (`DEEP`, 80 to 84.8 s; the figures above are with those
hidden ones counted). All others are low domes of fifteen or six triangles, or flat once they are a few pixels wide (`near`), which the depth test can throw
away before they are lit. Measure between the whole seconds too: the dearest moments last a tenth of a second.

Data 766 kB. What is made at the load comes in slices from `SETS.dna.prep` (`crowd`, `spool`, `loops`, `ribbons`, `proteins`, `hall`, `thirteen`): about 245
slices, some 1.1 s in all on the cloud machine they were made on, the longest about 30 ms there; not timed on a laptop or a headset. (The places of the hall were cut into smaller slices after that and have been
timed on a busy machine only: 78 ms the longest, where all the others took two to four times as long as they do on a quiet one.) `update` takes under 0.1 ms there. Pictures: about 18 MB.

**The join with `atp`.** The thirteen stand where `atp` has its own (`join.part`), a hair in front. From 114.0 s they go in small patches (`uGo`, from
`dna_a`), and `atp`'s, by then fully up, show in the gaps. `atp`'s own show (113.3 s, 0.7 s) must be over before `dna` hides, and `atp_colour` must be 1 from
the start: `atp` in its grey stone would be a change of stuff in the join. If `atp`'s SKIN changes, the copy here (`thirteen`) changes with it.

## Making the data again

Put into `$FUTURE_SRC/dna/`: `pdb/1BNA.cif`, `pdb/1KX5.cif`; `alphafold/<GENE>.cif` for the 25; `ucsc/cytoBand.txt.gz` (hg38); `uniprot/human_reviewed.tsv`
(accession, gene, length, name). `data/atp.bin` must be there: the light on the thirteen's atoms in the hall is worked out from it. Then
`FUTURE_SRC=<folder> node packages/future/src/models/dna.mjs` (about three minutes; `--cache <folder>` keeps each part, `--only nuc,loop` makes parts anew). Same
input, same file. Most of it is kept column by column, places as steps of a two hundredth of a nanometre (`steps`, `tone`; `places` in the set reads them). The
set and its data belong together: a new `dna.bin` with an old `dna.js` draws nonsense.

## Weak

- Not seen in a headset: frame time, the size of the hall, whether the way out is comfortable, whether the small atoms shimmer.
- The way out passes the string and its loops in about a second (87.4 to 88.5 s): they can be followed in a still, less so in passing.
- Between 99 and 100 s the longest chains (CTNNB1, ALB, RNH1) still cross their neighbours for some tenths of a second as they come.
- On the spool the seams between large atoms are not quite round for a second (84.9 to 86 s), seen close.
- Around 88.5 s the ends of the nearest chromosomes show a few corners in their outline.
- LENEP and GNG5 are small and mostly one or two helices: they look like twigs among the rest.
- The seats of the 25 are laid out for the view in front; from the side some overlap. The hall is not there behind you.
- In a window narrower than 16 to 9 the panel still covers the first chromosome.
