# Two strangers, one lock (`sets/pair.js`)

What is measured, what is drawn, and where it comes from.

- **The receptor**: the ligand-binding domain of oestrogen receptor alpha, PDB 3ERD chain A (with diethylstilbestrol in it), carved
  from its atoms by `models/pair_er.py`. Its window is a clean cut down to the pocket's middle; the cut face is one matte tone, a
  little darker towards the skin, and says nothing more. The dim proteins far behind are the same domain at a coarse count, for depth only.
- **The two guests**: each in the pose it was measured in. Zearalenone comes from PDB 5KRC, laid over 3ERD by the shared
  C-alpha atoms. That crystal is of a receptor with one building block changed (tyrosine 537 to serine), and the credits say so. Outside the pocket each has the shape the whole story uses; on the way in it takes its measured one.
- **The fine gold threads in the pocket**: hydrogen bonds, oxygen to nitrogen or oxygen within 3.5 angstroms in each guest's own structure.
  Diethylstilbestrol: Glu353 (2.6), Arg394 (3.3), His524 (2.7). Zearalenone, in 5KRC chain A: Glu353 (2.3) only.
- **Both at once** (`pair_both`): zearalenone solid, diethylstilbestrol as a clear shape, each exactly where its own crystal has it
  on that common fit. Nothing is moved to make them agree.
- **Where they come from** (`models/pair_origin.py`, `data/pair_origin.bin`; `pair_from`): drawn by formula, no photograph or scan.
  The bottle is any chemist's bottle of the thirties: its label is ruled and left blank on purpose. The tablets lie as Blender's
  rigid bodies dropped them (`models/pair_pills.py`). The ear shows Gibberella ear rot: the pink mould (Fusarium graminearum) starts at the tip,
  where the silk was, and runs down between the rows. The small molecules going up are the same two, not to scale with anything.
- **Drawn, not measured**: the lid's swing. Helix 12 is known to close over a bound hormone; how far it stands open before is our picture.
- **The genes**: `EXPO.facts` and `EXPO.shared` (269, 262, 92 shared). One thread a gene, none left out. The two that carry a
  name, ESR1 and PGR, are among the 92. Where a gene hangs says nothing.
- **The yarn**: the 92 shared genes, a strand each, spun into the story's one thread.

Parameters: `pair_from` (the bottle and the ear), `pair_both` (the first laid over the second, clear), `pair_far` (the place behind), `pair_er` (0 dim, .5 there, 1 open), `pair_des` and `pair_zea` (0 in its place, 1 in the
pocket, 2 back), `pair_genes`, `pair_same`, `pair_tie`. All 0, or `pair_tie` alone at 1: `EXPO.join.pair`, without and with its thread.
