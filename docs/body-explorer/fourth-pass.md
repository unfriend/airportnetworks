# The fourth pass: the weak spots (2 January 2027)

The owner looked at the third pass in a headset on the morning of 2 January: "looks pretty good". By dialog: *Weak spots first*, then a spoken tour. What was promised: his hair, the corners of the liver's first opening, the torn
edge at the armpit in AR, the places between stops over our own limit; about 2 to 3 million tokens in all, and a word to the owner if it grows past that. So each order below is narrow, and its builder works lean.

**The baseline** (q3x, 2 January, 11:45 UTC, nobody wearing it, a real room behind; `docs/body-explorer/tools/headset/shoot.mjs --sec 1.5`): the seam -4.9 **.93** (232k triangles an eye), -5.45 **.94** (114k); brain -3.97 **.92** (207k), -5.2 **.94** (204k), his
-1.75 **.89**; inside the fibre -5.0 **.92**, -5.1 **.92**, -5.2 **.91** (104k); within the limit: heart -1.42 .82, -3.55 .81; arm -1.16 .82, -1.19 .82 (his .84); arm -4.3 .81; the nerve's end -4.3 .81; liver -1.3 .84.
The chip's share wavers by .02 to .03 from run to run: a change under .03 is not a change, measure it twice.

## For all three
- `builders-rules.md` beside this page holds: no deleting, no stash, no kill, no push, commit by explicit paths on your branch, heavy commands through `tools/heavy.sh`, foreground commands under 590 s (most should end within a minute or two: several widths in one `look.mjs` call, independent things side by side), never end your turn while something of yours runs.
- **Lean**: some sixty tool calls, at most twenty-five pictures looked at (as small sheets, and crops at full size where it counts). Read by Grep and line ranges; the files are large. Work out the look of a picture in Python or on one page first, then carry it over.
- The bar is unchanged: someone who does this for a living is impressed. Look, name the worst, mend, look again; if it still looks off after a few tweaks, build it another way.
- Page and headset both, her and him both. No new stop, no changed word, no changed width (`lw`) of a stop, nothing in `state()`.
- Note what you learnt in the part's page in `packages/inside/src/notes/`, in place, short; take your line out of `notes/open.md` only when it is really gone.
- Do not write the lists of graphics programs (`programs.mjs`) and do not commit built files of other wings: the join does both. Say in the report which wings' materials changed.

## A. The two people: his hair, and the arm in one's own room
Worktree `inside-shell`. Files: `src/sets/shell.js`, `src/models/shell_hair.py` and what packs it, `notes/shell.md`.
1. **His hair from outside reads as one smooth mass**, painted brown clay with a jagged hairline of straight polygon steps at the temple (seen at `m.brain` -.72 and -.9, and in the hall). It should be short cropped hair: strands with a direction, fine tone differences from lock to lock, a soft hairline that
   thins out in single hairs at forehead, temple and nape, a scalp that shows through a little at the edge. The cut hair (`HAIRCUT`, in the same file) shows how strands were drawn in the shader and faded by pixel size so they never flicker; `faces` and the head's own measures are there already. Hers must not get worse; if the same change makes hers better, take it.
   It must cost next to nothing: the head's program is already long (.89 at `m.brain` -1.75).
2. **On the way into the arm, in AR, the trunk goes into a dark that is not there.** On a page the background is a dark studio; in one's own room the trunk turns into a black-grey cut-out that stands beside the arm from -1.12 to about -1.3, with a torn edge at the armpit and grey scraps (headset pictures 13 to 15 in `$FB/look/w0h/`). What a person should see there: the trunk goes
   away cleanly and early, without a dark ghost, without an arm that hangs by itself before it fills the picture, and with a clean closed edge at the armpit. How is yours to choose (for instance: in AR the trunk leaves by a moving clean edge as the opening does, or dissolves in a fine even grain, before it darkens; see-through blending of a whole body costs the chip and shows its inside). On a page it may stay as it is, if that looks right.
3. If calls are left: the shirt's cut edge has steps of 1.7 mm; a straight fold on his flank.

