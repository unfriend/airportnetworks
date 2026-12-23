# The whole body in the scanner (set `body`)

Data: `data/body.bin` (2,028 kB), made by `src/models/body.mjs` from two downloads.

## What is real, and from where

| What | From | Licence |
| --- | --- | --- |
| Skin, skeleton, brain, heart, liver, gall bladder, stomach, spleen, pancreas, kidneys, adrenals, ureters, bladder, small and large bowel, gullet, windpipe, arteries and veins: one consistent male body | BodyParts3D 4.0, `isa_BP3D_4.0_obj_99.zip` and `partof_BP3D_4.0_obj_99.zip`, <https://dbarchive.biosciencedbc.jp/en/bodyparts3d/> | CC BY 4.0 (read in the download's own README) |
| The lungs' outline (BodyParts3D has none that can be used here) | Human Reference Atlas, 3D Reference Organ for Lung, Male, v1.4 | CC BY 4.0 |

Credit lines:

- BodyParts3D, (c) The Database Center for Life Science licensed under CC Attribution 4.0 International.
- Browne K, Schlehlein H. 3D Reference Organ for Lung, Male, v1.4. HuBMAP Human Reference Atlas. CC BY 4.0.

For the panel, short: "Body: BodyParts3D 4.0; lungs: Human Reference Atlas (both CC BY 4.0). Uptake and organ network illustrative."

He is 1.72 m tall in the files and 2 high in the set (soles at y -1): one unit of the set is 86 cm. Nothing was moved from its place; the
lungs are fitted into the rib cage. Pictures of cinematic rendering and of PET scans were looked at while making it and are neither in the
repository nor in the app.

## What is drawn, or made simpler

- **The skin** is one wall made from the file's two. Face, groin and navel are smoothed until they are nobody's; the eyes are closed.
- **Every organ** is melted from its many pieces into one closed surface, a little smoother than the file. The large and small bowel are
  sharpened after that, so that the pouches of the colon show. The brain's folds are a picture of its own surface before it was made coarser.
- **The heart** is melted from the file's hollows, each given a wall: 10 mm round the left chamber, 4.5 mm round the right one, 1.2 mm round the
  two upper ones. The bright ring is worked out, not a surface: how far each line of sight runs through the wall between two ellipsoids laid into the
  left chamber (`LV`), open where the valves are.
- **The lungs** are open patches in the atlas; each of the five lobes is what cannot be reached from outside through its patches, so the clefts
  between them stay. They give way to the heart and the great vessels, and rest on the file's own diaphragm, a thin dome.
- **The vessels** are centre lines of the file's arteries and veins, evened out; side twigs shorter than 7 to 34 mm (by width) are left out.
- **Drawn by hand**, since the files have none or leave a gap: the thyroid gland, the artery of each upper arm, the piece between the common and
  the inner carotid artery.
- **How much each organ takes** (`TRACER` for the solid organs, `SCAN` for the see-through picture) follows the story of the whole-body PET (`pet`)
  in its order, brain most, on a scale that is not straight. It is illustrative, no measurement of a person. The stomach's change in disease is
  made up.
- **The tracer's way** keeps the order of a real injection in a vein of the arm (arm, right heart, lungs, left heart, arteries, organs, veins,
  bladder), not its times: minutes to an hour are about four seconds here. The points that flash and settle (3,186) stand for a scan that
  gathers counts; where they fall follows the uptake, but they are not simulated counts.
- **The threads** (21 ties, 48 threads) are the ties of the PET story and two more for the stomach in disease: illustrative. Each runs from the
  knot of one organ to the knot of the other (`KNOTS`, 13 places, the kidneys two), in front of the organs and behind the skin, bent to the side
  where fewest others lie. It is no nerve and no vessel. Width goes by the tie's strength.
- **The ring** is no maker's scanner: one narrow ring of 60 blocks that goes down over him standing. A real whole-body scanner is a tube about
  one to two metres long and the person lies in it. Which blocks light up is by chance.
