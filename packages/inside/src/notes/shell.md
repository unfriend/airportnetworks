# The two figures (set `shell`)

A woman and a man, life size, as museum figures of one pale warm clay in shirt and shorts of blue-grey linen: closed, opened at four places, or glass. Set: `sets/shell.js`; models: `models/shell*.py`; data: `data/shell.bin`; where everything lies: `models/fit.json`.

## Where it comes from

| What | Source | Licence |
| --- | --- | --- |
| Bodies: heads, hands, feet, limbs | Blender Studio, *Human Base Meshes* 1.4.1, the realistic woman and man (download.blender.org/demo/asset-bundles/human-base-meshes/; read by `shell_hbm.py`) | CC0 1.0 |
| How they stand, and the trunk round the organs | MakeHuman's base mesh, targets and rig (read by `packages/infection/src/models/hall_mh.py`) | CC0 |
| Organs the trunks are fitted round | Human Reference Atlas, united female and male v1.10 | CC BY 4.0 |
| Ribs in the wall, arm and leg bones in glass | BodyParts3D 4.0, as `packages/future/data/body.bin` has it | CC BY 4.0 |
| Skull, lower jaw, teeth and the seven bones of the neck in glass (`shell_skull.py`) | BodyParts3D 4.0, its own parts | CC BY 4.0 |
| Section through the head | `packages/infection/data/head.bin` (its sources: that story's notes) | as there |
| Hair, eyelids' set, cloth, folds, weave, pose, meat's pattern | our own numbers; the cloth falls by Blender's cloth solver (`shell_bpy.py`) | ours |

References looked at, none of them in the repository: for the stance Muybridge, a plate of standing figures (Wellcome Collection, public domain); for faces, hair and drapery portrait busts, terracottas and marbles of the Metropolitan Museum's open collection (CC0 pictures). No real person's face or body was copied: the sculpts are nobody's portrait.

## How it is made

1. `shell_body.py`: one mix of MakeHuman's targets a figure; stood on one straight leg, arms hanging; the skin eased outwards until every organ and rib has room (`held`). This is only the measure now: `shell_form.py` stands the sculptor's figures on its joints, limb by limb, and lays their trunk on its skin. `HEADED` makes the heads hold a grown brain, `lidded` lets the upper lids down a little over the eyes, `deep` shapes eyes and mouth.
2. `shell_cloth.py`: shirt and shorts are the figure's own skin, moved out a hand's breadth and dropped: Blender's cloth falls while the arms come down and the weight goes on to one leg (3 to 4 minutes a figure; kept in `SHELL_TMP/cloth-<k>-<hash>.npz`, the hash of the two scripts, the garment's numbers and the body). So every opening and every place of the sheet stays as it is. The cloth's own steps lie well behind the hems, which hang over freely.
   `shell_fine.py`, `shell_hair.py`: relief, hair in a few calm masses with a direction, every hem as a rolled band of its own, a seam.
3. `shell.py w` and `shell.py m`: from that a form of 58,000 triangles (and over the same corners a list of 27,000, `_less`, for a figure one is not at), a sheet of 2048 x 2048 (how the fine normal differs, open sky) and a small one (where cloth is; `tone()`: hair, lips, elbows, knees and knuckles a little darker). Under the cloth the sheet holds the cloth's own folds only: navel and cleft printed through.
4. `shell.py pack`: openings (`shell_open.py`), light and data file. It also writes what only the finished form can tell into `fit.json`: head, brain, skull, lifted forearm, true height, the way into the brain.

`shell_skull.py` comes before the first of them: skull, jaw and neck as smooth closed forms, kept in `$INSIDE_WORK/skull.pkl`; `fit.json`'s `cranium` says how the skull stands in each head (as large as leaves 4.5 mm of skin over it).

Run: `HRA=<atlas> HALL_SRC=<makehuman> INSIDE_HBM=<hbm_w.npz, hbm_m.npz> INSIDE_BPY=<a Python with bpy 5.2.6> SHELL_TMP=<scratch> node tools/forms/python.mjs packages/inside/src/models/shell.py w m pack` (5 minutes a figure, 8 for `pack`).

`fit.json`'s atlas, bend, bones and cut are settled: organs, ribs and the zoom stand on them. `shell_fit.py` writes them; `shell_fit.py brain` only the height and the way into the brain.

