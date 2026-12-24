# head — the median section of a head, and the breath through the nose

The set at `WORLD.SITE`: 1 cm a unit, the origin on the soft palate's upper face, .25 m right of the hall's middle and
1.523 m up. You face -x in exact profile; the cut is the midline plane z = 0. What is nearer than the cut (z > 0) is the
hall's to let go; this set draws the section in that plane (`plate`), everything behind it (`wall`, z < 0), the breath
that goes through it, and a finer patch round SITE (`fine`) for the hand-over to the lawn.

Chapters: the end of *breath* (119 to 126 s, .33 to .25 m a view unit), *inside* (126 to 151, .1 to .004), the way out
(309 to 314) and *cut* (320 to 326). Params: `head_open`, `head_air`, `head_catch`.

## Where the shapes come from

- **BodyParts3D 4.0**, the part-of tree, the 99 % reduced polygon meshes. Credit line, which must travel with any
  release that ships `data/head.bin`:
  *BodyParts3D, © The Database Center for Life Science licensed under CC Attribution 4.0 International.*
  CC BY 4.0 allows derived work; only derived numbers are in the repository, never the download (it stays in the
  scratch folder). It is an anatomical model of an adult male, not a scan of a named person: no patient or donor data.
- The model is brought into our frame by a similarity fit (scale, turn, shift in the midline plane) on five landmarks
  of `src/models/you-profile.json` — front, nape, lips, nostrils, ears. The fit is cached in
  `src/models/head-fit.json` (scale .09705 cm a BP3D unit, turn .0420 rad, rms 7.2 mm over the five). The skin of the
  section is the profile itself, so the section meets the hall's head exactly; the bones, brain, tongue, jaw,
  vertebrae, cord, larynx and gullet are BP3D's own shapes cut at the midline (each part at its own depth: the lower
  jaw and the teeth a little off the midline, where a median section shows them).
- **Everything inside the airway is sculpted here**, not BP3D's: at 99 % reduction its nasal cavity has no detail at
  all. The vestibule, the three shelves (inferior, middle, superior) with the channels under them, the roof of the
  throat, the opening of the ear's tube with its ridge, the folds of the pharyngeal tonsil, the undulation of the
  wall, its vessels and the vestibule's hairs are signed distance fields put together with smooth unions, turned into
  a mesh by marching cubes and decimated. The septum is left out, as in every such drawing.
- Reference pictures were looked at, never copied and never shipped: public-domain engravings (etc.usf.edu, after
  Gray's), open-access figures in PMC, and one copyrighted atlas plate for the lateral wall (looked at only).

## What is illustrative

- **The droplets are drawn far too large.** A droplet a breath carries is 1 to 20 µm; at the widths of this chapter
  that is a fraction of a pixel. They are drawn about .1 to .3 mm across, and there are a few thousand, not the
  millions a breath carries. Their colour is `INF_DATA.colours.carry`, which marks the stowaway and what carries it.
- **The streams are a flat model of a round flow.** `div(h grad p) = 0` is solved on the open way of the section,
  where h is how deep the way stands open behind the plane (from the same distance field the wall is cut from); the
  streamlines are traced in that field and spread over the depth by hand. It gives the right picture — in at the
  nostril, up and over the shelves, slower and wider in the channels, round the back and down the throat — but it is
  not a flow computation: there is no turbulence behind the shelves, and the eddies are not solved.
- **Where the droplets stick** is chosen, not measured: a wall facing the oncoming air, no two nearer than .24 cm,
  each shown when the breath has reached it. One is put exactly at SITE because the story turns there.
- The soft palate round SITE (`fine`): the plane is y = 0 within the relief (.01 cm), the lining .05 mm thick in the
  colour the SPEC lays down (`#d98f86` lit), the loose layer under it .085 cm with its glands and small vessels, then
  muscle. The sizes are right; the pattern of the glands and the vessels is invented.
- The section is lit for the eye, not by physics: the bake is floored (the cut face at .14, the far half at .30) and
  the far half is given a soft head-lamp term, so the cavity reads as warm and open rather than black.

## The opening front (the hall must match it)

`head_open` 0 to 1 uncovers the section inside a ball: centre the nostril, **(-7.5, .6, 0) cm from SITE** (the world
point (.175, 1.529, 0) m), **radius 34 · head_open^1.25 cm**. At 1 the whole head and neck are uncovered. The hall's
`hall_you` should let its skin go over the same ball; the front is this set's definition, since the hall's had none
when this was built.

## What is weak

- The middle and superior shelves read less clearly than the inferior one, and a small pit is left where the inferior
  shelf's tube meets the wall at the back.
- The large soft-tissue fields of the cut face are flat at a middle width; the marbling is too fine to carry them.
- The hairs of the vestibule are straight scribbles.
- While the front moves (around 322.5 s) its edge shows as a circle drawn across the section.
- At the very closest widths the layers of `fine` read as bands; the lawn's carpet covers most of it there.
- Nothing of this has been seen on a headset: untested.

## How to rebuild

Download BodyParts3D 4.0 (part-of, 99 %) into a folder of its own outside the repository, then, with `HEAD_SRC`
pointing at it and a work folder of your own:

    ~/cellenv/b/bin/python -I packages/infection/src/models/head.py <work> map wall fine air
    HEAD_RAW=<work>/raw node packages/infection/src/models/head.mjs      # writes packages/infection/data/head.bin

`map` cuts and labels the midline map, `wall` sculpts and meshes the far half (and writes how deep the way stands
open), `fine` the patch round SITE, `air` solves the flow and lays the streams and the places where droplets stick.
`head.mjs` bakes the light and writes the one data file (about 1.0 MB zipped, 1.6 MB open; the budget is 1.6 MB).
Pictures: `node packages/infection/src/look.mjs head --p trip_at:139,head_open:1,head_air:1,head_catch:1 --out x.png`,
and the built story with `src/build.mjs` and `src/shot.mjs "122,131,143,147,310,324"`.
