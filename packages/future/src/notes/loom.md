# loom: 173 threads from nine names to nineteen clusters

The set `sets/loom.js`, its data `data/loom.bin`, written by `models/loom.mjs`. A warping creel of oiled wood: nine wound spools on the left (the
names doctors give), nineteen on the right (the clusters the molecules fall into), one thread a gene between them. The threads are dyed silk from
end to end; in the fan between the combs and the harness a light runs in them.

## What is real, and from where

| what | source | licence |
| --- | --- | --- |
| the 173 genes, the clinical category and the cluster of each | Guthrie et al. 2023, supplementary table S4, read through `data/net.bin` (`meta.iei`) and held against the paper's file each time the model is made: the same counts and the same pairs, else it stops | CC BY-NC 4.0 (not for commercial use) |
| how full a spool is | the number of its genes: every gene is the same length of thread, so the wound volume is in proportion | counted |
| the stripes on a right-hand spool | one band a gene, in the dye of the category it comes from | counted |
| which spools stay lit and which labels stay when one category is picked out | counted from the threads | counted |
| where the beads start | the places, sizes and colours of the map's own beads (`sets/net.js`, `net_iei` 1) | as in `notes/net.md` |

Credit line: *Guthrie J, Köstel Bal S, Lombardo SD, et al. AutoCore: A network-based definition of the core module of human autoimmunity and
autoinflammation. Science Advances 9, eadg6375 (2023), CC BY-NC 4.0.*

The paper lists 186 genes; 173 have both a category and a cluster, the other 13 are left out. 161 of the 173 are in the map of 2015. The other
twelve (DNASE1L3, RNASEH2A, RNASEH2B, RNASEH2C, SNEDS, TRNT1, TTC7A, SLC29A3, G6PC3, SLC37A4, LPIN2, FERMT1) have no place there: the map's
chapter lets them stand beside their cluster, and from there they join. These are the inborn errors of immunity in which autoimmunity or
autoinflammation is the main thing, not all of them.

## The machine

- Left: nine spools between two posts. Each leads its threads through a small comb of brass teeth on an arm of its own; the higher the spool, the
  nearer to the viewer its comb, so threads that run down pass in front of those that run up. The teeth stand square to the threads' way.
- Right: two ribs bent like a harp's, of five scarfed and pegged pieces each. The outer rib carries the ten fullest spools, forward of the inner one
  with the nine small ones at half heights, so that each of the nineteen is seen between two others.
- Before them the harness: a bent back piece and a bent brass rail, nineteen small frames between them, one short heddle and one brass eye a thread.
- **A thread leaves its spool on the far side**, as the story sees it: it lies round the back of the winding for a while, leaves on the tangent there
  and is first seen at the barrel's edge, between the flanges; it sinks into the other winding the same way. So no thread crosses the face of a
  barrel or a flange from any of the story's views. At the comb and at the eye it turns in a small round bend, not a corner. Between comb and
  harness each hangs a little by itself (1 to 6 hundredths of a unit, the machine being 1.8 wide; one in twelve is looser), and none is stretched like a rule.
- The model file checks all of this and prints what it finds: threads through the frame, through a spool, through a flange of their own, and over
  their own winding as seen from the story's views and the seat's. Left over: two that graze a comb's tooth, and a few that lie over their own
  left winding in the headset's view of the right side, where that spool is at the edge of what you see.

## What is drawn or simplified

- The machine is ours, after photographs of warping creels, raddles and heddles, and is no particular one. A real warp would run on to a beam; a
  creel that winds from spool to spool does not exist. Wood, yarn, floor and light are made by the model file; nothing is bought or borrowed.
- The machine has no real size of its own, so neither has the thread: it is drawn thick for the frame, so that one gene can be seen. The threads of
  a picked category of fewer than twelve genes are drawn thicker still (up to 1.7 times).
- A spool of fewer than seven genes is wound over a part of its barrel only. The left spools are of three sizes, the right ones too; how much is
  wound is in proportion to the genes, how high it stands is not.