- **The way in.** Skin, ribs and lungs fade, the liver goes up and back and gets smaller, the bowel sinks, and the stomach's front is slit along its
  middle and turns over its rim, which no camera could do. The wall is drawn about 3 mm thick, as when it is not stretched.
  - Its folds are grown on its inner surface as finger prints are made (`ridges`): they run from the dome to the outlet, branch, join and never
    cross, 10 mm from ridge to ridge and up to 6 mm high, lower towards the outlet. They are drawn, not from the file.
  - The two mouths (gullet, pylorus in its thick ring), the first of the duodenum beyond it, the fat and the two vessels along each curve, and
    the branches painted on the outside (`outside`) are drawn by hand after anatomy books' plain facts.
  - The cut edge is the front face of the set `tissue`, bent along the stomach's outline; it is as high as the fold behind it, measured on it.

## How it is drawn

- At most 139,700 triangles and 16 draws at a time; `cost.mjs` puts its dearest second at 5.9 of 11.1 ms (407.4 s).
- **The picture of the uptake** is a mesh of its own (`uptake`): soft shells round all that takes the tracer, see-through, drawn as if they stood
  before the organs, so that kidneys, spine and bladder add their light through what lies before them. The organs themselves are a cool grey clay
  while he is scanned and take their own colours only on the way to the stomach (`uLook`).
- Drawn brightness from the front at the end (0 to 1): left chamber's wall .54, bladder .50, kidneys .45, brain .42 (with its dark furrows),
  stomach .26, spleen .24, liver .19, the hollow of the chamber .14, small bowel .13.
- The see-through walls are kept to one each: a coarser copy a few millimetres within the skin (`person`), and one within the skull and the
  spine (`within`), leave their depth first.
- Over a light room (AR) glass is a dark, thin outline and the bones a grey shade; what glows is laid on with cover, since light cannot be
  seen before a bright wall.
- `person` holds the man at three levels (5,000, 1,600 and 420 triangles). `models/tower.mjs` takes one for its top floor: that is the person
  this scene begins with, so after a change to the skin make `tower.bin` again too.
- The organs, the skin and the stone man breathe and the heart beats in the vertex shader.
- On the way in the stomach's middle stays in the middle of the view until the cut takes over (`MID`, then `open.at`).
- As the scene leaves (its `_a`), the cut opens from the middle in a wave of light: what stands behind it is the slide of `tissue`.

## To make it again

Unpack the two archives to `$FUTURE_SRC/body/bp3d-isa` and `.../bp3d-partof`, with `isa_element_parts.txt`, `partof_element_parts.txt` and
`hra-lung-male-v1.4.glb` in `$FUTURE_SRC/body`. Then:

    FUTURE_SRC=<downloads> node packages/future/src/models/body.mjs --cache <folder>    about nine minutes, later runs under one
        --fresh organs,shade      makes those stages again (skin0, skin1, skins, raw-<organ>, raw-lungs, vessels, organs, shade, uptake,
                                  counts, stomach, ways, ring)

After a change to the code of a stage name it with `--fresh`, or give a new folder. The cut's picture is painted by `tissue.mjs`
(`--only paint --faces front`) and is kept by that file's contents: after a change there, run this once more.

## What is weak

- At arm's length the collar bones, the shoulder blades and the cartilage at the breastbone show that they are coarse: flat bits of glass.
- Seen from the side, the rib cage is many pale layers one over the other.
- The uptake is drawn before every organ whatever its depth: with two eyes the light of the kidneys may seem to float in front of the bowel.
- Where two folds of the stomach meet the cut under an overhang, a small dark gap can show at the edge (body_zoom about .56).
- The mucosa's surface is smooth between the folds; close to the cut it is a plain colour behind the picture's fine edge.
- The liver goes aside as one stiff piece.
- The cut's lining has finger-like tips, as the picture of `tissue` paints them; a stomach has pits.
- Not yet seen in a headset.
