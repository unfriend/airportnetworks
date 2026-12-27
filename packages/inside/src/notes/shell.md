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
2. `shell_fine.py`, `shell_hair.py`, `shell.py`: the cage divided to about 4.5 million triangles; relief (bone, sinew, creases, nails), hair in carved locks, the clothes as a skin that pulls itself tight over the body (`drape`), folds, and every hem as a rolled band of its own.
3. `shell.py w` and `shell.py m`: from that a form of 58,000 triangles, a sheet of 2048 x 2048 (how the fine normal differs, open sky) and a small one (where cloth is; `tone()`: lips, elbows, knees and knuckles a little darker and rougher).
4. `shell.py pack`: openings (`shell_open.py`), light and data file. It also writes what only the finished form can tell into `fit.json`: head, brain, skull, lifted forearm, true height, the way into the brain.

Run: `HRA=<atlas> HALL_SRC=<makehuman> SHELL_TMP=<scratch> node tools/forms/python.mjs packages/inside/src/models/shell.py w m pack`.

`fit.json`'s atlas, bend, bones and cut are settled: organs, ribs and the zoom stand on them. `shell_fit.py` writes them; `shell_fit.py brain` only the height and the way into the brain.

After new skins, in this order, each from the shared Python (`tools/forms/python.mjs`): `organs.py` (they are fitted to the skin and the opening), `organs_glass.py` (its vessels lie along the bones), then `hall-figures.py` and `hall-place.py` (the people's shade and the plinths: `notes/hall.md`), and `programs.mjs --only nose` if the head's words changed.

## The openings

- **Trunk.** `trunk()` gives the closed lines, `layers()` how thick fat and flesh are there: over the chest the great muscle, ribs with the short slanting muscles between them, the breastbone; at the belly the two straight muscles in their sheath with the white line between them, then three flat ones, to the sides. The inner edge is evened out along the ring (the body's own wall is calm; the fat takes up what the skin does). The picture `<w|m>_ribs` says for each place of the front how far the next rib's edge is (R), how deep it lies (G), how far from the middle line (B: metres / .1; in the chest: how much gristle) and where the chest ends (A).
- **The wall goes quiet** while one arrives at an organ of that figure: `uCalm`, the same formula and numbers as the organs' own (`sets/organs.js`).
- **The cloth ends before the opening** in a hem of its own (`HEM` in the shader): `<w|m>_hem` holds how far each point of the skin lies from the last line, in micrometres.
- **Head.** It opens as a cone from the cheek that flattens until it is the head's own middle plane (`middle()`). So the last line is the true outline of forehead, nose, lips and chin, with no wall and no second rim. In that plane lies the flu story's section, brought to this head's outline (`plate()`); round the palate (42 mm) it keeps its own size. Hair is cut through as clay (its kind: `X.cut.hair`).
- **On to the nose** the flu story's own head comes in as a ball round the palate (`wings/nose.mjs`), and the same ball is cut out of ours (`noseBall`, FX's `hole`): one face, never two. `CUTTINT` (here) and `TINT` (there) are the same words: change both.
- **Arm.** The window goes down to the muscles as they lie there (`muscles()`: two-headed biceps, the muscle under it, a strip of the bare bone, the sinew's fan at the elbow, the forearm's bellies). While the forearm lifts, the shade it was baked with goes (`aLift`).
- The trunk shuts on the way into head, brain or arm (`engine/e4_explore.js`, `bodyStep`).

## Params (`w_` and `m_`, each 0 to 1, already eased)

| Param | What it does |
| --- | --- |
| `open` | the trunk's front lets go inside a growing almond: cloth, skin, fat, muscle, ribs, lining |
| `skull` | the cap from brow to nape, for the brain |
| `head` | the head's left half; it straightens as it is cut |
| `arm` | the right arm from under the shoulder to the middle of the forearm, which lifts |
| `glass` | from the crown down the porcelain turns clear along a line: the far half solid night blue, skull and limb bones as an outline, one clear layer in front |

Every opening is a family of closed lines, one for each value, worked out beforehand (`ring`): the wall's band is laid along the line in the vertex shader, so each value is a finished state and not a frame of a film.

## Traps

- A triangle whose corners are folded away one by one is a spike across the room: leave it out of the index instead.
- The lining is a surface of its own, a finger's breadth inside the skin. The skin's own form moved inwards pokes through every cleft.
- The step where cloth ends lies under its band; the form's triangles would cut it into teeth.
- The bands take their openness from a small ramp in the sheet (all share one height in it); that is how `lining` tells them from the skin.
- Paper that closes on itself (the knot) needs a seam: without one its last row is drawn across the whole strip.
