# The section of stomach wall (set `tissue`)

Data: `data/tissue.bin` (1,334 kB), made by `src/models/tissue.mjs`. Nothing is downloaded for it.

## What is real, and from where

Nothing in this scene is anybody's tissue, and no picture of real tissue is in it. The rules it was grown by are textbook ones:

| What it follows | From |
| --- | --- |
| The order of the layers in the stomach's body: surface cells and pits, straight glands packed close, the thin muscle sheet, submucosa with the large vessels, a ring layer and a long layer of muscle, thin outer coat | Wikipedia "Stomach", "Gastric glands"; Gray 1918 (public domain) |
| Whole wall about 2 mm, lining about 1 mm (one unit of the scene is 1.8 mm) | PMC5890851, table III (body of the stomach 2.0 to 2.6 mm); Gray 1918 |
| Pits 0.12 to 0.25 mm apart, round or slit-like, some run together, a quarter of the lining deep, their floor open into the glands, three to six to a pit (two to four of them in the plane of a cut) | Wikipedia "Gastric mucosa", "Gastric glands"; pathologyoutlines.com |
| Furrows between fields of the lining, 1 to 3 mm apart (areae gastricae) | the same |
| Which cell sits where: surface cells round the pits, mucous neck cells below them, parietal cells (large, pink, the nucleus in their middle) most of all in the upper half of the glands and fewer towards the foot, chief cells (purple, the nucleus at their base) in the lower half | the same |
| The free vessels: an artery and a vein in the submucosa, small ones rising through the lining and forking, long capillary loops between the glands and close rings round the pits | the order vessel casts of the stomach show; drawn, not traced |
| The two stains: haematoxylin blue in the nuclei and the chief cells' bodies, eosin pink in the rest. They are added up as densities, as dyes in a film are | usual laboratory practice; the tones were measured on photographs of real sections |
| The net: a true Delaunay triangulation of the 8,469 nuclei on the cut face. Links over 48 micrometres, over a hole or across a pit are cut: 22,885 are left | worked out in `tissue.mjs` |

Facts are not copied text; the pages were read on 23 December 2026. Photographs of real sections were looked at while painting and are
neither in the repository nor in the app.

Credit line (as in the panel): "Rendeiro et al., Nature (2021); Abila et al., Nature Medicine (2026). Tissue drawn, not a patient sample."

The cells on the cut face: 2,363 chief, 1,424 fibroblasts, 1,239 parietal, 1,164 muscle, 796 surface, 771 neck, 452 immune, 260 vessel.
These are counts in this drawing, never a finding.

## What is drawn, or made simpler

- **One solid.** Pits, glands, vessels, bundles and layers are one field in space (`solid`, `what`). The front, the two ends, the top and
  the back are cuts through the same field, so the glands on one face meet those of the next at the edge. The field leans and waves only a
  little (`straight`), as in a section cut well along the glands, so most are met lengthwise from the pit to the muscle sheet.
- **Three cuts are planned** (`CUTS`: the front, the wall behind the free vessels, the right end): a row of pits and a row of glands is laid
  along each and keeps to it, or a flat cut through a random field would meet hardly one gland from its mouth to its foot. Between the cuts
  pits and glands lie at random, never nearer than their neighbours allow.
- **Cells are 1.4 times life size**, so that some 8,500 fill the face and not twice as many.
- **Left out:** the innermost, slanting muscle layer (it is not there in every part of the stomach), the endocrine cells, the lymph vessels.
- **Immune cells** (yellow in the marked picture) are few in the loose tissue; one small lymph follicle with a paler centre lies at the glands'
  feet. The fibroblasts among them are a dim grey violet there, since no stain picks them out.
- **The loose red cells** in the open vessels are about two and a half times life size, or nobody could see their shape.
- **The slide** is clear glass: the lamp shines through it in a soft field behind the section (`poolAt`), what lies behind shows beside it, its
  edges are bright and one broad reflection goes over it every nine seconds. It has the proportions of a real one (26 to 76 mm, 1 mm thick, with a frosted end), but a real one would carry this piece of
  wall as a speck 3 mm long. The number on the frosted end means nothing.
- **The block** is what the section was cut from, but wet and lit from in front: real blocks are embedded in paraffin and look white. At its
  left end the tissue is taken away from its vessels: an artery (red) and a vein (violet) on the muscle, one branch of each cut open; four
  arterioles and three venules climb the wall from them, half sunk in it (`tree`).
- **The marked picture** follows multiplexed imaging (one colour a kind of cell on black, each cell as bright as it happens to be). The
  colours are ours; no protein is named.
- **The cloud** is a drawing: each kind of cell has its places in it, nothing was computed from measurements. Each of the 42 points it ends in
  takes the colours of the cells that go into it, in their shares, as a swirl that settles, and is larger the more of them there are; they are
  the places of `join.embed`, where the people of the set `team` stand next, and warm to the lamps' colour as the team comes (`S.tissue_a`).

## How it is drawn

- At `tissue_block` 0 the slice is a picture in the slide's field of light (its outline as fine as the picture). From .02 on one mesh of
  69,600 triangles stands in the same place with the same picture; what lies deeper than `uDepth` is thrown away in the shader. The slide
  draws back out of it, then swings round the block's lower edge and in under it (`plate`), so nothing fades away in view.
- The free vessels (19,600 triangles) are last in the mesh's index and are left out once the stain has gone down.
- The mesh is kept as steps from point to point, with no place on the sheet: `CELLS.prep` puts it together again (`unpack`), with every
  cell's place in the net, the cloud and its sample, in about 28 slices while the story loads (the longest 13 to 20 ms on a cloud machine).
- One sheet of 3072 x 3072 holds the brightness of all faces (one channel), the pencilled number and what lies about on the glass; one of
  768 x 768 holds the colour; one of 1536 x 1024 (16 bits a point) the marked picture of the cut face. Together about 20 MB, mip levels included.
- When the cells leave, each goes dark at about the moment its point goes: the order is the same sum of sines in the shader (`orderAt`) and in
  `CELLS` (`order`). Change both or neither.
- The set `body` ends its flight into the stomach with this same front face (`body.mjs` calls `tissue.mjs --only paint --faces front`).
  After a change to the painting, make `body.bin` again too.
- The words of the marked picture (`cells.surface`, `cells.parietal`, `cells.chief`, `cells.immune`, `cells.vessel`) are read from
  `text.json`; until they are there the set shows its own.

## To make it again

    node packages/future/src/models/tissue.mjs              about eight minutes; the same numbers every time
        --only face --faces top,front                       paints these faces again for the next --old paint
        --only paint --faces front,left --pics <folder>     faces as png, to look at (--crop x0,y0,x1,y1: a part; --marks: the marked picture too)
        --old paint   or   --old paint,skin                 keeps that part of the last run (in $TISSUE_WORK)

## What is weak

- At under 20 cm the picture shows its points (one is about 1 micrometre).
- The sides are painted at a fifth of the front's detail and are a little ragged close up.
- Behind the free vessels the wall's painting is stretched and has a few grey patches under the pits, seen only from closer than the story goes.
- With the net on show an eye in a headset draws 139,000 triangles, just under the 140,000 asked for; on a page with its lens on 184,000,
  since the lens has the threads drawn a second time.
- In the net the foot of the glands has long dark gaps: there the nuclei stand at the glands' rim and the links over the hollow are cut.
- Over a light room the net's threads turn to a dull copper (the shared look dyes light there), so it glows less than in the dark.
- Not yet seen in a headset.