## B. The liver's first opening
Worktree `inside-liver`. Files: `src/sets/organs.js` (`SLAB`, `slab9`, `FACE`), `src/sets/lv_cut.js`, `src/models/lv_cut.py`, `cut_light.py`, `lv_light.py`, `notes/lv_cut.md`, `notes/organs.md`.
1. **Its outline has corners** (-1.06 to -1.74, worst at -1.3): the cut's edge is the coarse net of the organ's skin. It should be one clean, slightly living curve, with a real edge: the thin glossy capsule, its thickness, the wet lip where a knife went through.
2. **The face is a flat red sheet with a few dark holes scattered evenly**, a little like cork. Look at real cut liver (photographs of the cut surface of a fresh, healthy human or pig liver; open licences only for anything kept): one or two large hepatic vein openings with thin walls, portal tracts with their pale sheath in threes, branching that runs out, a fine-grained surface with faint lobules, wet highlights that follow its relief. Composition: a few large things, a middle range, fine grain; not evenly spread.
3. **The second opening goes too fast** (-1.69 to -1.74) and the blocks are alike from -2.1 to -2.7, with one lonely triad floating at -2.3. Give the hand-over more way, and the blocks some difference in size, shape and tone, as real ones have.
Stay within .86 of the chip and the download size (the package has some 7 MB left under its limit of 64; use at most 1).

## C. The places over the limit
Worktree `inside-fibres`. Files: the sets and wings of heart (`ht_cell.js`, `ht_seam.js`, `ht_wall.js`), brain (`br_grove.js`, `br_cell.js`, `br_fold.js`), fibre (`mu_cell.js`, `mu_fibre.js`, `flesh_cell.js`), their notes.
1. Bring the seam at -4.9 and -5.45, the brain at -3.97, -5.2 and his -1.75, the fibre at -5.0 to -5.2 to **.86 or less**, without anything a visitor could see: compare the picture before and after at every place. First find out what costs: on the headset, hide one mesh at a time (`shoot.mjs` takes a place; the sets have their own switches), and tell corners from pixels: 114,000 triangles at .94 is pixels, not corners.
   Known cures in this story: nearest first within a list; what lies behind is not sent; no `discard` and no `gl_FragDepth`-like tests on large surfaces; long programs split by what a pixel can see (the far, the dark and the blurred need not work out a relief); pictures looked up once; what the card or the picture's edge hides is not drawn.
2. **The white sheath of the nerve ends in corners** at `w.muscle.nerve` -4.9 (a faceted stump): round its end, as a cut or tapering sheath looks.
3. If calls are left: the dark slab at the left of the one post at `w.muscle.skin` -7.98.
q3x is free for you (`--hs q3x` only; one run at a time, the tool holds a lock). It is the only builder who measures often; A and B measure once at the end.

---

# The second round: mend everything (2 January 2027, 13:40 UTC)

Built and joined on `fullbodyexplorer` (`d6a524574`): A, B and C above. Three fresh experts judged them: the two people 4 -> 5.5, the liver 4 -> 6, the places over the limit 6.5 -> 7. Spent by then about 3.9 million tokens (written and freshly read), over the
guess of 2 to 3; the owner, asked by dialog how far to go: **"Mend everything"** (guessed at 3 to 4 million more). So each of the 25 findings below is mended or stands here as not mended, with the reason. "For all three" above holds for all five; your worktree starts from the join.
Work leaner than the first round: some fifty tool calls. Everything on the page is seen with `look.mjs` (`--ar` for one's own room; `--way <end> --from <lw> --to <lw> --step .01` or `--ride` for motion: look at neighbouring frames as a sheet, that is where the experts found the worst).

## D. The arm in one's own room
Worktree `inside-shell`, branch `inside-arm`. Files: `sets/shell.js` (`SEAM`, `LEAVE`, `uKeep`, `uHide`), a new small data part or code for the end face; **not** `data/shell.bin` (E writes it). Pictures of the fault: `$FB/look/mine-ar.jpg`.
1. *(high)* **What is left above the arm** (-1.08 to -1.16, her worst): a large dome of bare chest and shoulder that ends in a hard round line; on her it reads as a bare breast. Decided: what stays is the arm and the cap of the shoulder alone (deltoid), the end runs along the groove between deltoid and chest in front, through the fold of the armpit below, behind the deltoid at the back. Nothing of the chest stays.
   It is **closed by a face in this story's own way of cutting** (thin line of skin, pale fat, dark red muscle with its bundles, the bone's round head in section), dim, calm, little contrast, so that someone who leans round the arm sees a finished model and no hollow, and from the front it is hardly seen. No wet red stump: a clean anatomical model.
