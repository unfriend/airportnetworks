# `mito`: a mitochondrion (sets/mito.js)

Chapter 7, and the way back through it. One piece of the mitochondrial web, cut open lengthwise on the side facing you.
Everything is drawn, not data: the shapes follow textbook electron tomography, and the counts are a sketch.

- **Skins.** The outer membrane, and the inner boundary membrane 0.04 units (about 20 nm) inside it.
- **Cristae.** 11 lamellar plates across the tube. Each is a flat sac attached round most of its rim, with 14 free
  edges (ridges) between them, folded past the middle. These, the skins, and the three stubs where it joins its
  neighbours make one opaque, two-sided mesh of 17,186 triangles.
- **Dots.** 564 ATP synthases in dimer rows along the ridges, heads into the matrix. 717 other respiratory complexes
  sit on the flat faces. There are 23 TOM/TIM pairs across the two skins.
- **Mitochondrial DNA.** 4 rings (beads and a line). On the first, MT-ATP8 and MT-ATP6 are placed from `MT_GENES`
  (rCRS positions) over `FACTS.mtdna_bp`.
- **The web.** Its branches are drawn as dashed illustrative links.

Draws: 4. Build: about 25 ms headless.

## Params

| param | default | meaning |
| --- | --- | --- |
| `mito_a`, `mito_in`, `mito_out` | 1, 1, 0 | the zoom's |
| `mito_cut` | 1 | the cut-away (explore: Skins, Cut open or Closed) |
| `mito_web` | 1 | the branching web at rest (it always shows while arriving from outside). The story may ramp it down after "They join and split, like a branching web" (about 11 s). |

Driven by `S.zoom - L` (x):

- **From outside** (x > 0): closed, with the web. The cut opens by x = 0.2. Synthase rows come in by x = 0.25 to 0.65,
  complexes and gates by 0.15 to 0.55, and the DNA by 0.3 to 0.7.
- **Going in** (x < 0, to the machine): everything but the node thins out from -0.15 to -0.6. The node dims by 80 %
  from -0.25 to -0.6.

The cut follows `ZOOM.az`. It is level, across the long axis, and goes away when you look along the axis.

## Anchors (mito units: radius 1 = half of `size_mito`)

`atp` is the node: one synthase of a dimer, mid-ridge on plate 5, standing `0.377 x 10^(L_atp - L_mito)` off the
membrane, so lbi's machine meets it. The other anchors are `mtdna` (the first ring), `tom` (a gate on the top, on the
cut's line), and `genes`, `cristae`, `skins` and `web`, which place labels.

The long axis is the cell's mitochondrion's, laid level. It comes from `ZC_PRE.src.CELL.mitos` (cell.js), the one
nearest the cell set's `mito` anchor. On its own (the harness) it is `[0.94, 0, -0.34]`. `zMitoPlan(K)` is shared with
sets/atp.js.

## Views and notes

- `cam.default` looks half along the axis, so the plates show their faces. Seen square across the axis (the thread's
  view at some turns), the plates stand edge-on, like an electron micrograph's section: give the story this view at rest
  if possible.
- The cell's own drawing of this mitochondrion (ppicell's, about 3.5 by 0.9 units here) is larger than this one
  (1.2 by 0.5). They share the axis and the centre, and the cell fades its copy as this one grows.
- `MT_GENES` (8366 to 8572, 8527 to 9207 on NC_012920.1) could move into facts.js beside `ATP5F1A_EXONS`.
