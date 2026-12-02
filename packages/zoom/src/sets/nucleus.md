# The nucleus and chromatin (zoom, chapters 9 and 10)

Notes for `sets/nucleus.js` and `sets/chromatin.js`; the contract is `src/SPEC.md`. Both are drawn, not data.

## The nucleus

- Double envelope: two rim-lit skins in the cell's nuclear colour. Pores: `FACTS.n_pores`, drawn as instanced
  eight-sided rings spread evenly. The lit pore (`pore`) is the one facing the cell set's `pore` as seen from the cell's
  nucleus. Until the cell set exists, it is the pore facing the stub's mitochondrion.
- Nucleoli: the big one sits at ppicell's place, so it meets the cell's nucleolus at the hand-over. A small one is added.
- 46 territories, one copy each of 1 to 22 twice plus X and Y (a man's cell). Each is a seeded, confined random walk.
  - About 4 points per million letters (10 at first: chapter 9 was the headset's fullest fill, 71 % GPU busy), so the volumes follow `ZN_MB` (GRCh38 lengths, Mb, Ensembl 116, from the facts
    checker).
  - Placement is a drawn tendency. Gene-poor chromosomes (4, 13, 18, and a little 5, X and Y) sit nearer the edge.
    Gene-rich ones (1, 16, 17, 19, 22, and a little 20) sit nearer the middle. Sources: Croft 1999 for 18 and 19,
    Boyle 2001 for the rest (from memory). The carriers of the ribosomal genes (13, 14, 15, 21, 22) sit round the
    nucleolus.
- Chromosome 18's lit copy (`chr18`) is fixed near the edge, upper left as the story's camera sees it in chapter 9
  (thread view, az about 212). Its walk is drawn as one thread.
- Network: territories that touch (dashed, illustrative). Param `nucleus_web`.
- Inset `nucleus_x`: chromosome 18 in its condensed division form. It is off to the left, a little towards the camera,
  and slowly turning. **The integrator keys it**: 1 from about chapter time 14 s ("They are not the neat crosses...") to
  about 23 s, then 0.
- Budget at rest: 6 draws (the inner skin only going in), about 53,000 triangles (48,000 of them the 3,000 pores),
  about 26,600 points.

## Chromatin (a textbook sketch)

- 26 loops on one string, each closed by a loop contact (dashed, illustrative). A haze of fine points stands for the far
  denser real fibre. The loops are painted in chromosome 18's colour (`ZN_COL18`).
- Along the thread's loop, everything is to scale.
  - Nucleosomes: instanced histone discs with the DNA wound 1.65 turns, left-handed. Entry and exit cross under the bead.
  - Linkers: curved DNA joining the beads. Each bead is turned at random, so no regular fibre is drawn.
  - In the middle: 50 nm of bare DNA along **+x** through `helix`. The gene set should lay its DNA along +x at `start`.
  - The bare stretch turns into the double helix (two backbones, base-pair rungs, 10.5 letters a turn) between zoom
    -7.55 and -7.95. The letters are not drawn.
- Beads on a string read best at a view of about 100 to 250 nm (zoom -6.6 to -7.1). The route only passes through it.
  **Suggestion for the integrator:** add a waypoint `{ id: 'string', k: 'chromatin', z: -6.9, at: 'helix' }` before
  `helix`, and key it a few seconds into chapter 10 ("like beads on a string"). At chromatin's rest (1 µm) a bead is
  only a few pixels.
- Numbers it would read from FACTS if they were there. Until then it uses its own drawing values from textbook figures,
  from memory: `nuc_turns` (1.65), `dna_rise` (3.4e-10 m), `dna_bp_turn` (10.5).
- Budget: 6 to 7 draws, about 15,000 triangles at rest and about 28,000 close up with the helix, about 11,800 points.
