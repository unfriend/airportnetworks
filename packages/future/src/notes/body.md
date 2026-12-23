# The whole body in the scanner (set `body`)

Data: `data/body.bin` (2,014 kB), made by `src/models/body.mjs` from two downloads.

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

- **The skin** is one wall made from the file's two. The face is smoothed until it is nobody's, and a sleeping face
  is modelled on that by hand (`FACE`): closed lids, wings of the nose, lips. Groin and navel are smoothed away.
- **Every organ** is melted from its many pieces into one closed surface, a little smoother than the file. The large and small bowel are
  sharpened after that, so that the pouches of the colon show. The brain's folds are a picture of its own surface before it was made coarser.
- **The heart** is melted from the file's hollows, each given a wall. What takes the tracer in it is the thick wall of the left chamber: a cup worked
  out in the shader (`chamber`), between two ellipsoids laid into the file's left chamber (`LV`), open where the valves are, soft at its edges.
- **The kidneys**, with the bright cups inside them that gather the urine, and the ureters are the file's. The bladder is drawn full, a round body in the
  place of the file's empty one (`BLADDER`), and the bowel beside it gives way (`roomy`).
- **The lungs** are open patches in the atlas; each of the five lobes is what cannot be reached from outside through its patches, so the clefts
  between them stay. They give way to the heart and the great vessels, and rest on the file's own diaphragm, a thin dome.
- **The vessels** are centre lines of the file's arteries and veins, evened out; side twigs shorter than 7 to 34 mm (by width) are left out.
- **Drawn by hand**, since the files have none or leave a gap: the thyroid gland, the artery of each upper arm, the piece between the common and
  the inner carotid artery.
- **How much each organ takes** (`TRACER`, `SCAN`) follows the story of the whole-body PET (`pet`) in its order, brain most, on a scale that is not
  straight. It is illustrative, no measurement of a person. The stomach's change in disease is made up, and its name in the picture says so.
- **The tracer's way** keeps the order of a real injection in a vein of the arm (arm, right heart, lungs, left heart, arteries, organs, veins,
  bladder), not its times: minutes to an hour are about four seconds here.
- **The lines during the scan** are what such a scanner counts: an atom goes off, two rays leave it in opposite directions, and two blocks of the
  ring light up. 326 pairs stand for many millions. They start where the tracer is; the directions are by chance.
- **The threads** (21 ties, a thread each) are the ties of the PET story and two more for the stomach in disease: illustrative. Each is one smooth
  curve from the knot of one organ to the knot of the other (`KNOTS`, every knot on its organ, the kidneys two), in front of the organs and behind the
  skin, bent to the side where fewest others lie. It is no nerve and no vessel. Width goes by the tie's strength; in disease a tie that is lost thins
  to a hair, one that is new grows.
- **The scanner** is no maker's: a tube as long as he is, of eight units with nine rows of crystal blocks each, cut open in front so that he is seen. In a
  real whole-body scanner the person lies; here he stands and it comes up out of the floor.
- **The way in.** The scanner's picture, the bones and the skin fade; the stomach and the gullet come in as they are. The stomach's front is slit along
  its middle and draws back to its rim, which no surgeon could do. The wall is drawn about 3 mm thick, as when it is not stretched.
  - Its folds are grown on its inner surface as finger prints are made (`ridges`, two sets blended) and then built as solid ridges: they run from the dome to the outlet, branch, join and never
    cross, 10 mm from ridge to ridge and up to 6 mm high, lower towards the outlet. They are drawn, not from the file.
  - The two mouths (gullet, pylorus in its thick ring), the first of the duodenum beyond it, the lobed fat and the vessels along each curve, and
    the branches painted on the outside (`outside`), which go on from them, are drawn by hand after anatomy books' plain facts.
  - The cut edge is the front face of the set `tissue`, bent along the stomach's outline; it is as high as the fold behind it, measured on it.

## How it is drawn

- At most 125,000 triangles and 15 draws at a time; `cost.mjs` puts its dearest second at 5.5 of 11.1 ms.
- **The picture of the uptake** is a mesh of its own (`uptake`): the organs that take the tracer, drawn as a scanner's projection is worked out: at each
  point the brightest thing on the line of sight counts (`MaxEquation`), nothing is added up. So nothing burns out where organs lie one before the
  other, and no shell shows. Over a light room it is a dye instead. One scale of colour for all, ember to ivory (`hot`).
- The organs are not drawn as solids any more, but the stomach and the gullet, and these only on the way in (`uLook`).
- The see-through walls are kept to one each: a coarser copy a few millimetres within the skin (`person`), and one within the skull and the
  spine (`within`), leave their depth first.
- Over a light room (AR) glass is a dark, thin outline and the bones a grey shade; what glows is laid on with cover, since light cannot be
  seen before a bright wall.
- `person` holds the man at three levels (5,000, 1,600 and 420 triangles). `models/tower.mjs` takes one for its top floor: that is the person
  this scene begins with, so after a change to the skin make `tower.bin` again too.
- The organs, the skin and the stone man breathe and the heart beats in the vertex shader.
- On the way in the stomach's middle stays in the middle of the view until the cut takes over (`MID`, then `open.at`).
- The stomach's front goes over to the rim by its own numbers (`aRim`: the place on the rim, evened out among neighbours so that the flap does not tear
  where the stomach bends).
- As the scene leaves (its `_a`), the cut opens from the middle in a wave of light: what stands behind it is the slide of `tissue`.
  That slide comes under the cut from 408.7 s on, dark; its lamp and its slice show only where the cut has opened (`SETS.body.opening`, one line for both).

## To make it again

Unpack the two archives to `$FUTURE_SRC/body/bp3d-isa` and `.../bp3d-partof`, with `isa_element_parts.txt`, `partof_element_parts.txt` and
`hra-lung-male-v1.4.glb` in `$FUTURE_SRC/body`. Then:

    FUTURE_SRC=<downloads> node packages/future/src/models/body.mjs --cache <folder>    about nine minutes, later runs under one
        --fresh organs,shade      makes those stages again (skin0, skin1, skins, raw-<organ>, raw-lungs, vessels, organs, shade, uptake,
                                  counts, stomach, ways, ring)

After a change to the code of a stage name it with `--fresh`, or give a new folder. The cut's picture is painted by `tissue.mjs`
(`--only paint --faces front`) and is kept by that file's contents: after a change there, run this once more.

## What is weak

- At arm's length the collar bones and the shoulder blades show that they are coarse: flat bits of glass.
- Seen from the side, the rib cage is many pale layers one over the other.
- The uptake is drawn before every organ whatever its depth, as a projection is: with two eyes the kidneys may seem to float in front of the bowel.
- The veins and arteries painted on the stomach are a little like hairs from near by.
- The mucosa's surface has fine cobbles but no pits; the painted edge of the cut has finger-like tips, as the picture of `tissue` paints them.
- The gullet and the first of the duodenum end in a fade.
- At 387.5 to 389.5 s the scanner's upper rim lies behind the page's top buttons on a flat screen.
- Not yet seen in a headset.