**After every new `shell.py w`, `m` or `pack`, the insides have to be made anew**, even when only the cloth changed: the wall's inner line moves with the skin, and an organ made for the old one stands through the wall or leaves a black gap. In this order, each from the shared Python (`tools/forms/python.mjs`): `organs_brain.py --seat` (the brain's place and its tough skin follow the skull's rim; the brain itself stays as it is), `organs.py` (they are fitted to the skin and the opening), `organs_glass.py` (its vessels lie along the bones), then `hall-figures.py` and `hall-place.py` (the people's shade and the plinths: `notes/hall.md`), and `programs.mjs --only nose` if the head's words changed.

## The openings

A figure opens by a moving edge, never by fading and never by a lid. `aStage` says at each place whether the trunk's, the skull's, the head's, the arm's opening takes it, and how far within its line it lies; the edge itself is one level line that runs down over the figure from the top of the opening to its foot, the wall's cut face behind it, the cloth laid down before it. How long it takes and when: `LIDS` in `engine/e4_explore.js` (.95 s, by time, never by place, so no opening is left half way).

**The edge stands in the seat's own line of sight** (`wiped` in `sets/shell.js`): a plane through the edge's place on the figure and a place a hand's breadth over the seat (the seat, never the live head). So what goes is never seen from its inner side, nothing leaves the figure's outline, and the line is level from where one sits. `OPENS` in `engine/e4_explore.js` says by nearness when each may begin. A head opens only once her side is turned to us (`faced`, within 14 degrees).

What stood here before, both given up on 1 January 2027: the trunk began as a slit over the pit of the stomach and grew to all sides (a pointed oval tear in her vest, half a second long), and the head let its near half slide off in one piece, turning (half a head flew through the hall, in front of the other figure).