- The nine dyes are ours (weld, leaf green, plum, rust, indigo, rose, undyed, verdigris, madder); they mean the category and nothing else. The
  clusters' colours of the map are on the beads only, which change to the dye on their way.
- **Where a cluster's spool stands is ours**: the order with the fewest crossings of two threads (2,217) that the ten outer and nine inner places
  allow. It says nothing about the clusters. On each spool the threads lie in the order of the left side.
- The lights that run along the threads, how much each hangs, its width and its uneven sheen carry no data. The few stray fibres on
  the windings are decoration. There are no loose ends: a thread that stops is always one on its way, with its gene's bead at the end.

## The params

**The machine comes and goes whole.** `loom_left` 0 to 1: the light finds the whole machine in the dark, floor and empty spools with it (.13 to .5),
nearer the left than the right; from .4 on a thread is spun from each gene's bead to its spool, held at both ends, and winds the bead in (to 1).
`loom_right`: the lamp opens to the right side. `loom_flow`: thread by thread from the top, each led by its gene's bead of light, through comb and
harness to its cluster's spool, which winds up as they arrive. `loom_hi` 1 to 9: one category, its threads drawn tight and lit, the spools they reach
kept lit; `loom_pull` 0 to 1 (1 if nobody sets it): how far it is picked out, so that a change of `loom_hi` can be made at 0 and is not seen.
Everything runs backwards the same way. The spools turn while thread runs on or off them and stand still otherwise.

**The names** stand clear of their spools, level with them: the anchors `left0` to `left8` and `right0` to `right18` are functions that ask the camera
and the label's own width. On the right only the ten spools of the outer rib are named. While one category is picked out, only it and the clusters
its threads reach keep their names; the others are gone. A page under 1,200 pixels has the longest name, the top spool's, above the beam. A left name
without room between the panel and its spool is left out. A phone held upright names only the larger spools.

`api()`: `threads`, `pick(rc)` (the thread nearest a ray, or -1), `pos(i)`, `name(i)` (the gene; the two names), `show(i)`, `sel()`. Tried with a
ray at every thread's `pos`: 170 of 173 give that thread, the others one that lies on it in the picture.

## Made again

`FUTURE_SRC=<downloads> node packages/future/src/models/loom.mjs` (10 s; `--draft` with fewer rays). It needs `loom/loom.json` (table S4 as JSON),
`data/net.bin` and ImageMagick for the wood's WebP. If `net.bin` changes its genes or their names, make it again.

How it is drawn: the frame is one mesh, spools, windings and eyes are copied shapes. The windings' colours are one row of a table a spool; the yarn's
turns are ridges that climb a little, not all at the same lean, with a border between two genes that wanders by a turn or so. A thread is 33 bent
pieces with a shader of its own: a strip that is lit as two-ply silk from how it lies to the lamp and the eye, with a narrow glow outside it that adds
light. Over a real room, where added light is not seen before a bright wall, the glow is left out: thread only, fuller in colour.

In and out of the dark: a solid thing without light would stand as a black shape before the map's last beads. So while `loom_left` is under .5
the machine is drawn last and laid over what is there (`matter`, `dusk`), and it writes no depth until it can be seen, or the page's lens would
draw dark lines where its parts touch. At rest it is plain solid again and costs what it did.

## Weak

- On a page under about 1,200 pixels the right names touch their spools, and on a phone they lie on them: the picture is small and the words are not.
- The nine small spools on the inner rib have no names in the picture; pointing at a thread gives its cluster.
- The heddles' wires are thinner than a pixel from the story's place and only hint at the harness.
- With the page's lens a few threads show a darker speck where two of their pieces meet.
- The floor's reflection of the fan is a soft patch in three colours, not a true reflection.
- Not tried on a headset: frame rate, how the thin threads hold still, how the wood reads at arm's length, whether the names sit well there.