2. *(high)* **The running edge** (-1.02 to -1.05) is wide and blurred: it looks like a lens fault beside a sharp arm, and at the end a lump of chest stands alone beside the arm. Decided: a narrow edge, a few millimetres on the body, without blur (as the story's other openings have it), that travels from the far side in one smooth line about along the arm's own direction, so that nothing that juts out (breast, belly, back) is ever left alone. It may start earlier (-.85) and go more slowly.
3. *(medium)* **Shirt and skin leave together**, at the same edge, up to the same last line: now all cloth is gone at once between -1.05 and -1.08 and bare skin stands where cloth was. At no width is anybody undressed.
4. *(low)* The armhole's rim pinches into a knot where it meets the arm (her, -1.05, bottom); his last line has small notches.
Proof: her and him, `--ar`, -.84 to -1.20 by .02 as a sheet, no jump between two frames; from the left and the right by 35 degrees (`--turn`); the page (not AR) unchanged or better; then the headset.

## E. Hair, hers and his, and the rim above it
Worktree `inside-brain`, branch `inside-hair`. Files: `data/shell.bin` and what packs it (`shell_crop.py`, `shell_hair.py`, `shell_shade.py`), in `sets/shell.js` only the hair (`fxHair`, `HAIRCUT`, `combed`) and the skull's rim; the rim may also lie in the brain's wing: find it.
1. *(medium)* **The opened skull's under edge**, above the hair (-.72 to -.9, closed and opened, both): broken dark and pale slivers in a dashed line, like two faces in one place. It is where the eye goes. Close it: the scalp runs up under the rim, or one continuous thin band of skin's thickness.
2. *(medium)* **His hairline** is a stencilled arc with an airbrushed blur, a wide bare band round the ear and a pointed tongue for a sideburn. A short cut ends close round the ear; the sideburn is square; the edge is made of single short hairs of uneven density over 5 to 8 mm, some scalp between them.
3. *(medium)* **His forehead** from near: a hard scalloped rim like a moulded wig piece, dark clumps behind it, dark pits at the temple; the sides are long parallel streaks, brushed fur or wood grain. Stagger the locks' ends, single hairs before the line, lighter roots there, shorter strands on the sides, a few degrees' difference from lock to lock.
4. *(medium)* **Hers**: a straight diagonal with a sharp point at the temple, a hard dark edge round the ear: a cap pulled on. The same feathered edge of single hairs, fine short ones at the temple, the point rounded off.
5. *(low)* Both outlines are perfectly smooth. A thin fringe that stands off the head at crown and nape: some hundred small cards or a shifted rim, gone by its size in points from afar, no flicker.
6. *(low)* Two faint straight lines down the skin of her shoulder into the armpit (-1.05 to -1.11): if they are meant as veins they must run as veins do (bend, fork, fade), else even them out.
7. If calls are left: the shirt's cut edge has steps of 1.7 mm; a kink in the armhole at `m.brain` -.9 (headset).
Cost: no dearer than now (.80 to .85 in the headset at the head).

## F. The liver's cut: its edge, its depth, its motion
Worktree `inside-liver`, branch `inside-cut`. Files: `sets/organs.js` (`SLAB`, `EDGE`, `FACE`, `slab9`), `sets/lv_cut.js`, `models/lv_edge.py` (`data/organs_fine.bin`); **not** `data/lv_cut.bin` nor the painting (G has them). `slab9` also stands in `lv_cut.py`: if you change its numbers, change them there too and tell the join, G paints with the new ones only if you agree on them early (`$FB/log/w5-cut.md`, first line: the final numbers of `slab9`, **within your first ten calls**, or leave them).
1. *(high)* **-1.8 (her, page, lower left)**: two or three hard black slivers through the face. Which surface is open there as organ and plate change over? Plates past the old line, or the skin kept under them until they cover it. Then -1.76 to -1.86 by .01, her and him.
2. *(high)* **-1.75, left edge**: the clean edge turns into a ragged zigzag with notches and a flap. The edge by distance (`aUv.x`) must hold all through the hand-over, the growing plates are cut by the same smooth line.
3. *(high)* **The cut has no depth** (-1.3 to -1.66): the face lies flush, ringed by an even pale bead with a dark line, and looks glued on. Decided: show that a slab is gone. The face lies deeper, at the top and at one side a steep wall of some 8 to 15 mm stands over it, in shadow on the side away from the light, with the same flesh on it, and its shadow falls a little onto the face; where the cut runs out at the organ's lower border it stays open as now. The rim is bright only where it faces the light, almost nothing elsewhere; the even dark line goes.
4. *(medium)* **The wet film** (-1.45 about the large vein; headset -2.3) is broad, milky, like frost. Wet liver has small hard bright points and short streaks that break along the relief, and full colour between them. Narrow the lobe, break it by the fine lie, keep its area small; in `plates.js` the same for the liver's plates at -2.1 to -2.3 (the nose uses that file too: only by a number of the liver's own).
5. *(medium)* **The start** (-1.06 to -1.32): a small almond window with a finished rim that grows: a porthole scaling up. The cut must begin at the organ's border and travel: the front of the blade has no rim yet, the rim stands only behind it. Look at it as a film.
6. *(low)* -1.75: a straight upright change of tone an eighth from the left: a plate's border. Match and feather it.

