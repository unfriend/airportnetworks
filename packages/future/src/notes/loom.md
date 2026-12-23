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
  nearer to the viewer its comb, so threads that run down pass in front of those that run up.
- Right: two ribs bent like a harp's, of five scarfed and pegged pieces each. The outer rib carries the ten fullest spools, the inner one the nine
  small ones at half heights, so that each of the nineteen is seen between two others.
- Before them the harness: a bent back piece and a bent brass rail, nineteen small frames between them, one short heddle and one brass eye a thread.
- A thread lies on the winding for a while, leaves it on a tangent and sinks into the other winding the same way, each at an angle of its own.
  The model file checks that no thread runs through the frame or through a spool that is not its own, and stops if the check sees nothing.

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
- The lights that run along the threads and the uneven sheen carry no data. The loose ends and stray fibres are decoration.

## The params

`loom_left` 0 to 1: the left rack is put together (0 to .5), each gene's thread runs to its spool (from .15 on), its bead follows and is wound
up (to 1). `loom_right`: sill and lintel reach across, ribs, harness, brackets, empty spools (each grows from its shelf), heddles. `loom_flow`:
thread by thread from the top; a spool winds up as its threads arrive. `loom_hi` 1 to 9: one category, its threads drawn tight and lit, the
spools they reach kept lit; `loom_pull` 0 to 1 (1 if nobody sets it): how far it is picked out, so that a change of `loom_hi` can be made at 0 and
is not seen. Everything runs backwards the same way. The right side's timber is not drawn while `loom_right` is 0, the heddles not before .6.

`api()`: `threads`, `pick(rc)` (the thread nearest a ray, or -1), `pos(i)`, `name(i)` (the gene; the two names), `show(i)`, `sel()`. Tried with a
ray at every thread's `pos`: 163 of 173 give that thread, the others one that lies on it in the picture.

## Made again

`FUTURE_SRC=<downloads> node packages/future/src/models/loom.mjs` (10 s; `--draft` with fewer rays). It needs `loom/loom.json` (table S4 as JSON),
`data/net.bin` and ImageMagick for the wood's WebP. If `net.bin` changes its genes or their names, make it again.

How it is drawn: the frame is two meshes (left, right) whose vertices know their part (`aKind.x`); a small table says where each part grows from and
when. Spools, windings and eyes are copied shapes, the windings' colours one row of a table a spool; the turns climb a little, and here and there
one of the next lay runs across them. A thread is 33 bent pieces with a shader of its own: a strip that is lit as two-ply silk from how it lies to
the lamp and the eye, with a narrow glow outside it that adds light. Over a real room, where added light is not seen before a bright wall, the
glow is left out: thread only, fuller in colour.

## Weak

- On a narrow page (under about 1,000 pixels) the labels sit on their spools: the picture is small and the labels are not.
- The heddles' wires are thinner than a pixel from the story's place and only hint at the harness.
- The spools turn all the time, also when nothing is wound on; the winding under the running threads turns, their own last half turn does not.
- The floor's reflection of the fan is a soft patch in three colours, not a true reflection.
- Not tried on a headset: frame rate, how the thin threads hold still, how the wood reads at arm's length.
