# head — the median section of a head, and the breath through the nose

The set at `WORLD.SITE`: 1 cm a unit, the origin on the soft palate's upper face, .25 m right of the hall's middle and
1.523 m up. You face -x in exact profile; the cut is the midline plane z = 0. What is nearer than the cut (z > 0) is the
hall's to let go; this set draws the section in that plane (`plate`), everything behind it (`wall`, z < 0) and the breath
that goes through it. Close up the cut and the walls wear three pictures, one inside the other, the finest over SITE,
where the lawn's carpet takes over.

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
- **The outlines of the cut are drawn, not traced from a grid** (`src/models/head_draw.py`): each tissue is a
  polygon, from smooth curves through points chosen by hand where the anatomy is ours to draw (the airway, the palate,
  the nasal roof, the sinuses) and from BP3D's cut where it is measured — there the part is blurred and contoured
  below the cell, then resampled, so no step of the grid is left. The polygons do not overlap and share their edges,
  and the cut face is cut into triangles between them (`shapely.constrained_delaunay_triangles`), so there is no gap,
  no seam and no nested picture. Along the whole airway runs a rolled, uneven lining bead that turns over the edge
  into the hollow; it thins away within 2 cm of SITE, where the plane must stay flat for the lawn.
- **Everything inside the airway is sculpted here** (`src/models/head_wall.py`), not BP3D's: at 99 % reduction its
  nasal cavity has no detail at all. The hollow is the airway's own outline swept back to a side wall whose depth is
  given by a table (.5 cm high in the nose, 1.6 in the floor, 1.8 behind the throat), its corner rounded. The three
  shelves are bent leaves of balls whose section changes along them: thin where the leaf leaves the wall, a thick roll
  along its free edge, joined into the wall with a wide smooth union above and a narrow one under the roll, so a dark
  channel is left. The lowest is 5.1 cm long and hangs from an arched line with a wrinkled tail at the back, the
  middle one broad and steep-fronted from a third of the way back, the top one short and small near the roof. The
  mouth of the ear's tube is a dimple with a soft comma-shaped cushion round it and a fold running down; the roof of
  the throat carries the ridged pad of the pharyngeal tonsil, and the arches of the throat, the larynx's folds and the
  windpipe's rings follow. It is all one field, turned into a mesh by marching cubes and simplified to two levels
  (47,000 triangles close up, 20,000 while the hall still stands round the head). 88 hairs, 1.6 to 3.6 mm long,
  tapered and bent, are rooted in the wall of the vestibule and point down and out. The septum is left out, as in
  every such drawing.
- **The fine look is painted over the plane** (`src/models/head_paint.py`), as three pictures one inside the other:
  the whole head at .031 cm a pixel, the nose at .008 and SITE at .0012. Red says what is pale (fat, struts of bone,
  white matter) or dark (blood, marrow, a cleft) in the tissue it lies on; green and blue are the slope of its fine
  relief, which bends the normal. The colours themselves are the mesh's, so one picture only adds detail to the next
  and the finer one is blended in from its own border: no border can show. Every pattern is a function of the place in
  centimetres, so all three agree. The tongue's fibres fan from the chin, with fat streaks and a paler top edge;
  elsewhere fibres run along the muscle, set by what both borders of the tissue agree on. The small vessels are grown
  as trees from seeds along the lining and through the loose tissue, each ending where it meets another. The brain's
  folds come from a pattern that finds its own width (about 1.2 cm), led by the great clefts, with a grey rim, a white
  core and a thin dark cleft; the small brain has its tree. Nothing is tiled.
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
- **Where the droplets stick** is chosen, not measured: a wall facing the oncoming air that the seat can see, no two
  nearer than .17 cm, each shown when the breath has reached it. One is put exactly at SITE because the story turns
  there.