## G. The liver's face: what is painted on it
Worktree `inside-nerve`, branch `inside-face`. Files: `models/lv_cut.py`, `lv_trees.py`, `lv_light.py`, `data/lv_cut.bin`, `uTone` and the like in `sets/lv_cut.js`; **not** `sets/organs.js`, `plates.js` nor `organs_fine.bin` (F has them).
1. *(high)* **The tracts** (-1.3 to -1.8) read as pink plastic tubing laid on top: thick even light rims, glossy rods inside, a zigzag with a sharp elbow, a wavy white stripe. On a real cut face most are small round or oval sections in a thin whitish sheath, flush with the flesh; now and then one lies open along its length as a shallow groove with a thin wall. Turn the trees so that the plane crosses most branches; one run along, curved, no elbow; rims a third as wide, nearer the flesh in tone, uneven; no rod, no stripe; the three ways of the two or three largest triads large enough to be told apart at -1.3.
2. *(medium)* **The grain** (-1.6 to -2.1) is a regular lattice, in places a square cross-hatch, at one strength everywhere: orange peel. Two scales, bent, weaker, coming and going in patches. The dark holes at -1.9 to -2.1 are evenly dotted again: two thirds fewer, the rest gathered about the tracts.
3. *(medium)* **The colour jumps** from brown red (-1.9) to salmon orange (-2.1 to -2.7): one material all the way: bring the finer plates down (by `uTone` where that does it, else by painting them anew in one go), easing to today's look only where single cells are told apart (-3.1, the stop: unchanged).
4. *(medium)* **The blocks** at -2.3 to -2.7 are a honeycomb diagram: borders half as bright, the corners' yellow-green beads dull and different, the six blocks about ours with moved outer corners (ours stays: nine finer plates hang on it). The card says that the borders are fainter in a person; they are ours to draw, but quietly.
5. *(low, maker's own)* The one vein that dips under the face in the middle looks like a twisted ribbon.

## H. The nerve's end, and the one post
Worktree `inside-fibres`, branch `inside-end`. Files: `models/mu_end.py` and its data, `sets/mu_gap.js`, `mu_fibre.js`, `mu_skin.js`, `flesh_cell.js`.
1. *(high)* **The clear cap over the ending** (-4.5 to -4.87) is a sheet of cellophane with straight sides and corners. Round its outline and let it fade to nothing over its last micrometres: no edge is ever drawn.
2. *(medium)* **The white sheath's end** looks like a screw thread on a plastic hose: take the rings out as relief (at most a very faint change of tone in the last 2 to 3 um), let it narrow further and more slowly and meet the thin fibre with a small rounded lip; rougher, no continuous line of light.
3. *(medium)* **The mottle** where the bare fibre meets the first fork (-4.75, -4.9): a crumpled pale patch with a hard start and small notches. One welded surface with shared normals, or no two skins within some tens of nanometres.
4. *(low)* -5.25: a clear dome and pale rims over the swellings as the knife comes in: a soap bubble. Gone by -5.15, or cut by the same plane with a thin solid rim.
5. *(low)* `w.muscle.skin` -7.98: soft upright smear with faint steps where the slab was: a fine dither in the fade, rounder and quieter grain. And at -7.1 the disc's end as a patch with a straight edge (maker's own).
6. *(low)* The fibre at -5.1 reads .86 of .86: three readings; if the middle one is over .84, make one more thing cheaper there (the rods' far end, the skin outside the window).

# How the second round came out (joined 2 January 2027, 16:30 UTC)

Of the 25 findings 23 are mended, two in part. Five builders, one a part, each in its own worktree; joined by hand in the order end, hair, face, cut, arm, then looked at again as one thing and five more faults mended (the last table). Spent: about 12 million tokens (written and
freshly read) where 3 to 4 were guessed: the machine was started anew in the middle and all five began again, and long waits for pictures had every builder read its whole work again. Next time: two builders at most at once, each with pictures of its own.

| Finding | State |
|---|---|
| D1 what is left above the arm | mended: the arm alone with its shoulder's round, closed by a cut face of its own (`models/shell_end.py`); no chest, no dome |
| D2, D3 the running edge; shirt and skin | mended: one narrow edge from the front of the chest to the armpit, shirt, skin and lining at the same place; at no width is anybody undressed |
| D4 the knot in the armhole, the notches | mended; a step of 3 mm stays at her armpit |
| E1 to E4 the rim over the hair, his line, his forehead, her line | mended: single hairs, painted by rank; the scalp runs up to the cut and the wall begins behind it |
| E5 the outline's fringe | **in part**: some 800 cards a head, seen on the page; the headset's pictures are too small to show it |
| E6 the lines on her shoulder | mended (veins without an end; they fade above the elbow now) |
| E7 steps in the shirt and the armholes | **in part**: the armholes' line is drawn anew; the kink at the back of his is a fold in the form, and the opened shirt's edge keeps its 1.7 mm steps |
| F1, F2 the slivers and the ragged edge at the change-over | mended: skin and plates sink and end by the same measure |
| F3 no depth | mended: two steep walls, a floor that sinks 4.5 mm towards them, two sides that run out flat |
| F4 the milky film | mended: small hard points; toned down once more at the join, they read as spilled salt |
| F5 the porthole | mended: the knife enters along the lower border and travels up (-1.06 to -1.32) |
| F6 the change of tone at a plate's border | mended |
| G1 the tubing | mended: vessels are met in section, each in one thin uneven skin; one vein alone lies open lengthwise |
| G2, G4 the grain and the blocks | mended: both come and go in fields; only our own block is drawn plainly, and stays a nearly regular hexagon |
| G3 the colour | mended: one red-brown from -1.3 to -2.6 |
| G5 the twisted ribbon | mended |
| H1 to H5 the clear cap, the sheath's end, the mottle, the dome, the post | mended |
| H6 the fibre at -5.1 | read three times: .82, .79, .83 |

What the join itself showed, and what was done about it:

| Seen | Done |
|---|---|
| the vein that lies open lay level under two round holes: a smiling mouth | turned by 68 degrees and bent as an S (`turned` in `models/lv_trees.py`), plates 0 and 1 painted again |
| the wet points on the liver's face read as spilled salt | fewer, finer, paler, with a breath of broad light under them (`sets/organs.js`, `drops` in `sets/lv_cut.js`) |
| in a headset at -1.84 the plates stood out beside the liver in a pointed corner | from -1.822 on they grow as a round (35 mm and on), not as the edge's own limits let out |
| small orange flecks in the flesh beside the open arm's fat (older than this round) | the breath of blood on the fat's lobes lay on the flesh as well; now on the fat alone |

One fresh expert then judged the joined state from 20 pictures (sheets, full size, the Quest 3's own): heads and hair 5.5, the liver's cut 6.5, the arm in one's own room 7, the nerve's ending 6.5 of 10. Of the ten findings:

| Found | Done |
|---|---|
| a torn fringe round his cut head, on the headset | mended: the strip of hair stood 2 to 3 mm off the nose's own, smaller head, and the room showed between; it runs on under the scalp now (`combed` in `sets/shell.js`) |
| her knot near black beside brown hair | mended (`kn9`) |
| half a person while the arm is laid free (-.92 to -1.06) | stays: it is the way itself, seen for half a second in a ride at the normal speed; both stops beside it are whole (the person at -.75, the arm alone at -1.75). Whoever halts by hand there sees it |
| a scrap of shirt beside her arm at -1.04 | open, gone by -1.06 |
| a grey crescent between her ear and her hair | open, small |
| lids and brows thin, a doll's look; his temple sharp | open |
| blocks at -2.6 too even, their hatching too regular; the open vein a worm; the wet points | open: toned down twice already. In a person the borders are hardly to be seen: the card says so |
| the nerve's swellings like putty, the nuclei like lozenges; bare of their cover (the last Schwann cells) until the cut | open. The cover is the clear cell of H1: it is there, as a film one hardly sees |
| the liver's ligament hangs as a rounded end | open (-1.2) |
