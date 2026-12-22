# S4, the person on the blanket

What it is: a made-up adult asleep on the back in the sun, one arm behind the head, about 1.7 m long. Models: `src/models/person.mjs`
with `person-head`, `-body`, `-pose`, `-parts`, `-cloth` (the parts), `-make` (the workshop: a clean cut, a hem, folds),
`-work` (threads). Data: `data/person.bin`. Set: `src/sets/body.js`. Plan: `docs/history/all-the-way-in-3/03-body.md`.

**Sources.** No photograph, scan or person was used. The measures are the plan's table (03-body.md, section 3) and `PL.body` in
`src/sets/places.js`; the skin about the opening is `skin()` in `organs-base.mjs`. The hands are the kit's proof hand
(`tools/forms/proofs/hand.mjs`); the ear and the lips' rolls began as the picnic story's (`packages/picnic/src/data/head.mjs`).
All of it is our own; no licence of others is touched by these files beyond the kit's (tools/forms, see its notices).

**Meshes.** `person.body` (head, hair, glasses, arms, legs, the jumper; 31,754 / 10,300 / 2,300 / 719 triangles) and
`person.trunk` (shirt, bare belly, shorts; some 16,300 / 3,700 / 800 / 350) stand side by side and
change level together, on the whole figure's width: 354, 151, 30 and 10 px, which is Z .55, .92, 1.62 and 2.1 (`DIVE_PX`, 370 px a
unit; the plan's table counted half of that). Cloth edges hide where they meet, so no seam needs to hold. `person.trunk`'s finest
level is without the round piece of skin over the liver; `person.patch` is that piece, drawn with level 0 only. It has two places
for every point, the closed belly and the skin drawn apart (see `S5.md`). The coarser levels are whole. The finest level of both
is stored in the order the air takes it over the opened belly (`going`, person.mjs: its table belongs to `BODY_FAR` in
`sets/body.js`). Each part has a budget of its own (`FINE`, person-parts.mjs);
hems and the hairline are ribbons of small triangles, so no edge shows teeth. The shade at a hem is worked out from the
distance to the cloth, not from rays: rays gave spots there.

**The set** (`src/sets/body.js`), all from Z but the breath, which is from the story's time:

| Z | What |
| --- | --- |
| 1.95 to .3 | born flat out of the grass; three times a level finer |
| 1.0 to -.3 | the breath: 4 mm, 4.4 s, still by -.3 |
| -.46 to -.97 | the skin over the liver draws apart (`bodyOpen`) |
| -.7 to -1.62 | all of it goes soft with distance into the air (`BODY_FAR`); nothing is let go by a table of its own |

**The shirt has ridden up** to the lower ribs from the first moment (`hemY`), and its hem lies bunched on the belly as one soft roll
from under the back to under the back (`roll` in person-cloth.mjs): a loft of its own, puffs of many lengths, creases slantwise over
it. The cut edge of the cloth under it is hidden: as an edge in the sun it looked like torn paper. The skin runs on 90 mm under it.
Close up the grain fades (`uGrainA`, Z -.45 to -.95): nearer than arm's length it read as leather, the weave as a waffle.

**What it needs of others.** The blanket
and its things are in `data/blanket.bin`: build it again after `person.bin` (its dents follow the figure). The shade of the figure on
the wool is the blanket's; the edge for the grass is its anchor `blanket.edge`.

**Illustrative.** The skin's and the clothes' colours, the folds (drawn by hand from the raised arm and the hem, not computed), the
hair (some 180 locks on a shell), the breath. The breast bone, ribs and hip bones show as gentle swellings, not as measured.

- **Inside the shorts' band** hangs a dark curtain from the cloth into the body, 11 mm down (`curtain`, `person-cloth.mjs`): from the seat,
  looking back low over the belly at Z -1.4, one saw through under the band to the far side.
