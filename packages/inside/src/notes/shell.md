# The two figures (set `shell`)

A woman and a man, life size, as unglazed porcelain: closed, opened at four places, or glass. Set: `sets/shell.js`; models: `models/shell*.py`; data: `data/shell.bin`; where everything lies: `models/fit.json`.

## Where it comes from

| What | Source | Licence |
| --- | --- | --- |
| Base form, targets, rig | MakeHuman (read by `packages/infection/src/models/hall_mh.py`) | CC0 |
| Organs the trunks are fitted round | Human Reference Atlas, united female and male v1.10 | CC BY 4.0 |
| Ribs in the wall, skull, arm and leg bones in glass | BodyParts3D 4.0, as `packages/future/data/body.bin` has it | CC BY 4.0 |
| Section through the head | `packages/infection/data/head.bin` (its sources: that story's notes) | as there |
| Hair, faces' cuts, cloth, folds, relief, pose, meat's pattern | our own numbers | ours |

Reference for the stance: Muybridge, a plate of standing figures (Wellcome Collection, public domain). It is not in the repository. No real person's face or body was copied.

## How it is made

1. `shell_body.py`: one mix of MakeHuman's targets a figure; stood on one straight leg, arms hanging; the skin eased outwards until every organ and rib has room (`held`).
2. `shell_fine.py`, `shell_hair.py`, `shell.py`: the cage divided to about 4.5 million triangles; relief (bone, sinew, creases, nails), hair in carved locks, the clothes as real cloth (`shell_cloth.py`: a loose top and shorts that fall by their own weight over the skin pulled tight, `drape`, until they rest; so nothing clings to groin, navel or seat. The top ends at the hips, over the belt), their folds, and every hem as a rolled band of its own. The mouth is made anew (`mouth()`): what surrounds the lips is carried across as one calm surface, and on it lie two lips drawn from curves (`MOUTH`: how high, how full); MakeHuman's own mouth, closed, is a pinched slit.
3. `shell.py w` and `shell.py m`: from that a form of 58,000 triangles, a sheet of 2048 x 2048 (how the fine normal differs, open sky) and a small one (where cloth is; `tone()`: lips, elbows, knees and knuckles a little darker and rougher).
4. `shell.py pack`: openings (`shell_open.py`), light and data file. It also writes what only the finished form can tell into `fit.json`: head, brain, skull, lifted forearm, true height, the way into the brain.

Run: `HRA=<atlas> HALL_SRC=<makehuman> SHELL_TMP=<scratch> node tools/forms/python.mjs packages/inside/src/models/shell.py w m pack`.

`fit.json`'s atlas, bend, bones and cut are settled: organs, ribs and the zoom stand on them. `shell_fit.py` writes them; `shell_fit.py brain` only the height and the way into the brain.

**After every new `shell.py w`, `m` or `pack`, the insides have to be made anew**, even when only the cloth changed: the wall's inner line moves with the skin, and an organ made for the old one stands through the wall or leaves a black gap. In this order, each from the shared Python (`tools/forms/python.mjs`): `organs.py` (they are fitted to the skin and the opening), `organs_glass.py` (its vessels lie along the bones), then `hall-figures.py` and `hall-place.py` (the people's shade and the plinths: `notes/hall.md`), and `programs.mjs --only nose` if the head's words changed.

## The openings

An opening has its whole outline from the first moment; it never grows out of a slit (that looked like a wound). `LINE` of its course a thin line draws itself on the figure, then the piece inside it, cloth, skin and wall, comes loose as a lid, goes a hand's breadth forward along its own direction (`LIDS`) and clears evenly by the light's own melting (`part`). A lid is a second drawing by the skin's own program over the few triangles that reach inside the line (`uLid`), with the wall's band turned over as its rim: no new form, no new program, and only while it moves. Trunk, skull and arm open so; the head goes by its plane. How long it takes and when: `LIDS` in `engine/e4_explore.js` (.95 s, by time, never by place, so no lid is left hanging).