- The soft palate round SITE: the plane is y = 0 within the relief, the lining in the colour the SPEC lays down
  (`#d98f86` lit), the loose layer under it with its glands and small vessels, then muscle. The sizes are right; the
  pattern of the glands and the vessels is invented. **The layers are set to the lawn's own cut face** (`carpet.js`),
  so the hand-over cannot be seen: the lining .005 cm (the bead's width is taken down to that at SITE), a pale band to
  about .011 cm, the loose layer with the glands to about .09 cm, muscle below. Under a view about a centimetre wide
  (`uFine`) the pictures are past their grain and the flesh goes on in those colours alone, which is also what keeps
  the pictures from breaking into their blocks so close up.
- The section is lit for the eye, not by physics: the bake is floored (the cut face at .10, the far half at .32) and
  the far half is given a soft head-lamp term with a floor of its own, so the deepest channels read as a shaded
  lining, dark red, never black.

## The opening front (the hall must match it)

`head_open` 0 to 1 uncovers the section inside a ball: centre the nostril, **(-7.5, .6, 0) cm from SITE** (the world
point (.175, 1.529, 0) m), **radius 34 · head_open^1.25 cm**. At 1 the whole head and neck are uncovered. The hall's
`hall_you` should let its skin go over the same ball; the front is this set's definition, since the hall's had none
when this was built.

## What the hall's own head did to this section

The black line along the roof of the nose and the black patches behind the throat at 126 to 135 s were never holes in
this set: they were the hall's own head. Its skin is drawn on both sides (`side: THREE.DoubleSide` in `hall.js`), so
inside the opened head its far side stood between the eye and these walls — from behind, and from within where the
model's own mouth and nasal floor reach across the plane. With this set's walls hidden the same dark surface filled
the whole hollow; with the hall away (the set by itself) there was never any black. The cure is in
`hall.js`, one line in its cut: inside the opening front it lets go what faces away from the eye, and what the far
side turns towards the eye from within. Nothing of its silhouette, its rim or its hair is touched.

## What is weak

- The lining bead stands almost square to the pictures' plane, so where it faces the eye it takes its colour stretched
  and goes soft; about 144 s it reads as a blurred pale band. Only its own relief (the house grain) breaks it.
- The scallops of the throat's roof still show a slight waver against the bone about 142 s.
- A few faint patches of the baked shade show on the cut face just before the lawn takes over; the layers' own shading
  carries most of it, not all.
- From about 148 s the lawn's cut face and this one stand in the same plane; the lawn's patch ends in a straight edge
  about 311.3 s as the view widens again, which is the lawn's reach, not this set's.
- Nothing of this has been seen on a headset: untested.

## How to rebuild

Download BodyParts3D 4.0 (part-of, 99 %) into a folder of its own outside the repository, then, with `HEAD_SRC`
pointing at it and a work folder of your own:

    node tools/forms/python.mjs packages/infection/src/models/head.py <work>     # draw wall paint mesh air; about 4 min
    HEAD_RAW=<work>/raw node packages/infection/src/models/head.mjs            # writes packages/infection/data/head.bin

The steps may be named one at a time: `draw` the outlines (cached in `<work>/draw.pkl`; name it to draw them again),
`wall` the far half's field and mesh, `paint` the three pictures, `mesh` the cut face, the lining, the hairs and the
pictures as AVIF, `air` the flow with the streams and the places where droplets stick. Each step draws a picture of
itself in the work folder (`draw-nose.png`, `paint-nose.png`, `flow.png`). `head.mjs` bakes the light and writes the
one data file (1.5 MB zipped, 2.3 MB open, against a budget of 1.6 MB; the three pictures are 640x992, 1280x1034 and
1400x875, about 17 MB on a device, against 20 MB).
Pictures: `node tools/engine/shot.mjs infection head --p trip_at:139,head_open:1,head_air:1,head_catch:1 --out x.png`,
and the built story with `src/build.mjs` and `node tools/story/shot.mjs infection --at 122,131,138,141.5,144.5,313,322`.
