# The folds of the nose cut across (set `ns_cut`) and the ground a virus lands on (`sets/mol_flu.js`)

One plane across the lower and the middle nasal fold (the inferior and the middle turbinate), some 3 cm behind the nostril, seen from the throat's side: two scrolls, a curl of thin bone in each, the lining all round it; then
its glands and pools of blood, the row of cells, one cell opened, and the skin between its hairs. One picture all the way: from 10^-1.5 to 10^-7.1 m a view unit nothing is swapped for another drawing of the same thing. In the
wing (`src/wings/nose.mjs`) the flu story's SITE lies here, on the level upper side of the lower fold; its head, the hairs of its lawn, its virus and its nucleus come with it.

- The way in (`NOSEHEAD` in ns_cut.js): the figure melts into that story's whole cut head (-1.15 to -1.27), which turns by 50 degrees about the place (-1.36 to -1.68), so that one looks along the folds from behind. That head's
  folds were loaves; both nets of its walls are moved as the head comes in (`shaped`, the same words in ns_cut.py): the middle fold's front climbs and narrows, the lower one's head is low and round. Its walls and folds before
  our plane go, wherever they stand more than .3 mm out of ours, and in their place stand rear ends of our own (`tails`): the cut's outline (`RIM`) drawn out along the head, tapering to a round end on the side wall, in that head's
  own material, with the colour and light of its nearest corner at the seam. Then the cut itself travels from the tips of the folds to its place (-1.50 to -1.82): the tails grow shorter, on their end lies our widest plate, drawn
  to the size the folds have there (`slip`, the same words in the page and on the chip). All of it is solid all the time, nothing melts. Behind the folds the cut goes through a strip of the side wall, so that both hang from one
  thing (`room`: a shallow hollow of that wall, 2.2 mm). Where the folds were, a patch of side wall in that head's own skin closes the wall, and its open windpipe at the foot of the neck gets a back (`tails` too; all of it is one mesh). From
  -2.12 to -2.26 our own lining comes evenly over that story's walls, which stay solid under it and count a little further off by then. That head goes at -2.7 to -2.8, once its floor has left the view. All these changes are made in small steps before the head is first on show (`bits`). The nose's wing ends there in the bare edge of a net: a rounded rim along it makes a nostril.
- The plates (`NOSEPLATES`): thirteen of the cut in one plane, 2.9 cm to 1.3 um wide, one inside the other, and one round the nucleus. No pixel is thrown away in their shader; each net ends at the lining's own outline (the lining's wide net has a hole where its fine patch lies), a coarse
  one has no triangles where a finer lies. Where one stands nearer to a coarse plate than its picture was made for, fibres out of a finer picture lie over it, true to size, and roughen its outlines (`uGrit`).
- `src/models/ns_cut.py`: `field`, `section`, `lining`, `tiles`, `cut`, `paint`, `pack` (work in `$NS_WORK`; the light is `lv_cut.py`'s). `src/models/ns_cell.py`: the cells and all that is in them, as one drawing of vectors painted at
  every width; `wide` carries the same cells on to both sides. Both write into `data/ns_cut.bin`.
- The large shape is read from the flu story's own head (`packages/infection/data/head.bin`: sculpted there after anatomy books, nobody's scan). The cells' borders and nuclei stand where its cut face has them (`carpet.bin`),
  and the hairs' feet where its hairs are rooted. Named in `src/ties.json`.
- What the fold is made of lies in layers along its lining: `section` measures, for each place of the plane, how far along the lining the nearest place lies from ours, and how far inside the bone it is. The bones (`BONES`) are drawn
  by hand along the middle of each scroll, thinner towards the curled end, and both go on into the wall's own thin plate. A bone is a lace of struts round rooms of marrow, with a dense skin and a pale line round it (`marrow`).