- **Trunk.** `trunk()` gives the closed lines, `layers()` how thick fat and flesh are there: over the chest the great muscle, ribs with the short slanting muscles between them, the breastbone; at the belly the two straight muscles in their sheath with the white line between them, then three flat ones, to the sides. The inner edge is evened out along the ring (the body's own wall is calm; the fat takes up what the skin does). The picture `<w|m>_ribs` says for each place of the front how far the next rib's edge is (R), how deep it lies (G), how far from the middle line (B: metres / .1; in the chest: how much gristle) and where the chest ends (A).
- **The wall goes quiet** while one arrives at an organ of that figure: `uCalm`, the same formula and numbers as the organs' own (`sets/organs.js`).
- **Material.** Skin: warm porcelain under a breath of glaze; cloth: unglazed, the blue-grey of jasperware (a beige one read as bare skin in the headset, a light grey one as plaster). The glaze mirrors the hall's tall windows and the low sun (`uGleam`; how much of the hall's light there is: `hallLight.now`, `sets/look.js`), for the studio's picture has none of it; its brightness at a grazing edge is capped, or the outline sparkles. Light comes through only at ears, nose and fingers (`thin`): a hem is thin too, and glowed as a red dotted line.
- **The skin beside the opening** is made smooth first (`bared()` in `shell_open.py`): it was the cloth's own form with its folds and its hem, and once the cloth is gone there a bare hip had creases. Its places go onto an even surface laid through those about them (some 1 mm, 4 to 6 at a hem); where the cloth begins it is the cloth's again.
- **The opening's line is the same each time.** It is cut exactly at each height (read from the nearest corners it jumped by 5 mm), and the cloth starts from rounded places: cloth buckles, and a difference in the last place of its start moved a fold by 5 mm.
- **The cloth ends before the opening** in a hem of its own (`HEM` in the shader), and where the top's own hem or the belt meets that line it is cut off there: `<w|m>_hem` holds how far each point of the skin lies from the last line, in micrometres. Nearer the opening the sheet's folds and shade are left out (`BARE`).
- **The glaze is smooth where the biscuit under it is not**: the window is mirrored by the mesh's own normal with a little of the sheet in it (`gn` in the shader). Mirrored by the fine grain too, its patch of light on a forearm had a rim like fur.
- **The wall's second skin** never leaves a pixel out, and is worn where nothing of it can come near the seat (`userData.skins`; why: `notes/organs.md`). The wall has no glaze (`coat`): it cost a look into the picture of the room at every pixel, for nothing one saw.
- **Head.** It opens as a cone from the cheek that flattens until it is the head's own middle plane (`middle()`). So the last line is the true outline of forehead, nose, lips and chin, with no wall and no second rim. In that plane lies the flu story's section, brought to this head's outline (`plate()`); round the palate (42 mm) it keeps its own size. Hair is cut through as clay (its kind: `X.cut.hair`).
- **On to the nose** the flu story's own head comes in as a ball round the palate (`wings/nose.mjs`), and the same ball is cut out of ours (`noseBall`, FX's `hole`): one face, never two. `CUTTINT` (here) and `TINT` (there) are the same words: change both.
- **Arm.** The window goes down to the muscles as they lie there (`muscles()`: two-headed biceps, the muscle under it, a strip of the bare bone, the sinew's fan at the elbow, the forearm's bellies). While the forearm lifts, the shade it was baked with goes (`aLift`).
- The trunk shuts on the way into head, brain or arm (`engine/e4_explore.js`, `bodyStep`).

## Params (`w_` and `m_`, each 0 to 1; `open`, `skull` and `arm` run evenly in time, the set eases them)

| Param | What it does |
| --- | --- |
| `open` | the course of the trunk's opening: the line, then the lid; behind it cloth, skin, fat, muscle, ribs, lining |
| `skull` | the cap from brow to nape, for the brain |
| `head` | the head's left half; it straightens as it is cut |
| `arm` | the right arm from under the shoulder to the middle of the forearm, which lifts |
| `glass` | the porcelain clears evenly before the glass that already stands there: the far half solid night blue, skull and limb bones as an outline, one clear layer in front |

Every opening is a family of closed lines worked out beforehand (`ring`), of which the head uses all and the others the last: the wall's band is laid along the line in the vertex shader.

## Traps

- A triangle whose corners are folded away one by one is a spike across the room: leave it out of the index instead.
- The lining is a surface of its own, a finger's breadth inside the skin. The skin's own form moved inwards pokes through every cleft.
- The step where cloth ends lies under its band; the form's triangles would cut it into teeth.
- The hems' bands share one point of the sheet, a patch that is cloth and toned at once, as nothing else is; that is how `lining` and the shader tell them from the skin. From a few steps away a hem is thinner than a pixel: there it takes the direction and the light of the cloth under it (`soft`, `aSoft`), or its thin sides break up into dark and bright dots.
- A wall's ring must run so that its front is drawn (`sign` in `opened()`): the arm's once ran the other way and its wall was missing.
- A mix whose share goes past one runs on into the negative: that was the black line in the cut wall. A wave taken along a length mixed of x and y runs a metre within a corner: mix two waves (`WV`).
- Rays that start two millimetres off a surface stand inside the next lip: narrow grooves come out black.
- Paper that closes on itself (the knot) needs a seam: without one its last row is drawn across the whole strip.

## Measured

- Quest 3, 29 December 2026, 90 Hz, 60 places in all: both figures closed .63 of the graphics chip, opened .83, glass .50 to .61; his liver at -.95, closed, .82 to .85 (.91 on 27 December), hers .78 to .81; the numbers by organ: `notes/organs.md`. Nearly all a place in the opened
  trunk costs is fill, not triangles: that is why the wall lost its glaze and got a second skin.
- Nearest to the headset's own seat (`LOOKER`, `tools/story/near.mjs`, `seated`; seven places, 27 December): her skin, .82 m, at the nose, -.95. A page's camera stands much farther off: do not measure it there.
