# The folds of the nose cut across (set `ns_cut`)

One plane across the lower and the middle nasal fold (the inferior and the middle turbinate), some 3 cm behind the nostril, seen from the throat's side: two scrolls, a curl of thin bone in each, the lining all round it. Shown from
10^-1.4 to 10^-5.2 m a view unit (what is far off behind the lawn stays on to 10^-5.7). In the wing (`src/wings/nose.mjs`) the flu story's SITE lies here, on the level upper side of the lower fold, and its lawn, its cell, its virus
and its nucleus with it.

- The way in (`NOSEHEAD` in ns_cut.js): that story's cut head turns by 50 degrees about the place (-1.36 to -1.68), so that one looks along the folds from behind; then their short rear ends, all that lies before the plane and stands
  out from the side wall, are drawn off towards the throat as one piece and melt (-1.50 to -1.82). What is left is the section. There is no hole one looks through: before the plane the side wall goes on, worked out without
  its folds (`field`: the deepest lining over each place, its ridges taken off). At its top the cut ends in a level face, 15.5 mm over our place, in the root of the middle fold: what hangs over it stays.
- `src/models/ns_cut.py`: `field`, `section`, `cut`, `paint`, `pack` (work in `$NS_WORK`; the light is `lv_cut.py`'s). Writes `data/ns_cut.bin`: seven plates of the cut, 3.2 cm to 0.1 mm wide, and two that look from below (the middle fold), the cells
  that bear hairs, and how the lining lies round our place.
- The large shape is read from the flu story's own head (`packages/infection/data/head.bin`: sculpted there after anatomy books, nobody's scan). The cells of the lining stand where its cut face has them
  (`carpet.bin`, picture `face`), so that its cell opens among the same neighbours, and the hairs where its cells stand seen from above (`cells`). All are named in `src/ties.json`.
- What the fold is made of lies in layers along its lining: `section` measures, for each place of the plane, how far along the lining the nearest place lies from ours, and how far inside the bone it is. The bones (`BONES`) are drawn by
  hand along the middle of each scroll, thinner towards the curled end.
- What belongs to the middle fold and what to the lower one is told by a sheet in the middle of the slit (`between`), and the colours by how far a place is from our cell, never by the plate: else each plate's edge shows.
- That story's head stands round it until -2.8; behind the plane its walls give way to our lining from the cut's edge back (-1.80 to -2.04). Then one far square of haze stands behind all (`wall`), so that no gap shows black. What is
  far off goes over into the passage itself, out of focus (`air` in plates.js, worked out by direction).
- The lawn (`NOSELAWN`): from -3.4 to -3.6 the hairs grow out of the picture as solid blades, a tuft on each cell that bears hairs, and beat in that story's own waves; that story's own hairs take over from -4.2 on. Behind them, where a tuft
  is too small to tell, the waves alone go over the lining, pale and wet on their crests. The fold rises behind our place; as one comes down to the lawn that hill sinks (`level`), or it hid the passage.
- The way over into that story's own cell (`NOSECUT`, `NOSEOPEN` in ns_cut.js) goes in two steps, no two pictures laid over each other. From -4.34 to -4.93 its lawn takes ours' place, from the cut's edge back to the horizon;
  ours has taken on its pale tone before. From -4.80 to -5.18 the front of our wall is cut away, cell by cell from the middle one outwards, each from the top down along its own borders (`SEAMS`, read from that story's cut face:
  `ns_cut.py seams`), with a thin bright lip at the edge: behind it that story's open cell stands ready. Its own light in the cells beside it comes with their opening. The passage behind the lawn then goes over into that
  story's backdrop, -5.2 to -5.7.
- Of that story's lawn we leave out what sticks in the slime (pollen, fluff, soot), and its slime shines an eighth as strongly: its lamp was set for a view from another side.
- `src/sets/plates.js` draws them; `src/sets/ns_cut.js` says from where to where, and opens that story's head.

## What it follows
- Berger, Balum-Azim and Ophir, The normal inferior turbinate, Laryngoscope 113:1192 (2003): the inner lining is thicker than the bone and than the outer lining; the skin under the cells is clear and well marked, thicker on
  the inner side; loose tissue with many defence cells right under it; more glands in the outer lining; pools of blood (venous sinusoids) in the depth; the bone spongy, in woven beams; the arteries lie deepest, by the bone.
- AlSharhan et al., Braz J Otorhinolaryngol 90:101486 (2024), CC BY: sections of the four sides of the fold (looked at, not copied).
- The lining: cells some 50 um tall, all standing on the same skin, their nuclei at many heights; hairs 6 to 7 um; about one cell in five plump and full of slime; small cells at the foot (Beule, GMS Curr Top
  Otorhinolaryngol 9:Doc07, 2010; the flu story's notes/carpet.md).

## Illustrative
- Where every gland, pool and vessel lies is chance; the pools are drawn half open, as in a fold that is a little swollen, and full of blood. That the short rear ends come off as one piece is ours. The skin under the cells is drawn 10 um thick. The bag of a gland some 45 um.
- The colours: fresh tissue, warm, with the nuclei tinted as if stained. A tuft of the lawn seen from afar is ten blades where a cell has some two hundred hairs, each blade four times as thick as a hair; the waves run more
  evenly than in life.