- `ns_cut.py words` prints what the page holds of the large shape: `WALL`, the side wall without its folds, and `RIM`.
- The nucleus (that story's set `core`, changed in the wing): it comes out of the cut as half a ball (-4.68 to -5.12) and opens towards us (-5.36 to -5.66); the opening swings round to the side (-5.42 to -5.92), so that its wall with
  gates and ribosomes stays in sight above the chromatin all the way to the gate. That story leaves it through an opening below: shut here (`NOSEBALL`). Near the gate the wall is drawn after the chromatin that hides most of it, and the finest gates and ribosomes come only once one can tell them from the plainer ones. The plate round it (its hole is the ball's own outline) melts into haze by -6.34
  and is one plain colour from there on.
- Right up at a virus (from -5.95 to -6.25) a dark plane stands five micrometres behind it, or a room showed between the hairs (`dusk`).
- Far off (`uAir`): in VR all goes over into the passage itself, out of focus; in AR it thins out into the wearer's room, so that there is no torn edge anywhere. The same words for the plates, the lining and the hairs.
- The lawn (`NOSELAWN`): from -3.4 to -3.6 the hairs grow out of the picture as solid blades, a tuft on each cell that bears hairs, and beat in that story's own waves; from -4.0 on each blade grows as fine as a hair, and from -4.33 to -4.45 that story's own hairs and ground take over,
  from the cut's edge back to the horizon (`NOSECUT.edgeOf`), not all at once. Under them our lining is sunk, and set back behind the cut's face.
- The ground (`NOSESHORE` in mol_flu.js): in the cut's plane each hair stands whole on the basal body the picture shows and bends over in a bend of that story's stroke (`NOSELAWN.POSE`), as those behind it do; the slime cells bear bristles; between the hairs microvilli, no two alike,
  their skin studded with proteins (a picture made as it opens), furred with sugars. The virus touches them. Under the skin a crowd of proteins and a net of actin (`FLU`).
- `src/sets/plates.js` is the liver's; of it this set takes only `file`, `sm` and the haze's idea.

## What it follows
- Berger, Balum-Azim and Ophir, The normal inferior turbinate, Laryngoscope 113:1192 (2003): the inner lining is thicker than the bone and than the outer lining; the skin under the cells is clear and well marked, thicker on
  the inner side; loose tissue with many defence cells right under it; more glands in the outer lining; pools of blood (venous sinusoids) in the depth; the bone spongy, in woven beams; the arteries lie deepest, by the bone.
- AlSharhan et al., Braz J Otorhinolaryngol 90:101486 (2024), CC BY: sections of the four sides of the fold (looked at, not copied).
- The lining: cells some 50 um tall, all standing on the same skin, their nuclei at many heights; hairs 6 to 7 um; about one cell in five plump and full of slime; small cells at the foot (Beule, GMS Curr Top
  Otorhinolaryngol 9:Doc07, 2010; the flu story's notes/carpet.md).
- The cell, as textbooks of cell biology have it: a basal body of nine triplets under each hair, a striped rootlet from it down into the cell, a foot to one side; right under them a band of mitochondria, for the hairs' beat; the Golgi stacks
  over the nucleus, rough endoplasmic reticulum about it; a large oval nucleus with a nucleolus; tight junctions at the top of each border. A hair is some 0.25 um thick, nine pairs of staves round two; a microvillus 0.1 um, a sheaf
  of actin in it.
- Everything drawn from these is our own; no picture is copied, no person's data is in it.

## Illustrative
- Where every gland, pool, vessel and organelle lies is chance; the pools are drawn half open, as in a fold that is a little swollen, and full of blood. The folds' rear ends, how they taper and their shape at the front are drawn after anatomy books over that story's head, not measured. The skin under the cells is
  drawn 10 um thick. The bag of a gland some 45 um.
- The colours: fresh tissue, warm, with the nuclei tinted as if stained, mitochondria orange. A tuft of the lawn seen from afar is ten blades where a cell has some two hundred hairs, each blade four times as thick as a hair; the
  waves run more evenly than in life.
- The watery film and the slime over it are not drawn as a skin (a clear film in the air read as a tarpaulin): slime is what the slime cells hold and the few long threads near the virus. The microvilli near the virus are lower than the others, so that one sees it. The sugars are drawn coarser and fewer than they are.
- The proteins in the crowd are true in size, not in kind or number.
