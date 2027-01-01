# The insides of both figures (`organs`, `organs_brain`)

What one sees when a figure or its skull is opened, and in glass. The sets are `src/sets/organs.js` and `src/sets/organs_brain.js`; the models
`src/models/organs.py` with its parts (`organs_base.py` the frame and the sources, `organs_shape.py` the solids, `organs_way.py` the bowel's way,
`organs_heart.py`, `organs_lung.py` the two lungs and the windpipe, `organs_chest.py` the great vessels, ribs, diaphragm, the skin that lines the chest and the heart's bag, `organs_cage.py` the glass figures' ribs, `organs_tiles.py` the skins, `organs_alone.py` the organs that come forward whole and are our own shapes), `organs_glass.py` what only glass shows,
`organs_brain.py` the whole brain.

## Where it is from

| What | From | Terms |
| --- | --- | --- |
| lungs, liver, gallbladder, spleen, pancreas, kidneys, bladder, duodenum, large bowel, womb, tubes, ovaries, prostate, windpipe, great vessels, pelvis (hers has only the wings of the hips there: her pubic bones and sit bones are the man's, see below); the vessel trees of the glass figures; the brain's place and size in each head | Human Reference Atlas, united female and male, v1.10 (HuBMAP) | CC BY 4.0 |
| stomach, gullet; ribs, cartilage, spine, breastbone, collar and shoulder bones | BodyParts3D 4.0, (c) The Database Center for Life Science | CC BY 4.0 |
| the heart, its form and its beat | `packages/muscle/data/heart.bin`, after Rodero and others 2021 | CC BY 4.0 |
| the brain's folds | fsaverage, FreeSurfer's average of 40 brains (Fischl and others 1999), as `packages/cdk5live/data/brain_hi.bin` has it, changed by us | FreeSurfer's own licence: copies and changed versions may be passed on if its part B goes with them (`../../licences/freesurfer.txt`) |
| the cerebellum and the stem | the MNI ICBM152 average (Fonov and others 2009), from the same file, its fine leaves ours | may be passed on with its notice (`../../licences/mni.txt`) |

The two brain averages are not CC BY: their texts have to travel with the app: they lie in `packages/inside/licences/` (a package's `src/` is not part of an installed copy). The owner has not confirmed them yet
(`docs/data-and-permissions.md`, "TO FILL", has the same question open for `cdk5live`).

The placenta of the female atlas body is left out. No photograph is in the files: colours and relief were drawn here after looking at surgical photographs.

## Measured there, and ours

- Place, size and form of the organs named above are the atlas's, in each body's own numbers. They were made one solid each, evened, and then pressed together: where two
  meet, the border lies half way.
- Drawn by us, measured nowhere: the small bowel's loops (a line that fills the room left, 7.6 m in her, 9.6 m in him), the fat, the apron of fat (the great omentum) with its
  vessels, the lining, the vessels on the stomach, the diaphragm (three millimetres over liver, stomach and spleen), the heart's bag, the fold and the cord on the liver, every colour.
- The lungs' form is what is left of the chest between ribs, heart and diaphragm, in the atlas's size and place. Each is one solid, its front domed (`round_front`) and its outline evened (`even`: nothing thinner than 5 mm, no shreds along the heart); the fissures are furrows cut last into the one skin. (Five lobes, each a body of its own, were loaves with black gaps between them.) The fissures, the windpipe's rings and the net of
  small fields on them are drawn by us, where they lie in life. In the opened figure they are a little smaller and rounder at the edges, as in an opened chest; whole ones come forward.
- Of the apron of fat (the great omentum) only a short fringe along the stomach's long curve is left: soft lobes that hang a finger's breadth, each fading into the next (`omentum`), so that the large bowel shows as the frame it is round the small one. In life the apron hangs down before the bowels; a surgeon turns it up to see them. (Drawn whole it looked like a crumbed cutlet, as a sheet like cloth, as a net like dough.)
- The aorta and the trunk of the lungs begin inside what the measured heart has of them (`roots`, `courses` in `organs_chest.py`): its own stumps end in torn edges. The same middle lines carry them in the glass figure.
- The ribs of the glass figures are tubes of oval section swept along their own middle lines (`organs_cage.py`), the breastbone a smooth plate.
- What lines the chest and the belly from within is one sheet that begins at the wall's inner edge all the way round (`rim`), with the ribs as paler bars in it. As a strip over the cage's own cut edge it hung before the wall like a rag where the cage ended.
- The gall bladder lies in its bed under the liver with its round end just past the edge, a neck and the beginning of its duct. The fold on the liver's front (the falciform ligament) is a thin
  sheet with the round cord in its free edge; both fade where they would go on to the navel.
- Shapes of our own that come forward, in the measures of the textbooks (Gray's Anatomy, 41st edition: kidney 11 by 6 by 3 cm, the right one a little lower; spleen about 12 by 7 by 3 to 4 cm;
  womb 7.5 by 5 by 2.5 cm, tubes 10 cm, ovary 3 by 1.5 by 1 cm; prostate 4 by 3 by 2 cm), seated at the atlas's places: the lungs with their clefts, notch and bronchi; the kidneys with adrenals,
  the great vessels, which run on into midriff and groin and thin out there in the dark, and both ureters down to the bladder (`NECK` in `organs_alone.py`: a thumb higher than in the atlas, hers also further back; before, pipes and vessels ended side by side in the air); the spleen, which turns its hollow side to the eye as it comes (`TURN` in `organs_glass.py`); the womb with tubes, ovaries and folds of lining; the bladder; the prostate with
  bladder neck, seminal vesicles and pelvic floor; the pancreas in the bend of the duodenum. The atlas's own are pressed flat between their neighbours or differ in size from side to side.
- What one sees from in front is drawn first (`seen_first` in `organs.py`), and with it what shows once lungs and fat are drawn aside from the heart (`drawn_aside`: the same rule as `uAside` in `sets/organs.js`,
  change both). No lobe of the lungs in the opened chest has an edge sharper than a fingertip.
- Her pubic bones and sit bones (`hips` in `organs_glass.py`): the atlas's woman has none, so that in glass her bladder and womb hung in the open under two wings. The man's are laid on her own wings by the wings of his
  (turned, sized and stretched till both lie on one another, some 3 mm apart), brought together at the joint in front, and the arch under it is opened as a woman's is. The proportions are hers, the detail is his.
- The atlas's bodies are a little wider in the flank than ours and hold their heads otherwise: what stands in glass is pressed under the figure's own skin (`tucked`: soft over the last 24 mm, never nearer than 5), and the voice
  box, the windpipe, the gullet and the great arteries' ends go with the figure's neck (`lean`: more the higher they lie, the voice box as one piece until its top lies under the chin: hers 22 mm down and 50 back, his 24 down and 3 back; until 29 December only the windpipe did, and her arteries came out through the throat).
  The voice box (`voice`) is the atlas's two gristles round a closed core, on cells of its own; the gullet's upper end (`swallow`) is ours, close behind the windpipe. The vessels of arms, legs and neck are ours, along the bones; each line ends exactly where the next begins (`soft_line`).
- In glass the ribs and the spine are two skins: as one the spine, behind everything, took half the triangles, and a rib had the edges of a box.
- The tags of fat on the large bowel are lobes a centimetre or two long that hang down along the bands (`tags` in `organs_shape.py`). As grains of 4 mm they looked like crumbs, in rows like dough: there are few now, and none where the bowel's front catches the light. In the coarser list of triangles they and the omentum have a number of their own (`thinned`): thinned with all the rest they looked cut out of paper.
- What runs on into the body (vessels, ureters, gullet, cords) fades at its end instead of ending in a cut: the generator writes how far gone a point is into `uv.y`, the skin's program fades it.
- The stomach comes with a piece of the gullet and the first bend of the bowel, the small bowel with its web, the large bowel with its appendix and the end of the small bowel that opens into it.
  Its last piece runs back into the pelvis, away from the eye: here it hangs straight down.
- Moved for the picture: the liver's front is a little rounder and its lower rim sharper; the stomach hangs lower than in the body it was taken from; her liver's left lobe is shorter.
- The heart beats 70 times a minute, the upper chambers first. Nothing else moves.
- The brain is the same average brain in both heads, set to each one's size and place: it is nobody's own. Laid on the atlas's brain first, it is then
  seated by hand in the opened skull (`SEAT` in `organs_brain.py`), and the skull's rim is cut to it: some 5 mm between them all round. `organs_brain.py --seat` does that alone, in half a minute, and leaves the brain's own bytes as they are: after every `shell.py pack`. All its vessels, the falx and the pale tufts along the midline are ours. Its colours come from `br_tone.py`, one rule with the folds of the way down (`notes/br_fold.md`).

## How it is built

- All in the trunk is made in one fixed frame, `organs_frame.json` (the figures' first fit), so that the numbers in the scripts keep their meaning. The last step takes it into
  the figures by `fit.json`; the opening is read from the skin's own data (`data/shell.bin`, the ring of the trunk) and taken back into that frame. After a new skin or fit:
  `organs.py wm --fresh all`, then `organs_glass.py` (the kidneys alone, half a minute a body: `organs_glass.py w --one kidneys`); `organs_brain.py`, which reads `fit.json`'s `brain` and the skull's rim. How each head
  leans its brain against the way that goes down it (`FITS.<body>.lean`) `src/fit.mjs` reckons from `organs_brain.bin`: build after it.
- Raw files lie outside the repository, under `~/insideraw` or where the environment says: `INSIDE_HRA` (the atlas's two `.glb`), `INSIDE_BP3D` (BodyParts3D's parts), `INSIDE_FOLDS` (the skin over
  the brain's folds and its larger vessels, written by the way down the brain), `INSIDE_WORK` (what is kept between runs), `INSIDE_LOOK` (pictures to look at).
- The shapes of a body and its skins are made in two runs (`organs.py m --shapes --fresh all`, then `organs.py m --only`): together they take some 5 GB, apart under 4.
- `organs.py` says, organ by organ, how many corners lie beyond the wall of the opening or outside the closed skin: both counts have to be nought.
- `organs.bin` (the first load): of each body what one sees from afar (`w`, `m`, `heart_w`, `heart_m`), the pictures, and in `meta` `keys` (the organs' numbers), `paint`, and for each body
  `where` (middle and size, mm of the figure's own frame), `balls` (to point at an organ by) and `low` and `top` (where the opening ends). `organs_fine.bin` (read once the story stands): the whole
  skins, a coarser set of triangles for each (`<body>_1`), those one can see from the opening first (`meta.<body>.front`). The coarser set begins with what one
  sees from in front (`far`), and then has, a stretch for each, what one sees besides when an organ has come forward out of its place (`out`): that is what stands behind a lifted organ.
- `organs_glass.bin`: the organs in glass, the vessel trees, the bones; triangles from the top down in bands of 20 mm (`meta.<body>.bands`), so that while the glass comes down only what is over
  its line is drawn. A coarser list of each (`_far`, `bands1`) is for the figure one is not at, for both in the hall, and for the organs below a head one goes to. The bones are milky glass: `notes/shell.md`, "Glass". `organs_whole_w.bin`, `organs_whole_m.bin`: the organs that come forward whole (`meta.at.<organ>`: its triangles, `few`: the
  coarser ones, drawn till the view is 25 cm wide (not the small bowel, which falls to splinters by them: `W_FULL`) and for the place it left, and its box). `src/build.mjs` reads from the boxes where one looks (`SEEN`).
- `organs_brain.bin`: one brain for both, with a coarser set of triangles for the figure one does not look at, a round map of its upper side (colour, fine relief), and in `meta` its
  scale, turn and shift in each figure. It is fetched after the first picture stands.
- Graphics programs: six for all of it, there from the set's birth (the organs' skin, opened and in glass, `uGL`; the heart; the vessels; the lines: bones in glass and the outline a lifted
  organ leaves; and of the first two a second one that never leaves a pixel out). A new look is a new number, not a new program: one costs a Quest 3 a tenth of a second and more.
- The place an organ left is one quiet dark hollow: its own inside wall, 8 mm before the bed behind it, in a dark red-brown whatever the organ (`hollow of the organ`; `meta.at.<organ>.hole`); in glass a faint outline.
- How an organ comes forward (`comes` in `sets/organs.js`): first up or down till all of it stands before the opening, then out through it, so that nothing goes through the wall. `RISE`, `UP`,
  `CLEAR` and `INTO` stand in `src/build.mjs` too: change both.
- What may be cut (`near`, a cord's faded end) is shaded even where something hides it, since the chip cannot throw it away beforehand. So the opened trunk has a second skin without those words (`CUTS` and `WHOLE`; `worn()` changes
  them), worn wherever none of it can come near the seat: with an organ lifted, and above a view of 8 cm. The lifted organ is drawn first (`renderOrder` -1), and hides what lies behind it. Together this took the spleen from .92 of the chip to .86.
- In glass the trunk of the lungs is blue and the aorta red, as in every atlas: the colour says which blood, not what the vessel looks like (the opened figure's are flesh).
- Close to an organ a glass figure ends softly well below the view (`SETS.shell.foot(w)`: from the place and the width of the view alone, never from a head): what lies under it is far out of the picture and only costs triangles.
- The arm's muscle in glass is the muscle wing's (`sets/mu_cut.js`) from -.9 on; only from further off is it ours.
- A lifted organ waits for its own file (`F.late`): before, its front alone, all that the opened trunk has of it, hung before the wall like a rag. The files are read ahead once a figure stands open or as glass, the one a visitor goes to first.
- In a headset the loader hands late files to the chip only while somebody waits (`WINGS.step`). A listed organ deeper than 1.05 counted as nobody waiting: spleen, pancreas, womb, bladder and prostate never came at a first visit. `BODY.late()` in `engine/e4_explore.js` says so now; they are there after one to two seconds. The same holds for what only glass shows: asked for down there at a first visit, the glass body stood empty. The whole organs of the figure one goes to are read as soon as it begins to open.
  What only glass shows is read ahead once one has stood still for four seconds; asked for sooner, it comes from the crown down (`F.scan`).
- What belongs to a lifted organ and turns to dark red bed with it (`BED`) does so evenly: a step in the shader at a set value was a jump in one frame.
- The bed is dark red-brown and matt, the ends of cut tubes go dark and dull over the last third and end in a clean edge (`go` in the skin's program). Worn away in dots, as they were, they crawled in the headset.
- What stands round a lifted organ is quieter and a little darker (`HUSH`); no part of it gets darker than a floor of light, or an organ in the shade was a black hole. Round one picked from the list they are also brought nearer to each other (`lq`, a root of how light each is): a black liver between a light bowel and a light stomach was what one saw first. Womb, bladder and prostate come 80 to 82 mm forward (`CLEAR`): nearer in, the wall's lower lip stood before them. The kidneys come 108: with 88 the bend of the large bowel lay before his left one in glass. Behind pancreas, kidneys and bowel the fat is bed too, and darker than the rest of it: by the coarser triangles its fringe looks like dry leaves.
- The lamps' light on wet skin is a small bright point in two wide weak ones (`LAMPS`), together running softly towards .33. One wide one lay on her liver, the flattest thing there, like chalk; cut off flat at a highest value it had a hard edge, like paint.
- **The midriff** is one whole dome with its cut edge in front, the apron one whole sheet of fat. (The heart's bag lay over it until 1 January 2027: notes/ht_wall.md.)
- **What lies low keeps behind the front the lowered cloth shows** (`behind()` in `organs.py`): her bladder stood 8 mm out through the shorts while the slit was short, and over the edge of the full opening; towards the wall's inner edge it goes back further still (22 mm), since in a headset one looks down on it. After a new `shell.py pack`: `organs.py --pack`.
- The person round an organ's stop is a cool grey, the insides behind it dark (`uCool`, `HUSH`).
- The outline a lifted organ leaves in glass ends at the crotch: what the womb has below it, freed for its way out, hung between the thighs.

## Measured

Quest 3 (two headsets), 29 December 2026, 90 Hz, share of the graphics chip, 48 places. Opened: the hall (as figurines) .84 to .85, heart -.95 .81, heart -1.15 .87 (with the heart's own wall, 59,000 triangles), liver .77 to .86, lungs .85, spleen .85,
large bowel .85, small bowel .84, stomach .83, brain .72 to .78, arm .76 to .77, nose .84. Glass: hall .77, brain .59 to .81, heart .75 to .84, liver .81, large bowel .82, womb .83, prostate .81, kidneys .84, arm .79 to .82, nose .80 to .81. Closed: hall .69, liver
.81 to .85, nose .85. No more than 30 draws and 246,000 triangles an eye (her arm in glass at -.55: the most there may be).
Frames missed: mostly while another organ's files were read ahead or put away. Ours: his whole organs drawn for the first time (`organs_whole_m`, 4.8 ms, his brain in glass at -.55, 3 of 88). The hall opened at -.1 missed 4 of 95 in one run with nothing named in them, none in another at 0.