- **The cloth lies down as the body opens.** Closed, the shirt hangs free of the belly by up to 4 cm. Cut open so it would stand off like a tent; so in the first third of the opening the cloth beside the line comes down on to the body and stays there (each of its places on to that place of the skin it was made of; `aLow`: how far, and its light, from `bared()` in `shell_open.py`; `LOW_` there and `LOWER` in the set are the same curve). A hem goes down whole, with the cloth it is sewn to.
- **Trunk.** `trunk()` gives the closed lines, `layers()` how thick fat and flesh are there: over the chest the great muscle, ribs with the short slanting muscles between them, the breastbone; at the belly the two straight muscles in their sheath with the white line between them, then three flat ones, to the sides. The inner edge is evened out along the ring (the body's own wall is calm; the fat takes up what the skin does). The picture `<w|m>_ribs` says for each place of the front how far the next rib's edge is (R), how deep it lies (G), how far from the middle line (B: metres / .1; in the chest: how much gristle) and where the chest ends (A).
- **The wall goes quiet** while one arrives at an organ of that figure: `uCalm`, the same formula and numbers as the organs' own (`sets/organs.js`).
- **Faces.** Since 1 January 2027 the two have eyes with an iris and a dark ring, lids, brows, lips and hair in quiet natural colours (`SETS.shell.faces`, drawn by the head's own shader in its own measures; no picture of a person is in it). As blank clay they were shop mannequins.
- **On the way into the arm the person stays whole** and steps back into the dark behind it once the arm fills the picture (`KEEP`; `SETS.shell.LEAVE`: from which `lw`, over how much of the way); past that only the arm is sent, and from -1.32 to -1.49 its skin is drawn apart to both sides, out of the picture (till -1.62 it cost .89 to .94 of the chip at -1.5). Until 1 January 2027 the person went at -.98, and an arm hung in the hall by itself. The trunk stands four centimetres aside as the arm opens, but only as far as skin is not the arm's (`sway`, arm share under .48: further on, a dark slit opened beside the window's tip); without that her shirt's hem cut into the window. In a room of one's own they go black first and thin out after: both at once, the far arm showed through the chest in torn pieces. Left in the dark for longer the unseen trunk cost .89 to .93 of the chip from -1.4 to -2.0.
- **Shade on the clothes** is evened out after the sculpting (`models/shell_shade.py`, the end of `pack`; `test-data.mjs` asks for it), and cloth takes the light a little from behind (`cl * uKey` in the set): with the edges left in her vest had a dark spot like a stain under the breast.
- **`set.glass`** says how far each figure is glass, for sets of other wings whose own state does not hold it: the heart's great vessels ended in black stumps over the lungs of the glass figure (`sets/ht_wall.js`).
- **Where the cloth ends** is said by a small picture whose dots are two millimetres wide; where that edge does not lie under its band (his right armhole, 6 mm beside it) it was a saw's. `shell_shade.py`, `edge`, draws the line anew through the dots' middle.
- **Weave, sheen and hem** are put away in three steps on every organ's way (`GLEAM` in `sets/shell.js`), on the arm's from -.64 to -.80: her shirt fills half the picture there, and with them it cost .88 to .89 of the chip, without .84 to .86.
- **Brows** are short strokes that slant outwards and up over a soft ground, thinner at both ends (`brow` in `sets/shell.js`): drawn with the strands of the head's hair they were two black bars.
- **Lists.** Each of a figure's three lists begins with what an open head has lost and ends with what an open trunk has (`mesh.userData.cuts`); once the edge is through, only the middle is sent. No `yield` of one's own there: the build puts the pauses in, and the set harness runs the set as a plain function.
- **Hair.** His is cropped and combed over in a few broad masses laid over each other, and runs out at temples and nape; both have brows, a low soft ridge a side; in the cut head the crease between her hair and its knot is bridged (`middle()`, 20 degrees), and the cut hair is closed all the way round (`plate()`): one place short, a black slot went through it straight behind the palate.
- **One straight crease** down his flank was five times as deep as any other fold; `eased()` in `shell.py` holds the strongest relief of the cloth back, and fills the narrow, all but black strips in its baked shade: they belong under a band, and where one had slipped a little, on his left shoulder, the strip stood beside it like soot.
- **Material.** Skin: pale warm clay under a breath of glaze; hair the same clay, a little darker, without it; cloth: dull, a blue-grey linen whose weave (`WEAVE`, worked out in the shader) shows only from near (a beige one read as bare skin in the headset, a light grey one as plaster). The glaze mirrors the hall's tall windows and the low sun (`uGleam`; how much of the hall's light there is: `hallLight.now`, `sets/look.js`), for the studio's picture has none of it; its brightness at a grazing edge is capped, or the outline sparkles. Light comes through only at ears, nose and fingers (`thin`): a hem is thin too, and glowed as a red dotted line.
- **The skin beside the opening** is made smooth first (`bared()` in `shell_open.py`): it was the cloth's own form with its folds and its hem, and once the cloth is gone there a bare hip had creases. Its places go onto an even surface laid through those about them (some 1 mm, 4 to 6 at a hem); where the cloth begins it is the cloth's again.
- **The opening's line is the same each time.** It is cut exactly at each height (read from the nearest corners it jumped by 5 mm), and the cloth starts from rounded places: cloth buckles, and a difference in the last place of its start moved a fold by 5 mm.
- To look at a body half open: `look.mjs --at m.liver --lw=-0.45 --look open --eval` with the sets' `w_open`, `m_open` held at a number.
- **Hems beside the opening.** `bared()` lays them by the outermost cloth near them, `shut()` closes the slits of lips and lids from behind, `skirted()` carries a hem's edge 4.5 mm on into the cloth: where the cloth lay a little lower one looked in under it. `alike()` gives a hem no more of the key than the cloth beside it: lit by itself its narrow edge was a white line down a shirt in the shade.
- **Armholes.** The arm's skin lies under the hem (`under()`), what its corners see of sky and key is evened out along it (`evened()`: forty rays a corner are noise, and it had a fringe of dark hairs), its inner side is dark, and so is the end of the shirt that shows between hem and arm (`within()`). Slivers of skin between hem and shirt wear cloth (`filled()`). Which hems are armholes says `holes()`: a ring that crosses the body's middle is the collar's, however far it reaches; by its place alone his collar was taken for an armhole and left a dark patch on the shirt. Which side of a hem a corner lies on is asked twice, by where the cloth is and by the armhole's middle: along a fold the first alone goes wrong, and cloth stood on the shoulder in teeth.
- **An arm held to the body presses the cloth** (`beside()` in `shell.py`): shirt that hung into the arm is laid 4 to 7 mm before it. It stands in `shell.py` and not in `shell_cloth.py`, whose text is the key of the kept cloth.
- **The cloth ends before the opening** in a hem of its own (`HEM` in the shader), and where the top's own hem or the belt meets that line it is cut off there: `<w|m>_hem` holds how far each point of the skin lies from the last line, from 20 mm within it to 65 mm outside. It has to go under nought within: cut off at nought it drew 2 mm steps into the cloth's edge. (What is left is some 0.3 mm of unevenness.) Nearer the opening the sheet's folds and shade are left out (`BARE`).
- **The glaze is smooth where the biscuit under it is not**: the window is mirrored by the mesh's own normal with a little of the sheet in it (`gn` in the shader). Mirrored by the fine grain too, its patch of light on a forearm had a rim like fur.
- **The plain skin** (`clay(bare, true)`; `GLEAM.value.w` at -2): beside liver and heart, round an organ picked from the list, and wherever glaze, weave and the hem's relief have faded out, a figure wears a skin whose program has none of them. Switched off by a number but still in the text they took .06 of a Quest 3's chip. It hangs on a hidden mesh (`skin w, plain`) so that its program is made at the load.
- **The wall's second skin** never leaves a pixel out, and is worn where nothing of it can come near the seat (`userData.skins`; why: `notes/organs.md`). The wall has no glaze (`coat`): it cost a look into the picture of the room at every pixel, for nothing one saw.
- **Head.** It opens as a cone from the cheek that flattens until it is the head's own middle plane (`middle()`). So the last line is the true outline of forehead, nose, lips and chin, with no wall and no second rim. In that plane lies the flu story's section, brought to this head's outline (`plate()`); round the palate (42 mm) it keeps its own size. Hair is cut through as clay (its kind: `X.cut.hair`).
- **On to the nose** the flu story's own head comes in as a ball round the palate (`wings/nose.mjs`), and the same ball is cut out of ours (`noseBall`, FX's `hole`): one face, never two. `CUTTINT` (here) and `TINT` (there) are the same words: change both.
- **The head's cut face stays lit on the way to the nose** (`uLit`) while everything round it goes dark: dimmed to black, it lay as black shards over the wing's own face in the same place. It leaves between 1.265 and 1.34 (`melt` in `ways/nose.js`), when the wing's head fills the view.
- **The skull's rim** is a stair of what one saws through: skin, fat, bone with its spongy middle, the tough skin (`skull()`, `thick()`). It follows the brain at a finger's nail all round and stands higher at the back; a level cut left a black trench.
- **What the opening takes** well inside its line lies up to 5 cm behind the front (`trunk_stage`): with 12 mm everywhere a dent under his vest's hem was left standing in the cut fat.
- **Arm.** The window goes down to the muscles as they lie there (`muscles()`: spindles between their sinews: two-headed biceps, the muscle under it, a strip of the bare bone, the sinew's fan at the elbow, the forearm's bellies). Its inner edge stays on the arm's own front: further round it ran over on to the vest and tore. In glass the same muscle stands in the glass arm, its ends fading into it. While the forearm lifts, the shade it was baked with goes (`aLift`).
- **The arm's middle and the muscle wing.** The arm's axis is moved from the joints it was posed by to the middle of its flesh (`ARM_MID` in `shell_open.py`: 6.5 mm at her shoulder, nought at the wrist; his nowhere). Since 31 December 2026 `mu_arm.py` lays a real arm under the sculpted skin along it and runs again whenever the arms in `shell.bin` change; `site.muscle` in `fit.json` was moved with it by hand (z only), so who runs `pack` again looks at that number. `sets/shell.js` draws the window in the right arm wider as one comes closer (`uDraw`).
- The trunk shuts on the way into head, brain or arm (`engine/e4_explore.js`, `bodyStep`).
- **Dusk.** On the way into an organ the light goes down first, then the body leaves by its edge (`SETS.shell.dusk`, the way's `melt`). From where it is dark on, and near heart and liver from 1.05 on (`u.close`, back at 1.02), the shorter list of triangles is drawn: the view is inside the opening and sees nothing of the outline.
- **The light baked for the closed cloth has a floor** (`t.a` in the set): under a fold that is gone once the cloth lies down, his hip kept a dark smudge.

## Params (`w_` and `m_`, each 0 to 1; `open`, `skull` and `arm` run evenly in time, the set eases them)

| Param | What it does |
| --- | --- |
| `open` | the course of the trunk's opening: the line, then the lid; behind it cloth, skin, fat, muscle, ribs, lining |
| `skull` | the cap from brow to nape, for the brain |
| `head` | the head's left half; it straightens as it is cut |
| `arm` | the right arm from under the shoulder to the middle of the forearm, which lifts |
| `glass` | the porcelain clears evenly before the glass that already stands there: the far half solid night blue, the bones as milky glass, one clear layer in front |

Every opening is a family of closed lines worked out beforehand (`ring`), of which the head uses all and the others the last: the wall's band is laid along the line in the vertex shader.

## Glass

- **Close to a glass head only the far half has the dark ground** (`uHalf`, from lw -.45 to -.70 on the brain's way): the solid night blue is the figure's inside skin, and from near one looked into the inside of the near cheek, ear and jaw: black shards before the brain. What of it lies on the seat's side of an upright plane through the brain is left out there; the side is the seat's, never a moving head's.
- **Bones are milky glass** (`SETS.shell.milk`; the organs' ribs and spine wear it too): drawn twice, first into the depth alone, then in colour, so that of all bones one behind the other only the foremost skin shows. As outlines every edge of every bone lay over every other: a face of shards.
- **The skull fits face and brain.** `skeleton` lays it by three things: its upper front teeth 33 mm and its chin 67 mm under the nose's tip, 7 mm outside the brain as it lies in this head (`brain_of`), 4.5 mm under the skin. By the skin alone hers sat 25 mm too high, with the teeth behind the nose. When a head or the brain's seat changes: `shell.py pack`, then `organs_glass.py` (vessels and neck bones hang on `fit.json`, `cranium`).
- **One leaf in front.** What of the clear skin lies inside the body (an arm's inner side, a fold) keeps the veil and loses the bright rim (`buried()`, `aHid`); the rims of folds before the chest are held back while one goes to an organ there (`uFront`).
- **Two lists of triangles** (`_clear1`, `_bones1`, and `_far` in `organs_glass.bin`), the coarser for the figure one is not at and for both in the hall. A second list over the same corners costs only its numbers.
- **Down to where it is sent** (`SETS.shell.foot`): close to an organ the figure fades out some 65 degrees below the eye, over a hand's breadth. Cut off by rows of triangles, nearer, it had a torn edge in the headset.
- `SETS.shell.beyond` says whether a figure lies wholly beyond the near cut: then all its skins are the ones without `discard`.

## Traps

- How a thing changes from pixel to pixel (`dFdx`, `fwidth`) is asked before any `if` that differs between pixels: inside one it is anything at all along the choice's edge. A dashed pale line stood round every opening and along every hem.
- The lining's skin without `discard` shows the inner side of what the opening has taken: a black splinter before the cut wall. Its triangles are sorted, those that stay first (`parted` cuts them along the line, so each one either goes or stays), and once the body is open only they are drawn.
- The opening's line is a share of the trunk's half width *without clothes*. By the clothed width it ran over the flank.
- The organs' shapes keep the figure's skin and the hollow in `INSIDE_WORK` (`shell`, `cave`): after a new body they must be made afresh (`organs.py --shapes <k> --fresh shell,cave,gut,loops`), or a coil of the bowel stands out through the flank.
- The brain is fitted against the bald head. With the hair it leant by half a radian to get out of the knot.
- What looks down (jaw, armpit, the underside of an arm) gets the sunlit floor's light in the shader (`BODY`): the studio's picture is dark below, and every such place looked like soot. The light's red wrap is for ears and fingers only.
- A hem runs along the smoothed edge of the cloth, the paper along the exact one: inside a thigh they part by up to 5 mm, and the skin between them stood out as a pale tear. `tuck` draws it in behind the hem.
- `FX.glass` takes the rim from the angle between the normal and the eye: a normal turned to the eye takes the rim away and leaves the veil.

- A triangle whose corners are folded away one by one is a spike across the room: leave it out of the index instead.
- The lining is a surface of its own, a finger's breadth inside the skin. The skin's own form moved inwards pokes through every cleft.
- The step where cloth ends lies under its band; the form's triangles would cut it into teeth.
- The hems' bands share one point of the sheet, a patch that is cloth and toned at once, as nothing else is; that is how `lining` and the shader tell them from the skin. From a few steps away a hem is thinner than a pixel: there it takes the direction and the light of the cloth under it (`soft`, `aSoft`), or its thin sides break up into dark and bright dots.
- A wall's ring must run so that its front is drawn (`sign` in `opened()`): the arm's once ran the other way and its wall was missing.
- A mix whose share goes past one runs on into the negative: that was the black line in the cut wall. A wave taken along a length mixed of x and y runs a metre within a corner: mix two waves (`WV`).
- Rays that start two millimetres off a surface stand inside the next lip: narrow grooves come out black.
- Paper that closes on itself (the knot) needs a seam: without one its last row is drawn across the whole strip.

## Measured

- Quest 3, 31 December 2026, 90 Hz, 78 places in four runs (both headsets): the hall closed .57, opened .73, glass with the network .65 (35 draws); heart .79 to .85, liver .81 to .86 (his at -1.05 .88 in both runs, the dearest place there is), brain .68 to .81, nose .73 to .83, arm .75 to .84, the organs picked from the list .78 to .85. In glass the arm at -.6 is the only place over 250,000 triangles (271,000; .75 to .78 of the chip).
- Before that, 29 December 2026, 48 places in the last two runs: both figures closed .69 of the graphics chip, opened .84 to .85, glass .77 (as figurines); his liver at -.95, closed, .85; the numbers by organ: `notes/organs.md`. Nearly all a place in the opened
  trunk costs is fill, not triangles: that is why the wall lost its glaze and got a second skin.
- Nearest to the headset's own seat (`LOOKER`, `tools/story/near.mjs`, `seated`; seven places, 27 December): her skin, .82 m, at the nose, -.95. A page's camera stands much farther off: do not measure it there.
